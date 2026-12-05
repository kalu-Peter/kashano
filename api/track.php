<?php
// Records one analytics event from the public site. No cookies, no IP stored.
//   POST /api/track.php  { type: page_view|order_click|contact_click, product?: slug, lang?: sw|en, ref?: url }

require __DIR__ . '/lib/http.php';

const TYPES = ['page_view', 'order_click', 'contact_click'];
const DAILY_CAP = 300; // events per visitor per day, against floods

if (method() !== 'POST') {
    fail('Method not allowed', 405);
}

$ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp/i', $ua)) {
    http_response_code(204);
    exit;
}

$b = json_body();
$type = $b['type'] ?? '';
if (!in_array($type, TYPES, true)) {
    fail('Unknown event', 422);
}

// Same person + same browser + same day => same id. The salt changes daily, so ids can't be linked across days.
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
db(); // connects and sets the local timezone, so date() below uses the site's day
$salt = hash('sha256', config('analytics_secret') . date('Y-m-d'));
$visitor = substr(hash('sha256', $salt . '|' . $ip . '|' . $ua), 0, 16);

$cap = db()->prepare('SELECT COUNT(*) FROM events WHERE visitor = ? AND created_at >= CURDATE()');
$cap->execute([$visitor]);
if ((int) $cap->fetchColumn() >= DAILY_CAP) {
    http_response_code(204);
    exit;
}

$device = preg_match('/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i', $ua) ? 'tablet'
    : (preg_match('/Mobi|Android|iPhone|iPod|Opera Mini|IEMobile/i', $ua) ? 'mobile' : 'desktop');

$lang = ($b['lang'] ?? '') === 'en' ? 'en' : 'sw';

// Keep only the referring site's host, and drop our own.
$referrer = null;
$refHost = strtolower((string) parse_url((string) ($b['ref'] ?? ''), PHP_URL_HOST));
$ownHost = strtolower((string) parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST));
if ($refHost !== '' && $refHost !== $ownHost) {
    $referrer = substr(preg_replace('/^(www\.|m\.|l\.|lm\.)/', '', $refHost), 0, 190);
}

// Product names come from our own table, never from the request.
$productId = $productName = null;
if ($type === 'order_click' && !empty($b['product'])) {
    $p = db()->prepare('SELECT id, name FROM products WHERE slug = ?');
    $p->execute([(string) $b['product']]);
    if ($row = $p->fetch()) {
        [$productId, $productName] = [(int) $row['id'], $row['name']];
    }
}

db()->prepare('INSERT INTO events (type, product_id, product_name, visitor, lang, device, referrer) VALUES (?, ?, ?, ?, ?, ?, ?)')
    ->execute([$type, $productId, $productName, $visitor, $lang, $device, $referrer]);

http_response_code(204);
