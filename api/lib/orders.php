<?php
// Orders: shared by the public checkout (api/orders.php) and the admin list (api/admin/orders.php).

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/notify.php';

const ORDER_STATUSES = ['new', 'confirmed', 'sent', 'completed', 'cancelled'];

function order_ref(int $id): string
{
    return 'KH-' . str_pad((string) $id, 5, '0', STR_PAD_LEFT);
}

/**
 * Phone number as digits with country code, or null if it can't be one.
 * Local Tanzanian numbers (07xx…, 06xx…) get 255; other countries must type their code (+254…).
 */
function normalize_phone(string $raw): ?string
{
    $d = preg_replace('/\D/', '', $raw);
    if (str_starts_with($d, '00')) {
        $d = substr($d, 2);
    } elseif (preg_match('/^0[67]\d{8}$/', $d)) {
        $d = '255' . substr($d, 1);
    } elseif (preg_match('/^[67]\d{8}$/', $d)) {
        $d = '255' . $d;
    }
    return preg_match('/^[1-9]\d{9,14}$/', $d) ? $d : null;
}

function pretty_phone(string $digits): string
{
    return preg_match('/^(\d{3})(\d{3})(\d{3})(\d{3})$/', $digits, $m) ? "+$m[1] $m[2] $m[3] $m[4]" : "+$digits";
}

/** The order with its items and message log, or null. */
function load_order(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM orders WHERE id = ?');
    $stmt->execute([$id]);
    $order = $stmt->fetch();
    if (!$order) {
        return null;
    }
    $items = db()->prepare('SELECT product_name, size, quantity FROM order_items WHERE order_id = ? ORDER BY id');
    $items->execute([$id]);
    $order['items'] = $items->fetchAll();
    $notes = db()->prepare('SELECT channel, recipient, status, error, created_at FROM order_notifications WHERE order_id = ? ORDER BY id');
    $notes->execute([$id]);
    $order['notifications'] = $notes->fetchAll();
    return $order;
}

function order_out(array $o): array
{
    return [
        'id' => (int) $o['id'],
        'ref' => order_ref((int) $o['id']),
        'name' => $o['customer_name'],
        'phone' => pretty_phone($o['phone']),
        'phoneDigits' => $o['phone'],
        'email' => $o['email'],
        'location' => $o['location'],
        'note' => $o['note'],
        'lang' => $o['lang'],
        'status' => $o['status'],
        'createdAt' => $o['created_at'],
        'items' => array_map(fn ($i) => [
            'name' => $i['product_name'],
            'size' => $i['size'],
            'quantity' => (int) $i['quantity'],
        ], $o['items'] ?? []),
        'notifications' => array_map(fn ($n) => [
            'channel' => $n['channel'],
            'recipient' => $n['recipient'],
            'status' => $n['status'],
            'error' => $n['error'],
        ], $o['notifications'] ?? []),
    ];
}

// ---------- Message content ----------

function item_line(array $i): string
{
    return $i['quantity'] . ' × ' . $i['product_name'] . ($i['size'] ? " ({$i['size']})" : '');
}

function h(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
}

/** Minimal HTML email: a heading, some paragraphs (already escaped) and the item list. */
function email_html(string $heading, array $paragraphs, array $items, string $itemsLabel): string
{
    $rows = '';
    foreach ($items as $i) {
        $rows .= '<tr><td style="padding:6px 10px;border-bottom:1px solid #d6e4d9">' . h($i['product_name'])
            . ($i['size'] ? ' <span style="color:#4a5d50">(' . h($i['size']) . ')</span>' : '')
            . '</td><td style="padding:6px 10px;border-bottom:1px solid #d6e4d9;text-align:right"><b>× ' . (int) $i['quantity'] . '</b></td></tr>';
    }
    $body = '';
    foreach ($paragraphs as $p) {
        $body .= '<p style="margin:0 0 12px">' . $p . '</p>';
    }
    return '<!DOCTYPE html><html><body style="margin:0;background:#e8f2ea;font-family:Arial,Helvetica,sans-serif;color:#14231a">'
        . '<div style="max-width:560px;margin:0 auto;padding:24px 16px">'
        . '<div style="background:#123a20;color:#fff;padding:16px 20px;border-radius:12px 12px 0 0;font-size:18px"><b>Kashano Herbal Medicine Centre</b></div>'
        . '<div style="background:#fff;padding:20px;border-radius:0 0 12px 12px;line-height:1.5">'
        . '<h1 style="font-size:22px;color:#1e5631;margin:0 0 14px">' . h($heading) . '</h1>'
        . $body
        . '<p style="margin:16px 0 6px"><b>' . h($itemsLabel) . '</b></p>'
        . '<table style="width:100%;border-collapse:collapse;font-size:15px">' . $rows . '</table>'
        . '</div>'
        . '<p style="font-size:12px;color:#4a5d50;margin:14px 4px 0">Nyangao, Mahiwa, Mtama, Lindi, Tanzania</p>'
        . '</div></body></html>';
}

/**
 * Sends the four order messages: admin email + WhatsApp, customer email (if given) + WhatsApp.
 * A failure in one never stops the others; every attempt is recorded in order_notifications.
 * Returns ['admin_email' => 'sent'|'logged'|'failed', ...].
 */
function notify_order(int $orderId): array
{
    $o = load_order($orderId);
    $ref = order_ref($orderId);
    $items = $o['items'];
    $itemsText = implode(', ', array_map('item_line', $items));
    $phone = pretty_phone($o['phone']);
    $en = $o['lang'] === 'en';
    $adminUrl = (string) config('admin_url');
    $results = [];

    $record = function (string $channel, string $to, callable $send) use ($orderId, &$results) {
        try {
            $status = $send();
            $error = null;
        } catch (Throwable $e) {
            $status = 'failed';
            $error = substr($e->getMessage(), 0, 500);
            error_log("Order $orderId $channel to $to failed: " . $e->getMessage());
        }
        db()->prepare('INSERT INTO order_notifications (order_id, channel, recipient, status, error) VALUES (?, ?, ?, ?, ?)')
            ->execute([$orderId, $channel, $to, $status, $error]);
        $results[$channel] = $status;
    };

    // --- Admin email ---
    $adminEmail = (string) config('order_email');
    $details = [
        '<b>Mteja / Customer:</b> ' . h($o['customer_name']),
        '<b>Simu / Phone:</b> <a href="https://wa.me/' . h($o['phone']) . '">' . h($phone) . '</a>',
        $o['email'] ? '<b>Barua pepe / Email:</b> ' . h($o['email']) : null,
        '<b>Mahali / Location:</b> ' . h($o['location']),
        $o['note'] ? '<b>Maelezo / Note:</b> ' . nl2br(h($o['note'])) : null,
        '<a href="' . h($adminUrl) . '">Fungua oda kwenye admin / Open orders in admin</a>',
    ];
    $adminText = "Oda mpya / New order $ref\n\nMteja: {$o['customer_name']}\nSimu: $phone\n"
        . ($o['email'] ? "Email: {$o['email']}\n" : '')
        . "Mahali: {$o['location']}\n" . ($o['note'] ? "Maelezo: {$o['note']}\n" : '')
        . "\nBidhaa:\n" . implode("\n", array_map('item_line', $items)) . "\n\n$adminUrl\n";
    $record('admin_email', $adminEmail, fn () => send_email(
        $adminEmail,
        "Oda mpya $ref – {$o['customer_name']}",
        email_html("Oda mpya / New order $ref", array_filter($details), $items, 'Bidhaa / Items'),
        $adminText,
        $o['email'] ?: null
    ));

    // --- Admin WhatsApp (template new_order_admin, en):
    // "New order {{1}} from {{2}} ({{3}}). Items: {{4}}. Location: {{5}}. See the admin panel for details."
    foreach ((array) config('admin_whatsapp') as $number) {
        $digits = normalize_phone((string) $number);
        if (!$digits) {
            continue;
        }
        $params = [$ref, $o['customer_name'], $phone, $itemsText, $o['location']];
        $record('admin_whatsapp', "+$digits", fn () => send_whatsapp(
            $digits,
            (string) config('whatsapp_template_admin'),
            'en',
            $params,
            "New order $ref from {$o['customer_name']} ($phone). Items: $itemsText. Location: {$o['location']}. See the admin panel for details."
        ));
    }

    // --- Customer email ---
    if ($o['email']) {
        $name = h($o['customer_name']);
        $paragraphs = $en
            ? [
                "Hello $name,",
                'Thank you for your order. We have received it and will call or message you on <b>' . h($phone) . '</b> soon to confirm the price, payment and delivery.',
                'Order number: <b>' . h($ref) . '</b>',
                'Questions? Just reply to this email or WhatsApp us on +255 783 716 161.',
            ]
            : [
                "Habari $name,",
                'Asante kwa oda yako. Tumeipokea na tutakupigia au kukuandikia kwenye <b>' . h($phone) . '</b> hivi punde kuthibitisha bei, malipo na usafirishaji.',
                'Namba ya oda: <b>' . h($ref) . '</b>',
                'Una swali? Jibu barua pepe hii au tuandikie WhatsApp +255 783 716 161.',
            ];
        $text = $en
            ? "Hello {$o['customer_name']},\n\nThank you for your order $ref. We will contact you on $phone soon to confirm the price, payment and delivery.\n\nItems:\n"
            : "Habari {$o['customer_name']},\n\nAsante kwa oda yako $ref. Tutawasiliana nawe kwenye $phone hivi punde kuthibitisha bei, malipo na usafirishaji.\n\nBidhaa:\n";
        $text .= implode("\n", array_map('item_line', $items)) . "\n\nKashano Herbal Medicine Centre\n";
        $record('customer_email', $o['email'], fn () => send_email(
            $o['email'],
            $en ? "We received your order $ref" : "Tumepokea oda yako $ref",
            email_html($en ? 'Order received' : 'Oda imepokelewa', $paragraphs, $items, $en ? 'Your order' : 'Oda yako'),
            $text,
            $adminEmail
        ));
    }

    // --- Customer WhatsApp (template order_received, sw + en):
    // sw: "Habari {{1}}, tumepokea oda yako {{2}}: {{3}}. Tutakupigia au kukuandikia hivi punde kuthibitisha bei, malipo na usafirishaji. Asante kwa kuchagua Kashano Herbal Medicine Centre."
    // en: "Hello {{1}}, we have received your order {{2}}: {{3}}. We will call or message you soon to confirm the price, payment and delivery. Thank you for choosing Kashano Herbal Medicine Centre."
    $params = [$o['customer_name'], $ref, $itemsText];
    $preview = $en
        ? "Hello {$o['customer_name']}, we have received your order $ref: $itemsText. We will call or message you soon to confirm the price, payment and delivery. Thank you for choosing Kashano Herbal Medicine Centre."
        : "Habari {$o['customer_name']}, tumepokea oda yako $ref: $itemsText. Tutakupigia au kukuandikia hivi punde kuthibitisha bei, malipo na usafirishaji. Asante kwa kuchagua Kashano Herbal Medicine Centre.";
    $record('customer_whatsapp', "+{$o['phone']}", fn () => send_whatsapp(
        $o['phone'],
        (string) config('whatsapp_template_customer'),
        $en ? 'en' : 'sw',
        $params,
        $preview
    ));

    return $results;
}
