-- SCRUM-20: only needed if the categories / lost_items tables do not exist yet.
-- Safe to run more than once (IF NOT EXISTS / INSERT IGNORE).
USE lost_and_found;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

INSERT IGNORE INTO categories (name) VALUES
  ('Electronics'), ('Documents'), ('Keys'), ('Bags'), ('Wallets'), ('Other');

CREATE TABLE IF NOT EXISTS lost_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  location_lost VARCHAR(150) NOT NULL,
  date_lost DATETIME NOT NULL,
  photo_url VARCHAR(255),
  status ENUM('open', 'matched', 'closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (user_id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
