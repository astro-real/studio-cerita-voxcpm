---
name: stickman-3d
description: Membuat video cerita pendek vertikal 9:16 bergaya stickman 3D kartun (karakter 2D bergaris tebal yang berdiri di dunia 3D, wajah beranimasi halus, teks kata-demi-kata) dari naskah JSON, lengkap dengan suara. Pakai saat pengguna minta video stickman 3d, cerita kartun, atau video seperti Kacaverse.
---

# Stickman 3D

Karakter digambar 2D (kartu bertebal) dengan animasi wajah halus: kedip acak, alis, bibir mengikuti ucapan, gerak tangan, napas. Latar/map-nya 3D sungguhan dengan kamera bergerak, jadi ada efek paralaks.

Mesin render gratis: Three.js + Chrome headless + FFmpeg + Edge-TTS. Model tidak perlu menggambar apa pun, cukup menulis naskah JSON.

## Alur
1. Tulis naskah JSON mengikuti `contoh/cerita.json` dan aturan di bawah.
2. Cek naskah: `node scripts/render.js naskah.json --cek` (perbaiki sampai "Naskah OK").
3. Render: `node scripts/render.js naskah.json` (tambah `--tanpa-suara` untuk tes cepat). Hasil di `hasil/naskah.mp4`.
4. Pertama kali: `npm install` di folder scripts. Library Chrome/FFmpeg yang kurang dipasang otomatis oleh `pasang.js` tanpa root.
5. Buat file `.txt` terpisah berisi judul, caption, deskripsi, hashtag.

## Aturan naskah
- Jangan ubah `scene.js`, `scene.html`, `render.js`. Hanya tulis JSON.
- Field atas: `merek`, `judulSeri`, `penutup`, `latar` (bawaan), `tokoh[]`, `adegan[]`.
- Tokoh: `id`, `baju`, `rambut` (warna hex), `gaya` (pendek/kuncir/jambul/kerudung), `suara` (id-ID-ArdiNeural pria, id-ID-GadisNeural wanita).
- Adegan: `teks` (maks 12 kata, satu kalimat), `potong[]` (2-3 potongan kamera per adegan supaya dinamis), opsional `latar` (kelas/kamar/luar/malam/kantor), `tokoh[]`, `bicara` (id tokoh) atau `narator:true`, `ekspresi`.
- Potongan: `shot` (dekat/sedang/lebar/samping/kertas), `ekspresi` (biasa/senang/kaget/sedih/marah/gugup/pusing).
- Efek per potongan: `banner:"TEKS"`, `meter:{label,dari,ke}`, `jam:"00:59"`, `tanya:true`, `abu:true`, `merah:true`.
- Shot `kertas` butuh `kertas:{judul,baris[],cap}`.
- Hook kuat di adegan pertama (pakai `banner`). Akhiri cliffhanger, kecuali part terakhir.
- Hanya nilai yang tertulis di atas yang valid; validator menolak selain itu.

## Keterbatasan
Karakter tidak berjalan dan tubuhnya tidak berputar (hanya kartu 2D yang menghadap kamera). Bibir mengikuti ritme ucapan, belum sinkron dengan suku kata asli. Set: kelas, kamar, luar, malam. Edge-TTS tidak resmi, kadang putus (sudah ada percobaan ulang).
