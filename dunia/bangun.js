// Membangun model GLB dunia dengan Forma (rewrite Blender berbasis Rust). Jalankan: node dunia/bangun.js [nama]
// Hasil: dunia/glb/*.glb (di-commit, jadi GitHub Actions tidak perlu menjalankan ini)
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const M = {};
const kayu = (w = '') => `mat("kayu${w}", color=(0.42,0.27,0.15), roughness=0.7)`;

M.pohon = `
batang = cyl(0.16, 2.0) | mat("batang", color=(0.33,0.22,0.13), roughness=0.9) | align_z0(0)
d1 = sphere(1.15) | mat("daun", color=(0.16,0.42,0.17), roughness=0.85) | smooth(60) | move(0,0,2.7)
d2 = sphere(0.85) | mat("daun2", color=(0.22,0.5,0.2), roughness=0.85) | smooth(60) | move(0.7,0.25,3.2)
d3 = sphere(0.8) | mat("daun3", color=(0.13,0.36,0.15), roughness=0.85) | smooth(60) | move(-0.65,-0.2,3.05)
`;
M.kelapa = `
batang = tube([(0,0,0),(0.08,0,1.6),(0.35,0,3.2),(0.9,0,4.6)], r=0.15) | mat("batang", color=(0.45,0.35,0.24), roughness=0.9)
daun = box(2.1,0.34,0.03) | mat("pelepah", color=(0.2,0.5,0.16), roughness=0.8, double_sided=true) | move(1.05,0,0) | rot(0,-14,0) | radial(7, axis=z) | move(0.9,0,4.7)
buah = sphere(0.16) | mat("buah", color=(0.3,0.2,0.08), roughness=0.8) | move(0.95,0.1,4.5)
`;
const rumah = (n, dinding, atap, lebar = 6) => `
d = box(${lebar}, 5, 3) | mat("dinding${n}", color=${dinding}, roughness=0.92) | align_z0(0)
  | cut(box(1.0, 0.5, 1.05), at=[(${-lebar / 2 + 1.3},-2.4,1.75), (${lebar / 2 - 1.3},-2.4,1.75)])
  | cut(box(1.05, 0.5, 2.1), at=[(0,-2.4,1.05)])
a = loft([(3.0,[(${-lebar / 2 - 0.45},-2.95),(${lebar / 2 + 0.45},-2.95),(${lebar / 2 + 0.45},2.95),(${-lebar / 2 - 0.45},2.95)]),(4.7,[(-0.5,-0.3),(0.5,-0.3),(0.5,0.3),(-0.5,0.3)])]) | mat("genteng${n}", color=${atap}, roughness=0.7)
pintu = box(0.95, 0.1, 2.05) | mat("pintu", color=(0.33,0.19,0.09), roughness=0.65) | move(0,-2.32,1.025)
k1 = box(1.0, 0.05, 1.0) | mat("kaca", color=(0.7,0.85,0.95), roughness=0.05, metallic=0.1, alpha=0.45, transmission=0.8) | move(${-lebar / 2 + 1.3},-2.3,1.75)
k2 = box(1.0, 0.05, 1.0) | mat("kaca", color=(0.7,0.85,0.95), roughness=0.05, metallic=0.1, alpha=0.45, transmission=0.8) | move(${lebar / 2 - 1.3},-2.3,1.75)
tangga = box(1.8, 0.7, 0.15) | mat("beton", color=(0.62,0.6,0.57), roughness=0.95) | move(0,-2.95,0.075)
`;
M.rumah1 = rumah(1, '(0.93,0.87,0.74)', '(0.62,0.24,0.16)');
M.rumah2 = rumah(2, '(0.8,0.88,0.78)', '(0.5,0.2,0.15)', 7);
M.rumah3 = rumah(3, '(0.95,0.78,0.6)', '(0.35,0.3,0.28)');
M.balai = `
d = box(9, 6, 3.6) | mat("dindingbalai", color=(0.96,0.94,0.88), roughness=0.9) | align_z0(0.4)
  | cut(box(1.2, 0.5, 1.2), at=[(-3,-2.9,2.1),(3,-2.9,2.1),(-1.2,-2.9,2.1),(1.2,-2.9,2.1)]) | cut(box(1.6,0.5,2.4), at=[(0,-2.9,1.6)])
lantai = box(10, 7, 0.4) | mat("beton", color=(0.62,0.6,0.57), roughness=0.95) | align_z0(0)
a1 = loft([(4.0,[(-5.2,-3.9),(5.2,-3.9),(5.2,3.9),(-5.2,3.9)]),(5.3,[(-3.6,-2.4),(3.6,-2.4),(3.6,2.4),(-3.6,2.4)])]) | mat("atapbalai", color=(0.7,0.16,0.13), roughness=0.65)
a2 = loft([(5.3,[(-3.6,-2.4),(3.6,-2.4),(3.6,2.4),(-3.6,2.4)]),(6.3,[(-0.5,-0.4),(0.5,-0.4),(0.5,0.4),(-0.5,0.4)])]) | mat("atapbalai", color=(0.7,0.16,0.13), roughness=0.65)
t = cyl(0.14, 3.6) | mat("tiang", color=(0.5,0.32,0.18), roughness=0.7) | move(-4.4,-3.3,2.2)
t2 = cyl(0.14, 3.6) | mat("tiang", color=(0.5,0.32,0.18), roughness=0.7) | move(4.4,-3.3,2.2)
tn = cyl(0.04, 5.0) | mat("tiangbendera", color=(0.75,0.75,0.78), metallic=0.8, roughness=0.3) | move(5.6,-3.3,2.5)
bm = box(0.9, 0.02, 0.6) | mat("merah", color=(0.8,0.1,0.1), roughness=0.8) | move(6.05,-3.3,4.7)
bp = box(0.9, 0.02, 0.6) | mat("putih", color=(0.95,0.95,0.95), roughness=0.8) | move(6.05,-3.3,4.1)
`;
M.warung = `
d = box(4.2, 3, 2.6) | mat("dindingwarung", color=(0.5,0.33,0.2), roughness=0.85) | align_z0(0) | cut(box(3.2,0.5,1.0), at=[(0,-1.3,1.6)])
m = box(3.4, 0.6, 0.12) | mat("meja", color=(0.7,0.5,0.3), roughness=0.7) | move(0,-1.75,1.05)
a = box(5.0, 3.8, 0.15) | mat("atapwarung", color=(0.18,0.45,0.72), roughness=0.6, metallic=0.3) | move(0,-0.2,2.85) | rot(8,0,0)
p = box(2.6, 0.06, 0.5) | mat("papan", color=(1.0,0.86,0.35), roughness=0.5, emissive=(0.2,0.15,0.02)) | move(0,-1.7,2.45)
t1 = cyl(0.05, 2.6) | mat("tiang", color=(0.4,0.26,0.15), roughness=0.8) | move(-2.3,-1.9,1.3)
t2 = cyl(0.05, 2.6) | mat("tiang", color=(0.4,0.26,0.15), roughness=0.8) | move(2.3,-1.9,1.3)
`;
M.jembatan = `
l = box(3, 8, 0.25) | mat("papan", color=(0.45,0.3,0.17), roughness=0.75) | move(0,0,0.9)
p1 = box(0.12, 8, 0.12) | mat("papan", color=(0.38,0.25,0.14), roughness=0.75) | move(-1.45,0,1.8)
p2 = box(0.12, 8, 0.12) | mat("papan", color=(0.38,0.25,0.14), roughness=0.75) | move(1.45,0,1.8)
${[-1.45, 1.45].flatMap((x, i) => [-3.6, -1.2, 1.2, 3.6].map((y, j) => `t${i}${j} = box(0.14,0.14,0.9) | mat("papan", color=(0.38,0.25,0.14), roughness=0.75) | move(${x},${y},1.35)`)).join('\n')}
`;
M.bangku = `
d = box(1.8, 0.5, 0.07) | mat("kayu", color=(0.5,0.34,0.2), roughness=0.7) | move(0,0,0.5)
s = box(1.8, 0.07, 0.5) | mat("kayu", color=(0.5,0.34,0.2), roughness=0.7) | move(0,0.25,0.85)
k1 = box(0.08,0.5,0.5) | mat("besi", color=(0.15,0.15,0.17), metallic=0.8, roughness=0.4) | move(-0.8,0.1,0.25)
k2 = box(0.08,0.5,0.5) | mat("besi", color=(0.15,0.15,0.17), metallic=0.8, roughness=0.4) | move(0.8,0.1,0.25)
`;
M.lampu = `
t = cyl(0.05, 3.2) | mat("besi", color=(0.12,0.12,0.14), metallic=0.8, roughness=0.4) | align_z0(0)
k = box(0.4,0.4,0.05) | mat("besi", color=(0.12,0.12,0.14), metallic=0.8, roughness=0.4) | move(0,0,3.25)
b = sphere(0.22) | mat("bohlam", color=(1.0,0.93,0.7), emissive=(1.0,0.85,0.45), roughness=0.3) | move(0,0,3.1)
`;
M.pagar = `
p = [box(0.1,0.1,1.0) | mat("kayu", color=(0.5,0.34,0.2), roughness=0.8) | move(x*0.5,0,0.5) for x in range(8)]
r = box(4.0,0.08,0.1) | mat("kayu", color=(0.45,0.3,0.18), roughness=0.8) | move(1.75,0,0.8)
r2 = box(4.0,0.08,0.1) | mat("kayu", color=(0.45,0.3,0.18), roughness=0.8) | move(1.75,0,0.4)
`;
// ===== perabot kantor, cafe, kamar, kelas =====
M.meja_kantor = `
atas = box(2.0, 0.9, 0.05) | mat("mejaputih", color=(0.92,0.92,0.94), roughness=0.4) | move(0,0,0.75)
k1 = box(0.05,0.8,0.72) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(-0.95,0,0.36)
k2 = box(0.05,0.8,0.72) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(0.95,0,0.36)
lap = box(0.9, 0.03, 0.55) | mat("layar", color=(0.05,0.07,0.1), emissive=(0.1,0.35,0.6), roughness=0.2) | move(0,0.2,1.15)
tp = box(0.9, 0.05, 0.03) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(0,0.22,1.12)
kb = box(0.5,0.18,0.02) | mat("keyboard", color=(0.1,0.1,0.12), roughness=0.5) | move(0,-0.15,0.79)
`;
M.kursi = `
d = box(0.55, 0.55, 0.09) | mat("kursi", color=(0.12,0.4,0.62), roughness=0.6) | move(0,0,0.5)
s = box(0.55, 0.09, 0.6) | mat("kursi", color=(0.12,0.4,0.62), roughness=0.6) | move(0,0.28,0.85)
t = cyl(0.04, 0.45) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(0,0,0.25)
k = cyl(0.3, 0.04) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(0,0,0.03)
`;
M.papan_tulis = `
b = box(3.2, 0.06, 1.5) | mat("papanputih", color=(0.97,0.97,0.98), roughness=0.3) | move(0,0,0)
f = box(3.35, 0.04, 1.65) | mat("alumunium", color=(0.7,0.72,0.75), metallic=0.8, roughness=0.35) | move(0,0.03,0)
n1 = box(0.4,0.01,0.3) | mat("catat1", color=(1.0,0.82,0.2), roughness=0.8) | move(-0.9,-0.04,0.3)
n2 = box(0.4,0.01,0.3) | mat("catat2", color=(0.95,0.4,0.45), roughness=0.8) | move(-0.3,-0.04,0.35)
n3 = box(0.4,0.01,0.3) | mat("catat3", color=(0.4,0.8,0.55), roughness=0.8) | move(0.4,-0.04,0.25)
`;
M.tanaman = `
p = cyl(0.3, 0.55) | mat("pot", color=(0.7,0.4,0.28), roughness=0.8) | align_z0(0)
d = sphere(0.42) | mat("daun", color=(0.18,0.5,0.2), roughness=0.8) | smooth(60) | move(0,0,0.95)
d2 = sphere(0.3) | mat("daun2", color=(0.25,0.58,0.24), roughness=0.8) | smooth(60) | move(0.2,0.1,1.25)
`;
M.konter = `
b = box(5.0, 0.8, 1.05) | mat("konter", color=(0.35,0.22,0.13), roughness=0.6) | move(0,0,0.525)
a = box(5.2, 1.0, 0.07) | mat("marmer", color=(0.92,0.9,0.86), roughness=0.25) | move(0,0,1.07)
m = box(0.5,0.45,0.45) | mat("mesin", color=(0.18,0.18,0.2), metallic=0.9, roughness=0.3) | move(-1.6,0,1.35)
${[0.2, 0.6, 1.0].map((x, i) => `c${i} = cyl(0.07,0.11) | mat("cangkir", color=(0.97,0.97,0.97), roughness=0.3) | move(${x},0.1,1.16)`).join('\n')}
`;
M.meja_cafe = `
a = cyl(0.55, 0.05) | mat("kayu", color=(0.62,0.44,0.26), roughness=0.55) | move(0,0,0.76)
t = cyl(0.05, 0.75) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(0,0,0.375)
b = cyl(0.3, 0.03) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(0,0,0.015)
c = cyl(0.06,0.09) | mat("cangkir", color=(0.97,0.97,0.97), roughness=0.3) | move(0.15,0.1,0.84)
`;
M.kursi_cafe = `
d = cyl(0.25, 0.05) | mat("kursicafe", color=(0.75,0.25,0.18), roughness=0.55) | move(0,0,0.47)
s = box(0.46, 0.05, 0.4) | mat("kursicafe", color=(0.75,0.25,0.18), roughness=0.55) | move(0,0.25,0.78)
${[[-0.17, -0.15], [-0.17, 0.15], [0.17, -0.15], [0.17, 0.15]].map(([x, y], i) => `k${i} = cyl(0.02,0.45) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(${x},${y},0.22)`).join('\n')}
`;
M.kasur = `
r = box(2.0, 2.2, 0.35) | mat("kayu", color=(0.45,0.3,0.18), roughness=0.7) | move(0,0,0.18)
k = box(1.9, 2.1, 0.22) | mat("sprei", color=(0.35,0.5,0.75), roughness=0.95) | move(0,0,0.47) | bevel(all,0.05,2)
b = box(0.7, 0.4, 0.16) | mat("bantal", color=(0.97,0.97,0.95), roughness=0.95) | move(0,0.8,0.66) | bevel(all,0.05,2)
h = box(2.0, 0.1, 1.0) | mat("kayu", color=(0.4,0.26,0.15), roughness=0.7) | move(0,1.1,0.55)
`;
M.lemari = `
b = box(1.6, 0.6, 2.1) | mat("kayu", color=(0.5,0.34,0.2), roughness=0.65) | align_z0(0)
p = box(0.02, 0.02, 1.9) | mat("garis", color=(0.2,0.12,0.06), roughness=0.9) | move(0,-0.31,1.05)
g1 = sphere(0.04) | mat("emas", color=(0.9,0.75,0.3), metallic=1.0, roughness=0.3) | move(-0.08,-0.32,1.0)
g2 = sphere(0.04) | mat("emas", color=(0.9,0.75,0.3), metallic=1.0, roughness=0.3) | move(0.08,-0.32,1.0)
`;
M.meja_kelas = `
a = box(0.9, 0.55, 0.04) | mat("mejakelas", color=(0.82,0.66,0.42), roughness=0.6) | move(0,0,0.72)
${[[-0.4, -0.22], [-0.4, 0.22], [0.4, -0.22], [0.4, 0.22]].map(([x, y], i) => `k${i} = cyl(0.02,0.7) | mat("besi", color=(0.15,0.16,0.19), metallic=0.8, roughness=0.35) | move(${x},${y},0.35)`).join('\n')}
d = box(0.4, 0.4, 0.04) | mat("mejakelas", color=(0.82,0.66,0.42), roughness=0.6) | move(0,0.75,0.42)
s = box(0.4, 0.04, 0.35) | mat("mejakelas", color=(0.82,0.66,0.42), roughness=0.6) | move(0,0.95,0.65)
`;
M.papan_hijau = `
b = box(4.0, 0.06, 1.7) | mat("papanhijau", color=(0.1,0.3,0.24), roughness=0.85) | move(0,0,0)
f = box(4.15, 0.04, 1.85) | mat("kayu", color=(0.42,0.27,0.15), roughness=0.7) | move(0,0.03,0)
`;
M.sunbed = `
a = box(0.7, 1.9, 0.08) | mat("sunbed", color=(0.97,0.97,0.97), roughness=0.5) | move(0,0,0.35)
s = box(0.7, 0.08, 0.7) | mat("sunbed", color=(0.97,0.97,0.97), roughness=0.5) | move(0,0.95,0.7) | rot(35,0,0)
${[[-0.3, -0.8], [-0.3, 0.7], [0.3, -0.8], [0.3, 0.7]].map(([x, y], i) => `k${i} = cyl(0.03,0.35) | mat("besi", color=(0.7,0.72,0.75), metallic=0.8, roughness=0.35) | move(${x},${y},0.17)`).join('\n')}
`;
M.payung = `
t = cyl(0.04, 2.4) | mat("besi", color=(0.8,0.8,0.82), metallic=0.8, roughness=0.35) | align_z0(0)
p = cone(1.5, 0.05, 0.5) | mat("payung", color=(0.95,0.3,0.25), roughness=0.7, double_sided=true) | move(0,0,2.45)
`;

const sel = process.argv[2], keluar = path.join(__dirname, 'glb');
for (const [nama, kode] of Object.entries(M)) {
  if (sel && sel !== nama) continue;
  const r = spawnSync('npx', ['forma-3d', 'eval', '--strict', '--scene', '--out', path.join(keluar, nama + '.glb'), '--render', path.join(__dirname, 'png', nama + '.png')], { input: kode, encoding: 'utf8' });
  const ok = r.status === 0 && fs.existsSync(path.join(keluar, nama + '.glb'));
  console.log(ok ? 'ok  ' : 'GAGAL', nama, ok ? fs.statSync(path.join(keluar, nama + '.glb')).size + ' B' : (r.stdout + r.stderr).split('\n').filter(l => /error|Error|ERR/.test(l)).slice(0, 3).join(' | '));
}
