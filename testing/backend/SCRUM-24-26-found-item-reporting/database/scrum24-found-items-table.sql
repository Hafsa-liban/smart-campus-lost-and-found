-- SCRUM-24: found_items table. Safe to run more than once.
USE lost_and_found;

CREATE TABLE IF NOT EXISTS found_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  location_found VARCHAR(150) NOT NULL,
  date_found DATETIME NOT NULL,
  current_location VARCHAR(150),
  photo_url VARCHAR(255),
  status ENUM('open', 'matched', 'closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (user_id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
