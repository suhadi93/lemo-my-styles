// The Silent Killer in Your Home (carbon monoxide) — Bedah 3D film (1080×1920, 30 fps). Section plane z = 0.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, track, env, mulberry, spring } from '/core/lib.js';
import { COL, TEX, makeTextures, makeSky, mat, box, floorTiles, glowTube, plasterMat, brickMat } from './world.js';
import { makeMannequin, POSE, poseAt, applyPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, at } from './story.js';

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, .02, 900);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .4, aoThickness: .6, aoScale: 1.2, aoAmt: .5 });
post.bloom.strength = .55; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .3;
makeTextures();
const sky = makeSky(scene, renderer);
// night: deep blue sky, cool moonlight, warm rooms
sky.skyMat.uniforms.zen.value.set('#0b1428'); sky.skyMat.uniforms.hor.value.set('#2b3c5e'); sky.sun.intensity = .55; sky.sun.color.set('#9fb4e6'); sky.hemi.intensity = .35; sky.hemi.color.set('#4a5f8a'); sky.hemi.groundColor.set('#2a2620');
scene.environmentIntensity = .25; scene.fog = new THREE.Fog('#1a2640', 25, 90);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const T = {
  bed: 0, something: at('and something'), see: at('you can\'t see'), cut: at('let\'s cut'), base: at('down in the'), furnace: at('the furnace'), normal: at('normally the exhaust'),
  outside: at('and outside'), cracked: at('is cracked'), leak: at('is leaking'), co: at('carbon monoxide'), color: at('no color'), smell: at('no smell'), taste: at('no taste'),
  spreads: at('it spreads'), room: at('room by room'), bedrooms: at('up to the'), breathe: at('when you breathe'), grabs: at('it grabs'), x200: at('two hundred'), stops: at('so your blood'),
  signs: at('the first signs'), headache: at('headache'), dizzy: at('dizziness'), tired: at('feeling tired'), asleep: at('and if you\'re'), never: at('never wake'),
  why: at('that\'s why'), alarm: at('a carbon monoxide'), every: at('one on every'), nearBed: at('and one near'), goes: at('it goes off'), deadly: at('deadly levels'),
  expire: at('but they expire'), years: at('usually after'), date: at('check the date'), end: at('so do you') - .1,
};
T.cutM = T.breathe - .05; T.cutB = T.signs - .05;

// —— house (section z = 0): basement y ∈ [-2.6, 0], ground [0, 2.7], upper [2.85, 5.5]; x ∈ [-3, 3], z ∈ [-2.5, 2.5] ——
const back = new THREE.Group(), front = new THREE.Group(); scene.add(back, front);
const X0 = -3, X1 = 3, ZB = -2.5, ZF = 2.5, TH = .18, L0 = -2.6, L1 = 0, L2 = 2.85, L3 = 5.55;
const wallC = '#e8dfcf', cut = brickMat(1, 1), concrete = mat('#8f8b84', { roughness: .95 });
function slab(g, x0, x1, y0, y1, z0, z1, m) { const me = box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(me); return me; }
// back half: back wall (inside faces per floor), side walls, floor slabs, interior partition upstairs
slab(back, X0 - TH, X1 + TH, L0, L1, ZB - TH, ZB, [cut, cut, cut, cut, concrete, concrete]);
slab(back, X0 - TH, X1 + TH, L1, L3, ZB - TH, ZB, [cut, cut, cut, cut, plasterMat('#efe4cf', 6, 5), plasterMat(wallC, 6, 5)]);
for (const [a, b] of [[X0 - TH, X0], [X1, X1 + TH]]) { slab(back, a, b, L0, L1, ZB, 0, concrete); slab(back, a, b, L1, L3, ZB, 0, [plasterMat(wallC, 3, 5), plasterMat('#efe4cf', 3, 5), cut, cut, cut, cut]); }
slab(back, X0 - TH, X1 + TH, L0 - .2, L0, ZB - TH, 0, concrete);
slab(back, X0 - TH, X1 + TH, L1 - .15, L1, ZB - TH, 0, mat('#a07a52', { map: TEX.wood, roughness: .7 }));
slab(back, X0 - TH, X1 + TH, L2 - .15, L2, ZB - TH, 0, mat('#a07a52', { map: TEX.wood, roughness: .7 }));
slab(back, X0 - TH, X1 + TH, L3, L3 + .15, ZB - TH, 0, plasterMat('#f4efe6', 6, 3));
slab(back, -.12, .0, L2, L3, ZB, 0, [plasterMat('#efe4cf', 3, 3), plasterMat('#efe4cf', 3, 3), cut, cut, cut, cut]);
// gable roof (ridge along x at z = 0): back slope
const roofM = mat('#ffffff', { map: (() => { const t = TEX.roof.clone(); t.needsUpdate = true; t.repeat.set(3, 1.5); return t; })(), roughness: .7 });
const RISE = 2.0, RW = ZF + TH + .5; { const L = Math.hypot(RW, RISE), me = box(X1 - X0 + 1, .08, L, roofM, 0, L3 + .15 + RISE / 2, -RW / 2); me.rotation.x = Math.atan2(RISE, RW); back.add(me);
  const me2 = box(X1 - X0 + 1, .08, L, roofM.clone(), 0, L3 + .15 + RISE / 2, RW / 2); me2.rotation.x = -Math.atan2(RISE, RW); front.add(me2); }
// front half: front wall with windows (lit at night), door; side walls, slabs
const winM = [], WINS = [[-1.6, 1.4], [1.4, 1.4], [-1.6, 4.1], [1.4, 4.1]];
{ const fw = new THREE.Group(); front.add(fw);
  const holes = WINS.map(([x, y]) => ({ x0: x - .55, x1: x + .55, y0: y - .5, y1: y + .5 }));
  // build the front wall as a grid around the window holes
  const xs = [X0 - TH, -2.15, -1.05, .85, 1.95, X1 + TH], ys = [L1, .9, 1.9, 3.6, 4.6, L3];
  const fm = plasterMat(wallC, 6, 6);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2; if (holes.some(h => cx > h.x0 && cx < h.x1 && cy > h.y0 && cy < h.y1)) continue; slab(fw, xs[i], xs[i + 1], ys[j], ys[j + 1], ZF, ZF + TH, fm); }
  slab(fw, X0 - TH, X1 + TH, L0, L1, ZF, ZF + TH, concrete);
  for (const [x, y] of WINS) { const m = new THREE.MeshStandardMaterial({ color: '#2a2a2a', emissive: '#ffcf8a', emissiveIntensity: 1.6, roughness: .3 }); winM.push(m); fw.add(box(1.1, 1.0, .04, m, x, y, ZF + TH / 2, { cast: false })); fw.add(box(1.16, .06, .22, mat('#f3f3ef'), x, y - .5, ZF + TH / 2), box(.04, 1.0, .06, mat('#f3f3ef'), x, y, ZF + TH)); }
  fw.add(box(.95, 2.1, .06, mat(COL.teak, { roughness: .6 }), -.1, 1.05, ZF + TH + .01)); }
for (const [a, b] of [[X0 - TH, X0], [X1, X1 + TH]]) { slab(front, a, b, L0, L1, 0, ZF, concrete); slab(front, a, b, L1, L3, 0, ZF, plasterMat(wallC, 3, 5)); }
for (const [y0, y1, m] of [[L1 - .15, L1, mat('#a07a52')], [L2 - .15, L2, mat('#a07a52')], [L3, L3 + .15, plasterMat('#f4efe6', 6, 3)]]) slab(front, X0 - TH, X1 + TH, y0, y1, 0, ZF + TH, m);
{ const s = new THREE.Shape(); s.moveTo(-RW, 0); s.lineTo(RW, 0); s.lineTo(0, RISE); s.closePath();
  for (const x of [X0 - TH, X1 + TH]) { for (const [g, sh] of [[back, (() => { const q = new THREE.Shape(); q.moveTo(-RW + .5, 0); q.lineTo(0, 0); q.lineTo(0, RISE * .96); q.closePath(); return q; })()], [front, (() => { const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(RW - .5, 0); q.lineTo(0, RISE * .96); q.closePath(); return q; })()]]) {
    const me = new THREE.Mesh(new THREE.ShapeGeometry(sh), plasterMat(wallC, 4, 2)); me.material.side = THREE.DoubleSide; me.rotation.y = Math.PI / 2; me.scale.x = -1; me.position.set(x, L3 + .15, 0); g.add(me); } } }
// ground: lawn front, soil cut face at z = 0 down the basement, street light
const grassM = mat('#2f4a2a', { map: (() => { const t = TEX.grass.clone(); t.needsUpdate = true; t.repeat.set(10, 10); return t; })() });
back.add(box(60, .04, 30, grassM, 0, -.02, -17.5, { cast: false })); { const g2 = box(60, .04, 30, grassM.clone(), 0, -.02, 15, { cast: false }); front.add(g2); }
for (const s of [-1, 1]) { const me = new THREE.Mesh(new THREE.PlaneGeometry(27, 2.8), mat('#ffffff', { map: (() => { const t = TEX.soil.clone(); t.needsUpdate = true; t.repeat.set(9, 1); return t; })(), roughness: 1 })); me.position.set(s * 16.6, -1.4, -.01); back.add(me); }
for (const [x, z, s] of [[-6, -4, 1.2], [6.5, -5, 1.4], [-8, 3, 1], [7.5, 4, 1.1]]) { scene.add(box(.2 * s, 2 * s, .2 * s, mat('#3b2c20'), x, s, z)); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 * s, 1), mat('#21391f', { flatShading: true })); cr.position.set(x, 2.6 * s, z); scene.add(cr); }
front.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });

// —— interior ——
const teak = mat('#7a4f2e', { roughness: .6 });
// basement: furnace + flue chase up the house (crack in the basement section)
const furnace = new THREE.Group(); furnace.position.set(-1.6, L0, -.9); back.add(furnace);
furnace.add(box(.75, 1.35, .7, mat('#b9bcc0', { metalness: .3, roughness: .5 }), 0, .675, 0), box(.5, .12, .02, mat('#1e2328'), 0, .35, .36));
const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.1, 2.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const fflames = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.02, .08, 8), flameM); f.position.set(-.15 + i * .06, .36, .37); furnace.add(f); fflames.push(f); }
const FX = -2.35, FZ = -.35;
const FLUE = [[-1.6, L0 + 1.35, -.9], [-1.6, L0 + 1.6, -.9], [-1.9, L0 + 1.75, -.6], [FX, L0 + 1.85, FZ], [FX, -.3, FZ], [FX, 2.6, FZ], [FX, 5.4, FZ], [FX, L3 + 1.5, FZ]];
const flueC = new THREE.CatmullRomCurve3(FLUE.map(p => V(...p)), false, 'catmullrom', .1);
back.add(new THREE.Mesh(new THREE.TubeGeometry(flueC, 200, .07, 14), mat('#9aa0a6', { metalness: .7, roughness: .35 })));
const CRK = flueC.getPointAt(.36); const crackM = box(.01, .14, .02, new THREE.MeshBasicMaterial({ color: '#120b07' }), CRK.x + .07, CRK.y, CRK.z + .02, { cast: false }); crackM.rotation.z = .3; back.add(crackM);
// ground floor: sofa, lamp, TV, stairs
back.add(box(1.8, .45, .8, mat('#59708a'), -1.2, .35, -1.9), box(1.8, .5, .2, mat('#59708a'), -1.2, .7, -2.25), box(1.2, .6, .4, teak, 1.0, .3, -2.2));
for (let i = 0; i < 12; i++) back.add(box(1.0, .2, .26, mat('#8a6a4e'), 2.4, L1 + .1 + i * .235, -.4 - i * .16 * 0 - .6));
// upper floor: two bedrooms, beds
const bedM = mat('#e9e4dc'), blanket = mat('#7f97b5', { roughness: .9 }), blanket2 = mat('#c58b6a', { roughness: .9 });
back.add(box(2.1, .45, 1.6, teak, -1.6, L2 + .22, -1.6), box(2.0, .15, 1.5, bedM, -1.6, L2 + .5, -1.6), box(.08, .9, 1.6, teak, -2.65, L2 + .45, -1.6));
back.add(box(1.8, .4, 1.0, teak, 1.5, L2 + .2, -1.9), box(1.7, .14, .9, bedM, 1.5, L2 + .45, -1.9), box(.08, .8, 1.0, teak, .6, L2 + .4, -1.9));
const blA = box(1.25, .1, 1.45, blanket, -1.2, L2 + .66, -1.6), blB = box(1.0, .1, .86, blanket2, 1.75, L2 + .6, -1.9); back.add(blA, blB);
const people = [];
for (const [x, y, z, s, sh] of [[-.75, L2 + .72, -1.95, 1, '#e6e2da'], [-.8, L2 + .72, -1.25, .95, '#d9c3b0'], [1.95, L2 + .66, -1.9, .72, '#c9d8e6']]) {
  const m = makeMannequin({ shirt: sh, pants: '#6a6f7a' }); m.scale.setScalar(s); m.position.set(x, y, z); m.rotation.set(0, 0, Math.PI / 2); m.userData.base = [x, y, z]; scene.add(m); applyPose(m, poseAt([[0, POSE.stand]], 0)); people.push(m); }
// room lights
const lights = [[-1, 2.4, -1.2, 5], [-1.5, 5.2, -1.2, 3.5], [1.5, 5.2, -1.2, 3], [-1, -.4, -1.2, 3]].map(([x, y, z, i]) => { const l = new THREE.PointLight('#ffd6a0', i, 7, 1.3); l.position.set(x, y, z); scene.add(l); l.userData.i = i; return l; });
// CO alarms: basement, ground, upstairs hallway, bedroom
const alarmFace = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c9c9c4'; for (let i = 0; i < 6; i++) g.fillRect(70, 80 + i * 18, 116, 6); g.fillStyle = '#333'; g.font = 'bold 34px Figtree'; g.textAlign = 'center'; g.fillText('CO', 128, 60); return new THREE.CanvasTexture(c); })();
const alarmBack = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ecebe6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.fillRect(28, 70, 200, 116); g.strokeStyle = '#999'; g.lineWidth = 3; g.strokeRect(28, 70, 200, 116); g.fillStyle = '#222'; g.textAlign = 'center'; g.font = '700 22px Figtree'; g.fillText('MFG DATE: 2019', 128, 110); g.fillStyle = '#c2410c'; g.font = '800 26px Figtree'; g.fillText('REPLACE BY: 2026', 128, 152); const tx = new THREE.CanvasTexture(c); tx.center.set(.5, .5); tx.rotation = Math.PI / 2; return tx; })();
function makeAlarm() { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .035, 32), [mat('#f1f1ed', { roughness: .5 }), new THREE.MeshStandardMaterial({ map: alarmFace, roughness: .5 }), new THREE.MeshStandardMaterial({ map: alarmBack, roughness: .5 })]); body.rotation.x = Math.PI / 2; g.add(body);
  const led = new THREE.Mesh(new THREE.SphereGeometry(.008, 10, 8), new THREE.MeshStandardMaterial({ color: '#cc2222', emissive: '#ff2a2a', emissiveIntensity: 0 })); led.position.set(.045, .045, .02); g.add(led); g.userData.led = led; return g; }
const ALARMS = [[1.0, -1.0, ZB + .02, 'basement'], [.6, 2.2, ZB + .02, 'ground'], [-.6, 5.0, ZB + .02, 'hall'], [-2.2, 4.4, ZB + .02, 'bedroom']].map(([x, y, z, n]) => { const a = makeAlarm(); a.position.set(x, y, z); a.userData.n = n; back.add(a); return a; });
const hero = ALARMS[3];
// CO: orange haze per room + drifting specks from the crack
const hazeM = [], ROOMS = [[X0, X1, L0, L1], [X0, X1, L1, L2 - .15], [X0, -.12, L2, L3], [0, X1, L2, L3]];
for (const [x0, x1, y0, y1] of ROOMS) { const m = new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0, depthWrite: false }); hazeM.push(m); const me = box(x1 - x0 - .02, y1 - y0 - .02, -ZB - .05, m, (x0 + x1) / 2, (y0 + y1) / 2, ZB / 2, { cast: false }); me.castShadow = false; me.receiveShadow = false; back.add(me); }
const NS = 500, sPos = new Float32Array(NS * 3), sS = []; { const R = mulberry(3); for (let i = 0; i < NS; i++) sS.push([R(), R(), R(), R()]); }
const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
const specks = new THREE.Points(sG, new THREE.PointsMaterial({ color: '#ffb36b', size: .045, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); specks.frustumCulled = false; scene.add(specks);
const NE = 120, ePos = new Float32Array(NE * 3), eS = []; { const R = mulberry(5); for (let i = 0; i < NE; i++) eS.push([R(), R()]); }
const eG = new THREE.BufferGeometry(); eG.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
const exhaust = new THREE.Points(eG, new THREE.PointsMaterial({ color: '#9aa3ad', size: .05, transparent: true, opacity: .7, depthWrite: false })); exhaust.frustumCulled = false; scene.add(exhaust);
// seam across the front wall
const seamM = new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 6 }); const seam = box(.02, L3 - L0, .02, seamM, X1 + TH + .01, (L0 + L3) / 2, ZF + TH / 2, { cast: false }); scene.add(seam);

// —— micro scene: a red blood cell, oxygen vs carbon monoxide (x = 60) ——
const MX = 60, micro = new THREE.Group(); micro.position.set(MX, 0, 0); scene.add(micro);
{ const bg = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ color: '#3a0d10', side: THREE.BackSide })); micro.add(bg); }
const cellPts = []; for (let i = 0; i <= 24; i++) { const a = i / 24; const r = .5 * Math.sin(a * Math.PI / 2 + .0001); cellPts.push(new THREE.Vector2(.02 + .48 * Math.sin(a * Math.PI), (a - .5) * .22 * (1 + .6 * Math.cos(a * Math.PI * 2)))); }
const cellM = new THREE.MeshStandardMaterial({ color: '#c0262d', roughness: .45, emissive: '#3a0508', emissiveIntensity: .5 });
const cell = new THREE.Mesh(new THREE.TorusGeometry(.32, .16, 24, 48), cellM); cell.scale.set(1, 1, .55); micro.add(cell);
const cellCore = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 16), cellM); cellCore.scale.set(1, 1, .25); micro.add(cellCore);
for (const [x, y, z, s] of [[-1.1, .8, -1.5, .8], [1.2, -.7, -1.8, .9], [-.9, -1.0, -1.2, .7]]) { const c2 = cell.clone(); c2.position.set(x, y, z); c2.scale.multiplyScalar(s); c2.rotation.set(.6, .3, 0); micro.add(c2); }
const SITES = [[.3, .25], [-.3, .25], [.3, -.25], [-.3, -.25]].map(([x, y]) => V(x, y, .14));
const molecule = (c1, c2, glow) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshStandardMaterial({ color: c1, emissive: glow ? c1 : '#000', emissiveIntensity: glow ? 1.5 : 0, roughness: .3 })); const b = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshStandardMaterial({ color: c2, emissive: glow ? c2 : '#000', emissiveIntensity: glow ? 1.5 : 0, roughness: .3 })); a.position.x = -.045; b.position.x = .045; g.add(a, b); micro.add(g); return g; };
const O2 = SITES.map(() => molecule('#4aa3ff', '#4aa3ff', false)), CO = SITES.map(() => molecule('#3b3b3b', COL.orange, true));
const microL = new THREE.PointLight('#ffd9c0', 3, 5, 1.2); microL.position.set(MX + .6, .8, 1.2); scene.add(microL);

// —— camera ——
const C = (x, y, z, lx, ly, lz, f) => [x, y, z, lx, ly, lz, f];
const CAM = track([
  [0, C(5.0, 2.4, 16.5, 0, 3.4, 0, 44)],
  [T.cut - .2, C(3.2, 2.6, 13.0, 0, 3.0, 0, 44)],
  [T.cut + 1.8, C(1.4, 1.6, 10.8, 0, 1.3, -1, 46)],
  [T.furnace + .6, C(-.6, -1.0, 3.6, -1.6, -1.6, -.8, 44)],
  [T.outside + .2, C(-.6, 1.9, 8.4, -2.0, 1.9, -.3, 46)],
  [T.cracked + 1.4, C(-1.6, -.65, 2.3, FX, -.85, FZ, 42)],
  [T.taste + .2, C(-1.3, -.5, 2.7, -2.1, -.9, -.4, 44)],
  [T.room, C(1.6, 1.6, 11.0, 0, 1.3, -1, 46)],
  [T.cutM - .01, C(-.6, 4.3, 4.4, -1.4, 3.5, -1.5, 44)],
  [T.cutM, C(MX + .45, .3, 2.5, MX, 0, 0, 40)],
  [T.cutB - .01, C(MX + .25, .15, 1.9, MX, 0, 0, 38)],
  [T.cutB, C(-.6, 4.2, 3.8, -1.5, 3.4, -1.5, 42)],
  [T.never + .6, C(-1.1, 3.95, 2.4, -1.6, 3.45, -1.6, 38)],
  [T.alarm + .6, C(-1.9, 4.45, -1.1, hero.position.x, hero.position.y, ZB, 36)],
  [T.every + .9, C(1.5, 1.6, 11.0, 0, 1.4, -1, 46)],
  [T.deadly + .6, C(1.2, 1.7, 10.2, 0, 1.6, -1, 46)],
  [T.expire + .6, C(-2.0, 4.45, -1.6, hero.position.x, hero.position.y, ZB + .2, 32)],
  [T.end, C(-2.05, 4.45, -1.65, hero.position.x, hero.position.y, ZB + .2, 32)],
  [T.end + 1.2, C(3.4, 2.4, 13.5, 0, 2.4, 0, 44)],
  [DUR, C(3.2, 2.4, 13.0, 0, 2.4, 0, 44)],
]);
const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
function render(t) {
  const c = CAM(t); const dd = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]);
  camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4] - (dd < 5 ? .07 * dd : 0), c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
  const inMicro = t >= T.cutM && t < T.cutB;
  sky.aim(V(0, 1.5, 0), 9, -30, 35);
  // bedtime: window lights go out; the hallway light stays low
  winM.forEach((m, i) => { const off = i >= 2 ? seg(t, .5 + (i - 2) * .5, .7 + (i - 2) * .5) : seg(t, 1.2, 1.4) * .7; m.emissiveIntensity = 1.6 * (1 - off) + .05; });
  lights[0].intensity = 5 * (1 - .75 * seg(t, 1.2, 1.4)); lights[1].intensity = 3.5 * (1 - .8 * seg(t, .5, .7)); lights[2].intensity = 3 * (1 - .8 * seg(t, 1.0, 1.2)); lights[3].intensity = 2.5;
  // the cut: seam down the corner, front half slides away
  const sd = eio(seg(t, T.cut, T.cut + .45)); seam.visible = t > T.cut && t < T.cut + 1.0; seam.scale.y = Math.max(.001, sd); seam.position.y = L3 - (L3 - L0) * sd / 2;
  const fo = eo(seg(t, T.cut + .55, T.cut + 1.8)); front.position.z = fo * 4; front.visible = fo < .999;
  front.traverse(o => { if (o.material) for (const m of [o.material].flat()) { m.transparent = fo > 0; m.opacity = 1 - fo; m.depthWrite = fo < .5; } });
  // furnace flames, exhaust up the flue, the leak from the crack
  fflames.forEach((f, i) => { f.scale.y = .8 + .3 * Math.sin(t * 19 + i * 2); });
  crackM.visible = t > T.cracked; crackM.scale.y = eo(seg(t, T.cracked, T.cracked + .6));
  const ex = env(t, T.normal - .2, T.cutM, .5, .3); exhaust.visible = ex > .01 && !inMicro; exhaust.material.opacity = .6 * ex;
  if (exhaust.visible) for (let i = 0; i < NE; i++) { const [a, b] = eS[i]; const u = (t * .12 + a) % 1; const p = flueC.getPointAt(u); ePos.set([p.x + (b - .5) * .06, p.y, p.z + .075], i * 3); }
  eG.attributes.position.needsUpdate = true;
  // CO haze: basement from the leak, then room by room up to the bedrooms; clears after the alarm
  const clearK = seg(t, T.goes, T.expire);
  const hz = [seg(t, T.leak, T.co + 1), seg(t, T.spreads, T.room + .6), seg(t, T.room + .3, T.bedrooms + .6), seg(t, T.room + .7, T.bedrooms + 1.2)];
  hazeM.forEach((m, i) => m.opacity = .07 * eio(hz[i]) * (1 - clearK) * (1 + .08 * Math.sin(t * 2 + i)));
  const sp = Math.max(...hz) * (1 - clearK); specks.visible = sp > .01 && !inMicro; specks.material.opacity = .85 * clamp(sp * 2);
  if (specks.visible) for (let i = 0; i < NS; i++) { const [a, b, d, e] = sS[i]; const room = Math.floor(e * 4), k = hz[room]; const [x0, x1, y0, y1] = ROOMS[room];
    const born = room === 0 ? clamp(hz[0] * 1.2) : k; if (born < a * .9) { sPos.set([0, -50, 0], i * 3); continue; }
    const u = (t * .03 + a) % 1; const sx = lerp(x0 + .2, x1 - .2, (b + u * .3) % 1), sy = lerp(y0 + .2, y1 - .2, (d + Math.sin(t * .4 + a * 9) * .05 + 1) % 1);
    const from = room === 0 ? V(CRK.x + .1, CRK.y, CRK.z) : null; const g = room === 0 ? eo(clamp((hz[0] - a * .8) * 3)) : 1;
    sPos.set([from ? lerp(from.x, sx, g) : sx, from ? lerp(from.y, sy, g) : sy, lerp(-.2, ZB + .2, (e * 7.3 + a) % 1)], i * 3); }
  sG.attributes.position.needsUpdate = true;
  // the family: asleep, then sit up when the alarm sounds
  const wake = eio(seg(t, T.goes, T.deadly + .5));
  people.forEach((m, i) => { const [x, y, z] = m.userData.base; m.rotation.z = Math.PI / 2 * (1 - wake); m.position.set(x + .35 * wake * (i === 2 ? 1 : -1) * 0, y - .1 * wake, z); applyPose(m, poseAt([[0, POSE.stand], [T.goes + .5, POSE.sit]], t, .6)); m.visible = !inMicro; });
  blA.position.x = -1.2 + .5 * wake; blB.position.x = 1.75 - .4 * wake;
  // alarms: blink + beep when it goes off; markers on every floor
  const ring_ = t > T.why && t < T.expire; ALARMS.forEach((a, i) => { const on = ring_ && (i === 3 || t > T.every) && Math.sin(t * Math.PI * 4) > 0; a.userData.led.material.emissiveIntensity = on ? 4 : 0;
    const pop = i === 3 ? 1 : spring(Math.max(0, t - (i === 2 ? T.nearBed : T.every + i * .25)), 9, .4) * (t > T.every ? 1 : 0) + (t < T.why ? 1 : 0); a.scale.setScalar(Math.max(.001, Math.min(1.25, t > T.every && t < T.goes ? pop * 1.25 : 1))); });
  // the hero alarm turns around to show the date on its back
  const turn = eio(seg(t, T.expire + .3, T.date + .2)); hero.rotation.y = Math.PI * turn; hero.position.z = ZB + .02 + .35 * turn;
  // micro: O2 bound, CO arrives and kicks it off; the cell darkens
  if (inMicro) { const u = t - T.cutM; cell.rotation.set(.3 + u * .03, u * .08, 0); cellCore.rotation.copy(cell.rotation);
    SITES.forEach((s, i) => { const sw = eio(seg(t, T.grabs + i * .35, T.grabs + .9 + i * .35)); const site = s.clone().applyEuler(cell.rotation);
      O2[i].position.copy(site).add(V(Math.cos(i * 2) * sw * 1.2, Math.sin(i * 2) * sw * 1.2 + sw * .4, sw * .6)); O2[i].rotation.set(u * 2 + i, u, 0);
      const ci = eio(seg(t, T.grabs - .6 + i * .35, T.grabs + .7 + i * .35)); CO[i].position.copy(site).add(V((i % 2 ? 1 : -1) * 1.4 * (1 - ci), (i < 2 ? 1 : -1) * 1.2 * (1 - ci), .4 * (1 - ci))); CO[i].visible = t > T.grabs - .7 + i * .35; CO[i].rotation.set(0, u * 1.5 + i, .5); });
    cellM.color.set('#c0262d').lerp(new THREE.Color('#7a2a2e'), seg(t, T.stops, T.stops + 1.4)); }
  micro.visible = inMicro; microL.intensity = inMicro ? 3 : 0;
  // slow fade towards black while "you might never wake up", lifted by the alarm
  const dim = .35 * env(t, T.signs, T.why + .3, 1.5, .6);
  post.dof.focus = dd; post.dof.aper = dd < 1.2 ? .6 : 1.3; post.dof.maxCoc = 8;
  renderer.toneMappingExposure = 1.0 - dim;
  post.composer.render();
  OV.clear();
  const tagAt = (text, p, off, a, o) => { if (a <= 0) return; const s = toScreen(p); if (s[2] > 1) return; OV.tag(text, s[0] + off[0], s[1] + off[1], s[0], s[1], a, { size: 40, ...o }); };
  tagAt('furnace', V(-1.6, L0 + 1.0, -.55), [80, -340], env(t, T.furnace, T.normal + .5, .3, .3));
  tagAt('exhaust out', V(FX, 3.6, FZ + .08), [180, -150], env(t, T.normal + .5, T.cracked, .3, .3));
  tagAt('crack', V(CRK.x + .07, CRK.y, CRK.z + .03), [160, -300], env(t, T.cracked, T.co, .3, .3));
  tagAt('CO', V(CRK.x + .4, CRK.y + .3, -.3), [120, -330], env(t, T.co, T.spreads, .3, .3), { bg: 'rgba(160,60,10,.85)' });
  for (const [txt, tk, dy] of [['no color', T.color, 0], ['no smell', T.smell, 80], ['no taste', T.taste, 160]]) tagAt(txt, V(CRK.x + .4, CRK.y + .3, -.3), [120, -330 + dy + 90], env(t, tk, T.spreads, .2, .3));
  tagAt('bedrooms', V(-1.5, L2 + 1.4, -1.0), [0, -330], env(t, T.bedrooms, T.cutM, .3, .2));
  tagAt('oxygen', O2[0].getWorldPosition(new THREE.Vector3()), [190, -260], inMicro ? env(t, T.breathe + .2, T.grabs + .4, .3, .3) : 0, { bg: 'rgba(30,70,95,.85)' });
  tagAt('carbon monoxide', CO[1].getWorldPosition(new THREE.Vector3()), [-60, -330], inMicro ? env(t, T.grabs + .4, T.x200, .3, .3) : 0, { bg: 'rgba(160,60,10,.85)' });
  tagAt('grips 200× harder', V(MX, .25, .15), [0, -420], inMicro ? env(t, T.x200, T.cutB, .3, .2) : 0);
  for (const [txt, tk, dx] of [['headache', T.headache, -180], ['dizziness', T.dizzy, 0], ['tired', T.tired, 180]]) tagAt(txt, V(-1.55, L2 + .75, -1.6), [dx, -360 - (dx === 0 ? 80 : 0)], env(t, tk, T.asleep + .4, .25, .3));
  tagAt('CO alarm', hero.position.clone().add(V(0, 0, .04)), [180, -250], env(t, T.alarm, T.every + .4, .3, .3));
  for (const [i, lab] of [[0, 'basement'], [1, 'every floor'], [2, 'near bedrooms']]) tagAt(lab, ALARMS[i].getWorldPosition(new THREE.Vector3()), [0, -170], env(t, i === 2 ? T.nearBed : T.every + i * .25, T.goes + .4, .25, .3));
  tagAt('check the date', hero.position.clone().add(V(0, .04, .04)), [0, -330], env(t, T.date, T.end + .2, .3, .3));
  OV.caption(CAP, t);
  OV.flash((t >= T.cutM && t < T.cutM + .1) || (t >= T.cutB && t < T.cutB + .1) ? .2 : 0);
}
const EV = [
  { t: 0, type: 'wind', dur: T.cut + 1, gain: .5 }, { t: .5, type: 'tap', gain: .5 }, { t: 1.0, type: 'tap', gain: .5 }, { t: 1.25, type: 'tap', gain: .5 },
  { t: T.cut - .05, type: 'seam' }, { t: T.cut + .5, type: 'crack' }, { t: T.cut + .55, type: 'slide' }, { t: T.cut + 1, type: 'whoosh', dur: 1.4 },
  { t: T.base, type: 'burner', dur: T.cutM - T.base }, { t: T.furnace, type: 'tick' }, { t: T.normal, type: 'whoosh', dur: 2.6, gain: .5 }, { t: T.cracked, type: 'crack', gain: .7 },
  { t: T.leak, type: 'gas', dur: T.cutM - T.leak }, { t: T.co, type: 'tick' }, { t: T.color, type: 'tick' }, { t: T.smell, type: 'tick' }, { t: T.taste, type: 'tick' }, { t: T.spreads, type: 'whoosh', dur: 4, gain: .4 },
  { t: T.cutM, type: 'cut' }, { t: T.cutM, type: 'heart', dur: T.cutB - T.cutM, gain: .7 }, { t: T.grabs, type: 'tick' }, { t: T.x200, type: 'tick' }, { t: T.cutB, type: 'cut' }, { t: T.cutB, type: 'heart', dur: T.why - T.cutB, gain: .5 },
  { t: T.why, type: 'alarm', dur: T.expire - T.why }, { t: T.every, type: 'pop' }, { t: T.every + .25, type: 'pop' }, { t: T.nearBed, type: 'pop' }, { t: T.expire + .3, type: 'whoosh', dur: 1, gain: .4 }, { t: T.date, type: 'tick' },
  { t: T.end, type: 'whoosh', dur: 2, gain: .5 }, { t: T.end, type: 'wind', dur: DUR - T.end, gain: .4 },
];
EV.push({ t: 0, type: 'beats', T });
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && !Array.isArray(o.material) && (o.material.blending === THREE.AdditiveBlending || o.material.depthTest === false || (o.material.transparent && o.material.opacity < .99))))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
window.DUR = DUR; window.EV = EV; window.render = render; window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post, T };
window.READY = true;
