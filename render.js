// Pakai: node render.js cerita.json [--tanpa-suara]   (--cek: hanya periksa naskah)
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { execFileSync, spawn } = require('child_process');

const file = process.argv[2], bisu = process.argv.includes('--tanpa-suara');
const SHOT = ['dekat', 'sedang', 'lebar', 'samping', 'kertas'], LATAR = ['kelas', 'kamar', 'luar', 'malam', 'kantor', 'desa', 'cafe', 'kolam', 'taman'];
const GAYA = ['pendek', 'kuncir', 'jambul', 'kerudung'], HEX = /^#[0-9a-fA-F]{6}$/;
const EKSPRESI = ['biasa', 'senang', 'kaget', 'sedih', 'marah', 'gugup', 'pusing'];

function periksa(d) {
  const salah = [], cek = (ok, m) => ok || salah.push(m);
  cek(Array.isArray(d.tokoh) && d.tokoh.length && d.tokoh.every(t => t.id), '"tokoh" wajib, tiap tokoh punya "id"');
  cek(Array.isArray(d.adegan) && d.adegan.length, '"adegan" wajib');
  if (salah.length) return salah;
  const id = new Set(d.tokoh.map(t => t.id));
  d.tokoh.forEach(t => {
    for (const k of ['baju', 'rambut']) cek(!t[k] || HEX.test(t[k]), `tokoh ${t.id}: ${k} harus hex 6 digit seperti #2a9d8f`);
    cek(!t.gaya || GAYA.includes(t.gaya), `tokoh ${t.id}: gaya harus ${GAYA}`);
  });
  d.adegan.forEach((a, i) => {
    const n = `adegan ${i + 1}`;
    cek(typeof a.teks === 'string' && a.teks.trim(), `${n}: "teks" kosong`);
    cek(!a.latar || LATAR.includes(a.latar), `${n}: latar harus ${LATAR}`);
    cek(Array.isArray(a.potong) && a.potong.length, `${n}: "potong" wajib`);
    for (const c of a.potong || []) {
      cek(SHOT.includes(c.shot), `${n}: shot harus ${SHOT}`);
      for (const e of [a.ekspresi, c.ekspresi]) cek(!e || EKSPRESI.includes(e), `${n}: ekspresi harus ${EKSPRESI}`);
      for (const t of c.tokoh || a.tokoh || []) cek(id.has(t), `${n}: tokoh "${t}" tidak terdaftar`);
    }
  });
  return salah;
}

async function bacakan(teks, voice, dir) {
  const mp3 = path.join(dir, 'v.mp3'); let pesan;
  for (let coba = 1; coba <= 4; coba++) {
    try {
      execFileSync('edge-tts', ['--voice', voice, '--rate=+8%', '--text', teks, '--write-media', mp3], { stdio: 'pipe', timeout: 60000 });
      return mp3;
    } catch (e) { pesan = String(e.stderr || e.message).trim().split('\n').pop(); }
    try {
      const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts'); const t = new MsEdgeTTS();
      await t.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const r = await t.toFile(dir, teks); t.close(); return r.audioFilePath;
    } catch (e) { pesan += ' | ' + (e.message || e); }
    await new Promise(r => setTimeout(r, 2000 * coba));
  }
  throw new Error('Suara gagal: ' + pesan);
}

// ElevenLabs (MESIN_SUARA=elevenlabs): suara per tokoh lewat API, adegan yang gagal memakai Edge-TTS
const MODEL_EL = process.env.ELEVEN_MODEL || 'eleven_v4';
async function elevenlabs(teks, tokoh, keluar) {
  const wanita = /Gadis/.test((tokoh && tokoh.suara) || '');
  const voice = tokoh?.elevenVoice || (wanita ? process.env.ELEVEN_VOICE_WANITA || 'EXAVITQu4vr4xnSDxMaL' : process.env.ELEVEN_VOICE_PRIA || 'pNInz6obpgDQGcFmaJgB');
  let pesan;
  for (let coba = 1; coba <= 3; coba++) {
    try {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
        method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: teks, model_id: MODEL_EL, language_code: 'id', voice_settings: /v[34]/.test(MODEL_EL) ? { stability: 0.5 } : { stability: 0.4, similarity_boost: 0.75, style: 0.35, speed: 1.05 } }),
        signal: AbortSignal.timeout(60000) });
      if (!r.ok) { pesan = `HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`; if ([401, 402, 403, 422].includes(r.status)) break; throw new Error(pesan); }
      fs.writeFileSync(keluar, Buffer.from(await r.arrayBuffer())); return keluar;
    } catch (e) { pesan = e.message + (e.cause ? ' | ' + (e.cause.code || e.cause.message) : ''); await new Promise(r => setTimeout(r, 1500 * coba)); }
  }
  console.log('ElevenLabs gagal: ' + pesan); return null;
}

(async () => {
  if (!file) throw new Error('Pakai: node render.js cerita.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const salah = periksa(data);
  if (salah.length) throw new Error('Naskah salah:\n- ' + salah.join('\n- '));
  if (process.argv.includes('--cek')) return console.log('Naskah OK');

  const alat = await require('./pasang').siapkanSemua();
  const [W, H] = (process.env.UKURAN || '720x1280').split('x').map(Number), FPS = +(process.env.FPS || 24);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kartun-'));
  const ff = a => execFileSync(alat.ffmpeg, ['-y', '-loglevel', 'error', ...a]);
  const durasi = f => +execFileSync(alat.ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);

  // Mesin suara: VoxCPM2 (MESIN_SUARA=voxcpm), adegan yang gagal/telat memakai Edge-TTS
  const vox = {};
  if (!bisu && (process.env.MESIN_SUARA || data.mesinSuara) === 'voxcpm') {
    const gaya = t => t.deskripsiSuara || (/Gadis/.test(t.suara || '')
      ? 'Young Indonesian woman, clear and expressive, lively storytelling voice'
      : 'Young Indonesian man, clear and expressive, lively storytelling voice');
    const kerja = data.adegan.map((a, i) => ({ teks: a.teks.replace(/[()]/g, ''), kontrol: gaya(data.tokoh.find(t => t.id === a.bicara) || data.tokoh[0]), keluar: path.join(tmp, `vox${i}.wav`) }));
    fs.writeFileSync(path.join(tmp, 'vox.json'), JSON.stringify(kerja));
    try {
      execFileSync(process.env.PYTHON || 'python3', [path.join(__dirname, 'voxcpm_tts.py'), path.join(tmp, 'vox.json'), process.env.VOXCPM_MENIT || '25'], { stdio: 'inherit' });
    } catch (e) { console.log('VoxCPM gagal, semua adegan memakai Edge-TTS:', e.message); }
    kerja.forEach((k, i) => { if (fs.existsSync(k.keluar)) vox[i] = k.keluar; });
    console.log(`Suara VoxCPM: ${Object.keys(vox).length}/${kerja.length} adegan`);
  }
  if (!bisu && (process.env.MESIN_SUARA || data.mesinSuara) === 'elevenlabs' && process.env.ELEVENLABS_API_KEY) {
    for (const [i, a] of data.adegan.entries()) {
      const h = await elevenlabs(a.teks.replace(/[()]/g, ''), data.tokoh.find(t => t.id === a.bicara) || data.tokoh[0], path.join(tmp, `el${i}.mp3`));
      if (h) vox[i] = h; else if (!process.env.ELEVEN_LANJUT) { console.log('Sisa adegan memakai Edge-TTS'); break; }
    }
    console.log(`Suara ElevenLabs: ${Object.keys(vox).length}/${data.adegan.length} adegan`);
  }
  const lama = [], daftar = [];
  const jeda = (d, out) => ff(['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(d), out]);
  for (const [i, a] of data.adegan.entries()) {
    const out = path.join(tmp, `a${i}.wav`);
    let d = Math.max(1.5, a.teks.split(/\s+/).length * .38), mp3;
    if (!bisu) {
      if (vox[i]) { mp3 = vox[i]; d = durasi(mp3) + .1; } else {
      const suara = data.tokoh.find(t => t.id === a.bicara)?.suara || data.suara || 'id-ID-ArdiNeural';
      mp3 = await bacakan(a.teks.replace(/&/g, 'dan').replace(/[<>"]/g, ''), suara, fs.mkdtempSync(path.join(tmp, 's-')));
      d = durasi(mp3) + .1;
      }
    }
    d = Math.ceil(d * FPS) / FPS; // genap per frame supaya suara tidak bergeser
    if (mp3) ff(['-i', mp3, '-af', 'apad', '-t', String(d), '-ar', '44100', '-ac', '1', out]); else jeda(d, out);
    lama.push(d); daftar.push(out);
  }
  const DETIK_AKHIR = 2.5, ekor = path.join(tmp, 'akhir.wav'); jeda(DETIK_AKHIR, ekor); daftar.push(ekor);
  fs.writeFileSync(path.join(tmp, 'list.txt'), daftar.map(f => `file '${f}'`).join('\n'));
  const suaraGabung = path.join(tmp, 'suara.wav');
  ff(['-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', suaraGabung]);

  // bunyi "pop" di setiap pergantian potongan
  const waktuPotong = []; let jalan = 0;
  data.adegan.forEach((a, i) => { a.potong.forEach((_, j) => waktuPotong.push(jalan + j * lama[i] / a.potong.length)); jalan += lama[i]; });
  const pop = path.join(tmp, 'pop.wav');
  ff(['-f', 'lavfi', '-i', 'sine=f=620:r=44100:d=0.07', '-af', 'afade=t=out:st=0.01:d=0.06,volume=0.35', pop]);
  const campur = path.join(tmp, 'campur.wav');
  const n = waktuPotong.length;
  ff(['-i', suaraGabung, '-i', pop, '-filter_complex',
    `[1]asplit=${n}${waktuPotong.map((_, i) => `[p${i}]`).join('')};` +
    waktuPotong.map((t, i) => `[p${i}]adelay=${Math.round(t * 1000)}:all=1[q${i}];`).join('') +
    `[0]${waktuPotong.map((_, i) => `[q${i}]`).join('')}amix=inputs=${n + 1}:duration=first:normalize=0`, campur]);

  const akar = [__dirname];
  const server = http.createServer((q, s) => {
    const p = path.join(akar[0], path.normalize(q.url.split('?')[0]));
    if (!p.startsWith(akar[0]) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.statusCode = 404; return s.end(); }
    s.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.glb') ? 'model/gltf-binary' : p.endsWith('.json') ? 'application/json' : 'text/html; charset=utf-8');
    fs.createReadStream(p).pipe(s);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await require('puppeteer').launch({ executablePath: alat.chrome, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage(); await page.setViewport({ width: W, height: H });
    page.on('pageerror', e => console.error('Error halaman:', e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/scene.html`);
    await page.waitForFunction('window.sudahSiap', { timeout: 60000 });
    await page.evaluate(d => window.siapkan(d), data);
    fs.mkdirSync('hasil', { recursive: true });
    const out = path.join('hasil', path.basename(file, '.json') + '.mp4');
    const enc = spawn(alat.ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', campur,
      '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const selesai = new Promise((ok, gagal) => enc.on('close', c => c ? gagal(new Error('ffmpeg gagal')) : ok()));
    const tulis = async () => { const img = await page.screenshot({ type: 'jpeg', quality: 88 }); if (!enc.stdin.write(img)) await new Promise(r => enc.stdin.once('drain', r)); };
    let t = 0;
    for (const [i, a] of data.adegan.entries()) {
      const jml = Math.round(lama[i] * FPS), kata = a.teks.split(/\s+/);
      for (let f = 0; f < jml; f++, t += 1 / FPS) {
        const p = f / jml, ci = Math.floor(p * a.potong.length), w = Math.floor(p * kata.length), awal = w - w % 3;
        await page.evaluate((...x) => window.gambar(...x), a, a.potong[ci], p * a.potong.length - ci, t, kata.slice(awal, awal + 3), w - awal);
        await tulis();
      }
      console.log(`Adegan ${i + 1}/${data.adegan.length}`);
    }
    for (let f = 0; f < DETIK_AKHIR * FPS; f++) { await page.evaluate((...x) => window.kartuAkhir(...x), data.judulSeri || '', data.penutup || 'BERSAMBUNG...', f / (DETIK_AKHIR * FPS)); await tulis(); }
    enc.stdin.end(); await selesai; console.log('Jadi:', out);
  } finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
