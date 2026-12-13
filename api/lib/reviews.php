<?php
// Reviews: shared by the public endpoint (api/reviews.php) and the admin list (api/admin/reviews.php).

require_once __DIR__ . '/db.php';

const REVIEW_STATUSES = ['pending', 'approved', 'hidden'];

/** Daily-salted hash of the visitor's IP, used only to limit how often one connection can post. */
function review_ip_hash(): string
{
    return substr(hash('sha256', config('analytics_secret') . date('Y-m-d') . '|' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 16);
}

/** A review as the public site sees it: no status, IP hash or moderation details. */
function review_public_out(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'name' => $r['author_name'],
        'location' => $r['location'],
        'rating' => (int) $r['rating'],
        'body' => $r['body'],
        'lang' => $r['lang'],
        'createdAt' => $r['created_at'],
    ];
}

/** A review for the admin list, with the product it belongs to. */
function review_admin_out(array $r): array
{
    return review_public_out($r) + [
        'status' => $r['status'],
        'product' => ['id' => $r['product_slug'], 'name' => $r['product_name']],
        'reviewedAt' => $r['reviewed_at'],
        'reviewedBy' => $r['reviewer_name'] ?? null,
    ];
}
