<?php
// Shared helpers for every endpoint: JSON responses, sessions, admin guard.

require_once __DIR__ . '/db.php';

header('X-Content-Type-Options: nosniff');

set_exception_handler(function (Throwable $e) {
    error_log((string) $e);
    json_out(['error' => 'Server error'], 500);
});

function json_out($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $status = 400, array $extra = []): void
{
    json_out(['error' => $message] + $extra, $status);
}

function method(): string
{
    return $_SERVER['REQUEST_METHOD'] ?? 'GET';
}

function json_body(): array
{
    $data = json_decode(file_get_contents('php://input') ?: '[]', true);
    return is_array($data) ? $data : [];
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('kashano_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => (bool) config('secure_cookies'),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

/**
 * The logged-in admin, re-read from the database on every request so that
 * deactivating someone or changing their role takes effect immediately.
 */
function current_admin(): ?array
{
    start_session();
    if (empty($_SESSION['admin_id'])) {
        return null;
    }
    $stmt = db()->prepare('SELECT id, name, email, role FROM admins WHERE id = ? AND is_active = 1');
    $stmt->execute([$_SESSION['admin_id']]);
    $admin = $stmt->fetch();
    if (!$admin) {
        $_SESSION = [];
        session_destroy();
        return null;
    }
    $admin['id'] = (int) $admin['id'];
    return $admin;
}

function admin_out(array $a): array
{
    return ['id' => (int) $a['id'], 'name' => $a['name'], 'email' => $a['email'], 'role' => $a['role']];
}

/** Stops the request unless an admin is logged in; returns them. */
function require_admin(): array
{
    $admin = current_admin();
    if (!$admin) {
        fail('Not logged in', 401);
    }
    // State-changing calls must come from our own page (custom header forces a CORS preflight).
    if (method() !== 'GET' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'kashano-admin') {
        fail('Bad request origin', 403);
    }
    return $admin;
}

function require_owner(): array
{
    $admin = require_admin();
    if ($admin['role'] !== 'owner') {
        fail('Only an owner can do this', 403);
    }
    return $admin;
}

const MIN_PASSWORD = 10;

/** Shape a products row the way the React site already expects (see src/data/products.js). */
function product_out(array $r): array
{
    $pair = fn ($sw, $en) => ($sw === null || $sw === '') && ($en === null || $en === '') ? null : ['sw' => $sw ?? '', 'en' => $en ?? ''];
    return [
        'id' => $r['slug'],
        'dbId' => (int) $r['id'],
        'category' => $r['category_slug'],
        'name' => $r['name'],
        'size' => $r['size'],
        'color' => $r['color'],
        'image' => $r['image'],
        'description' => $pair($r['description_sw'], $r['description_en']),
        'usage' => $pair($r['usage_sw'], $r['usage_en']),
        'caution' => $pair($r['caution_sw'], $r['caution_en']),
        'isActive' => (bool) $r['is_active'],
        'sortOrder' => (int) $r['sort_order'],
        'updatedAt' => $r['updated_at'],
    ];
}

const PRODUCT_SELECT = 'SELECT p.*, c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id';
