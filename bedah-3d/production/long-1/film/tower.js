// Elevator tower set: 24-floor building cut at the section plane z = ZC; shaft, car, counterweight, ropes, machine room, governor, pit
import * as THREE from 'three';
import { clamp, lerp, mulberry } from '/core/lib.js';
import { mat, box, plasterMat, TEX, COL } from './world.js';

export const NF = 24, FH = 3.5, PIT = -1.6, MR = NF * FH + 1.0, MRH = 3.2;
export const SX0 = -2.4, SX1 = 1.45, SZ0 = -1.25, SZ1 = 1.25, WT = .25, ZC = SZ1 + WT;
export const BX0 = -9, BX1 = 9, BZ0 = -9, BZ1 = 5;
export const SHX = -.9, SHY = MR + 1.05, SHR = .9, CWX = -1.8, K_CW = 81, GX = 1.25, GZ = .7, GR = .2, GY = MR + .7;
export const floorY = i => i * FH;

function glassTex(lit = .25, seed = 3, pal = ['#3a5068', '#22324a', '#9aa6b2']) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const R = mulberry(seed);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
    const on = R() < lit; const gr = g.createLinearGradient(0, r * 64, 0, r * 64 + 64);
    gr.addColorStop(0, on ? '#e8c99a' : pal[0]); gr.addColorStop(1, on ? '#b58d5c' : pal[1]); g.fillStyle = gr; g.fillRect(k * 64, r * 64, 64, 64);
  }
  g.fillStyle = pal[2]; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 2, 0, 4, 256); g.fillRect(0, i * 64 - 3, 256, 6); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const HERO = ['#7fa3bf', '#4f7391', '#e4e8ec'];
const GT = [glassTex(.12, 3, HERO), glassTex(.12, 7, HERO), glassTex(.1, 11, HERO), glassTex(.2, 13), glassTex(.3, 17), glassTex(.1, 19)];
export function glassMat(w, h, k = 0, lightOn = 0) {
  const t = GT[k % 6].clone(); t.needsUpdate = true; t.repeat.set(w / 3, h / FH);
  return new THREE.MeshStandardMaterial({ color: '#ffffff', map: t, roughness: .25, metalness: .35, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: lightOn });
}
const concrete = (w, h) => plasterMat('#a8a49c', w, h);
const steel = o => mat('#aab1b8', { metalness: .85, roughness: .32, ...o });
export const STEEL = steel(), DARK = mat('#3b3f45', { metalness: .6, roughness: .45 }), ROPE = mat('#5d6166', { metalness: .9, roughness: .38 });
export const GLOW = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2, roughness: .4, transparent: true, opacity: 0, depthWrite: false });

export function makeTower(scene) {
  const back = new THREE.Group(), front = new THREE.Group(), R = {}; scene.add(back, front);
  const H = MR + MRH;
  // shaft back wall with door holes on every floor
  const bw = (x0, x1, y0, y1) => back.add(box(x1 - x0, y1 - y0, WT, [concrete(.3, y1 - y0), concrete(.3, y1 - y0), concrete(1, 1), concrete(1, 1), concrete(x1 - x0, y1 - y0), plasterMat('#e7e1d6', x1 - x0, y1 - y0)], (x0 + x1) / 2, (y0 + y1) / 2, SZ0 - WT / 2));
  bw(SX0 - WT, -.62, PIT, MR); bw(.62, SX1 + WT, PIT, MR); bw(-.62, .62, PIT, 0);
  for (let i = 0; i < NF; i++) bw(-.62, .62, floorY(i) + 2.2, i === NF - 1 ? MR : floorY(i + 1));
  for (const [a, b] of [[SX0 - WT, SX0], [SX1, SX1 + WT]]) back.add(box(b - a, MR - PIT, SZ1 - SZ0 + WT, concrete(SZ1 - SZ0, MR - PIT), (a + b) / 2, (MR + PIT) / 2, (SZ0 - WT + SZ1) / 2));
  back.add(box(SX1 - SX0 + 2 * WT, .3, SZ1 - SZ0 + WT, concrete(4, 3), (SX0 + SX1) / 2, PIT - .15, (SZ0 - WT + SZ1) / 2));
  // floor slabs around the shaft (back part) + ceiling light strips + a few columns
  const slabM = concrete(4, 1), stripM = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffe2b0', emissiveIntensity: 1.4 });
  R.strips = stripM;
  for (let i = 0; i <= NF; i++) {
    const y = i === NF ? MR : floorY(i);
    back.add(box(SX0 - WT - BX0, .3, ZC - BZ0, slabM, (BX0 + SX0 - WT) / 2, y - .15, (BZ0 + ZC) / 2));
    back.add(box(BX1 - SX1 - WT, .3, ZC - BZ0, slabM, (BX1 + SX1 + WT) / 2, y - .15, (BZ0 + ZC) / 2));
    back.add(box(SX1 - SX0 + 2 * WT, .3, SZ0 - WT - BZ0, slabM, (SX0 + SX1) / 2, y - .15, (BZ0 + SZ0 - WT) / 2));
    if (i > 0 && i < NF) for (const x of [-6, 5]) back.add(box(.08, .04, ZC - BZ0 - 1, stripM, x, y - .32, (BZ0 + ZC) / 2, { cast: false }));
  }
  for (const x of [-6.5, 5.5]) back.add(box(.45, MR, .45, concrete(.45, MR), x, MR / 2, -4));
  // facades (back part): back + sides
  back.add(box(BX1 - BX0, H, .2, glassMat(BX1 - BX0, H, 0), 0, H / 2, BZ0 - .1));
  for (const x of [BX0, BX1]) back.add(box(.2, H, ZC - BZ0, glassMat(ZC - BZ0, H, 1), x, H / 2, (BZ0 + ZC) / 2));
  // lobby finish on the ground floor: stone floor, call button, indicator
  back.add(box(BX1 - BX0, .02, SZ0 - WT - BZ0, mat('#d9d2c4', { map: TEX.tile, roughness: .3 }), 0, .01, (BZ0 + SZ0 - WT) / 2, { cast: false }));
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .02, 20), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffb36b', emissiveIntensity: 0 })); btn.rotation.x = Math.PI / 2; btn.position.set(.95, 1.15, SZ0 - WT - .01); back.add(btn, box(.14, .26, .02, STEEL, .95, 1.15, SZ0 - WT - .005)); R.btn = btn;
  // landing doors (two sliding panels per floor) + interlocks
  R.landing = [];
  for (let i = 0; i < NF; i++) {
    const y = floorY(i), L = box(.6, 2.2, .05, STEEL, -.3, y + 1.1, SZ0 - .12), Rr = box(.6, 2.2, .05, STEEL, .3, y + 1.1, SZ0 - .12);
    const lock = box(.16, .08, .08, DARK, .42, y + 2.32, SZ0 + .05), lockG = box(.18, .1, .1, GLOW('#ff7a1a'), .42, y + 2.32, SZ0 + .05, { cast: false });
    back.add(L, Rr, lock, lockG); R.landing.push({ L, R: Rr, lockG });
  }
  // rails: car (x = ±1.15) and counterweight (z = ±.42 at CWX)
  R.railG = [];
  for (const x of [-1.15, 1.15]) { back.add(box(.1, MR - PIT, .1, STEEL, x, (MR + PIT) / 2, 0)); const g = box(.14, MR - PIT, .14, GLOW('#ff7a1a'), x, (MR + PIT) / 2, 0, { cast: false }); back.add(g); R.railG.push(g); }
  for (const z of [-.42, .42]) back.add(box(.08, MR - PIT, .08, STEEL, CWX, (MR + PIT) / 2, z));
  // soil around the pit (cut faces show at the section plane)
  { const soil = mat('#ffffff', { map: TEX.soil, roughness: 1 }), y0 = PIT - .6, hh = -y0;
    back.add(box(SX0 - WT - BX0, hh, ZC - BZ0, soil, (BX0 + SX0 - WT) / 2, y0 / 2 - .3, (BZ0 + ZC) / 2), box(BX1 - SX1 - WT, hh, ZC - BZ0, soil, (BX1 + SX1 + WT) / 2, y0 / 2 - .3, (BZ0 + ZC) / 2), box(SX1 - SX0 + 2 * WT, hh, SZ0 - WT - BZ0, soil, (SX0 + SX1) / 2, y0 / 2 - .3, (BZ0 + SZ0 - WT) / 2)); }
  // pit: buffers (springs under the car, oil buffer under the counterweight) + governor tension pulley
  R.buffers = [];
  for (const x of [-.45, .45]) {
    const pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * 9 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * .16, k / 160, Math.sin(a) * .16)); }
    const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .025, 8), steel({ color: '#c9572e', metalness: .5 })); sp.position.set(x, PIT, 0); sp.scale.y = .9; back.add(sp); R.buffers.push(sp);
  }
  back.add(box(.3, 1.0, .3, mat('#d1a01b', { metalness: .4, roughness: .4 }), CWX, PIT + .5, 0));
  const tp = new THREE.Mesh(new THREE.CylinderGeometry(GR, GR, .06, 28), DARK); tp.rotation.z = Math.PI / 2; tp.position.set(GX, PIT + .55, GZ); back.add(tp);
  // governor rope (loop), with markers that travel with it
  for (const z of [GZ - GR, GZ + GR]) back.add(box(.03, GY - PIT - .55, .03, ROPE, GX, (GY + PIT + .55) / 2, z));
  R.govBeads = []; for (let i = 0; i < 40; i++) { const b = box(.05, .1, .05, mat('#f2f2f2', { emissive: '#ffffff', emissiveIntensity: .4 }), GX, 0, GZ - GR, { cast: false }); back.add(b); R.govBeads.push(b); }
  // machine room: roof slab is the last slab; room walls (back + sides), machine bed, sheave, motor, brake, governor
  const mr = new THREE.Group(); back.add(mr);
  mr.add(box(8, MRH, .2, plasterMat('#d9d4ca', 8, MRH), -.5, MR + MRH / 2, -3.2), box(.2, MRH, 4.7, plasterMat('#d9d4ca', 4, MRH), -4.5, MR + MRH / 2, -.85), box(.2, MRH, 4.7, plasterMat('#d9d4ca', 4, MRH), 3.5, MR + MRH / 2, -.85));
  mr.add(box(8.4, .2, 4.9, concrete(8, 4), -.5, MR + MRH + .1, -.85));
  mr.add(box(3.2, .35, 3, mat('#4f6b8a', { metalness: .4, roughness: .5 }), SHX, MR + .18, -.6));
  const sheave = new THREE.Group(); sheave.position.set(SHX, SHY, 0); mr.add(sheave); R.sheave = sheave;
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(SHR, SHR, .44, 48), steel({ color: '#8d959c' })); d.rotation.x = Math.PI / 2; sheave.add(d);
    for (let j = 0; j < 8; j++) { const g = new THREE.Mesh(new THREE.TorusGeometry(SHR + .005, .012, 6, 64), DARK); g.position.z = -.2 + j * .057; sheave.add(g); }
    for (let k = 0; k < 6; k++) { const s = box(.08, SHR * 1.7, .05, DARK, 0, 0, .24); s.rotation.z = k * Math.PI / 6; sheave.add(s); } }
  mr.add(box(.4, 1.0, .4, DARK, SHX, MR + .65, -.6));
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.1, 40), mat('#3f6aa0', { metalness: .5, roughness: .4 })); motor.rotation.x = Math.PI / 2; motor.position.set(SHX, SHY, -1.15); mr.add(motor); R.motor = motor;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2.2, 16), STEEL); shaft.rotation.x = Math.PI / 2; shaft.position.set(SHX, SHY, -.3); mr.add(shaft);
  // brake: drum in front of the sheave, two shoes on arms, springs pushing them closed, electromagnet on top
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .22, 40), steel({ color: '#c2c7cc' })); drum.rotation.x = Math.PI / 2; drum.position.set(SHX, SHY, .55); mr.add(drum);
  R.shoes = []; R.springs = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(SHX + s * .62, MR + .4, .55); mr.add(arm);
    arm.add(box(.08, SHY - MR - .4 + .6, .14, mat('#d1a01b', { metalness: .4, roughness: .4 }), 0, (SHY - MR - .4 + .6) / 2, 0));
    const shoe = box(.08, .5, .2, mat('#5a3b2a'), -s * .12, SHY - MR - .4, 0); arm.add(shoe); R.shoes.push({ arm, s, shoe });
    const pts = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * 6 * Math.PI * 2; pts.push(new THREE.Vector3(k / 80 * .4 * s, Math.cos(a) * .06, Math.sin(a) * .06)); }
    const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .012, 6), mat('#c9572e', { metalness: .5 })); sp.position.set(SHX + s * .7, SHY + .65, .55); mr.add(sp); R.springs.push(sp);
  }
  const magnet = box(.5, .28, .26, mat('#7b2f2f', { roughness: .5 }), SHX, SHY + .65, .55); mr.add(magnet); R.magnet = magnet;
  R.brakeG = box(1.5, 1.4, .4, GLOW('#ff7a1a'), SHX, SHY + .1, .55, { cast: false }); R.brakeG.material.opacity = 0; mr.add(R.brakeG);
  // governor: wheel (axis x) with two flyweights on springs, latch
  const gov = new THREE.Group(); gov.position.set(GX, GY, GZ); mr.add(gov); R.gov = gov;
  { const w = new THREE.Mesh(new THREE.CylinderGeometry(GR, GR, .05, 32), mat('#d1a01b', { metalness: .5, roughness: .4 })); w.rotation.z = Math.PI / 2; gov.add(w);
    R.fly = [];
    for (const s of [-1, 1]) { const fw = new THREE.Group(); gov.add(fw); const m = box(.04, .06, .14, mat('#c9572e', { metalness: .4 }), .05, 0, s * .07); fw.add(m); R.fly.push({ fw, s, m }); } }
  mr.add(box(.3, .7, .3, DARK, GX, MR + .35, GZ));
  R.govG = new THREE.Mesh(new THREE.TorusGeometry(GR + .04, .025, 8, 40), GLOW('#ff7a1a')); R.govG.rotation.y = Math.PI / 2; R.govG.position.set(GX + .03, GY, GZ); mr.add(R.govG);
  // —— front part (slides away at the cut): front facade, side facades, front slabs, front shaft wall, roof front ——
  const fslab = concrete(4, 1);
  front.add(box(BX1 - BX0, H, .2, glassMat(BX1 - BX0, H, 2), 0, H / 2, BZ1 + .1));
  for (const x of [BX0, BX1]) front.add(box(.2, H, BZ1 - ZC, glassMat(BZ1 - ZC, H, 1), x, H / 2, (BZ1 + ZC) / 2));
  for (let i = 0; i <= NF; i++) { const y = i === NF ? MR : floorY(i); front.add(box(BX1 - BX0, .3, BZ1 - ZC, fslab, 0, y - .15, (BZ1 + ZC) / 2)); }
  front.add(box(SX1 - SX0 + 2 * WT, MR - PIT, WT, concrete(4, MR), (SX0 + SX1) / 2, (MR + PIT) / 2, SZ1 + WT / 2));
  front.add(box(8.4, MRH, .2, plasterMat('#d9d4ca', 8, MRH), -.5, MR + MRH / 2, ZC + .1), box(8.4, .2, BZ1 - ZC + .2, concrete(8, 4), -.5, MR + MRH + .1, (BZ1 + ZC) / 2));
  front.add(box(BX1 - BX0, .4, BZ1 - BZ0, concrete(8, 8), 0, MR + .1, (BZ1 + BZ0) / 2));
  front.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
  R.front = front; R.back = back;

  // —— car ——
  const car = new THREE.Group(); scene.add(car); R.car = car;
  const wallM = mat('#d8cbb6', { roughness: .5 }), panelM = mat('#b9a37f', { roughness: .4, metalness: .3 });
  car.add(box(1.9, .12, 2.0, mat('#6c625a', { roughness: .6 }), 0, -.06, 0));
  car.add(box(.05, 2.4, 2.0, wallM, -.95, 1.2, 0), box(.05, 2.4, 2.0, wallM, .95, 1.2, 0), box(1.9, .06, 2.0, wallM, 0, 2.43, 0));
  car.add(box(.62, 2.4, .05, wallM, -.64, 1.2, -1.0), box(.62, 2.4, .05, wallM, .64, 1.2, -1.0), box(.66, .25, .05, wallM, 0, 2.28, -1.0));
  car.add(box(.03, 1.0, .5, panelM, .92, 1.25, -.55));
  R.alarmBtn = new THREE.Mesh(new THREE.SphereGeometry(.028, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffcc33', emissive: '#ffaa00', emissiveIntensity: 0 })); R.alarmBtn.position.set(.9, 1.05, -.55); car.add(R.alarmBtn);
  R.carLight = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff3dd', emissiveIntensity: 1.6 }); car.add(box(1.2, .02, 1.2, R.carLight, 0, 2.39, 0, { cast: false }));
  R.carPL = new THREE.PointLight('#ffe9c8', 2.2, 4.5, 1.5); R.carPL.position.set(0, 2.1, .2); car.add(R.carPL);
  R.carDoor = [box(.4, 2.1, .04, STEEL, -.2, 1.05, -.94), box(.4, 2.1, .04, STEEL, .2, 1.05, -.94)]; car.add(...R.carDoor);
  // frame: stiles, crosshead, plank, guide shoes, hitch
  for (const s of [-1, 1]) { car.add(box(.1, 3.3, .14, DARK, s * 1.03, 1.3, 0)); car.add(box(.14, .16, .16, DARK, s * 1.1, 2.85, 0), box(.14, .16, .16, DARK, s * 1.1, -.25, 0)); }
  car.add(box(2.2, .2, .18, DARK, 0, 2.95, 0), box(2.2, .2, .18, DARK, 0, -.3, 0), box(.3, .12, .3, STEEL, 0, 3.1, 0));
  // safeties: housing + two wedges per rail under the car; linkage bar + arm to the governor rope
  R.wedges = []; R.wedgeG = [];
  for (const s of [-1, 1]) {
    car.add(box(.12, .3, .32, mat('#5b6470', { metalness: .5 }), s * 1.15 + s * .1, -.4, 0));
    for (const z of [-1, 1]) { const w = box(.07, .22, .06, mat('#e0a53a', { metalness: .6, roughness: .35 }), s * 1.15, -.45, z * .12); car.add(w); R.wedges.push({ w, z }); }
    const g = box(.3, .5, .4, GLOW('#ff7a1a'), s * 1.15, -.4, 0, { cast: false }); car.add(g); R.wedgeG.push(g);
  }
  R.linkBar = box(2.5, .05, .05, mat('#e0a53a', { metalness: .5 }), .1, -.62, .25); car.add(R.linkBar);
  car.add(box(.05, .05, .3, mat('#e0a53a', { metalness: .5 }), GX - .02, -.62, .4), box(.05, 3.6, .05, mat('#e0a53a', { metalness: .5 }), GX, 1.15, GZ - GR));
  R.linkG = box(2.6, .12, .12, GLOW('#ff7a1a'), .1, -.62, .25, { cast: false }); car.add(R.linkG);
  // x-ray outline of the car (for exterior shots)
  const xr = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.1, 3.3, 2.1)), new THREE.LineBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0, depthTest: false }));
  xr.position.y = 1.4; xr.renderOrder = 10; car.add(xr); R.xray = xr;
  const xf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.3, 2.1), new THREE.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); xf.position.y = 1.4; xf.renderOrder = 9; car.add(xf); R.xrayF = xf;

  // —— counterweight ——
  const cw = new THREE.Group(); scene.add(cw); R.cw = cw;
  cw.add(box(.06, 2.6, .7, DARK, CWX - .25, 1.3, 0), box(.06, 2.6, .7, DARK, CWX + .25, 1.3, 0), box(.56, .12, .78, DARK, CWX, 2.6, 0), box(.3, .1, .3, STEEL, CWX, 2.7, 0));
  for (let k = 0; k < 14; k++) cw.add(box(.44, .15, .66, mat(k % 2 ? '#6e7378' : '#62676c', { metalness: .6, roughness: .5 }), CWX, .2 + k * .165, 0));
  R.cwG = box(.7, 2.9, .9, GLOW('#ff7a1a'), CWX, 1.35, 0, { cast: false }); cw.add(R.cwG);

  // —— hoist ropes: up to 8 per side; vertical runs are unit cylinders scaled per frame; arc over the sheave is static ——
  R.ropes = []; const NR = 8;
  for (let j = 0; j < NR; j++) {
    const z = (j - (NR - 1) / 2) * .052;
    const mk = m => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, 1, 8), m); c.castShadow = true; scene.add(c); return c; };
    const gm = GLOW('#ff7a1a');
    const r = { z, carRun: mk(ROPE), cwRun: mk(ROPE), carG: mk(gm), cwG: mk(gm), stub: mk(ROPE), top: mk(ROPE) };
    const arc = []; for (let k = 0; k <= 24; k++) { const a = Math.PI * k / 24; arc.push(new THREE.Vector3(SHX + Math.cos(a) * (SHR + .01), SHY + Math.sin(a) * (SHR + .01), z)); }
    r.arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 48, .011, 6), ROPE); scene.add(r.arc);
    r.arcG = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 48, .02, 6), gm); scene.add(r.arcG);
    for (const k of ['carG', 'cwG']) r[k].scale.x = r[k].scale.z = 1.9;
    R.ropes.push(r);
  }
  // x-ray rope line for exterior shots
  R.xrope = new THREE.Mesh(new THREE.BoxGeometry(.08, 1, .08), new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0, depthTest: false })); R.xrope.renderOrder = 10; scene.add(R.xrope);

  // —— pile of fallen cable in the pit (1945 story) ——
  { const pts = []; for (let k = 0; k <= 700; k++) { const a = k / 700 * 26 * Math.PI * 2, rr = .25 + .5 * ((k * 37 % 100) / 100); pts.push(new THREE.Vector3(Math.cos(a) * rr, (k / 700) * .5 + .03, Math.sin(a) * rr * .8)); }
    const pile = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1400, .022, 6), ROPE); pile.position.set(0, PIT, 0); pile.visible = false; scene.add(pile); R.pile = pile;
    const pg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1400, .035, 6), GLOW('#ff7a1a')); pg.position.copy(pile.position); scene.add(pg); R.pileG = pg; }

  // —— people: passengers, mechanic (added by main) ——
  // —— city around the tower ——
  const city = new THREE.Group(); scene.add(city); R.city = city;
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#6b6e73', { roughness: .95 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -.03; gnd.receiveShadow = true; city.add(gnd);
  const Rn = mulberry(21);
  for (let i = 0; i < 70; i++) {
    const x = (Rn() - .5) * 300, z = -Rn() * 260 + 60; if (z > -35 && Math.abs(x) < 70) continue;
    const w = 10 + Rn() * 14, d = 10 + Rn() * 14, h = 10 + Rn() * 40;
    city.add(box(w, h, d, glassMat(w, h, 3 + i % 3, .0), x, h / 2, z));
  }
  for (const z of [16, -24]) city.add(box(400, .02, 10, mat('#4b4e53'), 0, .0, z, { cast: false }));
  return R;
}

// per-frame placement of car, counterweight and ropes
// st: { carY, cwY, n (ropes shown), snap (0 intact | 1 snapped), recoil (0..1), glowRope, glowCW }
export function placeRig(R, st) {
  R.car.position.y = st.carY; R.cw.position.y = st.cwY;
  const carTop = st.carY + 3.16, cwTop = st.cwY + 2.75;
  R.ropes.forEach((r, j) => {
    const on = j < st.n; const set = (m, x, y0, y1) => { m.visible = on && y1 - y0 > .01; m.position.set(x, (y0 + y1) / 2, r.z); m.scale.y = Math.max(.001, y1 - y0); };
    set(r.cwRun, SHX - SHR, cwTop, SHY); r.arc.visible = on;
    if (!st.snap) { set(r.carRun, SHX + SHR, carTop, SHY); r.stub.visible = r.top.visible = false; }
    else { r.carRun.visible = false; const L = 1.4 + .6 * (j % 3) / 2; set(r.stub, SHX + SHR + (j % 2 ? .02 : -.02), carTop, carTop + L); set(r.top, SHX + SHR, lerp(carTop + L + .15, SHY - 2.5, 1 - Math.pow(1 - st.recoil, 3)), SHY); }
    const g = on ? st.glowRope * (st.only == null || st.only === j ? 1 : .0) : 0;
    r.carG.material.opacity = g; set(r.carG, SHX + SHR, carTop, st.snap ? carTop : SHY); set(r.cwG, SHX - SHR, cwTop, SHY); r.arcG.visible = on && g > .01; r.carG.visible = r.cwG.visible = on && g > .01;
    if (st.redRope) r.carG.material.color.set('#ff3b2f'), r.carG.material.emissive.set('#ff3b2f'); else r.carG.material.color.set('#ff7a1a'), r.carG.material.emissive.set('#ff7a1a');
  });
  R.cwG.material.opacity = st.glowCW || 0;
}
