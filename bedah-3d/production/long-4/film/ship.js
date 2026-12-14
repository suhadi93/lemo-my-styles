// Bedah 3D long 4 — ocean liner (cutaway, 16 compartments, bulkheads, flood levels, lifeboats, 2-piece break), car ferry, cross-section, iceberg, props. Bow +x, up +y, near side +z, waterline y=0. Metres.
import * as THREE from 'three';
import { mat } from './world.js';
import { mulberry, clamp, lerp } from '/core/lib.js';

export const gmat = (c = '#ff7a1a', op = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const waterMat = () => new THREE.MeshStandardMaterial({ color: '#2f8fd8', transparent: true, opacity: .66, roughness: .1, side: THREE.DoubleSide, emissive: '#0a3a6a', emissiveIntensity: .7, depthWrite: false });

// side wall strip along x at z = sign*w(x), from y0 to y1 (UV u along x, v along y)
function sideStrip(w, x0, x1, y0, y1, sign, n = 60, uv = [0, 1]) {
  const P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = sign * w(x), u = lerp(uv[0], uv[1], i / n); P.push(x, y0, z, x, y1, z); U.push(u, 0, u, 1); }
  for (let i = 0; i < n; i++) { const a = i * 2; if (sign > 0) I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function flatStrip(w, x0, x1, y, n = 60, up = 1) {
  const P = [], I = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push(x, y, -w(x), x, y, w(x)); }
  for (let i = 0; i < n; i++) { const a = i * 2; if (up > 0) I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function endCap(x, hw, y0, y1, dir) { const g = new THREE.PlaneGeometry(hw * 2, y1 - y0); g.rotateY(dir * Math.PI / 2); g.translate(x, (y0 + y1) / 2, 0); return g; }

// ———————————————— OCEAN LINER ————————————————
export function makeLiner(o = {}) {
  const L = o.L || 269, B = o.B || 28, H = L / 2, KEEL = -10.5, TOP = 9, BH_TOP = 3.5;
  const w = x => { const u = x / H; let f = 1; if (u > .62) f = Math.sqrt(Math.max(0, 1 - ((u - .62) / .38) ** 2.2)); else if (u < -.86) f = .35 + .65 * Math.sqrt(Math.max(0, 1 - ((-.86 - u) / .14) ** 2)); return Math.max(.05, B / 2 * f); };
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const XB = -.1 * L; // break point (between 3rd and 4th funnel)
  // hull texture: red bottom, black topsides, white band, portholes (emissive)
  const vW = -KEEL / (TOP - KEEL);
  const hullT = ctex(2048, 256, (c, W, Hh) => { c.fillStyle = '#7a2a20'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#16181b'; c.fillRect(0, 0, W, Hh * (1 - vW) - 2); c.fillStyle = '#f2efe6'; c.fillRect(0, 0, W, 10); c.fillStyle = '#c9a44a'; c.fillRect(0, 16, W, 3);
    c.fillStyle = '#3a3b3e'; for (const v of [.64, .74, .84]) for (let x = 30; x < W - 30; x += 11) { c.beginPath(); c.arc(x, Hh * (1 - v), 2.2, 0, 7); c.fill(); } });
  const portT = ctex(2048, 256, (c, W, Hh) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh); const R = mulberry(7); c.fillStyle = '#ffd890'; for (const v of [.64, .74, .84]) for (let x = 30; x < W - 30; x += 11) if (R() > .25) { c.beginPath(); c.arc(x, Hh * (1 - v), 2.4, 0, 7); c.fill(); } });
  const hullM = () => mat('#ffffff', { map: hullT, roughness: .55, metalness: .2, side: THREE.DoubleSide, emissive: new THREE.Color('#ffffff'), emissiveMap: portT, emissiveIntensity: 0 });
  const farM = hullM(); const innerM = mat('#b9bec4', { roughness: .8, side: THREE.DoubleSide });
  const deckM = mat('#c8b48e', { roughness: .85 }), bulkM = mat('#9aa3ad', { roughness: .7, metalness: .2, emissive: new THREE.Color('#ff8a2a'), emissiveIntensity: 0, side: THREE.DoubleSide });
  const whiteM = mat('#f1efe8', { roughness: .6, emissive: new THREE.Color('#ffe0a0'), emissiveIntensity: 0 }), buffM = mat('#d39a3a', { roughness: .55 }), blackM = mat('#151619', { roughness: .6 });
  const segs = [], nearMs = [];
  const RANGES = [[-H, XB], [XB, H]];
  RANGES.forEach(([a, b], k) => {
    const sg = new THREE.Group(); body.add(sg); segs.push(sg);
    const uv = [(a + H) / L, (b + H) / L];
    const nm = hullM(); nearMs.push(nm);
    const near = new THREE.Mesh(sideStrip(w, a, b, KEEL, TOP, 1, 80, uv), nm), far = new THREE.Mesh(sideStrip(w, a, b, KEEL, TOP, -1, 80, uv), farM);
    const inner = new THREE.Mesh(sideStrip(x => w(x) * .97, a, b, KEEL + .3, TOP - .3, -1, 60), innerM); inner.visible = false;
    const bot = new THREE.Mesh(flatStrip(w, a, b, KEEL, 60, -1), mat('#6a2a22', { roughness: .8, side: THREE.DoubleSide }));
    const deck = new THREE.Mesh(flatStrip(w, a, b, TOP, 60, 1), deckM);
    [near, far, bot, deck].forEach(m => { m.castShadow = m.receiveShadow = true; }); sg.add(near, far, inner, bot, deck);
    if (k === 0) { const cap = new THREE.Mesh(endCap(-H, w(-H), KEEL, TOP, -1), mat('#16181b', { side: THREE.DoubleSide })); sg.add(cap); }
    // torn edge caps at the break (dark interior)
    const tc = new THREE.Mesh(endCap(k === 0 ? XB : XB, w(XB), KEEL, TOP, 1), mat('#2a2b2e', { side: THREE.DoubleSide, roughness: 1 })); tc.visible = false; sg.add(tc); sg.userData = { near, inner, tc, a, b };
  });
  const segOf = x => x < XB ? 0 : 1; const addTo = (x, m) => { segs[segOf(x)].add(m); return m; };
  // bulkheads: 15 → 16 compartments (index 0 = bow)
  const BHX = Array.from({ length: 15 }, (_, i) => lerp(.43 * L, -.41 * L, i / 14));
  const edges = [H, ...BHX, -H];
  const comps = edges.slice(0, -1).map((x, i) => [edges[i + 1], x]); // [aft, fore]
  const bulks = BHX.map(x => { const hw = w(x) * .96; const m = new THREE.Mesh(new THREE.BoxGeometry(.5, BH_TOP - KEEL, hw), bulkM); m.position.set(x, (KEEL + BH_TOP) / 2, -hw / 2); addTo(x, m); return m; });
  // decks inside (far half), per compartment
  comps.forEach(([a, b]) => { for (const y of [-6, -1.5, BH_TOP]) { const hw = Math.min(w(a), w(b)) * .95; if (hw < 1) continue; const d = new THREE.Mesh(new THREE.BoxGeometry(b - a - .6, .3, hw), mat('#7d8288', { roughness: .9 })); d.position.set((a + b) / 2, y, -hw / 2); d.receiveShadow = true; addTo((a + b) / 2, d); } });
  // boilers (comps 5..10) and engines (11,12)
  const boilM = mat('#3a3d42', { roughness: .5, metalness: .5, emissive: new THREE.Color('#ff6a1a'), emissiveIntensity: 0 });
  const boilers = [];
  for (let ci = 5; ci <= 10; ci++) { const [a, b] = comps[ci]; for (let j = 0; j < 2; j++) { const bo = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 3.6, 20), boilM); bo.rotation.z = Math.PI / 2; bo.position.set(lerp(a, b, .3 + j * .4), -7.6, -w((a + b) / 2) * .45); addTo(bo.position.x, bo); boilers.push(bo); } }
  for (const ci of [11, 12]) { const [a, b] = comps[ci]; const en = new THREE.Mesh(new THREE.BoxGeometry((b - a) * .7, 6, 5), mat('#4a5058', { metalness: .6, roughness: .4 })); en.position.set((a + b) / 2, -6.8, -w((a + b) / 2) * .45); addTo(en.position.x, en); }
  // flood water per compartment (world-horizontal clipping plane)
  const floods = comps.map(([a, b]) => { const hw = Math.min(w(a), w(b)) * .95; const wm = waterMat(); const pl = new THREE.Plane(V(0, -1, 0), 0); wm.clippingPlanes = [pl];
    const m = new THREE.Mesh(new THREE.BoxGeometry(b - a - .6, TOP - KEEL - .6, Math.max(.5, hw * 2)), wm); m.position.set((a + b) / 2, (KEEL + TOP) / 2, 0); m.visible = false; addTo((a + b) / 2, m); m.userData = { pl, xm: (a + b) / 2 }; return m; });
  // superstructure
  const sup = [[.30 * L, -.36 * L, TOP, TOP + 6.2, .8], [.24 * L, -.30 * L, TOP + 6.2, TOP + 9, .7], [.27 * L, .2 * L, TOP + 9, TOP + 12, .5]];
  const winT = ctex(1024, 64, (c, W, Hh) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh); const R = mulberry(9); c.fillStyle = '#ffe2a8'; for (let x = 6; x < W; x += 9) if (R() > .2) c.fillRect(x, 24, 5, 14); });
  const supM = mat('#f1efe8', { roughness: .6, emissive: new THREE.Color('#ffffff'), emissiveMap: winT, emissiveIntensity: 0 });
  sup.forEach(([x1, x0, y0, y1, f]) => { const hw = B / 2 * f; const bx = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, hw * 2), supM); bx.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); bx.castShadow = bx.receiveShadow = true;
    // split across break
    if (x0 < XB && x1 > XB) { const b1 = new THREE.Mesh(new THREE.BoxGeometry(x1 - XB, y1 - y0, hw * 2), supM), b0 = new THREE.Mesh(new THREE.BoxGeometry(XB - x0, y1 - y0, hw * 2), supM); b1.position.set((XB + x1) / 2, (y0 + y1) / 2, 0); b0.position.set((x0 + XB) / 2, (y0 + y1) / 2, 0); [b0, b1].forEach(m => m.castShadow = m.receiveShadow = true); segs[1].add(b1); segs[0].add(b0); }
    else addTo((x0 + x1) / 2, bx); });
  // funnels
  const FX = [.2 * L, .075 * L, -.05 * L, -.175 * L];
  const funnels = FX.map(x => { const f = new THREE.Group(); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 20, 24), buffM); c1.scale.x = 1.3; c1.position.y = 10; const c2 = new THREE.Mesh(new THREE.CylinderGeometry(3.42, 3.42, 3.4, 24), blackM); c2.scale.x = 1.3; c2.position.y = 18.4; f.add(c1, c2); f.position.set(x, TOP + 12, 0); f.rotation.z = .1; f.traverse(m => { if (m.isMesh) m.castShadow = true; }); addTo(x, f); return f; });
  // masts + wire antenna
  const masts = [.38 * L, -.38 * L].map(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 46, 8), mat('#8a6a42')); m.position.set(x, TOP + 23, 0); m.rotation.z = .1; addTo(x, m); return m; });
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .76 * L, 4), gmat('#7fe3ff')); wire.rotation.z = Math.PI / 2; wire.position.set(0, TOP + 44, 0); body.add(wire);
  // lifeboats: 10 per side, hanging from davits; pivot counter-rotates the ship's roll so boats hang world-vertical
  const boatG = (() => { const s = new THREE.Shape(); s.moveTo(-4.5, 0); s.quadraticCurveTo(-4.5, 1.4, 0, 1.4); s.quadraticCurveTo(4.5, 1.4, 4.5, 0); s.quadraticCurveTo(4.5, -1.4, 0, -1.4); s.quadraticCurveTo(-4.5, -1.4, -4.5, 0); const g2 = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false, curveSegments: 10 }); g2.rotateX(-Math.PI / 2); return g2; })();
  const boatM = mat('#f4f2ea', { roughness: .6 });
  const BX = [.27, .23, .19, .15, .11, -.12, -.16, -.2, -.24, -.28].map(f => f * L);
  const boats = [];
  for (const side of [1, -1]) for (const x of BX) { const piv = new THREE.Group(); piv.position.set(x, TOP + 13, side * (B / 2 * .8)); const bt = new THREE.Mesh(boatG, boatM); bt.position.y = -2.6; bt.castShadow = true; piv.add(bt);
    const ropeM = new THREE.MeshBasicMaterial({ color: '#333' }); for (const dx of [-3.5, 3.5]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.6, 4), ropeM); r.position.set(dx, -1.3, 0); piv.add(r); }
    const dav = new THREE.Mesh(new THREE.BoxGeometry(.3, 3, .3), blackM); dav.position.set(x, TOP + 11.5, side * (B / 2 * .8)); addTo(x, dav);
    addTo(x, piv); boats.push({ piv, bt, side, x }); }
  // people (instanced engineers / crew) in boiler rooms
  const NC = 60, R0 = mulberry(31);
  const crewB = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.3, 1.1, 4, 8), mat('#2f3a48', { roughness: .9 }), NC); crewB.castShadow = true; body.add(crewB);
  const slots = Array.from({ length: NC }, (_, i) => { const ci = 5 + (i % 8); const [a, b] = comps[Math.min(12, ci)]; return { ci, x: a + 1 + R0() * (b - a - 2), z: -w((a + b) / 2) * (.15 + R0() * .6) }; });
  let crewOn = -1; function setCrew(n) { if (n === crewOn) return; crewOn = n; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); slots.forEach((s, i) => { const sc = i < n ? 1 : 0; m4.compose(V(s.x, -9.4 + .85, s.z), q, V(sc, sc, sc)); crewB.setMatrixAt(i, m4); }); crewB.instanceMatrix.needsUpdate = true; }
  setCrew(0);
  // gashes (iceberg damage) along starboard (near) bow side, just below waterline
  const gashes = [];
  { const R = mulberry(17); for (let i = 0; i < 6; i++) { const x = lerp(.44 * L, .2 * L, i / 5) + (R() - .5) * 4; const gm = new THREE.Mesh(new THREE.BoxGeometry(5 + R() * 5, .22, .3), gmat('#ff3a1a')); gm.position.set(x, -3.2 - R() * 1.4, w(x) + .15); gm.rotation.z = (R() - .5) * .2; gm.rotation.y = -Math.atan2(w(x + 1) - w(x - 1), 2); segs[1].add(gm); gashes.push(gm); } }
  // reserve-buoyancy band (glow box from waterline to deck)
  const resM = gmat('#5dff9a'); const reserve = new THREE.Mesh(new THREE.BoxGeometry(L * .96, 1, B * 1.02), resM); reserve.position.set(0, TOP / 2, 0); body.add(reserve);
  // stress colouring (top stretched, bottom squeezed)
  const stressT = new THREE.Mesh(new THREE.BoxGeometry(L * .8, 1.2, B * 1.04), gmat('#ff3a1a')); stressT.position.set(0, TOP - .6, 0); body.add(stressT);
  const stressB = new THREE.Mesh(new THREE.BoxGeometry(L * .8, 1.2, B * 1.04), gmat('#4fb6ff')); stressB.position.set(0, KEEL + .6, 0); body.add(stressB);
  const cabL = new THREE.PointLight('#ffe6c0', 0, L * .7, 1.0); cabL.position.set(.1 * L, 0, -B * .2); body.add(cabL);
  const cabL2 = new THREE.PointLight('#ffe6c0', 0, L * .7, 1.0); cabL2.position.set(-.25 * L, 0, -B * .2); body.add(cabL2);
  return { g, body, segs, nearMs, farM, supM, boilM, bulkM, floods, comps, bulks, BHX, boats, funnels, gashes, reserve, stressT, stressB, wire, setCrew, cabL, cabL2, w, L, B, H, KEEL, TOP, BH_TOP, XB };
}
const _v = new THREE.Vector3();
// s: { cut, flood:[16], lights, gash, reserve:[a, h], stress, bulkGlow, boil, crew, brk, sep:[dx,dy,rz], roll, wire }
export function poseLiner(S, s, t) {
  const cut = s.cut || 0;
  S.segs.forEach((sg, k) => { const ud = sg.userData; ud.near.visible = cut < .999; S.nearMs[k].transparent = cut > 0; S.nearMs[k].opacity = 1 - cut; S.nearMs[k].depthWrite = cut < .3; ud.inner.visible = cut > .3; ud.tc.visible = (s.brk || 0) > .02; });
  const lt = s.lights ?? 0; S.nearMs.forEach(m => m.emissiveIntensity = lt * 1.6); S.farM.emissiveIntensity = lt * 1.6; S.supM.emissiveIntensity = lt * 1.3;
  S.gashes.forEach((gm, i) => { gm.material.opacity = clamp((s.gash || 0) * 6 - i) * (.75 + .25 * Math.sin(t * 8 + i)); });
  const rs = s.reserve; S.reserve.visible = !!rs && rs[0] > 0; if (rs) { S.reserve.material.opacity = rs[0] * .35; const h = rs[1] ?? S.TOP; S.reserve.scale.y = Math.max(.01, h); S.reserve.position.y = S.TOP - h / 2; }
  S.stressT.material.opacity = (s.stress || 0) * .6; S.stressB.material.opacity = (s.stress || 0) * .6;
  S.bulkM.emissiveIntensity = (s.bulkGlow || 0) * 1.4; S.boilM.emissiveIntensity = (s.boil || 0) * 1.2;
  S.wire.material.opacity = (s.wire || 0) * (.6 + .4 * Math.sin(t * 9));
  S.setCrew(s.crew || 0); S.cabL.intensity = S.cabL2.intensity = (s.cabin ?? (cut > .3 ? 1 : 0)) * 12; S.segs[1].visible = !s.hideBow;
  // break: stern segment hinges at the break; bow can be separated
  const b = s.brk || 0, sp = s.sep || [0, 0, 0];
  const sg0 = S.segs[0], sg1 = S.segs[1];
  sg0.position.set(0, 0, 0); sg0.rotation.set(0, 0, 0);
  if (b > 0) { const ang = -b * .35; const hx = S.XB, hy = S.KEEL; sg0.position.set(hx - (hx * Math.cos(ang) - hy * Math.sin(ang)) - sp[0], hy - (hx * Math.sin(ang) + hy * Math.cos(ang)) - sp[1], 0); sg0.rotation.z = ang + (sp[2] || 0); }
  sg1.position.set(0, 0, 0); sg1.rotation.set(0, 0, 0);
  S.g.updateMatrixWorld(true);
  // boats hang vertical in world: counter-rotate the ship's roll (rotation.x of g)
  const roll = S.g.rotation.x;
  S.boats.forEach(bt => { const lean = roll; bt.piv.rotation.x = -lean; const away = Math.sin(lean) * bt.side; bt.bt.position.z = 0; bt.piv.visible = s.boats !== 0; });
  // flood levels: fraction f of keel→top in each compartment, converted to a world-horizontal water surface
  const fl = s.flood || [];
  S.floods.forEach((m, i) => { const f = fl[i] || 0; m.visible = f > .002 && (cut > .3 || s.xray); if (!m.visible) return; m.userData.pl.normal.set(0, -1, 0); if (f >= 1) { m.userData.pl.constant = s.sea ?? 0; return; } _v.set(m.userData.xm, lerp(S.KEEL, S.TOP, f), 0); m.parent.localToWorld(_v); m.userData.pl.constant = _v.y; });
}

// ———————————————— CAR FERRY ————————————————
export function makeFerry(o = {}) {
  const L = o.L || 140, B = o.B || 24, H = L / 2, KEEL = -6, CD = 2.2, CT = 8, TOP = 22;
  const w = x => { const u = x / H; let f = 1; if (u > .7) f = .3 + .7 * Math.sqrt(Math.max(0, 1 - ((u - .7) / .3) ** 2)); return B / 2 * f; };
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const hullT = ctex(1024, 128, (c, W, Hh) => { c.fillStyle = '#1d3f8a'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#7a2a20'; c.fillRect(0, Hh * .55, W, Hh); c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, W, 14); });
  const nearM = mat('#ffffff', { map: hullT, roughness: .5, side: THREE.DoubleSide }), farM = mat('#ffffff', { map: hullT, roughness: .5, side: THREE.DoubleSide });
  const near = new THREE.Mesh(sideStrip(w, -H, H, KEEL, CT, 1, 60), nearM), far = new THREE.Mesh(sideStrip(w, -H, H, KEEL, CT, -1, 60), farM);
  const bot = new THREE.Mesh(flatStrip(w, -H, H, KEEL, 40, -1), mat('#6a2a22', { side: THREE.DoubleSide }));
  const cdeck = new THREE.Mesh(flatStrip(x => w(x) * .98, -H, H, CD, 40, 1), mat('#5a6068', { roughness: .9 }));
  const roof = new THREE.Mesh(flatStrip(x => w(x), -H, H * .86, CT, 40, 1), mat('#d9dcdf'));
  const stern = new THREE.Mesh(endCap(-H, w(-H), KEEL, CD, -1), mat('#1d3f8a', { side: THREE.DoubleSide }));
  const sternDoor = new THREE.Mesh(new THREE.BoxGeometry(.4, CT - CD, B * .5), mat('#c9ccd0')); sternDoor.position.set(-H, (CD + CT) / 2, 0);
  [near, far, bot, cdeck, roof].forEach(m => { m.castShadow = m.receiveShadow = true; });
  body.add(near, far, bot, cdeck, roof, stern, sternDoor);
  const inner = new THREE.Mesh(sideStrip(x => w(x) * .97, -H, H, CD, CT, -1, 40), mat('#c3c7cc', { side: THREE.DoubleSide })); inner.visible = false; body.add(inner);
  // superstructure with windows
  const winT = ctex(1024, 128, (c, W, Hh) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#26384f'; for (const y of [20, 60, 100]) for (let x = 10; x < W - 10; x += 16) c.fillRect(x, y, 11, 16); });
  const sup = new THREE.Mesh(new THREE.BoxGeometry(L * .62, TOP - CT, B * .92), [mat('#f4f4f0'), mat('#f4f4f0'), mat('#f4f4f0'), mat('#f4f4f0'), mat('#ffffff', { map: winT }), mat('#ffffff', { map: winT })]); sup.position.set(-.02 * L, (CT + TOP) / 2, 0); sup.castShadow = true; body.add(sup);
  const fun = new THREE.Mesh(new THREE.BoxGeometry(8, 9, 5), mat('#1d3f8a')); fun.position.set(-.2 * L, TOP + 4.5, 0); body.add(fun);
  // bow door: hinged at top front of the car deck
  const door = new THREE.Group(); door.position.set(H * .97, CT, 0); const dm = new THREE.Mesh(new THREE.BoxGeometry(1.2, CT - CD, B * .55), mat('#e8eaec')); dm.position.set(0, -(CT - CD) / 2, 0); door.add(dm); body.add(door);
  // cars (instanced)
  const NCAR = 64, carM = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 1.5, 1.9), mat('#ffffff', { roughness: .4 }), NCAR); carM.castShadow = true;
  { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), R = mulberry(5), cols = ['#c0392b', '#e8e8e8', '#2c3e50', '#2e86c1', '#7f8c8d', '#f1c40f', '#1e8449']; for (let i = 0; i < NCAR; i++) { const row = i % 4, col = Math.floor(i / 4); m4.compose(V(-H + 8 + col * 7.8, CD + .9, (row - 1.5) * 4.6), q, V(1, 1, 1)); carM.setMatrixAt(i, m4); carM.setColorAt(i, new THREE.Color(cols[Math.floor(R() * cols.length)])); } }
  body.add(carM);
  // water on the car deck (clip by world-horizontal plane)
  const wm = waterMat(); const pl = new THREE.Plane(V(0, -1, 0), 0); wm.clippingPlanes = [pl];
  const water = new THREE.Mesh(new THREE.BoxGeometry(L * .95, CT - CD, B * .96), wm); water.position.set(0, (CD + CT) / 2, 0); water.visible = false; body.add(water);
  const cabL = new THREE.PointLight('#fff1d6', 0, L * .8, 1.0); cabL.position.set(0, (CD + CT) / 2, -B * .2); body.add(cabL);
  const lbM = mat('#ff7a1a', { roughness: .5 }); const boats = [];
  for (const side of [1, -1]) for (let i = 0; i < 4; i++) { const piv = new THREE.Group(); piv.position.set(-.25 * L + i * 12, TOP - 2, side * (B / 2 * .95)); const bt = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 6, 4, 10), lbM); bt.rotation.z = Math.PI / 2; bt.position.y = -2.2; piv.add(bt); body.add(piv); boats.push({ piv, side }); }
  return { g, body, near, nearM, inner, door, water, pl, cabL, boats, L, B, H, KEEL, CD, CT, TOP };
}
export function poseFerry(F, s) {
  const cut = s.cut || 0; F.near.visible = cut < .999; F.nearM.transparent = cut > 0; F.nearM.opacity = 1 - cut; F.nearM.depthWrite = cut < .3; F.inner.visible = cut > .3;
  F.door.rotation.z = (s.door || 0) * 1.3; F.cabL.intensity = 0;
  F.g.updateMatrixWorld(true);
  F.boats.forEach(b => { b.piv.rotation.x = -F.g.rotation.x; });
  const f = s.water || 0; F.water.visible = f > .002 && cut > .3; if (F.water.visible) { _v.set(0, lerp(F.CD, F.CT, f), 0); F.body.localToWorld(_v); F.pl.normal.set(0, -1, 0); F.pl.constant = _v.y; }
}

// ———————————————— CROSS-SECTION (stability) ————————————————
export function makeSection(o = {}) {
  const B = 24, KEEL = -6, CD = 2.2, TOP = 20, T = 3;
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.moveTo(-B / 2, TOP); s.lineTo(-B / 2, KEEL + 2); s.quadraticCurveTo(-B / 2, KEEL, -B / 2 + 2, KEEL); s.lineTo(B / 2 - 2, KEEL); s.quadraticCurveTo(B / 2, KEEL, B / 2, KEEL + 2); s.lineTo(B / 2, TOP); s.lineTo(B / 2 - .6, TOP); s.lineTo(B / 2 - .6, KEEL + 2); s.quadraticCurveTo(B / 2 - .6, KEEL + .6, B / 2 - 2, KEEL + .6); s.lineTo(-B / 2 + 2, KEEL + .6); s.quadraticCurveTo(-B / 2 + .6, KEEL + .6, -B / 2 + .6, KEEL + 2); s.lineTo(-B / 2 + .6, TOP); s.lineTo(-B / 2, TOP);
  const shell = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false }), mat('#2b4f8f', { roughness: .5 })); shell.position.z = -T / 2; shell.castShadow = true; g.add(shell);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(B - 1.2, .4, T), mat('#7d8288')); deck.position.y = CD; g.add(deck);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(B - 1.2, .4, T), mat('#7d8288')); deck2.position.y = 8; g.add(deck2);
  const dbl = new THREE.Mesh(new THREE.BoxGeometry(B - 2.4, .3, T), mat('#ff9a3c', { emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: 0 })); dbl.position.y = KEEL + 1.8; g.add(dbl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(B - 1.2, TOP - KEEL - .6), mat('#c9ced3', { side: THREE.DoubleSide })); back.position.set(0, (TOP + KEEL) / 2 + .3, -T / 2 + .05); g.add(back);
  const cars = []; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 2), mat(['#c0392b', '#e8e8e8', '#2e86c1', '#f1c40f'][i])); c.position.set((i - 1.5) * 4.6, CD + .95, 0); g.add(c); cars.push(c); }
  const wm = waterMat(); wm.opacity = .8; const pl = new THREE.Plane(V(0, -1, 0), 0); wm.clippingPlanes = [pl];
  const water = new THREE.Mesh(new THREE.BoxGeometry(B - 1.4, 5.6, T * .9), wm); water.position.y = CD + 3; water.visible = false; g.add(water);
  const mk = (col, txt) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.7, 20, 12), new THREE.MeshBasicMaterial({ color: col, toneMapped: false, depthTest: false })); m.renderOrder = 10; return m; };
  const G = mk('#ff9a3c'), Bm = mk('#4fd1ff'); g.add(G); const Bw = new THREE.Group(); Bw.add(Bm);
  return { g, G, Bm, Bw, water, pl, B, KEEL, CD, TOP, dbl };
}
export function poseSection(S, s) {
  S.g.updateMatrixWorld(true);
  const roll = S.g.rotation.z; // + = lean to -x side? lean left
  S.G.position.set(s.gShift || 0, 3.2, 1.6); S.G.visible = (s.marks || 0) > .01; S.Bm.visible = (s.marks || 0) > .01;
  const f = s.water || 0; S.water.visible = f > .002; if (S.water.visible) { _v.set(0, lerp(S.CD, S.CD + 5.6, f), 0); S.g.localToWorld(_v); S.pl.normal.set(0, -1, 0); S.pl.constant = _v.y; }
  S.dbl.material.emissiveIntensity = (s.dbl || 0) * 1.2;
}

// ———————————————— ICEBERG ————————————————
export function makeIceberg(seed = 3) {
  const g = new THREE.Group(); const R = mulberry(seed);
  const geo = new THREE.IcosahedronGeometry(1, 4); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + .22 * Math.sin(x * 4.1 + R() * .2) * Math.cos(z * 3.3) + .12 * Math.sin(y * 7 + x * 2) + (R() - .5) * .08; p.setXYZ(i, x * n, y * n, z * n); }
  geo.computeVertexNormals();
  const top = new THREE.Mesh(geo, mat('#f3f8fb', { roughness: .55, emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: .08 })); top.scale.set(40, 22, 30); top.position.y = 0; top.castShadow = true;
  const under = new THREE.Mesh(geo, mat('#bfe6f6', { roughness: .4, transparent: true, opacity: .9 })); under.scale.set(70, 60, 55); under.position.y = -55;
  g.add(top, under); return g;
}

// ———————————————— small props ————————————————
export function makeCarrier() { const g = new THREE.Group(); const L = 330, B = 40;
  const s = new THREE.Shape(); s.moveTo(-L / 2, -B / 2); s.lineTo(L * .35, -B / 2); s.lineTo(L / 2, 0); s.lineTo(L * .35, B / 2); s.lineTo(-L / 2, B / 2); s.lineTo(-L / 2, -B / 2);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 30, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); hg.translate(0, -12, 0);
  const h = new THREE.Mesh(hg, mat('#7a828b', { roughness: .7 })); h.castShadow = h.receiveShadow = true; const isl = new THREE.Mesh(new THREE.BoxGeometry(30, 22, 10), mat('#6a727b')); isl.position.set(-20, 29, 16);
  g.add(h, isl); return g; }
export function makeBoat() { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-6, -2); s.lineTo(4, -2); s.lineTo(7, 0); s.lineTo(4, 2); s.lineTo(-6, 2); s.lineTo(-6, -2);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); hg.translate(0, -1.4, 0); const h = new THREE.Mesh(hg, mat('#d9534f')); const c = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 2.6), mat('#f4f4f0')); c.position.set(-1.5, 2.6, 0); g.add(h, c); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
export function makeCargo() { // cargo ship with a load-line mark on the near side
  const g = new THREE.Group(); const L = 160, B = 26;
  const s = new THREE.Shape(); s.moveTo(-L / 2, -B / 2); s.lineTo(L * .36, -B / 2); s.quadraticCurveTo(L / 2, -B * .1, L / 2, 0); s.quadraticCurveTo(L / 2, B * .1, L * .36, B / 2); s.lineTo(-L / 2, B / 2); s.lineTo(-L / 2, -B / 2);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 16, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); hg.translate(0, -9, 0);
  const hullT = ctex(1024, 128, (c, W, Hh) => { c.fillStyle = '#1f2a36'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#8a2b22'; c.fillRect(0, Hh * .56, W, Hh); });
  hullT.wrapS = THREE.RepeatWrapping; const h = new THREE.Mesh(hg, mat('#2a3440', { roughness: .6 })); h.castShadow = h.receiveShadow = true; g.add(h);
  const red = new THREE.Mesh(new THREE.BoxGeometry(L * .99, 9, B * .99), mat('#8a2b22')); red.position.y = -4.6; g.add(red);
  const cols = ['#c0392b', '#2e86c1', '#e67e22', '#1e8449', '#7f8c8d']; const R = mulberry(11);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.BoxGeometry(12, 2.6, 7.6), mat(cols[Math.floor(R() * 5)])); c.position.set(-L * .28 + i * 13, 8.6 + j * 2.7, 0); c.castShadow = true; g.add(c); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(14, 14, B * .9), mat('#f2f2ee')); br.position.set(-L * .42, 14, 0); br.castShadow = true; g.add(br);
  const plT = ctex(256, 256, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); c.strokeStyle = '#f5f5f0'; c.fillStyle = '#f5f5f0'; c.lineWidth = 12; c.beginPath(); c.arc(90, 128, 60, 0, 7); c.stroke(); c.fillRect(15, 122, 150, 12); c.fillRect(190, 60, 12, 140); for (const y of [60, 100, 140, 190]) c.fillRect(190, y, 50, 10); });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshStandardMaterial({ map: plT, transparent: true, roughness: .6, emissive: '#ffffff', emissiveMap: plT, emissiveIntensity: 0 })); pm.position.set(0, -.1, B / 2 + .05); g.add(pm);
  return { g, mark: pm };
}
export function makeRaft() { const g = new THREE.Group(); const can = new THREE.Mesh(new THREE.CapsuleGeometry(.5, 1.2, 4, 12), mat('#f2f2ee')); can.rotation.z = Math.PI / 2; g.add(can);
  const tube = new THREE.Mesh(new THREE.TorusGeometry(2.2, .45, 12, 32), mat('#ff6a1a', { roughness: .5 })); tube.rotation.x = Math.PI / 2; const can2 = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 12, 0, 6.28, 0, 1.4), mat('#ff7a1a', { roughness: .6, side: THREE.DoubleSide })); can2.position.y = .2;
  const raft = new THREE.Group(); raft.add(tube, can2); g.add(raft); return { g, can, raft }; }
export function makeBeacon() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, 1.2, 16), mat('#ffb21a', { emissive: new THREE.Color('#ff8a1a'), emissiveIntensity: .3 })); const a = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 6), mat('#222')); a.position.y = 1.1; const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); l.position.y = .65; g.add(b, a, l); g.userData.l = l; return g; }
export function makeSat() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), mat('#c9a44a', { metalness: .7, roughness: .3 })); g.add(b); for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(9, .2, 3), mat('#22345a', { metalness: .4, roughness: .3 })); p.position.x = s * 6.5; g.add(p); } return g; }
export function makeRuler() { const g = new THREE.Group(); const N = 24, segs = []; let par = g; for (let i = 0; i < N; i++) { const piv = new THREE.Group(); piv.position.x = i ? 1 : 0; const m = new THREE.Mesh(new THREE.BoxGeometry(1.02, .3, 1.6), mat(i % 2 ? '#e8d9b0' : '#efe2bc', { roughness: .6, emissive: new THREE.Color('#000000') })); m.position.x = .5; m.castShadow = true; piv.add(m); par.add(piv); segs.push({ piv, m }); par = piv; } g.userData.segs = segs; return g; }
