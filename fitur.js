// Tampilan Belajar, Simulator, Refleksi, Penilaian, dan Laporan.
const acak = () => Date.now() + '-' + Math.random().toString(36).slice(2,10);
const tok = () => simpanan.ambil('pf_token');
const angka = n => Number(n).toFixed(1).replace('.', ',');
const rataAngka = a => a.reduce((x,y) => x+y, 0) / a.length;
function tombol(teks, aksi, kelas){ const b = el('button', teks, kelas); b.type = 'button'; b.onclick = aksi; return b; }
function kartu(judul, ...isi){ const k = el('div','','kartu'); if (judul) k.append(el('div', judul, 'judul')); k.append(...isi); return k; }
function pilih15(nama){ const s = el('select'); s.setAttribute('aria-label', nama);
  ['Pilih 1–5','1 - Sangat lemah','2 - Perlu perbaikan','3 - Berkembang','4 - Baik','5 - Sangat baik'].forEach((t,v) => { const o = el('option', t); o.value = v || ''; s.append(o); }); return s; }

function detail(tab, ...isi){
  const d = $('detail' + tab), r = $('daftar' + tab);
  d.replaceChildren(tombol('← Kembali', () => history.back(), 'garis'), ...isi);
  r.hidden = true; d.hidden = false; history.pushState({ detail:tab }, ''); scrollTo(0,0);
}
function tutupDetail(){ ['Belajar','Refleksi'].forEach(t => { $('detail'+t).hidden = true; $('daftar'+t).hidden = false; }); }

/* ---------- Belajar ---------- */
function gambarBelajar(){
  const modul = DOMAIN.map(([judul, ringkas, poin, latihan], i) => {
    const b = tombol((i+1) + '. ' + judul, () => detail('Belajar', el('h1', judul), el('div', ringkas),
      kartu('POKOK MATERI', daftar(poin.split('|'))), kartu('LATIHAN', el('div', latihan))), 'topik');
    b.append(el('small', ringkas)); return b;
  });
  const lib = tombol('Perpustakaan Respons', bukaRespons, 'topik');
  lib.append(el('small', RESPONS.length + ' situasi: profesional, tegas, diplomatis'));
  const sim = tombol('Simulator Kepemimpinan', bukaSimulator, 'topik');
  sim.append(el('small', SIM.length + ' skenario dengan 7 dimensi penilaian'));
  const ai = kartu('PERSONA AI', el('div','Menunggu integrasi. Belum ada AI yang tersambung.','kecil'));
  $('daftarBelajar').replaceChildren(sim, lib, ...modul, ai);
}
function bukaRespons(){
  const cari = el('input'); cari.type = 'search'; cari.placeholder = 'Cari situasi...'; cari.setAttribute('aria-label','Cari situasi');
  const hasil = el('div','','tumpuk');
  const isi = () => {
    const q = cari.value.trim().toLowerCase();
    const cocok = RESPONS.filter(r => r.toLowerCase().includes(q)).map(r => {
      const [s, a, b, c] = r.split('|');
      return bagian(s, el('div','Profesional','kecil'), el('div',a), el('div','Tegas','kecil'), el('div',b), el('div','Diplomatis','kecil'), el('div',c));
    });
    hasil.replaceChildren(...(cocok.length ? cocok : [el('div','Tidak ditemukan.','kecil')]));
  };
  cari.oninput = isi; isi();
  detail('Belajar', el('h1','Perpustakaan Respons'), cari, hasil);
}
function bukaSimulator(){
  detail('Belajar', el('h1','Simulator Kepemimpinan'), ...SIM.map(s => {
    const b = tombol(s[2], () => bukaSkenario(s), 'topik'); b.append(el('small', s[1])); return b;
  }));
}
function bukaSkenario([id, tingkat, situasi, opsi]){
  const hasil = el('div','','tumpuk');
  // urutan pilihan diacak agar jawaban terbaik tidak selalu di posisi sama
  const urut = opsi.map((o,i) => ({ o, i, r:Math.random() })).sort((a,b) => a.r - b.r);
  const skorDari = o => [...o[1]].map(Number);
  const terbaik = opsi.reduce((a,b) => rataAngka(skorDari(b)) > rataAngka(skorDari(a)) ? b : a);
  const tombolOpsi = urut.map(({ o, i }) => tombol(o[0], async () => {
    tombolOpsi.forEach(t => t.disabled = true);
    const skor = skorDari(o);
    hasil.replaceChildren(kartu('HASIL: ' + angka(rataAngka(skor)) + ' / 5', el('div', o[2]),
      ...DIMENSI.map((d,k) => el('div', d + ': ' + skor[k] + ' / 5', 'kecil')),
      el('b', o === terbaik ? 'Ini pilihan paling kuat.' : 'Pilihan lebih baik: ' + terbaik[0])));
    try { await api({ aksi:'simulasi', token:tok(), id:acak(), skenario:id, pilihan:i, skor }); pesan('Hasil latihan tersimpan.'); }
    catch (e) { pesan(e.message); tombolOpsi.forEach(t => t.disabled = false); }
  }, 'garis pilih'));
  detail('Belajar', el('div', tingkat, 'kecil'), el('h1', situasi), ...tombolOpsi, hasil);
}

/* ---------- Refleksi ---------- */
function gambarRefleksi(){
  const menu = [['Jurnal saya','Semua catatan dan pencarian', bukaJurnal], ['Penilaian diri','11 bidang, skala 1–5', bukaAsesmen], ['Laporan','Simpan PDF atau unduh untuk Excel', bukaLaporan]];
  $('daftarRefleksi').replaceChildren(...menu.map(([j,k,f]) => { const b = tombol(j, () => kerjakan(b, f), 'topik'); b.append(el('small', k)); return b; }));
}
const ambilData = async () => { const d = await api({ aksi:'riwayat', token:tok() }); pesan(''); return d; };

async function bukaJurnal(){
  const d = await ambilData();
  const cari = el('input'); cari.type = 'search'; cari.placeholder = 'Cari catatan atau tanggal...'; cari.setAttribute('aria-label','Cari catatan');
  const hasil = el('div','','tumpuk');
  const isi = () => {
    const q = cari.value.trim().toLowerCase();
    const cocok = d.jurnal.filter(j => (j.tanggal + ' ' + j.isi).toLowerCase().includes(q));
    hasil.replaceChildren(...(cocok.length ? cocok.map(j => kartu(j.tanggal, el('div', j.isi, 'teks'))) : [el('div','Belum ada catatan yang cocok.','kecil')]));
  };
  cari.oninput = isi; isi();
  detail('Refleksi', el('h1','Jurnal saya'), el('div', d.jurnal.length + ' catatan', 'kecil'), cari, hasil);
}

function ringkasanAsesmen(a){
  const urut = ASESMEN.map((x,i) => [x[0], a.skor[i]]).sort((p,q) => q[1] - p[1]);
  return kartu('HASIL ' + a.tanggal, el('div', 'Skor perkembangan: ' + angka(rataAngka(a.skor)) + ' / 5', 'angka'),
    ...ASESMEN.map((x,i) => el('div', x[0] + ': ' + angka(a.skor[i]))),
    el('b','Kekuatan'), daftar(urut.slice(0,3).map(x => x[0])),
    el('b','Perlu dilatih'), daftar(urut.slice(-3).reverse().map(x => x[0])));
}
async function bukaAsesmen(){
  const d = await ambilData();
  const form = el('div','','tumpuk'), pasangan = [];
  ASESMEN.forEach(([nama, q1, q2]) => {
    const a = pilih15(q1), b = pilih15(q2); pasangan.push([a,b]);
    form.append(kartu(nama.toUpperCase(), el('div',q1), a, el('div',q2), b));
  });
  let id = '';
  const kirim = tombol('Simpan penilaian', () => kerjakan(kirim, async () => {
    if (pasangan.flat().some(s => !s.value)) throw new Error('Masih ada pertanyaan yang belum diisi.');
    const skor = pasangan.map(([a,b]) => (Number(a.value) + Number(b.value)) / 2);
    id = id || acak();
    gambar(await api({ aksi:'asesmen', token:tok(), id, skor }));
    history.back(); setTimeout(() => kerjakan(kirim, bukaAsesmen), 100);
  }));
  detail('Refleksi', el('h1','Penilaian diri'), el('div','Ini indikator perkembangan pribadi, bukan diagnosis.','kecil'),
    ...(d.asesmen.length ? [ringkasanAsesmen(d.asesmen[0]),
      kartu('RIWAYAT', ...d.asesmen.map(a => el('div', a.tanggal + ' · ' + angka(rataAngka(a.skor)))))] : []), form, kirim);
}

/* ---------- Laporan ---------- */
function barisLaporan(d){
  const b = [['Bagian','Tanggal','Keterangan','Nilai']];
  d.progres.forEach(p => b.push(['Tantangan harian', p.tanggal, 'Hari ' + p.hari, 'Selesai']));
  Object.keys(d.mastery).forEach(k => { const m = MATERI.find(x => x.id === k); b.push(['Mastery', '', m ? m.judul : k, angka(rataAngka(d.mastery[k]))]); });
  d.asesmen.forEach(a => ASESMEN.forEach((x,i) => b.push(['Penilaian diri', a.tanggal, x[0], angka(a.skor[i])])));
  d.simulasi.forEach(s => { const x = SIM.find(y => y[0] === s.skenario); b.push(['Simulator', s.tanggal, x ? x[2] : s.skenario, angka(rataAngka(s.skor))]); });
  d.jurnal.forEach(j => b.push(['Jurnal', j.tanggal, j.isi, '']));
  return b;
}
// cegah teks terbaca sebagai rumus di Excel
const selCsv = v => { let s = String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g,'""') + '"'; };

async function bukaLaporan(){
  const d = await ambilData(), baris = barisLaporan(d);
  const excel = tombol('Unduh untuk Excel (CSV)', () => {
    const teks = '\ufeff' + baris.map(r => r.map(selCsv).join(';')).join('\r\n');
    const a = el('a'); a.href = URL.createObjectURL(new Blob([teks], { type:'text/csv;charset=utf-8' }));
    a.download = 'Laporan Persona Forge.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  const pdf = tombol('Cetak / Simpan PDF', () => {
    const t = el('table');
    baris.forEach((r,i) => { const tr = el('tr'); r.forEach(v => tr.append(el(i ? 'td' : 'th', String(v)))); t.append(tr); });
    $('cetak').replaceChildren(el('h2','PERSONA FORGE - Laporan Perkembangan'), el('p', $('namaSaya').textContent), t);
    print();
  });
  detail('Refleksi', el('h1','Laporan'), kartu('RINGKASAN',
    el('div', d.progres.length + ' tantangan selesai'), el('div', Object.keys(d.mastery).length + ' topik Mastery dinilai'),
    el('div', d.asesmen.length + ' penilaian diri'), el('div', d.simulasi.length + ' latihan simulator'), el('div', d.jurnal.length + ' catatan jurnal')),
    pdf, excel);
}

/* ---------- Beranda tambahan: materi harian dan tinjauan mingguan ---------- */
function gambarHarian(d){
  const minggu = Math.ceil(d.hari / 7), [judul, materi, terap, tanya] = TEMA[Math.min(minggu, 13) - 1].split('|');
  $('harian').replaceChildren(el('div','MATERI MINGGU ' + minggu + ': ' + judul.toUpperCase(),'judul'), el('div', materi),
    el('b','Penerapan'), el('div', terap), el('b','Refleksi (tulis di jurnal)'), el('div', tanya));
  const tinjau = d.hari % 7 === 0 || d.hari === 90;
  $('tinjauan').hidden = !tinjau;
  if (tinjau) $('tinjauan').replaceChildren(el('div', d.hari === 90 ? 'TINJAUAN AKHIR' : 'TINJAUAN MINGGUAN','judul'),
    el('div','Tulis di jurnal: apa yang berhasil, apa yang sulit, dan satu fokus berikutnya.'));
  const lanjut = MATERI.find(m => !d.mastery?.[m.id]);
  $('saran').textContent = lanjut ? 'Disarankan: topik Mastery "' + lanjut.judul + '".' : 'Semua topik Mastery sudah dinilai.';
  $('skor').textContent = d.skor ? 'Skor perkembangan: ' + angka(d.skor) + ' / 5' : 'Skor perkembangan: belum ada penilaian diri.';
}
