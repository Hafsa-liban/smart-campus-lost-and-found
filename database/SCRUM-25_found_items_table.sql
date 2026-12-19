USE lost_and_found;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS found_items;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE found_items (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id          INT UNSIGNED  NOT NULL,
  category_id      INT UNSIGNED  NOT NULL,
  title            VARCHAR(100)  NOT NULL,
  description      TEXT          NULL,
  location_found   VARCHAR(150)  NOT NULL,
  date_found       DATETIME      NOT NULL,
  current_location VARCHAR(150)  NULL,
  photo_url        VARCHAR(255)  NULL,
  status           ENUM('unclaimed', 'claimed', 'returned', 'expired') NOT NULL DEFAULT 'unclaimed',
  expires_at       DATETIME      NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL 30 DAY),
  created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                 ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_found_user     FOREIGN KEY (user_id)     REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_found_category FOREIGN KEY (category_id) REFERENCES categories(id),

  INDEX idx_found_status   (status),
  INDEX idx_found_date     (date_found),
  INDEX idx_found_category (category_id),
  INDEX idx_found_expires  (expires_at),
  FULLTEXT INDEX ft_found_text (title, description)
);

INSERT INTO found_items (user_id, category_id, title, description, location_found, date_found, current_location, status) VALUES
  (4, 1, 'Black smartphone', 'iPhone in a black case, back is cracked', 'Library 2nd floor',    '2026-12-01 16:00:00', 'Security office',    'unclaimed'),
  (3, 2, 'Student ID card',  'ID card found on a table',                'Cafeteria',            '2026-12-02 13:00:00', 'Security office',    'unclaimed'),
  (2, 5, 'Grey hoodie',      'Size M, no name on it',                   'Lecture Hall A',       '2026-12-03 11:00:00', 'Lecture Hall A desk', 'unclaimed'),
  (4, 4, 'Brown backpack',   'Contains notebooks and a calculator',     'Bus stop near Gate 1', '2026-11-30 08:45:00', 'Security office',    'returned');

UPDATE found_items SET expires_at = NOW() - INTERVAL 1 DAY WHERE id = 3;
