<?php
// Review moderation. Owners and editors.
//   GET    /api/admin/reviews.php?status=pending  -> { reviews (newest 200), counts: { pending: 3, … } }   status optional
//   POST   /api/admin/reviews.php?id=12  { status: approved|hidden|pending }  -> { review }
//   DELETE /api/admin/reviews.php?id=12                                       -> { ok: true }

require __DIR__ . '/../lib/http.php';
require __DIR__ . '/../lib/reviews.php';

const ADMIN_REVIEW_SELECT = 'SELECT r.*, p.slug AS product_slug, p.name AS product_name, a.name AS reviewer_name
    FROM reviews r JOIN products p ON p.id = r.product_id LEFT JOIN admins a ON a.id = r.reviewed_by';

$me = require_admin();
$id = (int) ($_GET['id'] ?? 0);

switch (method()) {
    case 'GET':
        list_reviews((string) ($_GET['status'] ?? ''));
    case 'POST':
        set_status($me, $id, (string) (json_body()['status'] ?? ''));
    case 'DELETE':
        delete_review($id);
    default:
        fail('Method not allowed', 405);
}

function load_review(int $id): ?array
{
    $stmt = db()->prepare(ADMIN_REVIEW_SELECT . ' WHERE r.id = ?');
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function list_reviews(string $status): void
{
    $where = in_array($status, REVIEW_STATUSES, true) ? 'WHERE r.status = ?' : '';
    $stmt = db()->prepare(ADMIN_REVIEW_SELECT . " $where ORDER BY r.id DESC LIMIT 200");
    $stmt->execute($where ? [$status] : []);

    $counts = array_fill_keys(REVIEW_STATUSES, 0);
    foreach (db()->query('SELECT status, COUNT(*) AS n FROM reviews GROUP BY status') as $r) {
        $counts[$r['status']] = (int) $r['n'];
    }

    json_out(['reviews' => array_map('review_admin_out', $stmt->fetchAll()), 'counts' => $counts]);
}

function set_status(array $me, int $id, string $status): void
{
    if (!in_array($status, REVIEW_STATUSES, true)) {
        fail('Unknown status', 422);
    }
    if (!load_review($id)) {
        fail('Review not found', 404);
    }
    db()->prepare('UPDATE reviews SET status = ?, reviewed_at = NOW(), reviewed_by = ? WHERE id = ?')
        ->execute([$status, $me['id'], $id]);
    json_out(['review' => review_admin_out(load_review($id))]);
}

function delete_review(int $id): void
{
    $stmt = db()->prepare('DELETE FROM reviews WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->rowCount()) {
        fail('Review not found', 404);
    }
    json_out(['ok' => true]);
}
