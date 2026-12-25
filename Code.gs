/**
 * PERSONA FORGE - Versi 2: Login Google, Database, Dashboard, Mastery
 * Pembaruan dari versi 1: cukup deploy "Versi baru", tidak perlu setup() lagi.
 */
var CLIENT_ID = '163935552904-d7nei4slttmlq16q0feec5bot14ob2eo.apps.googleusercontent.com';
var ZONA = 'Asia/Makassar';
var SESI_HARI = 7;
var TABEL = {
  Users: ['userId', 'email', 'nama', 'dibuat'],
  Sessions: ['tokenHash', 'userId', 'berakhir'],
  DailyProgress: ['userId', 'tanggal', 'hari', 'dibuat'],
  Journal: ['id', 'userId', 'tanggal', 'isi', 'dibuat'],
  Mastery: ['userId', 'topik', 'paham', 'emosi', 'keputusan', 'komunikasi', 'penilaian', 'konsisten', 'diubah']
};
var TOPIK = ['disegani', 'emosi', 'tegas'];

/** Membuat database bila belum ada. Aman dijalankan ulang: data lama tidak dihapus. */
function setup() {
  var prop = PropertiesService.getScriptProperties();
  var id = prop.getProperty('DB_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('PERSONA FORGE - Database');
  if (!id) prop.setProperty('DB_ID', ss.getId());
  Object.keys(TABEL).forEach(function (nama) {
    var sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, sh.getMaxRows(), TABEL[nama].length).setNumberFormat('@');
      sh.getRange(1, 1, 1, TABEL[nama].length).setValues([TABEL[nama]]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  });
  if (!prop.getProperty('EMAIL_DIIZINKAN')) {
    prop.setProperty('EMAIL_DIIZINKAN', Session.getEffectiveUser().getEmail().toLowerCase());
  }
  // Memancing izin akses internet (dipakai untuk memeriksa login Google)
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=cek', { muteHttpExceptions: true });
  Logger.log('SIAP. Database: ' + ss.getUrl());
  Logger.log('Email yang boleh login: ' + prop.getProperty('EMAIL_DIIZINKAN'));
}

function doGet() {
  return balas_({ ok: true, app: 'PERSONA FORGE', versi: 2 });
}

function doPost(e) {
  try {
    var isi = e && e.postData ? e.postData.contents : '';
    if (!isi || isi.length > 10000) return gagal_('Permintaan tidak valid.');
    var d = JSON.parse(isi);
    if (d.aksi === 'login') return balas_(login_(String(d.idToken || '')));
    var sesi = cekSesi_(String(d.token || ''));
    if (!sesi) return balas_({ ok: false, kode: 'SESI', pesan: 'Sesi berakhir. Silakan masuk lagi.' });
    if (d.aksi === 'dashboard') return balas_(dashboard_(sesi.userId));
    if (d.aksi === 'selesai') return balas_(denganKunci_(function () { return selesai_(sesi.userId); }));
    if (d.aksi === 'jurnal') return balas_(denganKunci_(function () { return jurnal_(sesi.userId, d); }));
    if (d.aksi === 'nilai') return balas_(denganKunci_(function () { return nilai_(sesi.userId, d); }));
    if (d.aksi === 'keluar') return balas_(denganKunci_(function () { return keluar_(d.token); }));
    return gagal_('Aksi tidak dikenal.');
  } catch (err) {
    console.error(err);
    return gagal_(err.pengguna || 'Terjadi kesalahan di server. Coba lagi.');
  }
}

/* ---------- Login dan sesi ---------- */
function login_(idToken) {
  if (!idToken || idToken.length > 4000) return { ok: false, pesan: 'Token login tidak ada.' };
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return { ok: false, pesan: 'Login Google tidak valid.' };
  var t = JSON.parse(r.getContentText());
  var sah = t.aud === CLIENT_ID &&
    (t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com') &&
    Number(t.exp) * 1000 > Date.now() && String(t.email_verified) === 'true';
  if (!sah) return { ok: false, pesan: 'Login Google tidak valid.' };
  var email = String(t.email).toLowerCase();
  var izin = String(PropertiesService.getScriptProperties().getProperty('EMAIL_DIIZINKAN') || '')
    .toLowerCase().split(',').map(function (x) { return x.trim(); });
  if (izin.indexOf(email) === -1) return { ok: false, pesan: 'Email ini tidak diizinkan memakai aplikasi.' };

  return denganKunci_(function () {
    var user = baris_('Users').filter(function (u) { return u.email === email; })[0];
    if (!user) {
      user = { userId: Utilities.getUuid(), email: email, nama: String(t.name || email) };
      tambah_('Users', [user.userId, email, aman_(user.nama), new Date().toISOString()]);
    }
    hapusSesi_(function (s) { return new Date(s.berakhir).getTime() < Date.now(); });
    var token = Utilities.getUuid() + Utilities.getUuid();
    var berakhir = new Date(Date.now() + SESI_HARI * 86400000).toISOString();
    tambah_('Sessions', [hash_(token), user.userId, berakhir]);
    return { ok: true, token: token };
  });
}

function cekSesi_(token) {
  if (!token) return null;
  var h = hash_(token);
  return baris_('Sessions').filter(function (s) {
    return s.tokenHash === h && new Date(s.berakhir).getTime() > Date.now();
  })[0] || null;
}

function keluar_(token) {
  var h = hash_(token);
  hapusSesi_(function (s) { return s.tokenHash === h; });
  return { ok: true };
}

function hapusSesi_(syarat) {
  var sh = db_().getSheetByName('Sessions');
  var data = baris_('Sessions');
  for (var i = data.length - 1; i >= 0; i--) {
    if (syarat(data[i])) sh.deleteRow(i + 2);
  }
}

/* ---------- Data aplikasi ---------- */
function dashboard_(userId) {
  var user = baris_('Users').filter(function (u) { return u.userId === userId; })[0] || {};
  var tgl = baris_('DailyProgress').filter(function (p) { return p.userId === userId; })
    .map(function (p) { return p.tanggal; });
  var sudah = tgl.indexOf(hariIni_(0)) !== -1;
  var runtun = 0;
  var mundur = sudah ? 0 : 1;
  while (tgl.indexOf(hariIni_(mundur)) !== -1) { runtun++; mundur++; }
  var jurnal = baris_('Journal').filter(function (j) { return j.userId === userId; })
    .slice(-3).reverse().map(function (j) { return { tanggal: j.tanggal, isi: j.isi }; });
  return {
    ok: true,
    nama: user.nama || '',
    jumlahSelesai: tgl.length,
    hari: Math.min(90, sudah ? tgl.length : tgl.length + 1),
    sudahHariIni: sudah,
    runtun: runtun,
    jurnal: jurnal,
    mastery: mastery_(userId)
  };
}

function selesai_(userId) {
  var milik = baris_('DailyProgress').filter(function (p) { return p.userId === userId; });
  var today = hariIni_(0);
  var sudah = milik.some(function (p) { return p.tanggal === today; });
  if (!sudah && milik.length < 90) {
    tambah_('DailyProgress', [userId, today, String(milik.length + 1), new Date().toISOString()]);
  }
  return dashboard_(userId);
}

function jurnal_(userId, d) {
  var teks = String(d.isi || '').trim();
  var id = String(d.id || '');
  if (!teks) return { ok: false, pesan: 'Catatan masih kosong.' };
  if (teks.length > 2000) return { ok: false, pesan: 'Catatan maksimal 2000 huruf.' };
  if (!/^[A-Za-z0-9-]{8,60}$/.test(id)) return { ok: false, pesan: 'Permintaan tidak valid.' };
  var ada = baris_('Journal').some(function (j) { return j.id === id && j.userId === userId; });
  if (!ada) tambah_('Journal', [id, userId, hariIni_(0), aman_(teks), new Date().toISOString()]);
  return dashboard_(userId);
}

/* ---------- Mastery: evaluasi diri per topik ---------- */
function mastery_(userId) {
  var hasil = {};
  if (!db_().getSheetByName('Mastery')) return hasil; // tab dibuat saat nilai pertama disimpan
  baris_('Mastery').forEach(function (m) {
    if (m.userId !== userId) return;
    hasil[m.topik] = TABEL.Mastery.slice(2, 8).map(function (k) { return Number(m[k]); });
  });
  return hasil;
}

function nilai_(userId, d) {
  var topik = String(d.topik || '');
  var nilai = d.nilai;
  var sah = TOPIK.indexOf(topik) !== -1 && Array.isArray(nilai) && nilai.length === 6 &&
    nilai.every(function (n) { return n === 1 || n === 2 || n === 3 || n === 4 || n === 5; });
  if (!sah) return { ok: false, pesan: 'Isi keenam penilaian dengan angka 1 sampai 5.' };
  var sh = db_().getSheetByName('Mastery');
  if (!sh) {
    sh = db_().insertSheet('Mastery');
    sh.getRange(1, 1, 1, TABEL.Mastery.length).setNumberFormat('@').setValues([TABEL.Mastery]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  var isi = [userId, topik].concat(nilai.map(String), [new Date().toISOString()]);
  var data = baris_('Mastery');
  for (var i = 0; i < data.length; i++) {
    if (data[i].userId === userId && data[i].topik === topik) {
      sh.getRange(i + 2, 1, 1, isi.length).setNumberFormat('@').setValues([isi]);
      return dashboard_(userId);
    }
  }
  tambah_('Mastery', isi);
  return dashboard_(userId);
}

/* ---------- Alat bantu ---------- */
function db_() {
  var id = PropertiesService.getScriptProperties().getProperty('DB_ID');
  if (!id) { var e = new Error('setup'); e.pengguna = 'Database belum dibuat. Jalankan fungsi setup().'; throw e; }
  return SpreadsheetApp.openById(id);
}

function baris_(nama) {
  var v = db_().getSheetByName(nama).getDataRange().getValues();
  var judul = v.shift();
  return v.map(function (r) {
    var o = {};
    judul.forEach(function (k, i) { o[k] = String(r[i]); });
    return o;
  });
}

function tambah_(nama, nilai) {
  var sh = db_().getSheetByName(nama);
  var r = sh.getLastRow() + 1;
  if (r > sh.getMaxRows()) sh.insertRowAfter(sh.getMaxRows());
  sh.getRange(r, 1, 1, nilai.length).setNumberFormat('@').setValues([nilai]);
}

/** Mencegah teks dibaca sebagai rumus oleh Sheets. */
function aman_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function denganKunci_(fn) {
  var kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try { var h = fn(); SpreadsheetApp.flush(); return h; } finally { kunci.releaseLock(); }
}

function hariIni_(mundur) {
  return Utilities.formatDate(new Date(Date.now() - mundur * 86400000), ZONA, 'yyyy-MM-dd');
}

function hash_(s) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s));
}

function gagal_(pesan) { return balas_({ ok: false, pesan: pesan }); }

function balas_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
