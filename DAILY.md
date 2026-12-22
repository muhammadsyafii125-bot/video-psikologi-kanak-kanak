# Aliran kerja video harian (setiap pagi, siap sekitar 9:00 pagi MYT)

1. Baca `log.md`; pilih topik **pertama yang belum dibuat** dalam `topics.md`.
2. Cari 1–3 kajian sebenar untuk topik itu (carian kajian akademik). Catat penulis, tahun, jurnal dan dapatan yang betul. Jangan reka rujukan; jika tiada bukti kukuh, guna ayat umum tanpa angka.
3. Salin gaya `stickman/` (lalai) ke folder baharu `episodes/NN-slug/` (main.js + audio.py + index.html dengan laluan `../../`), kemudian tukar:
   - nama watak konsep (contoh: SABAR vs MARAH → topik hari ini), warna, 4–5 situasi rumah yang nyata;
   - kapsyen pendek (BM) + baris **kesan** dan **rujukan** (fungsi `cap()` dan `eff()`);
   - kad "KESAN ... PADA ANAK" dengan 3 dapatan + rujukan; penutup + "Follow untuk psikologi kanak-kanak".
4. Render pratonton, semak frame (teks tidak terpotong, watak jelas), betulkan, kemudian render penuh + audio.
5. Hasilkan thumbnail (tajuk utama sahaja) dan cadangan caption + hashtag.
6. Hantar video, thumbnail dan caption kepada pengguna. Tambah satu baris ke `log.md` dan commit + push kod episod (bukan fail mp4).
