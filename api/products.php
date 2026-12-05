<?php
// Public catalogue: GET /api/products.php -> { categories: [...], products: [...] } (active products only)

require __DIR__ . '/lib/http.php';

if (method() !== 'GET') {
    fail('Method not allowed', 405);
}

$categories = db()->query('SELECT slug, name_sw, name_en FROM categories ORDER BY sort_order, id')->fetchAll();
$rows = db()->query(PRODUCT_SELECT . ' WHERE p.is_active = 1 ORDER BY p.sort_order, p.id')->fetchAll();

$products = array_map(function ($r) {
    $p = product_out($r);
    unset($p['dbId'], $p['isActive'], $p['sortOrder'], $p['updatedAt']);
    return $p;
}, $rows);

json_out([
    'categories' => array_map(fn ($c) => ['id' => $c['slug'], 'sw' => $c['name_sw'], 'en' => $c['name_en']], $categories),
    'products' => $products,
]);
