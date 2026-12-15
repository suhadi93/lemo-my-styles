// Power-grid world for "What Really Happens If the Power Grid Goes Down" — city, plants, towers & lines, substation,
// transformer, control room, gas station, pipeline, cell tower, water tower, hospital, fridge, server room, heavy-haul trailer
import * as THREE from 'three';
import { mulberry, clamp, lerp } from '/core/lib.js';
import { mat } from './world.js';
import { makeMannequin, POSE, applyPose as AP0, blendPose } from './people.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const applyPose = (m, p) => AP0(m, blendPose(p, p, 0));
export function ctex(w, h, draw, rx = 1, ry = rx) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function B(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; }
function C(rt, rb, h, m, x = 0, y = 0, z = 0, par, seg = 16) { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (par) par.add(o); return o; }
const M = {
  concrete: mat('#b9b6ae', { roughness: .95 }), dark: mat('#3a3d42', { roughness: .7 }), steel: mat('#8d949b', { metalness: .7, roughness: .4 }),
  galv: mat('#a7adb2', { metalness: .6, roughness: .45 }), white: mat('#eceae4', { roughness: .8 }), tank: mat('#7b8a7c', { roughness: .6, metalness: .3 }),
  porc: mat('#c9cfc9', { roughness: .3 }), brown: mat('#7a5232'), red: mat('#c8352a'), glass: mat('#5f7f9c', { roughness: .1, metalness: .4 }), black: mat('#1d1f22', { roughness: .6 }),
};
export { M };
// ——— textures ———
const winT = ctex(256, 512, (g, w, h) => { const R = mulberry(5); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const on = R() < .62; const v = on ? 160 + R() * 95 : 8; g.fillStyle = on ? `rgb(${v},${v * .85 | 0},${v * .55 | 0})` : '#050505'; g.fillRect(x * 32 + 6, y * 32 + 8, 20, 18); } }, 1, 1);
const facT = ctex(256, 512, (g, w, h) => { g.fillStyle = '#8a8f96'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = '#3b4652'; g.fillRect(x * 32 + 6, y * 32 + 8, 20, 18); } }, 1, 1);
const grassT = ctex(512, 512, (g, w, h) => { const R = mulberry(2); g.fillStyle = '#5f7448'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { const v = R(); g.fillStyle = `rgba(${60 + v * 50 | 0},${90 + v * 50 | 0},${40 + v * 30 | 0},.35)`; g.fillRect(R() * w, R() * h, 3, 3); } }, 300);
const roadT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3c3e42'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d2b0'; for (let i = 0; i < 8; i++) g.fillRect(124, i * 32, 8, 18); }, 1, 40);
export const TEX = { winT, facT, grassT, roadT };
// ——— ground ———
export function makeGround() {
  const g = new THREE.Group();
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), mat('#ffffff', { map: grassT, roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; g.add(gr);
  const snowM = new THREE.MeshStandardMaterial({ color: '#f4f7fb', roughness: .9, transparent: true, opacity: 0, depthWrite: false }); const sn = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), snowM); sn.rotation.x = -Math.PI / 2; sn.position.y = .15; sn.receiveShadow = true; g.add(sn);
  return { g, snowM };
}
// ——— city: buildings in districts, each district's window glow is controllable ———
export function makeCity() {
  const g = new THREE.Group(); const R = mulberry(11); const ND = 8; const dist = [];
  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
  for (let d = 0; d < ND; d++) {
    const items = [];
    for (let i = 0; i < 70; i++) {
      const a = (d + R()) / ND * Math.PI * 2, r = 30 + R() ** .8 * 520; const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const core = Math.exp(-r / 160); const h = 8 + R() * 30 + core * (60 + R() * 160); const w = 14 + R() * 18, dd = 14 + R() * 18;
      if (Math.abs(x % 70) < 9 || Math.abs(z % 70) < 9) continue; items.push([x, z, w, h, dd]);
    }
    const wm = new THREE.MeshStandardMaterial({ map: facT, emissiveMap: winT, emissive: '#ffd59a', emissiveIntensity: 1, roughness: .7, metalness: .2 });
    const im = new THREE.InstancedMesh(geo, wm, items.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    items.forEach(([x, z, w, h, dd], i) => { m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(0, Math.round(R()) * .0, 0)), V(w, h, dd)); im.setMatrixAt(i, m4); });
    im.castShadow = im.receiveShadow = true; g.add(im);
    // street lights for the district
    const P = []; for (let i = 0; i < 90; i++) { const a = (d + R()) / ND * Math.PI * 2, r = 20 + R() * 560; const x = Math.round(Math.cos(a) * r / 70) * 70 + 4, z = Math.sin(a) * r; P.push(x, 7, z); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffc36b', size: 5, sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(pts);
    dist.push({ im, wm, pts, a0: d / ND * Math.PI * 2 });
  }
  // roads
  const rm = mat('#ffffff', { map: roadT, roughness: .9 });
  for (let k = -8; k <= 8; k++) { const r1 = new THREE.Mesh(new THREE.PlaneGeometry(9, 1200), rm); r1.rotation.x = -Math.PI / 2; r1.position.set(k * 70, .2, 0); r1.receiveShadow = true; g.add(r1); const r2 = r1.clone(); r2.rotation.z = Math.PI / 2; r2.position.set(0, .21, k * 70); g.add(r2); }
  function setLights(lv) { dist.forEach((d, i) => { const v = Array.isArray(lv) ? lv[i] : lv; d.wm.emissiveIntensity = v * 1.0; d.pts.material.opacity = v; d.pts.visible = v > .01; }); }
  return { g, dist, setLights, ND };
}
// ——— transmission tower (lattice approximated) ———
export const ARMS = [[-13, 36], [13, 36], [-11, 44], [11, 44], [-9, 52], [9, 52]];
export function makeTower() {
  const g = new THREE.Group(); const m = M.galv;
  const H = 58; const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const pt = (s, y) => { const k = lerp(5, 1.2, y / H); return V(s[0] * k, y, s[1] * k); };
  const bar = (a, b, r = .18) => { const d = b.clone().sub(a); const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 5), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.castShadow = true; g.add(o); };
  for (const s of legs) bar(pt(s, 0), pt(s, H), .32);
  for (let y = 0; y < H - 4; y += 7) for (let i = 0; i < 4; i++) { const a = legs[i], b = legs[(i + 1) % 4]; bar(pt(a, y), pt(b, y + 7)); bar(pt(b, y), pt(a, y + 7)); }
  for (const [x, y] of ARMS) { bar(V(0, y, -1.2), V(x, y, -.3), .22); bar(V(0, y, 1.2), V(x, y, .3), .22); bar(V(0, y + 3, 0), V(x, y, 0), .14);
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 3, 8), M.porc); ins.position.set(x, y - 1.6, 0); g.add(ins); }
  bar(V(0, H, 0), V(0, H + 4, 0), .2);
  return g;
}
// catenary helper; returns positions along a span (A,B world points) with sag (m)
export function catPts(A, B, sag, n = 18) { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push(A.clone().lerp(B, u).add(V(0, -sag * 4 * u * (1 - u), 0))); } return P; }
export function wire(A, B, sag, r = .22, m) { const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(catPts(A, B, sag)), 24, r, 5, false); const o = new THREE.Mesh(geo, m); o.castShadow = true; return o; }
// a run of towers along points; returns {g, spans:[{A,B,mesh,arm}] }
export function makeLineRun(path, wm, sag = 9) {
  const g = new THREE.Group(); const T = []; const spans = [];
  path.forEach((p, i) => { const t = makeTower(); t.position.copy(p); const nb = path[Math.min(i + 1, path.length - 1)], pv = path[Math.max(i - 1, 0)]; const d = nb.clone().sub(pv); t.rotation.y = Math.atan2(d.x, d.z) + Math.PI / 2; g.add(t); T.push(t); });
  g.updateMatrixWorld(true);
  for (let i = 0; i < T.length - 1; i++) for (let k = 0; k < 6; k++) { const [x, y] = ARMS[k]; const A = T[i].localToWorld(V(x, y - 3.2, 0)), Bp = T[i + 1].localToWorld(V(x, y - 3.2, 0)); const o = wire(A, Bp, sag, .22, wm); g.add(o); spans.push({ A, B: Bp, mesh: o, k, i }); }
  return { g, towers: T, spans };
}
// ——— transformer (large power transformer) ———
export function makeTransformer(s = 1) {
  const g = new THREE.Group(); const tk = mat('#6f7d70', { roughness: .55, metalness: .35 });
  B(10, 7, 5, tk, 0, 4.5, 0, g); B(10.6, .5, 5.6, tk, 0, 8.2, 0, g); B(10.4, 1, 5.4, M.dark, 0, .5, 0, g);
  for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) B(.25, 5.6, 1.6, tk, -4.2 + i * 1.2, 4.6, sd * 3.6, g);
  C(1, 1, 7, tk, 0, 10.2, -1.6, g).rotation.z = Math.PI / 2;
  const bush = []; for (let i = 0; i < 3; i++) for (const [h, r, x] of [[4.5, .35, -3 + i * 3]]) { const b = new THREE.Group(); b.position.set(x, 8.4, 1); for (let k = 0; k < 9; k++) C(r + .25 * (k % 2), r + .25 * (k % 2), .4, M.porc, 0, k * .48, 0, b, 12); C(.12, .12, 1, M.steel, 0, 4.6, 0, b); g.add(b); bush.push(b); }
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.position.set(-3 + i * 3, 8.4, -1.2); for (let k = 0; k < 5; k++) C(.4 + .2 * (k % 2), .4 + .2 * (k % 2), .4, M.porc, 0, k * .48, 0, b, 12); g.add(b); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshStandardMaterial({ color: '#16120c', roughness: .05, metalness: .3, transparent: true, opacity: .9 })); pool.rotation.x = -Math.PI / 2; pool.position.y = .06; pool.scale.setScalar(.01); g.add(pool);
  g.scale.setScalar(s); g.userData = { pool, bush }; return g;
}
// ——— substation yard ———
export function makeSubstation() {
  const g = new THREE.Group(); const xf = [];
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(110, 80), mat('#9b968a', { roughness: 1 })); pad.rotation.x = -Math.PI / 2; pad.position.y = .1; pad.receiveShadow = true; g.add(pad);
  for (let i = 0; i < 3; i++) { const t = makeTransformer(1); t.position.set(-30 + i * 30, 0, 12); g.add(t); xf.push(t); }
  // gantries + bus
  for (let i = 0; i < 4; i++) { const x = -45 + i * 30; C(.5, .5, 22, M.galv, x, 11, -18, g, 8); C(.5, .5, 22, M.galv, x, 11, -2, g, 8); B(.8, .8, 17, M.galv, x, 22, -10, g); }
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 92, 6), M.steel); b.rotation.z = Math.PI / 2; b.position.set(0, 19, -14 + k * 4); g.add(b); }
  // breakers
  for (let i = 0; i < 6; i++) { C(.9, .9, 5, M.dark, -40 + i * 16, 2.5, -28, g, 12); for (let k = 0; k < 3; k++) C(.35, .35, 4, M.porc, -40 + i * 16 + (k - 1) * 1.4, 6.5, -28, g, 8); }
  // control house + fence
  B(14, 6, 9, M.white, 42, 3, -30, g); B(14.5, .6, 9.5, M.dark, 42, 6.2, -30, g);
  const fm = new THREE.MeshStandardMaterial({ color: '#9aa0a6', metalness: .6, roughness: .5, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
  for (const [w, x, z, ry] of [[110, 0, 40, 0], [110, 0, -40, 0], [80, 55, 0, Math.PI / 2], [80, -55, 0, Math.PI / 2]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, 3), fm); f.position.set(x, 1.5, z); f.rotation.y = ry; g.add(f); }
  return { g, xf };
}
// ——— power plant (gas/coal) with cooling towers ———
export function makePlant() {
  const g = new THREE.Group();
  B(90, 32, 40, M.white, 0, 16, 0, g); B(92, 2, 42, M.dark, 0, 33, 0, g); B(40, 46, 30, mat('#d8d4ca'), -60, 23, 0, g);
  const st = [C(4, 5.5, 110, mat('#c9c3b9'), -70, 55, 30, g, 20), C(4, 5.5, 110, mat('#c9c3b9'), -50, 55, 30, g, 20)];
  st.forEach(s => { for (let k = 0; k < 2; k++) { const r = C(4.3, 4.3, 3, M.red, 0, 40 + k * 8 - 55 + 55, 0, g, 20); r.position.set(s.position.x, 92 + k * 8, s.position.z); } });
  const prof = []; for (let i = 0; i <= 20; i++) { const y = i / 20 * 120; const r = 34 * Math.sqrt(1 + ((y - 85) / 70) ** 2) * .78; prof.push(new THREE.Vector2(r, y)); }
  const ctM = mat('#d6d2c8', { roughness: .95, side: THREE.DoubleSide }); const towers = [];
  for (const [x, z] of [[90, -40], [160, -10]]) { const t = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), ctM); t.position.set(x, 0, z); t.castShadow = t.receiveShadow = true; g.add(t); towers.push(V(x, 120, z)); }
  return { g, steam: towers, stacks: st.map(s => V(s.position.x, 112, s.position.z)) };
}
export function makeTurbine() {
  const g = new THREE.Group(); C(1.2, 2.6, 90, M.white, 0, 45, 0, g, 16); const nac = B(4, 4, 10, M.white, 0, 91, 1.5, g);
  const rotor = new THREE.Group(); rotor.position.set(0, 91, -4); g.add(rotor); const hub = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 10), M.white); rotor.add(hub);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 52, .5), M.white); b.geometry.translate(0, 27, 0); b.rotation.z = i * Math.PI * 2 / 3; b.castShadow = true; rotor.add(b); }
  return { g, rotor };
}
export function makeSolar(n = 14) { const g = new THREE.Group(); const pm = mat('#1e3550', { roughness: .15, metalness: .6 }); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(18, .3, 4), pm, n * n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.45, 0, 0)); let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { m4.compose(V(i * 21, 2.2, j * 9), q, V(1, 1, 1)); im.setMatrixAt(k++, m4); } im.castShadow = true; g.add(im); return g; }
export function makeDam() {
  const g = new THREE.Group(); const cm = M.concrete;
  const wall = B(260, 80, 22, cm, 0, 40, 0, g); B(262, 3, 26, M.dark, 0, 81, 0, g);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 12), mat('#6d7a58', { roughness: 1 })); h.scale.set(1, .45, 1.4); h.position.set(s * 300, 0, -40); h.receiveShadow = true; g.add(h); }
  const res = new THREE.Mesh(new THREE.PlaneGeometry(700, 600), mat('#2f5f7c', { roughness: .15, metalness: .2 })); res.rotation.x = -Math.PI / 2; res.position.set(0, 72, -320); g.add(res);
  B(60, 18, 30, M.white, 0, 9, 30, g); for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(10, 60), new THREE.MeshStandardMaterial({ color: '#dff3ff', transparent: true, opacity: .7, roughness: .2 })); w.position.set(-60 + i * 40, 40, 11.5); g.add(w); }
  return { g, res };
}
export function makeTrees(n, area, seed = 3) { // area: [x0,x1,z0,z1]
  const R = mulberry(seed); const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.4, .6, 6, 6), M.brown, n), cr = new THREE.InstancedMesh(new THREE.ConeGeometry(4, 12, 8), mat('#3f5e34', { roughness: 1 }), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const P = [];
  for (let i = 0; i < n; i++) { const x = lerp(area[0], area[1], R()), z = lerp(area[2], area[3], R()), s = .7 + R() * .8; P.push(V(x, 0, z)); m4.compose(V(x, 3 * s, z), q, V(s, s, s)); tr.setMatrixAt(i, m4); m4.compose(V(x, (6 + 6) * s, z), q, V(s, s, s)); cr.setMatrixAt(i, m4); }
  tr.castShadow = cr.castShadow = true; const g = new THREE.Group(); g.add(tr, cr); return { g, cr, P };
}
// ——— control room ———
export function makeControlRoom() {
  const g = new THREE.Group(); const wallM = mat('#2a3139', { roughness: .9 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), mat('#3b3f45', { roughness: .8 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  B(40, 10, .4, wallM, 0, 5, -12, g); B(.4, 10, 30, wallM, -20, 5, 3, g); B(.4, 10, 30, wallM, 20, 5, 3, g); B(40, .4, 30, wallM, 0, 10, 3, g);
  // video wall (canvas)
  const wc = document.createElement('canvas'); wc.width = 1600; wc.height = 600; const wtex = new THREE.CanvasTexture(wc); wtex.colorSpace = THREE.SRGBColorSpace;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), new THREE.MeshBasicMaterial({ map: wtex, toneMapped: false })); wall.position.set(0, 5.4, -11.7); g.add(wall);
  // desk + monitors
  B(14, .2, 3, mat('#cfcac0', { roughness: .6 }), 0, 2.3, -3, g); B(13.6, 2.2, .2, M.dark, 0, 1.15, -1.6, g);
  const mons = []; for (let i = 0; i < 3; i++) { const c = document.createElement('canvas'); c.width = 640; c.height = 400; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.set(-3.8 + i * 3.8, 3.7, -4.2); m.rotation.y = (1 - i) * .25; g.add(m); B(3.6, 2.3, .15, M.black, m.position.x, 3.7, -4.32, g).rotation.y = m.rotation.y; mons.push({ c, ctx: c.getContext('2d'), tx, m }); }
  const mouse = B(.25, .12, .4, M.black, 1.6, 2.46, -2.2, g); const kb = B(2.2, .08, .7, M.black, 0, 2.44, -2.4, g);
  const op = makeMannequin({ shirt: '#3f6fb5', pants: '#2e2f36' }); applyPose(op, POSE.sit || POSE.stand); op.position.set(.4, 0, -.6); op.rotation.y = Math.PI; g.add(op);
  const chair = B(1.6, .3, 1.6, M.black, .4, 1.4, -.6, g);
  const lamp = new THREE.PointLight('#dfe9ff', 60, 40, 1.2); lamp.position.set(0, 8.5, 0); g.add(lamp);
  const alarmL = new THREE.PointLight('#ff2a1a', 0, 40, 1.2); alarmL.position.set(0, 8, -8); g.add(alarmL);
  return { g, wall: { c: wc, ctx: wc.getContext('2d'), tex: wtex }, mons, op, mouse, lamp, alarmL };
}
// ——— gas station ———
export function makeCar(col) { const g = new THREE.Group(); const bm = mat(col, { roughness: .35, metalness: .4 }); B(4.4, 1.1, 1.9, bm, 0, .9, 0, g); B(2.4, .8, 1.7, M.glass, -.2, 1.8, 0, g); for (const [x, z] of [[1.4, 1], [-1.4, 1], [1.4, -1], [-1.4, -1]]) { const w = C(.42, .42, .3, M.black, x, .42, z, g, 12); w.rotation.x = Math.PI / 2; } return g; }
export function makeGasStation() {
  const g = new THREE.Group(); const pad = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), mat('#8d8a84', { roughness: .95 })); pad.rotation.x = -Math.PI / 2; pad.position.y = .12; pad.receiveShadow = true; g.add(pad);
  B(34, 1.4, 16, M.white, 0, 6.5, 0, g); B(34.4, .5, 16.4, M.red, 0, 5.7, 0, g); for (const x of [-14, 14]) for (const z of [-6, 6]) C(.4, .4, 6, M.white, x, 3, z, g, 8);
  const pumps = []; for (let i = 0; i < 4; i++) { const p = B(1, 1.8, .7, M.white, -12 + i * 8, .9, 0, g); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, .35), new THREE.MeshBasicMaterial({ color: '#7dffa0', toneMapped: false })); scr.position.set(0, .45, .36); p.add(scr); pumps.push(scr); }
  B(18, 4.5, 10, mat('#d9d4c9'), 0, 2.25, -20, g); B(18.4, .5, 10.4, M.red, 0, 4.6, -20, g);
  const sign = B(.5, 9, .5, M.steel, 28, 4.5, 18, g); const sb = B(5, 3, .5, M.red, 28, 10, 18, g);
  const cars = ['#c33', '#2b5', '#ddd', '#246', '#aa3', '#555', '#a52', '#38a', '#ccc', '#333'].map((c2, i) => { const car = makeCar(c2); g.add(car); return car; });
  return { g, pumps, cars };
}
export function makePipeline(len = 3000) { const g = new THREE.Group(); const pm = mat('#b8b2a2', { roughness: .6, metalness: .4 }); const p = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, len, 16), pm); p.rotation.z = Math.PI / 2; p.position.set(len / 2, 2.2, 0); p.castShadow = true; g.add(p); for (let x = 0; x < len; x += 18) { B(.4, 1.8, 2.4, M.steel, x, .9, 0, g); } const st = new THREE.Group(); st.position.set(60, 0, 0); B(16, 6, 10, M.white, 0, 3, -10, st); for (let i = 0; i < 3; i++) C(1.4, 1.4, 4, M.red, -5 + i * 5, 4.6, 0, st, 12); const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.2, .15, 8, 24), M.red); wheel.position.set(10, 4.8, 0); wheel.rotation.y = Math.PI / 2; st.add(wheel); g.add(st); return { g, wheel }; }
export function makeCellTower() { const g = new THREE.Group(); C(.6, 1.4, 50, M.galv, 0, 25, 0, g, 8); for (let i = 0; i < 3; i++) { const a = B(.6, 4, .3, M.white, 0, 46, 0, g); a.position.set(Math.cos(i * 2.1) * 1.8, 46, Math.sin(i * 2.1) * 1.8); a.rotation.y = -i * 2.1; } B(2.4, 2.2, 1.4, mat('#cfd3d6'), 3, 1.1, 0, g); const led = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), new THREE.MeshBasicMaterial({ color: '#7dffa0', toneMapped: false })); led.position.set(3, 2.4, .71); g.add(led); return { g, led, top: V(0, 46, 0) }; }
export function makeWaterTower() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; C(.4, .4, 30, M.galv, Math.cos(a) * 6, 15, Math.sin(a) * 6, g, 6); } const t = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 14), mat('#e7ecef')); t.scale.y = .8; t.position.y = 36; t.castShadow = true; g.add(t); C(.8, .8, 30, M.galv, 0, 15, 0, g, 8); return g; }
export function makeHospital() { const g = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ map: facT, emissiveMap: winT, emissive: '#e8f2ff', emissiveIntensity: 1, roughness: .7 }); const b = B(60, 28, 34, wm, 0, 14, 0, g); B(26, 44, 26, wm, -18, 22, 0, g); const cross = new THREE.Group(); const cm = new THREE.MeshBasicMaterial({ color: '#ff3a2a', toneMapped: false }); cross.add(new THREE.Mesh(new THREE.BoxGeometry(6, 2, .4), cm), new THREE.Mesh(new THREE.BoxGeometry(2, 6, .4), cm)); cross.position.set(-18, 38, 13.3); g.add(cross); const gen = B(8, 4, 4, mat('#e6c24a'), 38, 2, 0, g); C(.3, .3, 3, M.dark, 40, 5.4, 0, g, 8); return { g, wm, gen, ex: V(40, 7, 0) }; }
export function makeFridge() { const g = new THREE.Group(); const bm = mat('#e9ecee', { roughness: .3, metalness: .2 }); B(1, 2.2, .1, bm, 0, 1.1, -.45, g); B(.08, 2.2, .9, bm, -.46, 1.1, 0, g); B(.08, 2.2, .9, bm, .46, 1.1, 0, g); B(1, .08, .9, bm, 0, 2.16, 0, g); B(1, .08, .9, bm, 0, .04, 0, g); B(.92, .04, .8, M.glass, 0, .9, 0, g); B(.92, .04, .8, M.glass, 0, 1.5, 0, g);
  const food = [['#e04', .2, 1.0], ['#fb0', -.2, 1.0], ['#5b4', 0, 1.6], ['#fff', .25, 1.6], ['#a63', -.25, .25]]; food.forEach(([c2, x, y]) => B(.22, .3, .22, mat(c2), x, y + .15, 0, g));
  const light = new THREE.PointLight('#eaf6ff', 2, 3, 1.5); light.position.set(0, 1.9, 0); g.add(light);
  const doorP = new THREE.Group(); doorP.position.set(.5, 0, .45); g.add(doorP); B(1, 2.2, .08, bm, -.5, 1.1, 0, doorP); B(.05, .8, .06, M.steel, -.92, 1.3, .08, doorP); return { g, doorP, light }; }
export function makeServerRoom() { const g = new THREE.Group(); const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), mat('#2b2f36')); fl.rotation.x = -Math.PI / 2; g.add(fl); B(30, 8, .4, mat('#1e2329'), 0, 4, -8, g);
  const leds = []; for (let i = 0; i < 8; i++) { const r = B(1.8, 6, 2, M.black, -10 + i * 2.6, 3, -5, g); for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), new THREE.MeshBasicMaterial({ color: '#7dffa0', toneMapped: false })); l.position.set(-.6 + (k % 3) * .3, .5 + k * .5 - 3 + 3, 1.01); r.add(l); leds.push(l); } }
  const c = document.createElement('canvas'); c.width = 640; c.height = 400; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const scr = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.75), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); scr.position.set(0, 4, -7.7); g.add(scr);
  const lamp = new THREE.PointLight('#cfe0ff', 160, 40, 1.2); lamp.position.set(0, 7, 2); g.add(lamp); return { g, leds, scr: { c, ctx: c.getContext('2d'), tx }, lamp }; }
export function makeTrailer() { const g = new THREE.Group(); B(36, 1.2, 4, M.dark, 0, 1.6, 0, g); for (let i = 0; i < 12; i++) for (const z of [-1.6, 1.6]) { const w = C(.7, .7, .6, M.black, -16 + i * 2.9, .7, z, g, 12); w.rotation.x = Math.PI / 2; } const cab = new THREE.Group(); cab.position.set(24, 0, 0); B(7, 4, 3.4, mat('#d93a2a', { metalness: .3, roughness: .4 }), 0, 3, 0, cab); B(3, 2, 3.2, M.glass, 1.6, 4.2, 0, cab); for (const x of [-2, 2.5]) for (const z of [-1.7, 1.7]) { const w = C(.8, .8, .6, M.black, x, .8, z, cab, 12); w.rotation.x = Math.PI / 2; } g.add(cab); return g; }
