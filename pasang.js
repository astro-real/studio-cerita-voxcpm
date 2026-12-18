// Memasang library yang kurang TANPA root (cocok untuk Pterodactyl). Hasilnya di folder lokal/
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const LOKAL = path.join(__dirname, 'lokal'), AKAR = path.join(LOKAL, 'akar');
const ARM = process.arch === 'arm64';

const PAKET = ['libnss3', 'libnspr4', 'libatk1.0-0', 'libatk-bridge2.0-0', 'libcups2', 'libdrm2', 'libxkbcommon0',
  'libxcomposite1', 'libxdamage1', 'libxfixes3', 'libxrandr2', 'libgbm1', 'libasound2', 'libpango-1.0-0',
  'libcairo2', 'libatspi2.0-0', 'libx11-xcb1', 'fontconfig-config', 'fonts-dejavu-core'];

const jalan = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 26, ...o });
const ada = cmd => jalan(cmd, ['-version']).status === 0;

function folderLib(dir, hasil = new Set()) {
  if (!fs.existsSync(dir)) return hasil;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) folderLib(path.join(dir, e.name), hasil);
    else if (/\.so(\.|$)/.test(e.name)) hasil.add(dir);
  }
  return hasil;
}

function env() {
  const lib = [...folderLib(AKAR)];
  if (lib.length) process.env.LD_LIBRARY_PATH = [...lib, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  const font = path.join(AKAR, 'usr/share/fonts');
  if (fs.existsSync(font)) {
    const conf = path.join(LOKAL, 'fonts.conf');
    fs.writeFileSync(conf, `<?xml version="1.0"?><fontconfig><dir>${font}</dir><dir>/usr/share/fonts</dir><cachedir>${LOKAL}/font-cache</cachedir></fontconfig>`);
    process.env.FONTCONFIG_FILE = conf;
  }
}

async function cariChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  if (ARM) return [path.join(AKAR, 'usr/lib/chromium/chromium'), '/usr/lib/chromium/chromium'].find(fs.existsSync);
  try { const p = await require('puppeteer').executablePath(); return fs.existsSync(p) ? p : undefined; } catch { return undefined; }
}

const kurang = bin => (jalan('ldd', [bin]).stdout || '').split('\n').filter(l => l.includes('not found')).map(l => l.trim().split(' ')[0]);

function unduhLibrary(paket) {
  if (jalan('apt-get', ['--version']).status !== 0) throw new Error('apt-get tidak ada. Ganti Docker image server ke image berbasis Debian (mis. yolks nodejs_22).');
  const state = path.join(LOKAL, 'apt/state'), cache = path.join(LOKAL, 'apt/cache');
  for (const d of [path.join(state, 'lists/partial'), path.join(cache, 'archives/partial'), AKAR]) fs.mkdirSync(d, { recursive: true });
  const opsi = ['-o', `Dir::State=${state}`, '-o', 'Dir::State::status=/var/lib/dpkg/status', '-o', `Dir::Cache=${cache}`,
    '-o', 'Debug::NoLocking=1', '-o', 'APT::Sandbox::User=root'];
  console.log('Mengambil daftar paket...');
  const up = jalan('apt-get', [...opsi, 'update'], { stdio: 'inherit' });
  if (up.status !== 0) throw new Error('apt-get update gagal. Cek internet server.');
  // Debian/Ubuntu baru memakai akhiran t64 untuk sebagian paket
  const nama = paket.map(p => /Version:/.test(jalan('apt-cache', [...opsi, 'show', p + 't64']).stdout || '') ? p + 't64' : p);
  console.log('Mengunduh library...');
  const dl = jalan('apt-get', [...opsi, 'install', '-y', '--download-only', '--reinstall', '--no-install-recommends', ...nama], { stdio: 'inherit' });
  if (dl.status !== 0) throw new Error('Gagal mengunduh library.');
  const arsip = path.join(cache, 'archives');
  for (const f of fs.readdirSync(arsip).filter(f => f.endsWith('.deb'))) {
    if (/^(libc6|libc-bin|libgcc|libstdc)/.test(f)) continue; // jangan timpa library inti sistem
    if (jalan('dpkg-deb', ['-x', path.join(arsip, f), AKAR]).status !== 0) throw new Error('Gagal ekstrak ' + f);
  }
  fs.rmSync(path.join(LOKAL, 'apt'), { recursive: true, force: true });
}

function ffmpeg() {
  if (ada('ffmpeg') && ada('ffprobe')) return { ffmpeg: 'ffmpeg', ffprobe: 'ffprobe' };
  const f = require('ffmpeg-static'), p = require('ffprobe-static').path;
  if (!f || !fs.existsSync(f)) throw new Error('FFmpeg belum terunduh. Jalankan: npm rebuild ffmpeg-static');
  return { ffmpeg: f, ffprobe: p };
}

async function siapkanSemua() {
  const [mayor] = process.versions.node.split('.').map(Number);
  if (mayor < 18) throw new Error('Butuh Node.js 18 ke atas.');
  env();
  let chrome = await cariChrome();
  if (!chrome && !ARM) {
    console.log('Mengunduh Chrome...');
    const r = jalan(process.execPath, [path.join(__dirname, 'node_modules/puppeteer/install.mjs')], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('Gagal mengunduh Chrome.');
    chrome = await cariChrome();
  }
  const fontAda = () => fs.existsSync('/usr/share/fonts/truetype') || fs.existsSync(path.join(AKAR, 'usr/share/fonts'));
  if (!chrome || kurang(chrome).length || !fontAda()) {
    unduhLibrary(ARM && !chrome ? [...PAKET, 'chromium'] : PAKET);
    env(); chrome = await cariChrome();
  }
  if (!chrome) throw new Error('Chrome tidak ditemukan.');
  const sisa = kurang(chrome);
  if (sisa.length) throw new Error('Library masih kurang: ' + sisa.join(', '));
  return { chrome, ...ffmpeg() };
}

module.exports = { siapkanSemua };
if (require.main === module) {
  siapkanSemua().then(() => console.log('Semua library siap.'), e => { console.error(e.message); process.exit(1); });
}
