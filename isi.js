// Modul Belajar, Perpustakaan Respons, Simulator, Program 90 Hari, Penilaian Diri.
const DOMAIN = [
['Kesadaran Diri','Mengenali nilai, kekuatan, kelemahan, pemicu, dan titik buta.','Tulis 3 nilai utama Anda|Catat satu pola perilaku yang berulang|Tanyakan titik buta Anda kepada orang tepercaya|Uji keyakinan yang membatasi: apa buktinya?','Tulis 3 kekuatan dan 3 hal yang perlu dilatih.'],
['Kecerdasan Emosional','Memahami emosi diri dan orang lain.','Beri nama emosi dengan tepat|Kenali tanda di tubuh saat mulai marah|Dengar perasaan di balik ucapan|Pilih respons, jangan hanya bereaksi','Tiga kali hari ini, berhenti dan beri nama perasaan Anda.'],
['Karakter & Integritas','Jujur dan konsisten walau tidak diawasi.','Tepati janji|Akui kesalahan|Jangan memalsukan catatan|Berlaku adil pada semua','Periksa satu catatan kerja: apakah sesuai kenyataan?'],
['Berpikir Strategis','Menimbang akibat sebelum bertindak.','Pisahkan fakta dan asumsi|Buat minimal dua pilihan|Lihat dampak hari ini dan bulan depan|Pelajari hasil keputusan lama','Untuk satu masalah, tulis 3 pilihan dan risikonya.'],
['Penguasaan Kepemimpinan','Mengarahkan, mendelegasikan, dan mengembangkan orang.','Tetapkan tujuan jelas|Delegasikan beserta wewenang|Latih dengan contoh|Tindak lanjuti','Delegasikan satu tugas dan sepakati waktu cek.'],
['Penguasaan Komunikasi','Jelas, hormat, dan tepat sasaran.','Inti dulu|Gunakan pesan "saya"|Minta diulang untuk hal penting|Sesuaikan cara dengan lawan bicara','Ringkas satu pesan panjang menjadi dua kalimat.'],
['Waktu & Keuangan','Mengatur prioritas dan uang secara sadar.','Tiga prioritas harian|Catat pengeluaran|Dana darurat|Jeda sebelum membeli','Susun jadwal besok dengan cadangan waktu.'],
['Disiplin & Konsistensi','Menjalankan yang sudah diputuskan.','Mulai kecil|Jadwalkan|Kurangi gangguan|Kembali segera setelah terlewat','Selesaikan satu hal yang tertunda hari ini.'],
['Pengetahuan & Kebijaksanaan','Belajar, menerapkan, dan menilai dengan rendah hati.','Belajar dari sumber yang bisa dipercaya|Dengar sudut pandang lain|Terapkan lalu evaluasi|Belajar dari kesalahan','Ajarkan satu hal yang baru Anda pelajari.'],
['Wibawa Pribadi','Dihormati karena karakter dan kompetensi.','Tenang di bawah tekanan|Konsisten|Menguasai pekerjaan|Menghargai orang','Pilih satu perilaku berwibawa dan latih seharian.']];

const RESPONS = [ // situasi | profesional | tegas | diplomatis
'Wewenang Anda ditantang|Mari bahas alasannya setelah servis.|Keputusan ini tanggung jawab saya, kita jalankan.|Saya terbuka pada usul; sekarang ikuti dulu rencana.',
'Staf menolak instruksi|Apa kendalanya?|Ini bagian tugasmu dan perlu selesai pukul 11.|Kalau ada cara lebih baik, sampaikan setelah ini selesai.',
'Anda dipotong saat bicara|Saya selesaikan dulu.|Mohon jangan dipotong.|Poinmu saya catat, izinkan saya tuntaskan.',
'Dituduh tidak adil|Boleh tunjukkan dasarnya?|Saya tidak menerima tuduhan tanpa bukti.|Mari kita cek datanya bersama.',
'Dipancing emosi|Kita bahas saat sama-sama tenang.|Saya hentikan pembicaraan bila begini.|Sepertinya ada yang mengganggu; kita bicara nanti.',
'Diajak bicara tidak sopan|Mohon pakai bahasa kerja yang baik.|Cara bicara seperti itu tidak boleh di sini.|Saya mau dengar, asal dengan hormat.',
'Kesalahan berulang|Kita cek di langkah mana terjadi.|Ini sudah ketiga kali; mulai hari ini wajib dicek.|Apa yang perlu saya bantu agar tidak terulang?',
'Tanggung jawab diabaikan|Tugas ini atas namamu, bagaimana statusnya?|Selesaikan sebelum pulang.|Kalau bebanmu berlebih, bilang sebelum terlambat.',
'Pekerjaan Anda dikritik|Bagian mana yang perlu diperbaiki?|Saya terima koreksi, bukan hinaan.|Terima kasih, poin ini saya cek.',
'Kemampuan diremehkan|Silakan nilai dari hasilnya.|Saya sanggup dan bertanggung jawab.|Beri saya kesempatan menunjukkan rencananya.',
'Diajak bergosip|Saya tidak tahu faktanya.|Saya tidak ikut membahas itu.|Lebih baik ditanyakan langsung kepadanya.',
'Informasi menyesatkan beredar|Informasi yang benar adalah berikut ini.|Hentikan penyebaran sebelum dicek.|Mungkin ada salah paham, mari luruskan.',
'Perlu mengoreksi staf|Potongannya belum sesuai standar; ini contohnya.|Ulangi sesuai standar.|Sudah baik di kebersihan; ukurannya perlu diperbaiki.',
'Tidak setuju dengan atasan|Saya punya data yang mungkin perlu dipertimbangkan.|Saya melihat risiko keamanan dan perlu menyampaikannya.|Boleh saya usulkan alternatif sebelum diputuskan?',
'Menolak secara profesional|Saya belum bisa memenuhi itu.|Tidak, itu di luar aturan.|Belum bisa hari ini; bagaimana kalau besok?',
'Minta maaf atas kesalahan sendiri|Itu kekeliruan saya; ini perbaikannya.|Saya bertanggung jawab penuh.|Maaf atas dampaknya pada pekerjaan kalian.',
'Dua staf bertengkar|Berhenti, kita bicara satu per satu.|Tidak ada adu mulut di area kerja.|Saya ingin dengar kedua sisi.',
'Permintaan mendadak|Saya cek kapasitas, 10 menit lagi saya jawab.|Tanpa tambahan waktu, ini tidak bisa.|Sebagian bisa sekarang, sisanya menyusul.',
'Memberi pujian|Penataan stokmu rapi dan memudahkan FIFO.|Ini standar yang saya mau dipertahankan.|Terima kasih, kerjamu meringankan tim.',
'Menerima keluhan pelanggan|Terima kasih, saya catat dan periksa.|Makanan ini kami tarik untuk diperiksa.|Mohon maaf atas ketidaknyamanannya; ini tindak lanjut kami.'];

const DIMENSI = ['Kendali emosi','Penilaian kepemimpinan','Komunikasi','Keadilan','Pemecahan masalah','Profesionalisme','Akuntabilitas'];
// opsi: [jawaban, 7 skor, konsekuensi]
const SIM = [
['s1','Pemula','Staf menolak penugasan cuci area butcher.',[['Tanyakan alasannya, jelaskan kebutuhan, sepakati pelaksanaan.','5554555','Penyebab diketahui dan tugas tetap jalan.'],['Ancam akan dilaporkan.','2222232','Patuh sesaat, hubungan rusak.'],['Kerjakan sendiri.','4212222','Tugas selesai, penolakan akan terulang.']]],
['s2','Pemula','Anggota tim berulang kali terlambat.',[['Tegur di depan briefing.','3322232','Malu dan defensif.'],['Bicara pribadi dengan catatan waktu, tanya kendala, sepakati target dan tindak lanjut.','5555555','Adil, jelas, dan terukur.'],['Diamkan selama pekerjaan selesai.','3212212','Disiplin tim ikut turun.']]],
['s3','Pemula','Dua staf bertengkar saat jam servis.',[['Pisahkan tugas sekarang, dengar keduanya setelah servis.','5545554','Servis aman dan masalah ditangani adil.'],['Bela yang lebih lama bekerja.','3212222','Muncul rasa pilih kasih.'],['Suruh selesaikan sendiri di tempat.','3222232','Pertengkaran bisa membesar.']]],
['s4','Menengah','Staf menantang instruksi Anda di depan orang.',[['Balas dengan suara lebih keras.','1222121','Anda kehilangan wibawa.'],['Tetap tenang, minta dijalankan dulu, ajak bahas setelahnya; ubah bila usulnya benar.','5555454','Wibawa terjaga dan ide tetap didengar.'],['Tarik instruksi agar tidak ribut.','4222232','Instruksi Anda dianggap bisa ditawar.']]],
['s5','Menengah','Bawahan salah label tanggal bahan.',[['Tahan bahan, periksa, perbaiki sistem label, latih ulang.','5545555','Risiko pangan dicegah dan akar masalah diperbaiki.'],['Marahi dan beri cap ceroboh.','1223222','Kesalahan berikutnya disembunyikan.'],['Perbaiki label diam-diam.','4212212','Tidak ada pembelajaran dan tidak jujur.']]],
['s6','Menengah','Beredar kabar bahwa Anda pilih kasih soal jadwal libur.',[['Cari penyebar kabar dan balas.','2222122','Suasana makin curiga.'],['Tunjukkan aturan dan catatan jadwal terbuka, undang masukan.','5555555','Fakta menjawab kabar.'],['Abaikan.','3222222','Kabar dianggap benar.']]],
['s7','Lanjutan','Atasan mengkritik keputusan menu Anda.',[['Dengar, akui yang benar, sampaikan data biaya, usulkan penyesuaian.','5555555','Terlihat matang dan berbasis data.'],['Langsung mengalah tanpa penjelasan.','4222232','Data penting tidak sampai.'],['Membela diri dan menyalahkan tim.','2212221','Kepercayaan atasan dan tim turun.']]],
['s8','Lanjutan','Staf berkinerja tinggi tetapi enggan bekerja sama.',[['Biarkan karena hasilnya bagus.','3222232','Tim merasa tidak adil.'],['Akui hasilnya, jelaskan dampak sikapnya, jadikan kerja sama bagian penilaian dan beri peran melatih.','5555544','Kekuatan dipakai, perilaku diperbaiki.'],['Kurangi tugas pentingnya tanpa penjelasan.','3222222','Ia merasa dihukum diam-diam.']]],
['s9','Lanjutan','Target porsi tidak tercapai dan ada anggota yang jauh di bawah harapan.',[['Cek beban, alat, dan kemampuan; buat target perbaikan dengan dukungan dan tanggal tinjau.','5555554','Adil dan bisa diukur.'],['Ganti langsung tanpa evaluasi.','3212222','Tidak adil dan penyebab tetap ada.'],['Umumkan namanya sebagai penyebab.','2111111','Moral tim jatuh.']]],
['s10','Lanjutan','Rekan mengakui karya staf Anda sebagai karyanya.',[['Luruskan dengan sopan dan sebut nama pembuatnya, lalu bicara pribadi.','5555455','Keadilan ditegakkan tanpa keributan.'],['Diam demi menjaga hubungan.','4212212','Staf Anda merasa tidak dibela.'],['Permalukan rekan itu.','1232222','Konflik antarbagian.']]]];

// Program 90 hari: tantangan hari 31-90
const TANTANGAN_LANJUT = (
'Amati gaya komunikasi tiga anggota tim.|Ulangi inti ucapan orang sebelum menjawab.|Tanyakan satu kendala kerja kepada staf.|Sesuaikan instruksi untuk anggota baru.|Catat apa yang memotivasi satu orang.|Ucapkan penghargaan spesifik kepada dua orang.|Bantu satu orang dengan cara yang ia butuhkan.|'+
'Beri instruksi lengkap: siapa, apa, kapan.|Minta staf mengulang satu instruksi penting.|Pakai pesan "saya" saat mengoreksi.|Ringkas briefing menjadi lima menit.|Dengar usul tanpa memotong.|Sampaikan kabar kurang enak dengan jujur dan sopan.|Konfirmasi ulang satu pesan penting.|'+
'Tulis pembagian tugas satu shift.|Delegasikan satu tugas beserta wewenang.|Latih satu keterampilan 15 menit.|Cek tugas di titik penting saja.|Tanyakan beban kerja yang tidak seimbang.|Akui jasa tim di depan atasan.|Serahkan satu keputusan kecil kepada staf.|'+
'Bicara empat mata dengan orang yang sulit.|Catat fakta satu masalah tanpa opini.|Tanyakan alasan di balik penolakan.|Sepakati satu target perbaikan.|Tindak lanjuti target itu.|Pisahkan pendapat dan pelanggaran.|Akui satu kemajuan orang yang sulit.|'+
'Tulis satu batas profesional Anda.|Tolak satu permintaan dengan sopan.|Tanggapi kritik dengan satu pertanyaan spesifik.|Hentikan diri dari satu gosip.|Selesaikan satu salah paham.|Ucapkan terima kasih atas sebuah koreksi.|Sapa satu rekan yang jarang Anda ajak bicara.|'+
'Tulis 3 kata reputasi yang ingin dibangun.|Rapikan penampilan dan area kerja sebelum mulai.|Latih bicara pelan selama satu rapat.|Sampaikan satu keputusan beserta alasannya.|Tulis dua pilihan dan risiko untuk satu masalah.|Bagikan satu ilmu kepada tim.|Tepati satu standar saat sedang tertekan.|'+
'Putuskan satu hal dengan data.|Usulkan satu perbaikan kepada atasan.|Tenangkan satu situasi tegang.|Evaluasi satu keputusan lama.|Siapkan seorang pengganti untuk satu tugas.|Tulis tujuan 1 tahun.|Tulis tujuan 3 tahun.|'+
'Jelaskan satu visi dapur kepada tim.|Latih jawaban tenang untuk satu kritik sulit.|Rapikan satu sistem kerja yang sering bermasalah.|Beri kesempatan staf memimpin briefing.|Tinjau satu janji jangka panjang.|Catat satu keputusan sulit dan alasannya.|Ucapkan penghargaan kepada orang yang membantu Anda.|'+
'Minta masukan dari tiga orang.|Pilih tiga kebiasaan yang akan dipertahankan.|Susun rencana 90 hari berikutnya.|Tinjauan akhir: bandingkan diri Anda dengan hari pertama.').split('|');

// Tema mingguan: judul | materi | penerapan | pertanyaan refleksi
const TEMA = [
'Mengenal diri|Sadari pemicu, kekuatan, dan kebiasaan Anda.|Amati reaksi Anda saat jam sibuk.|Apa yang paling sering memicu saya?',
'Kendali emosi|Gunakan STOP, BREATHE, IDENTIFY, EVALUATE, RESPOND.|Pakai jeda pada satu situasi tegang.|Kapan jeda membantu saya?',
'Integritas|Ucapan, catatan, dan tindakan harus sejalan.|Periksa satu catatan kerja dengan jujur.|Di mana saya masih mencari jalan pintas?',
'Disiplin dan diam|Kebiasaan kecil dan jeda yang disengaja.|Jalankan satu rutinitas tanpa diingatkan.|Apa yang paling mudah saya tunda?',
'Memahami manusia|Setiap orang punya cara belajar dan alasan berbeda.|Dengarkan satu staf lebih lama.|Siapa yang belum saya pahami?',
'Komunikasi tim|Instruksi jelas, lalu cek pemahaman.|Perbaiki briefing shift.|Pesan apa yang sering disalahpahami?',
'Memimpin tim|Bagi tugas, beri wewenang, tindak lanjuti.|Atur ulang satu pembagian tugas.|Apa yang masih saya pegang sendiri?',
'Orang sulit dan konflik|Pegang fakta, jaga martabat, sepakati tindakan.|Tangani satu masalah tertunda.|Apakah saya adil kepada orang ini?',
'Batas dan kritik|Batas sopan dan kritik sebagai data.|Terapkan satu batas.|Batas mana yang sering saya langgar sendiri?',
'Citra profesional|Reputasi lahir dari konsistensi.|Tunjukkan satu standar lewat contoh.|Apa yang orang lihat saat saya tertekan?',
'Berpikir strategis|Timbang dampak jangka panjang.|Siapkan rencana cadangan satu risiko dapur.|Risiko apa yang saya abaikan?',
'Keputusan dan visi|Putuskan dengan fakta dan tujuan.|Hubungkan satu keputusan dengan tujuan Anda.|Ke mana saya ingin berada setahun lagi?',
'Wibawa jangka panjang|Pertahankan yang sudah berhasil.|Susun rencana lanjutan.|Perubahan apa yang paling saya syukuri?'];

const ASESMEN = [
['Kesadaran diri','Saya tahu pemicu emosi saya.','Saya terbuka mengakui kelemahan.'],
['Kecerdasan emosional','Saya memberi jeda sebelum bereaksi.','Saya memperhatikan perasaan orang lain.'],
['Karakter & integritas','Saya menepati janji.','Catatan dan laporan saya jujur.'],
['Berpikir strategis','Saya menimbang risiko sebelum memutuskan.','Saya menyiapkan rencana cadangan.'],
['Kepemimpinan','Saya membagi tugas dengan jelas.','Saya mengembangkan kemampuan anggota.'],
['Komunikasi','Instruksi saya jarang disalahpahami.','Saya mendengar sampai selesai.'],
['Disiplin','Saya menjalankan rencana tanpa diingatkan.','Saya kembali cepat setelah terlewat.'],
['Wibawa pribadi','Saya tetap tenang di depan tim.','Standar berlaku juga untuk diri saya.'],
['Hubungan antarmanusia','Saya memperlakukan orang dengan adil.','Saya menyelesaikan konflik secara pribadi.'],
['Manajemen waktu','Saya bekerja dengan prioritas.','Pekerjaan penting selesai tepat waktu.'],
['Disiplin keuangan','Saya punya rencana uang bulanan.','Saya menahan belanja impulsif.']];
