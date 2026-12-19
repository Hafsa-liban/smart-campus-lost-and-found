USE lost_and_found;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS admin_logs;
DROP TABLE IF EXISTS blocked_users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE admin_logs (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id    INT UNSIGNED  NOT NULL,
  action      ENUM('approve_claim', 'reject_claim', 'close_item', 'delete_item',
                   'edit_item', 'block_user', 'unblock_user', 'change_role') NOT NULL,
  target_type ENUM('user', 'lost_item', 'found_item', 'claim') NOT NULL,
  target_id   INT UNSIGNED  NOT NULL,
  details     VARCHAR(255)  NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_log_admin FOREIGN KEY (admin_id) REFERENCES users(id)
    ON DELETE CASCADE,

  INDEX idx_log_admin  (admin_id),
  INDEX idx_log_target (target_type, target_id),
  INDEX idx_log_date   (created_at)
);

CREATE TABLE blocked_users (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED  NOT NULL UNIQUE,
  blocked_by INT UNSIGNED  NOT NULL,
  reason     VARCHAR(255)  NOT NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_block_user  FOREIGN KEY (user_id)    REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_block_admin FOREIGN KEY (blocked_by) REFERENCES users(id)
    ON DELETE CASCADE
);

INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES
  (4, 'approve_claim', 'claim',     2, 'Student ID checked at Security office'),
  (4, 'reject_claim',  'claim',     3, 'Not enough proof'),
  (5, 'close_item',    'lost_item', 4, 'Owner found the bottle'),
  (5, 'block_user',    'user',      3, 'Posted fake items');

INSERT INTO blocked_users (user_id, blocked_by, reason) VALUES
  (3, 5, 'Posted fake items');
