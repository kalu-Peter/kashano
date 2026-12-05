-- Upgrade a database created from the first version of schema.sql (before analytics and admin roles).
-- Run once:  mysql -u root kashano < database/migrations/001_analytics_and_roles.sql
-- Fresh installs don't need this: schema.sql already contains these changes.

ALTER TABLE admins
  ADD COLUMN role ENUM('owner','editor') NOT NULL DEFAULT 'editor' AFTER password_hash,
  ADD COLUMN created_by INT UNSIGNED NULL AFTER is_active;

-- Everyone who could log in before keeps full access.
UPDATE admins SET role = 'owner';

CREATE TABLE IF NOT EXISTS events (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type         ENUM('page_view','order_click','contact_click') NOT NULL,
  product_id   INT UNSIGNED NULL,
  product_name VARCHAR(150) NULL,
  visitor      CHAR(16)     NOT NULL,
  lang         CHAR(2)      NOT NULL DEFAULT 'sw',
  device       ENUM('mobile','tablet','desktop') NOT NULL DEFAULT 'mobile',
  referrer     VARCHAR(190) NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_events_time_type (created_at, type),
  KEY ix_events_visitor (visitor, created_at),
  KEY ix_events_product (product_id),
  CONSTRAINT fk_events_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
) ENGINE=InnoDB;
