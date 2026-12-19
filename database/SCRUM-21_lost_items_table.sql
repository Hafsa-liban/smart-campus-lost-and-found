USE lost_and_found;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS lost_items;
DROP TABLE IF EXISTS categories;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE categories (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO categories (name) VALUES
  ('Electronics'),
  ('ID / Cards'),
  ('Keys'),
  ('Bags'),
  ('Clothing'),
  ('Books / Stationery'),
  ('Wallets / Money'),
  ('Jewelry / Accessories'),
  ('Water Bottles'),
  ('Other');

CREATE TABLE lost_items (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED  NOT NULL,
  category_id   INT UNSIGNED  NOT NULL,
  title         VARCHAR(100)  NOT NULL,
  description   TEXT          NULL,
  location_lost VARCHAR(150)  NOT NULL,
  date_lost     DATETIME      NOT NULL,
  photo_url     VARCHAR(255)  NULL,
  status        ENUM('open', 'found', 'closed', 'expired') NOT NULL DEFAULT 'open',
  expires_at    DATETIME      NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL 30 DAY),
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_lost_user     FOREIGN KEY (user_id)     REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_lost_category FOREIGN KEY (category_id) REFERENCES categories(id),

  INDEX idx_lost_status   (status),
  INDEX idx_lost_date     (date_lost),
  INDEX idx_lost_category (category_id),
  INDEX idx_lost_expires  (expires_at),
  FULLTEXT INDEX ft_lost_text (title, description)
);

INSERT INTO lost_items (user_id, category_id, title, description, location_lost, date_lost, status) VALUES
  (1, 1, 'Black iPhone 13',        'Black case with a small crack on the back', 'Library 2nd floor',    '2026-12-01 14:30:00', 'open'),
  (2, 2, 'Student ID card',        'Card belongs to Mohamed Ali, 230200002',     'Cafeteria',            '2026-12-02 12:15:00', 'open'),
  (3, 3, 'Keys with red keychain', 'Three keys on a red Galatasaray keychain',  'Engineering Building', '2026-12-03 09:00:00', 'open'),
  (1, 9, 'Blue water bottle',      'Stainless steel, has stickers on it',       'Gym',                  '2026-11-28 18:00:00', 'closed');

UPDATE lost_items SET expires_at = NOW() + INTERVAL 2 DAY WHERE id = 3;
