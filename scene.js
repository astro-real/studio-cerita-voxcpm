// Dunia 3D realistis (model GLB dari Forma + cahaya fisik + bayangan) dengan tokoh 2D yang berdiri di dalamnya
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = id => document.getElementById(id);
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(innerWidth, innerHeight); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; document.body.prepend(R.domElement);
const S = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 400);
S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const matahari = new THREE.DirectionalLight('#fff3e0', 3); matahari.castShadow = true; matahari.shadow.mapSize.set(2048, 2048);
Object.assign(matahari.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 }); matahari.shadow.bias = -.0005; matahari.shadow.normalBias = .06;
const hemi = new THREE.HemisphereLight('#bcd8ff', '#6b5a45', .8);
S.add(matahari, matahari.target, hemi);
// ===== Tokoh 2D (digambar di kanvas) berdiri di dunia 3D sebagai kartu bertebal =====
const GELAP = '#14081f', CW = 1024, CH = 1536, SK = 1.28;
const EKS = { // sasaran ekspresi; semua nilai dihaluskan antar frame
  biasa:  { alis: 0, naik: 0, mata: 1, senyum: .15, arc: 0, gel: 0, spiral: 0 },
  senang: { alis: 0, naik: .3, mata: 1, senyum: 1, arc: 1, gel: 0, spiral: 0 },
  kaget:  { alis: 0, naik: 1, mata: 1.35, senyum: 0, arc: 0, gel: 0, spiral: 0 },
  sedih:  { alis: .55, naik: .1, mata: .9, senyum: -.8, arc: 0, gel: 0, spiral: 0 },
  marah:  { alis: -.6, naik: 0, mata: .65, senyum: -.5, arc: 0, gel: 0, spiral: 0 },
  gugup:  { alis: .35, naik: .4, mata: 1.05, senyum: 0, arc: 0, gel: 1, spiral: 0 },
  pusing: { alis: .2, naik: .2, mata: 1, senyum: 0, arc: 0, gel: 1, spiral: 1 },
};
const gelap = (c, k) => { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(h => Math.round(((n >> h) & 255) * k).toString(16).padStart(2, '0')).join(''); };
const acak = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

function gambarTokoh(g, sp, st, t) {
  g.clearRect(0, 0, CW, CH); g.save(); g.scale(SK, SK); g.lineJoin = g.lineCap = 'round';
  const kulit = sp.kulit || '#f5cda0', baju = sp.baju || '#2a9d8f', rambut = sp.rambut || '#22102e';
  const isi = (warna, garis = 10) => { g.fillStyle = warna; g.fill(); if (garis) { g.lineWidth = garis; g.strokeStyle = GELAP; g.stroke(); } };
  const napas = Math.sin(t * 2.2) * 3, goyang = Math.sin(t * 1.3) * 3;
  g.translate(goyang, 0);
  if (sp.gaya === 'kuncir') for (const x of [150, 650]) { g.beginPath(); g.arc(x, 210 + napas, 78, 0, 7); isi(rambut); }
  if (sp.gaya === 'kerudung') { g.beginPath(); g.ellipse(400, 640, 215, 250, 0, 0, 7); isi(rambut); }
  // kaki dan sepatu
  for (const x of [360, 440]) { g.beginPath(); g.roundRect(x - 28, 840, 56, 290, 26); isi('#3d405b'); g.beginPath(); g.ellipse(x + (x < 400 ? -14 : 14), 1135, 52, 28, 0, 0, 7); isi(GELAP, 0); }
  // badan
  g.save(); g.translate(400, 860); g.scale(1, 1 + napas / 400); g.translate(-400, -860);
  g.beginPath(); g.roundRect(268, 548, 264, 330, 100); isi(baju);
  g.save(); g.clip(); g.fillStyle = gelap(baju, .8); g.beginPath(); g.roundRect(268, 548, 264, 330, 100); g.rect(268, 548, 130, 330); g.fill('evenodd'); g.restore();
  g.beginPath(); g.roundRect(268, 548, 264, 330, 100); g.lineWidth = 10; g.strokeStyle = GELAP; g.stroke();
  if (sp.gaya !== 'kerudung') { g.beginPath(); g.moveTo(350, 552); g.lineTo(400, 640); g.lineTo(450, 552); g.closePath(); isi('#ffffff', 8); }
  g.restore();
  // lengan: ayunan kecil saat bicara
  const gest = st.gest;
  for (const sisi of [-1, 1]) {
    const bahu = [400 + sisi * 118, 620], ujung = sisi > 0
      ? [592 + gest * 40, 840 - gest * 250 + Math.sin(t * 7) * gest * 25]
      : [208 - Math.sin(t * 1.7) * 6, 842];
    g.lineWidth = 60; g.strokeStyle = GELAP; g.beginPath(); g.moveTo(...bahu); g.lineTo(...ujung); g.lineWidth = 76; g.stroke();
    g.lineWidth = 58; g.strokeStyle = baju; g.beginPath(); g.moveTo(...bahu); g.lineTo(...ujung); g.stroke();
    g.beginPath(); g.arc(ujung[0], ujung[1] + 6, 36, 0, 7); isi(kulit);
  }
  if (sp.gaya === 'kerudung') { g.beginPath(); g.ellipse(400, 585, 150, 90, 0, 0, 7); isi(rambut); }
  // kepala (miring dari leher)
  g.save(); g.translate(400, 560 + napas); g.rotate(st.miring); g.translate(-400, -560);
  const hx = 400, hy = 330, hr = 232;
  if (sp.gaya === 'kerudung') {
    g.beginPath(); g.arc(hx, hy + 20, 262, 0, 7); isi(rambut);
    g.beginPath(); g.ellipse(hx, hy + 24, 198, 218, 0, 0, 7); isi(kulit);
  } else {
    g.beginPath(); g.arc(hx, hy, hr, 0, 7); isi(kulit);
    g.save(); g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.clip(); g.fillStyle = gelap(kulit, .86); g.beginPath(); g.arc(hx, hy, hr + 4, 0, 7); g.arc(hx - 34, hy - 20, hr, 0, 7); g.fill('evenodd'); g.restore();
    g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.lineWidth = 10; g.strokeStyle = GELAP; g.stroke();
    // poni mangkuk
    g.beginPath(); g.arc(hx, hy, hr + 6, Math.PI * .96, Math.PI * 2.04);
    g.lineTo(630, 312); g.quadraticCurveTo(520, 220, 400, 272); g.quadraticCurveTo(290, 220, 170, 312); g.closePath(); isi(rambut);
    if (sp.gaya === 'jambul') { g.save(); g.translate(430, 110); g.rotate(.5); g.beginPath(); g.ellipse(0, 0, 40, 95, 0, 0, 7); isi(rambut); g.restore(); }
  }
  // wajah
  const wx = sp.gaya === 'kerudung' ? 78 : 88, wy = 352 + st.naik * 0;
  const kedip = Math.min(1, st.kedip);
  for (const sisi of [-1, 1]) {
    const ex = hx + sisi * wx + st.lx * 8, ey = wy + st.ly * 6;
    if (st.spiral > .5) {
      g.strokeStyle = GELAP; g.lineWidth = 9; g.beginPath();
      for (let r = 0; r < 15; r += .25) g.lineTo(ex + Math.cos(r + t * 9) * r * 2.4, ey + Math.sin(r + t * 9) * r * 2.4); g.stroke();
    } else if (st.arc > .5) {
      g.strokeStyle = GELAP; g.lineWidth = 12; g.beginPath(); g.arc(ex, ey + 14, 34, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else {
      g.fillStyle = GELAP; g.beginPath(); g.ellipse(ex, ey, 21 * (1.3 - .3 * st.mata), 30 * st.mata * kedip + 3, 0, 0, 7); g.fill();
      if (kedip > .5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 7, ey - 10 * st.mata, 7, 0, 7); g.fill(); }
    }
    // alis: naik-turun dan miring (positif = ujung dalam naik/sedih, negatif = marah)
    const ay = wy - 78 - st.naik * 30, sudut = st.alis * -sisi * .55;
    g.save(); g.translate(ex, ay); g.rotate(sudut); g.strokeStyle = GELAP; g.lineWidth = 14; g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(0, -14 + st.arc * 4, 40, 0); g.stroke(); g.restore();
  }
  // mulut
  const mx = hx + st.lx * 6, my = 462;
  if (st.buka > .12) {
    g.beginPath(); g.ellipse(mx, my + st.buka * 14, 30 + st.lebar * 26, 10 + st.buka * 46, 0, 0, 7); g.fillStyle = '#7a1630'; g.fill(); g.lineWidth = 9; g.strokeStyle = GELAP; g.stroke();
    g.save(); g.beginPath(); g.ellipse(mx, my + st.buka * 14, 30 + st.lebar * 26, 10 + st.buka * 46, 0, 0, 7); g.clip();
    g.fillStyle = '#ee6b7e'; g.beginPath(); g.ellipse(mx, my + st.buka * 14 + 30 + st.buka * 20, 26, 22, 0, 0, 7); g.fill(); g.restore();
  } else if (st.gel > .5) {
    g.strokeStyle = GELAP; g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(mx - 42 + i * 14, my + (i % 2 ? -9 : 9)); g.stroke();
  } else {
    g.strokeStyle = GELAP; g.lineWidth = 9; g.beginPath(); g.moveTo(mx - 38, my); g.quadraticCurveTo(mx, my + st.senyum * 52, mx + 38, my); g.stroke();
  }
  if (st.arc > .5) { g.fillStyle = 'rgba(255,90,110,.35)'; for (const sisi of [-1, 1]) { g.beginPath(); g.ellipse(hx + sisi * 150, 440, 30, 18, 0, 0, 7); g.fill(); } }
  g.restore(); g.restore();
}

function orang(sp) {
  const grup = new THREE.Group();
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const T = 3.9, geo = new THREE.PlaneGeometry(T * CW / CH, T);
  // tebal kartu: beberapa lapis siluet gelap di belakang memberi efek 3D saat kamera bergerak
  for (let i = 1; i <= 4; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: '#1a0d2a', transparent: true, alphaTest: .4 })); m.position.set(0, T / 2, -.035 * i); grup.add(m); }
  const depan = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .3 })); depan.position.y = T / 2; grup.add(depan);
  const bayang = new THREE.Mesh(new THREE.CircleGeometry(.85, 32), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false }));
  bayang.rotation.x = -Math.PI / 2; bayang.position.y = .02; bayang.scale.y = .45; grup.add(bayang);
  const st = { ...EKS.biasa, miring: 0, kedip: 1, buka: 0, lebar: 0, gest: 0, lx: 0, ly: 0, last: -1, tutup: 0 };
  grup.userData = { st, perbarui(ekspresi, bicara, t) {
    const dt = st.last < 0 || t < st.last ? 1 / 24 : Math.min(.1, t - st.last); st.last = t; const k = 1 - Math.exp(-dt * 12);
    const tgt = EKS[ekspresi] || EKS.biasa;
    for (const n in tgt) st[n] += (tgt[n] - st[n]) * k;
    // kedip acak halus
    const siklus = Math.floor(t / 3.1), buka = (siklus * 3.1 + 1 + acak(siklus) * 1.6);
    const dk = Math.abs(t - buka); st.kedip = dk < .09 ? Math.max(.05, dk / .09) : 1;
    // gerak bibir: bentuk vokal berganti ~11x per detik, lalu dihaluskan
    const v = Math.floor(t * 11), vokal = acak(v + 3), jeda = acak(v * 1.7) < .14;
    const sasaranBuka = bicara ? (jeda ? .05 : .25 + vokal * .7) * (ekspresi === 'kaget' ? 1.25 : 1) : (ekspresi === 'kaget' ? .75 : 0);
    st.buka += (sasaranBuka - st.buka) * (1 - Math.exp(-dt * 26));
    st.lebar += ((vokal > .55 ? .9 : .1) - st.lebar) * k;
    st.gest += ((bicara ? .35 + .3 * Math.sin(t * 2.1) ** 2 : 0) - st.gest) * (1 - Math.exp(-dt * 5));
    st.miring += ((Math.sin(t * 1.5 + 1) * .04 + (bicara ? Math.sin(t * 5) * .018 : 0) + (ekspresi === 'sedih' ? .08 : 0)) - st.miring) * k;
    st.lx += (Math.sin(t * .7) * .6 - st.lx) * k; st.ly += (Math.sin(t * .5) * .4 - st.ly) * k;
    gambarTokoh(c.getContext('2d'), sp, st, t); tex.needsUpdate = true;
  } };
  return grup;
}

// ===== Bahan: tekstur prosedural (tanpa file gambar) =====
const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function tex(w, h, f, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
const bintik = (g, w, h, warna, n, r) => { for (let i = 0; i < n; i++) { g.fillStyle = warna[(rnd() * warna.length) | 0]; g.globalAlpha = .25 + rnd() * .5; g.beginPath(); g.arc(rnd() * w, rnd() * h, r * (.4 + rnd()), 0, 7); g.fill(); } g.globalAlpha = 1; };
const TEX = {
  rumput: rep => tex(512, 512, (g, w, h) => { g.fillStyle = '#5a9440'; g.fillRect(0, 0, w, h); bintik(g, w, h, ['#4a8235', '#6aa84a', '#3f7330', '#7db556', '#8a9a3a'], 7000, 2.2); g.lineWidth = 1; for (let i = 0; i < 2500; i++) { g.strokeStyle = ['#3d7a2c', '#78b34f', '#9ccb64'][i % 3]; g.globalAlpha = .5; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 4 - 2, y - 5 - rnd() * 6); g.stroke(); } }, rep),
  tanah: rep => tex(512, 512, (g, w, h) => { g.fillStyle = '#b79a68'; g.fillRect(0, 0, w, h); bintik(g, w, h, ['#a38457', '#c8ad7c', '#8f7448', '#d3bb8e'], 5000, 2.4); }, rep),
  aspal: rep => tex(512, 512, (g, w, h) => { g.fillStyle = '#3b3d42'; g.fillRect(0, 0, w, h); bintik(g, w, h, ['#2e3035', '#4a4c52', '#55575d'], 9000, 1.4); }, rep),
  beton: rep => tex(512, 512, (g, w, h) => { g.fillStyle = '#a6a49f'; g.fillRect(0, 0, w, h); bintik(g, w, h, ['#97958f', '#b4b2ac', '#8c8a85'], 4000, 2); g.strokeStyle = '#7d7b76'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, rep),
  kayu: (rep, a = '#8a5a34') => tex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = gelapkan(a, .85 + rnd() * .3); g.fillRect(0, i * h / 8, w, h / 8); for (let j = 0; j < 40; j++) { g.strokeStyle = 'rgba(40,20,5,.18)'; g.beginPath(); const y = i * h / 8 + rnd() * h / 8; g.moveTo(0, y); g.lineTo(w, y + rnd() * 3 - 1.5); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, i * h / 8, w, 2); } }, rep),
  bata: rep => tex(512, 512, (g, w, h) => { g.fillStyle = '#d8cfc4'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { g.fillStyle = gelapkan(['#a8472f', '#b5533a', '#9a3f2a', '#bb5c42'][(rnd() * 4) | 0], .9 + rnd() * .15); g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } }, rep),
  ubin: (rep, a = '#e9e4da') => tex(512, 512, (g, w, h) => { g.fillStyle = '#b9b3a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = gelapkan(a, .93 + rnd() * .1); g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } }, rep),
  karpet: rep => tex(256, 256, (g, w, h) => { g.fillStyle = '#4a5f7c'; g.fillRect(0, 0, w, h); bintik(g, w, h, ['#40546f', '#56708f', '#3a4d66'], 5000, 1.2); }, rep),
  jendelaKota: () => tex(256, 512, (g, w, h) => { g.fillStyle = '#7d8794'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 18) { g.fillStyle = rnd() < .35 ? '#ffe9a8' : '#4b5666'; g.fillRect(x, y, 10, 14); } }),
};
function gelapkan(c, k) { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.min(255, Math.round(((n >> s) & 255) * k)).toString(16).padStart(2, '0')).join(''); }
const bahan = (o) => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });

// ===== Model GLB buatan Forma =====
const MUAT = new GLTFLoader(), CACHE = {};
const NAMA = ['pohon', 'kelapa', 'rumah1', 'rumah2', 'rumah3', 'balai', 'warung', 'jembatan', 'bangku', 'lampu', 'pagar', 'meja_kantor', 'kursi', 'papan_tulis', 'tanaman', 'konter', 'meja_cafe', 'kursi_cafe', 'kasur', 'lemari', 'meja_kelas', 'papan_hijau', 'sunbed', 'payung'];
async function muatSemua() { await Promise.all(NAMA.map(async n => { CACHE[n] = (await MUAT.loadAsync(`/dunia/glb/${n}.glb`)).scene; })); }
function taruh(g, n, x, z, ry = 0, s = 1, y = 0) {
  const o = CACHE[n].clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s);
  o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.material.transmission) { m.material.transmission = 0; m.material.transparent = true; } } }); g.add(o); return o;
}
function kotak(g, w, h, d, mat, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; }
function bidang(g, w, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; }

// tanah bergelombang yang rata di sekitar panggung
function tanah(g, tekstur, lebar = 260, dalam = 260, gelombang = 4) {
  const geo = new THREE.PlaneGeometry(lebar, dalam, 130, 130); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), t = THREE.MathUtils.smoothstep(Math.hypot(x, z + 12), 34, 80);
    p.setY(i, t * gelombang * (Math.sin(x * .05) * Math.cos(z * .045) + .3 * Math.sin(x * .17 + z * .11)) - .02);
  }
  geo.computeVertexNormals(); tekstur.repeat.set(lebar / 6, dalam / 6);
  const m = new THREE.Mesh(geo, bahan({ map: tekstur, roughness: 1 })); m.receiveShadow = true; g.add(m); return m;
}
const BUKIT = (g, warna = '#4f8a45', z = -85) => { for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(30 + rnd() * 25, 32, 16), bahan({ color: warna, roughness: 1 })); m.scale.y = .45; m.position.set(-120 + i * 48 + rnd() * 20, -4, z - rnd() * 30); g.add(m); } };
function air(g, w, d, x, y, z, warna = '#3a93b8') { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshPhysicalMaterial({ color: warna, roughness: .06, metalness: .1, transparent: true, opacity: .82, envMapIntensity: 1.6 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); return m; }
function semak(g, n, x0, x1, z0, z1, warna = '#3c7a38') { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.45 + rnd() * .5, 1), bahan({ color: gelapkan(warna, .8 + rnd() * .4), roughness: 1 })); m.position.set(x0 + rnd() * (x1 - x0), .3, z0 + rnd() * (z1 - z0)); m.scale.y = .75; m.castShadow = true; g.add(m); } }
function bunga(g, n, x0, x1, z0, z1) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshStandardMaterial({ color: ['#ff6b6b', '#ffd43b', '#f783ac', '#ffffff', '#b197fc'][i % 5], roughness: .8 })); m.position.set(x0 + rnd() * (x1 - x0), .12, z0 + rnd() * (z1 - z0)); g.add(m); } }

// langit: kubah gradien + matahari/bulan + bintang
function langit(atas, horizon, o = {}) {
  const g = new THREE.Group();
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(250, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(atas) }, b: { value: new THREE.Color(horizon) } },
    vertexShader: 'varying vec3 v;\nvoid main(){\nv = position;\ngl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);\n}',
    fragmentShader: 'varying vec3 v;\nuniform vec3 a;\nuniform vec3 b;\nvoid main(){\nfloat h = clamp(normalize(v).y,0.0,1.0);\ngl_FragColor = vec4(mix(b,a,pow(h,.55)),1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  })); kubah.renderOrder = -2; g.add(kubah);
  if (o.cakram) { const c = new THREE.Mesh(new THREE.SphereGeometry(o.ukuran || 9, 24, 12), new THREE.MeshBasicMaterial({ color: o.cakram, fog: false, toneMapped: false })); c.position.set(...(o.pos || [-60, 70, -200])); g.add(c); }
  if (o.bintang) { const p = new Float32Array(900); for (let i = 0; i < 300; i++) { const a = rnd() * 6.28, e = .1 + rnd() * 1.3; p.set([240 * Math.cos(a) * Math.cos(e), 240 * Math.sin(e), 240 * Math.sin(a) * Math.cos(e)], i * 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false }))); }
  // awan
  for (let i = 0; i < (o.awan ?? 0); i++) { const c = new THREE.Group(); for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(7 + rnd() * 6, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9, fog: false })); b.position.set(j * 9 - 18 + rnd() * 4, rnd() * 3, rnd() * 5); b.scale.y = .5; c.add(b); } c.position.set(-150 + rnd() * 300, 55 + rnd() * 30, -170 - rnd() * 40); g.add(c); }
  return g;
}

// ===== Ruangan (kantor, cafe, kamar, kelas): lantai, dinding belakang berjendela, langit-langit =====
function ruang(g, o) {
  const { w = 18, dalam = 12, z0 = -5.5, t = 3.4, lantai, dinding, jendela = [], lebarJ = 2.6, luar = 'kota' } = o, zt = z0 + dalam / 2;
  kotak(g, w, .12, dalam, lantai, 0, -.06, zt);
  kotak(g, w, .1, dalam, bahan({ color: '#f1efe9', roughness: .95 }), 0, t + .05, zt);
  const sisi = (a, b, y0, y1) => { if (b - a > .01) kotak(g, b - a, y1 - y0, .25, dinding, (a + b) / 2, (y0 + y1) / 2, z0); };
  const xs = [...jendela].sort((p, q) => p - q); let kiri = -w / 2;
  sisi(-w / 2, w / 2, 0, .9); sisi(-w / 2, w / 2, 2.7, t);
  for (const x of xs) { sisi(kiri, x - lebarJ / 2, .9, 2.7); kiri = x + lebarJ / 2; } sisi(kiri, w / 2, .9, 2.7);
  for (const x of xs) {
    const kaca = new THREE.Mesh(new THREE.PlaneGeometry(lebarJ, 1.8), new THREE.MeshPhysicalMaterial({ color: '#cfe6f5', roughness: .03, transparent: true, opacity: .12, envMapIntensity: 1.5 })); kaca.position.set(x, 1.8, z0 + .02); g.add(kaca);
    const rangka = bahan({ color: '#e9e9ea', roughness: .4, metalness: .6 });
    kotak(g, lebarJ + .12, .07, .3, rangka, x, .92, z0); kotak(g, lebarJ + .12, .07, .3, rangka, x, 2.68, z0); kotak(g, .06, 1.8, .3, rangka, x - lebarJ / 2, 1.8, z0); kotak(g, .06, 1.8, .3, rangka, x + lebarJ / 2, 1.8, z0); kotak(g, .04, 1.8, .3, rangka, x, 1.8, z0);
  }
  for (const s of [-1, 1]) kotak(g, .25, t, dalam, dinding, s * w / 2, t / 2, zt);
  // pemandangan di balik jendela
  if (luar === 'kota') {
    bidang(g, 260, 120, bahan({ color: '#5d6670', roughness: 1 }), 0, -.5, z0 - 50);
    for (let i = 0; i < 26; i++) { const h = 6 + rnd() * 26, ww = 3 + rnd() * 4, tx = TEX.jendelaKota(); tx.repeat.set(ww / 6, h / 12); const b = new THREE.Mesh(new THREE.BoxGeometry(ww, h, ww), new THREE.MeshStandardMaterial({ map: tx, roughness: .6, emissiveMap: tx, emissive: '#554422', emissiveIntensity: .25 })); b.position.set(-60 + i * 4.8 + rnd() * 2, h / 2, z0 - 14 - rnd() * 30); g.add(b); }
  } else { bidang(g, 260, 120, bahan({ color: '#5a9440', roughness: 1 }), 0, -.5, z0 - 50); for (let i = 0; i < 14; i++) taruh(g, i % 3 ? 'pohon' : 'kelapa', -40 + i * 6 + rnd() * 3, z0 - 8 - rnd() * 14, rnd() * 6, 1.4 + rnd() * .8); BUKIT(g, '#4f8a45', z0 - 70); }
}
const lampuLangit = (g, xs, zs, warna = '#ffffff', kuat = 12) => { for (const x of xs) for (const z of zs) { kotak(g, 1.7, .05, .5, new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: warna, emissiveIntensity: 3.2 }), x, 3.36, z); } };
function titik(g, warna, kuat, x, y, z, jarak = 18) { const l = new THREE.PointLight(warna, kuat * 5, jarak * 2.3 / 2.3, 1.6); l.position.set(x, y, z); g.add(l); return l; }

const SET = {};
// ----- DESA -----
function desa(g, malam) {
  tanah(g, TEX.rumput([1, 1])); BUKIT(g, malam ? '#1f3d2e' : '#4f8a45');
  bidang(g, 260, 4.6, bahan({ map: TEX.tanah([60, 1]), roughness: 1 }), 0, .01, -3.4); // jalan tanah
  bidang(g, 260, 5.6, bahan({ color: '#3a93b8', roughness: .05 }), 0, -.1, -17); air(g, 260, 6, 0, -.05, -17, malam ? '#1d4a63' : '#3a93b8'); // sungai
  taruh(g, 'jembatan', 3, -17, 0, 1); taruh(g, 'rumah1', -10, -9.5); taruh(g, 'rumah2', -1.5, -10.5); taruh(g, 'rumah3', 7, -9.8, -.08); taruh(g, 'balai', 18, -11.5, -.15); taruh(g, 'warung', -19, -6, .1);
  taruh(g, 'pagar', -13.5, -6.2, 0, 1); taruh(g, 'pagar', -9.5, -6.2, 0, 1);
  for (const [x, z, s] of [[-13, -4.8, 1.1], [12, -6, 1.2], [-4.5, -7, 1.0], [24, -4, 1.1], [-25, -3, 1.2]]) taruh(g, 'kelapa', x, z, rnd() * 6, s);
  for (const [x, z] of [[-6, -13], [11, -14], [-20, -12], [26, -13]]) taruh(g, 'pohon', x, z, rnd() * 6, 1.3 + rnd() * .4);
  // sawah bertingkat
  for (let i = 0; i < 4; i++) { bidang(g, 70, 8, bahan({ map: TEX.rumput([14, 2]), color: '#9ccf5e', roughness: .9 }), -10 + i * 4, .04 + i * .06, -26 - i * 9); const air2 = air(g, 66, 7, -10 + i * 4, .09 + i * .06, -26 - i * 9, '#7fb7c4'); air2.material.opacity = .45; }
  semak(g, 24, -30, 30, -8, 6); bunga(g, 60, -22, 22, -7, 7);
  if (malam) {
    for (const [x, z] of [[-4, -5], [9, -5], [-15, -5]]) { taruh(g, 'lampu', x, z); titik(g, '#ffcf80', 18, x, 3.3, z + .5, 16); }
    for (const x of [-10, -1.5, 7]) titik(g, '#ffb35c', 10, x, 1.7, -7, 10);
  }
}
SET.desa = g => desa(g, false);
SET.malam = g => desa(g, true);
// ----- LUAR (jalan kampung / kota kecil) -----
SET.luar = g => {
  tanah(g, TEX.rumput([1, 1])); BUKIT(g, '#4f8a45');
  bidang(g, 260, 9, bahan({ map: TEX.aspal([40, 2]), roughness: .95 }), 0, .02, -8.5);
  for (let i = 0; i < 40; i++) bidang(g, 2.2, .18, bahan({ color: '#f1ead0', roughness: .9 }), -78 + i * 4, .04, -8.5);
  bidang(g, 260, 8, bahan({ map: TEX.beton([40, 2]), roughness: .95 }), 0, .05, 0.5); kotak(g, 260, .2, .3, bahan({ color: '#8d8b86' }), 0, .1, -4.1);
  taruh(g, 'rumah1', -11, -19, 0); taruh(g, 'rumah2', 0, -20, 0); taruh(g, 'rumah3', 11, -19.5, 0); taruh(g, 'warung', 21, -16, -.1); taruh(g, 'pagar', -18, -14.3, 0);
  for (const x of [-9, 8]) { taruh(g, 'lampu', x, -4.6); } taruh(g, 'bangku', 6, 3.2, Math.PI); taruh(g, 'bangku', -8, 3.2, Math.PI);
  for (const [x, z] of [[-14, -3], [15, -2.8], [-24, -3], [26, -3]]) taruh(g, 'pohon', x, z, rnd() * 6, 1.3); semak(g, 12, -25, 25, -15, -13);
};
// ----- TAMAN -----
SET.taman = g => {
  tanah(g, TEX.rumput([1, 1])); BUKIT(g, '#4a8a42');
  bidang(g, 260, 4.2, bahan({ map: TEX.tanah([60, 1]), roughness: 1 }), 0, .02, 0); bidang(g, 4, 60, bahan({ map: TEX.tanah([1, 14]), roughness: 1 }), 12, .02, -32);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, x = Math.cos(a) * 22, z = -14 + Math.sin(a) * 9 - 6; taruh(g, i % 4 ? 'pohon' : 'kelapa', x, z, rnd() * 6, 1.4 + rnd() * .5); }
  taruh(g, 'bangku', -6, -3.2, 0); taruh(g, 'bangku', 6.5, -3.2, 0); taruh(g, 'lampu', -2.8, -3.6); taruh(g, 'lampu', 3.2, -3.6); taruh(g, 'tanaman', -9, -2.6, 0, 1.4); taruh(g, 'tanaman', 9.4, -2.6, 0, 1.4);
  semak(g, 40, -26, 26, -16, -4); bunga(g, 200, -22, 22, -12, -3.5); bunga(g, 80, -22, 22, 3, 9);
  const kolamIkan = air(g, 7, 5, -13, .03, -9, '#4aa3c4'); kotak(g, 7.6, .3, .3, bahan({ map: TEX.beton([2, 1]) }), -13, .15, -11.6); kotak(g, 7.6, .3, .3, bahan({ map: TEX.beton([2, 1]) }), -13, .15, -6.4);
};
// ----- KOLAM RENANG -----
SET.kolam = g => {
  tanah(g, TEX.rumput([1, 1])); BUKIT(g, '#4f8a45');
  const ubin = () => bahan({ map: TEX.ubin([6, 6], '#ece6d8'), roughness: .55 });
  bidang(g, 40, 13, ubin(), 0, .02, 5.5); bidang(g, 40, 6, ubin(), 0, .02, -16.5); bidang(g, 8, 10, ubin(), -16, .02, -9.5); bidang(g, 8, 10, ubin(), 16, .02, -9.5);
  kotak(g, 24, .08, 10, bahan({ color: '#7fd0e6', roughness: .4 }), 0, -1.4, -9.5); air(g, 24, 10, 0, -.18, -9.5, '#32b4d6');
  for (const [w, d, x, z] of [[24.6, .5, 0, -4.25], [24.6, .5, 0, -14.75]]) kotak(g, w, .22, d, ubin(), x, .02, z);
  for (const x of [-9, 0, 9]) taruh(g, 'sunbed', x, -3, 0, 1.4); taruh(g, 'sunbed', -7.5, 2.5, 1.2, 1.4); taruh(g, 'sunbed', 8, 3, -1.1, 1.4);
  taruh(g, 'payung', -4.5, -2.2, 0, 1.5); taruh(g, 'payung', 5.5, -2.4, 0, 1.5);
  for (const [x, z] of [[-17, -4], [18, -3], [-14, -18], [15, -19], [0, -20]]) taruh(g, 'kelapa', x, z, rnd() * 6, 1.3);
  for (let i = 0; i < 9; i++) taruh(g, 'pagar', -18 + i * 4, -22, 0, 1); semak(g, 30, -30, 30, -26, -23);
};
// ----- KANTOR -----
SET.kantor = g => {
  ruang(g, { w: 18, lantai: bahan({ map: TEX.kayu([5, 4], '#a8794a'), roughness: .5 }), dinding: bahan({ color: '#eceef0', roughness: .92 }), jendela: [-5.5, 0, 5.5], luar: 'kota' });
  kotak(g, 9, .02, 6, bahan({ map: TEX.karpet([4, 3]), roughness: 1 }), 0, .005, -2.4); lampuLangit(g, [-5, 0, 5], [-3, 0.5, 4]);
  for (const x of [-6.2, -2.1, 2.1, 6.2]) { taruh(g, 'meja_kantor', x, -3.1, Math.PI, 1.2); taruh(g, 'kursi', x + .2, -4.1, Math.PI * .9, 1.15); }
  taruh(g, 'papan_tulis', -8.85, -1.5, Math.PI / 2, 1.1, 1.8); taruh(g, 'tanaman', -8, -4.8, 0, 1.5); taruh(g, 'tanaman', 8, -4.8, 0, 1.5); taruh(g, 'tanaman', 8.3, 3.5, 0, 1.4);
  titik(g, '#fff4e0', 12, 0, 3, 0, 22); titik(g, '#e6f0ff', 8, -6, 3, -3, 16); titik(g, '#e6f0ff', 8, 6, 3, -3, 16);
};
// ----- CAFE -----
SET.cafe = g => {
  ruang(g, { w: 18, lantai: bahan({ map: TEX.kayu([5, 4], '#7a4c2a'), roughness: .45 }), dinding: bahan({ map: TEX.bata([4, 1.4]), roughness: .9 }), jendela: [-6.5, 6.5], luar: 'hijau', lebarJ: 3 });
  taruh(g, 'konter', 3.5, -3.6, Math.PI, 1.2, 0); kotak(g, 5, 1.6, .3, bahan({ map: TEX.kayu([2, 1], '#5a3a20') }), 3.5, 2.2, -5.2);
  for (const x of [-1, 1.4, 3.8, 6.2]) { kotak(g, .6, .04, .25, bahan({ color: '#d9b779' }), x, 2.0, -5.05); kotak(g, .6, .04, .25, bahan({ color: '#d9b779' }), x, 2.6, -5.05); }
  for (const [x, z, r] of [[-6, -1.4, 0], [-3.2, -3.4, 1], [6.8, 1.6, 2], [-7.2, 2.4, 3]]) { taruh(g, 'meja_cafe', x, z, 0, 1.3); for (const a of [0, 2.1, 4.2]) taruh(g, 'kursi_cafe', x + Math.sin(a + r) * 1.0, z + Math.cos(a + r) * 1.0, a + r + Math.PI, 1.25); }
  for (const x of [-5, 1, 7]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 10), new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb84d', emissiveIntensity: 2.6 })); l.position.set(x, 2.5, -2); g.add(l); kotak(g, .02, .9, .02, bahan({ color: '#222' }), x, 2.95, -2); titik(g, '#ffb866', 9, x, 2.3, -1.6, 12); }
  taruh(g, 'tanaman', -8.3, -4.5, 0, 1.6); taruh(g, 'tanaman', 8.3, -4.8, 0, 1.5);
  titik(g, '#ffe8c8', 6, 0, 3, 2, 20);
};
// ----- KAMAR -----
SET.kamar = g => {
  ruang(g, { w: 13, dalam: 11, lantai: bahan({ map: TEX.kayu([4, 4], '#b88a5a'), roughness: .55 }), dinding: bahan({ color: '#efd9c8', roughness: .95 }), jendela: [3.2], lebarJ: 2.6, luar: 'hijau' });
  taruh(g, 'kasur', -3.6, -3.6, 0, 1.3); taruh(g, 'lemari', 4.2, -4.9, 0, 1.3); taruh(g, 'meja_kantor', -1.2, -4.5, Math.PI, 1.0); taruh(g, 'kursi', -1.0, -5.3, Math.PI, 1.0); taruh(g, 'tanaman', 5.6, 3, 0, 1.4);
  kotak(g, 5, .02, 3.4, bahan({ color: '#c97b63', roughness: 1 }), 0, .006, .8);
  titik(g, '#ffd9a0', 10, -3, 2.6, -1, 14); titik(g, '#ffffff', 5, 3, 2.5, 3, 16);
};
// ----- KELAS -----
SET.kelas = g => {
  ruang(g, { w: 17, lantai: bahan({ map: TEX.ubin([6, 4], '#d8cdb8'), roughness: .6 }), dinding: bahan({ color: '#f3efe2', roughness: .95 }), jendela: [-6.4, 6.4], luar: 'hijau' });
  taruh(g, 'papan_hijau', 0, -5.2, 0, 1.2, 1.8); kotak(g, 3, .9, .9, bahan({ map: TEX.kayu([1, 1], '#7a5230') }), -6.5, .45, -4.2);
  for (const x of [-7.2, -5.4, 5.4, 7.2]) for (const z of [-3.6, -1.6, .4]) taruh(g, 'meja_kelas', x, z, Math.PI, 1.3);
  titik(g, '#fff6e6', 12, 0, 3, 0, 22); lampuLangit(g, [-5, 0, 5], [-3, 1]);
};

// cahaya per latar: warna matahari, kuat, arah, langit/kabut
const CAHAYA = {
  desa:  { s: ['#fff1d6', 3.2, [-40, 55, 70]], h: ['#bcd8ff', '#6b5a45', .8], kabut: ['#cfe3f5', 90, 330], eks: 1.0, env: .6, langit: ['#4f8fd8', '#d8ecfa', { cakram: '#fff6d0', awan: 7 }] },
  luar:  { s: ['#fff1d6', 3.2, [-40, 55, 70]], h: ['#bcd8ff', '#6b5a45', .8], kabut: ['#cfe3f5', 90, 330], eks: 1.0, env: .6, langit: ['#4f8fd8', '#d8ecfa', { cakram: '#fff6d0', awan: 6 }] },
  taman: { s: ['#ffe9c4', 3.0, [-50, 48, 60]], h: ['#bcd8ff', '#6b5a45', .85], kabut: ['#d8e8f2', 80, 300], eks: 1.0, env: .6, langit: ['#5a96dc', '#e2eff9', { cakram: '#fff6d0', awan: 8 }] },
  kolam: { s: ['#fff4dc', 3.6, [-30, 70, 60]], h: ['#cfe6ff', '#7a6a55', .9], kabut: ['#d6ecf8', 100, 340], eks: 1.05, env: .7, langit: ['#2f86e0', '#cfe9fb', { cakram: '#ffffff', awan: 4 }] },
  malam: { s: ['#7f9ee0', .9, [30, 60, 60]], h: ['#25305f', '#10141f', .55], kabut: ['#10172e', 40, 220], eks: 1.1, env: .12, langit: ['#050a1e', '#1b2650', { cakram: '#f4f1da', ukuran: 6, pos: [70, 90, -200], bintang: true }] },
  kantor: { s: ['#fff0d8', 3.4, [-30, 38, 80]], h: ['#dbe8ff', '#8a7a68', .9], kabut: ['#c9d6e2', 140, 400], eks: 1.0, env: .75, langit: ['#6aa4e0', '#dcecf8', { awan: 4 }] },
  cafe:  { s: ['#ffe6bf', 2.6, [-34, 36, 80]], h: ['#ffe9d2', '#7a5a3d', .7], kabut: ['#d9d2c8', 140, 400], eks: 1.0, env: .5, langit: ['#6aa4e0', '#dcecf8', { awan: 3 }] },
  kamar: { s: ['#ffe9c8', 2.8, [-30, 34, 80]], h: ['#ffeedd', '#8a6a50', .8], kabut: ['#d7e3ea', 140, 400], eks: 1.0, env: .55, langit: ['#7fb1e6', '#e4f0f8', {}] },
  kelas: { s: ['#fff2d8', 3.0, [-30, 36, 80]], h: ['#e8f1ff', '#8a7a62', .85], kabut: ['#d7e3ea', 140, 400], eks: 1.0, env: .6, langit: ['#6aa4e0', '#dcecf8', { awan: 3 }] },
};

function tekstur(judul, baris, cap) {
  const c = document.createElement('canvas'); c.width = 700; c.height = 940; const g = c.getContext('2d');
  g.fillStyle = '#f4f1fa'; g.fillRect(0, 0, 700, 940); g.strokeStyle = '#14081f'; g.lineWidth = 10; g.strokeRect(5, 5, 690, 930);
  g.fillStyle = '#1d2a6d'; g.font = 'bold 48px sans-serif'; g.fillText(judul, 40, 90, 620);
  g.fillStyle = '#222'; g.font = 'bold 36px sans-serif'; baris.forEach((t, i) => g.fillText(t, 40, 190 + i * 90, 620));
  if (cap) { g.fillStyle = g.strokeStyle = '#d90452'; g.font = 'bold 60px sans-serif'; g.textAlign = 'center'; g.fillText(cap, 350, 862, 420); g.strokeRect(140, 795, 420, 95); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const kertas = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.82), new THREE.MeshBasicMaterial({ toneMapped: false }));
kertas.position.set(0, 2.1, 3.2); S.add(kertas);

const DUNIA = new THREE.Group(); DUNIA.scale.setScalar(1.6); S.add(DUNIA);
let data, latar = {}, pemain = {}, langitSet = {}, terakhir = null;
window.siapkan = async d => {
  data = d; $('merek').textContent = d.merek || '';
  await muatSemua();
  d.tokoh.forEach(t => { pemain[t.id] = orang(t); pemain[t.id].visible = false; S.add(pemain[t.id]); });
  for (const n of Object.keys(SET)) {
    latar[n] = new THREE.Group(); SET[n](latar[n]); DUNIA.add(latar[n]); latar[n].visible = false;
    const c = CAHAYA[n]; langitSet[n] = langit(...c.langit); langitSet[n].visible = false; S.add(langitSet[n]);
  }
};

// [posisi awal kamera, posisi akhir, titik lihat]
const SHOT = {
  dekat: [[.3, 2.7, 5.4], [.1, 2.65, 4.7], [0, 2.35, 0]],
  sedang: [[.4, 2.4, 8.2], [.1, 2.3, 7.4], [0, 1.9, 0]],
  lebar: [[-2.6, 4.2, 10.5], [-1.6, 3.9, 9.6], [0, 1.4, -1.8]],
  samping: [[3.6, 2.8, 5], [3, 2.7, 4.6], [0, 1.9, 0]],
  kertas: [[0, 2.15, 9], [0, 2.12, 8.3], [0, 2, 3.2]],
};
function pasangCahaya(set) {
  const c = CAHAYA[set];
  for (const n in latar) { latar[n].visible = n === set; langitSet[n].visible = n === set; }
  matahari.color.set(c.s[0]); matahari.intensity = c.s[1]; matahari.userData.arah = new THREE.Vector3(...c.s[2]).normalize();
  hemi.color.set(c.h[0]); hemi.groundColor.set(c.h[1]); hemi.intensity = c.h[2];
  S.environmentIntensity = c.env; R.toneMappingExposure = c.eks;
  S.fog = new THREE.Fog(c.kabut[0], c.kabut[1], c.kabut[2]); S.background = new THREE.Color(c.kabut[0]);
  R.shadowMap.needsUpdate = true; terakhir = set;
}
window.gambar = (a, c, p, t, kata, aktif) => {
  const set = latar[a.latar || data.latar] ? (a.latar || data.latar) : 'kamar';
  if (set !== terakhir) pasangCahaya(set);
  const hadir = c.tokoh || a.tokoh || [data.tokoh[0].id];
  data.tokoh.forEach(x => pemain[x.id].visible = false);
  const lebar = c.shot === 'lebar' || c.shot === 'sedang';
  const pembicara = hadir.includes(a.bicara) ? a.bicara : hadir[0];
  const fokus = lebar ? null : pembicara;
  const [dari, ke, lihat] = SHOT[c.shot] || SHOT.sedang;
  const h = 1 - (1 - p) ** 3;
  cam.position.fromArray(dari).lerp(new THREE.Vector3(...ke), h); cam.lookAt(...lihat);
  langitSet[set].position.copy(cam.position);
  matahari.target.position.set(0, 0, 0); matahari.position.copy(matahari.userData.arah).multiplyScalar(130);
  hadir.forEach((id, i) => {
    const o = pemain[id]; o.visible = c.shot !== 'kertas' && (lebar || id === fokus);
    const x = lebar ? (i - (hadir.length - 1) / 2) * 2.1 : 0;
    o.position.set(x, 0, lebar ? -i * .2 : 0);
    o.rotation.y = Math.atan2(cam.position.x - x, cam.position.z) * .75 + (lebar && hadir.length > 1 ? (x > 0 ? -.2 : .2) : 0);
    o.userData.perbarui(c.ekspresi || a.ekspresi || 'biasa', id === (a.narator === true ? null : pembicara), t);
  });
  kertas.visible = c.shot === 'kertas';
  if (kertas.visible) {
    const k = c.kertas || a.kertas || { judul: 'CATATAN', baris: [] };
    if (kertas.userData.k !== k) { kertas.material.map?.dispose(); kertas.material.map = tekstur(k.judul, k.baris || [], k.cap); kertas.material.needsUpdate = true; kertas.userData.k = k; }
  }
  cam.zoom = 1 + Math.max(0, 1 - p * 7) * .07; cam.updateProjectionMatrix();
  const e = c.efek || a.efek || {};
  R.domElement.style.filter = e.abu ? 'grayscale(1) brightness(.9)' : e.merah ? 'sepia(.5) hue-rotate(-30deg) saturate(1.8)' : '';
  $('banner').style.display = e.banner ? 'block' : 'none'; $('banner').firstElementChild.textContent = e.banner || '';
  $('meter').style.display = e.meter ? 'block' : 'none';
  if (e.meter) { const v = e.meter.dari + (e.meter.ke - e.meter.dari) * Math.min(1, p * 1.5); $('meter').firstElementChild.textContent = `${e.meter.label} ${Math.round(v)}%`; $('meter').querySelector('u').style.width = v + '%'; }
  $('jam').style.display = e.jam ? 'block' : 'none'; $('jam').firstElementChild.textContent = e.jam || '';
  const q = $('tanya'); q.style.display = e.tanya ? 'block' : 'none';
  if (e.tanya) q.innerHTML = [[12, 30], [78, 22], [20, 55], [70, 48], [48, 18], [84, 62]].slice(0, 1 + Math.floor(p * 6)).map(([x, y]) => `<span style="left:${x}vw;top:${y}vh">?</span>`).join('');
  $('kap').replaceChildren(...kata.map((w, i) => { const el = document.createElement(i === aktif ? 'b' : 'span'); el.textContent = w + ' '; return el; }));
  R.render(S, cam);
};
window.kartuAkhir = (judul, label, p) => {
  $('akhir').style.display = 'flex'; const h = $('akhir').firstElementChild;
  h.textContent = judul; h.style.transform = `scale(${1 + Math.max(0, 1 - p * 5) * .3})`; $('akhir').lastElementChild.textContent = label;
};
window.sudahSiap = true;
