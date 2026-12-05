<?php
// Admin product management. Every call needs a logged-in admin.
//   GET    /api/admin/products.php          -> { categories, products } (hidden products included)
//   POST   /api/admin/products.php          multipart form: create, or update when `id` is sent
//   DELETE /api/admin/products.php?id=12

require __DIR__ . '/../lib/http.php';

const UPLOAD_DIR = __DIR__ . '/../uploads/products';
const UPLOAD_URL = '/api/uploads/products';
const IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

$adminId = require_admin()['id'];

switch (method()) {
    case 'GET':
        list_all();
    case 'POST':
        save($adminId);
    case 'DELETE':
        remove((int) ($_GET['id'] ?? 0));
    default:
        fail('Method not allowed', 405);
}

function list_all(): void
{
    $categories = db()->query('SELECT slug, name_sw, name_en FROM categories ORDER BY sort_order, id')->fetchAll();
    $rows = db()->query(PRODUCT_SELECT . ' ORDER BY p.sort_order, p.id')->fetchAll();
    json_out([
        'categories' => array_map(fn ($c) => ['id' => $c['slug'], 'sw' => $c['name_sw'], 'en' => $c['name_en']], $categories),
        'products' => array_map('product_out', $rows),
    ]);
}

function find_product(int $id): ?array
{
    $stmt = db()->prepare(PRODUCT_SELECT . ' WHERE p.id = ?');
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function text(string $key, int $max = 0): ?string
{
    $v = trim((string) ($_POST[$key] ?? ''));
    if ($v === '') {
        return null;
    }
    return $max ? mb_substr($v, 0, $max) : $v;
}

function slugify(string $s): string
{
    $s = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', (iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s) ?: $s)), '-'));
    return substr($s, 0, 100) ?: 'product';
}

function unique_slug(string $base, int $exceptId): string
{
    $stmt = db()->prepare('SELECT 1 FROM products WHERE slug = ? AND id <> ?');
    for ($n = 1, $slug = $base; ; $slug = $base . '-' . ++$n) {
        $stmt->execute([$slug, $exceptId]);
        if (!$stmt->fetchColumn()) {
            return $slug;
        }
    }
}

/** Saves an uploaded image and returns its web path, or null when no file was sent. */
function store_upload(): ?string
{
    $f = $_FILES['image'] ?? null;
    if (!$f || $f['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ($f['error'] !== UPLOAD_ERR_OK) {
        fail('Image upload failed (code ' . $f['error'] . ')', 422, ['field' => 'image']);
    }
    if ($f['size'] > config('max_upload_bytes')) {
        fail('Image is larger than ' . round(config('max_upload_bytes') / 1048576) . ' MB', 422, ['field' => 'image']);
    }
    $type = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    if (!isset(IMAGE_TYPES[$type]) || !getimagesize($f['tmp_name'])) {
        fail('Image must be JPG, PNG or WebP', 422, ['field' => 'image']);
    }
    if (!is_dir(UPLOAD_DIR)) {
        mkdir(UPLOAD_DIR, 0755, true);
    }
    $name = bin2hex(random_bytes(12)) . '.' . IMAGE_TYPES[$type];
    if (!move_uploaded_file($f['tmp_name'], UPLOAD_DIR . '/' . $name)) {
        fail('Could not save the image', 500);
    }
    return UPLOAD_URL . '/' . $name;
}

/** Deletes a file only if it is one we uploaded (never the bundled /products/*.jpg). */
function delete_upload(?string $path): void
{
    if ($path && str_starts_with($path, UPLOAD_URL . '/')) {
        $file = UPLOAD_DIR . '/' . basename($path);
        if (is_file($file)) {
            unlink($file);
        }
    }
}

function save(int $adminId): void
{
    $id = (int) ($_POST['id'] ?? 0);
    $existing = $id ? find_product($id) : null;
    if ($id && !$existing) {
        fail('Product not found', 404);
    }

    $errors = [];
    $name = text('name', 150);
    $descSw = text('description_sw');
    $descEn = text('description_en');
    if (!$name) $errors['name'] = 'Name is required';
    if (!$descSw) $errors['description_sw'] = 'Swahili description is required';
    if (!$descEn) $errors['description_en'] = 'English description is required';

    $cat = db()->prepare('SELECT id FROM categories WHERE slug = ?');
    $cat->execute([text('category') ?? '']);
    $categoryId = $cat->fetchColumn();
    if (!$categoryId) $errors['category'] = 'Choose a category';

    $color = text('color') ?? '#1e5631';
    if (!preg_match('/^#[0-9a-fA-F]{6}$/', $color)) $errors['color'] = 'Colour must look like #1e5631';

    if ($errors) {
        fail('Please fix the highlighted fields', 422, ['fields' => $errors]);
    }

    $slug = unique_slug(slugify(text('slug') ?? $name), $id);

    $image = $existing['image'] ?? null;
    $uploaded = store_upload();
    if ($uploaded || !empty($_POST['remove_image'])) {
        $old = $image;
        $image = $uploaded;
    }

    $data = [
        'slug' => $slug,
        'category_id' => $categoryId,
        'name' => $name,
        'size' => text('size', 60),
        'color' => strtolower($color),
        'image' => $image,
        'description_sw' => $descSw,
        'description_en' => $descEn,
        'usage_sw' => text('usage_sw'),
        'usage_en' => text('usage_en'),
        'caution_sw' => text('caution_sw'),
        'caution_en' => text('caution_en'),
        'is_active' => isset($_POST['is_active']) ? (int) (bool) $_POST['is_active'] : 1,
        // Empty order: keep the current position, or put a new product last.
        'sort_order' => text('sort_order') !== null
            ? (int) text('sort_order')
            : ($existing ? (int) $existing['sort_order'] : (int) db()->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM products')->fetchColumn()),
        'updated_by' => $adminId,
    ];

    try {
        if ($existing) {
            $sets = implode(', ', array_map(fn ($k) => "$k = :$k", array_keys($data)));
            db()->prepare("UPDATE products SET $sets WHERE id = :id")->execute($data + ['id' => $id]);
        } else {
            $data['created_by'] = $adminId;
            $cols = implode(', ', array_keys($data));
            $vals = implode(', ', array_map(fn ($k) => ":$k", array_keys($data)));
            db()->prepare("INSERT INTO products ($cols) VALUES ($vals)")->execute($data);
            $id = (int) db()->lastInsertId();
        }
    } catch (Throwable $e) {
        delete_upload($uploaded); // don't leave an orphan file behind
        throw $e;
    }

    if (isset($old)) {
        delete_upload($old);
    }

    json_out(['product' => product_out(find_product($id))], $existing ? 200 : 201);
}

function remove(int $id): void
{
    $p = find_product($id);
    if (!$p) {
        fail('Product not found', 404);
    }
    db()->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
    delete_upload($p['image']);
    json_out(['ok' => true]);
}
