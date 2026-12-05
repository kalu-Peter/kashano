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
];
