// The Outlet That Saves Your Life (GFCI) — Bedah 3D film (1080×1920, 30 fps). Times from the voice alignment (story.js at()).
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, track, env, mulberry, spring } from '/core/lib.js';
import { COL, TEX, makeTextures, makeSky, mat, box, wallPanel, floorTiles, glowTube, plasterMat } from './world.js';
import { makeSplit } from './split.js';
import { makeMannequin, POSE, poseAt, applyPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, at } from './story.js';

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .9;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, .005, 900);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .2, aoThickness: .3, aoScale: 1.2, aoAmt: .5 });
post.bloom.strength = .45; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .25;
makeTextures();
const sky = makeSky(scene, renderer); sky.hemi.intensity = .9; scene.environmentIntensity = .55;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const T = {
  look: at('look at the outlet'), btn: at('two little'), gfci: at('this is'), cut: at('let\'s cut it'), out: at('normally electricity'), back: at('and comes back'), same: at('the same amount'),
  sensor: at('inside a tiny'), dryer: at('now a hair'), path: at('some of the current'), you: at('through you'), ground: at('and into the ground'), notBack: at('it\'s not coming'),
  notices: at('the sensor notices'), ma: at('five milliamps'), fortieth: at('and in about'), cuts: at('it cuts the power'), fast: at('fast enough'), normal: at('a normal outlet'),
  keep: at('just keep going'), us: at('that\'s why'), bath: at('bathrooms'), kit: at('kitchens'), gar: at('garages'), outd: at('and outdoors'), wear: at('but they'),
  press: at('so press'), ifp: at('if the power'), repl: at('replace it'), end: at('so when did'),
};
T.trip = T.cuts + .05; T.cutA = T.us - .05; T.cutB = T.wear - .05;

// —— bathroom: back wall z = 0 (inside faces +z) ——
const OUT1 = V(.9, 1.1, 0), OUT2 = V(-.95, 1.1, 0), OW = .07, OH = .12;
{ const holes = [{ x0: OUT2.x - OW / 2 + 1.8, x1: OUT2.x + OW / 2 + 1.8, y0: OUT2.y - OH / 2, y1: OUT2.y + OH / 2 }, { x0: OUT1.x - OW / 2 + 1.8, x1: OUT1.x + OW / 2 + 1.8, y0: OUT1.y - OH / 2, y1: OUT1.y + OH / 2 }];
  const wall = wallPanel(3.6, 2.6, .15, '#eef1f0', holes, { backCol: '#eef1f0' }); wall.position.set(-1.8, 0, -.075); scene.add(wall);
  const tileM = mat('#dfe9ea', { map: (() => { const t = TEX.tile.clone(); t.needsUpdate = true; t.repeat.set(3.6 / .2, 1 / .2); return t; })(), roughness: .3 });
  for (const [x0, x1] of [[-1.8, OUT2.x - OW / 2 - .03], [OUT2.x + OW / 2 + .03, OUT1.x - OW / 2 - .03], [OUT1.x + OW / 2 + .03, 1.8]]) { const w = x1 - x0; const m = tileM.clone(); m.map = tileM.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(w / .2, .95 / .2); scene.add(box(w, .95, .006, m, (x0 + x1) / 2, .475, .003, { cast: false })); }
  for (const s of [-1, 1]) scene.add(box(.15, 2.6, 3.2, plasterMat('#eef1f0', 3, 3), s * 1.875, 1.3, 1.6));
  scene.add(floorTiles(3.6, 3.2, 0, 1.6, .0, '#cfd6da'), box(3.9, .1, 3.3, plasterMat('#f6f4ef', 4, 3), 0, 2.65, 1.6));
  // window on the right wall
  scene.add(box(.02, .9, .8, new THREE.MeshBasicMaterial({ color: '#dcecff' }), 1.79, 1.7, 1.6, { cast: false }));
  // mirror
  scene.add(box(.9, .7, .02, mat('#c9d6dd', { metalness: .9, roughness: .08 }), 0, 1.65, .02));
}
// vanity with a basin full of water
const top = mat('#efece6', { roughness: .35 }), cab = mat('#8a6a4e', { roughness: .6 });
scene.add(box(1.2, .78, .5, cab, 0, .39, .25), box(.35, .05, .52, top, -.425, .805, .26), box(.35, .05, .52, top, .425, .805, .26), box(.5, .05, .08, top, 0, .805, .04), box(.5, .05, .08, top, 0, .805, .48));
const basinM = mat('#f4f4f2', { roughness: .25 });
scene.add(box(.5, .02, .36, basinM, 0, .64, .26), box(.02, .17, .36, basinM, -.24, .72, .26), box(.02, .17, .36, basinM, .24, .72, .26), box(.5, .17, .02, basinM, 0, .72, .09), box(.5, .17, .02, basinM, 0, .72, .43));
const water = new THREE.Mesh(new THREE.PlaneGeometry(.46, .32), new THREE.MeshStandardMaterial({ color: '#9fcbe2', roughness: .05, metalness: .1, transparent: true, opacity: .7 })); water.rotation.x = -Math.PI / 2; water.position.set(0, .77, .26); scene.add(water);
const tapM = mat('#c9ced3', { metalness: .9, roughness: .25 });
{ const c = new THREE.CatmullRomCurve3([V(0, .83, .06), V(0, .97, .06), V(0, .99, .12), V(0, .93, .17)]); scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, .012, 8), tapM)); }

// —— outlets: cover splits, inside: wires through the sensor ring, relay contacts ——
function outlet(P, gfci, seed) {
  const g = new THREE.Group(); scene.add(g);
  const sp = makeSplit({ w: OW, h: OH, th: .01, depth: .045, faceCol: '#f4f4f0', core: mat('#ececea', { roughness: .5 }), backMat: mat('#7b8188', { metalness: .6, roughness: .4 }), dir: 'v', seed, sides: true });
  sp.g.position.set(P.x, P.y, .01); g.add(sp.g); sp.update(0);
  // face details (fade out as the cover splits)
  const face = new THREE.Group(); face.position.set(P.x, P.y, .0105); g.add(face);
  const dark = new THREE.MeshStandardMaterial({ color: '#2c2c2c', roughness: .6, transparent: true });
  for (const y of gfci ? [.035, -.035] : [.03, -.03]) { face.add(box(.004, .012, .002, dark, -.007, y, 0, { cast: false }), box(.004, .014, .002, dark, .007, y, 0, { cast: false }), box(.006, .006, .002, dark, 0, y - .012, 0, { cast: false })); }
  let test = null, reset = null, led = null;
  if (gfci) { test = box(.02, .009, .004, new THREE.MeshStandardMaterial({ color: '#e8e8e4', roughness: .5, transparent: true }), -.012, 0, .002); reset = box(.02, .009, .004, new THREE.MeshStandardMaterial({ color: '#e8e8e4', roughness: .5, transparent: true }), .012, 0, .002); face.add(test, reset);
    led = box(.004, .004, .002, new THREE.MeshStandardMaterial({ color: '#2f9e44', emissive: '#2f9e44', emissiveIntensity: 2, transparent: true }), 0, .016, .001); face.add(led); }
  // inside the cavity (world coords): wires come in from below, run up through the ring to the contacts
  const z = -.022, hx = P.x - .008, nx = P.x + .008;
  const hot = [[hx, P.y - .07, z - .01], [hx, P.y - .05, z], [hx, P.y + .04, z]], neu = [[nx, P.y + .04, z], [nx, P.y - .05, z], [nx, P.y - .07, z - .01]];
  const wire = (pts, col) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); const me = new THREE.Mesh(new THREE.TubeGeometry(c, 30, .0022, 8), mat(col, { roughness: .5 })); g.add(me); return c; };
  const hc = wire(hot, '#1e1e1e'), nc = wire(neu, '#cfcfc8');
  let ring = null;
  if (gfci) { ring = new THREE.Mesh(new THREE.TorusGeometry(.0135, .0045, 12, 40), new THREE.MeshStandardMaterial({ color: '#b86a35', metalness: .8, roughness: .35, emissive: COL.orange, emissiveIntensity: 0 })); ring.rotation.x = Math.PI / 2; ring.position.set(P.x, P.y - .012, z); g.add(ring);
    g.add(box(.05, .028, .002, mat('#2d6a4f', { roughness: .6 }), P.x, P.y + .035, -.038)); }
  // relay contacts at the top: fixed bar + moving arm
  const brass = mat('#c9a24a', { metalness: .9, roughness: .3 });
  g.add(box(.02, .003, .004, brass, P.x, P.y + .045, z));
  const arm = new THREE.Group(); arm.position.set(P.x - .012, P.y + .042, z); g.add(arm); arm.add(box(.024, .003, .004, brass, .012, 0, 0));
  // current pulses: out on hot (up), back on neutral (down)
  const pm = new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 2.2 });
  const pulsesH = [], pulsesN = []; for (let i = 0; i < 9; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(.0034, 10, 8), pm); g.add(a); pulsesH.push(a); const b = new THREE.Mesh(new THREE.SphereGeometry(.0034, 10, 8), pm); g.add(b); pulsesN.push(b); }
  return { g, sp, face, test, reset, led, ring, arm, hc, nc, pulsesH, pulsesN, dark, P };
}
const G1 = outlet(OUT1, true, 3), G2 = outlet(OUT2, false, 9);

// —— mannequin at the sink, hair dryer + cord ——
const man = makeMannequin({ shirt: '#5f7f9a', pants: '#4a4440' }); man.position.set(.05, 0, .72); man.rotation.y = Math.PI; scene.add(man);
const REACH = { shR: [-.55, 0, .15], elR: [-.55, 0, 0], shL: [0, 0, .08], elL: [-.2, 0, 0], spine: [.35, 0, 0], neck: [.1, 0, 0] };
// the leak path through the body: from the water to the hand, arm, torso, legs, floor (read from the posed rig)
let LEAK; { applyPose(man, poseAt([[0, REACH]], 0)); man.updateMatrixWorld(true); const J = man.userData.J, wp = o => o.getWorldPosition(new THREE.Vector3());
  const hand = wp(J.handR), el = wp(J.elR), sh = wp(J.shR), pel = wp(J.pelvis), kn = wp(J.knR), ft = J.knR.localToWorld(V(0, -.44, .05));
  LEAK = [V(hand.x - .02, .77, hand.z), hand, el, sh, V(pel.x, pel.y + .25, pel.z), pel.clone().add(V(.08, 0, 0)), kn, ft, V(ft.x, .0, ft.z)].map(v => [v.x, v.y, v.z]); }
const leak = glowTube(LEAK, .012, COL.orange, 3); leak.mat.depthTest = false; leak.mat.transparent = true; leak.mesh.renderOrder = 10; scene.add(leak.mesh); leak.set(0, 0);
const dryer = new THREE.Group(); scene.add(dryer);
{ const pink = mat('#c95b7d', { roughness: .45 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .2, 20), pink); b.rotation.z = Math.PI / 2; dryer.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .06, 16), mat('#333')); n.rotation.z = Math.PI / 2; n.position.x = -.13; dryer.add(n);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.018, .02, .12, 12), pink); h.position.set(.04, -.08, 0); dryer.add(h); dryer.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const cordM = mat('#e6e6e2', { roughness: .6 }); let cord = null;
function setCord(end) { if (cord) { scene.remove(cord); cord.geometry.dispose(); } const p0 = V(OUT1.x + .007, OUT1.y - .045, .02); const c = new THREE.CatmullRomCurve3([p0, V(OUT1.x + .01, OUT1.y - .15, .04), V(.6, .84, .2), V(.45, .85, .25), end]); cord = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .004, 6), cordM); scene.add(cord); }
const splash = (() => { const n = 160, p = new Float32Array(n * 3), s = [], R = mulberry(5); for (let i = 0; i < n; i++) s.push([R(), R(), R()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#dff2ff', size: .008, transparent: true, depthWrite: false })); pts.frustumCulled = false; scene.add(pts); return { pts, p, s, n, g }; })();
const sparks = (() => { const n = 60, p = new Float32Array(n * 3), s = [], R = mulberry(7); for (let i = 0; i < n; i++) s.push([R(), R(), R()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffc27a', size: .006, transparent: true, depthWrite: false })); pts.frustumCulled = false; scene.add(pts); return { pts, p, s, n, g }; })();
const finger = new THREE.Mesh(new THREE.CapsuleGeometry(.008, .06, 6, 12), mat(COL.skin, { roughness: .55 })); finger.rotation.x = Math.PI / 2; scene.add(finger);
const roomL = new THREE.PointLight('#fff3e0', 3, 6, 1.2); roomL.position.set(.3, 2.3, 1.2); scene.add(roomL);
const cavL = new THREE.PointLight('#ffffff', 0, .5, 1.5); cavL.position.set(OUT1.x, OUT1.y, .06); scene.add(cavL);
const cavL2 = new THREE.PointLight('#ffffff', 0, .5, 1.5); cavL2.position.set(OUT2.x, OUT2.y, .06); scene.add(cavL2);

// —— floor-plan model: where GFCIs are required (cut A … cut B) ——
const DX = 40, plan = new THREE.Group(); plan.position.x = DX; plan.rotation.y = Math.PI / 2; scene.add(plan);
const ROOMS = [['bathroom', 0, 0, 3, 3, '#cfe0e6'], ['kitchen', 3, 0, 8, 4, '#e8dcc6'], ['garage', 8, -1, 13, 4, '#b9b6ae'], ['outdoors', -4, -1, 0, 4, '#7fae5a']];
const MARK = {};
for (const [n, x0, z0, x1, z1, col] of ROOMS) {
  plan.add(box(x1 - x0, .08, z1 - z0, mat(col, { roughness: .8 }), (x0 + x1) / 2, .04, (z0 + z1) / 2, { cast: false }));
  if (n !== 'outdoors') for (const [w, d, x, z] of [[x1 - x0, .12, (x0 + x1) / 2, z0], [.12, z1 - z0, x1, (z0 + z1) / 2]]) plan.add(box(w, 1.0, d, plasterMat('#f2ece0', 2, 1), x, .5, z));
  const m = box(.18, .26, .08, new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 3 }), n === 'outdoors' ? x1 - .2 : (x0 + x1) / 2, .6, z0 + .1); plan.add(m); MARK[n] = m;
}
plan.add(box(17.2, 1.0, .12, plasterMat('#f2ece0', 4, 1), 4.5, .5, 4.06), box(.12, 1.0, 5.1, plasterMat('#f2ece0', 2, 1), 0, .5, 1.5));
plan.add(box(40, .04, 30, mat(COL.grass, { map: (() => { const t = TEX.grass.clone(); t.needsUpdate = true; t.repeat.set(12, 9); return t; })() }), 4, -.02, 2, { cast: false }));

// —— camera ——
const C = (x, y, z, lx, ly, lz, f) => [x, y, z, lx, ly, lz, f];
const Z = OUT1, Y = OUT2;
const CAM = track([
  [0, C(1.75, 1.5, 1.75, .05, .95, .35, 46)],
  [T.look - .2, C(1.6, 1.42, 1.5, .3, 1.0, .25, 44)],
  [T.btn + .8, C(1.05, 1.14, .42, Z.x, Z.y, 0, 34)],
  [T.cut - .1, C(.99, 1.12, .28, Z.x, Z.y, 0, 32)],
  [T.cut + 1.4, C(.955, 1.115, .2, Z.x, Z.y, -.02, 30)],
  [T.dryer - .2, C(.86, 1.12, .2, Z.x, Z.y - .005, -.02, 30)],
  [T.dryer + 1.1, C(1.65, 1.4, 1.5, .05, .85, .35, 46)],
  [T.ground + .4, C(1.8, 1.1, 1.45, .1, .75, .5, 50)],
  [T.notBack + 1.0, C(.955, 1.115, .2, Z.x, Z.y, -.02, 30)],
  [T.fast - .3, C(.93, 1.12, .19, Z.x, Z.y, -.02, 30)],
  [T.fast + .9, C(1.7, 1.45, 1.6, .1, .95, .35, 46)],
  [T.normal + 1.2, C(-1.0, 1.13, .21, Y.x, Y.y, -.02, 32)],
  [T.cutA - .01, C(-.98, 1.12, .19, Y.x, Y.y, -.02, 30)],
  [T.cutA, C(DX + 1.5, 21, 9, DX + 1.5, 0, -4.5, 42)],
  [T.cutB - .01, C(DX + 1.5, 19, 7.5, DX + 1.5, 0, -4.5, 42)],
  [T.cutB, C(1.03, 1.14, .32, Z.x, Z.y, 0, 34)],
  [T.end - .2, C(.98, 1.12, .26, Z.x, Z.y, 0, 32)],
  [DUR, C(1.6, 1.4, 1.8, .4, 1.05, .1, 46)],
]);
const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
// dryer fall: tf seconds since the drop starts
function dryerAt(tf) {
  const p0 = V(.42, .87, .27), p1 = V(.02, .74, .27); const u = clamp(tf / .55);
  if (tf <= 0) { dryer.position.copy(p0); dryer.rotation.set(0, .3, 0); return 0; }
  dryer.position.lerpVectors(p0, p1, u); dryer.position.y = lerp(p0.y, p1.y, u * u) + Math.sin(u * Math.PI) * .05; dryer.rotation.set(u * .9, .3, u * 1.4); return u;
}
function pulses(G, t, kH, kN) {   // kH/kN: rate factors (1 = flowing, 0 = stopped)
  const sp = .045; for (let i = 0; i < 9; i++) { const u = ((t * sp * kH + i / 9) % 1 + 1) % 1, v = ((t * sp * kN + i / 9) % 1 + 1) % 1;
    G.pulsesH[i].position.copy(G.hc.getPointAt(u)); G.pulsesN[i].position.copy(G.nc.getPointAt(v)); G.pulsesH[i].visible = kH > 0; G.pulsesN[i].visible = kN > 0; } }
let lastCordKey = '';
function render(t) {
  const c = CAM(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
  const inPlan = t >= T.cutA && t < T.cutB, closeUp = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]) < .5;
  sky.aim(inPlan ? V(DX + 1.5, 0, -4.5) : V(.3, .8, .5), inPlan ? 12 : 3, 200, 50);
  // GFCI: cover opens at "let's cut it open", closes again after cut B (the reminder to press TEST)
  const open1 = t < T.cutB ? t - T.cut : -1; G1.sp.update(open1);
  const fa1 = 1 - seg(t, T.cut - .05, T.cut + .3); const faceA = t >= T.cutB ? 1 : fa1; G1.face.visible = faceA > .01; G1.face.traverse(o => { if (o.material) o.material.opacity = faceA; });
  G2.sp.update(t - T.normal + .2); const fa2 = 1 - seg(t, T.normal - .25, T.normal + .1); G2.face.visible = fa2 > .01; G2.face.traverse(o => { if (o.material) o.material.opacity = fa2; });
  cavL.intensity = seg(t, T.cut + .5, T.cut + 1.2) * (t < T.cutB ? .05 : 0); cavL2.intensity = seg(t, T.normal + .8, T.normal + 1.3) * .05; renderer.toneMappingExposure = closeUp ? .78 : .9;
  // the leak: replay of the fall from "a hair dryer", current through the body from "takes a new path"
  const hookFall = dryerAt(t - .35); let fallen = hookFall;
  if (t > T.dryer + .2 - .001 && t < T.cutA) fallen = dryerAt(t - T.dryer - .3); else if (t >= 6.6 && t < T.dryer + .2) fallen = dryerAt(-1); else if (t >= T.cutA) fallen = dryerAt(9);
  const ck = dryer.position.toArray().map(v => v.toFixed(3)).join(); if (ck !== lastCordKey) { lastCordKey = ck; setCord(dryer.localToWorld(V(.04, -.14, 0))); }
  const leakU = eio(seg(t, T.path + .3, T.ground + 1.0)), leakOff = t > T.trip ? seg(t, T.trip, T.trip + .1) : 0;
  const imb = t > T.path + .3 && t < T.trip;   // current leaking → less comes back
  leak.set(0, leakU * (1 - leakOff)); leak.mesh.visible = leakU > 0 && leakOff < 1 && t < T.cutA;
  // pulses: flowing unless tripped; GFCI trips in the hook (at the splash) and at "it cuts the power"
  const hookTrip = t < 6.6 && t > 1.0, tripped = hookTrip || (t > T.trip && t < T.cutB) || (t > T.press + .6 && t < T.end);
  pulses(G1, t, tripped ? 0 : 1, tripped ? 0 : (imb ? .82 : 1)); pulses(G2, t, 1, t > T.normal ? .82 : 1);
  G1.arm.rotation.z = tripped ? .5 * spring(Math.min(t - (t > T.press ? T.press + .6 : T.trip), 2)) : 0;
  if (G1.reset) { const out = tripped ? .004 : 0; G1.reset.position.z = .002 + out; G1.led.material.color.set(tripped ? '#c92a2a' : '#2f9e44'); G1.led.material.emissive.set(tripped ? '#c92a2a' : '#2f9e44'); }
  if (G1.ring) G1.ring.material.emissiveIntensity = 1.2 * env(t, T.sensor + .3, T.dryer, .3, .3) + 2.2 * env(t, T.notices, T.fast, .2, .4) * (.6 + .4 * Math.sin(t * 20));
  // finger presses TEST after cut B
  const fp = env(t, T.press + .1, T.ifp + .3, .35, .4), push = env(t, T.press + .45, T.press + .9, .1, .15);
  finger.visible = fp > .01 && t >= T.cutB; finger.position.set(OUT1.x - .012, OUT1.y - .004, .015 + (1 - fp) * .09 + .03 - push * .022);
  if (G1.test) G1.test.position.z = .002 - push * .002;
  // splash + sparks when the dryer hits the water (hook and replay)
  for (const [S, k, col] of [[splash, 1, 0], [sparks, .6, 1]]) { const tt = (t > T.dryer ? t - T.dryer - .3 - .55 : t - .35 - .55); S.pts.visible = tt > 0 && tt < (col ? .35 : .9) && t < T.cutA;
    if (S.pts.visible) { for (let i = 0; i < S.n; i++) { const [a, b, d] = S.s[i]; const an = a * 6.28, v = (col ? .8 : .5) + b * .6; S.p.set([.02 + Math.cos(an) * v * tt * .6, .78 + (1.2 + d * 1.5) * tt * k - 4.9 * tt * tt, .27 + Math.sin(an) * v * tt * .6], i * 3); } S.g.attributes.position.needsUpdate = true; S.pts.material.opacity = 1 - seg(tt, .2, col ? .35 : .9); } }
  // mannequin: flinch in the hook, reaches into the sink for the replay path, presses nothing (the finger is a close-up)
  applyPose(man, poseAt([[0, POSE.stand], [.95, POSE.flinch], [2.6, POSE.stand], [T.path + .2, REACH], [T.fast + .6, POSE.stand]], t, .3));
  man.visible = !closeUp && !inPlan;
  // floor plan markers pop on their words
  for (const [n, tk] of [['bathroom', T.bath], ['kitchen', T.kit], ['garage', T.gar], ['outdoors', T.outd]]) { const k = spring(Math.max(0, t - tk), 9, .4); MARK[n].scale.setScalar(Math.max(.001, k)); }
  water.material.color.set('#9fcbe2');
  post.dof.focus = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); post.dof.aper = closeUp ? .5 : 1.3; post.dof.maxCoc = closeUp ? 5 : 8;
  post.composer.render();
  OV.clear();
  const tagAt = (text, p, off, a, o) => { if (a <= 0) return; const s = toScreen(p); if (s[2] > 1) return; OV.tag(text, s[0] + off[0], s[1] + off[1], s[0], s[1], a, { size: 40, ...o }); };
  tagAt('TEST', V(OUT1.x - .012, OUT1.y, .013), [-210, -230], env(t, T.btn + .4, T.cut - .1, .3, .3));
  tagAt('RESET', V(OUT1.x + .012, OUT1.y, .013), [200, -300], env(t, T.btn + .9, T.cut - .1, .3, .3));
  tagAt('sensor', V(OUT1.x + .013, OUT1.y - .012, -.02), [220, -330], env(t, T.sensor + .3, T.dryer, .3, .3));
  const outA = 10, backA = imb ? 9.995 : 10;
  tagAt('out  ' + outA.toFixed(3) + ' A', V(OUT1.x - .008, OUT1.y - .03, -.022), [-230, 330], env(t, T.out + .4, T.sensor, .3, .3) + env(t, T.notBack, T.fortieth, .3, .3));
  tagAt('back  ' + backA.toFixed(3) + ' A', V(OUT1.x + .008, OUT1.y - .03, -.022), [230, 450], env(t, T.back + .2, T.sensor, .3, .3) + env(t, T.notBack + .3, T.fortieth, .3, .3));
  tagAt('5 mA missing', V(OUT1.x, OUT1.y - .012, -.02), [0, -400], env(t, T.ma, T.cuts, .3, .3));
  tagAt('0.025 s', V(OUT1.x - .012, OUT1.y + .045, -.02), [-160, -360], env(t, T.fortieth + .6, T.fast, .3, .3));
  tagAt('normal outlet: no sensor', V(OUT2.x, OUT2.y - .012, -.02), [0, -400], env(t, T.normal + .9, T.cutA, .3, .3));
  for (const [n, tk] of [['bathroom', T.bath], ['kitchen', T.kit], ['garage', T.gar], ['outdoors', T.outd]]) tagAt(n, MARK[n].getWorldPosition(new THREE.Vector3()), [0, -200], env(t, tk, T.cutB, .25, .2));
  tagAt('press monthly', V(OUT1.x - .012, OUT1.y, .013), [-180, -330], env(t, T.press + .2, T.end, .3, .3));
  OV.caption(CAP, t);
  OV.flash((t > .9 && t < 1.0 ? .35 : 0) + (t >= T.cutA && t < T.cutA + .1) * .2 + (t >= T.cutB && t < T.cutB + .1) * .2);
}
const EV = [
  { t: 0, type: 'room', dur: T.cutA }, { t: 0, type: 'hum', dur: 1.0, f: 180 }, { t: .9, type: 'splash' }, { t: .95, type: 'zap', dur: .15, gain: 1.2 }, { t: 1.0, type: 'trip' },
  { t: T.look, type: 'whoosh', dur: 1.6, gain: .5 }, { t: T.btn + .4, type: 'tick' }, { t: T.btn + .9, type: 'tick' }, { t: T.cut - .05, type: 'seam', gain: .7 }, { t: T.cut + .45, type: 'crack', gain: .6 }, { t: T.cut + .5, type: 'slide', gain: .6 },
  { t: T.out, type: 'hum', dur: T.dryer - T.out, f: 120 }, { t: T.sensor + .3, type: 'tick' }, { t: T.dryer + .3, type: 'whoosh', dur: .8, gain: .5 }, { t: T.dryer + .85, type: 'splash' },
  { t: T.path + .3, type: 'zap', dur: T.ground + 1 - T.path - .3 }, { t: T.notBack, type: 'hum', dur: T.trip - T.notBack, f: 120 }, { t: T.ma, type: 'tick' }, { t: T.notices, type: 'heart', dur: T.trip - T.notices },
  { t: T.trip, type: 'trip' }, { t: T.fortieth + .6, type: 'tick' }, { t: T.normal + .2, type: 'seam', gain: .6 }, { t: T.normal + .7, type: 'slide', gain: .5 }, { t: T.normal + 1, type: 'zap', dur: T.cutA - T.normal - 1, gain: .5 },
  { t: T.cutA, type: 'cut' }, { t: T.bath, type: 'pop' }, { t: T.kit, type: 'pop' }, { t: T.gar, type: 'pop' }, { t: T.outd, type: 'pop' }, { t: T.cutB, type: 'cut' }, { t: T.cutB, type: 'room', dur: DUR - T.cutB },
  { t: T.press + .55, type: 'trip' }, { t: T.repl, type: 'tick' }, { t: T.end, type: 'whoosh', dur: 2, gain: .5 },
];
EV.push({ t: 0, type: 'beats', T });
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && (o.material.blending === THREE.AdditiveBlending || o.material.depthTest === false)))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
window.DUR = DUR; window.EV = EV; window.render = render; window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post, T };
window.READY = true;
