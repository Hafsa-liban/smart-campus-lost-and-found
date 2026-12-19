// SCRUM-57: Turkish versions of the messages the backend sends.
// Values stored in the database (statuses, categories) stay in English,
// like the frontend's i18n.js expects.

const TR = {
  // Login, register, tokens, roles
  'Please log in first': 'Lütfen önce giriş yapın',
  'Your session has expired, please log in again': 'Oturumunuzun süresi doldu, lütfen tekrar giriş yapın',
  'Your account has been blocked': 'Hesabınız engellendi',
  'Invalid email or password': 'E-posta veya şifre hatalı',
  'An account with this email already exists': 'Bu e-posta ile kayıtlı bir hesap zaten var',
  'User not found': 'Kullanıcı bulunamadı',
  'Account created': 'Hesap oluşturuldu',
  'Logged in': 'Giriş yapıldı',
  'Email and password are required': 'E-posta ve şifre gereklidir',
  'Email is required': 'E-posta gereklidir',
  'Email format is invalid': 'E-posta biçimi geçersiz',
  'Full name must be between 2 and 100 characters': 'Ad soyad 2 ile 100 karakter arasında olmalıdır',
  'Password must be at least 8 characters': 'Şifre en az 8 karakter olmalıdır',
  'Password must be at most 72 characters': 'Şifre en fazla 72 karakter olabilir',
  'Phone must be at most 30 characters': 'Telefon numarası en fazla 30 karakter olabilir',
  'You do not have permission to do this': 'Bu işlem için yetkiniz yok',
  'Internal server error': 'Sunucu hatası',
  'Smart Campus Lost & Found API is running': 'Smart Campus Kayıp & Bulunan API çalışıyor',

  // Reporting lost and found items
  'Item name must be between 2 and 100 characters': 'Eşya adı 2 ile 100 karakter arasında olmalıdır',
  'Please choose a category': 'Lütfen bir kategori seçin',
  'Please choose a valid category': 'Lütfen geçerli bir kategori seçin',
  'Description must be at most 2000 characters': 'Açıklama en fazla 2000 karakter olabilir',
  'Location must be between 2 and 150 characters': 'Konum 2 ile 150 karakter arasında olmalıdır',
  'Current location must be at most 150 characters': 'Şu anki konum en fazla 150 karakter olabilir',
  'Please enter a valid date (YYYY-MM-DD)': 'Lütfen geçerli bir tarih girin (YYYY-AA-GG)',
  'Please enter a valid time (HH:MM)': 'Lütfen geçerli bir saat girin (SS:DD)',
  'The date cannot be in the future': 'Tarih gelecekte olamaz',
  'Lost item not found': 'Kayıp eşya bulunamadı',
  'Found item not found': 'Bulunan eşya kaydı bulunamadı',
  'Lost item reported': 'Kayıp eşya bildirildi',
  'Found item reported': 'Bulunan eşya bildirildi',
  'Invalid item id': 'Geçersiz eşya numarası',

  // Search
  'Keyword must be at most 100 characters': 'Arama kelimesi en fazla 100 karakter olabilir',
  'Location must be at most 150 characters': 'Konum en fazla 150 karakter olabilir',
  'Each filter can only be given once': 'Her filtre yalnızca bir kez kullanılabilir',
  'Invalid category': 'Geçersiz kategori',
  'date_from must be a valid date (YYYY-MM-DD)': 'Başlangıç tarihi geçerli bir tarih olmalıdır (YYYY-AA-GG)',
  'date_to must be a valid date (YYYY-MM-DD)': 'Bitiş tarihi geçerli bir tarih olmalıdır (YYYY-AA-GG)',
  'date_from must be before date_to': 'Başlangıç tarihi bitiş tarihinden önce olmalıdır',

  // Claims
  'Please choose the found item you want to claim': 'Lütfen talep etmek istediğiniz bulunan eşyayı seçin',
  'Invalid lost item': 'Geçersiz kayıp eşya',
  'Enter a valid phone number, e.g. +90 5XX XXX XX XX': 'Geçerli bir telefon numarası girin, örn. +90 5XX XXX XX XX',
  'Please explain why this item belongs to you (at least 20 characters)': 'Lütfen bu eşyanın neden size ait olduğunu açıklayın (en az 20 karakter)',
  'Explanation must be at most 500 characters': 'Açıklama en fazla 500 karakter olabilir',
  'Please answer the verification questions': 'Lütfen doğrulama sorularını yanıtlayın',
  'Too many answers (max 10)': 'Çok fazla yanıt (en fazla 10)',
  'Decision must be "approved" or "rejected"': 'Karar "approved" veya "rejected" olmalıdır',
  'Note must be at most 255 characters': 'Not en fazla 255 karakter olabilir',
  'Please give a reason when rejecting a claim': 'Talebi reddederken lütfen bir neden belirtin',
  'Claim not found': 'Talep bulunamadı',
  'This item has already been claimed or returned': 'Bu eşya zaten talep edilmiş veya iade edilmiş',
  'You reported this item as found, so you cannot claim it': 'Bu eşyayı bulan siz olduğunuz için talep edemezsiniz',
  'That lost item report is not yours': 'Bu kayıp eşya bildirimi size ait değil',
  'You have already claimed this item': 'Bu eşyayı zaten talep ettiniz',
  'You cannot review your own claim': 'Kendi talebinizi değerlendiremezsiniz',
  'Invalid claim id': 'Geçersiz talep numarası',
  'Status must be pending, approved or rejected': 'Durum pending, approved veya rejected olmalıdır',
  'Claim submitted': 'Talep gönderildi',
  'Claim approved': 'Talep onaylandı',
  'Claim rejected': 'Talep reddedildi',

  // Admin
  'Please give a reason for blocking (at least 3 characters)': 'Lütfen engelleme nedenini yazın (en az 3 karakter)',
  'Reason must be at most 255 characters': 'Neden en fazla 255 karakter olabilir',
  'Invalid id': 'Geçersiz numara',
  'Item not found': 'Eşya bulunamadı',
  'You cannot block yourself': 'Kendinizi engelleyemezsiniz',
  'Admin accounts cannot be blocked': 'Yönetici hesapları engellenemez',
  'This user is already blocked': 'Bu kullanıcı zaten engellenmiş',
  'This user is not blocked': 'Bu kullanıcı engelli değil',
  'Item deleted': 'Eşya silindi',
  'User blocked': 'Kullanıcı engellendi',
  'User unblocked': 'Kullanıcının engeli kaldırıldı',
  'Status must be pending, sent or failed': 'Durum pending, sent veya failed olmalıdır',
  'Email queue processed': 'E-posta kuyruğu işlendi',

  // Languages (SCRUM-57)
  'Language must be en or tr': 'Dil en veya tr olmalıdır',
  'Language saved': 'Dil kaydedildi',
};

// Messages that contain a changing part (an address, a status, a question).
const TR_PATTERNS = [
  [/^Route not found: (.+)$/, 'Adres bulunamadı: $1'],
  [/^Only (.+) email addresses are allowed$/, 'Yalnızca $1 e-posta adreslerine izin verilir'],
  [/^The answer to "(.+)" is too long \(max 500 characters\)$/, '"$1" sorusunun yanıtı çok uzun (en fazla 500 karakter)'],
  [/^This claim has already been approved$/, 'Bu talep zaten onaylanmış'],
  [/^This claim has already been rejected$/, 'Bu talep zaten reddedilmiş'],
  [/^Status must be one of: (.+)$/, 'Durum şunlardan biri olmalıdır: $1'],
  [/^The item is already "(.+)"$/, 'Eşya zaten "$1" durumunda'],
  [/^The (.+) filter can only be given once$/, '"$1" filtresi yalnızca bir kez kullanılabilir'],
  [/^Status changed to (.+)$/, 'Durum "$1" olarak değiştirildi'],
];

// "tr-TR,tr;q=0.9,en;q=0.8" -> "tr". Anything else -> "en" (the default).
function pickLanguage(header) {
  const first = String(header || '').split(',')[0].trim().toLowerCase();
  return first.startsWith('tr') ? 'tr' : 'en';
}

// Returns the message in the chosen language. Unknown messages stay in English.
function translate(message, lang) {
  if (lang !== 'tr' || typeof message !== 'string') return message;
  if (TR[message]) return TR[message];
  for (const [pattern, replacement] of TR_PATTERNS) {
    if (pattern.test(message)) return message.replace(pattern, replacement);
  }
  return message;
}

module.exports = { pickLanguage, translate };