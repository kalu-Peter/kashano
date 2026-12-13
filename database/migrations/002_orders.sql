-- Adds cart orders. Run once on an existing database:
--   C:/xampp/mysql/bin/mysql -u root kashano < database/migrations/002_orders.sql
-- Fresh installs don't need this: schema.sql already contains these tables.

CREATE TABLE IF NOT EXISTS orders (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_name  VARCHAR(100) NOT NULL,
  phone          VARCHAR(20)  NOT NULL,            -- digits with country code, e.g. 255783716161
  email          VARCHAR(190) NULL,
  location       VARCHAR(200) NOT NULL,            -- town / region for delivery
  note           TEXT         NULL,
  lang           CHAR(2)      NOT NULL DEFAULT 'sw',  -- language the customer ordered in; used for their messages
  status         ENUM('new','confirmed','sent','completed','cancelled') NOT NULL DEFAULT 'new',
  ip_hash        CHAR(16)     NOT NULL,            -- for rate limiting only; not the IP itself
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by     INT UNSIGNED NULL,
  KEY ix_orders_status_time (status, created_at),
  KEY ix_orders_ip_time (ip_hash, created_at),
  CONSTRAINT fk_orders_updated_by FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id     INT UNSIGNED NOT NULL,
  product_id   INT UNSIGNED NULL,
  product_name VARCHAR(150) NOT NULL,              -- copied so the order still reads right if the product changes
  size         VARCHAR(60)  NULL,
  quantity     SMALLINT UNSIGNED NOT NULL,
  KEY ix_order_items_order (order_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- One row per email / WhatsApp message sent about an order, so the admin can see what reached whom.
CREATE TABLE IF NOT EXISTS order_notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id   INT UNSIGNED NOT NULL,
  channel    ENUM('admin_email','admin_whatsapp','customer_email','customer_whatsapp') NOT NULL,
  recipient  VARCHAR(190) NOT NULL,
  status     ENUM('sent','logged','failed') NOT NULL,  -- logged = written to a file in development
  error      VARCHAR(500) NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_order_notifications_order (order_id),
  CONSTRAINT fk_order_notifications_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB;
