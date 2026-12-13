<?php
// Public product reviews.
//   GET  /api/reviews.php?product=<slug>
//        -> { summary: { count, average, stars: { 5: n, 4: n, … } }, reviews: [...] }   approved only, newest 50
//   POST /api/reviews.php { product: slug, name, location?, rating: 1-5, body, lang }
//        -> 201 { status: 'pending' }   shown on the site once an admin approves it

require __DIR__ . '/lib/http.php';
require __DIR__ . '/lib/reviews.php';

const MAX_LIST = 50;

switch (method()) {
    case 'GET':
        list_reviews((string) ($_GET['product'] ?? ''));
    case 'POST':
        add_review(json_body());
    default:
        fail('Method not allowed', 405);
}

function active_product_id(string $slug): ?int
{
    if ($slug === '') {
        return null;
    }
    $stmt = db()->prepare('SELECT id FROM products WHERE slug = ? AND is_active = 1');
    $stmt->execute([$slug]);
    $id = $stmt->fetchColumn();
    return $id === false ? null : (int) $id;
}

function list_reviews(string $slug): void
{
    $productId = active_product_id($slug);
    if (!$productId) {
        fail('Product not found', 404);
    }

    $stars = array_fill_keys([5, 4, 3, 2, 1], 0);
    $q = db()->prepare("SELECT rating, COUNT(*) AS n FROM reviews WHERE product_id = ? AND status = 'approved' GROUP BY rating");
    $q->execute([$productId]);
    foreach ($q->fetchAll() as $r) {
        $stars[(int) $r['rating']] = (int) $r['n'];
    }
    $count = array_sum($stars);
    $sum = 0;
    foreach ($stars as $rating => $n) {
        $sum += $rating * $n;
    }

    $q = db()->prepare("SELECT * FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC, id DESC LIMIT " . MAX_LIST);
    $q->execute([$productId]);

    json_out([
        'summary' => ['count' => $count, 'average' => $count ? round($sum / $count, 1) : null, 'stars' => $stars],
        'reviews' => array_map('review_public_out', $q->fetchAll()),
    ]);
}

function add_review(array $b): void
{
    // Bots fill every field, including this one, which people never see.
    if (!empty($b['website'])) {
        json_out(['status' => 'pending'], 201);
    }

    $str = fn (string $k, int $max) => mb_substr(trim((string) ($b[$k] ?? '')), 0, $max);
    $name = $str('name', 80);
    $location = $str('location', 80);
    $body = $str('body', 2000);
    $rating = (int) ($b['rating'] ?? 0);
    $lang = ($b['lang'] ?? '') === 'en' ? 'en' : 'sw';

    $errors = [];
    $productId = active_product_id((string) ($b['product'] ?? ''));
    if (!$productId) {
        $errors['product'] = 'unavailable';
    }
    if ($name === '') {
        $errors['name'] = 'required';
    }
    if ($rating < 1 || $rating > 5) {
        $errors['rating'] = 'required';
    }
    if (mb_strlen($body) < 10) {
        $errors['body'] = 'too_short';
    }
    if ($errors) {
        fail('Please check the form', 422, ['fields' => $errors]);
    }

    $ipHash = review_ip_hash();
    $recent = db()->prepare('SELECT COUNT(*) FROM reviews WHERE ip_hash = ? AND created_at >= NOW() - INTERVAL 1 HOUR');
    $recent->execute([$ipHash]);
    if ((int) $recent->fetchColumn() >= (int) (config('reviews_per_hour') ?? 3)) {
        fail('Too many reviews', 429);
    }

    db()->prepare('INSERT INTO reviews (product_id, author_name, location, rating, body, lang, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)')
        ->execute([$productId, $name, $location ?: null, $rating, $body, $lang, $ipHash]);

    json_out(['status' => 'pending'], 201);
}
