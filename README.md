# Video Psikologi Kanak-kanak

Animasi TikTok (1080x1920) tentang psikologi kanak-kanak dan keibubapaan, dihasilkan dengan kod (Three.js + Playwright + ffmpeg), tanpa suara (muzik sahaja).

## Gaya
| Folder | Gaya | Contoh |
|---|---|---|
| `split/` | Skrin dibahagi dua: atas cara salah, bawah cara betul; satu metafora + 3 close-up, 16 s berulang | Jangan Paksa vs Tarik Hati |
| `episodes/04-dengar-abaikan/` (gaya **perjalanan**, **lalai**) | Dua kehidupan selari melalui papan umur 5, 10, 15; buih dialog, close-up reaksi serentak, ayat penutup + rujukan; bunyi tapak kaki, cengkerik, hujan | Dengar vs Abaikan (48.6 s) |
| `stickman/` | Stickman dalam rumah keratan rentas, malam hujan; konsep jadi watak (SABAR vs MARAH) | Sabar vs Marah (42.5 s) |
| `chibi/` | Watak chibi 3D, ruang tamu sinematik (debu emas, cahaya biru) | Rotan vs Bimbingan (44 s) |

## Cara render
```bash
npm install                      # three.js
node render.js split preview preview/   2,5,9   # frame pratonton (PNG)
node render.js split full tmp/video.mp4           # video penuh tanpa audio
python3 split/audio.py tmp/raw.wav 16 9.9 3.63 4.7 7.5                # muzik + kesan bunyi
ffmpeg -y -i tmp/raw.wav -af "aecho=0.8:0.7:90|210:0.25|0.15,highpass=f=30,loudnorm=I=-15:TP=-1.5" -ac 2 -c:a aac -b:a 192k tmp/music.m4a
ffmpeg -y -i tmp/video.mp4 -i tmp/music.m4a -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart out/NAMA.mp4
```
Thumbnail: `node tools/grab_frames.js <project> tmp/ <t1,t2>` kemudian `node tools/thumbnail_split.js tmp/raw_A.png tmp/raw_B.png out/thumb.png "MARAH" "SABAR"`.

## Peraturan kandungan
- Setiap fakta mesti ada rujukan kajian sebenar (disemak melalui carian kajian), tiada rujukan rekaan.
- Teks: kad gelap pada y≈300 (bawah tab TikTok), kesan + rujukan dalam kotak emas di bawahnya; jauhi 25% bawah skrin.
- Label "AI-generated content" ditutup (pilihan pengguna; gaya kartun). Hidupkan jika video guna imej, muka atau suara AI yang realistik.

Lihat `DAILY.md` untuk aliran kerja video harian dan `topics.md` untuk bank topik.
