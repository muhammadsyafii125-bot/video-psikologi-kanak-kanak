# Aliran kerja video harian (tiga kali sehari, dipos 7:00 pagi, 12:00 tengah hari dan 8:00 malam MYT)

1. Baca `log.md`; pilih topik **pertama yang belum dibuat** dalam `topics.md`.
2. Cari 1–3 kajian sebenar untuk topik itu (carian kajian akademik). Catat penulis, tahun, jurnal dan dapatan yang betul. Jangan reka rujukan; jika tiada bukti kukuh, guna ayat umum tanpa angka.
3. Gaya lalai ialah **perjalanan** (`episodes/04-dengar-abaikan/`). Salin folder itu ke `episodes/NN-slug/` dan tulis cerita baharu:
   - Dua kehidupan selari melalui papan umur (3 peringkat). Atas (kelabu): cara salah. Bawah (biru): cara betul. Peristiwa yang sama berlaku pada kedua-dua anak, hanya respons ibu/ayah berbeza.
   - Satu simbol yang bertambah pada setiap peringkat (episod 04: batu dalam beg lawan cahaya). **Reka simbol, peristiwa dan dialog baharu untuk setiap topik**; jangan ulang batu/cahaya.
   - Dialog dalam buih, maksimum 5 perkataan setiap satu; elak buih atas dan bawah yang berlainan muncul serentak.
   - **Close-up reaksi serentak (wajib):** 4 kali, kedua-dua panel zum ke muka pada saat yang sama. Tetapkan dalam `CLOSE` (masa) dan `FOCUS` (muka siapa). `WARP_T` / `WARP_B` menyelaraskan masa cerita setiap panel dan memperlahankannya semasa close-up. Muka tidak boleh dilindungi tangan, buih atau objek.
   - Penutup: skrin kabur, 2 ayat atas + 2 ayat bawah, kemudian kesan + rujukan. Beza jelas antara dapatan kajian dan jalan cerita.
   - `audio.py` membaca `WARP_*` dan `CLOSE` daripada main.js; tukar masa peristiwa supaya sepadan. Panjang 40–50 saat.
   - Jangan guna `g.filter` pada lukisan terus (sangat perlahan); kaburkan salinan kecil seperti dalam `panel()`.
   - Render selari: `node render.js <projek> full tmp/v1.mp4 1/4` hingga `4/4`, kemudian cantum dengan ffmpeg concat.

   **Gaya pilihan `split/`** (hanya jika pengguna minta) (skrin dibahagi dua, satu metafora visual + 3 close-up, 14–18 saat, berulang). Salin `split/` ke folder baharu `episodes/NN-slug/` (main.js + audio.py + index.html, dan tukar laluan dalam index.html kepada `../../fonts/`). Kemudian:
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
5. Hasilkan thumbnail (tajuk utama sahaja): `node tools/thumbnail_journey.js <projek> <saat close-up> out/thumb.png "ATAS" "BAWAH"` dan cadangan caption + hashtag.
6. Semak mp4 akhir (saiz, durasi, audio, ejaan, rujukan), kemudian jadualkan pos awam ke TikTok @knownow661 melalui **Zernio** pada 7:00 pagi, 12:00 tengah hari atau 8:00 malam MYT (ikut larian), dengan label AI ditutup (pilihan pengguna). Satu pos bagi setiap episod; semak senarai pos dahulu. Jika semakan gagal atau Zernio tiada, jangan pos.
7. Hantar video, thumbnail, caption dan status pos kepada pengguna. Tambah satu baris ke `log.md` dan commit + push kod episod (bukan fail mp4).

## Penaja

- **Ayat hebahan dalam kapsyen:** tambah SATU baris pendek sahaja, selepas isi kapsyen dan sebelum hashtag. Gilir antara tiga ayat ini supaya tidak sama dengan video sebelumnya:
  - "📩 Nak nama anda dalam video seterusnya? DM kami."
  - "📩 Ruang penaja dibuka. DM kami."
  - "📩 Nak taja video seterusnya? DM kami."
- Jangan tulis harga, dan jangan letak ayat ini dalam video. Jangan guna ayat ini pada video yang sudah ada penaja.
- **Nama penaja:** baca `penaja.md` sebelum render. Jika ada baris belum guna yang sepadan dengan tarikh dan slot larian ini (atau "seterusnya"), tulis `episodes/NN-slug/sponsor.json` = `{"name":"<nama>"}` sebelum render; `render.js` akan memaparkan "Video ini ditaja oleh @nama". Semak nama itu jelas pada frame akhir. Tiada baris yang sepadan = tiada fail sponsor.json dan ruang kekal kosong.
- Jangan tambah `commercialContentType` dalam tiktok_settings: pengguna memilih untuk tidak menghidupkan label kandungan berbayar TikTok (30 Dis 2026). Tulisan "Video ini ditaja oleh" dalam video mesti kekal jelas. Selepas pos berjaya, tanda baris itu sudah guna dalam `penaja.md`, dengan nombor episod. Satu nama untuk satu video sahaja.

## Poster di hujung video

- Baca `poster.md` sebelum langkah semakan mp4 akhir. Jika ada baris belum guna yang sepadan dengan tarikh dan slot larian ini, sambung poster selepas audio siap digabung: `tools/endcard.sh <video_siap.mp4> <poster> <video_akhir.mp4> <saat>`. Pos dan hantar kepada pengguna fail yang ada poster.
- Video dengan poster boleh jadi sehingga 54 saat (pengecualian kepada had 40–50 saat). Semak frame poster dan bunyi pada fail akhir. Muka kulit (cover) mesti daripada close-up, bukan poster.
- Jangan ubah kapsyen kerana poster: jangan tulis harga, nombor telefon atau link WhatsApp.
- Selepas pos berjaya, tukar status baris itu kepada "sudah guna (episod NN)". Tiada baris yang sepadan = tiada poster.
