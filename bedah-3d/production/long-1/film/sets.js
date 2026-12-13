// Other sets: Otis 1854 demo (OX), skyline growth (SKX), wire-rope macro (RMX), Empire State 1945 (EX)
import * as THREE from 'three';
import { mulberry, lerp, clamp } from '/core/lib.js';
import { mat, box, TEX } from './world.js';
import { glassMat, ROPE, GLOW, STEEL, DARK } from './tower.js';
import { makeMannequin } from './people.js';

export const OX = 300, SKX = 600, RMX = 900, EX = -600;

export function makeOtis(scene) {
  const g = new THREE.Group(); g.position.x = OX; scene.add(g); const O = { g };
  const wood = mat('#8a6440', { map: TEX.wood, roughness: .8 }), iron = mat('#4a4f55', { metalness: .6, roughness: .5 });
  g.add(box(60, .1, 40, mat('#9b8466', { map: TEX.wood, roughness: .85 }), 0, -.05, 0));
  // cast-iron hall: arches + columns + glass roof
  for (let i = -3; i <= 3; i++) {
    const z = i * 6;
    for (const x of [-11, 11]) g.add(box(.35, 9, .35, iron, x, 4.5, z));
    const arc = new THREE.Mesh(new THREE.TorusGeometry(11, .18, 8, 40, Math.PI), iron); arc.position.set(0, 9, z); g.add(arc);
  }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 40, 40, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#cfe0ea', transparent: true, opacity: .25, side: THREE.DoubleSide, roughness: .1 }));
  roof.rotation.x = Math.PI / 2; roof.rotation.y = 0; roof.position.y = 9; roof.rotation.z = 0; g.add(roof);
  g.add(box(60, 12, .3, mat('#b9a98f', { roughness: .9 }), 0, 6, -20));
  // hoist tower: two uprights with ratchet teeth on the inner faces, top beam, pulley
  const HT = 11; for (const s of [-1, 1]) {
    g.add(box(.3, HT, .4, wood, s * 1.35, HT / 2, 0));
    for (let k = 0; k < 40; k++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 4), iron); t.position.set(s * 1.17, .8 + k * .25, 0); t.rotation.z = s * Math.PI / 2 * 0 + Math.PI; g.add(t); }
  }
  O.teethG = []; for (const s of [-1, 1]) { const m = box(.14, HT - 1, .2, GLOW('#ff7a1a'), s * 1.18, HT / 2 + .3, 0, { cast: false }); g.add(m); O.teethG.push(m); }
  g.add(box(3.2, .35, .5, wood, 0, HT + .15, 0));
  const pul = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .15, 20), iron); pul.rotation.x = Math.PI / 2; pul.position.set(0, HT - .2, 0); g.add(pul);
  // assistant on a little top deck
  g.add(box(1.4, .1, 1.2, wood, .9, HT - .7, .8));
  const asst = makeMannequin({ shirt: '#5c4a3a', pants: '#2e2a26' }); asst.position.set(.7, HT - .65, .9); asst.rotation.y = -Math.PI / 2; asst.scale.setScalar(.95); g.add(asst); O.asst = asst;
  O.blade = box(.03, .5, .08, STEEL, 0, 0, 0); scene.add(O.blade);
  // platform: deck + crosshead + leaf spring + pawls + Otis
  const pl = new THREE.Group(); g.add(pl); O.pl = pl;
  pl.add(box(2.3, .12, 1.8, wood, 0, 0, 0));
  for (const s of [-1, 1]) pl.add(box(.12, 1.1, .12, wood, s * 1.05, .55, -.8), box(.12, 1.1, .12, wood, s * 1.05, .55, .8));
  pl.add(box(2.3, .12, .12, wood, 0, 1.1, -.8), box(2.3, .12, .12, wood, 0, 1.1, .8));
  pl.add(box(.12, 3.0, .12, wood, -1.05, 1.5, 0), box(.12, 3.0, .12, wood, 1.05, 1.5, 0), box(2.3, .14, .2, wood, 0, 3.0, 0));
  O.leaf = []; for (let k = 0; k < 13; k++) { const b = box(.2, .06, .16, mat('#2f3338', { metalness: .7, roughness: .35 }), 0, 0, 0); pl.add(b); O.leaf.push(b); }
  O.leafG = []; for (let k = 0; k < 13; k++) { const b = box(.22, .1, .2, GLOW('#ff7a1a'), 0, 0, 0, { cast: false }); pl.add(b); O.leafG.push(b); }
  O.pawls = [-1, 1].map(s => { const p = box(.22, .08, .14, iron, s * 1.0, 3.3, 0); pl.add(p); return { p, s }; });
  O.pawlG = [-1, 1].map(s => { const p = box(.3, .16, .24, GLOW('#ff7a1a'), s * 1.0, 3.3, 0, { cast: false }); pl.add(p); return p; });
  const otis = makeMannequin({ shirt: '#2d2b2a', pants: '#2a2826' }); otis.position.set(.2, .06, .1); pl.add(otis); O.otis = otis;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .22, 20), mat('#111')); hat.position.set(0, .3, 0); otis.userData.J.neck.add(hat);
  hat.add(new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .015, 24), mat('#111')).translateY(-.1));
  // ropes: from pulley to the spring centre (upper piece + lower piece, lower falls slack when cut)
  O.ropeU = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 8), mat('#b39b6b')); O.ropeL = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 8), mat('#b39b6b')); g.add(O.ropeU, O.ropeL);
  // crowd
  const Rn = mulberry(5), cols = ['#2d2b2a', '#4a3b30', '#3b4048', '#5a4636', '#463c52', '#6b5a48'];
  O.crowd = [];
  for (let i = 0; i < 22; i++) {
    const m = makeMannequin({ shirt: cols[i % 6], pants: '#2a2724' }); const a = -Math.PI * .1 - Rn() * Math.PI * .8, r = 4 + Rn() * 4.5;
    m.position.set(Math.cos(a) * r, 0, -Math.sin(a) * r * .9 + 2.5 + Rn()); m.rotation.y = Math.atan2(-m.position.x, -m.position.z + 0); m.scale.setScalar(.92 + Rn() * .12); g.add(m); O.crowd.push(m);
    if (Rn() < .5) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .2, 16), mat('#151515')); h.position.y = .3; m.userData.J.neck.add(h); }
  }
  O.light = new THREE.PointLight('#ffe2b0', 40, 30, 1.6); O.light.position.set(0, 8, 6); g.add(O.light);
  return O;
}
// spring shape: bent (arched, pulled by the rope) → flat (rope slack); pawls out
export function placeOtis(O, platY, bend, pawl, cut, t, glowSpring, glowTeeth) {
  O.pl.position.y = platY;
  const yc = 3.3;
  O.leaf.forEach((b, k) => { const u = (k - 6) / 6, x = u * .95, y = yc + bend * .35 * (1 - u * u); const dy = -bend * .35 * 2 * u / .95 / 6 * .95; b.position.set(x, y, 0); b.rotation.z = Math.atan(dy * 6 / .95 * .16); O.leafG[k].position.copy(b.position); O.leafG[k].material.opacity = glowSpring; });
  O.pawls.forEach(({ p, s }, i) => { p.position.set(s * (1.0 + .18 * pawl), yc, 0); O.pawlG[i].position.copy(p.position); O.pawlG[i].material.opacity = glowSpring; });
  O.teethG.forEach(m => m.material.opacity = glowTeeth);
  const top = 11 - .2, attach = platY + yc + bend * .35 + .05, cutY = 11 - .9;
  const seg = (m, y0, y1, x = 0) => { m.visible = y1 - y0 > .01; m.position.set(x, (y0 + y1) / 2, 0); m.scale.y = Math.max(.001, y1 - y0); m.rotation.z = 0; };
  if (cut <= 0) { seg(O.ropeU, attach, top); O.ropeL.visible = false; }
  else { seg(O.ropeU, cutY + .05, top); const fall = Math.min(1, cut); seg(O.ropeL, attach, lerp(cutY - .05, attach + 1.2, fall)); O.ropeL.rotation.z = .25 * fall; O.ropeL.position.x = .15 * fall; }
}

export function makeSkyline(scene) {
  const g = new THREE.Group(); g.position.x = SKX; scene.add(g); const S = { g, b: [] };
  g.add(box(400, .1, 400, mat('#6e7176', { roughness: .95 }), 0, -.05, 0));
  const Rn = mulberry(77);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) {
    const x = (i - 4) * 18 + (Rn() - .5) * 4, z = -k * 18 + (Rn() - .5) * 4, w = 9 + Rn() * 5, d = 9 + Rn() * 5;
    const tiers = [3 + Rn() * 6, 14 + Rn() * 20, 40 + Rn() * 90 * (1 - Math.abs(i - 4) / 6)];
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), glassMat(w, 30, i + k, .0)); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; g.add(m);
    S.b.push({ m, tiers, delay: Rn() * .5 });
  }
  return S;
}

export function makeRopeMacro(scene) {
  const g = new THREE.Group(); g.position.x = RMX; scene.add(g); const M = { g, wires: [] };
  const L = 6, NS = 8, NW = 7;
  const core = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, L, 24), mat('#8a6a43', { roughness: .9 })); core.rotation.z = Math.PI / 2; g.add(core); M.core = core;
  const wm = mat('#b9c0c6', { metalness: .9, roughness: .28 });
  for (let s = 0; s < NS; s++) for (let w = 0; w < NW; w++) {
    const pts = []; const a0 = s / NS * Math.PI * 2, b0 = w === 0 ? 0 : (w - 1) / 6 * Math.PI * 2, rw = w === 0 ? 0 : .11;
    for (let k = 0; k <= 120; k++) { const x = -L / 2 + k / 120 * L, a = a0 + x * 1.1, b = b0 - x * 3.2;
      const cx = Math.cos(a) * .58, cy = Math.sin(a) * .58; pts.push(new THREE.Vector3(x, cy + Math.sin(b) * rw * Math.cos(a) * 1, cx + Math.cos(b) * rw)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, .052, 8), wm.clone()); m.castShadow = true; g.add(m); M.wires.push({ m, s, w });
  }
  // a broken wire sticking out
  const bp = [new THREE.Vector3(.6, .78, .1), new THREE.Vector3(.75, 1.05, .25), new THREE.Vector3(.9, 1.25, .5)];
  M.broken = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bp), 20, .05, 8), mat('#c9a27a', { metalness: .8, roughness: .3 })); g.add(M.broken);
  M.light = new THREE.PointLight('#ffffff', 25, 20, 1.5); M.light.position.set(2, 3, 4); g.add(M.light);
  return M;
}

export function makeEmpire(scene) {
  const g = new THREE.Group(); g.position.x = EX; scene.add(g); const E = { g };
  const stone = (w, h) => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#b7ae9e'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 8; i++) { x.fillStyle = '#4f5560'; x.fillRect(i * 16 + 5, 0, 7, 128); } for (let r = 0; r < 8; r++) { x.fillStyle = '#9e9586'; x.fillRect(0, r * 16 + 12, 128, 3); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(w / 3, h / 2); return mat('#ffffff', { map: t, roughness: .85 }); };
  const tier = (w, d, y0, y1) => g.add(box(w, y1 - y0, d, stone(w, y1 - y0), 0, (y0 + y1) / 2, 0));
  tier(40, 22, 0, 5); tier(30, 18, 5, 72); tier(26, 15, 72, 81); tier(20, 12, 81, 86); tier(12, 9, 86, 92); tier(7, 6, 92, 98);
  g.add(box(3, 8, 3, stone(3, 8), 0, 102, 0)); const sp = new THREE.Mesh(new THREE.ConeGeometry(.8, 10, 8), mat('#c9c2b4', { metalness: .5, roughness: .4 })); sp.position.y = 111; g.add(sp);
  g.add(box(500, .1, 500, mat('#5d6064', { roughness: .95 }), 0, -.05, 0));
  const Rn = mulberry(9); for (let i = 0; i < 40; i++) { const x = (Rn() - .5) * 240, z = (Rn() - .5) * 240; if (Math.hypot(x, z) < 35) continue; const h = 8 + Rn() * 40; g.add(box(12, h, 12, stone(12, h), x, h / 2, z)); }
  // B-25: fuselage, nose glazing, wings, two engines, twin tails
  const pl = new THREE.Group(); g.add(pl); E.plane = pl; const om = mat('#5b6145', { roughness: .7 });
  const fu = new THREE.Mesh(new THREE.CylinderGeometry(.32, .22, 4.2, 14), om); fu.rotation.z = Math.PI / 2; pl.add(fu);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.32, 14, 10), mat('#9fb6c4', { roughness: .1, metalness: .5 })); nose.scale.set(1.5, 1, 1); nose.position.x = 2.1; pl.add(nose);
  pl.add(box(1.0, .08, 5.6, om, .3, .05, 0)); for (const z of [-1.1, 1.1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.24, .22, 1.2, 12), om); e.rotation.z = Math.PI / 2; e.position.set(.6, 0, z); pl.add(e); }
  pl.add(box(.6, .06, 1.9, om, -1.9, .1, 0)); for (const z of [-.95, .95]) pl.add(box(.45, .7, .06, om, -2.05, .35, z));
  E.fire = []; const fm = new THREE.SpriteMaterial({ color: '#ff8a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  E.puffTex = tex; fm.map = tex;
  const Rf = mulberry(4); for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(fm.clone()); s.userData.r = [Rf(), Rf(), Rf()]; g.add(s); E.fire.push(s); }
  E.smoke = []; for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: '#3b3b3b', transparent: true, opacity: 0, depthWrite: false })); s.userData.r = [Rf(), Rf(), Rf()]; g.add(s); E.smoke.push(s); }
  E.light = new THREE.PointLight('#ff8a3a', 0, 60, 1.4); E.light.position.set(0, 79, 9); g.add(E.light);
  return E;
}
