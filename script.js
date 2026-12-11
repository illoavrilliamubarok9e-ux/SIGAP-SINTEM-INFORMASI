/* SIGAP - prototipe front-end (HTML/CSS/JS). Data hanya di localStorage peramban. */
const $ = (s) => document.querySelector(s);
const KEY = 'sigap-v1';
let S = { modul: {}, jalur: null, skenario: null, lab: null, uji: null, tes: null, tanya: [] };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* abaikan */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* abaikan */ } };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- DATA (sumber: dokumen pengembangan, Lampiran A-C) ---------- */
const SRC = { tgl: '2026-03-10', jml: '24', tot: '1250000' }; // dokumen sumber fiktif
const STEPS = [
  { l: '1. Masuk dengan akun sendiri', k: 1, why: 'Akun pribadi menjaga hak akses dan keamanan data.', h: ['Mulai dari pintu masuk sistem.', 'Gunakan akun milikmu, bukan akun rekan.', 'Klik "Masuk dengan akun sendiri".'] },
  { l: '2. Buka modul laporan', why: 'Jenis dan periode laporan harus tepat sebelum data diisi.', h: ['Pilih bagian sistem untuk laporan.', 'Cari menu laporan operasional.', 'Klik "Buka modul laporan".'] },
  { l: '3. Isi kolom wajib', k: 1, why: 'Kolom wajib yang kosong akan gagal divalidasi.', h: ['Lengkapi isian pada layar sistem.', 'Salin data dari dokumen sumber ke tiga kolom.', 'Isi tanggal, jumlah transaksi, total, lalu klik tombol langkah 3.'] },
  { l: '4. Cocokkan dengan dokumen sumber', k: 1, why: 'Pencocokan menjamin akurasi sebelum dikirim.', h: ['Periksa hasil isianmu.', 'Bandingkan tiap kolom dengan kotak dokumen sumber.', 'Perbaiki bila berbeda, lalu klik langkah 4.'] },
  { l: '5. Jalankan validasi', why: 'Validasi memeriksa format dan aturan sistem sebelum kirim.', h: ['Biarkan sistem memeriksa datamu.', 'Cari tombol pemeriksaan otomatis.', 'Klik "Jalankan validasi" dan baca pesannya.'] },
  { l: '6. Perbaiki kesalahan', why: 'Kesalahan diperbaiki sesuai pesan lalu divalidasi ulang.', auto: 1, h: ['', '', ''] },
  { l: '7. Simpan draf', why: 'Draf menyimpan pekerjaan dan masih dapat diubah.', h: ['Amankan pekerjaanmu dulu.', 'Simpan sebelum mengirim.', 'Klik "Simpan draf".'] },
  { l: '8. Kirim laporan', k: 1, why: 'Kirim hanya setelah validasi lolos dan draf tersimpan.', h: ['Serahkan laporan ke sistem.', 'Pastikan semua langkah sebelumnya selesai.', 'Klik "Kirim laporan".'] },
  { l: '9. Cek status terkirim', why: 'Status terkirim adalah bukti sistem menerima laporan.', h: ['Pastikan laporan benar-benar masuk.', 'Buka status laporan.', 'Klik "Cek status terkirim".'] },
  { l: '10. Keluar dari sistem', k: 1, why: 'Keluar menjaga kerahasiaan data, terutama di perangkat bersama.', h: ['Akhiri sesi dengan aman.', 'Jangan tinggalkan layar terbuka.', 'Klik "Keluar dari sistem".'] },
];
const MODUL = [
  { t: 'M1. Peta alur dan menu', p: ['Alur kerja: masuk, buka modul, isi, cocokkan, validasi, simpan, kirim, cek status, keluar.', 'Istilah kunci: validasi, draf, kolom wajib, hak akses, status terkirim.'], q: ['Apa urutan yang benar setelah mengisi data?', ['Kirim lalu cocokkan', 'Cocokkan dengan sumber lalu validasi', 'Simpan lalu keluar'], 1] },
  { t: 'M2. Input data', p: ['Isi seluruh kolom wajib dari dokumen sumber.', 'Cocokkan angka, tanggal, dan identitas data dengan sumber sebelum lanjut.', 'Kesalahan umum: format tanggal keliru dan total tidak sama dengan sumber.'], q: ['Mengapa data dicocokkan dengan dokumen sumber?', ['Agar tampilan rapi', 'Agar data sesuai bukti asli', 'Agar jaringan cepat'], 1] },
  { t: 'M3. Validasi dan pengiriman', p: ['Draf: tersimpan dan masih dapat diubah. Kirim: diserahkan kepada sistem.', 'Kirim hanya setelah validasi lolos, lalu pastikan status "terkirim".'], q: ['Kapan laporan boleh dikirim?', ['Setelah validasi lolos', 'Sebelum validasi', 'Kapan saja'], 0] },
  { t: 'M4. Kesalahan umum dan eskalasi', p: ['Baca pesan, tentukan kolom atau penyebabnya, perbaiki bila itu kewenanganmu.', 'Eskalasi bila tidak berwenang atau masalah berulang; siapkan bukti dan pesan kesalahan.'], q: ['Eskalasi berarti ...', ['Menghapus masalah', 'Meneruskan masalah ke pihak berwenang/tim teknis', 'Mengulang dari awal'], 1] },
  { t: 'M5. Keamanan data', p: ['Pakai akun sendiri; jangan bagikan kata sandi.', 'Jangan salin data ke perangkat pribadi; keluar dari sistem setelah selesai.'], q: ['Rekan meminta kata sandimu. Sikapmu?', ['Beri agar cepat', 'Tolak dan sarankan hak akses resmi', 'Beri lalu ganti'], 1] },
];
const AWAL = [
  ['Tujuan validasi sebelum kirim?', ['Memastikan data memenuhi aturan sistem', 'Mengganti akun', 'Menghapus draf'], 0],
  ['Pesan "kolom wajib kosong" muncul. Tindakanmu?', ['Kirim saja', 'Lengkapi kolom lalu validasi ulang', 'Tutup pesan'], 1],
  ['Rekan meminta kata sandimu. Sikapmu?', ['Memberikan', 'Menolak dan menyarankan hak akses resmi', 'Memberi lalu mengganti besok'], 1],
];
const SKEN = [
  ['Setelah validasi muncul pesan: format tanggal pada satu baris tidak valid.', ['Kirim saja', 'Temukan baris itu, cocokkan dengan sumber, perbaiki, validasi ulang', 'Hapus seluruh laporan'], 1, 'Tidak perlu eskalasi bila dapat diperbaiki sendiri.'],
  ['Sistem memberi tahu ada entri yang sama dengan data yang sudah ada, dan kamu tidak berwenang menghapus.', ['Hapus entri sendiri', 'Catat bukti dan laporkan ke pihak berwenang (eskalasi)', 'Biarkan tanpa catatan'], 1, 'Eskalasi karena di luar kewenanganmu.'],
  ['Saat kirim muncul "gagal" dan koneksi terputus sesaat.', ['Tekan kirim berkali-kali', 'Periksa koneksi dan status dulu sebelum kirim ulang', 'Buat laporan baru'], 1, 'Cek status mencegah laporan ganda; eskalasi bila gagal berulang.'],
  ['Menu laporan yang kamu perlukan tidak muncul di akunmu.', ['Pakai akun rekan', 'Minta penyesuaian hak akses lewat jalur resmi', 'Abaikan tugas'], 1, 'Eskalasi ke jalur resmi; jangan memakai akun orang lain.'],
  ['Total laporan berbeda dari dokumen sumber padahal validasi lolos.', ['Kirim, nanti diperbaiki', 'Jangan kirim; periksa ulang input per baris, konfirmasi sumber bila ragu', 'Ubah sumber agar sama'], 1, 'Validasi tidak menjamin akurasi; eskalasi bila sumber diragukan.'],
];
const KAMUS = { Validasi: 'Pemeriksaan otomatis agar data memenuhi aturan sebelum dikirim', Draf: 'Laporan tersimpan yang belum dikirim dan masih dapat diubah', 'Kolom wajib': 'Isian yang harus diisi agar laporan dapat diproses', 'Hak akses': 'Izin yang menentukan menu dan data yang boleh dibuka', 'Entri ganda': 'Data yang sama tercatat lebih dari sekali', Eskalasi: 'Meneruskan masalah ke pihak berwenang atau tim teknis', 'Status terkirim': 'Tanda bahwa sistem telah menerima laporan', Sandbox: 'Lingkungan latihan dengan data fiktif' };

/* ---------- NAVIGASI ---------- */
const MENU = [['beranda', 'Beranda'], ['peta', 'Peta Belajar'], ['awal', 'Cek Awal'], ['modul', 'Mikro-modul'], ['lab', 'Lab Simulasi'], ['skenario', 'Skenario'], ['uji', 'Uji Kinerja'], ['dasbor', 'Dasbor'], ['rekan', 'Tanya Rekan']];
let cur = 'beranda';
function go(v) { cur = v; document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.v === v)); V[v](); $('#app').focus(); window.scrollTo(0, 0); }
$('#nav').innerHTML = MENU.map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('');
$('#nav').onclick = (e) => { if (e.target.dataset.v) go(e.target.dataset.v); };
const app = (h) => { $('#app').innerHTML = h; };
const modulDone = () => Object.keys(S.modul).length;
const pct = () => Math.round(((S.jalur ? 1 : 0) + modulDone() + (S.lab ? 1 : 0) + (S.skenario !== null ? 1 : 0) + (S.uji ? 1 : 0)) / 9 * 100);
/* delegasi tombol bertanda data-go */
document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

/* ---------- BANTUAN CEPAT (kartu referensi + kamus) ---------- */
function bantuan() {
  const rows = STEPS.map((s) => `<tr><td>${esc(s.l)}</td><td>${esc(s.why)}</td></tr>`).join('');
  $('#modalBody').innerHTML = `<h2>Bantuan Cepat</h2><h3>Kartu referensi prosedur</h3><table>${rows}</table><h3>Kamus istilah</h3><input type="text" id="cari" placeholder="Cari istilah..." aria-label="Cari istilah"><div id="kam"></div>`;
  const draw = (q) => { $('#kam').innerHTML = Object.entries(KAMUS).filter(([k, v]) => (k + v).toLowerCase().includes(q.toLowerCase())).map(([k, v]) => `<p><b>${esc(k)}</b>: ${esc(v)}</p>`).join('') || '<p>Istilah tidak ditemukan.</p>'; };
  draw(''); $('#cari').oninput = (e) => draw(e.target.value);
  if (cur === 'uji' && S._ujiRun) S._ujiRun.help++; // pembukaan bantuan dicatat pada uji kinerja
  $('#modal').showModal();
}
$('#btnBantu').onclick = bantuan; $('#tutup').onclick = () => $('#modal').close();

/* ---------- KUIS GENERIK ---------- */
function quiz(box, items, onEnd) {
  let i = 0, sk = 0;
  const show = () => {
    if (i >= items.length) return onEnd(sk);
    const [q, o, a, ex] = items[i];
    box.innerHTML = `<p><b>${i + 1}/${items.length}.</b> ${esc(q)}</p>` + o.map((t, k) => `<button class="opt" data-k="${k}">${esc(t)}</button>`).join('') + '<div id="fbq"></div>';
    box.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const k = +b.dataset.k; box.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
      box.querySelectorAll('.opt')[a].classList.add('ok'); if (k !== a) b.classList.add('no'); else sk++;
      $('#fbq').innerHTML = `<div class="fb ${k === a ? 'ok' : 'no'}">${k === a ? 'Tepat.' : 'Belum tepat.'} ${ex ? esc(ex) : ''}</div><button class="btn" id="lanjut">${i + 1 < items.length ? 'Lanjut' : 'Selesai'}</button>`;
      $('#lanjut').onclick = () => { i++; show(); };
    }));
  };
  show();
}

/* ---------- HALAMAN ---------- */
const V = {
  beranda() {
    app(`<div class="card"><h2>Selamat datang di SIGAP</h2><p>Platform latihan terbimbing agar kamu mampu membuat dan mengirim <b>laporan data operasional</b> melalui sistem digital baru secara benar, akurat, aman, dan mandiri.</p>
    <p>Alur: cek kemampuan awal, mikro-modul, lab simulasi, skenario kesalahan, uji kinerja mandiri, lalu dasbor tindak lanjut. Latihan memakai data fiktif sehingga aman untuk mencoba dan salah.</p>
    <div class="bar" aria-label="Progres"><i style="width:${pct()}%"></i></div><p>Progres: ${pct()}%</p>
    <button class="btn" data-go="${S.jalur ? 'peta' : 'awal'}">${S.jalur ? 'Lanjutkan belajar' : 'Mulai'}</button></div>
    <div class="card"><h3>Tujuan pembelajaran</h3><ul><li>TP1 Menjelaskan fungsi fitur dan mengurutkan prosedur (tes pemahaman).</li><li>TP2 Menjalankan prosedur di simulasi (minimal 9 dari 10 langkah, semua langkah kritis).</li><li>TP3 Menangani kesalahan umum (minimal 4 dari 5 skenario).</li><li>TP4 Menyelesaikan tugas mandiri tanpa bantuan langsung.</li><li>TP5 Menerapkan keamanan dan kerahasiaan data.</li></ul></div>`);
  },
  peta() {
    const st = (ok) => `<span class="tag ${ok ? 'ok' : ''}">${ok ? 'selesai' : 'belum'}</span>`;
    app(`<div class="card"><h2>Peta Belajar</h2><p>Jalurmu: <b>${S.jalur || '(belum ditentukan, kerjakan Cek Awal)'}</b>. ${S.jalur === 'cepat' ? 'Kamu boleh langsung menempuh Uji Kinerja.' : ''}</p><div class="bar"><i style="width:${pct()}%"></i></div>
    <div class="grid" style="margin-top:1rem">
    <div class="card">Cek Kemampuan Awal ${st(S.jalur)}<br><small>±20 menit</small><br><button class="btn" data-go="awal">Buka</button></div>
    <div class="card">Mikro-modul (${modulDone()}/5) ${st(modulDone() === 5)}<br><small>±45 menit</small><br><button class="btn" data-go="modul">Buka</button></div>
    <div class="card">Lab Simulasi ${st(S.lab)}<br><small>±60 menit</small><br><button class="btn" data-go="lab">Buka</button></div>
    <div class="card">Skenario Masalah ${st(S.skenario !== null)}<br><small>±40 menit</small><br><button class="btn" data-go="skenario">Buka</button></div>
    <div class="card">Uji Kinerja Mandiri ${st(S.uji)}<br><small>±30 menit</small><br><button class="btn" data-go="uji">Buka</button></div>
    <div class="card">Dasbor dan Tindak Lanjut<br><br><button class="btn" data-go="dasbor">Buka</button></div></div></div>`);
  },
  awal() {
    app('<div class="card"><h2>Cek Kemampuan Awal</h2><p>Hasil ini bukan penilaian kinerja; hanya untuk menentukan jalur belajarmu.</p><div id="q"></div></div>');
    quiz($('#q'), AWAL, (sk) => {
      S.jalur = sk <= 1 ? 'dasar' : sk === 2 ? 'menengah' : 'cepat'; save();
      $('#q').innerHTML = `<div class="fb ok">Skor ${sk}/3. Jalur yang direkomendasikan: <b>${S.jalur}</b>.</div><button class="btn" data-go="modul">Ke Mikro-modul</button>`;
    });
  },
  modul() {
    app('<div class="card"><h2>Mikro-modul Demonstrasi</h2><p>Video 2-4 menit: [KONTEN PERLU DILENGKAPI: berkas video pada assets/videos]. Berikut ringkasan langkah dan cek pemahaman.</p>' +
      MODUL.map((m, i) => `<div class="card"><h3>${esc(m.t)} ${S.modul[i] ? '<span class="tag ok">selesai</span>' : ''}</h3><ol>${m.p.map((p) => `<li>${esc(p)}</li>`).join('')}</ol><div id="m${i}"><button class="btn alt" data-m="${i}">Cek pemahaman</button></div></div>`).join('') + '</div>');
    document.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.m; const [q, o, a] = MODUL[i].q;
      quiz($('#m' + i), [[q, o, a, '']], (sk) => { if (sk) { S.modul[i] = 1; save(); } $('#m' + i).innerHTML = `<div class="fb ${sk ? 'ok' : 'no'}">${sk ? 'Modul ditandai selesai.' : 'Pelajari ringkasan lalu coba lagi.'}</div>`; });
    }));
  },
  lab() { app('<div class="card"><h2>Lab Simulasi Terbimbing</h2><p>Pilih mode bantuan. Data bersifat fiktif.</p><label>Mode <select id="mode"><option value="terpandu">Terpandu (langkah ditunjukkan)</option><option value="petunjuk">Petunjuk (minta bila terhenti)</option></select></label></div><div id="sim"></div>'); const r = () => sim($('#sim'), $('#mode').value, (res) => { S.lab = res; save(); }); $('#mode').onchange = r; r(); },
  skenario() {
    app('<div class="card"><h2>Skenario Masalah</h2><p>Pilih tindakan yang tepat dan baca alasannya.</p><div id="q"></div></div>');
    quiz($('#q'), SKEN.map((s) => [s[0], s[1], s[2], s[3]]), (sk) => { S.skenario = sk; save(); $('#q').innerHTML = `<div class="fb ${sk >= 4 ? 'ok' : 'no'}">Skor ${sk}/5. ${sk >= 4 ? 'Memenuhi kriteria TP3 (minimal 4 dari 5).' : 'Belum memenuhi kriteria (minimal 4 dari 5). Ulangi lewat menu ini.'}</div><button class="btn alt" data-go="skenario">Ulangi</button>`; });
  },
  uji() {
    app('<div class="card"><h2>Uji Kinerja Mandiri</h2><p>Tanpa petunjuk. Waktu dan bantuan dicatat. Kartu referensi boleh dibuka lewat Bantuan Cepat, tetapi pembukaannya dicatat.</p><button class="btn" id="mulai">Mulai uji</button></div><div id="sim"></div>');
    $('#mulai').onclick = () => { S._ujiRun = { help: 0 }; sim($('#sim'), 'mandiri', (res) => { S.uji = res; S._ujiRun = null; save(); }); };
  },
  dasbor() {
    const l = S.lab, u = S.uji;
    app(`<div class="card"><h2>Dasbor dan Tindak Lanjut</h2><p>Tampilan peserta. Pada versi penuh, fasilitator dan atasan memiliki tampilan terpisah memakai data server (belum ada pada prototipe).</p>
    <table><tr><th>Indikator</th><th>Hasil</th></tr><tr><td>Jalur</td><td>${S.jalur || '-'}</td></tr><tr><td>Mikro-modul</td><td>${modulDone()}/5</td></tr>
    <tr><td>Lab simulasi (langkah benar)</td><td>${l ? l.benar + '/10, kesalahan ' + l.err : '-'}</td></tr><tr><td>Skenario (TP3)</td><td>${S.skenario === null ? '-' : S.skenario + '/5'}</td></tr>
    <tr><td>Uji kinerja (TP2/TP4)</td><td>${u ? u.benar + '/10, ' + u.menit + ' menit, bantuan ' + u.help + ' kali: ' + (u.lulus ? 'tuntas' : 'belum tuntas') : '-'}</td></tr></table>
    <div class="fb">Rekomendasi: ${!u ? 'Selesaikan tahapan dan Uji Kinerja.' : u.lulus ? 'Terapkan pada pekerjaan nyata dan minta atasan mengisi observasi transfer.' : 'Ulangi Lab Simulasi pada langkah yang salah, lalu uji ulang.'}</div>
    <button class="btn alt" id="reset">Hapus data belajar</button></div>`);
    $('#reset').onclick = () => { if (confirm('Hapus seluruh progres?')) { localStorage.removeItem(KEY); location.reload(); } };
  },
  rekan() {
    app(`<div class="card"><h2>Tanya Rekan</h2><p>Simulasi: pertanyaan hanya disimpan di peramban ini. Pada versi penuh pertanyaan dikirim ke peer mentor melalui server.</p><textarea id="tq" rows="3" placeholder="Tulis pertanyaanmu..."></textarea><br><button class="btn" id="kirimq">Simpan pertanyaan</button><div id="lst"></div></div>`);
    const d = () => { $('#lst').innerHTML = S.tanya.map((t) => `<div class="fb">${esc(t)}</div>`).join(''); };
    d(); $('#kirimq').onclick = () => { const v = $('#tq').value.trim(); if (v) { S.tanya.push(v); save(); $('#tq').value = ''; d(); } };
  },
};

/* ---------- SIMULASI SISTEM (dipakai Lab dan Uji) ---------- */
function sim(box, mode, done) {
  let i = 0, help = 0, err = 0, validasiGagal = false; const errSteps = new Set(); const t0 = Date.now();
  const fin = () => {
    const benar = 10 - errSteps.size, kritis = STEPS.every((s, k) => !s.k || !errSteps.has(k));
    const hh = help + (mode === 'mandiri' && S._ujiRun ? S._ujiRun.help : 0);
    const menit = Math.max(1, Math.round((Date.now() - t0) / 60000)), lulus = benar >= 9 && kritis && (mode !== 'mandiri' || hh === 0);
    done({ benar, err, help: hh, menit, lulus });
    box.innerHTML = `<div class="card"><h2>Selesai</h2><div class="fb ${lulus ? 'ok' : 'no'}">Langkah benar: ${benar}/10 | Kesalahan: ${err} | Bantuan: ${hh} | Waktu: ±${menit} menit.<br>${lulus ? 'Memenuhi kriteria (minimal 9 dari 10 langkah dan semua langkah kritis' + (mode === 'mandiri' ? ', tanpa bantuan' : '') + ').' : 'Belum memenuhi kriteria. Ulangi latihan pada langkah yang salah.'}</div><button class="btn alt" data-go="${cur}">Ulangi</button> <button class="btn" data-go="dasbor">Lihat dasbor</button></div>`;
  };
  const draw = (msg, cls) => {
    const next = STEPS[i];
    box.innerHTML = `<div class="sim"><div class="screen"><h3>Sistem Pelaporan (simulasi)</h3><div class="src"><b>Dokumen sumber (fiktif):</b> Tanggal 2026-03-10 | Jumlah transaksi 24 | Total 1250000</div>
    <label>Tanggal (AAAA-BB-HH)<input type="text" id="f1"></label><label>Jumlah transaksi<input type="text" id="f2"></label><label>Total<input type="text" id="f3"></label>
    <div class="acts">${STEPS.map((s, k) => (s.auto ? '' : `<button class="btn alt ${mode === 'terpandu' && k === i ? 'next' : ''}" data-k="${k}">${esc(s.l)}</button>`)).join('')}</div>
    <div id="fb">${msg ? `<div class="fb ${cls || ''}">${msg}</div>` : ''}</div></div>
    <div><div class="card"><h3>Daftar periksa</h3><ul class="chk">${STEPS.map((s, k) => `<li class="${k < i ? 'd' : ''}">${esc(s.l.replace(/^\d+\. /, ''))}</li>`).join('')}</ul></div>
    ${mode === 'terpandu' && next ? `<div class="fb">Bantuan tingkat 1: ${esc(next.h[2])}</div>` : ''}${mode === 'petunjuk' ? '<button class="btn alt" id="mintah">Minta petunjuk</button><div id="ph"></div>' : ''}</div></div>`;
    if (mode === 'petunjuk') { let lv = 0; $('#mintah').onclick = () => { lv = Math.min(lv + 1, 3); help++; $('#ph').innerHTML = `<div class="fb">Petunjuk ${lv}/3: ${esc(next.h[lv - 1])}</div>`; }; }
    box.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => act(+b.dataset.k)));
  };
  const keep = () => ['f1', 'f2', 'f3'].map((id) => ($('#' + id) ? $('#' + id).value : ''));
  const act = (k) => {
    const [a, b, c] = keep(); let msg = '', cls = 'no';
    if (k < i) msg = 'Langkah ini sudah kamu kerjakan.';
    else if (k > i) { err++; errSteps.add(i); msg = `Belum waktunya. Sebelum "${STEPS[k].l.slice(3)}", kerjakan dulu "${STEPS[i].l.slice(3)}". Alasan: ${STEPS[i].why}`; }
    else {
      let ok = true;
      if (k === 2 && !(a.trim() && b.trim() && c.trim())) { ok = false; msg = 'Kolom wajib belum lengkap. Kolom wajib yang kosong akan gagal divalidasi.'; }
      if (ok && k === 3 && !(a.trim() === SRC.tgl && b.trim() === SRC.jml && c.trim() === SRC.tot)) { ok = false; msg = 'Data belum sama dengan dokumen sumber. Periksa tanggal, jumlah, dan total, lalu perbaiki.'; }
      if (ok && k === 4 && !/^\d{4}-\d{2}-\d{2}$/.test(a.trim())) { ok = false; validasiGagal = true; msg = 'Validasi gagal: format tanggal harus AAAA-BB-HH. Perbaiki kolom lalu validasi ulang.'; }
      if (!ok) { err++; errSteps.add(k); }
      else { msg = 'Benar. ' + STEPS[k].why; cls = 'ok'; i++; if (STEPS[i] && STEPS[i].auto) { i++; if (validasiGagal) msg += ' (Langkah 6 tercatat: kesalahan diperbaiki.)'; } }
    }
    if (i >= STEPS.length) return fin();
    draw(msg, cls); const v = [a, b, c]; ['f1', 'f2', 'f3'].forEach((id, n) => { $('#' + id).value = v[n]; });
  };
  draw('');
}

go('beranda');