USE lost_and_found;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS item_claims;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE item_claims (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  found_item_id INT UNSIGNED  NOT NULL,
  lost_item_id  INT UNSIGNED  NULL,
  claimant_id   INT UNSIGNED  NOT NULL,
  proof_details TEXT          NOT NULL,
  status        ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by   INT UNSIGNED  NULL,
  review_note   VARCHAR(255)  NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at   DATETIME      NULL,

  CONSTRAINT fk_claim_found    FOREIGN KEY (found_item_id) REFERENCES found_items(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_claim_lost     FOREIGN KEY (lost_item_id)  REFERENCES lost_items(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_claim_user     FOREIGN KEY (claimant_id)   REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_claim_reviewer FOREIGN KEY (reviewed_by)   REFERENCES users(id)
    ON DELETE SET NULL,

  UNIQUE KEY uq_claim (found_item_id, claimant_id),
  INDEX idx_claim_status (status)
);

INSERT INTO item_claims (found_item_id, lost_item_id, claimant_id, proof_details, status, reviewed_by, review_note, reviewed_at) VALUES
  (1, 1,    1, 'My phone has a crack on the back and my lock screen is a photo of a cat', 'pending',  NULL, NULL, NULL),
  (2, 2,    2, 'The card has my name and student number 230200002',                     'approved', 4,    'Name and number checked', '2026-12-02 15:00:00'),
  (3, NULL, 1, 'I think this is my hoodie',                                             'rejected', 4,    'Not enough proof',        '2026-12-04 10:30:00');
