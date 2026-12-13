<?php
// Sends email (PHPMailer over SMTP) and WhatsApp (Meta Cloud API template messages).
// With the 'log' drivers (the default) nothing leaves the machine: emails become .eml files and
// WhatsApp messages lines in a log, both under api/storage/.
// Each function returns 'sent' or 'logged', or throws RuntimeException with a short reason.

require_once __DIR__ . '/db.php';

use PHPMailer\PHPMailer\Exception as MailException;
use PHPMailer\PHPMailer\PHPMailer;

function storage_path(string $name): string
{
    $dir = __DIR__ . '/../storage';
    $path = $dir . '/' . $name;
    $parent = dirname($path);
    if (!is_dir($parent) && !mkdir($parent, 0775, true) && !is_dir($parent)) {
        throw new RuntimeException("Can't create $parent");
    }
    return $path;
}

function send_email(string $to, string $subject, string $html, string $text, ?string $replyTo = null): string
{
    $autoload = __DIR__ . '/../vendor/autoload.php';
    if (!is_file($autoload)) {
        throw new RuntimeException('PHPMailer is missing: run "composer install" in the project root');
    }
    require_once $autoload;

    $mail = new PHPMailer(true);
    try {
        $mail->CharSet = PHPMailer::CHARSET_UTF8;
        $mail->setFrom((string) config('mail_from'), (string) config('mail_from_name'));
        $mail->addAddress($to);
        if ($replyTo) {
            $mail->addReplyTo($replyTo);
        }
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $html;
        $mail->AltBody = $text;

        if (config('mail_driver') !== 'smtp') {
            $mail->preSend();
            $file = storage_path('mail/' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.eml');
            file_put_contents($file, $mail->getSentMIMEMessage());
            return 'logged';
        }

        $mail->isSMTP();
        $mail->Host = (string) config('smtp_host');
        $mail->Port = (int) config('smtp_port');
        $mail->SMTPAuth = true;
        $mail->Username = (string) config('smtp_user');
        $mail->Password = (string) config('smtp_pass');
        $mail->SMTPSecure = config('smtp_secure') === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Timeout = 15;
        $mail->send();
        return 'sent';
    } catch (MailException $e) {
        throw new RuntimeException('Email: ' . ($mail->ErrorInfo ?: $e->getMessage()));
    }
}

/** WhatsApp template parameters may not contain newlines, tabs or 4+ spaces in a row. */
function wa_param(string $s, int $max = 900): string
{
    $s = trim(preg_replace('/\s+/u', ' ', $s));
    return mb_strlen($s) > $max ? mb_substr($s, 0, $max - 1) . '…' : $s;
}

/**
 * Sends an approved template. $params fill {{1}}, {{2}}… in order; $preview is the readable text
 * written to the log in development.
 */
function send_whatsapp(string $toDigits, string $template, string $lang, array $params, string $preview): string
{
    $params = array_map('wa_param', $params);

    if (config('whatsapp_driver') !== 'cloud') {
        $line = sprintf("[%s] to +%s  template=%s/%s\n%s\n\n", date('Y-m-d H:i:s'), $toDigits, $template, $lang, $preview);
        file_put_contents(storage_path('whatsapp.log'), $line, FILE_APPEND | LOCK_EX);
        return 'logged';
    }

    $token = (string) config('whatsapp_token');
    $phoneId = (string) config('whatsapp_phone_number_id');
    if ($token === '' || $phoneId === '') {
        throw new RuntimeException('WhatsApp: whatsapp_token / whatsapp_phone_number_id not set');
    }

    $payload = [
        'messaging_product' => 'whatsapp',
        'to' => $toDigits,
        'type' => 'template',
        'template' => [
            'name' => $template,
            'language' => ['code' => $lang],
            'components' => [[
                'type' => 'body',
                'parameters' => array_map(fn ($p) => ['type' => 'text', 'text' => $p], $params),
            ]],
        ],
    ];

    $ch = curl_init(sprintf('https://graph.facebook.com/%s/%s/messages', config('whatsapp_api_version'), rawurlencode($phoneId)));
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $token, 'Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
    ]);
    $body = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);

    if ($body === false) {
        throw new RuntimeException('WhatsApp: ' . $curlError);
    }
    if ($status < 200 || $status >= 300) {
        $err = json_decode($body, true)['error'] ?? [];
        throw new RuntimeException('WhatsApp ' . $status . ': ' . ($err['message'] ?? substr($body, 0, 200)));
    }
    return 'sent';
}
