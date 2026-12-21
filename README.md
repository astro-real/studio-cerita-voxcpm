# Studio Cerita (skill stickman-3d)

Dijalankan manual (tombol Run workflow): riset (Google News) -> naskah (FreeModel) -> video + file txt (caption, deskripsi, hashtag).
Karakter 2D di dunia 3D realistis (model GLB dari Forma, bayangan, langit; kantor, desa, cafe, kolam, taman), tokoh tetap di `tokoh.json`, cerita bersambung lewat `cerita/saga.json`. Upload ke media sosial dilakukan manual.

Satu cerita tamat di Part 10, lalu otomatis ganti cerita baru.
Mau ganti cerita sekarang: hapus semua file di folder cerita/.

## Siapkan sekali
Settings > Secrets and variables > Actions > New repository secret:
- `XKIRO_API_KEY` (utama, model deepseek/deepseek-v4.1-flash-1214)
- `FREEMODEL_API_KEY` (cadangan)
- `ELEVENLABS_API_KEY` (suara ElevenLabs; model default eleven_v4; ganti lewat ELEVEN_MODEL, ELEVEN_VOICE_PRIA, ELEVEN_VOICE_WANITA)

Repo ini publik: jangan menaruh key di file, hanya di Secrets.
Suara memakai VoxCPM2 (butuh runner 16 GB, tersedia untuk repo publik). Pilih `edge` di kolom suara untuk Edge-TTS.

## Jalankan
Actions > Buat Video > Run workflow. Hasil (mp4 + txt) ada di Artifacts.
Tidak ada jadwal otomatis. Mau menyalakannya lagi: tambahkan baris `schedule` dengan `cron` di bagian `on:` pada .github/workflows/video.yml.

## Manual
    npm install
    node render.js contoh/cerita.json --tanpa-suara
Aturan naskah ada di SKILL.md.
