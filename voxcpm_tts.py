"""Membuat suara dengan VoxCPM2 (voice design). Dipanggil oleh render.js.
Masukan: JSON daftar [{"teks","kontrol","keluar"}]. Berhenti kalau melewati batas waktu;
adegan yang belum jadi akan dibuat oleh Edge-TTS (cadangan)."""
import json, sys, time

daftar = json.load(open(sys.argv[1]))
batas = float(sys.argv[2]) * 60
mulai = time.time()

import torch, soundfile as sf
if not hasattr(torch.jit, 'script'):  # torch terbaru: pasang pengganti supaya voxcpm bisa diimpor
    torch.jit.script = lambda f, *a, **k: f
from voxcpm import VoxCPM

torch.set_num_threads(max(1, torch.get_num_threads()))
model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)
print("Model siap dalam %.0f detik" % (time.time() - mulai), flush=True)

for i, a in enumerate(daftar):
    if time.time() - mulai > batas:
        print("Batas waktu habis, sisanya pakai suara cadangan", flush=True)
        break
    t = time.time()
    try:
        wav = model.generate(text="(%s)%s" % (a["kontrol"], a["teks"]), cfg_value=2.0, inference_timesteps=6)
        sf.write(a["keluar"], wav, model.tts_model.sample_rate)
        print("Suara %d/%d selesai (%.0f detik)" % (i + 1, len(daftar), time.time() - t), flush=True)
    except Exception as e:
        print("Suara %d gagal: %s" % (i + 1, e), flush=True)
