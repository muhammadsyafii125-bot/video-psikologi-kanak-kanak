# Aliran kerja video harian (setiap pagi, siap sekitar 9:00 pagi MYT)

1. Baca `log.md`; pilih topik **pertama yang belum dibuat** dalam `topics.md`.
2. Cari 1–3 kajian sebenar untuk topik itu (carian kajian akademik). Catat penulis, tahun, jurnal dan dapatan yang betul. Jangan reka rujukan; jika tiada bukti kukuh, guna ayat umum tanpa angka.
3. Gaya lalai ialah **`split/`** (skrin dibahagi dua, satu metafora visual, 8–12 saat, berulang). Salin `split/` ke folder baharu `episodes/NN-slug/` (main.js + audio.py + index.html, dan tukar laluan dalam index.html kepada `../../fonts/`). Kemudian:
   - Tukar `CONFIG`: label atas = cara salah ("JANGAN ...", 2 perkataan), label bawah = cara betul (2 perkataan), `note` = satu ayat kesan, `ref` = rujukan (penulis, tahun, jurnal).
   - Reka satu metafora yang terus difahami tanpa kata-kata. Atas: ibu/ayah (kelabu) buat cara salah dan "hati" (atau objek simbol) lari. Bawah: ibu/ayah (kepala biru) buat cara betul dan anak (kepala kuning) datang, hati berkumpul. Gerakan atas berulang dengan lancar.
   - Muzik: `python3 split/audio.py out.wav <durasi> <masa_momen_bahagia>`.
   - Gaya `stickman/` (rumah, babak panjang) dan `chibi/` hanya digunakan jika pengguna minta.
4. Render pratonton, semak frame (teks tidak terpotong, watak jelas), betulkan, kemudian render penuh + audio.
5. Hasilkan thumbnail (tajuk utama sahaja) dan cadangan caption + hashtag.
6. Hantar video, thumbnail dan caption kepada pengguna. Tambah satu baris ke `log.md` dan commit + push kod episod (bukan fail mp4).
