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
  dekat: [[.3, 2.7, 5.4], [.1, 2.65, 4.7], [0, 2.35, 0]],
  sedang: [[.4, 2.4, 8.2], [.1, 2.3, 7.4], [0, 1.9, 0]],
  lebar: [[-2.6, 4.2, 10.5], [-1.6, 3.9, 9.6], [0, 1.4, -1.8]],
  samping: [[3.6, 2.8, 5], [3, 2.7, 4.6], [0, 1.9, 0]],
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
