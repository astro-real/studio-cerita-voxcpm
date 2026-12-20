// Gaya kartun: warna rata 3 tingkat (toon) + garis tepi tebal (cangkang terbalik)
import * as THREE from 'three';
const $ = id => document.getElementById(id);
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(innerWidth, innerHeight); document.body.prepend(R.domElement);
const S = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 100);
const grad = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat); grad.needsUpdate = true;
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const tepi = new THREE.MeshBasicMaterial({ color: '#14081f', side: THREE.BackSide });
S.add(new THREE.HemisphereLight('#ffffff', '#b9a99a', 1.6));
const matahari = new THREE.DirectionalLight('#fff3e0', 1.4); matahari.position.set(3, 6, 8); S.add(matahari);

function bentuk(geo, warna, x, y, z, p, garis = .035) {
  const m = new THREE.Mesh(geo, toon(warna)); m.position.set(x, y, z); p.add(m);
  if (garis) {
    geo.computeBoundingBox(); const u = geo.boundingBox.getSize(new THREE.Vector3());
    const o = new THREE.Mesh(geo, tepi); o.scale.set(1 + 2 * garis / (u.x || 1), 1 + 2 * garis / (u.y || 1), 1 + 2 * garis / (u.z || 1)); m.add(o);
  }
  return m;
}
const kotak = (w, h, d, c, x, y, z, p, g) => bentuk(new THREE.BoxGeometry(w, h, d), c, x, y, z, p, g);
const bola = (r, c, x, y, z, p, g) => bentuk(new THREE.SphereGeometry(r, 32, 24), c, x, y, z, p, g);
const kapsul = (r, l, c, x, y, z, p, g) => bentuk(new THREE.CapsuleGeometry(r, l, 8, 20), c, x, y, z, p, g);

// ===== Tokoh avatar blok 3D (mirip avatar Roblox): kepala kotak dengan wajah beranimasi, badan, tangan, kaki =====
const GELAP = '#14081f', FW = 256;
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

// wajah digambar di kanvas 256x256 lalu ditempel ke sisi depan kepala kotak
function gambarWajah(g, sp, st, t) {
  const kulit = sp.kulit || '#f5cda0';
  g.fillStyle = kulit; g.fillRect(0, 0, FW, FW);
  g.lineJoin = g.lineCap = 'round';
  const kedip = Math.min(1, st.kedip), wx = 54, wy = 118;
  for (const sisi of [-1, 1]) {
    const ex = 128 + sisi * wx + st.lx * 5, ey = wy + st.ly * 4;
    if (st.spiral > .5) {
      g.strokeStyle = GELAP; g.lineWidth = 6; g.beginPath();
      for (let r = 0; r < 10; r += .25) g.lineTo(ex + Math.cos(r + t * 9) * r * 1.7, ey + Math.sin(r + t * 9) * r * 1.7); g.stroke();
    } else if (st.arc > .5) {
      g.strokeStyle = GELAP; g.lineWidth = 9; g.beginPath(); g.arc(ex, ey + 10, 24, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else {
      g.fillStyle = GELAP; g.beginPath(); g.ellipse(ex, ey, 14 * (1.3 - .3 * st.mata), 21 * st.mata * kedip + 2, 0, 0, 7); g.fill();
      if (kedip > .5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 5, ey - 7 * st.mata, 5, 0, 7); g.fill(); }
    }
    const ay = wy - 52 - st.naik * 20, sudut = st.alis * -sisi * .55;
    g.save(); g.translate(ex, ay); g.rotate(sudut); g.strokeStyle = sp.rambut || '#22102e'; g.lineWidth = 10; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -9 + st.arc * 3, 26, 0); g.stroke(); g.restore();
  }
  const mx = 128 + st.lx * 4, my = 186;
  if (st.buka > .12) {
    const rx = 20 + st.lebar * 18, ry = 7 + st.buka * 32;
    g.beginPath(); g.ellipse(mx, my + st.buka * 9, rx, ry, 0, 0, 7); g.fillStyle = '#7a1630'; g.fill(); g.lineWidth = 6; g.strokeStyle = GELAP; g.stroke();
    g.save(); g.beginPath(); g.ellipse(mx, my + st.buka * 9, rx, ry, 0, 0, 7); g.clip();
    g.fillStyle = '#ee6b7e'; g.beginPath(); g.ellipse(mx, my + st.buka * 9 + 20 + st.buka * 12, 17, 14, 0, 0, 7); g.fill(); g.restore();
  } else if (st.gel > .5) {
    g.strokeStyle = GELAP; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(mx - 29 + i * 9.7, my + (i % 2 ? -6 : 6)); g.stroke();
  } else {
    g.strokeStyle = GELAP; g.lineWidth = 6; g.beginPath(); g.moveTo(mx - 27, my); g.quadraticCurveTo(mx, my + st.senyum * 36, mx + 27, my); g.stroke();
  }
  if (st.arc > .5) { g.fillStyle = 'rgba(255,90,110,.38)'; for (const sisi of [-1, 1]) { g.beginPath(); g.ellipse(128 + sisi * 92, 160, 20, 12, 0, 0, 7); g.fill(); } }
}

// satuan: kepala 1.3, badan 1.4 tinggi, kaki 1.3 => tinggi total 4.0
function orang(sp) {
  const grup = new THREE.Group(), pose = new THREE.Group(); grup.add(pose);
  const kulit = sp.kulit || '#f5cda0', baju = sp.baju || '#2a9d8f', rambut = sp.rambut || '#22102e', celana = sp.celana || '#3d405b';
  const kanvas = document.createElement('canvas'); kanvas.width = kanvas.height = FW;
  const tex = new THREE.CanvasTexture(kanvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  // badan
  const badan = new THREE.Group(); badan.position.y = 1.3; pose.add(badan);
  kotak(1.3, 1.4, .7, baju, 0, .7, 0, badan);
  kotak(1.34, .34, .74, gelap(baju, .78), 0, .17, 0, badan, 0); // pinggang
  if (sp.gaya !== 'kerudung') kotak(.5, .16, .05, '#ffffff', 0, 1.3, .36, badan, 0); // kerah
  // kepala: sisi polos, sisi depan berisi wajah
  const kepala = new THREE.Group(); kepala.position.y = 1.4 + .15; badan.add(kepala); // pusat putar di leher
  const kg = new THREE.BoxGeometry(1.3, 1.3, 1.3);
  const polos = toon(kulit), muka = new THREE.MeshToonMaterial({ map: tex, gradientMap: grad });
  const kk = new THREE.Mesh(kg, [polos, polos, polos, polos, muka, polos]); kk.position.y = .65; kepala.add(kk);
  const ol = new THREE.Mesh(kg, tepi); ol.scale.setScalar(1.05); kk.add(ol);
  const topi = (w, h, d, x, y, z) => kotak(w, h, d, rambut, x, y, z, kepala);
  if (sp.gaya === 'kerudung') {
    topi(1.62, .34, 1.62, 0, 1.38, 0); topi(.3, 1.3, 1.5, -.8, .72, -.05); topi(.3, 1.3, 1.5, .8, .72, -.05); topi(1.6, 1.5, .3, 0, .6, -.78); topi(1.7, .6, .9, 0, -.05, -.2);
  } else {
    topi(1.4, .3, 1.4, 0, 1.4, -.02); topi(1.4, .9, .26, 0, 1.02, -.7); topi(1.4, .22, .3, 0, 1.24, .62);
    if (sp.gaya === 'jambul') topi(.55, .5, .55, .1, 1.7, .2);
    if (sp.gaya === 'kuncir') for (const s of [-1, 1]) { topi(.32, .32, .32, s * .8, 1.02, -.3); topi(.28, .6, .28, s * .8, .62, -.3); }
    if (sp.gaya === 'pendek') topi(1.4, .55, .2, 0, 1.15, .66);
  }
  // lengan dengan sendi di bahu
  const lengan = {};
  for (const s of [-1, 1]) {
    const bahu = new THREE.Group(); bahu.position.set(s * .86, 1.35, 0); badan.add(bahu);
    kotak(.42, 1.3, .55, baju, 0, -.5, 0, bahu); kotak(.42, .42, .55, kulit, 0, -1.0, 0, bahu); lengan[s] = bahu;
  }
  // kaki dengan sendi di pinggul
  const kaki = {};
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * .33, 1.3, 0); pose.add(p);
    kotak(.62, 1.3, .62, celana, 0, -.65, 0, p); kotak(.62, .3, .7, '#1b1b25', 0, -1.15, .04, p, 0); kaki[s] = p;
  }
  const bayang = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false }));
  bayang.rotation.x = -Math.PI / 2; bayang.position.y = .02; bayang.scale.y = .6; grup.add(bayang);

  const st = { ...EKS.biasa, miring: 0, kedip: 1, buka: 0, lebar: 0, gest: 0, lx: 0, ly: 0, last: -1 };
  grup.userData = { st, perbarui(ekspresi, bicara, t) {
    const dt = st.last < 0 || t < st.last ? 1 / 24 : Math.min(.1, t - st.last); st.last = t; const k = 1 - Math.exp(-dt * 12);
    const tgt = EKS[ekspresi] || EKS.biasa;
    for (const n in tgt) st[n] += (tgt[n] - st[n]) * k;
    const siklus = Math.floor(t / 3.1), buka = (siklus * 3.1 + 1 + acak(siklus) * 1.6);
    const dk = Math.abs(t - buka); st.kedip = dk < .09 ? Math.max(.05, dk / .09) : 1;
    const v = Math.floor(t * 11), vokal = acak(v + 3), jeda = acak(v * 1.7) < .14;
    const sasaranBuka = bicara ? (jeda ? .05 : .25 + vokal * .7) * (ekspresi === 'kaget' ? 1.25 : 1) : (ekspresi === 'kaget' ? .75 : 0);
    st.buka += (sasaranBuka - st.buka) * (1 - Math.exp(-dt * 26));
    st.lebar += ((vokal > .55 ? .9 : .1) - st.lebar) * k;
    st.gest += ((bicara ? .35 + .3 * Math.sin(t * 2.1) ** 2 : 0) - st.gest) * (1 - Math.exp(-dt * 5));
    st.miring += ((Math.sin(t * 1.5 + 1) * .05 + (bicara ? Math.sin(t * 5) * .02 : 0) + (ekspresi === 'sedih' ? .12 : 0)) - st.miring) * k;
    st.lx += (Math.sin(t * .7) * .6 - st.lx) * k; st.ly += (Math.sin(t * .5) * .4 - st.ly) * k;
    // gerak tubuh: napas, goyang, tangan terangkat saat bicara, kepala mengangguk
    badan.scale.y = 1 + Math.sin(t * 2.2) * .012; pose.position.y = Math.abs(Math.sin(t * 1.3)) * .015;
    badan.rotation.y = Math.sin(t * .9) * .05 + (bicara ? Math.sin(t * 2.4) * .06 : 0);
    kepala.rotation.z = st.miring; kepala.rotation.y = st.lx * .12; kepala.rotation.x = (bicara ? Math.sin(t * 4.2) * .04 : 0) + (ekspresi === 'sedih' ? .18 : 0) + st.ly * .05 - st.naik * .05;
    lengan[1].rotation.x = -st.gest * 2.0 + Math.sin(t * 7) * st.gest * .22; lengan[1].rotation.z = -st.gest * .35;
    lengan[-1].rotation.x = Math.sin(t * 1.7) * .05 + (ekspresi === 'kaget' ? -.9 : 0); lengan[-1].rotation.z = .05 + (ekspresi === 'gugup' ? .15 : 0);
    kaki[1].rotation.x = Math.sin(t * 1.1) * .02; kaki[-1].rotation.x = -Math.sin(t * 1.1) * .02;
    gambarWajah(kanvas.getContext('2d'), sp, st, t); tex.needsUpdate = true;
  } };
  return grup;
}

function meja(x, z, p) {
  kotak(1.5, .1, .8, '#c98a55', x, 1.0, z, p);
  for (const dx of [-.65, .65]) for (const dz of [-.3, .3]) kotak(.08, 1, .08, '#34406b', x + dx, .5, z + dz, p, .02);
}
const SET = {
  kelas(p) {
    p.userData.langit = '#efe6d8';
    kotak(30, .1, 30, '#e8ddd0', 0, -.05, 0, p, 0); kotak(30, 1.6, .2, '#9ec9b5', 0, .8, -7, p); kotak(5, 2, .1, '#1f6f68', 0, 3, -6.85, p, .08);
    for (const x of [-2.6, 0, 2.6]) for (const z of [-4.6, -2.4]) meja(x, z, p);
    meja(0, 1.1, p);
  },
  kamar(p) {
    p.userData.langit = '#f4d6c6';
    kotak(30, .1, 30, '#b98563', 0, -.05, 0, p, 0); kotak(2.4, .6, 1.4, '#5b7db1', -2.4, .35, -2.8, p); kotak(.8, .2, 1, '#ffffff', -3.1, .75, -2.8, p);
    kotak(1.8, 1.8, .1, '#9bd1ff', 1.4, 3, -4, p, .1); meja(2.3, -2.4, p);
  },
  luar(p) {
    p.userData.langit = '#8fd3ff';
    kotak(40, .1, 40, '#86c566', 0, -.05, 0, p, 0); kotak(2.2, .12, 30, '#d9c4a0', 0, 0, -4, p, 0);
    for (const x of [-4, -2.6, 3, 4.5]) { kotak(.25, 1.4, .25, '#8a5a3b', x, .7, -5 - Math.abs(x) * .4, p); bola(.95, '#3f9b52', x, 2, -5 - Math.abs(x) * .4, p, .06); }
  },
  // Kantor bergaya blok/plastik ala game blok: lantai berpaku (studs), warna primer cerah, semua dari kotak
  kantor(p) {
    p.userData.langit = '#8fd3ff';
    kotak(40, .2, 40, '#a3a2a5', 0, -.1, 0, p, 0); // baseplate
    const pak = new THREE.InstancedMesh(new THREE.CylinderGeometry(.16, .16, .07, 14), toon('#b4b3b6'), 24 * 24), m4 = new THREE.Matrix4();
    for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { m4.setPosition(-9.2 + i * .8, .035, -8.4 + j * .8 + 1.6); pak.setMatrixAt(i * 24 + j, m4); }
    p.add(pak);
    kotak(16, .12, 11, '#2f6fb3', 0, .06, -2.6, p, 0); // karpet kantor
    kotak(16, 3.4, .3, '#f0f0f0', 0, 1.7, -7.9, p); // dinding belakang
    for (const x of [-7.9, 7.9]) kotak(.3, 3.4, 11, '#e8e8e8', x, 1.7, -2.4, p);
    for (const x of [-4.5, 0, 4.5]) { kotak(2.6, 1.7, .1, '#9bd9ff', x, 2.0, -7.7, p, .05); kotak(.12, 1.7, .12, '#f0f0f0', x, 2.0, -7.68, p, 0); }
    kotak(4.2, 1.7, .1, '#ffffff', -4.2, 1.9, -7.7, p, .06); // papan tulis
    kotak(.9, .7, .05, '#ff3b3b', -5.2, 2.0, -7.62, p, 0); kotak(.9, .7, .05, '#ffd426', -4.2, 2.0, -7.62, p, 0); kotak(.9, .7, .05, '#2ecc71', -3.2, 2.0, -7.62, p, 0);
    const warna = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db'];
    [[-3.6, -5.6], [0, -5.6], [3.6, -5.6], [-3.6, -3.2], [3.6, -3.2]].forEach(([x, z], i) => {
      kotak(2.2, .14, 1.1, '#ffffff', x, 1.0, z, p); // meja
      for (const dx of [-1, 1]) kotak(.14, 1, .9, warna[i % 4], x + dx, .5, z, p, .02);
      kotak(.8, .5, .06, '#222', x, 1.42, z - .25, p, .02); kotak(.12, .26, .12, '#555', x, 1.2, z - .25, p, 0); kotak(.5, .04, .22, '#ddd', x, 1.09, z + .15, p, 0);
      kotak(.7, .1, .7, warna[(i + 1) % 4], x, .62, z + 1.0, p); kotak(.7, .7, .1, warna[(i + 1) % 4], x, 1.0, z + 1.32, p); kotak(.1, .6, .1, '#444', x, .3, z + 1.0, p, .02);
    });
    kotak(2.6, .12, .8, '#8a5a3b', 6.9, .9, -2.0, p); kotak(1.2, 1.2, .08, '#ffd426', 7.8, 2.2, -4.0, p, .05); // meja bos + papan
    for (const [x, z] of [[-7, -7], [7, -7], [-7, .5]]) { kotak(.7, .6, .7, '#a0522d', x, .3, z, p); bola(.6, '#3f9b52', x, 1.1, z, p, .05); }
    for (const x of [-4, 0, 4]) for (const z of [-5.4, -2.2]) kotak(1.8, .08, .5, '#fffbd0', x, 3.3, z, p, 0);
    kotak(5.6, .9, .1, '#0b0b1a', 0, 3.0, -7.55, p, .03); kotak(5.2, .5, .05, '#00e5ff', 0, 3.0, -7.48, p, 0); // papan neon
  },
  desa(p) {
    p.userData.langit = '#8fd3ff';
    kotak(60, .1, 60, '#7cc060', 0, -.05, 0, p, 0);
    kotak(60, .12, 2.6, '#c9a46e', 0, 0, -3.2, p, 0); // jalan tanah
    for (let i = 0; i < 12; i++) kotak(.5, .04, .1, '#e8d2a6', -10 + i * 1.8, .08, -3.2, p, 0);
    const rumah = (x, z, dinding, atap) => { // rumah blok: dinding, atap limas, pintu, jendela
      kotak(3, 1.9, 2.4, dinding, x, .95, z, p); kotak(.7, 1.3, .06, '#6b4226', x, .65, z + 1.22, p, 0);
      kotak(.7, .6, .06, '#9bd9ff', x + 1, 1.2, z + 1.22, p, 0); kotak(.7, .6, .06, '#9bd9ff', x - 1, 1.2, z + 1.22, p, 0);
      kotak(3.5, .3, 2.9, atap, x, 2.05, z, p); kotak(2.6, .3, 2.1, atap, x, 2.35, z, p); kotak(1.6, .3, 1.3, atap, x, 2.65, z, p);
    };
    rumah(-6, -7.5, '#f2e2c4', '#b5472f'); rumah(-1.5, -8.5, '#e0c9a0', '#8a3b2a'); rumah(3.5, -7.8, '#d7e8d0', '#b5472f');
    // balai desa
    kotak(4, 2.2, 2.8, '#f6f0e0', 8.6, 1.1, -9, p); kotak(4.4, .35, 3.2, '#c0392b', 8.6, 2.4, -9, p); kotak(3.2, .35, 2.4, '#c0392b', 8.6, 2.75, -9, p);
    kotak(.18, 1.6, .18, '#8a5a3b', 7.2, .8, -7.4, p); kotak(.18, 1.6, .18, '#8a5a3b', 10, .8, -7.4, p);
    // warung kecil
    kotak(2.2, 1.5, 1.6, '#8a5a3b', -10, .75, -4.6, p); kotak(2.6, .15, 2.1, '#2e86c1', -10, 1.6, -4.4, p); kotak(1.8, .6, .1, '#ffe08a', -10, 1.0, -3.8, p);
    // sawah bertingkat
    for (let i = 0; i < 3; i++) { kotak(8, .1, 2.2, i % 2 ? '#9acd5b' : '#b7e07a', -4 + i * .6, .02 + i * .04, -12 - i * 2.4, p, 0); kotak(8.2, .22, .16, '#6b4a2b', -4 + i * .6, .1, -11 - i * 2.4, p, 0); }
    // sungai + jembatan
    kotak(40, .06, 2.4, '#4aa8e0', 0, .01, 4.5, p, 0); kotak(2.6, .22, 3.4, '#8a5a3b', 4, .22, 4.5, p); for (const dz of [-1.6, 1.6]) kotak(2.6, .5, .12, '#6b4226', 4, .65, 4.5 + dz, p, .02);
    // pohon kelapa
    for (const [x, z] of [[-9, -2], [-3.2, -5.6], [6, -5.6], [11, -3], [-11, 3]]) {
      for (let i = 0; i < 6; i++) kotak(.28 - i * .01, .9, .28 - i * .01, '#8a6a43', x + Math.sin(i * .6) * .12, .45 + i * .9, z, p, .02);
      for (let a = 0; a < 6; a++) { const d = kotak(1.9, .1, .42, '#2f9e44', x + Math.cos(a * 1.05) * .9, 5.8, z + Math.sin(a * 1.05) * .9, p, .02); d.rotation.y = -a * 1.05; d.rotation.z = Math.cos(a) * .1; }
      bola(.22, '#8a5a1a', x, 5.55, z, p, .02);
    }
    for (let i = 0; i < 4; i++) { kotak(6 + i * 2, 3 + i, 4, ['#6fbf73', '#5fae66', '#4f9d5b', '#7fcf82'][i], -14 + i * 9, 1.5 + i * .5, -26, p, 0); }
  },
  cafe(p) {
    p.userData.langit = '#ffe9c7';
    kotak(40, .1, 30, '#c4a07a', 0, -.05, -4, p, 0); kotak(30, 4.6, .3, '#f3e6d3', 0, 2.3, -8, p);
    for (const x of [-6, -1, 4]) { kotak(2.6, 1.8, .1, '#9bd9ff', x, 2.7, -7.8, p, .05); kotak(.12, 1.8, .12, '#6b4226', x, 2.7, -7.76, p, 0); }
    kotak(8, 1.1, 1.1, '#6b4226', -1, .55, -6.8, p); kotak(8.3, .14, 1.3, '#f1d9b5', -1, 1.15, -6.8, p); // konter
    kotak(.9, .6, .7, '#555', -4, 1.5, -6.9, p); kotak(.4, .4, .4, '#e8e8e8', -2.5, 1.4, -6.9, p); kotak(.4, .4, .4, '#e8e8e8', -1.8, 1.4, -6.9, p);
    kotak(7, .9, .1, '#2b2b2b', -1, 4.1, -7.7, p, .04); kotak(6.4, .6, .04, '#ffd426', -1, 4.1, -7.64, p, 0);
    for (const [x, z] of [[-4.5, -2.4], [3.5, -2.8], [6.5, -1], [-7, -1.5]]) {
      kotak(1.4, .1, 1.4, '#e8c999', x, 1, z, p); kotak(.12, 1, .12, '#6b4226', x, .5, z, p, .02);
      for (const dx of [-1, 1]) { kotak(.6, .1, .6, '#c0392b', x + dx * 1.1, .6, z, p); kotak(.6, .6, .1, '#c0392b', x + dx * 1.4, .9, z, p); }
      kotak(.3, .25, .3, '#fff', x, 1.18, z, p, .02);
    }
    for (let i = 0; i < 4; i++) kotak(.12, 1.2, .12, '#333', -8 + i * 5.3, 3.3, -3.6, p, 0), bola(.35, '#ffd966', -8 + i * 5.3, 2.5, -3.6, p, .03);
    for (const x of [-9, 9]) { kotak(.8, .6, .8, '#a0522d', x, .3, -5, p); bola(.7, '#3f9b52', x, 1.2, -5, p, .05); }
  },
  kolam(p) {
    p.userData.langit = '#8fd3ff';
    kotak(50, .1, 40, '#e9dcc3', 0, -.05, 0, p, 0); kotak(16, .1, 9, '#2fb6e6', 0, .02, -4.8, p, 0);
    for (const [w, d, x, z] of [[17, .6, 0, -9.4], [17, .6, 0, -.2], [.6, 9.4, -8.3, -4.8], [.6, 9.4, 8.3, -4.8]]) kotak(w, .25, d, '#ffffff', x, .1, z, p);
    for (let i = 0; i < 5; i++) kotak(16, .03, .1, i % 2 ? '#ff6b6b' : '#ffffff', 0, .09, -8.2 + i * 1.7, p, 0);
    for (const x of [-7, 7]) { kotak(.1, .9, .1, '#bbb', x, .5, -.9, p, 0); kotak(.1, .1, .6, '#bbb', x, .95, -.7, p, 0); }
    kotak(2, .15, 1.5, '#e74c3c', 5, 2.2, -10.8, p); kotak(.15, 2.1, .15, '#888', 3.8, 1.05, -10.8, p); kotak(.15, 2.1, .15, '#888', 6.2, 1.05, -10.8, p);
    for (const [x, c] of [[-5, '#ffd426'], [-2, '#ff6b6b'], [6.2, '#4dabf7']]) { kotak(.08, 1.9, .08, '#8a5a3b', x, 1, 2.2, p, 0); bola(1.2, c, x, 2.2, 2.2, p, .04).scale.y = .35; kotak(1.8, .1, .7, '#fff', x + 1.6, .35, 2.4, p); }
    for (const [x, z] of [[-10, -3], [11, -8]]) { kotak(.3, 3, .3, '#8a6a43', x, 1.5, z, p); for (let a = 0; a < 5; a++) { const d = kotak(1.8, .1, .4, '#2f9e44', x + Math.cos(a * 1.25) * .9, 3.1, z + Math.sin(a * 1.25) * .9, p, .02); d.rotation.y = -a * 1.25; } }
  },
  taman(p) {
    p.userData.langit = '#a8dcff';
    kotak(60, .1, 40, '#7fc65f', 0, -.05, -2, p, 0); kotak(2.2, .08, 40, '#d9c4a0', 0, .01, -6, p, 0);
    for (const [x, z] of [[-7, -5], [-4, -9], [6, -6], [9, -10], [-10, -11], [3, -12]]) { kotak(.5, 2, .5, '#8a5a3b', x, 1, z, p); bola(1.4, '#3f9b52', x, 3.1, z, p, .06); bola(1, '#58b368', x + .4, 4, z + .2, p, .05); }
    for (let i = 0; i < 14; i++) { const x = -9 + i * 1.4 + acak(i) * .4, z = -3.5 - acak(i + 9) * 2; kotak(.16, .35, .16, '#2f9e44', x, .2, z, p, 0); bola(.16, ['#ff6b6b', '#ffd426', '#ff9ff3', '#fff'][i % 4], x, .45, z, p, 0); }
    kotak(2.4, .12, .8, '#8a5a3b', -3.2, .55, -2.6, p); kotak(2.4, .7, .1, '#8a5a3b', -3.2, .95, -2.95, p); for (const dx of [-1, 1]) kotak(.12, .5, .6, '#444', -3.2 + dx, .25, -2.6, p, 0);
    kotak(.12, 3.6, .12, '#333', 5, 1.8, -3, p); bola(.35, '#fff6b8', 5, 3.7, -3, p, .03);
    kotak(8, 1.2, .5, '#2f9e44', 0, .6, -14, p); // pagar tanaman
    kotak(7, 5, 3, '#9fd8a8', -18, 2.5, -24, p, 0); kotak(8, 6.5, 3, '#8ccc99', 10, 3.2, -24, p, 0);
  },
  malam(p) { SET.luar(p); p.userData.langit = '#22285a'; bola(.6, '#fff3b0', 2.6, 5.4, -9, p); },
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

let data, latar = {}, pemain = {};
window.siapkan = d => {
  data = d; $('merek').textContent = d.merek || '';
  d.tokoh.forEach(t => { pemain[t.id] = orang(t); pemain[t.id].visible = false; S.add(pemain[t.id]); });
  for (const n of Object.keys(SET)) { latar[n] = new THREE.Group(); SET[n](latar[n]); S.add(latar[n]); }
};

// [posisi awal kamera, posisi akhir, titik lihat]
const SHOT = {
  dekat: [[.4, 3.3, 7.4], [.1, 3.25, 6.7], [0, 3.0, 0]],
  sedang: [[.5, 3.0, 10.5], [.1, 2.9, 9.6], [0, 2.3, 0]],
  lebar: [[-3, 4.6, 14], [-1.8, 4.2, 12.8], [0, 2.2, -2]],
  samping: [[4.6, 3.3, 7], [3.8, 3.2, 6.6], [0, 2.9, 0]],
  kertas: [[0, 2.15, 9], [0, 2.12, 8.3], [0, 2, 3.2]],
};
window.gambar = (a, c, p, t, kata, aktif) => {
  const set = a.latar || data.latar || 'kamar';
  for (const n in latar) latar[n].visible = n === set;
  S.background = new THREE.Color(latar[set].userData.langit);
  const hadir = c.tokoh || a.tokoh || [data.tokoh[0].id];
  data.tokoh.forEach(x => pemain[x.id].visible = false);
  const lebar = c.shot === 'lebar' || c.shot === 'sedang';
  const pembicara = hadir.includes(a.bicara) ? a.bicara : hadir[0];
  const fokus = lebar ? null : pembicara;
  // posisi kamera dulu, supaya kartu bisa menghadap kamera
  const [dari, ke, lihat] = SHOT[c.shot] || SHOT.sedang;
  const h = 1 - (1 - p) ** 3;
  cam.position.fromArray(dari).lerp(new THREE.Vector3(...ke), h); cam.lookAt(...lihat);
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
  // hentakan zoom di awal potongan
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
