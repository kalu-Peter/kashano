-- Kashano Herbal Medicine Centre: database schema (MySQL 8 / MariaDB 10.4+)
-- Run once:  mysql -u root < database/schema.sql
-- Then:      mysql -u root kashano < database/seed.sql

CREATE DATABASE IF NOT EXISTS kashano
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kashano;

-- People who can log in to #/admin. Create one with: php database/create_admin.php
CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(190)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,           -- password_hash() output, never plain text
  role          ENUM('owner','editor') NOT NULL DEFAULT 'editor',  -- owners also manage admin users
  is_active     TINYINT(1)    NOT NULL DEFAULT 1,
  created_by    INT UNSIGNED  NULL,
  last_login_at DATETIME      NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB;

-- Failed logins, used to slow down password guessing (5 tries per 15 min per IP).
CREATE TABLE IF NOT EXISTS login_attempts (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ip           VARCHAR(45)  NOT NULL,
  email        VARCHAR(190) NOT NULL,
  attempted_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_login_attempts_ip_time (ip, attempted_at)
) ENGINE=InnoDB;

-- Product groups shown as filter buttons on the site.
CREATE TABLE IF NOT EXISTS categories (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug       VARCHAR(50)  NOT NULL,                -- used by the site, e.g. 'herb', 'oil'
  name_sw    VARCHAR(100) NOT NULL,
  name_en    VARCHAR(100) NOT NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB;

-- The catalogue. Every customer-facing text is stored in Swahili and English.
CREATE TABLE IF NOT EXISTS products (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug           VARCHAR(120) NOT NULL,            -- stable id used in links, e.g. 'womens-care'
  category_id    INT UNSIGNED NOT NULL,
  name           VARCHAR(150) NOT NULL,            -- brand name, same in both languages
  size           VARCHAR(60)  NULL,                -- e.g. '100 ml'
  color          CHAR(7)      NOT NULL DEFAULT '#1e5631',  -- placeholder jar tint when there is no image
  image          VARCHAR(255) NULL,                -- web path, e.g. /api/uploads/products/abc.jpg
  description_sw TEXT         NOT NULL,
  description_en TEXT         NOT NULL,
  usage_sw       TEXT         NULL,
  usage_en       TEXT         NULL,
  caution_sw     TEXT         NULL,
  caution_en     TEXT         NULL,
  is_active      TINYINT(1)   NOT NULL DEFAULT 1,  -- 0 = hidden from the public site
  sort_order     INT          NOT NULL DEFAULT 0,
  created_by     INT UNSIGNED NULL,
  updated_by     INT UNSIGNED NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_products_slug (slug),
  KEY ix_products_listing (is_active, sort_order),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_products_created_by FOREIGN KEY (created_by) REFERENCES admins (id) ON DELETE SET NULL,
  CONSTRAINT fk_products_updated_by FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Site analytics. No cookies: `visitor` is a hash of IP + browser + a salt that changes every day,
-- so one person counts once per day and can't be followed across days.
CREATE TABLE IF NOT EXISTS events (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type         ENUM('page_view','order_click','contact_click') NOT NULL,
  product_id   INT UNSIGNED NULL,                  -- set for order_click
  product_name VARCHAR(150) NULL,                  -- kept so stats survive a product being deleted
  visitor      CHAR(16)     NOT NULL,
  lang         CHAR(2)      NOT NULL DEFAULT 'sw',
  device       ENUM('mobile','tablet','desktop') NOT NULL DEFAULT 'mobile',
  referrer     VARCHAR(190) NULL,                  -- host name only, e.g. facebook.com
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_events_time_type (created_at, type),
  KEY ix_events_visitor (visitor, created_at),
  KEY ix_events_product (product_id),
  CONSTRAINT fk_events_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
) ENGINE=InnoDB;
