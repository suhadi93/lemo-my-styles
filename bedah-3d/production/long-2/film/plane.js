// Bedah 3D long 2 — generic airliner (twin or quad), cutaway-able. Nose +x, up +y, left wing +z. Metres.
import * as THREE from 'three';
import { mat } from './world.js';

const ORANGE = '#ff7a1a';
export const gmat = (c = ORANGE, op = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
// NACA-like airfoil outline (unit chord): returns [[s, t]] going TE→upper→LE→lower→TE
function airfoil(n = 14, th = .12, camber = .03) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const u = (1 - Math.cos(Math.PI * i / n)) / 2;
    const yt = 5 * th * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4);
    const yc = camber * 4 * u * (1 - u);
    up.push([u, yc + yt]); lo.push([u, yc - yt]);
  }
  return [...up.reverse(), ...lo.slice(1)];
}
// loft airfoil sections: each {o:Vector3 leading edge, c: chord, cd: chord dir, td: thickness dir}
export function loft(secs, af = airfoil()) {
  const pos = [], idx = [], m = af.length;
  secs.forEach(s => af.forEach(([u, t]) => { const p = s.o.clone().addScaledVector(s.cd, u * s.c).addScaledVector(s.td, t * s.c); pos.push(p.x, p.y, p.z); }));
  for (let j = 0; j < secs.length - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i, b = a + 1, c = a + m, d = c + 1; idx.push(a, c, b, b, c, d); }
  // end caps (fan)
  [0, secs.length - 1].forEach((j, k) => { const base = pos.length / 3; const s = secs[j]; const ctr = s.o.clone().addScaledVector(s.cd, .4 * s.c); pos.push(ctr.x, ctr.y, ctr.z);
    for (let i = 0; i < m - 1; i++) k ? idx.push(base, j * m + i, j * m + i + 1) : idx.push(base, j * m + i + 1, j * m + i); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// lathe along x from profile [[x, r]]; half: 'near' (z>=0), 'far', or full
function latheX(prof, half, seg = 40) {
  const pts = prof.map(([x, r]) => new THREE.Vector2(Math.max(r, .001), x));
  const [ps, pl] = half === 'near' ? [-Math.PI / 2, Math.PI] : half === 'far' ? [Math.PI / 2, Math.PI] : [0, Math.PI * 2];
  const g = new THREE.LatheGeometry(pts, half ? seg / 2 : seg, ps, pl); g.rotateZ(-Math.PI / 2); return g;
}
const FUS = [[20.5, 0], [20.2, .7], [19.4, 1.3], [18, 1.75], [16, 2.0], [-9, 2.0], [-13, 1.75], [-17, 1.05], [-19.6, .35], [-20, .1]];
export const FR = 2.0;

export function makePlane(o = {}) {
  const nE = o.engines || 2, quad = nE === 4;
  const g = new THREE.Group(); const S = quad ? 1.35 : 1; g.scale.setScalar(S);
  const white = mat('#eef1f4', { roughness: .45, metalness: .1, side: THREE.DoubleSide }), grey = mat('#b9c0c8', { roughness: .5, metalness: .3 }), dark = mat('#2b3038', { roughness: .5 });
  const inner = mat('#d9d4cb', { roughness: .8, side: THREE.DoubleSide }), stripeM = mat(ORANGE, { roughness: .5 });
  // fuselage halves (near half can fade away for the cutaway)
  const far = new THREE.Mesh(latheX(FUS, 'far'), white), near = new THREE.Mesh(latheX(FUS, 'near'), white.clone());
  far.castShadow = near.castShadow = true; g.add(far, near);
  if (quad) { const hp = [[19.6, 0], [19, .9], [17, 1.6], [13, 1.75], [8, 1.6], [5, .9], [4, 0]]; const hg = new THREE.LatheGeometry(hp.map(([x, r]) => new THREE.Vector2(Math.max(r, .001), x)), 24); hg.rotateZ(-Math.PI / 2);
    const hm = new THREE.Mesh(hg, white); hm.scale.set(1, .85, .95); hm.position.y = 1.15; hm.castShadow = true; g.add(hm); g.userData.hump = hm; }
  // stripe + windows (on the near half so they leave with it, and on the far half)
  const nearDeco = new THREE.Group(); near.add(nearDeco); const farDeco = new THREE.Group(); g.add(farDeco);
  for (const [grp, sz] of [[nearDeco, 1], [farDeco, -1]]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(30, .18, .05), stripeM); st.position.set(1, -.25, sz * 1.99); grp.add(st);
    const wm = new THREE.InstancedMesh(new THREE.BoxGeometry(.28, .38, .06), dark, 40); let k = 0;
    for (let i = 0; i < 40; i++) { const x = 14 - i * .62; const m4 = new THREE.Matrix4().makeTranslation(x, .45, sz * 1.95); wm.setMatrixAt(k++, m4); } grp.add(wm);
    const cw = new THREE.Mesh(new THREE.BoxGeometry(1.1, .4, .06), dark); cw.position.set(18.6, .75, sz * 1.32); cw.rotation.y = sz * .5; grp.add(cw);
  }
  // cabin interior: floor, seats, passengers (heads), cockpit panel
  const cabin = new THREE.Group(); g.add(cabin);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(32, .08, 3.6), mat('#6d7480')); floor.position.set(0, -.7, 0); cabin.add(floor);
  const seatM = mat('#3d5a80', { roughness: .8 }), headM = mat('#c99a72', { roughness: .7 }), shirtM = mat('#8a8f99', { roughness: .8 });
  const NR = quad ? 38 : 26, seats = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .75, .48), seatM, NR * 6), heads = new THREE.InstancedMesh(new THREE.SphereGeometry(.13, 10, 8), headM, NR * 6), bods = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .42, .36), shirtM, NR * 6);
  let k = 0; const m4 = new THREE.Matrix4();
  for (let r = 0; r < NR; r++) for (const z of [-1.45, -.95, -.45, .45, .95, 1.45]) {
    const x = 14 - r * (quad ? .74 : .95) * (quad ? 1 : 1) - (quad ? 0 : 0);
    m4.makeTranslation(x, -.3, z); seats.setMatrixAt(k, m4); m4.makeTranslation(x + .12, .22, z); heads.setMatrixAt(k, m4); m4.makeTranslation(x + .08, -.08, z); bods.setMatrixAt(k, m4); k++;
  }
  cabin.add(seats, heads, bods);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(.4, .6, 2.2), mat("#3a3f47", { roughness: .6 })); panel.position.set(18.3, .15, 0); cabin.add(panel);
  const scrM = new THREE.MeshStandardMaterial({ color: '#0a1420', emissive: '#4aa3ff', emissiveIntensity: 1.4 });
  for (const z of [-.75, -.25, .25, .75]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.05, .3, .4), scrM); s.position.set(18.08, .25, z); cabin.add(s); }
  const cabinL = new THREE.PointLight('#ffe9cf', 0, 30, 1.2); cabinL.position.set(2, .9, 0); cabin.add(cabinL);
  // wings
  const wy = -1.1, wx = 2.5, span = 17, sweep = Math.tan(27 * Math.PI / 180), dih = Math.tan(5 * Math.PI / 180);
  const wingSecs = sz => [0, 1].map(f => { const z = FR * .6 + f * (span - FR * .6), c = 7.2 - 5.2 * f; return { o: new THREE.Vector3(wx - sweep * (z - 1.2), wy + dih * (z - 1.2), sz * z), c, cd: new THREE.Vector3(-1, 0, 0), td: new THREE.Vector3(0, 1, 0) }; });
  const wingL = new THREE.Mesh(loft(wingSecs(1)), white), wingR = new THREE.Mesh(loft(wingSecs(-1).reverse()), white); wingL.castShadow = wingR.castShadow = true; g.add(wingL, wingR);
  const wingAt = (z) => { const az = Math.abs(z), f = (az - 1.2) / (span - 1.2); return { x: wx - sweep * (az - 1.2), y: wy + dih * (az - 1.2), c: 7.2 - 5.2 * f }; };
  // fuel tanks (glow inside the wings, level = 0..1)
  const fuel = [1, -1].map(sz => { const w = wingAt(6); const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, .5, 9), gmat('#3fa9ff', 0)); m.position.set(w.x - 2.6, w.y + .05, sz * 6.5); m.rotation.y = sz * .45; g.add(m); return m; });
  // tail: fin + stabilizers (+ rudder/elevator glow)
  const fin = new THREE.Mesh(loft([0, 1].map(f => ({ o: new THREE.Vector3(-12.5 - 6.5 * f, 1.4 + 7 * f, 0), c: 6 - 3.2 * f, cd: new THREE.Vector3(-1, 0, 0), td: new THREE.Vector3(0, 0, 1) })), airfoil(10, .1, 0)), white); g.add(fin);
  const stab = [1, -1].map(sz => new THREE.Mesh(loft((sz > 0 ? [0, 1] : [1, 0]).map(f => ({ o: new THREE.Vector3(-15 - 3.2 * f, .5 + .5 * f, sz * (.8 + 6 * f)), c: 3.6 - 2 * f, cd: new THREE.Vector3(-1, 0, 0), td: new THREE.Vector3(0, 1, 0) })), airfoil(10, .1, 0)), white)); g.add(...stab);
  const finStripe = new THREE.Mesh(new THREE.BoxGeometry(3, .5, .42), stripeM); finStripe.position.set(-17.2, 6.6, 0); finStripe.rotation.z = .75; g.add(finStripe);
  const ctrlG = [];
  { const r = new THREE.Mesh(new THREE.BoxGeometry(1.0, 6.2, .5), gmat()); r.position.set(-18.4, 5, 0); r.rotation.z = .73; g.add(r); ctrlG.push(r);
    for (const sz of [1, -1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.8, .3, 5.8), gmat()); e.position.set(-18.2, .9, sz * 3.9); e.rotation.y = sz * .5; g.add(e); ctrlG.push(e);
      const w = wingAt(13); const a = new THREE.Mesh(new THREE.BoxGeometry(.8, .25, 4.5), gmat()); a.position.set(w.x - w.c + .3, w.y + .1, sz * 13.5); a.rotation.y = sz * .45; g.add(a); ctrlG.push(a); } }
  // engines
  const engZ = quad ? [6.2, 11.4] : [5.6];
  const engines = [];
  for (const sz of [1, -1]) for (const ez of engZ) {
    const w = wingAt(ez), e = new THREE.Group(); e.position.set(w.x + 1.6, w.y - 1.35, sz * ez); g.add(e);
    const L = 4.6, R = 1.05;
    const nac = [[0, R * .92], [.3, R], [2.6, R * .98], [L - .4, R * .7], [L, R * .5]].map(([x, r]) => [-x, r]);
    const nf = new THREE.Mesh(latheX(nac, 'far'), white), nn = new THREE.Mesh(latheX(nac, 'near'), white.clone()); e.add(nf, nn);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R * .95, .07, 8, 40), grey); lip.rotation.y = Math.PI / 2; e.add(lip);
    const fan = new THREE.Group(); fan.position.x = -.45; e.add(fan);
    const spin = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 20), mat('#cfd5dc', { metalness: .5, roughness: .3 })); spin.rotation.z = -Math.PI / 2; spin.position.x = .25; fan.add(spin);
    for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, R * .62, .24), mat('#9aa3ad', { metalness: .6, roughness: .35 })); const a = i / 18 * Math.PI * 2; b.position.set(0, Math.cos(a) * R * .5, Math.sin(a) * R * .5); b.rotation.x = -a; b.rotateY(.5); fan.add(b); }
    // core: compressor (grey), combustor (glow), turbine
    const core = new THREE.Mesh(new THREE.CylinderGeometry(.5, .42, 2.6, 20), grey); core.rotation.z = Math.PI / 2; core.position.x = -2.2; e.add(core);
    const burn = new THREE.Mesh(new THREE.CylinderGeometry(.53, .53, .7, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#331a0a', emissive: '#ff6a1a', emissiveIntensity: 0, side: THREE.DoubleSide })); burn.rotation.z = Math.PI / 2; burn.position.x = -2.3; e.add(burn);
    const ash = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .6, 20), new THREE.MeshStandardMaterial({ color: '#3a3a3a', emissive: '#ff4a10', emissiveIntensity: 0, transparent: true, opacity: 0, roughness: 1 })); ash.rotation.z = Math.PI / 2; ash.position.x = -3.1; ash.scale.set(1.12, 1, 1.12); e.add(ash);
    const exh = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.2, 20), grey); exh.rotation.z = Math.PI / 2; exh.position.x = -L - .3; e.add(exh);
    const flame = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), gmat('#ff8a3a', 0)); flame.rotation.y = -Math.PI / 2; flame.position.x = -L + .02; e.add(flame);
    const gen = new THREE.Mesh(new THREE.BoxGeometry(.6, .4, .4), mat('#5a6370')); gen.position.set(-1.6, -.75, 0); e.add(gen);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 14), gmat()); glow.position.x = -2.2; e.add(glow);
    const pyl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, .3), white); pyl.position.set(-1.6, .95, 0); e.add(pyl);
    engines.push({ e, fan, burn, ash, flame, glow, near: nn, side: sz, rot: 0 });
  }
  // APU in the tail cone + RAT in the belly
  const apu = new THREE.Mesh(new THREE.BoxGeometry(1.4, .7, .7), mat('#5a6370')); apu.position.set(-17.8, .25, 0); g.add(apu);
  const apuG = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), gmat()); apuG.position.copy(apu.position); g.add(apuG);
  const apuEx = new THREE.Mesh(new THREE.CircleGeometry(.18, 16), gmat('#ffb36b', 0)); apuEx.rotation.y = -Math.PI / 2; apuEx.position.set(-20.02, .25, 0); g.add(apuEx);
  const ratPivot = new THREE.Group(); ratPivot.position.set(1.2, -2.0, -.9); ratPivot.scale.setScalar(1.5); g.add(ratPivot);
  const ratArm = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.4, .12), grey); ratArm.position.y = -.7; ratPivot.add(ratArm);
  const ratProp = new THREE.Group(); ratProp.position.y = -1.4; ratPivot.add(ratProp);
  ratProp.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), grey)));
  for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.04, .75, .16), mat('#e9edf1', { metalness: .3 })); b.position.y = s * .38; b.rotation.y = .4; ratProp.add(b); }
  const ratG = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 12), gmat()); ratG.position.set(1.2, -4.0, -.9); g.add(ratG);
  const ratDoor = new THREE.Mesh(new THREE.BoxGeometry(1.0, .05, .5), white); ratDoor.position.set(1.2, -1.97, -.9); g.add(ratDoor);
  // landing gear
  const gear = new THREE.Group(); g.add(gear); const tyre = mat('#1d1f22', { roughness: .9 });
  const wheel = () => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .35, 18), tyre); w.rotation.x = Math.PI / 2; return w; };
  const mains = [1, -1].map(sz => { const m = new THREE.Group(); m.position.set(.2, -2.0, sz * 3.6); const leg = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 2.0, 10), grey); leg.position.y = -1; m.add(leg);
    for (const dz of [-.3, .3]) { const w = wheel(); w.position.set(0, -2.0, dz); m.add(w); } gear.add(m); return m; });
  const nose = new THREE.Group(); nose.position.set(15.5, -1.8, 0); { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1.7, 10), grey); leg.position.y = -.85; nose.add(leg); for (const dz of [-.2, .2]) { const w = wheel(); w.scale.setScalar(.7); w.position.set(0, -1.75, dz); nose.add(w); } } gear.add(nose);
  // highlight glows (wings, engines)
  const wingG = [1, -1].map(sz => { const w = wingAt(9); const m = new THREE.Mesh(new THREE.BoxGeometry(5.5, .6, 15), gmat()); m.position.set(w.x - 1.6, w.y + .3, sz * 9); m.rotation.y = sz * .43; g.add(m); return m; });
  const cockG = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), gmat()); cockG.position.set(18.2, .4, 0); g.add(cockG);
  const cabinG = new THREE.Mesh(new THREE.BoxGeometry(30, 1.2, 3.4), gmat('#ffb36b')); cabinG.position.set(0, -.1, 0); g.add(cabinG);
  return { g, S, near, nearDeco, far, cabin, cabinL, heads, engines, apu, apuG, apuEx, ratPivot, ratProp, ratG, ratDoor, gear, mains, nose, fuel, ctrlG, wingG, cockG, cabinG, quad, white };
}

// per-frame pose: s = {eng:[0..1 running], fan:[rpm 0..1], cut:0..1, engCut, rat:0..1, apu:0..1, gear:0..1, noseUp, ash:[0..1], ashGlow, fuel:0..1, glows:{...}}
export function posePlane(P, s, dt, t) {
  const cut = s.cut || 0; if (P.g.userData.hump) P.g.userData.hump.visible = cut < .3;
  P.near.visible = cut < .999; P.nearDeco.visible = cut < .5;
  P.near.material.transparent = cut > 0; P.near.material.opacity = 1 - cut; P.near.material.depthWrite = cut < .3;
  P.cabin.visible = cut > 0 || s.showCabin; P.cabinL.intensity = 6 * (s.cabinLight ?? 1) * (cut > 0 ? 1 : 0);
  P.engines.forEach((E, i) => {
    const run = s.eng?.[i] ?? 1, fan = s.fan?.[i] ?? (.15 + .85 * run);
    E.rot += dt * fan * 40; E.fan.rotation.x = E.rot;
    E.burn.material.emissiveIntensity = 3.5 * run * (s.engCut ? 1 : .0) + (s.spark?.[i] || 0) * 6;
    E.flame.material.opacity = .55 * run * (s.exhaust ?? 1);
    E.near.visible = !s.engCut;
    const a = s.ash?.[i] || 0; E.ash.material.opacity = a > 0 ? Math.min(1, a * 1.4) : 0; E.ash.material.emissiveIntensity = (s.ashHot ?? 1) * 2.2 * a; E.ash.scale.set(1.0 + .14 * a, 1, 1.0 + .14 * a);
    E.ash.visible = a > .01;
    E.glow.material.opacity = (s.engGlow?.[i] ?? s.engGlowAll ?? 0) * .2;
  });
  P.apuG.material.opacity = .25 * (s.apuGlow || 0); P.apuEx.material.opacity = .9 * (s.apu || 0);
  const rat = s.rat || 0; P.ratPivot.rotation.z = -(1 - rat) * 1.45; P.ratPivot.visible = rat > .01; P.ratDoor.position.y = -1.97 - .15 * Math.min(1, rat * 4);
  P.ratProp.rotation.y += dt * 30 * rat; P.ratG.material.opacity = .22 * (s.ratGlow || 0);
  const gr = s.gear ?? 0; P.gear.visible = gr > .01; P.gear.scale.y = Math.max(.01, gr);
  P.nose.rotation.z = (s.noseCollapse || 0) * 1.3;
  P.fuel.forEach(f => { f.material.opacity = .55 * (s.fuelShow || 0); f.scale.y = Math.max(.02, s.fuel ?? 1); f.position.y = -1.1 + Math.tan(5 * Math.PI / 180) * 5 + .05 - .25 * (1 - (s.fuel ?? 1)); });
  P.ctrlG.forEach(c => c.material.opacity = .45 * (s.ctrlGlow || 0));
  P.wingG.forEach(w => w.material.opacity = .3 * (s.wingGlow || 0));
  P.cockG.material.opacity = .18 * (s.cockGlow || 0); P.cabinG.material.opacity = .22 * (s.cabinGlow || 0);
}
