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

    // ---------- Orders ----------
    // Where new-order alerts go. Use the shop's own inbox once it exists.
    'order_email' => 'orders@example.com',
    // WhatsApp numbers that get new-order alerts (with country code).
    'admin_whatsapp' => ['+255 783 716 161'],
    // Most orders one connection (IP) can place per hour; each order sends paid messages.
    'orders_per_hour' => 5,
    // Link to the admin orders page, put in alerts. Set to the live address on the server.
    'admin_url' => 'http://localhost:5173/#/admin/orders',

    // ---------- Reviews ----------
    // Most reviews one connection (IP) can post per hour. New reviews wait for approval in Admin → Reviews.
    'reviews_per_hour' => 3,

    // ---------- Email ----------
    // 'log'  = development: each email is saved as an .eml file in api/storage/mail/ (double-click to open).
    // 'smtp' = really send, using the smtp_* settings below.
    'mail_driver' => 'log',
    'mail_from' => 'orders@example.com',
    'mail_from_name' => 'Kashano Herbal Medicine Centre',
    'smtp_host' => '',
    'smtp_port' => 587,
    'smtp_secure' => 'tls',   // 'tls' for port 587, 'ssl' for port 465
    'smtp_user' => '',
    'smtp_pass' => '',

    // ---------- WhatsApp ----------
    // 'log'   = development: messages are written to api/storage/whatsapp.log.
    // 'cloud' = really send through the WhatsApp Business Cloud API (Meta). Needs the values below and
    //           two approved message templates; see README "WhatsApp messages".
    'whatsapp_driver' => 'log',
    'whatsapp_token' => '',
    'whatsapp_phone_number_id' => '',
    'whatsapp_api_version' => 'v23.0',
    'whatsapp_template_admin' => 'new_order_admin',       // language: en
    'whatsapp_template_customer' => 'order_received',     // created in sw and en
];

$local = __DIR__ . '/config.local.php';
if (is_file($local)) {
    $config = array_merge($config, require $local);
}

return $config;
