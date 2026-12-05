<?php
// Default settings for local development (XAMPP: user root, no password).
// On the live server, copy config.local.example.php to config.local.php and fill it in.
// config.local.php is git-ignored and overrides anything here.

$config = [
    'db_host' => '127.0.0.1',
    'db_port' => 3306,
    'db_name' => 'kashano',
    'db_user' => 'root',
    'db_pass' => '',
    // Set to true when the site is served over HTTPS so the login cookie is never sent in clear text.
    'secure_cookies' => false,
    'max_upload_bytes' => 3 * 1024 * 1024,
    // Dates in the analytics dashboard are counted in this timezone.
    'timezone' => 'Africa/Dar_es_Salaam',
    // Secret mixed into the daily visitor hash. Set a long random value in config.local.php.
    'analytics_secret' => 'dev-only-change-me',
];

$local = __DIR__ . '/config.local.php';
if (is_file($local)) {
    $config = array_merge($config, require $local);
}

return $config;
