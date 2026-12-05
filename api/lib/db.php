<?php

function config(string $key)
{
    static $config = null;
    $config ??= require __DIR__ . '/../config.php';
    return $config[$key] ?? null;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            config('db_host'),
            config('db_port') ?? 3306,
            config('db_name')
        );
        $pdo = new PDO($dsn, config('db_user'), config('db_pass'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        // Make MySQL's NOW()/CURDATE() agree with PHP's local time.
        date_default_timezone_set(config('timezone') ?? 'UTC');
        $pdo->exec("SET time_zone = '" . date('P') . "'");
    }
    return $pdo;
}
