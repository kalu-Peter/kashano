<?php
// Analytics for the admin overview.
//   GET /api/admin/stats.php?days=7|30|90
// "Visit" = one visitor on one day (the visitor hash changes daily). Every figure is for the
// last N days including today, with the N days before that as the comparison period.

require __DIR__ . '/../lib/http.php';

require_admin();

$days = (int) ($_GET['days'] ?? 30);
if (!in_array($days, [7, 30, 90], true)) {
    $days = 30;
}

$today = new DateTimeImmutable('today');           // db() above already set the timezone
$from = $today->modify('-' . ($days - 1) . ' days');
$prevFrom = $from->modify("-$days days");
$end = $today->modify('+1 day');
$f = fn (DateTimeImmutable $d) => $d->format('Y-m-d 00:00:00');

function query(string $sql, array $params): array
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
}

function totals(string $from, string $to): array
{
    $r = query(
        "SELECT COUNT(DISTINCT visitor)                                       AS visits,
                COALESCE(SUM(type = 'page_view'), 0)                          AS page_views,
                COALESCE(SUM(type = 'order_click'), 0)                        AS order_clicks,
                COALESCE(SUM(type = 'contact_click'), 0)                      AS contact_clicks,
                COUNT(DISTINCT CASE WHEN type = 'order_click' THEN visitor END) AS ordering_visits
         FROM events WHERE created_at >= ? AND created_at < ?",
        [$from, $to]
    )[0];
    return array_map('intval', $r);
}

$range = [$f($from), $f($end)];

// Daily series with every day present, zeros included.
$byDay = [];
foreach (query(
    "SELECT DATE(created_at) AS d, COUNT(DISTINCT visitor) AS visits,
            SUM(type = 'page_view') AS page_views, SUM(type = 'order_click') AS order_clicks
     FROM events WHERE created_at >= ? AND created_at < ? GROUP BY d",
    $range
) as $r) {
    $byDay[$r['d']] = $r;
}
$daily = [];
for ($d = $from; $d < $end; $d = $d->modify('+1 day')) {
    $k = $d->format('Y-m-d');
    $daily[] = [
        'date' => $k,
        'visits' => (int) ($byDay[$k]['visits'] ?? 0),
        'pageViews' => (int) ($byDay[$k]['page_views'] ?? 0),
        'orderClicks' => (int) ($byDay[$k]['order_clicks'] ?? 0),
    ];
}

$topProducts = query(
    "SELECT COALESCE(p.name, e.product_name, '?') AS name, p.slug, COUNT(*) AS clicks
     FROM events e LEFT JOIN products p ON p.id = e.product_id
     WHERE e.type = 'order_click' AND e.created_at >= ? AND e.created_at < ?
     GROUP BY COALESCE(CONCAT('id', e.product_id), e.product_name), name, p.slug
     ORDER BY clicks DESC LIMIT 10",
    $range
);

$split = fn (string $col) => array_map(
    fn ($r) => ['key' => $r['k'] ?? 'direct', 'visits' => (int) $r['visits']],
    query("SELECT $col AS k, COUNT(DISTINCT visitor) AS visits FROM events
           WHERE created_at >= ? AND created_at < ? GROUP BY $col ORDER BY visits DESC", $range)
);

$catalogue = query('SELECT COUNT(*) AS total, COALESCE(SUM(is_active), 0) AS visible FROM products', [])[0];

json_out([
    'days' => $days,
    'from' => $from->format('Y-m-d'),
    'to' => $today->format('Y-m-d'),
    'totals' => totals(...$range),
    'previous' => totals($f($prevFrom), $f($from)),
    'daily' => $daily,
    'topProducts' => array_map(fn ($r) => ['name' => $r['name'], 'slug' => $r['slug'], 'clicks' => (int) $r['clicks']], $topProducts),
    'languages' => $split('lang'),
    'devices' => $split('device'),
    'referrers' => array_slice($split('referrer'), 0, 8),
    'catalogue' => ['total' => (int) $catalogue['total'], 'visible' => (int) $catalogue['visible']],
]);
