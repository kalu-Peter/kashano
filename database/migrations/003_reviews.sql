-- Adds customer reviews. Run once on an existing database:
--   C:/xampp/mysql/bin/mysql -u root kashano < database/migrations/003_reviews.sql
-- Fresh installs don't need this: schema.sql already contains this table.

-- Reviews are written by visitors and shown on the product page only after an admin approves them.
CREATE TABLE IF NOT EXISTS reviews (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id   INT UNSIGNED NOT NULL,
  author_name  VARCHAR(80)  NOT NULL,
  location     VARCHAR(80)  NULL,                 -- optional town, shown next to the name
  rating       TINYINT UNSIGNED NOT NULL,         -- 1 to 5
  body         TEXT         NOT NULL,
  lang         CHAR(2)      NOT NULL DEFAULT 'sw',
  status       ENUM('pending','approved','hidden') NOT NULL DEFAULT 'pending',
  ip_hash      CHAR(16)     NOT NULL,             -- for rate limiting only; not the IP itself
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at  DATETIME     NULL,
  reviewed_by  INT UNSIGNED NULL,
  KEY ix_reviews_product_status (product_id, status, created_at),
  KEY ix_reviews_status_time (status, created_at),
  KEY ix_reviews_ip_time (ip_hash, created_at),
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES admins (id) ON DELETE SET NULL,
  CONSTRAINT ck_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;
