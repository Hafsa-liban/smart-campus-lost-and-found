USE lost_and_found;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS email_notifications;
DROP TABLE IF EXISTS item_matches;
DROP TABLE IF EXISTS email_templates;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE email_templates (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type       ENUM('match_found', 'claim_submitted', 'claim_approved', 'claim_rejected',
                  'item_returned', 'item_closed', 'item_expired', 'post_expiring') NOT NULL UNIQUE,
  subject    VARCHAR(200)  NOT NULL,
  body       TEXT          NOT NULL,
  updated_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                           ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO email_templates (type, subject, body) VALUES
  ('match_found',     'We may have found your {{item_title}}',
   'Hi {{full_name}}, a found item may match your lost item "{{item_title}}". It is kept at {{current_location}}.'),
  ('claim_submitted', 'Someone claimed the {{item_title}} you found',
   'Hi {{full_name}}, someone has claimed the item you found: "{{item_title}}". The claim is waiting for review.'),
  ('claim_approved',  'Your claim for {{item_title}} was approved',
   'Hi {{full_name}}, your claim was approved. You can collect "{{item_title}}" from {{current_location}}. Please bring your student ID.'),
  ('claim_rejected',  'Your claim for {{item_title}} was not approved',
   'Hi {{full_name}}, your claim for "{{item_title}}" was not approved. Please contact the Security Desk for more information.'),
  ('item_returned',   '{{item_title}} has been returned',
   'Hi {{full_name}}, "{{item_title}}" has been returned to its owner. Thank you for using Lost & Found.'),
  ('item_closed',     'Your post "{{item_title}}" was closed',
   'Hi {{full_name}}, your post "{{item_title}}" has been closed.'),
  ('item_expired',    'Your post "{{item_title}}" has expired',
   'Hi {{full_name}}, your post "{{item_title}}" has expired and was closed. You can create a new post if you still need it.'),
  ('post_expiring',   'Your post "{{item_title}}" expires in 3 days',
   'Hi {{full_name}}, your post "{{item_title}}" will expire on {{expiry_date}}.');

CREATE TABLE item_matches (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lost_item_id  INT UNSIGNED  NOT NULL,
  found_item_id INT UNSIGNED  NOT NULL,
  status        ENUM('suggested', 'confirmed', 'rejected') NOT NULL DEFAULT 'suggested',
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_match_lost  FOREIGN KEY (lost_item_id)  REFERENCES lost_items(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_match_found FOREIGN KEY (found_item_id) REFERENCES found_items(id)
    ON DELETE CASCADE,

  UNIQUE KEY uq_match (lost_item_id, found_item_id)
);

INSERT INTO item_matches (lost_item_id, found_item_id, status) VALUES
  (1, 1, 'suggested'),
  (2, 2, 'confirmed');

CREATE TABLE email_notifications (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED  NOT NULL,
  type          ENUM('match_found', 'claim_submitted', 'claim_approved', 'claim_rejected',
                     'item_returned', 'item_closed', 'item_expired', 'post_expiring') NOT NULL,
  to_email      VARCHAR(150)  NOT NULL,
  subject       VARCHAR(200)  NOT NULL,
  body          TEXT          NOT NULL,
  lost_item_id  INT UNSIGNED  NULL,
  found_item_id INT UNSIGNED  NULL,
  status        ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
  attempts      TINYINT UNSIGNED NOT NULL DEFAULT 0,
  error_message VARCHAR(255)  NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at       DATETIME      NULL,

  CONSTRAINT fk_notif_user  FOREIGN KEY (user_id)       REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_notif_lost  FOREIGN KEY (lost_item_id)  REFERENCES lost_items(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_notif_found FOREIGN KEY (found_item_id) REFERENCES found_items(id)
    ON DELETE SET NULL,

  INDEX idx_notif_status (status),
  INDEX idx_notif_user   (user_id)
);

INSERT INTO email_notifications (user_id, type, to_email, subject, body, lost_item_id, found_item_id, status, attempts, error_message, sent_at) VALUES
  (1, 'match_found',    '230200001@ostimteknik.edu.tr', 'We may have found your Black iPhone 13',
   'Hi Leylo mohamed, a found item may match your lost item "Black iPhone 13". It is kept at Security office.',
   1, 1, 'sent', 1, NULL, '2026-12-01 16:05:00'),
  (2, 'claim_approved', '230200002@ostimteknik.edu.tr', 'Your claim for Student ID card was approved',
   'Hi Mohamed Ali, your claim was approved. You can collect "Student ID card" from Security office. Please bring your student ID.',
   2, 2, 'pending', 0, NULL, NULL),
  (3, 'item_closed',    '230200003@ostimteknik.edu.tr', 'Your post "Keys with red keychain" was closed',
   'Hi zakiya omar, your post "Keys with red keychain" has been closed.',
   3, NULL, 'failed', 3, 'Mailbox unavailable', NULL);
