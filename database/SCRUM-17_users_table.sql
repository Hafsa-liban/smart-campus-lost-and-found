CREATE DATABASE IF NOT EXISTS lost_and_found
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lost_and_found;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  student_id    VARCHAR(30)   NULL UNIQUE,
  phone         VARCHAR(30)   NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('student', 'staff', 'admin') NOT NULL DEFAULT 'student',
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (full_name, email, student_id, phone, password_hash, role) VALUES
  ('Leylo mohamed',    '230200001@ostimteknik.edu.tr', '230200001', '+90 555 000 0001', '$2b$10$O8HRs5iouEs9NET4hOLuJ.AeQTa7SCjixshq/POmTI/WOdpy7Wrrm', 'student'),
  ('Mohamed Ali',   '230200002@ostimteknik.edu.tr', '230200002', '+90 555 000 0002', '$2b$10$O8HRs5iouEs9NET4hOLuJ.AeQTa7SCjixshq/POmTI/WOdpy7Wrrm', 'student'),
  ('zakiya omar',     '230200003@ostimteknik.edu.tr', '230200003', NULL,               '$2b$10$O8HRs5iouEs9NET4hOLuJ.AeQTa7SCjixshq/POmTI/WOdpy7Wrrm', 'student'),
  ('Security Desk', 'security@ostimteknik.edu.tr',  NULL,        '+90 555 000 0099', '$2b$10$oBxyuPgW79ODJ9XS5IbsNeYJdeIXCtONtn/jn7lhVLgvlfDOi38DW', 'staff'),
  ('Admin User',    'admin@ostimteknik.edu.tr',     NULL,        NULL,               '$2b$10$UeuraC5HQjZVEIe6L4/WX.UiVSclRKCrWb3LyZuh/Tqi1Il0i25wK', 'admin');