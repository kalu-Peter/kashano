<?php
// Create an OWNER admin account (can manage other admins), or reset its password if the email exists.
// Use this for the first account; owners can add more people from the admin Users page.
// Usage (from the project root):  php database/create_admin.php you@example.com "Your Name"
// The password is asked for on the terminal so it never lands in shell history.

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../api/lib/db.php';

[$script, $email, $name] = array_pad($argv, 3, null);
if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Usage: php database/create_admin.php email \"Full name\"\n");
    exit(1);
}
$name = trim($name ?: 'Admin');

fwrite(STDOUT, 'Password (at least 10 characters): ');
$password = trim((string) fgets(STDIN));
if (strlen($password) < 10) {
    fwrite(STDERR, "Password too short.\n");
    exit(1);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
db()->prepare(
    "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, 'owner')
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = 'owner', is_active = 1"
)->execute([$name, strtolower($email), $hash]);

fwrite(STDOUT, "Admin saved: $email\n");
