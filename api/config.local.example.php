<?php
// Copy to config.local.php on the server and fill in the real values.
return [
    'db_host' => 'localhost',
    'db_name' => 'kashano',
    'db_user' => 'kashano_app',
    'db_pass' => 'change-me',
    'secure_cookies' => true,
    // Any long random string, e.g. output of: php -r "echo bin2hex(random_bytes(32));"
    'analytics_secret' => 'paste-a-long-random-string-here',

    // Orders
    'order_email' => 'orders@your-domain.co.tz',
    'admin_whatsapp' => ['+255 783 716 161'],
    'admin_url' => 'https://your-domain.co.tz/#/admin/orders',

    // Email: cPanel > Email Accounts > Connect Devices shows these values.
    'mail_driver' => 'smtp',
    'mail_from' => 'orders@your-domain.co.tz',
    'smtp_host' => 'mail.your-domain.co.tz',
    'smtp_port' => 465,
    'smtp_secure' => 'ssl',
    'smtp_user' => 'orders@your-domain.co.tz',
    'smtp_pass' => 'the-mailbox-password',

    // WhatsApp Cloud API (Meta Business > WhatsApp > API Setup)
    'whatsapp_driver' => 'cloud',
    'whatsapp_token' => 'permanent-system-user-token',
    'whatsapp_phone_number_id' => '123456789012345',
];
