<?php
// Admin session.
//   GET  /api/auth.php                   -> { admin } or 401
//   POST /api/auth.php?action=login      { email, password }
//   POST /api/auth.php?action=logout
//   POST /api/auth.php?action=password   { current, password }   (logged in; change own password)

require __DIR__ . '/lib/http.php';

const MAX_FAILS = 5;
const FAIL_WINDOW_MIN = 15;

start_session();
$action = $_GET['action'] ?? '';

if (method() === 'GET') {
    $admin = current_admin();
    if (!$admin) {
        fail('Not logged in', 401);
    }
    json_out(['admin' => admin_out($admin)]);
}

if (method() !== 'POST') {
    fail('Method not allowed', 405);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => '/']);
    json_out(['ok' => true]);
}

if ($action === 'password') {
    $admin = require_admin();
    $body = json_body();
    $stmt = db()->prepare('SELECT password_hash FROM admins WHERE id = ?');
    $stmt->execute([$admin['id']]);
    if (!password_verify((string) ($body['current'] ?? ''), $stmt->fetchColumn())) {
        fail('Current password is wrong', 422, ['fields' => ['current' => 'Current password is wrong']]);
    }
    $new = (string) ($body['password'] ?? '');
    if (strlen($new) < MIN_PASSWORD) {
        fail('Password too short', 422, ['fields' => ['password' => 'Use at least ' . MIN_PASSWORD . ' characters']]);
    }
    db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $admin['id']]);
    session_regenerate_id(true);
    json_out(['ok' => true]);
}

if ($action !== 'login') {
    fail('Unknown action', 404);
}

$body = json_body();
$email = strtolower(trim((string) ($body['email'] ?? '')));
$password = (string) ($body['password'] ?? '');
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

if ($email === '' || $password === '') {
    fail('Email and password are required', 422);
}

$recent = db()->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND attempted_at > NOW() - INTERVAL ' . FAIL_WINDOW_MIN . ' MINUTE');
$recent->execute([$ip]);
if ((int) $recent->fetchColumn() >= MAX_FAILS) {
    fail('Too many attempts. Try again in ' . FAIL_WINDOW_MIN . ' minutes.', 429, ['code' => 'throttled']);
}

$stmt = db()->prepare('SELECT id, name, email, role, password_hash FROM admins WHERE email = ? AND is_active = 1');
$stmt->execute([$email]);
$admin = $stmt->fetch();

if (!$admin || !password_verify($password, $admin['password_hash'])) {
    db()->prepare('INSERT INTO login_attempts (ip, email) VALUES (?, ?)')->execute([$ip, $email]);
    fail('Wrong email or password', 401, ['code' => 'bad_credentials']);
}

if (password_needs_rehash($admin['password_hash'], PASSWORD_DEFAULT)) {
    db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_DEFAULT), $admin['id']]);
}

db()->prepare('DELETE FROM login_attempts WHERE ip = ?')->execute([$ip]);
db()->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = ?')->execute([$admin['id']]);

session_regenerate_id(true);
$_SESSION['admin_id'] = (int) $admin['id'];

json_out(['admin' => admin_out($admin)]);
