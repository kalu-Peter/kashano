<?php
// Admin accounts. Owners only.
//   GET    /api/admin/users.php          -> { users }
//   POST   /api/admin/users.php          { name, email, password, role }            create
//   POST   /api/admin/users.php?id=3     { name?, role?, is_active?, password? }    update
//   DELETE /api/admin/users.php?id=3
// Guards: you can't demote, deactivate or delete yourself, and at least one active owner always remains.

require __DIR__ . '/../lib/http.php';

$me = require_owner();
$id = (int) ($_GET['id'] ?? 0);

switch (method()) {
    case 'GET':
        json_out(['users' => all_users()]);
    case 'POST':
        $id ? update_user($me, $id, json_body()) : create_user($me, json_body());
    case 'DELETE':
        delete_user($me, $id);
    default:
        fail('Method not allowed', 405);
}

function all_users(): array
{
    $rows = db()->query(
        'SELECT a.id, a.name, a.email, a.role, a.is_active, a.last_login_at, a.created_at, c.name AS created_by_name
         FROM admins a LEFT JOIN admins c ON c.id = a.created_by
         ORDER BY a.is_active DESC, a.role = \'owner\' DESC, a.name'
    )->fetchAll();
    return array_map(fn ($r) => admin_out($r) + [
        'isActive' => (bool) $r['is_active'],
        'lastLoginAt' => $r['last_login_at'],
        'createdAt' => $r['created_at'],
        'createdBy' => $r['created_by_name'],
    ], $rows);
}

function find_user(int $id): array
{
    $stmt = db()->prepare('SELECT * FROM admins WHERE id = ?');
    $stmt->execute([$id]);
    return $stmt->fetch() ?: fail('User not found', 404);
}

function other_active_owners(int $exceptId): int
{
    $stmt = db()->prepare("SELECT COUNT(*) FROM admins WHERE role = 'owner' AND is_active = 1 AND id <> ?");
    $stmt->execute([$exceptId]);
    return (int) $stmt->fetchColumn();
}

function check_role($role, array &$errors): void
{
    if (!in_array($role, ['owner', 'editor'], true)) {
        $errors['role'] = 'Choose a role';
    }
}

function check_password(string $pw, array &$errors): void
{
    if (strlen($pw) < MIN_PASSWORD) {
        $errors['password'] = 'Use at least ' . MIN_PASSWORD . ' characters';
    }
}

function create_user(array $me, array $b): void
{
    $name = trim((string) ($b['name'] ?? ''));
    $email = strtolower(trim((string) ($b['email'] ?? '')));
    $password = (string) ($b['password'] ?? '');
    $role = $b['role'] ?? 'editor';

    $errors = [];
    if ($name === '' || mb_strlen($name) > 100) $errors['name'] = 'Name is required';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) $errors['email'] = 'Enter a valid email';
    check_password($password, $errors);
    check_role($role, $errors);
    if (!isset($errors['email'])) {
        $exists = db()->prepare('SELECT 1 FROM admins WHERE email = ?');
        $exists->execute([$email]);
        if ($exists->fetchColumn()) $errors['email'] = 'This email already has an account';
    }
    if ($errors) {
        fail('Please fix the highlighted fields', 422, ['fields' => $errors]);
    }

    db()->prepare('INSERT INTO admins (name, email, password_hash, role, created_by) VALUES (?, ?, ?, ?, ?)')
        ->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), $role, $me['id']]);
    json_out(['users' => all_users()], 201);
}

function update_user(array $me, int $id, array $b): void
{
    $user = find_user($id);
    $self = $id === $me['id'];
    $sets = [];
    $errors = [];

    if (array_key_exists('name', $b)) {
        $name = trim((string) $b['name']);
        if ($name === '' || mb_strlen($name) > 100) $errors['name'] = 'Name is required';
        $sets['name'] = $name;
    }
    if (array_key_exists('role', $b) && $b['role'] !== $user['role']) {
        check_role($b['role'], $errors);
        if ($self) fail("You can't change your own role", 422);
        if ($user['role'] === 'owner' && $user['is_active'] && !other_active_owners($id)) fail('At least one owner must remain', 422);
        $sets['role'] = $b['role'];
    }
    if (array_key_exists('is_active', $b) && (bool) $b['is_active'] !== (bool) $user['is_active']) {
        if ($self) fail("You can't deactivate yourself", 422);
        if (!$b['is_active'] && $user['role'] === 'owner' && !other_active_owners($id)) fail('At least one owner must remain', 422);
        $sets['is_active'] = $b['is_active'] ? 1 : 0;
    }
    if (isset($b['password']) && $b['password'] !== '') {
        check_password((string) $b['password'], $errors);
        $sets['password_hash'] = password_hash((string) $b['password'], PASSWORD_DEFAULT);
    }
    if ($errors) {
        fail('Please fix the highlighted fields', 422, ['fields' => $errors]);
    }

    if ($sets) {
        $sql = implode(', ', array_map(fn ($k) => "$k = :$k", array_keys($sets)));
        db()->prepare("UPDATE admins SET $sql WHERE id = :id")->execute($sets + ['id' => $id]);
    }
    json_out(['users' => all_users()]);
}

function delete_user(array $me, int $id): void
{
    $user = find_user($id);
    if ($id === $me['id']) fail("You can't delete your own account", 422);
    if ($user['role'] === 'owner' && $user['is_active'] && !other_active_owners($id)) fail('At least one owner must remain', 422);
    db()->prepare('DELETE FROM admins WHERE id = ?')->execute([$id]);
    json_out(['users' => all_users()]);
}
