<?php
// Orders for the admin. Owners and editors.
//   GET  /api/admin/orders.php?status=new     -> { orders (newest 200), counts: { new: 3, … } }   status optional
//   POST /api/admin/orders.php?id=12          { status }                                         -> { order }

require __DIR__ . '/../lib/http.php';
require __DIR__ . '/../lib/orders.php';

$me = require_admin();
$id = (int) ($_GET['id'] ?? 0);

switch (method()) {
    case 'GET':
        list_orders((string) ($_GET['status'] ?? ''));
    case 'POST':
        set_status($me, $id, (string) (json_body()['status'] ?? ''));
    default:
        fail('Method not allowed', 405);
}

function list_orders(string $status): void
{
    $where = in_array($status, ORDER_STATUSES, true) ? 'WHERE status = ?' : '';
    $stmt = db()->prepare("SELECT * FROM orders $where ORDER BY id DESC LIMIT 200");
    $stmt->execute($where ? [$status] : []);
    $orders = $stmt->fetchAll();

    // Items and message log for all listed orders in two queries.
    if ($orders) {
        $ids = array_column($orders, 'id');
        $marks = implode(',', array_fill(0, count($ids), '?'));
        $byOrder = [];
        $q = db()->prepare("SELECT order_id, product_name, size, quantity FROM order_items WHERE order_id IN ($marks) ORDER BY id");
        $q->execute($ids);
        foreach ($q->fetchAll() as $r) {
            $byOrder[$r['order_id']]['items'][] = $r;
        }
        $q = db()->prepare("SELECT order_id, channel, recipient, status, error FROM order_notifications WHERE order_id IN ($marks) ORDER BY id");
        $q->execute($ids);
        foreach ($q->fetchAll() as $r) {
            $byOrder[$r['order_id']]['notifications'][] = $r;
        }
        foreach ($orders as &$o) {
            $o += $byOrder[$o['id']] ?? [];
        }
        unset($o);
    }

    $counts = array_fill_keys(ORDER_STATUSES, 0);
    foreach (db()->query('SELECT status, COUNT(*) AS n FROM orders GROUP BY status') as $r) {
        $counts[$r['status']] = (int) $r['n'];
    }

    json_out(['orders' => array_map('order_out', $orders), 'counts' => $counts]);
}

function set_status(array $me, int $id, string $status): void
{
    if (!in_array($status, ORDER_STATUSES, true)) {
        fail('Unknown status', 422);
    }
    $stmt = db()->prepare('UPDATE orders SET status = ?, updated_by = ? WHERE id = ?');
    $stmt->execute([$status, $me['id'], $id]);
    $order = load_order($id);
    if (!$order) {
        fail('Order not found', 404);
    }
    json_out(['order' => order_out($order)]);
}
