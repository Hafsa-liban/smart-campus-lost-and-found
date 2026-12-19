USE lost_and_found;
SET NAMES utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS email_template_translations;
DROP TABLE IF EXISTS category_translations;
DROP TABLE IF EXISTS translations;
DROP TABLE IF EXISTS user_languages;
DROP TABLE IF EXISTS languages;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE languages (
  code      VARCHAR(5)   PRIMARY KEY,
  name      VARCHAR(50)  NOT NULL,
  is_active BOOLEAN      NOT NULL DEFAULT TRUE
);

INSERT INTO languages (code, name) VALUES
  ('en', 'English'),
  ('tr', 'Türkçe');

CREATE TABLE user_languages (
  user_id       INT UNSIGNED PRIMARY KEY,
  language_code VARCHAR(5)   NOT NULL DEFAULT 'en',

  CONSTRAINT fk_ulang_user FOREIGN KEY (user_id)       REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_ulang_lang FOREIGN KEY (language_code) REFERENCES languages(code)
);

INSERT INTO user_languages (user_id, language_code) VALUES
  (1, 'en'),
  (2, 'tr'),
  (3, 'en');

CREATE TABLE translations (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  language_code VARCHAR(5)    NOT NULL,
  text_key      VARCHAR(100)  NOT NULL,
  text_value    VARCHAR(500)  NOT NULL,

  CONSTRAINT fk_trans_lang FOREIGN KEY (language_code) REFERENCES languages(code)
    ON DELETE CASCADE,

  UNIQUE KEY uq_trans (language_code, text_key)
);

INSERT INTO translations (language_code, text_key, text_value) VALUES
  ('en', 'nav.home',          'Home'),
  ('tr', 'nav.home',          'Ana Sayfa'),
  ('en', 'nav.report_lost',   'Report Lost Item'),
  ('tr', 'nav.report_lost',   'Kayıp Eşya Bildir'),
  ('en', 'nav.report_found',  'Report Found Item'),
  ('tr', 'nav.report_found',  'Bulunan Eşya Bildir'),
  ('en', 'nav.search',        'Search'),
  ('tr', 'nav.search',        'Ara'),
  ('en', 'button.claim',      'Claim this item'),
  ('tr', 'button.claim',      'Bu eşyayı talep et'),
  ('en', 'status.open',       'Open'),
  ('tr', 'status.open',       'Açık'),
  ('en', 'status.found',      'Found'),
  ('tr', 'status.found',      'Bulundu'),
  ('en', 'status.closed',     'Closed'),
  ('tr', 'status.closed',     'Kapandı'),
  ('en', 'status.unclaimed',  'Unclaimed'),
  ('tr', 'status.unclaimed',  'Sahiplenilmedi'),
  ('en', 'status.claimed',    'Claimed'),
  ('tr', 'status.claimed',    'Talep Edildi'),
  ('en', 'status.returned',   'Returned'),
  ('tr', 'status.returned',   'Teslim Edildi');

CREATE TABLE category_translations (
  category_id   INT UNSIGNED  NOT NULL,
  language_code VARCHAR(5)    NOT NULL,
  name          VARCHAR(50)   NOT NULL,

  PRIMARY KEY (category_id, language_code),

  CONSTRAINT fk_ctrans_cat  FOREIGN KEY (category_id)   REFERENCES categories(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_ctrans_lang FOREIGN KEY (language_code) REFERENCES languages(code)
    ON DELETE CASCADE
);

INSERT INTO category_translations (category_id, language_code, name) VALUES
  (1,  'tr', 'Elektronik'),
  (2,  'tr', 'Kimlik / Kartlar'),
  (3,  'tr', 'Anahtarlar'),
  (4,  'tr', 'Çantalar'),
  (5,  'tr', 'Giyim'),
  (6,  'tr', 'Kitap / Kırtasiye'),
  (7,  'tr', 'Cüzdan / Para'),
  (8,  'tr', 'Takı / Aksesuar'),
  (9,  'tr', 'Su Şişeleri'),
  (10, 'tr', 'Diğer');

CREATE TABLE email_template_translations (
  template_id   INT UNSIGNED  NOT NULL,
  language_code VARCHAR(5)    NOT NULL,
  subject       VARCHAR(200)  NOT NULL,
  body          TEXT          NOT NULL,

  PRIMARY KEY (template_id, language_code),

  CONSTRAINT fk_etrans_template FOREIGN KEY (template_id)   REFERENCES email_templates(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_etrans_lang     FOREIGN KEY (language_code) REFERENCES languages(code)
    ON DELETE CASCADE
);

INSERT INTO email_template_translations (template_id, language_code, subject, body)
SELECT id, 'tr', 'Kayıp eşyanız bulunmuş olabilir: {{item_title}}',
       'Merhaba {{full_name}}, bulunan bir eşya kayıp eşyanız "{{item_title}}" ile eşleşiyor olabilir. Eşya şu anda {{current_location}} konumunda.'
FROM email_templates WHERE type = 'match_found'
UNION ALL
SELECT id, 'tr', '{{item_title}} için talebiniz onaylandı',
       'Merhaba {{full_name}}, talebiniz onaylandı. "{{item_title}}" eşyanızı {{current_location}} konumundan alabilirsiniz. Lütfen öğrenci kimliğinizi getirin.'
FROM email_templates WHERE type = 'claim_approved'
UNION ALL
SELECT id, 'tr', '{{item_title}} için talebiniz onaylanmadı',
       'Merhaba {{full_name}}, "{{item_title}}" için talebiniz onaylanmadı. Daha fazla bilgi için lütfen Güvenlik Masası ile iletişime geçin.'
FROM email_templates WHERE type = 'claim_rejected';
