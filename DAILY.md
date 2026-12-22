# Aliran kerja video harian (setiap petang, siap sekitar 7:00 malam MYT)

1. Baca `log.md`; pilih topik **pertama yang belum dibuat** dalam `topics.md`.
2. Cari 1–3 kajian sebenar untuk topik itu (carian kajian akademik). Catat penulis, tahun, jurnal dan dapatan yang betul. Jangan reka rujukan; jika tiada bukti kukuh, guna ayat umum tanpa angka.
3. Gaya lalai ialah **`split/`** (skrin dibahagi dua, satu metafora visual + 3 close-up, 14–18 saat, berulang). Salin `split/` ke folder baharu `episodes/NN-slug/` (main.js + audio.py + index.html, dan tukar laluan dalam index.html kepada `../../fonts/`). Kemudian:
   - Tukar `CONFIG`: label atas = cara salah ("JANGAN ...", 2 perkataan), label bawah = cara betul (2 perkataan), `note` = satu ayat kesan, `ref` = rujukan (penulis, tahun, jurnal).
   - Reka satu metafora yang terus difahami tanpa kata-kata. Atas: ibu/ayah (kelabu) buat cara salah dan "hati" (atau objek simbol) lari. Bawah: ibu/ayah (kepala biru) buat cara betul dan anak (kepala kuning) datang, hati berkumpul. Gerakan atas berulang dengan lancar.
   - **Close-up wajib (3 babak)**, dilukis semula khusus untuk topik itu (jangan guna semula rotan jika topik bukan tentang rotan):
     1. **Subjek utama** (`cuRod` / `closeRod`): objek atau perbuatan yang jadi punca, ditunjuk besar sedang bergerak (contoh: rotan dihayun, skrin telefon, jari menuding). Bina rasa cemas perlahan, kemudian gerakan pantas. Jangan tunjuk pukulan terkena anak, luka atau darah; potong ke muka anak sebelum itu.
     2. **Muka anak, kesan negatif** (`cuTop` / `closeTop`): satu emosi yang jelas (contoh: TAKUT).
     3. **Muka anak bersama ibu/ayah, kesan positif** (`cuBottom` / `closeBottom`): contoh SELAMAT.
     Teks close-up: satu baris pendek + satu perkataan besar. Susunan babak dan titik zum ditetapkan dalam `GROUPS`; masa dalam `CONFIG`. `total` mesti nombor genap supaya gelung lancar.
   - Muzik: `python3 split/audio.py out.wav <durasi> <masa_momen_bahagia> <masa_gerakan_pantas> <mula_babak_takut> <tamat_babak_takut>` (contoh: `16 9.9 3.63 4.7 7.5`). Tiga nilai terakhir menambah bunyi tegang, desiran dan degupan jantung; tinggalkan jika tak sesuai.
   - Gaya `stickman/` (rumah, babak panjang) dan `chibi/` hanya digunakan jika pengguna minta.
4. Render pratonton, semak frame (teks tidak terpotong, watak jelas), betulkan, kemudian render penuh + audio.
5. Hasilkan thumbnail (tajuk utama sahaja) dan cadangan caption + hashtag.
6. Hantar video, thumbnail dan caption kepada pengguna. Tambah satu baris ke `log.md` dan commit + push kod episod (bukan fail mp4).
