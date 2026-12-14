// Bedah 3D long 3 — submarine (cutaway, ballast tanks, compartments, 3-piece break), Titan submersible, rescue chamber, ships. Bow +x, up +y, near side +z. Metres.
import * as THREE from 'three';
import { mat } from './world.js';
import { mulberry, clamp, lerp } from '/core/lib.js';

export const gmat = (c = '#ff7a1a', op = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function latheX(prof, half, seg = 48) {
  const pts = prof.map(([x, r]) => new THREE.Vector2(Math.max(r, .001), x));
  const [ps, pl] = half === 'near' ? [-Math.PI / 2, Math.PI] : half === 'far' ? [Math.PI / 2, Math.PI] : [0, Math.PI * 2];
  const g = new THREE.LatheGeometry(pts, half ? seg / 2 : seg, ps, pl); g.rotateZ(-Math.PI / 2); return g;
}
const sample = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const x = lerp(a, b, i / n); return [x, f(x)]; });

// —— military submarine ——
export function makeSub(o = {}) {
  const L = o.L || 76, R = o.R || 5, Rp = R * .8, H = L / 2;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const hullCol = o.col || '#2b3038';
  const rOut = x => { const u = x / H; if (u > .8) return R * Math.sqrt(Math.max(0, 1 - ((u - .8) / .2) ** 2)); if (u < -.42) return R * (1 - .92 * ((-.42 - u) / .58) ** 1.7); return R; };
  const pA = -.34 * L, pB = .38 * L;
  const rPh = x => { const d = Math.min(x - pA, pB - x); return d <= 0 ? 0 : Rp * Math.sqrt(Math.max(0, 1 - (Math.max(0, 2.4 - d) / 2.4) ** 2)); };
  const XB = [-H, -.12 * L, .18 * L, H];
  const farM = mat(hullCol, { roughness: .5, metalness: .35, side: THREE.DoubleSide });
  const inM = mat('#aab3bc', { roughness: .7, metalness: .2, side: THREE.DoubleSide });
  const phM = mat('#c9ced3', { roughness: .45, metalness: .45, side: THREE.DoubleSide, emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: 0 });
  const segs = [], nearMs = [];
  for (let k = 0; k < 3; k++) {
    const sg = new THREE.Group(); body.add(sg); segs.push(sg);
    const a = XB[k], b = XB[k + 1];
    const nm = mat(hullCol, { roughness: .5, metalness: .35, side: THREE.DoubleSide }); nearMs.push(nm);
    const n = new THREE.Mesh(latheX(sample(rOut, a, b, 40), 'near'), nm), f = new THREE.Mesh(latheX(sample(rOut, a, b, 40), 'far'), farM);
    n.castShadow = f.castShadow = true; n.receiveShadow = f.receiveShadow = true; sg.add(n, f); sg.userData.near = n;
    const pa = Math.max(a, pA), pb = Math.min(b, pB);
    if (pb > pa) { const pf = new THREE.Mesh(latheX(sample(rPh, pa, pb, 40), 'far', 40), phM); pf.receiveShadow = true; sg.add(pf); sg.userData.phFar = pf;
      const pn = new THREE.Mesh(latheX(sample(rPh, pa, pb, 40), 'near', 40), phM); sg.add(pn); sg.userData.phNear = pn; }
  }
  const segOf = x => x < XB[1] ? 0 : x < XB[2] ? 1 : 2;
  const addTo = (x, m) => { segs[segOf(x)].add(m); return m; };
  // decks + bulkheads (far half) + compartments
  const BH = [-.34, -.2, -.05, .1, .24, .38].map(f => f * L);
  const comps = BH.slice(0, -1).map((x, i) => [x, BH[i + 1]]);
  for (let i = 1; i < BH.length - 1; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, Rp * 1.9, Rp * .98), inM); b.position.set(BH[i], 0, -Rp * .49); addTo(BH[i] + .01, b); }
  comps.forEach(([a, b]) => { const d = new THREE.Mesh(new THREE.BoxGeometry(b - a - .3, .2, Rp * 1.7), mat('#6d747c', { roughness: .8 })); d.position.set((a + b) / 2, -Rp * .42, -0.05); d.receiveShadow = true; addTo((a + b) / 2, d); });
  // flood water per compartment (clipped by a plane in segment space)
  const floodPlanes = [], floods = comps.map(([a, b], i) => {
    const wm = new THREE.MeshStandardMaterial({ color: '#2f8fd8', transparent: true, opacity: .62, roughness: .1, side: THREE.DoubleSide, emissive: '#0a3a6a', emissiveIntensity: .6, depthWrite: false });
    const pl = new THREE.Plane(V(0, -1, 0), 0); wm.clippingPlanes = [pl]; floodPlanes.push(pl);
    const m = new THREE.Mesh(latheX(sample(x => rPh(x) * .97, a + .2, b - .2, 6), 'far', 24), wm); m.visible = false; addTo((a + b) / 2, m); m.userData.loc = new THREE.Plane(V(0, -1, 0), 0); return m; });
  // ballast tanks (fore + aft): shell glow + water fill
  const tanks = [[pB + .3, .46 * L], [-.44 * L, pA - .3]].map(([a, b]) => {
    const shell = new THREE.Mesh(latheX(sample(x => rOut(x) * .93, a, b, 10), null, 32), new THREE.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    const wm = new THREE.MeshStandardMaterial({ color: '#2f8fd8', transparent: true, opacity: .75, roughness: .1, side: THREE.DoubleSide, emissive: '#0a3a6a', emissiveIntensity: .8, depthWrite: false });
    const pl = new THREE.Plane(V(0, -1, 0), 0); wm.clippingPlanes = [pl];
    const w = new THREE.Mesh(latheX(sample(x => rOut(x) * .9, a + .2, b - .2, 10), 'far', 24), wm);
    addTo((a + b) / 2, shell); addTo((a + b) / 2, w); return { shell, w, pl, a, b }; });
  // sail + planes + tail + prop
  const sailS = new THREE.Shape(); sailS.moveTo(-5, 0); sailS.bezierCurveTo(-5, 1.3, 2, 1.4, 5, 0); sailS.bezierCurveTo(2, -1.4, -5, -1.3, -5, 0);
  const sail = new THREE.Mesh(new THREE.ExtrudeGeometry(sailS, { depth: 6.5, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, curveSegments: 16 }), farM); sail.rotation.x = -Math.PI / 2; sail.position.set(.2 * L, R - .8, 0); sail.castShadow = true; addTo(.2 * L, sail);
  const sp = new THREE.Mesh(new THREE.BoxGeometry(3, .25, 9), farM); sp.position.set(.2 * L + 1, R + 3.4, 0); addTo(.2 * L, sp);
  const finS = new THREE.Shape(); finS.moveTo(0, 0); finS.lineTo(5, 0); finS.lineTo(3.4, 5); finS.lineTo(1.4, 5); finS.lineTo(0, 0);
  const finG = new THREE.ExtrudeGeometry(finS, { depth: .3, bevelEnabled: false }); finG.translate(0, 0, -.15);
  const tail = new THREE.Group(); tail.position.set(-.43 * L, 0, 0); segs[0].add(tail);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(finG, farM); f.rotation.x = i * Math.PI / 2; f.position.x = -3; tail.add(f); f.castShadow = true; }
  const prop = new THREE.Group(); prop.position.set(-H + .4, 0, 0); segs[0].add(prop);
  const hub = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.6, 16), mat('#6b5a3a', { metalness: .7, roughness: .35 })); hub.rotation.z = Math.PI / 2; hub.position.x = -.8; prop.add(hub);
  for (let i = 0; i < 7; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(.5, 2.4, .12), mat('#a8854a', { metalness: .8, roughness: .3 })); bl.geometry.translate(0, 1.3, 0); bl.rotation.set(.5, 0, 0); const p = new THREE.Group(); p.rotation.x = i / 7 * Math.PI * 2; p.add(bl); prop.add(p); }
  // hatches
  const hatches = [.3 * L, -.28 * L].map(x => { const h = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .5, 24), mat('#3b424b', { metalness: .5, roughness: .4 })); h.position.set(x, rOut(x) + .1, 0); addTo(x, h); return h; });
  // reactor + pipes + O2
  const reactor = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 3.4, 24), mat('#d9dde2', { metalness: .4, roughness: .4, emissive: new THREE.Color('#4fd1ff'), emissiveIntensity: 0 })); reactor.position.set(-.13 * L, -Rp * .42 + 1.8, -Rp * .45); addTo(-.13 * L, reactor);
  const reactG = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), gmat('#4fd1ff')); reactG.position.copy(reactor.position); addTo(-.13 * L, reactG);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, comps[0][1] - comps[0][0] - 1, 10), mat('#b87333', { metalness: .6, roughness: .4 })); pipe.rotation.z = Math.PI / 2; pipe.position.set((comps[0][0] + comps[0][1]) / 2, Rp * .55, -Rp * .5); addTo(pipe.position.x, pipe);
  const airLine = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, L * .7, 8), mat('#8c939b', { metalness: .6 })); airLine.rotation.z = Math.PI / 2; airLine.position.set(0, Rp * .7, -Rp * .35); body.add(airLine);
  const iceG = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), gmat('#9fe6ff')); iceG.position.set(.05 * L, Rp * .7, -Rp * .35); body.add(iceG);
  const o2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), mat('#e6eaee', { emissive: new THREE.Color('#4fd1ff'), emissiveIntensity: 0 })); o2.position.set(.03 * L, -Rp * .42 + 1.2, -Rp * .5); addTo(o2.position.x, o2);
  const co2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), mat('#e6eaee', { emissive: new THREE.Color('#9dff8a'), emissiveIntensity: 0 })); co2.position.set(.07 * L, -Rp * .42 + 1.2, -Rp * .5); addTo(co2.position.x, co2);
  // torpedo room glow (bow) + weld seam
  const bowG = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 14), gmat('#ff8a2a')); bowG.position.set(.33 * L, 0, 0); addTo(.33 * L, bowG);
  const weld = new THREE.Mesh(new THREE.TorusGeometry(Rp * 1.01, .12, 8, 48, Math.PI), gmat('#ff3a1a')); weld.rotation.y = Math.PI / 2; weld.rotation.z = Math.PI / 2; weld.position.set(-.02 * L, 0, 0); weld.scale.set(1, 1, 1); addTo(-.02 * L, weld);
  // crew (instanced): 12 slots per compartment
  const PER = 12, NC = PER * comps.length, R0 = mulberry(31);
  const bodyM = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.24, .95, 4, 10), mat('#3f5f86', { roughness: .9 }), NC);
  const headM = new THREE.InstancedMesh(new THREE.SphereGeometry(.15, 14, 10), mat('#c99a72', { roughness: .6 }), NC);
  bodyM.castShadow = headM.castShadow = true; body.add(bodyM, headM);
  const slots = []; comps.forEach(([a, b], ci) => { for (let j = 0; j < PER; j++) { const sit = R0() < .45; slots.push({ ci, x: a + .8 + R0() * (b - a - 1.6), z: -Rp * (.12 + R0() * .55), sit, ry: R0() * 6 }); } });
  const crewState = { key: '' };
  function setCrew(counts) { const key = counts.join(','); if (key === crewState.key) return; crewState.key = key; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), dy = -Rp * .42 + .1;
    const used = comps.map(() => 0);
    slots.forEach((s, i) => { const on = used[s.ci]++ < (counts[s.ci] || 0); const sc = on ? 1 : 0; const y = s.sit ? dy + .75 : dy + .73;
      m4.compose(V(s.x, y, s.z), q.setFromEuler(new THREE.Euler(0, s.ry, 0)), V(sc, s.sit ? .75 : 1, sc)); bodyM.setMatrixAt(i, m4);
      m4.compose(V(s.x, y + (s.sit ? .63 : .78), s.z), q, V(sc, sc, sc)); headM.setMatrixAt(i, m4); });
    bodyM.instanceMatrix.needsUpdate = headM.instanceMatrix.needsUpdate = true; }
  setCrew([0, 0, 0, 0, 0]);
  // bow light
  const spot = new THREE.SpotLight('#dfefff', 0, 160, .5, .5, 1.2); spot.position.set(H - 2, 0, 0); spot.target.position.set(H + 40, -12, 0); g.add(spot, spot.target);
  const cabL = new THREE.PointLight('#ffe6c0', 0, L, 1.2); cabL.position.set(0, Rp * .5, -Rp * .2); body.add(cabL);
  return { g, body, segs, nearMs, phM, farM, floods, floodPlanes, tanks, prop, reactor, reactG, iceG, o2, co2, bowG, weld, hatches, setCrew, spot, cabL, comps, L, R, Rp, H, pipe };
}
const BRK = [[-9, -2.5, 3, .25, .4, .1], [0, -.5, 0, 0, -.15, 0], [11, -1.5, -4, -.3, -.5, -.08]];
export function poseSub(S, s, dt, t) {
  const cut = s.cut || 0;
  S.segs.forEach((sg, k) => { const n = sg.userData.near; n.visible = cut < .999; S.nearMs[k].transparent = cut > 0; S.nearMs[k].opacity = 1 - cut; S.nearMs[k].depthWrite = cut < .3;
    if (sg.userData.phNear) sg.userData.phNear.visible = cut < .5 && !!s.showPh;
    const b = s.brk || 0, P = BRK[k]; sg.position.set(P[0] * b, P[1] * b, P[2] * b); sg.rotation.set(P[5] * b, P[4] * b, P[3] * b); sg.updateMatrixWorld(); });
  S.phM.emissiveIntensity = (s.phGlow || 0) * 1.6;
  S.spinA = (S.spinA || 0) + dt * 6 * (s.prop ?? 1); S.prop.rotation.x = S.spinA;
  S.reactor.material.emissiveIntensity = (s.reactor ?? 0) * 1.2; S.reactG.material.opacity = (s.reactor ?? 0) * .22;
  S.iceG.material.opacity = (s.ice || 0) * .55; S.o2.material.emissiveIntensity = (s.o2 || 0) * 1.5; S.co2.material.emissiveIntensity = (s.o2 || 0) * 1.5;
  S.bowG.material.opacity = (s.bowFire || 0) * .7; S.bowG.scale.setScalar(.6 + (s.bowFire || 0) * .8 + Math.sin(t * 40) * .05 * (s.bowFire || 0));
  S.weld.material.opacity = (s.weld || 0) * .9;
  S.hatches.forEach((h, i) => { h.material.emissive = h.material.emissive || new THREE.Color(); });
  // flood water levels (0..1 of pressure hull height) per compartment
  const fl = s.flood || [];
  S.floods.forEach((m, i) => { const f = fl[i] || 0; m.visible = f > 0 && cut > .3; if (!m.visible) return; const sg = m.parent; const lvl = -S.Rp + f * 2 * S.Rp; const pl = S.floodPlanes[i]; pl.normal.set(0, -1, 0); pl.constant = lvl; pl.applyMatrix4(sg.matrixWorld); });
  const tk = s.tank ?? [0, 0]; const tg = s.tankGlow || 0;
  S.tanks.forEach((T, i) => { const f = tk[i] ?? tk[0]; T.w.visible = f > .01 && cut > .3; const lvl = -S.R + f * 2 * S.R; T.pl.normal.set(0, -1, 0); T.pl.constant = lvl; T.pl.applyMatrix4(T.w.parent.matrixWorld); T.shell.material.opacity = tg * .28; });
  S.setCrew(s.crew || [0, 0, 0, 0, 0]);
  S.spot.intensity = (s.light || 0) * 400; S.cabL.intensity = (s.cabin ?? (cut > 0 ? 1 : 0)) * 22;
  const k = s.implode || 0; S.body.scale.set(1 - .3 * k, 1 - .88 * k * (1 + .2 * Math.sin(k * 30)), 1 - .9 * k);
}

// —— Titan-style carbon-fibre submersible (generic) ——
export function makeTitan() {
  const g = new THREE.Group(); const R0 = mulberry(5);
  const cw = document.createElement('canvas'); cw.width = cw.height = 256; const c = cw.getContext('2d'); c.fillStyle = '#16181b'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 8) for (let j = 0; j < 256; j += 8) { c.fillStyle = ((i + j) / 8) % 2 ? '#24272c' : '#1b1d21'; c.fillRect(i, j, 8, 8); }
  const weave = new THREE.CanvasTexture(cw); weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(6, 3); weave.colorSpace = THREE.SRGBColorSpace;
  const ck = document.createElement('canvas'); ck.width = 512; ck.height = 256; const k = ck.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, 512, 256); k.strokeStyle = '#fff'; k.lineWidth = 3;
  for (let i = 0; i < 14; i++) { let x = R0() * 512, y = R0() * 256; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (R0() - .3) * 40; y += (R0() - .5) * 30; k.lineTo(x, y); } k.stroke(); }
  const crackT = new THREE.CanvasTexture(ck);
  const carbon = mat('#ffffff', { map: weave, roughness: .35, metalness: .2, side: THREE.DoubleSide, emissive: new THREE.Color('#ff3a1a'), emissiveMap: crackT, emissiveIntensity: 0 });
  const cylN = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 40, 1, true, 0, Math.PI), carbon); cylN.rotation.z = Math.PI / 2;
  const cylF = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 40, 1, true, Math.PI, Math.PI), carbon); cylF.rotation.z = Math.PI / 2;
  const ti = mat('#b8bec6', { metalness: .8, roughness: .3 });
  const rings = [1.6, -1.6].map(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, .09, 10, 40), ti); r.rotation.y = Math.PI / 2; r.position.x = x; return r; });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2f2ee', { roughness: .4 })); dome.rotation.z = Math.PI / 2; dome.position.x = -1.6; dome.scale.y = .5;
  const view = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#9fc7e6', roughness: .05, transmission: .0, transparent: true, opacity: .45, metalness: .1 })); view.rotation.z = -Math.PI / 2; view.position.x = 1.6; view.scale.y = .55;
  const fairM = mat('#f0f0ea', { roughness: .5, side: THREE.DoubleSide });
  const fair = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.0, 32, 1, true, -Math.PI * .3, Math.PI * .6), fairM); fair.rotation.z = Math.PI / 2; fair.position.x = -1.5;
  const cowl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 2.5), fairM); cowl.position.x = -3.3;
  const skid = [1, -1].map(z => { const s = new THREE.Mesh(new THREE.BoxGeometry(6.4, .25, .3), mat('#3a3d42')); s.position.set(-.5, -1.25, z * .9); return s; });
  const thr = [[-4.5, .5, 1.1], [-4.5, .5, -1.1], [-4.5, -.6, 1.1], [-4.5, -.6, -1.1]].map(p => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .7, 16, 1, true), mat('#2a2c30', { side: THREE.DoubleSide })); m.rotation.z = Math.PI / 2; m.position.set(...p); return m; });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff7e0', toneMapped: false })); lamp.position.set(1.8, .75, 0);
  g.add(cylN, cylF, ...rings, dome, view, fair, cowl, ...skid, ...thr, lamp);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const spot = new THREE.SpotLight('#eaf3ff', 0, 90, .55, .6, 1.3); spot.position.set(2, .6, 0); spot.target.position.set(30, -8, 0); g.add(spot, spot.target);
  const inL = new THREE.PointLight('#ffd9a0', 0, 6, 1.5); inL.position.set(0, .2, 0); g.add(inL);
  return { g, cylN, fair, carbon, spot, inL, parts: [cylN, cylF, ...rings, dome, view, fair, cowl, ...skid, ...thr, lamp] };
}
export function poseTitan(T, s) { const cut = s.cut || 0; T.cylN.visible = cut < .5; T.fair.visible = cut < .5 && !s.bare; T.carbon.emissiveIntensity = (s.crack || 0) * 2.2; T.spot.intensity = (s.light ?? 1) * 120; T.inL.intensity = cut > .5 ? 3 : 0;
  const k = s.implode || 0; T.g.scale.set(1 - .2 * k, 1 - .9 * k, 1 - .9 * k); }

// —— McCann-style rescue chamber (diving bell) ——
export function makeBell() {
  const g = new THREE.Group(); const m = mat('#d8d2c2', { roughness: .55, metalness: .25 }), d = mat('#3b3f45', { metalness: .4 });
  const lo = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 2.0, 28), d); lo.position.y = 1.0;
  const up = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 2.6, 28), m); up.position.y = 3.3;
  const top = new THREE.Mesh(new THREE.SphereGeometry(2.0, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); top.position.y = 4.6; top.scale.y = .5;
  const band = new THREE.Mesh(new THREE.TorusGeometry(2.02, .08, 8, 40), mat('#ff7a1a', { emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: .4 })); band.rotation.x = Math.PI / 2; band.position.y = 3.3;
  g.add(lo, up, top, band); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
// —— surface ship ——
export function makeShip(len = 60, col = '#41474f') {
  const g = new THREE.Group(); const w = len * .16;
  const s = new THREE.Shape(); s.moveTo(-len / 2, -w / 2); s.lineTo(len * .3, -w / 2); s.quadraticCurveTo(len * .5, -w * .1, len * .5, 0); s.quadraticCurveTo(len * .5, w * .1, len * .3, w / 2); s.lineTo(-len / 2, w / 2); s.lineTo(-len / 2, -w / 2);
  const hullG = new THREE.ExtrudeGeometry(s, { depth: len * .09, bevelEnabled: false }); hullG.rotateX(-Math.PI / 2); hullG.translate(0, -len * .045, 0);
  const hull = new THREE.Mesh(hullG, mat(col, { roughness: .6 })); const red = new THREE.Mesh(hullG, mat('#8a2b22')); red.scale.set(1.002, .5, 1.002); red.position.y = -len * .023;
  const sup = new THREE.Mesh(new THREE.BoxGeometry(len * .22, len * .09, w * .7), mat('#e9ebee')); sup.position.set(-len * .05, len * .09, 0);
  const sup2 = new THREE.Mesh(new THREE.BoxGeometry(len * .12, len * .06, w * .55), mat('#e9ebee')); sup2.position.set(-len * .05, len * .165, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, len * .18, 8), mat('#c9ccd0')); mast.position.set(-len * .05, len * .27, 0);
  const crane = new THREE.Mesh(new THREE.BoxGeometry(len * .25, .8, .8), mat('#ffb21a')); crane.position.set(-len * .34, len * .14, 0); crane.rotation.z = .5;
  g.add(hull, red, sup, sup2, mast, crane); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
