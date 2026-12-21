---
name: stickman-3d
description: Membuat video cerita pendek vertikal 9:16 dengan karakter 2D di dunia 3D realistis (model GLB buatan Forma, bayangan, langit; lokasi kantor, desa, cafe, kolam, taman), wajah beranimasi halus, teks kata-demi-kata dari naskah JSON, lengkap dengan suara. Pakai saat pengguna minta video stickman 3d, cerita kartun, atau video seperti Kacaverse.
---

# Stickman 3D

Karakter 2D (digambar di kanvas, berdiri di dunia 3D sebagai kartu bertebal) dengan animasi wajah halus: kedip acak, alis, bibir mengikuti ucapan, gerak tangan, napas. Latar/map-nya 3D realistis (model di `dunia/glb`, dibuat ulang dengan `node dunia/bangun.js`) dengan kamera bergerak, jadi ada efek paralaks.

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
- Tokoh: tetap di semua cerita, didefinisikan di `tokoh.json` (raka, sari, pak-darman, bu-lastri). Jangan buat tokoh baru; pakai id itu saja. Format tokoh: `id`, `baju`, `rambut`, `kulit`, `celana` (hex), `gaya` (pendek/kuncir/jambul/kerudung), `suara`.
- Cerita bersambung: tiap cerita (maks 10 part) punya genre/konflik berbeda tetapi melanjutkan dunia dan akibat cerita sebelumnya; ringkasan disimpan di `cerita/saga.json`.
- Adegan: `teks` (maks 12 kata, satu kalimat), `potong[]` (2-3 potongan kamera per adegan supaya dinamis), opsional `latar` (kelas/kamar/luar/malam/kantor/desa/cafe/kolam/taman), `tokoh[]`, `bicara` (id tokoh) atau `narator:true`, `ekspresi`.
- Potongan: `shot` (dekat/sedang/lebar/samping/kertas), `ekspresi` (biasa/senang/kaget/sedih/marah/gugup/pusing).
- Efek per potongan: `banner:"TEKS"`, `meter:{label,dari,ke}`, `jam:"00:59"`, `tanya:true`, `abu:true`, `merah:true`.
- Shot `kertas` butuh `kertas:{judul,baris[],cap}`.
- Hook kuat di adegan pertama (pakai `banner`). Akhiri cliffhanger, kecuali part terakhir.
- Hanya nilai yang tertulis di atas yang valid; validator menolak selain itu.

## Keterbatasan
Karakter tidak berjalan (berdiri dengan napas, goyang, gerak tangan dan kepala). Bibir mengikuti ritme ucapan, belum sinkron dengan suku kata asli. Set: kelas, kamar, luar, malam, kantor, desa, cafe, kolam, taman. Edge-TTS tidak resmi, kadang putus (sudah ada percobaan ulang).
