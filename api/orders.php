<?php
// Public checkout.
//   POST /api/orders.php { name, phone, email?, location, note?, lang, items: [{ id: product slug, qty }] }
//   -> 201 { ref, notified: { customer_email?, customer_whatsapp } }
// Saves the order, then emails and WhatsApps the admin and the customer (see lib/orders.php).

require __DIR__ . '/lib/http.php';
require __DIR__ . '/lib/orders.php';

const MAX_LINES = 30;
const MAX_QTY = 99;

if (method() !== 'POST') {
    fail('Method not allowed', 405);
}

$b = json_body();

// Bots fill every field, including this one, which people never see.
if (!empty($b['website'])) {
    json_out(['ref' => order_ref(0), 'notified' => []], 201);
}

$str = fn (string $k, int $max) => mb_substr(trim((string) ($b[$k] ?? '')), 0, $max);
$name = $str('name', 100);
$phoneRaw = $str('phone', 30);
$email = $str('email', 190);
$location = $str('location', 200);
$note = $str('note', 1000);
$lang = ($b['lang'] ?? '') === 'en' ? 'en' : 'sw';

$errors = [];
if ($name === '') {
    $errors['name'] = 'required';
}
$phone = normalize_phone($phoneRaw);
if (!$phone) {
    $errors['phone'] = 'invalid';
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'invalid';
}
if ($location === '') {
    $errors['location'] = 'required';
}

// Merge repeated products and keep sane quantities.
$wanted = [];
foreach ((array) ($b['items'] ?? []) as $line) {
    $slug = is_array($line) ? (string) ($line['id'] ?? '') : '';
    $qty = is_array($line) ? (int) ($line['qty'] ?? 0) : 0;
    if ($slug !== '' && $qty > 0) {
        $wanted[$slug] = min(MAX_QTY, ($wanted[$slug] ?? 0) + $qty);
    }
}
if (!$wanted) {
    $errors['items'] = 'empty';
} elseif (count($wanted) > MAX_LINES) {
    $errors['items'] = 'too_many';
}

// Only products that are on sale now; names and sizes come from our table, never from the request.
$products = [];
if ($wanted && !isset($errors['items'])) {
    $marks = implode(',', array_fill(0, count($wanted), '?'));
    $stmt = db()->prepare("SELECT id, slug, name, size FROM products WHERE is_active = 1 AND slug IN ($marks)");
    $stmt->execute(array_keys($wanted));
    foreach ($stmt->fetchAll() as $p) {
        $products[$p['slug']] = $p;
    }
    $missing = array_values(array_diff(array_keys($wanted), array_keys($products)));
    if ($missing) {
        $errors['items'] = 'unavailable';
    }
}

if ($errors) {
    fail('Please check the form', 422, ['fields' => $errors, 'unavailable' => $missing ?? []]);
}

// Each order sends paid messages, so cap orders per connection. Only a daily-salted hash of the IP is kept.
db();
$ipHash = substr(hash('sha256', config('analytics_secret') . date('Y-m-d') . '|' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 16);
$recent = db()->prepare('SELECT COUNT(*) FROM orders WHERE ip_hash = ? AND created_at >= NOW() - INTERVAL 1 HOUR');
$recent->execute([$ipHash]);
if ((int) $recent->fetchColumn() >= (int) (config('orders_per_hour') ?? 5)) {
    fail('Too many orders', 429);
}

$pdo = db();
$pdo->beginTransaction();
$pdo->prepare('INSERT INTO orders (customer_name, phone, email, location, note, lang, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)')
    ->execute([$name, $phone, $email ?: null, $location, $note ?: null, $lang, $ipHash]);
$orderId = (int) $pdo->lastInsertId();
$line = $pdo->prepare('INSERT INTO order_items (order_id, product_id, product_name, size, quantity) VALUES (?, ?, ?, ?, ?)');
foreach ($wanted as $slug => $qty) {
    $p = $products[$slug];
    $line->execute([$orderId, $p['id'], $p['name'], $p['size'], $qty]);
}
$pdo->commit();

// The order is saved; a failed message is recorded and shown in the admin, never lost.
$sent = notify_order($orderId);

json_out([
    'ref' => order_ref($orderId),
    'notified' => array_intersect_key($sent, ['customer_email' => 1, 'customer_whatsapp' => 1]),
], 201);
