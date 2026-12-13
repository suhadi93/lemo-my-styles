// What Happens When You Flush? — Bedah 3D film (1080×1920, 30 fps). Section plane z = 0: everything behind it stays, the front half slides away.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, track, env, mulberry } from '/core/lib.js';
import { COL, TEX, makeTextures, makeSky, mat, box, floorTiles, glowTube, plasterMat, brickMat } from './world.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, at } from './story.js';

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .95;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, .02, 900);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .3, aoThickness: .5, aoScale: 1.2, aoAmt: .5 });
post.bloom.strength = .45; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .25;
makeTextures();
const sky = makeSky(scene, renderer); sky.hemi.intensity = 1.0; scene.environmentIntensity = .55;
scene.fog = new THREE.Fog('#d6e7f5', 40, 160);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BACK = [new THREE.Plane(V(0, 0, -1), 0)];                 // keep z <= 0
const FRONTP = new THREE.Plane(V(0, 0, 1), 0); const FRONT = [FRONTP];

const T = {
  slice: at('let\'s slice'), push: at('when you push'), flap: at('a flapper') + .3, rush: at('of water rushes'), fills: at('it fills'), trap: at('called the trap'),
  siphon: at('and starts a'), pulls: at('that pulls'), notice: at('but notice'), stays: at('some water always'), seal: at('is a seal'), gas: at('sewer gas'),
  follow: at('now follow'), slope: at('it slopes'), grav: at('gravity'), upHere: at('and up here'), vent: at('it\'s a vent'), air: at('it lets air'),
  yard: at('under the yard'), sewer: at('city sewer'), plant: at('treatment plant'), clean: at('there the water'), rivers: at('the rivers'), end: at('so did') - .15,
};
T.cut = T.end;

// —— helpers ——
const tile = (w, h, col = '#e9eef0') => mat(col, { map: (() => { const t = TEX.tile.clone(); t.needsUpdate = true; t.repeat.set(w / .3, h / .3); return t; })(), roughness: .35 });
function clipAll(g, planes, side = THREE.DoubleSide) { g.traverse(o => { if (!o.material) return; const f = m => { const c = m.clone(); c.clippingPlanes = planes; c.side = side; c.clipShadows = true; return c; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); return g; }
const back = new THREE.Group(), front = new THREE.Group(); scene.add(back, front);

// —— house: x ∈ [-1.95, 1.95], z ∈ [-.75, 2.55]; floor top y = 0; ceiling 2.6 ——
const wallC = '#f1e8d8', TH = .15, Z0 = -.6, Z1 = 2.4, X0 = -1.8, X1 = 1.8, WH = 2.6;
function slab(g, x0, x1, y0, y1, z0, z1, m) { const me = box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(me); return me; }
const cutFace = brickMat(1, 1);
// back half
slab(back, X0 - TH, X1 + TH, 0, WH, Z0 - TH, Z0, [cutFace, cutFace, cutFace, cutFace, tile(3.9, 2.6, '#dfe8ea'), plasterMat(wallC, 4, 3)]);
for (const [a, b] of [[X0 - TH, X0], [X1, X1 + TH]]) slab(back, a, b, 0, WH, Z0, 0, [plasterMat(wallC, 1, 3), plasterMat(wallC, 1, 3), cutFace, cutFace, cutFace, cutFace]);
slab(back, X0 - TH, X1 + TH, -.15, 0, Z0 - TH, 0, mat(COL.concrete)); back.add(floorTiles(X1 - X0, -Z0, 0, Z0 / 2, .005, '#d8dde0'));
slab(back, X0 - TH, X1 + TH, WH, WH + .15, Z0 - TH, 0, plasterMat('#f4efe6', 4, 1));
// roof (ridge along x at z = .9): back slope piece up to the section, gable ends
const EZ0 = Z0 - TH - .45, EZ1 = Z1 + TH + .45, RZ = (EZ0 + EZ1) / 2, RY0 = WH + .15, RISE = 1.3;
const roofM = mat('#ffffff', { map: (() => { const t = TEX.roof.clone(); t.needsUpdate = true; t.repeat.set(2.5, 1); return t; })(), roughness: .7 });
function roofBoard(g, za, zb) { const ya = RY0 + RISE * (za - EZ0) / (RZ - EZ0) * (za <= RZ ? 1 : 0), yb = RY0 + RISE * (zb - EZ0) / (RZ - EZ0);
  const L = Math.hypot(zb - za, yb - ya), me = box(X1 - X0 + 1.2, .06, L, roofM, 0, (ya + yb) / 2 + .03, (za + zb) / 2); me.rotation.x = -Math.atan2(yb - ya, zb - za); g.add(me); }
roofBoard(back, EZ0, 0);
const yAt = z => z <= RZ ? RY0 + RISE * (z - EZ0) / (RZ - EZ0) : RY0 + RISE * (EZ1 - z) / (EZ1 - RZ);
function gable(g, za, zb) { const s = new THREE.Shape(); const zw0 = Math.max(za, Z0 - TH), zw1 = Math.min(zb, Z1 + TH); const yw = z => RY0 + (yAt(z) - RY0) * .92;
  s.moveTo(zw0, RY0); s.lineTo(zw1, RY0); if (zb > RZ && za < RZ) { s.lineTo(zw1, yw(zw1)); s.lineTo(RZ, yw(RZ)); s.lineTo(zw0, yw(zw0)); } else { s.lineTo(zw1, yw(zw1)); s.lineTo(zw0, yw(zw0)); } s.closePath();
  for (const x of [X0 - TH, X1 + TH]) { const me = new THREE.Mesh(new THREE.ShapeGeometry(s), plasterMat(wallC, 3, 2)); me.material.side = THREE.DoubleSide; me.rotation.y = -Math.PI / 2; me.position.x = x; me.scale.x = 1; g.add(me);
    // ShapeGeometry x → world -z after rotation.y = -π/2; mirror back
    me.rotation.y = Math.PI / 2; me.scale.x = -1; } }
gable(back, Z0 - TH, 0);
// front half
slab(front, X0 - TH, X1 + TH, 0, WH, Z1, Z1 + TH, [cutFace, cutFace, cutFace, cutFace, plasterMat(wallC, 4, 3), plasterMat(wallC, 4, 3)]);
for (const [a, b] of [[X0 - TH, X0], [X1, X1 + TH]]) slab(front, a, b, 0, WH, 0, Z1, plasterMat(wallC, 3, 3));
slab(front, X0 - TH, X1 + TH, -.15, 0, 0, Z1 + TH, mat(COL.concrete)); front.add(floorTiles(X1 - X0, Z1, 0, Z1 / 2, .005, '#d8dde0'));
slab(front, X0 - TH, X1 + TH, WH, WH + .15, 0, Z1 + TH, plasterMat('#f4efe6', 4, 3));
roofBoard(front, 0, RZ); { const me = box(X1 - X0 + 1.2, .06, Math.hypot(EZ1 - RZ, RISE), roofM, 0, RY0 + RISE / 2 + .03, (RZ + EZ1) / 2); me.rotation.x = Math.atan2(RISE, EZ1 - RZ); front.add(me); }
gable(front, 0, Z1 + TH);
front.add(box(.06, 2.05, .9, mat(COL.teak, { roughness: .6 }), X1 - .03, 1.02, 1.4));
// ground: grass top, soil section face at z = 0 behind; the front ground slides away with the house
const grass = (w, d) => mat(COL.grass, { map: (() => { const t = TEX.grass.clone(); t.needsUpdate = true; t.repeat.set(w / 3, d / 3); return t; })() });
back.add(box(60, .04, 40, grass(60, 40), 0, -.02, -20.5, { cast: false })); back.children.at(-1).position.x = 8;
front.add(box(60, .04, 14, grass(60, 14), 8, -.02, 7, { cast: false }));
const soilM = mat('#ffffff', { map: (() => { const t = TEX.soil.clone(); t.needsUpdate = true; t.repeat.set(12, 1.3); return t; })(), roughness: 1 });
{ const me = new THREE.Mesh(new THREE.PlaneGeometry(60, 4), soilM); me.position.set(8, -2.04, -.01); me.receiveShadow = true; back.add(me);
  const fr = box(60, 4, .5, soilM, 8, -2.04, .25); front.add(fr); }
// street + kerb at x ∈ [8.5, 14.5]
back.add(box(6, .06, 40, mat(COL.asphalt, { roughness: .95 }), 11.5, .0, -20, { cast: false })); front.add(box(6, .06, 14, mat(COL.asphalt, { roughness: .95 }), 11.5, .0, 7, { cast: false }));
// a few trees and a neighbour
for (const [x, z, s] of [[5, -4, 1.1], [-5, -3, 1.2], [17, -6, 1.3], [6.5, -12, 1], [-7, -9, 1.2]]) { back.add(box(.2 * s, 2 * s, .2 * s, mat('#5b4330'), x, s, z)); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 * s, 1), mat('#4d7c3a', { flatShading: true })); cr.position.set(x, 2.6 * s, z); cr.castShadow = true; back.add(cr); }

// —— toilet (profile in the section plane, front toward +x) ——
const porcelain = mat('#e9e9e4', { roughness: .3 });
const TX = -1.2;   // bowl centre
const tg = new THREE.Group(); scene.add(tg);
// bowl shell (lathe) and pedestal
const bowlPts = [[0, .22], [.07, .22], [.13, .27], [.17, .34], [.2, .41], [.215, .44], [.2, .455], [.17, .45]].map(([r, y]) => new THREE.Vector2(r, y));
const pedPts = [[.1, 0], [.14, .02], [.13, .1], [.11, .2], [.16, .3], [.21, .42]].map(([r, y]) => new THREE.Vector2(r, y));
function toiletHalf(planes) { const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 40), porcelain); b.scale.set(1.25, 1, .95); b.position.x = TX; g.add(b);
  const p = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 40), porcelain); p.scale.set(1.25, 1, .95); p.position.x = TX - .05; g.add(p);
  const seat = new THREE.Mesh(new THREE.TorusGeometry(.19, .022, 10, 40), porcelain); seat.rotation.x = Math.PI / 2; seat.scale.set(1.2, .95, 1); seat.position.set(TX, .47, 0); g.add(seat);
  // tank: open box (walls), lid
  for (const [w, h, d, x, y, z] of [[.02, .42, .44, -1.77, .66, 0], [.02, .42, .44, -1.55, .66, 0], [.24, .02, .44, -1.66, .45, 0], [.24, .42, .02, -1.66, .66, -.21], [.24, .42, .02, -1.66, .66, .21], [.27, .04, .47, -1.66, .89, 0]]) g.add(box(w, h, d, porcelain, x, y, z));
  return clipAll(g, planes); }
tg.add(toiletHalf(BACK)); const tgF = toiletHalf(FRONT); front.add(tgF);
// trapway, flange and drain (half pipes in the section), vent stack
const pvc = mat('#dcdcd6', { roughness: .45 });
const TRAPW = [[TX - .02, .24, 0], [TX - .1, .16, 0], [TX - .2, .15, 0], [TX - .27, .22, 0], [TX - .3, .3, 0], [TX - .36, .3, 0], [TX - .4, .2, 0], [TX - .4, .02, 0]];
const DRAIN = [[TX - .4, .02, 0], [TX - .4, -.3, 0], [TX - .36, -.48, 0], [TX - .2, -.55, 0], [1.4, -.6, 0], [4, -.66, 0], [7, -.72, 0], [9.8, -.78, 0], [10.3, -.9, 0], [10.6, -1.6, 0], [10.8, -2.0, 0], [11.0, -2.1, 0]];
const VENT = [[.9, -.6, 0], [.9, -.3, 0], [.9, 1, 0], [.9, 2.6, 0], [.9, 3.85, 0]];
const halfPipe = (pts, r, m) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .1); const me = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(80, pts.length * 30), r, 14, false), m.clone()); me.material.clippingPlanes = BACK; me.material.side = THREE.DoubleSide; me.castShadow = true; return me; };
scene.add(halfPipe(TRAPW, .045, porcelain), halfPipe(DRAIN, .05, pvc), halfPipe(VENT, .05, pvc));
scene.add(box(.14, .02, .14, mat('#888', { metalness: .7, roughness: .4 }), TX - .4, .005, 0));
// vent cap above the roof
{ const cap = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .05, 20), pvc); cap.position.set(.9, 3.87, 0); scene.add(cap); }
// sewer main: big concrete pipe running along -z, open end in the section
const main = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 70, 40, 1, true, 0, Math.PI * 2), mat('#9c9890', { side: THREE.DoubleSide, roughness: .9 })); main.rotation.x = Math.PI / 2; main.position.set(11, -2.6, -35); scene.add(main);
const ring = new THREE.Mesh(new THREE.RingGeometry(.5, .58, 40), mat('#8d8a83', { side: THREE.DoubleSide })); ring.position.set(11, -2.6, .001); scene.add(ring);
const mainWater = new THREE.Mesh(new THREE.PlaneGeometry(.84, 70), new THREE.MeshStandardMaterial({ color: '#5b7f8f', roughness: .1, metalness: .2 })); mainWater.rotation.x = -Math.PI / 2; mainWater.position.set(11, -2.86, -35); scene.add(mainWater);

// —— water ——
const waterM = new THREE.MeshStandardMaterial({ color: '#8cc7e8', roughness: .05, metalness: .1, transparent: true, opacity: .78, side: THREE.DoubleSide, clippingPlanes: BACK });
const tankW = box(.2, .3, .4, waterM, -1.66, .61, -.0); tankW.castShadow = false; scene.add(tankW);
const bowlW = new THREE.Mesh(new THREE.CircleGeometry(1, 40), waterM); bowlW.rotation.x = -Math.PI / 2; bowlW.position.set(TX, .3, 0); scene.add(bowlW);
const sealM = new THREE.MeshStandardMaterial({ color: '#8cc7e8', emissive: COL.ice, emissiveIntensity: 0, roughness: .1, transparent: true, opacity: .85, side: THREE.DoubleSide, clippingPlanes: BACK });
const sealW = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(TRAPW.slice(0, 5).map(p => V(...p))), 60, .041, 12), sealM); scene.add(sealW);
const flapper = new THREE.Group(); flapper.position.set(-1.72, .47, 0); scene.add(flapper); flapper.add(box(.11, .015, .11, mat('#3a3a3a'), .055, 0, 0));
const lever = new THREE.Group(); lever.position.set(-1.55, .8, .12); scene.add(lever); lever.add(box(.1, .015, .02, mat('#c9ced3', { metalness: .9, roughness: .3 }), .05, 0, 0));
// orange flush: tank → rim → bowl → trap → drain → sewer
const FLOW = [[-1.72, .5, 0], [-1.68, .44, 0], [-1.55, .43, 0], [-1.4, .44, 0], [TX - .1, .34, 0], [TX - .02, .25, 0], ...TRAPW.slice(1), ...DRAIN.slice(1)];
const flow = glowTube(FLOW, .017, COL.orange, 2.5); scene.add(flow.mesh); flow.set(0, 0);
const swirl = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 8, 48, Math.PI * 1.6), new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 3 })); swirl.rotation.x = Math.PI / 2; swirl.position.set(TX, .31, 0); scene.add(swirl);
const lenAt = (pts, k) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .05); const L = c.getLength(); const ls = c.getLengths(400); const sub = new THREE.CatmullRomCurve3(pts.slice(0, k + 1).map(p => V(...p)), false, 'catmullrom', .05); return sub.getLength() / L; };
const F_TRAP0 = lenAt(FLOW, 5), F_TRAP1 = lenAt(FLOW, 5 + TRAPW.length - 1), F_FLOOR = lenAt(FLOW, 5 + TRAPW.length + 1), F_END = 1;
// sewer gas below the trap, blocked by the seal (grey-green wisps)
const NG = 90, gPos = new Float32Array(NG * 3), gS = []; { const R = mulberry(8); for (let i = 0; i < NG; i++) gS.push([R(), R(), R()]); }
const gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
const gas = new THREE.Points(gG, new THREE.PointsMaterial({ color: '#a6b07a', size: .03, transparent: true, opacity: .7, depthWrite: false })); gas.frustumCulled = false; scene.add(gas);
// air into the vent (ice blue)
const NA = 80, aPos = new Float32Array(NA * 3), aS = []; { const R = mulberry(12); for (let i = 0; i < NA; i++) aS.push([R(), R()]); }
const aG = new THREE.BufferGeometry(); aG.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
const air = new THREE.Points(aG, new THREE.PointsMaterial({ color: '#bfeaff', size: .035, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); air.frustumCulled = false; scene.add(air);
// x-ray of the sewer line to the treatment plant, and the plant + river far away
const PLZ = -62;
const xr = glowTube([[11, -2.6, 0], [11, -2.6, -20], [11, -2.6, -45], [11, -1.0, PLZ + 6]], .12, COL.orange, 3.5); xr.mat.depthTest = false; xr.mat.transparent = true; xr.mesh.renderOrder = 10; scene.add(xr.mesh); xr.set(0, 0);
{ const conc = mat('#c9c6bf'), wat = new THREE.MeshStandardMaterial({ color: '#6f9cb2', roughness: .1, metalness: .2 });
  for (const [x, z, r] of [[6, PLZ, 4], [16, PLZ, 4], [6, PLZ - 10, 3.2], [16, PLZ - 10, 3.2], [26, PLZ - 4, 2.6]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.4, 48), conc); t.position.set(x, .7, z); t.castShadow = t.receiveShadow = true; scene.add(t); const w = new THREE.Mesh(new THREE.CircleGeometry(r - .2, 48), wat); w.rotation.x = -Math.PI / 2; w.position.set(x, 1.38, z); scene.add(w);
    const arm = box(r * 1.9, .12, .2, mat('#7d8288', { metalness: .6 }), x, 1.55, z); arm.userData.spin = true; scene.add(arm); }
  scene.add(box(8, 3.5, 5, plasterMat('#e6e2d8', 8, 4), 26, 1.75, PLZ + 6), box(8.4, .2, 5.4, mat('#7f8a93'), 26, 3.6, PLZ + 6));
  const river = new THREE.Mesh(new THREE.PlaneGeometry(220, 9), new THREE.MeshStandardMaterial({ color: '#5f93b5', roughness: .08, metalness: .2 })); river.rotation.x = -Math.PI / 2; river.position.set(10, .02, PLZ - 22); scene.add(river); }
const clean = glowTube([[16, 1.2, PLZ - 10], [16, .3, PLZ - 14], [15, .1, PLZ - 19]], .18, COL.ice, 2.5); scene.add(clean.mesh); clean.set(0, 0);
const spinArms = []; scene.traverse(o => { if (o.userData.spin) spinArms.push(o); });
front.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
const roomL = new THREE.PointLight('#fff1dc', 5, 6, 1.2); roomL.position.set(0, 2.3, .5); scene.add(roomL);
// seam drawn along the section line before the front half goes
const seamM = new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 6 });
const seam = new THREE.Group(); scene.add(seam);
for (const [w, h, x, y] of [[X1 - X0 + .3, .012, 0, .01], [.012, WH, X0 - TH, WH / 2], [.012, WH, X1 + TH, WH / 2], [X1 - X0 + .3, .012, 0, WH - .01]]) seam.add(box(w, h, .012, seamM, x, y, .001, { cast: false }));

// —— camera ——
const C = (x, y, z, lx, ly, lz, f) => [x, y, z, lx, ly, lz, f];
const CAM = track([
  [0, C(.6, 1.55, 1.1, TX, .35, 0, 46)],
  [T.slice - .1, C(-.75, 1.05, .55, TX, .3, 0, 44)],
  [T.slice + 1.9, C(-.3, .9, 3.6, -1.0, .45, 0, 44)],
  [T.rush + 1.5, C(-.9, .75, 1.9, -1.4, .48, 0, 42)],
  [T.siphon + .8, C(-1.1, .55, 1.6, -1.45, .28, 0, 42)],
  [T.stays + 1, C(-1.15, .5, 1.6, -1.45, .25, 0, 42)],
  [T.gas + .8, C(-1.25, .1, 1.7, -1.55, .0, 0, 44)],
  [T.follow + 1.5, C(-.6, -.2, 2.4, -.9, -.45, 0, 46)],
  [T.grav + .5, C(4.8, -.1, 3.2, 5.0, -.65, 0, 46)],
  [T.upHere + .2, C(5.8, .4, 4.2, 4.5, -.2, 0, 46)],
  [T.vent + .4, C(2.6, 5.2, -4.8, .9, 3.5, -.2, 40)],
  [T.air + .2, C(3.6, 3.4, 1.6, .9, 2.4, 0, 46)],
  [T.air + 1.6, C(1.4, 1.6, 3.4, .9, 1.3, 0, 46)],
  [T.yard - .3, C(3.2, -.1, 3.0, 2.0, -.55, 0, 46)],
  [T.sewer + .9, C(11.8, -1.5, 3.2, 10.9, -2.3, 0, 46)],
  [T.plant + .8, C(15, 13, 9, 11, 0, -40, 44)],
  [T.cut - .01, C(22, 11, -36, 13, 0, PLZ - 8, 46)],
  [T.cut, C(2.4, 5.0, -4.2, .9, 3.6, -.1, 40)],
  [DUR, C(2.0, 4.7, -3.6, .9, 3.6, -.1, 38)],
]);
const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
function render(t) {
  const c = CAM(t); camera.position.set(c[0], c[1], c[2]); const dd = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); camera.lookAt(c[3], c[4] - (dd < 6 ? .1 * dd : 0), c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
  sky.aim(V(c[3], 0, Math.min(0, c[5])), Math.max(6, dd * .8), 30, 55);
  // slice: seam draws, then the front half slides toward the camera and fades
  const sd = eio(seg(t, T.slice, T.slice + .45)); seam.visible = t > T.slice && t < T.slice + 1.6; seam.scale.set(Math.max(sd, .001), 1, 1);
  seamM.emissiveIntensity = 6 * (1 - seg(t, T.slice + .9, T.slice + 1.6));
  const fo = eo(seg(t, T.slice + .5, T.slice + 1.7)); front.position.z = fo * 2.5; FRONTP.constant = -front.position.z; front.visible = fo < .999;
  front.traverse(o => { if (!o.material) return; for (const m of [o.material].flat()) { m.transparent = fo > 0; m.opacity = 1 - fo; m.depthWrite = fo < .5; } });
  roomL.intensity = 2.5;
  // flush: lever, flapper, tank level, bowl level, orange flow head
  lever.rotation.z = -.5 * env(t, T.push + .4, T.flap + 1.4, .25, .4);
  flapper.rotation.z = 1.1 * env(t, T.flap - .1, T.rush + 2.2, .3, .5);
  const tankL = 1 - .85 * eio(seg(t, T.rush - .3, T.fills)) + .85 * eio(seg(t, T.seal, T.gas + 2)); tankW.scale.y = Math.max(.05, tankL); tankW.position.y = .45 + .3 * tankW.scale.y / 2 + .01;
  const bowlL = .3 + .06 * env(t, T.rush, T.siphon, .6, .4) - .09 * env(t, T.siphon + .4, T.stays + .2, .6, 1.4); bowlW.position.y = bowlL; const rr = .1 + (bowlL - .22) * 1.05; bowlW.scale.setScalar(Math.max(.02, rr * 1.2));
  // hook: the flush swirl in the bowl
  const sw = env(t, .2, T.slice + .2, .3, .4) + env(t, T.rush + .2, T.siphon + 2, .3, .5); swirl.visible = sw > .01; swirl.rotation.z = -t * 9; swirl.material.emissiveIntensity = 2 * sw; swirl.scale.setScalar(.5 + .5 * sw); swirl.position.y = bowlL + .01;
  // flow head: tank → bowl (rush), through the trap (fills / siphon), down to the floor and the sewer (follow → sewer)
  let head = 0; head = Math.max(head, lerp(0, F_TRAP0, eio(seg(t, T.rush, T.fills))));
  head = Math.max(head, lerp(F_TRAP0, F_FLOOR, eio(seg(t, T.fills, T.pulls + 1))));
  head = Math.max(head, lerp(F_FLOOR, F_END, seg(t, T.follow, T.sewer + .6)));
  const tailK = t < T.follow ? 0 : seg(t, T.follow, T.sewer);
  const on = env(t, T.rush - .1, T.stays, .2, .8) + env(t, T.follow - .2, T.plant + 1.5, .4, .8);
  flow.set(Math.max(0, head - (t < T.follow ? .5 : .14)) * (t < T.follow ? 1 : 1) * 0 + Math.max(0, head - (t < T.follow ? .3 : .14)), head); flow.mesh.visible = on > .01; flow.mat.emissiveIntensity = 2.5 * clamp(on);
  // seal glow, sewer gas
  sealM.emissiveIntensity = 2.2 * env(t, T.seal - .2, T.follow, .4, .6);
  const ga = env(t, T.gas - .3, T.follow + .2, .4, .5); gas.visible = ga > .01; gas.material.opacity = .75 * ga;
  if (gas.visible) for (let i = 0; i < NG; i++) { const [a, b, d] = gS[i]; const u = (t * .25 + a) % 1; const y = -.5 + u * .62; gPos.set([TX - .4 + (b - .5) * .06 + Math.sin(u * 8 + d * 6) * .015, Math.min(y, .1 - b * .05), (d - .5) * .02 + .03], i * 3); }
  gG.attributes.position.needsUpdate = true;
  const aa = env(t, T.air - .2, T.yard, .4, .6); air.visible = aa > .01; air.material.opacity = .8 * aa;
  if (air.visible) for (let i = 0; i < NA; i++) { const [a, b] = aS[i]; const u = (t * .3 + a) % 1; aPos.set([.9 + (b - .5) * .05, 3.95 - u * 4.4, .055], i * 3); }
  aG.attributes.position.needsUpdate = true;
  xr.set(0, eio(seg(t, T.sewer + .9, T.plant + .6))); xr.mesh.visible = t > T.sewer + .9 && t < T.cut;
  clean.set(0, eio(seg(t, T.clean + .4, T.rivers + .5)));
  spinArms.forEach((a, i) => a.rotation.y = t * .3 + i);
  post.dof.focus = dd; post.dof.aper = 1.3; post.dof.maxCoc = 8;
  post.composer.render();
  OV.clear();
  const tagAt = (text, p, off, a, o) => { if (a <= 0) return; const s = toScreen(p); if (s[2] > 1) return; OV.tag(text, s[0] + off[0], s[1] + off[1], s[0], s[1], a, { size: 40, ...o }); };
  tagAt('flapper', V(-1.68, .47, 0), [160, -300], env(t, T.flap - .2, T.rush + 1.2, .3, .3));
  tagAt('trap', V(TX - .3, .3, 0), [-90, -330], env(t, T.trap, T.siphon + 1.5, .3, .3));
  tagAt('water seal', V(TX - .12, .17, 0), [150, -330], env(t, T.seal, T.follow - .2, .3, .3), { bg: 'rgba(30,70,95,.85)' });
  tagAt('sewer gas', V(TX - .4, -.3, .03), [-60, 250], env(t, T.gas, T.follow - .2, .3, .3));
  tagAt('¼ in. drop per foot', V(5, -.68, 0), [0, -320], env(t, T.slope + .6, T.upHere, .3, .3));
  tagAt('vent', V(.9, 3.8, 0), [140, -260], env(t, T.vent, T.yard - .2, .3, .3));
  tagAt('city sewer line', V(11, -2.6, 0), [-80, -330], env(t, T.sewer, T.plant - .2, .3, .3));
  tagAt('treatment plant', V(16, 1.5, PLZ), [0, -260], env(t, T.plant + .2, T.cut, .3, .3));
  tagAt('vent', V(.9, 3.86, 0), [-150, -300], env(t, T.cut + .3, DUR, .3, .3));
  OV.caption(CAP, t);
  OV.flash(t >= T.cut && t < T.cut + .1 ? .2 : 0);
}
const EV = [
  { t: .2, type: 'flush', dur: 2.6 }, { t: 0, type: 'room', dur: T.follow + 1 }, { t: T.slice - .1, type: 'seam' }, { t: T.slice + .5, type: 'crack' }, { t: T.slice + .55, type: 'slide' }, { t: T.slice + .8, type: 'whoosh', dur: 1.3 },
  { t: T.push + .4, type: 'tap' }, { t: T.flap - .1, type: 'tick' }, { t: T.rush - .2, type: 'flush', dur: T.pulls + 1.6 - T.rush }, { t: T.siphon + .6, type: 'water', dur: 1.8, gain: 1.2 }, { t: T.trap, type: 'tick' },
  { t: T.stays, type: 'water', dur: 2.4, gain: .5 }, { t: T.seal, type: 'tick' }, { t: T.gas, type: 'gas', dur: 3.5 }, { t: T.follow, type: 'whoosh', dur: 1.6, gain: .6 }, { t: T.follow, type: 'flow', dur: T.sewer - T.follow + .6 },
  { t: T.slope + .6, type: 'tick' }, { t: T.upHere, type: 'whoosh', dur: 2, gain: .6 }, { t: T.vent, type: 'tick' }, { t: T.air, type: 'draft', dur: 2.6 }, { t: T.air, type: 'birds', dur: 6 },
  { t: T.sewer, type: 'tick' }, { t: T.sewer + .6, type: 'water', dur: 2.6, gain: .8 }, { t: T.sewer + .9, type: 'whoosh', dur: 2.2, gain: .8 }, { t: T.plant + .2, type: 'tick' }, { t: T.clean, type: 'water', dur: 3, gain: .5 },
  { t: T.cut, type: 'cut' }, { t: T.cut, type: 'birds', dur: DUR - T.cut }, { t: T.cut + .3, type: 'tick' },
];
EV.push({ t: 0, type: 'beats', T });
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && (o.material.blending === THREE.AdditiveBlending || o.material.depthTest === false || o.material.transparent)))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
window.DUR = DUR; window.EV = EV; window.render = render; window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post, T };
window.READY = true;
