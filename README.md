# Kashano Herbal Medicine Centre – website

React + Vite, Swahili first with an English toggle.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
npm run preview  # serve the build locally
```

## Admin backend (PHP + MySQL)

Products are managed at `/#/admin` and stored in MySQL. The public site reads them from `/api/products.php`
and falls back to `src/data/products.js` if the API can't be reached.

**One-time setup (XAMPP: start MySQL in the control panel first)**
```bash
C:/xampp/mysql/bin/mysql -u root < database/schema.sql   # creates the `kashano` database and tables
C:/xampp/mysql/bin/mysql -u root < database/seed.sql     # categories + the 7 current products
php database/create_admin.php you@example.com "Your Name" # first OWNER account; asks for a password (10+ chars)
composer install                                          # PHPMailer, into api/vendor/
```
Run `create_admin.php` again with the same email to reset an owner's password from the server.

**Upgrading a database made before analytics/roles existed:** run once
`C:/xampp/mysql/bin/mysql -u root kashano < database/migrations/001_analytics_and_roles.sql`
(existing admins become owners).

**Upgrading a database made before orders existed:** run once
`C:/xampp/mysql/bin/mysql -u root kashano < database/migrations/002_orders.sql`

**Upgrading a database made before reviews existed:** run once
`C:/xampp/mysql/bin/mysql -u root kashano < database/migrations/003_reviews.sql`

**Each time you develop** (two terminals):
```bash
php -S localhost:8000   # from the project root – serves /api
npm run dev             # Vite proxies /api to port 8000
```

| What | File |
|---|---|
| Tables: `admins`, `categories`, `products`, `events`, `login_attempts` | `database/schema.sql` |
| DB connection settings (defaults: root, no password) | `api/config.php`, override in `api/config.local.php` |
| Public catalogue | `api/products.php` |
| Login / logout / session check | `api/auth.php` |
| Add / edit / hide / delete products, image upload | `api/admin/products.php` |
| Admin accounts (owners only) | `api/admin/users.php` |
| Analytics: record events / dashboard figures | `api/track.php`, `api/admin/stats.php` |
| Front-end tracking (page views, WhatsApp clicks) | `src/lib/track.js` |
| Uploaded product images | `api/uploads/products/` (git-ignored) |
| Admin screens | `src/components/admin/` |
| Checkout: save order + send messages | `api/orders.php`, `api/lib/orders.php` |
| Email (PHPMailer) and WhatsApp (Cloud API) sending | `api/lib/notify.php` |
| Admin orders list / status | `api/admin/orders.php`, `src/components/admin/OrdersPage.jsx` |
| Cart (saved in the browser) and checkout page | `src/context/CartContext.jsx`, `src/pages/CartPage.jsx` |
| Product reviews: read / post, and the section on the product page | `api/reviews.php`, `src/components/Reviews.jsx` |
| Admin review approval | `api/admin/reviews.php`, `src/components/admin/ReviewsPage.jsx` |

**Admin roles:** *Owner* manages products, sees analytics and adds/deactivates/deletes admins.
*Editor* manages products and sees analytics. You can't demote, deactivate or delete yourself, and the
last active owner can't be removed. Deactivating someone logs them out on their next click.

**Analytics** (Overview tab): visits per day, "Order" clicks per product, WhatsApp contacts, languages,
devices and referring sites, for 7/30/90 days with change vs the previous period. No cookies and no IP
addresses are stored: a visitor is a hash of IP + browser + a secret that changes daily, so a "visit" is one
person on one day. Bots are ignored. Set `analytics_secret` and `timezone` in `config.local.php`.

Security: passwords are stored with `password_hash`; 5 failed logins per IP lock that IP out for 15 minutes;
the session cookie is HttpOnly + SameSite=Strict; uploads are checked to be real JPG/PNG/WebP (max 3 MB) and
saved under random names in a folder where PHP is switched off.

**Reviews:** every product page has a *Customer reviews* section (star rating, summary, list, and a form).
A new review is saved as *waiting* and appears on the site only after an admin approves it under
**Admin → Reviews**, where it can also be hidden or deleted. Each connection can post at most
`reviews_per_hour` reviews (default 3); bots are caught by a hidden field.

## Orders (cart → email + WhatsApp)

Customers add products to the cart and send the order from `#/kikapu` (name, phone, town; email optional).
The order is saved, then four messages go out: **email + WhatsApp to the admin**, and **email (if given) +
WhatsApp to the customer**, in the language they ordered in. There are no prices on the site, so the centre
calls back to confirm price, payment and delivery. Orders are managed under **Admin → Orders**, which also
shows which messages were sent or failed. If the server can't be reached, the customer is offered a
WhatsApp link with the order already written.

**In development nothing is sent.** `mail_driver` and `whatsapp_driver` default to `log`:
emails are saved as `.eml` files in `api/storage/mail/` (double-click to open) and WhatsApp messages are
written to `api/storage/whatsapp.log`. Set the real values in `api/config.local.php` when ready.

### Email
Create the shop mailbox (e.g. `orders@your-domain.co.tz` in cPanel), then in `config.local.php`:
`order_email`, `mail_from`, `mail_driver => 'smtp'` and the `smtp_*` values (cPanel → Email Accounts →
Connect Devices). For testing with Gmail: `smtp.gmail.com`, port 587, `tls`, and an *app password*.

### WhatsApp messages
Sending from the server needs the **WhatsApp Business Cloud API** (Meta); wa.me links can't send on their own.
1. In Meta Business Manager create a WhatsApp Business account and add a phone number that is **not**
   already used in the WhatsApp app (or migrate it).
2. Create two message templates (category *Utility*) with exactly these variables:
   - `new_order_admin`, English: *New order {{1}} from {{2}} ({{3}}). Items: {{4}}. Location: {{5}}. See the admin panel for details.*
   - `order_received`, Swahili: *Habari {{1}}, tumepokea oda yako {{2}}: {{3}}. Tutakupigia au kukuandikia hivi punde kuthibitisha bei, malipo na usafirishaji. Asante kwa kuchagua Kashano Herbal Medicine Centre.*
   - `order_received`, English: *Hello {{1}}, we have received your order {{2}}: {{3}}. We will call or message you soon to confirm the price, payment and delivery. Thank you for choosing Kashano Herbal Medicine Centre.*
3. Put a permanent system-user token and the phone number ID in `config.local.php`
   (`whatsapp_driver => 'cloud'`, `whatsapp_token`, `whatsapp_phone_number_id`), and the numbers that should
   get alerts in `admin_whatsapp`. Meta charges per template message.

Each connection can place at most `orders_per_hour` orders (default 5), since every order sends paid messages.

## Where things are

| What | File |
|---|---|
| Products (names, descriptions, usage, cautions) | `src/data/products.js` |
| Phones, addresses, mission, services, WhatsApp order number | `src/data/site.js` |
| WhatsApp link + pre-filled messages | `src/lib/whatsapp.js` |
| Language switch (`<T sw en />`, `useT()`) | `src/context/LangContext.jsx` |
| Page sections | `src/components/*.jsx` |
| All styles + colour tokens | `src/index.css` |
| Logo / static images | `public/` |

### Adding a product photo
Put the image in `public/products/` and add `image: '/products/name.jpg'` to that product in `products.js`. The placeholder jar is replaced automatically.

### Bilingual text
Every string is a `{ sw, en }` pair. Inline text uses `<T sw="..." en="..." />`; data uses `const t = useT(); t(pair)`.

## Content rules (keep the site and future app store-safe)
- Describe ingredients, traditional use and directions. Don't claim a product cures a named disease.
- Keep the caution lines and the footer health notice.
- Add Council / TMDA registration numbers to products once the client provides them.

## To confirm with the client
- Founder name (DK Kashano Kashano vs Hamisi Kibwana on older materials)
- Which number receives orders (`ORDER_NUMBER` in `site.js`)
- P.O. Box 243 vs 735
- Prices, product photos, registration numbers

## Deploy
The admin needs a host with PHP 8+ and MySQL (e.g. cPanel). Netlify/Vercel can only serve the static site
(it will show the bundled product list, and the admin won't work there).

1. Create a MySQL database and user in cPanel, then import `database/schema.sql` (remove the `CREATE DATABASE`/`USE` lines if the
   database name differs) and `database/seed.sql`.
2. `composer install --no-dev` and `npm run build`, then upload the contents of `dist/` **and** the `api/` folder
   (including `api/vendor/`) to `public_html`.
3. On the server, copy `api/config.local.example.php` to `api/config.local.php`, fill in the DB details and keep `secure_cookies => true` (HTTPS),
   and add the email / WhatsApp settings (see "Orders" above).
4. Make `api/uploads/products/` writable, and create the first admin with `php database/create_admin.php` over SSH
   (upload `database/` for this step only, then delete it from the server).
