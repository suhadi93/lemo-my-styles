// What Really Happens If a Submarine Sinks Too Deep — Bedah 3D long-form (1920×1080, 30 fps). Parts: ?p0=&p1= (film seconds)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, env, mulberry } from '/core/lib.js';
import { makeTextures, makeSky, mat } from './world.js';
import { makeMannequin, POSE, applyPose as AP0, blendPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, CH, at } from './story.js';
import { makeSub, poseSub, makeTitan, poseTitan, makeBell, makeShip, gmat } from './sub.js';
import { makePlane, posePlane } from './plane.js';
const applyPose = (m, p) => AP0(m, blendPose(p, p, 0));
const QS = new URLSearchParams(location.search), TCAM = QS.get('tcam')?.split(',').map(Number), CLEAN = QS.has('clean');

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 60px Figtree'); await document.fonts.load('700 30px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 40000);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .5, aoThickness: .6, aoScale: 1.2, aoAmt: .35 });
post.bloom.strength = .6; post.bloom.threshold = .92; post.bloom.radius = .55; post.vig.uniforms.amt.value = .38;
makeTextures();
const sky = makeSky(scene, renderer); sky.dome.scale.setScalar(100);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— textures ——
function ctex(w, h, draw, rep = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
const dotT = ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
dotT.wrapS = dotT.wrapT = THREE.ClampToEdgeWrapping;
const sandT = ctex(512, 512, (g, w, h) => { const R = mulberry(3); g.fillStyle = '#8a8266'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 100 + R() * 60; g.fillStyle = `rgba(${v},${v * .95 | 0},${v * .75 | 0},.35)`; g.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); }
  g.strokeStyle = 'rgba(60,55,40,.25)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const y = R() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .05 + i) * 6); g.stroke(); } }, 120);
const rippleT = ctex(512, 512, (g, w, h) => { const R = mulberry(8); g.fillStyle = '#3d8fb8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,250,255,.18)'; g.lineWidth = 2;
  for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 10 + R() * 40; g.beginPath(); g.ellipse(x, y, r, r * .6, R() * 3, 0, 6.28); g.stroke(); } }, 40);
const seaT = ctex(512, 512, (g, w, h) => { const R = mulberry(9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(150,190,215,${R() * .5})`; g.fillRect(R() * w, R() * h, 20 + R() * 60, 2 + R() * 2); } }, 300);

// —— world ——
const surfTop = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), mat('#ffffff', { map: seaT, color: '#2a6a8e', roughness: .25, metalness: .15 })); surfTop.rotation.x = -Math.PI / 2; surfTop.receiveShadow = true; scene.add(surfTop);
const surfBot = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ map: rippleT, side: THREE.BackSide, transparent: true, opacity: .95, fog: true, toneMapped: false })); surfBot.rotation.x = -Math.PI / 2; surfBot.position.y = -.05; scene.add(surfBot);
const FLOOR = new THREE.Group(); scene.add(FLOOR);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), mat('#ffffff', { map: sandT, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; FLOOR.add(f);
  const R = mulberry(12), N = 260, rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat('#5d5a4e', { roughness: 1 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) { const a = R() * 6.28, r = 15 + R() * 260, s = .4 + R() ** 3 * 4; m4.compose(V(Math.cos(a) * r, s * .3, Math.sin(a) * r), q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V(s, s * .6, s * 1.2)); rk.setMatrixAt(i, m4); }
  rk.castShadow = rk.receiveShadow = true; FLOOR.add(rk); }
const ISLAND = new THREE.Group(); scene.add(ISLAND);
{ const h = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 16), mat('#4f6f48', { roughness: 1 })); h.scale.y = .16; ISLAND.add(h); const h2 = new THREE.Mesh(new THREE.ConeGeometry(1200, 1300, 24), mat('#5a6a52', { roughness: 1 })); h2.position.set(600, 500, 300); ISLAND.add(h2); }
// rays from the surface
const rayM = new THREE.MeshBasicMaterial({ color: '#cff3ff', transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
const rays = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(2 + i % 3, 6 + (i % 4) * 2, 140, 16, 1, true), rayM); m.geometry.translate(0, -70, 0); scene.add(m); m.userData = { ox: Math.sin(i * 2.3) * 70, oz: Math.cos(i * 1.7) * 60 - 20, tilt: .25 + (i % 3) * .04 }; return m; });
// marine snow
const NS = 2500, snG = new THREE.BufferGeometry(), snP = new Float32Array(NS * 3), snB = new Float32Array(NS * 3); { const R = mulberry(4); for (let i = 0; i < NS * 3; i++) snB[i] = R() * 100; }
snG.setAttribute('position', new THREE.BufferAttribute(snP, 3)); const snow = new THREE.Points(snG, new THREE.PointsMaterial({ map: dotT, size: .22, transparent: true, depthWrite: false, color: '#cfe8f0', opacity: .55, fog: false })); snow.frustumCulled = false; scene.add(snow);
// particles
const NP = 3000, pG = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3); pG.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const parts = new THREE.Points(pG, new THREE.PointsMaterial({ map: dotT, size: .5, transparent: true, depthWrite: false, color: '#dff6ff', fog: false })); parts.frustumCulled = false; scene.add(parts);
const pG2 = new THREE.BufferGeometry(), pPos2 = new Float32Array(NP * 3); pG2.setAttribute('position', new THREE.BufferAttribute(pPos2, 3));
const parts2 = new THREE.Points(pG2, new THREE.PointsMaterial({ map: dotT, size: .5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffb35a', toneMapped: false, fog: false })); parts2.frustumCulled = false; scene.add(parts2);
// debris chunks
const chunkG = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), mat('#3a3f46', { roughness: .6, metalness: .4 }), 80); chunkG.castShadow = true; scene.add(chunkG); chunkG.frustumCulled = false;
function arrow(col) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 12), m); sh.position.y = .5; const hd = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 16), m); g.add(sh, hd); g.userData = { sh, hd, m }; scene.add(g); return g; }
function setArrow(a, from, dir, len, op = 1, w = 1) { a.visible = op > .01; if (!a.visible) return; a.position.copy(from); a.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); a.userData.sh.scale.set(w, Math.max(.01, len - .6 * w), w); a.userData.hd.position.y = len - .35 * w; a.userData.hd.scale.setScalar(w); a.userData.m.opacity = op; }
const ARW = Array.from({ length: 14 }, () => arrow('#ff8a2a'));
const beamM = new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false, transparent: true, fog: false }); const beams = [0, 1, 2, 3].map(() => { const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), beamM.clone()); scene.add(b); return b; });
function setBeam(b, A, B, r, op = 1, col = '#ff8a2a') { b.visible = op > .01; if (!b.visible) return; const d = B.clone().sub(A); b.position.copy(A).addScaledVector(d, .5); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.scale.set(r, d.length(), r); b.material.opacity = op; b.material.color.set(col); }
const ringM = new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false });
const sonar = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .015, 6, 64), ringM.clone()); r.rotation.x = Math.PI / 2; scene.add(r); return r; });
const heat = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: '#ffb050', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); scene.add(heat);

// —— actors ——
const SUB = makeSub(); scene.add(SUB.g);
const MINI = makeSub({ L: 12, R: 1.4, col: '#d9a520' }); MINI.g.scale.setScalar(1); scene.add(MINI.g);
const TI = makeTitan(); scene.add(TI.g);
const tiPeople = [-.9, -.3, .3, .9, .0].map((x, i) => { const m = makeMannequin({ shirt: ['#3f6f9a', '#d9534f', '#e0b84a', '#6a9a5a', '#2e2f36'][i], pants: '#2e2f36' }); m.position.set(x, -.92, i === 4 ? -.45 : (i % 2 ? .3 : -.3)); m.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; applyPose(m, POSE.sit); m.scale.setScalar(.8); TI.g.add(m); return m; });
const BELL = makeBell(); scene.add(BELL);
const SHIPS = [makeShip(60, '#3d434b'), makeShip(80, '#5a6068'), makeShip(50, '#3a4a5a'), makeShip(70, '#4a4f57')]; SHIPS.forEach(s => scene.add(s));
const PLANE = makePlane({ engines: 2 }); PLANE.g.scale.setScalar(.8); scene.add(PLANE.g);
const DEBRIS = new THREE.Group(); scene.add(DEBRIS);
{ const wh = mat('#e9e9e3', { roughness: .6 }), ti = mat('#a8aeb6', { metalness: .8, roughness: .35 }), dk = mat('#22252a');
  const cowl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 2.5), wh); cowl.position.set(0, .9, 0); cowl.rotation.set(.3, .5, .2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 10, 40), ti); ring.position.set(6, .2, 3); ring.rotation.set(1.3, .3, 0);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 10, 40), ti); ring2.position.set(-5, .3, 5); ring2.rotation.set(1.5, 0, .4);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, 6.28, 0, 1.57), wh); dome.scale.y = .5; dome.position.set(-3, .2, -4); dome.rotation.x = .4;
  const skid = new THREE.Mesh(new THREE.BoxGeometry(5, .25, .3), dk); skid.position.set(3, .2, -2); skid.rotation.y = .7;
  const fr = new THREE.Mesh(new THREE.BoxGeometry(3, 1.4, .1), wh); fr.position.set(1, .5, 4); fr.rotation.set(1.2, .4, 0);
  DEBRIS.add(cowl, ring, ring2, dome, skid, fr); DEBRIS.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); }
const divers = [0, 1].map(i => { const m = makeMannequin({ shirt: '#1d2126', pants: '#1d2126', skin: '#1d2126' }); applyPose(m, POSE.reach); const tank = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .7, 12), mat('#e0b020')); tank.position.set(0, 1.25, -.2); m.add(tank); m.rotation.x = -1.2; scene.add(m); return m; });
const escapers = [0, 1].map(i => { const m = makeMannequin({ shirt: '#ff6a1a', pants: '#ff6a1a', skin: '#ff6a1a' }); applyPose(m, POSE.lookUp); scene.add(m); return m; });
// lab: car on a stamp
const LAB = V(0, 30000, 0), lab = new THREE.Group(); lab.position.copy(LAB); scene.add(lab);
{ const fl = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, .4, 48), mat('#d9dde2', { roughness: .8 })); fl.position.y = -.2; fl.receiveShadow = true; lab.add(fl);
  const stampT = ctex(256, 320, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff7a1a'; g.fillRect(24, 24, w - 48, h - 48); g.fillStyle = '#fff'; g.font = '800 64px Figtree'; g.textAlign = 'center'; g.fillText('5¢', w / 2, h / 2 + 20);
    g.fillStyle = '#d9dde2'; for (let x = 0; x < w; x += 24) { g.beginPath(); g.arc(x + 12, 0, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x + 12, h, 8, 0, 7); g.fill(); } for (let y = 0; y < h; y += 24) { g.beginPath(); g.arc(0, y + 12, 8, 0, 7); g.fill(); g.beginPath(); g.arc(w, y + 12, 8, 0, 7); g.fill(); } });
  const st = new THREE.Mesh(new THREE.BoxGeometry(2.2, .05, 2.6), [0, 0, mat('#ffffff', { map: stampT }), 0, 0, 0].map(m => m || mat('#ffffff'))); st.position.y = .03; lab.add(st); lab.userData.stamp = st;
  const car = new THREE.Group(); const red = mat('#d23b2b', { roughness: .35, metalness: .3 }); const b = new THREE.Mesh(new THREE.BoxGeometry(3.8, .9, 1.7), red); b.position.y = .75; const cab = new THREE.Mesh(new THREE.BoxGeometry(2, .75, 1.5), mat('#9fc7e6', { roughness: .1 })); cab.position.set(-.2, 1.5, 0);
  car.add(b, cab); for (const [x, z] of [[1.2, .85], [1.2, -.85], [-1.2, .85], [-1.2, -.85]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .3, 20), mat('#1a1a1a')); w.rotation.x = Math.PI / 2; w.position.set(x, .38, z); car.add(w); }
  car.traverse(o => { if (o.isMesh) o.castShadow = true; }); lab.add(car); lab.userData.car = car; }

// —— timeline ——
const c = k => CH[k][0], A = (p, k = 0) => at(p, k), AE = (p, k = 0) => at(p, k, true);
const EV = [];
const CAM = (p0, p1, l0, l1, f0 = 40, f1) => u => { const e = eio(u); return [p0.map((x, i) => lerp(x, p1[i], e)), l0.map((x, i) => lerp(x, l1[i], e)), lerp(f0, f1 ?? f0, e)]; };
const orbit = (r, h, a0, a1, l = [0, 0, 0], f = 40) => u => { const a = lerp(a0, a1, eio(u)); return [[l[0] + Math.sin(a) * r, l[1] + h, l[2] + Math.cos(a) * r], l, f]; };
const S = []; const sh = (t0, fn) => S.push([t0, fn]);
const L = SUB.L, HH = SUB.H;
const crewAll = [10, 12, 12, 12, 10];
// helpers for repeated looks
const subAt = (y, o = {}) => ({ p: [o.x || 0, y, o.z || 0], r: o.r || [0, 0, 0], s: o.s || {}, scale: o.scale || 1 });

// ===== 1. THE LAST MESSAGE =====
const tMsg = A('it sends a short text message');
sh(0, (u, t) => ({ titan: { p: [0, -lerp(2600, 3300, seg(t, 0, A('at about three'))), 0], r: [-.08, 0, 0], s: { light: 1 } }, focus: 'titan', cam: CAM([-9, 4, 13], [-4, 1.5, 8], [0, -1, 0], [1, -.5, 0], 40, 36)(u), hud: { depth: lerp(2600, 3300, seg(t, 0, A('at about three'))), label: 'Titan · June 18, 2023' } }));
sh(A('five people are inside'), (u, t) => ({ titan: { p: [0, -3200, 0], s: { cut: 1, light: 1 } }, focus: 'titan', cam: CAM([.4, 1.6, 5.6], [-.2, 1.1, 4.4], [0, -.4, 0], [0, -.5, 0], 42, 40)(u), tags: [['5 people inside', V(0, -.2, 0), [180, -160], env(t, A('five people are inside') + .3, A('at about three'), .3, .3)]], hud: { depth: 3200, label: 'Titan · June 18, 2023' } }));
sh(A('at about three'), (u, t) => ({ titan: { p: [0, -3330, 0], s: { light: 1 } }, focus: 'titan', cam: CAM([14, 3, 12], [16, 4, 8], [0, 0, 0], [0, 1, 0], 38, 34)(u), hud: { depth: 3330 }, upBeam: env(t, tMsg, tMsg + 2.2, .1, .6), pill: t > tMsg ? ['MESSAGE SENT ✓', 'ok', env(t, tMsg, A('then nothing'), .15, .2)] : null }));
sh(A('then nothing'), (u, t) => ({ titan: { p: [0, -3341, 0], s: { light: 1 - seg(t, A('then nothing') + .4, A('then nothing') + .5) } }, focus: 'titan', cam: CAM([24, 4, 26], [26, 3, 30], [0, 0, 0], [0, -1, 0], 34, 34)(u), hud: { depth: 3341, lost: true }, pill: ['SIGNAL LOST', 'red', env(t, A('then nothing') + .5, A('four days later'), .1, .3)], dark: .35 }));
sh(A('four days later'), (u, t) => ({ debris: [0, -3800, 0], focus: [0, -3800, 0], floor: -3800, cam: CAM([-14, 6, 16], [8, 4.5, 14], [0, 0, 0], [1, .3, 0], 40, 36)(u), camLight: .35, tags: [['debris field', V(0, 1, 0), [160, -150], env(t, A('four days later') + 1, A('so what really happens'), .3, .3)]] }));
sh(A('so what really happens'), (u, t) => ({ sub: subAt(-lerp(150, 240, u), { r: [-.1, 0, 0] }), cam: CAM([-60, 10, 95], [10, -4, 92], [0, 0, 0], [0, -4, 0], 40, 38)(u) }));
const tPrev = A('fraction of a second', 0);
sh(A('how can a vessel'), (u, t) => { const k = seg(t, tPrev - .2, tPrev + .25); return { sub: subAt(-900, { s: { implode: k } }), cam: CAM([0, 6, 88], [0, 4, 76], [0, 0, 0], [0, 0, 0], 40, 40)(u), press: { a: seg(t, A('how can a vessel'), tPrev - .3) * (1 - k), k: .4 + .6 * seg(t, A('how can a vessel'), tPrev) }, blast: t > tPrev ? { at: [0, -900, 0], t0: tPrev + .1, hot: 1 } : null, shake: env(t, tPrev, tPrev + 1, .05, .8) * .5, camLight: .6 }; });
sh(A('and how have some crews'), (u, t) => ({ sub: subAt(-65, { r: [.02, 0, 0] }), floor: -70, bell: { p: [.3 * L, -65 + SUB.R + lerp(30, 3, eio(u)), 0] }, ships: [[.3 * L, 0, 0]], cam: CAM([70, 14, 70], [50, 8, 62], [8, 6, 0], [14, 8, 0], 40, 38)(u) }));
sh(A('to understand'), (u, t) => ({ sub: subAt(-120, { s: { cut: eio(seg(t, A('to understand') + .6, A('to understand') + 2.4)), crew: crewAll } }), cam: CAM([0, 16, 100], [4, 10, 74], [0, 0, 0], [2, -1, 0], 40, 40)(u) }));

// ===== 2. HOW A SUBMARINE DIVES =====
const tVent = A('open the vents'), tUp = A('to come back up');
sh(c(1), (u, t) => ({ sub: subAt(-4.3, { s: { cut: 1, tank: [0, 0], tankGlow: env(t, c(1) + .5, tVent, .4, .3), crew: crewAll } }), cam: CAM([0, -3, 92], [6, -5, 80], [0, -2, 0], [0, -3, 0], 40, 40)(u),
  tags: [['ballast tank', V(.42 * L, -4, 0), [-40, -190], env(t, A('called ballast tanks'), tVent, .3, .3), 'ice'], ['ballast tank', V(-.4 * L, -4, 0), [40, -190], env(t, A('called ballast tanks') + .3, tVent, .3, .3), 'ice'], ['full of air', V(.42 * L, -6, 0), [-60, 150], env(t, A('full of air'), tVent, .3, .3)]] }));
sh(tVent, (u, t) => { const f = eio(seg(t, tVent + .3, tVent + 3)); const y = -4.3 - 22 * ei(seg(t, tVent + 2.5, tUp)); return { sub: subAt(y, { s: { cut: 1, tank: [f, f], tankGlow: .4, crew: crewAll } }), cam: CAM([0, -3, 92], [0, -6, 92], [0, -2, 0], [0, -3, 0], 40, 40)(u), vent: (1 - seg(t, tVent + 2.6, tVent + 3.4)) * seg(t, tVent, tVent + .3),
  tags: [['seawater in', V(.42 * L, -2, 0), [-40, -200], env(t, A('seawater rushes in'), A('the boat gets heavier'), .2, .3), 'ice'], ['heavier', V(0, -6, 0), [0, 170], env(t, A('the boat gets heavier'), tUp, .2, .3)]] }; });
sh(tUp, (u, t) => { const f = 1 - eio(seg(t, A('blows high pressure air') + .2, A('and pushes the water out') + 1)); const y = -26.3 + 22 * eio(seg(t, A('and pushes the water out'), A('but going down'))); return { sub: subAt(y, { s: { cut: 1, tank: [f, f], tankGlow: .4, crew: crewAll } }), cam: CAM([0, -3, 92], [0, -2, 92], [0, -2, 0], [0, -3, 0], 40, 40)(u), blow: env(t, A('blows high pressure air'), A('and pushes the water out') + 1.2, .2, .3),
  tags: [['high-pressure air', V(0, SUB.Rp * .7, 0), [0, -190], env(t, A('blows high pressure air'), A('but going down'), .2, .3), 'hot']] }; });
sh(A('but going down'), (u, t) => ({ sub: subAt(-lerp(20, 60, u), { r: [-.12, 0, 0] }), cam: CAM([60, 6, 70], [30, -6, 90], [0, 0, 0], [0, -5, 0], 40, 40)(u), hud: { depth: lerp(20, 60, u) } }));
sh(A('every ten meters'), (u, t) => ({ sub: subAt(-lerp(0, 100, seg(t, A('every ten meters'), A('at one hundred meters'))) - 8, { r: [-.06, 0, 0] }), cam: CAM([-30, 2, 130], [-30, 0, 130], [-20, 0, 0], [-20, 0, 0], 40, 40)(u), ladder: { a: env(t, A('every ten meters'), A('at one hundred meters') + .4, .3, .3), d: lerp(0, 100, seg(t, A('every ten meters') + .5, A('at one hundred meters'))) }, hud: { depth: lerp(0, 100, seg(t, A('every ten meters') + .5, A('at one hundred meters'))) } }));
sh(A('at one hundred meters'), (u, t) => ({ sub: subAt(-100), cam: CAM([10, 14, 105], [0, 8, 90], [0, 0, 0], [0, 0, 0], 40, 40)(u), press: { a: 1, k: .5 }, hud: { depth: 100 }, tags: [['11× the air pressure', V(0, SUB.R + 9, 0), [0, -110], env(t, A('eleven times harder'), A('at three thousand'), .3, .3), 'hot']] }));
sh(A('at three thousand'), (u, t) => ({ titan: { p: [0, -3300, 0], r: [0, .3, 0], s: { light: 1 } }, focus: 'titan', cam: CAM([3, 2.5, 13], [2, 1.5, 10], [0, 0, 0], [0, 0, 0], 40, 40)(u), press: { a: 1, k: 1, titan: true }, hud: { depth: 3300 }, tags: [['300+ kg on every cm²', V(0, 3.4, 0), [0, -120], env(t, A('more than three hundred'), A('that is like stacking'), .3, .3), 'red']] }));
sh(A('that is like stacking'), (u, t) => { const k = eio(seg(t, A('that is like stacking') + .4, A('a small car') + 1.2)); return { env: 'lab', labOn: 1, car: lerp(6, .05, k), cam: CAM([5, 3.2, 7.5], [3.5, 2.2, 6], [0, 1, 0], [0, .6, 0], 40, 38)(u), focus: LAB.toArray(), tags: [['a small car', V(0, 2, 0).add(V(0, lerp(6, .05, k), 0)), [-200, -90], env(t, A('a small car'), A('the only thing'), .3, .3)], ['a postage stamp', V(1, .05, 1.2), [220, 90], env(t, A('on a postage stamp'), A('the only thing'), .3, .3), 'hot']], shake: env(t, A('a small car') + 1.1, A('a small car') + 1.6, .05, .4) * .05 }; });
sh(A('the only thing'), (u, t) => ({ sub: subAt(-300, { s: { cut: 1, phGlow: env(t, A('is the pressure hull'), DUR, .4, .1), crew: crewAll } }), cam: orbit(92, 18, -.35, .2, [0, 0, 0], 40)(u), press: { a: seg(t, A('the only thing'), A('the only thing') + 1), k: .7 },
  tags: [['PRESSURE HULL', V(.05 * L, SUB.Rp, 0), [0, -170], env(t, A('is the pressure hull'), A('everything depends'), .3, .3), 'hot']] }));
sh(A('everything depends'), (u, t) => ({ sub: subAt(-300, { s: { cut: 1, phGlow: 1, crew: crewAll } }), cam: CAM([20, 6, 40], [14, 3, 26], [10, 0, 0], [10, 0, 0], 40, 40)(u), press: { a: 1, k: .8 } }));

// ===== 3. TEST DEPTH AND CRUSH DEPTH =====
const G3 = (t, o = {}) => ({ a: o.a ?? 1, cur: o.cur ?? .3, marks: [['TEST DEPTH', .3, '#ffffff', env(t, A('has a test depth'), DUR, .4, .1)], ['CRUSH DEPTH', o.crush ?? .78, '#ff4a3a', env(t, A('the crush depth'), DUR, .4, .1)]], margin: o.margin || 0 });
sh(c(2), (u, t) => ({ sub: subAt(-300), cam: CAM([-40, 10, 120], [-20, 4, 110], [0, 0, 0], [0, -2, 0], 40, 40)(u), gauge: G3(t, { a: seg(t, c(2), c(2) + .6) }) }));
sh(A('far below it'), (u, t) => ({ sub: subAt(-300), cam: CAM([40, 20, 70], [30, 30, 40], [0, -10, 0], [10, -160, 0], 40, 46)(u), gauge: G3(t), dark: .15 * u }));
sh(A('the gap between'), (u, t) => ({ sub: subAt(-300), cam: CAM([-70, 4, 140], [-60, 4, 150], [0, -4, 0], [0, -4, 0], 40, 40)(u), gauge: G3(t, { margin: env(t, A('is a safety margin'), A('but a margin only'), .3, .3) }) }));
sh(A('but a margin only'), (u, t) => ({ sub: subAt(-300, { s: { cut: 1, weld: env(t, A('a weak weld'), A('any of these'), .2, .3), phGlow: env(t, A('a material that slowly'), A('any of these'), .3, .3) * (.6 + .4 * Math.sin(t * 6)) } }), pipeHot: env(t, A('a cracked pipe'), A('any of these'), .2, .3), cam: CAM([-12, 4, 34], [-6, 3, 26], [-8, 0, 0], [-6, 0, 0], 40, 40)(u),
  tags: [['weak weld', V(-.02 * L, SUB.Rp, 0), [-40, -170], env(t, A('a weak weld'), A('any of these'), .2, .3), 'red'], ['cracked pipe', V(-.27 * L, SUB.Rp * .55, -SUB.Rp * .5), [-160, -120], env(t, A('a cracked pipe'), A('any of these'), .2, .3), 'red'], ['metal fatigue', V(4, -SUB.Rp, 0), [120, 120], env(t, A('a material that slowly'), A('any of these'), .2, .3), 'red']] }));
sh(A('any of these'), (u, t) => ({ sub: subAt(-300), cam: CAM([-70, 4, 140], [-60, 4, 150], [0, -4, 0], [0, -4, 0], 40, 40)(u), gauge: G3(t, { crush: lerp(.78, .5, eio(seg(t, A('can move the crush depth'), A('can move the crush depth') + 1.6))), margin: 1 }) }));
const tCol = A('it collapses inward');
sh(A('and when a hull fails'), (u, t) => { const k = eio(seg(t, tCol, AE('all at once'))); return { sub: subAt(-1500, { s: { implode: k } }), cam: CAM([10, 8, 80], [0, 4, 66], [0, 0, 0], [0, 0, 0], 40, 40)(u), press: { a: 1 - k, k: 1 }, heatAt: { p: [0, -1500, 0], a: env(t, A('the air inside is squeezed'), A("it's called an implosion") + .4, .3, .4), r: 10 }, camLight: .5, blast: t > AE('all at once') ? { at: [0, -1500, 0], t0: AE('all at once'), hot: 1 } : null, shake: env(t, tCol, AE('all at once') + .8, .2, .6) * .4,
  tags: [['the hull collapses inward', V(0, SUB.R, 0), [0, -160], env(t, tCol, A('the air inside'), .2, .3), 'red'], ['air heats up', V(0, 0, 0), [180, -140], env(t, A('the air inside is squeezed') + .6, A("it's called an implosion"), .2, .3), 'hot']] }; });
sh(A("it's called an implosion"), (u, t) => { const k = eio(seg(t, A('an implosion') + .1, A('an implosion') + .45)); return { sub: subAt(-1500, { s: { implode: k } }), cam: CAM([0, 2, 60], [0, 2, 56], [0, 0, 0], [0, 0, 0], 40, 40)(u), big: { text: 'IMPLOSION', a: env(t, A('an implosion'), A('and it is over'), .15, .3) }, blast: t > A('an implosion') + .45 ? { at: [0, -1500, 0], t0: A('an implosion') + .45, hot: 1 } : null, flash: env(t, A('an implosion') + .4, A('an implosion') + .7, .03, .25) * .6, camLight: .5 }; });
sh(A('and it is over'), (u, t) => ({ focus: [0, -1500, 0], cam: CAM([30, 10, 50], [24, 4, 44], [0, -10, 0], [0, -18, 0], 40, 40)(u), sinking: { at: [0, -1500, 0], t0: A('and it is over') - 1.5 }, camLight: .4, timer: { text: '< 1 second', a: env(t, A('a fraction of a second', 1), DUR, .2, .1) } }));

// ===== 4. THE THRESHER =====
sh(c(3), (u, t) => ({ sub: subAt(-SUB.R * .62), ships: [[-180, 0, 90, -.2]], env: 'sea', cam: CAM([-90, 16, 120], [-50, 10, 100], [0, 3, 0], [10, 3, 0], 40, 38)(u), hud: { label: 'April 10, 1963' }, tags: [['USS THRESHER', V(.2 * L, SUB.R + 7, 0), [-60, -120], env(t, A('the american nuclear'), A('on board'), .3, .3), 'hot']] }));
sh(A('on board are'), (u, t) => ({ sub: subAt(-150, { s: { cut: 1, crew: crewAll } }), cam: CAM([0, 26, 96], [0, 20, 84], [0, 0, 0], [0, -1, 0], 40, 40)(u), counter: ['ON BOARD', 129, env(t, A('one hundred and twenty nine'), A('near its test depth'), .3, .2)] }));
sh(A('near its test depth'), (u, t) => ({ sub: subAt(-300, { r: [-.05, 0, 0] }), cam: CAM([-60, 10, 100], [-40, 6, 110], [0, 0, 0], [0, 0, 0], 40, 40)(u), gauge: G3(t, { cur: lerp(.22, .29, u) }), pill: ['minor problem', 'warn', env(t, A('reports a minor problem'), A('investigators'), .2, .3)] }));
const tSpray = A('and seawater sprayed');
sh(A('investigators'), (u, t) => ({ sub: subAt(-300, { s: { cut: 1, crew: [6, 6, 0, 0, 0], flood: [.35 * seg(t, tSpray, A('the reactor shut down') + 2), 0, 0, 0, 0], reactor: 1 } }), spray: seg(t, A('a pipe joint') + .6, A('a pipe joint') + 1.0), pipeHot: env(t, A('a pipe joint'), A('the reactor shut down'), .3, .3), cam: CAM([-.3 * L + 6, 4, 22], [-.3 * L, 3, 18], [-.3 * L, 0, -1], [-.3 * L, 0, -2], 42, 42)(u),
  tags: [['pipe joint fails', V(-.27 * L, SUB.Rp * .55, -SUB.Rp * .5), [140, -110], env(t, A('a pipe joint'), A('the reactor shut down'), .2, .3), 'red']] }));
sh(A('the reactor shut down'), (u, t) => ({ sub: subAt(-300, { s: { cut: 1, crew: [6, 6, 0, 0, 0], flood: [.35, 0, 0, 0, 0], reactor: 1 - seg(t, A('the reactor shut down') + .4, A('the reactor shut down') + 1.2), prop: 1 - seg(t, A('lost propulsion') - .5, A('lost propulsion') + 1.4) } }), cam: CAM([-.15 * L + 4, 3, 30], [-.25 * L, 2, 34], [-.15 * L, -1, -2], [-.3 * L, -1, -2], 40, 40)(u),
  tags: [['reactor shuts down', V(-.13 * L, 1, -2), [140, -150], env(t, A('the reactor shut down'), A('the boat lost'), .2, .3), 'ice'], ['no propulsion', V(-HH + 1, 0, 0), [180, -120], env(t, A('the boat lost'), DUR, .2, .1)]] }));
const tIce = A('froze into ice');
sh(A('the crew tried'), (u, t) => { const flowK = seg(t, A('high pressure air', 1), A('but moisture')); const blocked = seg(t, tIce, tIce + .6); return { sub: subAt(-310, { s: { cut: 1, crew: [6, 6, 8, 8, 6], tank: [1, 1], tankGlow: .4, ice: env(t, tIce - .2, DUR, .3, .1), prop: 0 } }), airFlow: { k: flowK, stop: blocked }, cam: CAM([0, 10, 70], [10, 8, 56], [0, 2, 0], [.05 * L, 2, 0], 40, 38)(u),
  tags: [['emergency blow', V(0, SUB.Rp * .7, 0), [-200, -170], env(t, A('the emergency blow'), A('but moisture'), .2, .3), 'hot'], ['ICE blocks the air', V(.05 * L, SUB.Rp * .7, -SUB.Rp * .35), [160, -170], env(t, tIce, DUR, .2, .1), 'ice']] }; });
sh(A('the thresher kept sinking'), (u, t) => ({ sub: subAt(-lerp(320, 420, u), { r: [.18, 0, 0], s: { prop: 0 } }), cam: CAM([-50, 30, 80], [-40, 10, 90], [0, -5, 0], [0, -20, 0], 40, 40)(u), gauge: G3(t, { cur: lerp(.3, .62, u) }), tint: .12 * (.6 + .4 * Math.sin(t * 7)), camLight: .3 }));
const tBrk = A('and broke apart');
sh(A('it passed its crush'), (u, t) => { const k = eio(seg(t, tBrk - .3, tBrk + .5)); return { sub: subAt(-lerp(420, 470, u), { r: [.18, 0, 0], s: { implode: k * .7, brk: k } }), cam: CAM([20, 6, 90], [10, 2, 96], [0, 0, 0], [0, -6, 0], 40, 40)(u), gauge: G3(t, { cur: lerp(.62, .82, seg(t, A('it passed its crush'), tBrk)) }), blast: t > tBrk ? { at: [0, -440, 0], t0: tBrk, hot: 1 } : null, shake: env(t, tBrk - .3, tBrk + 1.4, .1, .9) * .5, flash: env(t, tBrk, tBrk + .3, .03, .25) * .5, camLight: .4 }; });
sh(A('nobody survived'), (u, t) => ({ focus: [0, -470, 0], cam: CAM([40, 10, 70], [36, 6, 66], [0, -20, 0], [0, -30, 0], 40, 40)(u), sinking: { at: [0, -470, 0], t0: A('nobody survived') - 1.2 }, dark: .3, camLight: .3 }));
sh(A('this disaster changed'), (u, t) => ({ env: 'studio', sub: subAt(-40, { s: { cut: 1, crew: [0, 0, 0, 0, 0], phGlow: .25 } }), cam: orbit(100, 26, .4, -.2, [0, 0, 0], 40)(u),
  checks: [['✓ every pipe', A('every pipe')], ['✓ every weld', A('every weld')], ['✓ every part', A('every part that keeps')], ['✓ checked & documented', A('must be checked')]],
  big: { text: 'SUBSAFE', a: env(t, A('called sub safe'), A('every pipe'), .2, .3), y: .32 } }));
sh(A('remember that name'), (u, t) => ({ env: 'studio', sub: subAt(-40, { s: {} }), cam: CAM([0, 6, 140], [0, 4, 120], [0, 0, 0], [0, 0, 0], 40, 40)(u), big: { text: 'SUBSAFE', a: env(t, A('remember that name'), DUR, .2, .1), sub: 'U.S. Navy safety program · since 1963' }, dark: .3 }));

// ===== 5. THE SQUALUS =====
const tValve = A('when a valve fails');
sh(c(4), (u, t) => ({ sub: subAt(-SUB.R * .62, { s: {} }), env: 'sea', island: [-2000, -6000], cam: CAM([60, 14, 110], [30, 10, 100], [0, 3, 0], [0, 3, 0], 40, 40)(u), hud: { label: 'May 1939 · off New Hampshire' } }));
sh(A('the submarine squalus'), (u, t) => ({ sub: subAt(-SUB.R * .62 - 14 * eio(seg(t, A('the submarine squalus') + 1, tValve)), { r: [-.05, 0, 0] }), env: 'sea', island: [-2000, -6000], cam: CAM([-70, 12, 90], [-50, 8, 80], [0, 2, 0], [0, 0, 0], 40, 40)(u), hud: { label: 'May 1939 · off New Hampshire' }, tags: [['SQUALUS', V(.2 * L, SUB.R + 7, 0), [-60, -120], env(t, A('the submarine squalus'), tValve - .3, .3, .3), 'hot']] }));
sh(tValve, (u, t) => ({ sub: subAt(-20 - 10 * u, { r: [.04 * u, 0, 0], s: { cut: 1, crew: [8, 6, 10, 12, 11], flood: [seg(t, tValve + .4, A('it sinks to the bottom')), seg(t, tValve + 1.6, A('it sinks to the bottom') + 1) * .9, 0, 0, 0] } }), vent: 0, inflow: env(t, tValve + .2, A('it sinks to the bottom'), .2, .4), cam: CAM([-.2 * L, 8, 50], [-.15 * L, 6, 56], [-.22 * L, 0, 0], [-.2 * L, 0, 0], 40, 40)(u),
  tags: [['valve fails', V(-.28 * L, SUB.R, 0), [-120, -140], env(t, tValve, A('it sinks to the bottom'), .2, .3), 'red'], ['flooding', V(-.25 * L, -2, 0), [140, 130], env(t, A('the back of the boat'), A('it sinks to the bottom'), .2, .3), 'ice']] }));
const tSink5 = A('it sinks to the bottom');
sh(tSink5, (u, t) => { const k = eio(seg(t, tSink5, A('about seventy meters') + 1)); return { sub: subAt(lerp(-30, -66.5, k), { r: [lerp(.04, .06, k), 0, 0], s: { flood: [1, .9, 0, 0, 0] } }), floor: -70, cam: CAM([60, 20, 110], [50, 14, 100], [0, -10, 0], [0, -6, 0], 40, 40)(u), hud: { depth: lerp(30, 70, k) }, puff: seg(t, A('about seventy meters') + .9, A('about seventy meters') + 3) }; });
sh(A('twenty six men'), (u, t) => ({ sub: subAt(-66.5, { r: [.06, 0, 0], s: { cut: 1, flood: [1, .95, 0, 0, 0], crew: [0, 0, 10, 12, 11], cabin: .5 } }), floor: -70, cam: CAM([-.2 * L, 10, 56], [-.18 * L, 7, 50], [-.2 * L, 0, 0], [-.2 * L, 0, 0], 40, 40)(u), tags: [['26 lost', V(-.27 * L, SUB.Rp, 0), [0, -170], env(t, A('twenty six men') + .3, A('but thirty three'), .3, .3), 'red']] }));
sh(A('but thirty three'), (u, t) => ({ sub: subAt(-66.5, { r: [.06, 0, 0], s: { cut: 1, flood: [1, .95, 0, 0, 0], crew: [0, 0, 10, 12, 11], cabin: .6 } }), floor: -70, cam: CAM([.2 * L, 10, 56], [.16 * L, 7, 48], [.17 * L, 0, 0], [.15 * L, 0, 0], 40, 40)(u), tags: [['33 alive', V(.17 * L, SUB.Rp, 0), [0, -170], env(t, A('thirty three survivors') + .3, A('cold'), .3, .3), 'hot']] }));
sh(A('cold'), (u, t) => ({ sub: subAt(-66.5, { r: [.06, 0, 0], s: { cut: 1, flood: [1, .95, 0, 0, 0], crew: [0, 0, 10, 12, 11], cabin: lerp(.4, .08, seg(t, A('in the dark'), A('in the dark') + .6)) } }), floor: -70, cam: CAM([.12 * L, 1, 14], [.13 * L, .5, 11], [.13 * L, -1, -2], [.14 * L, -1, -2], 44, 42)(u), tintCol: 'rgba(20,60,120,', tint: .15, pill: ['fresh air running out', 'warn', env(t, A('running out of fresh air'), A('above them'), .2, .2)] }));
const bellY = (k) => lerp(-8, -66.5 + SUB.R + .25, k);
sh(A('above them'), (u, t) => ({ sub: subAt(-66.5, { r: [.06, 0, 0] }), floor: -70, ships: [[.3 * L, 0, 70, .3]], bell: { p: [.3 * L, bellY(.2 * u), 0] }, cam: CAM([.3 * L + 18, -60, 30], [.3 * L + 14, -58, 26], [.3 * L, -10, 0], [.3 * L, -12, 0], 50, 46)(u), env: 'under' }));
sh(A("it's like a giant"), (u, t) => ({ sub: subAt(-66.5, { r: [.06, 0, 0] }), floor: -70, bell: { p: [.3 * L, bellY(lerp(.25, .55, u)), 0] }, focus: [.3 * L, bellY(lerp(.25, .55, u)), 0], cam: CAM([8, 3, 12], [6, 2, 10], [0, 2.5, 0], [0, 2, 0], 40, 40)(u), tags: [['RESCUE CHAMBER', V(.3 * L, bellY(lerp(.25, .55, u)) + 4.6 + 66.5, 0), [-150, -110], env(t, A("it's like a giant") + .3, DUR, .3, .1), 'hot']] }));
const tSeal = A('seals onto');
sh(A('it is lowered on'), (u, t) => { const k = lerp(.55, 1, eio(seg(t, A('it is lowered on'), tSeal + .8))); return { sub: subAt(-66.5, { s: {} }), floor: -70, bell: { p: [.3 * L, bellY(k), 0] }, focus: [.3 * L, -60, 0], cam: CAM([18, 6, 26], [14, 3, 20], [0, -2, 0], [0, -3, 0], 40, 40)(u), tags: [['escape hatch', V(.3 * L, SUB.R + .3, 0), [-170, 90], env(t, A('escape hatch') - .2, A('the men climb'), .2, .3), 'hot']], climb: seg(t, A('the men climb'), A('in four trips')) }; });
sh(A('in four trips'), (u, t) => { const trips = 4, ph = u * trips, i = Math.min(3, Math.floor(ph)), f = ph - i; const k = f < .5 ? 1 - eio(f * 2) : eio((f - .5) * 2); return { sub: subAt(-66.5, { s: {} }), floor: -70, ships: [[.3 * L, 0, 70, .3]], bell: { p: [.3 * L, bellY(k), 0] }, cam: CAM([120, -20, 140], [110, -26, 130], [.3 * L, -40, 0], [.3 * L, -36, 0], 40, 40)(u), counter: ['TRIP', `${i + 1} / 4`, env(t, A('in four trips'), DUR, .2, .1)], counter2: ['SAVED', u > .97 ? '33 / 33' : '…', env(t, A('every single one') , DUR, .2, .1)] }; });
sh(A('it was the first time'), (u, t) => ({ env: 'sea', ships: [[0, 0, 70, .3]], bell: { p: [12, -2.2, 6] }, focus: [0, 0, 0], cam: CAM([70, 18, 90], [90, 30, 130], [0, 3, 0], [0, 3, 0], 40, 40)(u), big: { text: 'FIRST', sub: 'crew ever rescued from a sunken submarine this way', a: env(t, A('the first time') + .2, DUR, .3, .2), y: .25 } }));

// ===== 6. THE KURSK =====
const K = { scale: 1.25 }; const tT1 = A('a torpedo explodes'), tT2 = A('a much bigger explosion');
sh(c(5), (u, t) => ({ sub: subAt(-SUB.R * .62, { scale: 1.25 }), env: 'grey', cam: CAM([-110, 16, 130], [-70, 10, 120], [0, 3, 0], [10, 3, 0], 40, 38)(u), hud: { label: 'August 2000 · Barents Sea' }, tags: [['KURSK', V(.2 * L * 1.25, SUB.R * 1.25 + 8, 0), [-60, -120], env(t, A('the russian submarine'), tT1, .3, .3), 'hot']] }));
sh(tT1, (u, t) => ({ sub: subAt(-20, { scale: 1.25, s: { cut: 1, crew: [8, 8, 8, 8, 6], bowFire: env(t, tT1 + .3, AE('inside the front of the boat') + 1.5, .1, 1.2) } }), cam: CAM([.3 * L, 10, 70], [.32 * L, 6, 60], [.32 * L, 0, 0], [.33 * L, 0, 0], 40, 40)(u), shake: env(t, tT1 + .3, tT1 + 1.6, .05, 1) * .5, flash: env(t, tT1 + .3, tT1 + .6, .02, .25) * .4,
  tags: [['torpedo room', V(.36 * L * 1.25, SUB.Rp, 0), [-150, -160], env(t, tT1 + .6, A('about two minutes'), .3, .3), 'red']] }));
sh(A('about two minutes'), (u, t) => { const b = seg(t, tT2 + .2, tT2 + .5); return { sub: subAt(-lerp(20, 30, u), { scale: 1.25, r: [-.05 * u, 0, 0], s: { bowFire: env(t, tT2 + .2, DUR, .05, .1) * (1 - .6 * seg(t, tT2 + 1, tT2 + 3)) } }), cam: CAM([-30, 20, 170], [-20, 12, 180], [0, 0, 0], [0, -4, 0], 40, 40)(u), blast: t > tT2 + .2 ? { at: [.42 * L * 1.25, -22, 0], t0: tT2 + .2, hot: 1, big: 1 } : null, shake: env(t, tT2 + .2, tT2 + 2.5, .05, 1.6) * 1.2, flash: env(t, tT2 + .2, tT2 + .7, .02, .4) * .8, timer: { text: '+2 min', a: env(t, A('about two minutes'), tT2, .2, .2) } }; });
const tK = A('the kursk sinks');
sh(tK, (u, t) => { const k = eio(seg(t, tK, A('only about one hundred') + 1.5)); return { sub: subAt(lerp(-30, -100 + SUB.R * 1.25 * .9, k), { scale: 1.25, r: [lerp(-.05, -.02, k), 0, 0] }), floor: -100, cam: CAM([80, 20, 150], [70, 30, 150], [0, -10, 0], [0, -10, 0], 40, 40)(u), hud: { depth: lerp(30, 100, k) }, puff: seg(t, A('only about one hundred') + 1.4, A('shallow enough')) }; });
sh(A('shallow enough'), (u, t) => ({ sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0] }), floor: -100, ships: [[30, 0, 70, .5]], focus: [0, -50, 0], cam: CAM([-200, -40, 260], [-220, -40, 280], [0, -50, 0], [0, -50, 0], 40, 40)(u), depthLine: { a: env(t, A('shallow enough'), DUR, .3, .1), y0: -94.4 + 7, label: '≈ 100 m' } }));
sh(A('and in the very back'), (u, t) => ({ sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0], s: { cut: 1, crew: [12, 11, 0, 0, 0], cabin: .35, flood: [0, 0, .9, 1, 1] } }), floor: -100, cam: CAM([-.3 * L, 12, 70], [-.32 * L, 8, 56], [-.3 * L * 1.25, 0, 0], [-.3 * L * 1.25, -1, 0], 40, 40)(u), tags: [['23 alive', V(-.3 * L * 1.25, SUB.Rp * 1.25, 0), [0, -170], env(t, A('twenty three sailors'), A('one of them'), .3, .3), 'hot']] }));
sh(A('one of them'), (u, t) => ({ sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0], s: { cut: 1, crew: [12, 11, 0, 0, 0], cabin: .2, flood: [0, 0, .9, 1, 1] } }), floor: -100, cam: CAM([-.32 * L * 1.25 + 3, 0, 10], [-.32 * L * 1.25 + 2, -.4, 8], [-.32 * L * 1.25, -1, -2], [-.32 * L * 1.25, -1.2, -2], 44, 44)(u), dark: .3,
  note: { a: env(t, A('twenty three people are in') - .2, A('rescue attempts'), .4, .4), l2: seg(t, A('none of us') - .2, A('none of us')) }, pill: ['Dmitry Kolesnikov', 'warn', env(t, A('dmitry kolesnikov') - .2, A('twenty three people are in') - .3, .2, .3)] }));
sh(A('rescue attempts'), (u, t) => { const ph = (u * 3) % 1; const k = ph < .6 ? eio(ph / .6) : 1 - eio((ph - .6) / .4); return { sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0] }), floor: -100, mini: { p: [-.28 * L * 1.25 + lerp(30, 1, k), -94.4 + SUB.R * 1.25 + lerp(12, 3.2, k), lerp(14, 0, k)], r: [.15 * (1 - k), .4 * (1 - k), 0] }, cam: CAM([-.28 * L * 1.25 + 30, -70, 60], [-.28 * L * 1.25 + 20, -76, 50], [-.28 * L * 1.25, -88, 0], [-.28 * L * 1.25, -88, 0], 40, 40)(u), focus: [0, 0, 0], counter: ['DAY', Math.min(9, 1 + Math.floor(u * 9)), env(t, A('rescue attempts'), DUR, .2, .1)] }; });
sh(A('when divers finally'), (u, t) => ({ sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0], s: { cut: seg(t, A('the compartment is flooded') - .3, A('the compartment is flooded') + .6), flood: [1, 1, 1, 1, 1], crew: [0, 0, 0, 0, 0], cabin: .2 } }), floor: -100, divers: [-.28 * L * 1.25, -94.4 + SUB.R * 1.25 + .6, 0], hatchOpen: seg(t, A('open the hatch') - .2, A('open the hatch') + .8), cam: CAM([-.28 * L * 1.25 + 8, -84, 14], [-.28 * L * 1.25 + 5, -86, 18], [-.28 * L * 1.25, -88.6, 0], [-.28 * L * 1.25, -90, 0], 42, 42)(u), focus: [0, 0, 0], camLight: .5 }));
sh(A('all one hundred and eighteen'), (u, t) => ({ sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0] }), floor: -100, cam: CAM([60, 6, 150], [40, 4, 130], [0, 0, 0], [0, 0, 0], 40, 40)(u), counter: ['ON BOARD', 118, env(t, A('all one hundred and eighteen') + .4, A('the kursk shows'), .3, .3)], dark: .2 }));
sh(A('the kursk shows'), (u, t) => ({ sub: subAt(-94.4, { scale: 1.25, r: [-.02, 0, 0] }), floor: -100, ships: [[30, 0, 70, .5]], focus: [0, -50, 0], cam: CAM([-220, -60, 280], [-200, -20, 260], [0, -60, 0], [0, -40, 0], 40, 40)(u), depthLine: { a: env(t, A('the kursk shows'), A('time is the real') , .3, .3), y0: -94.4 + 7, label: '≈ 100 m' }, big: { text: 'TIME', sub: 'is the real enemy', a: env(t, A('time is the real'), DUR, .2, .2), y: .3 } }));

// ===== 7. THE NANGGALA =====
const NG = .8;
sh(c(6), (u, t) => ({ sub: subAt(-SUB.R * NG * .62, { scale: NG }), env: 'sea', island: [-1500, -7000], cam: CAM([60, 12, 90], [30, 8, 80], [0, 2, 0], [0, 2, 0], 40, 40)(u), hud: { label: 'April 21, 2021 · north of Bali' }, tags: [['KRI NANGGALA-402', V(.2 * L * NG, SUB.R * NG + 6, 0), [-60, -120], env(t, A('k r i nanggala'), A('is diving for'), .3, .3), 'hot']] }));
sh(A('is diving for'), (u, t) => ({ sub: subAt(-lerp(6, 40, eio(u)), { scale: NG, r: [-.1, 0, 0] }), cam: CAM([-60, 6, 80], [-40, -4, 70], [0, 0, 0], [0, -4, 0], 40, 40)(u), vent: env(t, A('is diving for'), A('then the contact'), .2, .5) }));
sh(A('then the contact'), (u, t) => ({ sub: subAt(-lerp(60, 130, u), { scale: NG, r: [-.15, 0, 0] }), focus: [0, -60, 0], cam: CAM([30, 8, 60], [30, 4, 60], [0, -20, 0], [0, -40, 0], 40, 40)(u), pill: ['CONTACT LOST', 'red', env(t, A('the contact is lost'), A('ships planes'), .1, .3)], dark: .2 * u }));
sh(A('ships planes'), (u, t) => ({ env: 'sea', ships: [[0, 0, 70, .2], [-260, -180, 80, -.3], [220, -320, 60, .8], [-420, 140, 50, 1.4]], plane: [lerp(-600, 300, u), 220, -150], island: [-1500, -7000], focus: [0, 0, 0], cam: CAM([300, 70, 420], [200, 90, 460], [0, 20, -80], [0, 40, -80], 40, 40)(u), counter: ['SEARCH', 'several countries', env(t, A('help from several'), DUR, .3, .1)] }));
const tSon = A('sonar finds');
sh(A('four days later', 1), (u, t) => ({ sub: subAt(-830, { scale: NG, s: { brk: 1 } }), floor: -838, ships: [[0, 0, 70, .2]], focus: [0, -830, 0], cam: CAM([120, 200, 260], [80, 120, 200], [0, -10, 0], [0, -6, 0], 40, 40)(u), sonar: { t0: A('four days later', 1) + .5, y: -560 }, reveal: seg(t, tSon + .4, tSon + 1.6), camLight: seg(t, tSon + .4, tSon + 1.6) }));
sh(A('it lies at'), (u, t) => ({ sub: subAt(-830, { scale: NG, s: { brk: 1 } }), floor: -838, focus: [0, -830, 0], cam: CAM([-70, 30, 90], [-50, 20, 80], [0, 0, 0], [0, -2, 0], 40, 40)(u), camLight: 1, hud: { depth: 838 }, gauge: { a: 1, cur: .84, curLabel: '838 m', marks: [['DESIGN LIMIT', .28, '#ffffff', env(t, A('far deeper'), DUR, .3, .1)]], margin: 0, deep: env(t, A('far deeper'), DUR, .3, .1) } }));
sh(A('and it is broken'), (u, t) => ({ sub: subAt(-830, { scale: NG, s: { brk: 1 } }), floor: -838, focus: [0, -830, 0], cam: orbit(70, 18, .9, .2, [0, -2, 0], 40)(u), camLight: 1, tags: [['3 pieces', V(0, 6, 0), [0, -170], env(t, A('three pieces'), A('all fifty three'), .3, .3), 'red']] }));
sh(A('all fifty three'), (u, t) => ({ sub: subAt(-830, { scale: NG, s: { brk: 1 } }), floor: -838, focus: [0, -830, 0], cam: CAM([20, 40, 140], [10, 60, 170], [0, -4, 0], [0, -4, 0], 40, 40)(u), camLight: .6, dark: .25, counter: ['CREW', 53, env(t, A('fifty three crew') + .3, A('indonesia remembers'), .3, .3)] }));
sh(A('indonesia remembers'), (u, t) => ({ env: 'sunset', ships: [], island: [-1500, -7000], focus: [0, 0, 0], cam: CAM([0, 20, 200], [0, 26, 180], [0, 12, -400], [0, 16, -400], 40, 40)(u), big: { text: 'ON ETERNAL PATROL', sub: 'KRI Nanggala-402 · 53 crew', a: env(t, A('on eternal patrol') - .2, DUR, .3, .3), y: .42 } }));
sh(A('their story shows'), (u, t) => ({ sub: subAt(-lerp(200, 320, u), { scale: NG, r: [-.12, 0, 0] }), cam: CAM([-40, 30, 90], [-30, 10, 110], [0, -10, 0], [0, -30, 0], 40, 40)(u), camLight: .3 }));
sh(A('below its limit'), (u, t) => ({ sub: subAt(-lerp(400, 480, u), { scale: NG, r: [-.12, 0, 0] }), cam: CAM([30, 40, 120], [30, 60, 150], [0, -20, 0], [0, -40, 0], 40, 40)(u), dark: .2 + .4 * u }));

// ===== 8. WHY THE DEEP IS STILL SURVIVABLE =====
sh(c(7), (u, t) => ({ sub: subAt(-35, { x: lerp(-20, 20, u) }), cam: CAM([-60, 4, 70], [40, 0, 80], [-10, 0, 0], [20, 0, 0], 40, 40)(u) }));
sh(A('not at all'), (u, t) => ({ sub: subAt(-35, { x: 20 + 10 * u }), cam: CAM([HH + 40, -4, 26], [HH + 34, -6, 24], [20, 0, 0], [26, 0, 0], 40, 40)(u) }));
sh(A('remember sub safe'), (u, t) => ({ env: 'studio', sub: subAt(-40), cam: CAM([0, 6, 140], [0, 4, 130], [0, 0, 0], [0, 0, 0], 40, 40)(u), big: { text: 'SUBSAFE', a: env(t, A('remember sub safe'), DUR, .2, .1), sub: '' }, counter: ['SUBSAFE-certified subs lost since 1963', 0, env(t, A('has not lost') - .2, DUR, .3, .1)], dark: .3 }));
sh(A('modern submarines make'), (u, t) => ({ sub: subAt(-60, { s: { cut: 1, crew: crewAll, o2: env(t, A('make their own oxygen'), DUR, .4, .1) } }), cam: CAM([.05 * L, 8, 40], [.05 * L, 5, 30], [.05 * L, -1, -2], [.05 * L, -1, -2], 40, 40)(u),
  tags: [['O₂ from water', V(.03 * L, 0, -SUB.Rp * .5), [-180, -170], env(t, A('make their own oxygen'), DUR, .3, .1), 'ice'], ['CO₂ scrubbers', V(.07 * L, 0, -SUB.Rp * .5), [180, -170], env(t, A('carbon dioxide') - .3, DUR, .3, .1), 'ice']] }));
sh(A('crews train'), (u, t) => ({ sub: subAt(-30, { s: {} }), escape: { p: [.3 * L, -30 + SUB.R + .5, 0], k: u }, focus: [.3 * L, -24, 0], cam: CAM([12, -2, 16], [10, 4, 14], [0, 2, 0], [0, 6, 0], 42, 42)(u) }));
sh(A('navies around'), (u, t) => ({ sub: subAt(-200, { s: {} }), floor: -204 - SUB.R, bell: { p: [.3 * L, -200 + SUB.R + lerp(18, .25, eio(seg(t, A('navies around'), A('anywhere in the world')))), 0] }, cam: CAM([60, 10, 60], [44, 6, 52], [.3 * L, -2, 0], [.3 * L, -2, 0], 40, 40)(u), camLight: .5, tags: [['rescue system', V(.3 * L, SUB.R + 6, 0), [-150, -110], env(t, A('keep rescue systems'), DUR, .3, .1), 'hot']] }));
sh(A('and titan'), (u, t) => ({ titan: { p: [0, -60, 0], r: [0, lerp(.4, -.3, u), 0], s: { light: 1 } }, focus: 'titan', cam: CAM([6, 1.5, 11], [3, 1, 9], [0, 0, 0], [0, 0, 0], 40, 40)(u) }));
sh(A('it was never'), (u, t) => ({ titan: { p: [0, -60, 0], r: [0, -.3, 0], s: { light: 1 } }, focus: 'titan', cam: CAM([-8, 2, 10], [-6, 1.5, 8], [0, 0, 0], [0, 0, 0], 40, 40)(u), tags: [['not classed or certified', V(0, 1.4, 0), [0, -170], env(t, A('never classed'), DUR, .3, .1), 'red']] }));
sh(A('its hull was made'), (u, t) => ({ titan: { p: [0, -60, 0], s: { light: 1, bare: 1, crack: seg(t, A('can weaken'), A('the coast guard') - .3) } }, focus: 'titan', cam: CAM([1.5, 1.2, 4.2], [-.5, .6, 3.4], [0, 0, 0], [-.3, 0, 0], 40, 40)(u), tags: [['carbon fiber hull', V(0, .9, .4), [-120, -150], env(t, A('carbon fiber'), A('can weaken'), .3, .3)], ['weakens with each dive', V(.3, 0, 1), [160, -150], env(t, A('can weaken'), DUR, .3, .1), 'red']] }));
sh(A('the coast guard'), (u, t) => ({ titan: { p: [0, -60, 0], s: { light: 1, bare: 1, crack: 1 } }, focus: 'titan', cam: CAM([10, 3, 14], [12, 3, 16], [0, 0, 0], [0, 0, 0], 40, 40)(u), dark: .45, big: { text: 'PREVENTABLE', sub: 'U.S. Coast Guard Marine Board of Investigation · 2025', a: env(t, A('was preventable') - .2, DUR, .2, .2) } }));
sh(A("the ocean doesn't"), (u, t) => ({ sub: subAt(-900, { s: { light: 1 } }), cam: CAM([120, 30, 200], [100, 20, 180], [0, 0, 0], [0, 0, 0], 40, 40)(u), camLight: .2 }));
sh(A('but it can be respected'), (u, t) => ({ sub: subAt(-lerp(80, 30, u), { r: [.12, 0, 0] }), cam: CAM([-40, -20, 90], [-30, -16, 80], [0, 0, 0], [0, 4, 0], 40, 40)(u) }));
sh(A('and every rule'), (u, t) => { const k = eio(seg(t, A('and every rule'), A('the crews who') + .5)); return { sub: subAt(lerp(-30, -SUB.R * .62, k), { r: [lerp(.1, 0, k), 0, 0] }), env: k > .8 ? 'sunset' : undefined, cam: k > .8 ? CAM([80, 20, 140], [160, 80, 260], [0, 3, 0], [0, 6, 0], 40, 40)(seg(t, A('the crews who'), DUR)) : CAM([-50, -6, 80], [-40, -2, 70], [0, 0, 0], [0, 3, 0], 40, 40)(u), fade: seg(t, DUR - 2, DUR) }; });

function shotAt(t) { let i = 0; while (i < S.length - 1 && t >= S[i + 1][0]) i++; const t0 = S[i][0], t1 = i < S.length - 1 ? S[i + 1][0] : DUR; return { st: S[i][1](seg(t, t0, t1), t, t1 - t0), t0, t1, i }; }
// sound events
EV.push({ t: 0, type: 'beats', CH });
for (const [t0] of S) if (t0 > .5) EV.push({ t: t0 - .05, type: 'whoosh' });
EV.push({ t: tMsg, type: 'ping' }, { t: A('then nothing') + .45, type: 'cutout' }, { t: tPrev + .05, type: 'implode' }, { t: tVent + .3, type: 'bubbles', dur: 3 }, { t: A('blows high pressure air'), type: 'hiss', dur: 2.5 }, { t: A('a small car') + 1.1, type: 'thud' },
  { t: tCol, type: 'creak', dur: 1.8 }, { t: AE('all at once'), type: 'implode' }, { t: A('an implosion') + .45, type: 'implode' }, { t: tSpray, type: 'hiss', dur: 3 }, { t: A('the reactor shut down') + .4, type: 'powerdown' }, { t: A('the emergency blow'), type: 'hiss', dur: 2 }, { t: A('the thresher kept sinking'), type: 'creak', dur: 2.4 }, { t: tBrk, type: 'implode' },
  { t: tValve + .2, type: 'bubbles', dur: 3 }, { t: A('about seventy meters') + .9, type: 'thud' }, { t: tSeal + .8, type: 'clank' }, { t: tT1 + .3, type: 'boom' }, { t: tT2 + .2, type: 'boom', big: 1 }, { t: A('only about one hundred') + 1.4, type: 'thud' }, { t: A('open the hatch'), type: 'clank' },
  { t: A('the contact is lost'), type: 'cutout' }, { t: A('four days later', 1) + .5, type: 'ping' }, { t: A('four days later', 1) + 1.7, type: 'ping' }, { t: A('four days later', 1) + 2.9, type: 'ping' }, { t: A('ships planes') + .5, type: 'flyby', dur: 4 });

// —— render ——
const tmp = new THREE.Vector3();
function toScreen(p) { tmp.copy(p).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, tmp.z]; }
const ENV = {
  sea: { zen: '#4f86c6', hor: '#dfe9f2', fog: ['#cfdbe6', 900, 9000], sun: 3.0, hemi: 1.0, exp: 1.0, az: 35, el: 45 },
  grey: { zen: '#6c7680', hor: '#c2c8cc', fog: ['#aab1b6', 300, 4500], sun: 1.3, hemi: 1.1, exp: 1.05, az: 60, el: 30 },
  sunset: { zen: '#3c5f9a', hor: '#f2b27a', fog: ['#e8b48a', 900, 9000], sun: 2.6, hemi: .8, exp: 1.0, az: 0, el: 8 },
  studio: { zen: '#0f1a2b', hor: '#22364f', fog: null, sun: 2.2, hemi: .8, exp: 1.0, az: 30, el: 50 },
  lab: { zen: '#9fb4c8', hor: '#eef2f5', fog: null, sun: 2.4, hemi: 1.0, exp: 1.0, az: 30, el: 50 },
};
const cA = new THREE.Color(), cB = new THREE.Color();
function underEnv(d) { // d = depth of the camera (m)
  const k1 = clamp(d / 220), k2 = clamp((d - 220) / 1200);
  const mix = (a, b, c2) => cA.set(a).lerp(cB.set(b), k1).lerp(cB.set(c2), k2).getHexString();
  return { zen: '#' + mix('#4fb6e0', '#0f4a72', '#04141f'), hor: '#' + mix('#0d4d72', '#03182a', '#000306'), fogExp: ['#' + mix('#14587e', '#062a44', '#010912'), lerp(.0038, .0065, k1) + .003 * k2], sun: lerp(2.2, .5, k1) * (1 - k2), hemi: lerp(.95, .45, k1) * (1 - .6 * k2), exp: lerp(1.05, 1.3, k1) + .15 * k2, az: 20, el: 70, under: true };
}
const fillL = new THREE.PointLight('#cfe6ff', 0, 300, 1.1); scene.add(fillL);
const camSpot = new THREE.SpotLight('#eaf3ff', 0, 260, .6, .6, 1.1); scene.add(camSpot, camSpot.target);
let lastT = 0;
const subPos = new THREE.Vector3();
function placeSub(SB, o) { SB.g.visible = !!o; if (!o) return; SB.g.position.set(...o.p); SB.g.rotation.set(o.r[2] || 0, o.r[1] || 0, o.r[0] || 0, 'YXZ'); SB.g.scale.setScalar(o.scale || 1); }
function render(t) {
  const dt = Math.min(Math.max(t - lastT, 0), .1); lastT = t;
  const { st } = shotAt(t);
  // actors
  placeSub(SUB, st.sub); if (st.sub) { SUB.g.updateMatrixWorld(); poseSub(SUB, st.sub.s || {}, dt, t); }
  placeSub(MINI, st.mini ? { ...st.mini, r: st.mini.r || [0, 0, 0] } : null); if (st.mini) { MINI.g.updateMatrixWorld(); poseSub(MINI, { light: 1 }, dt, t); }
  TI.g.visible = !!st.titan; if (st.titan) { TI.g.position.set(...st.titan.p); const r = st.titan.r || [0, 0, 0]; TI.g.rotation.set(r[2] || 0, r[1] || 0, r[0] || 0, 'YXZ'); poseTitan(TI, st.titan.s || {}); }
  tiPeople.forEach(m => m.visible = !!st.titan && (st.titan.s?.cut || 0) > .5);
  BELL.visible = !!st.bell; if (st.bell) BELL.position.set(...st.bell.p);
  SHIPS.forEach((s, i) => { const o = st.ships?.[i]; s.visible = !!o; if (o) { s.position.set(o[0], Math.sin(t * .8 + i) * .3 + 1.5, o[1]); s.rotation.set(Math.sin(t * .6 + i) * .02, o[3] || 0, Math.sin(t * .7) * .015); s.scale.setScalar((o[2] || 60) / 60 * (i === 1 ? .75 : i === 0 ? 1 : i === 2 ? 1.2 : .86)); } });
  PLANE.g.visible = !!st.plane; if (st.plane) { PLANE.g.position.set(...st.plane); posePlane(PLANE, { eng: [1, 1], gear: 0 }, dt, t); }
  DEBRIS.visible = !!st.debris; if (st.debris) DEBRIS.position.set(...st.debris);
  divers.forEach((m, i) => { m.visible = !!st.divers; if (st.divers) m.position.set(st.divers[0] + (i ? 1.6 : -1.2), st.divers[1] + .4 + Math.sin(t * 1.3 + i) * .1, st.divers[2] + (i ? -1.4 : 1.4)); });
  escapers.forEach((m, i) => { m.visible = !!st.escape; if (st.escape) { const k = clamp(st.escape.k * 1.4 - i * .35); m.position.set(st.escape.p[0] + (i ? .6 : -.4), st.escape.p[1] + k * 22, st.escape.p[2] + (i ? .4 : -.3)); m.visible = k > 0; } });
  lab.visible = !!st.labOn; if (st.labOn) { lab.userData.car.position.y = st.car; }
  if (SUB.hatches) SUB.hatches[1].rotation.z = -(st.hatchOpen || 0) * 1.6;
  // focus
  const F = st.focus === 'titan' ? TI.g.position.clone() : Array.isArray(st.focus) ? V(...st.focus) : st.sub ? V(...st.sub.p) : V(0, 0, 0);
  // camera
  let C = st.cam; if (TCAM) C = [TCAM.slice(0, 3), TCAM.slice(3, 6), TCAM[6]];
  const sk = st.shake || 0; const shake = V(Math.sin(t * 31) * sk, Math.sin(t * 27 + 1) * sk, Math.sin(t * 23 + 2) * sk * .5);
  camera.position.set(...C[0]).add(F).add(shake); const look = V(...C[1]).add(F); camera.lookAt(look); camera.fov = C[2]; camera.updateProjectionMatrix();
  if (st.labOn) { /* focus LAB already */ }
  // environment
  const camD = -camera.position.y, underCam = camD > 0 && !st.labOn && st.env !== 'studio';
  const E = st.env && st.env !== 'under' && ENV[st.env] && !underCam ? ENV[st.env] : underCam ? underEnv(camD) : ENV[st.env] || ENV.sea;
  sky.skyMat.uniforms.zen.value.set(E.zen); sky.skyMat.uniforms.hor.value.set(E.hor); sky.sun.intensity = E.sun; sky.hemi.intensity = E.hemi;
  sky.hemi.color.set(E.under ? '#9fdcff' : '#bcd6f2'); sky.hemi.groundColor.set(E.under ? '#0a2236' : '#8a7a64');
  scene.fog = E.fogExp ? new THREE.FogExp2(E.fogExp[0], E.fogExp[1]) : E.fog ? new THREE.Fog(E.fog[0], E.fog[1], E.fog[2]) : null;
  renderer.toneMappingExposure = E.exp * (1 - (st.dark || 0));
  surfTop.visible = !underCam && !st.labOn && st.env !== 'studio'; surfBot.visible = underCam && camD < 400; surfBot.position.set(camera.position.x, -.05, camera.position.z);
  ISLAND.visible = !!st.island && !underCam; if (st.island) ISLAND.position.set(st.island[0], -60, st.island[1]);
  FLOOR.visible = st.floor != null; if (st.floor != null) FLOOR.position.set(F.x, st.floor, F.z);
  rays.forEach(r => { const o = r.userData; r.visible = underCam && camD < 160; r.position.set(Math.round(camera.position.x / 40) * 40 + o.ox, 0, camera.position.z + o.oz); r.rotation.set(0, 0, o.tilt); });
  rayM.opacity = .05 * clamp(1 - camD / 160);
  // snow
  snow.visible = underCam; if (underCam) { const cp = camera.position; for (let i = 0; i < NS; i++) { const b = i * 3; snP[b] = cp.x + ((snB[b] - cp.x + t * .3) % 100 + 100) % 100 - 50; snP[b + 1] = cp.y + ((snB[b + 1] - cp.y - t * .25) % 60 + 60) % 60 - 30; snP[b + 2] = cp.z + ((snB[b + 2] - cp.z) % 100 + 100) % 100 - 50; } snG.attributes.position.needsUpdate = true; snow.material.color.set(camD > 300 ? '#8fb2c4' : '#d9f0f8'); }
  // lights
  fillL.position.copy(camera.position); fillL.intensity = underCam ? lerp(0, 40, clamp((camD - 150) / 800)) + (st.camLight || 0) * 40 : 0;
  camSpot.position.copy(camera.position); camSpot.target.position.copy(look); camSpot.target.updateMatrixWorld(); camSpot.intensity = (st.camLight || 0) * 500;
  const dist = camera.position.distanceTo(look);
  sky.dome.position.copy(camera.position);
  sky.aim(look, Math.min(300, Math.max(30, dist * .9)), E.az, E.el); sky.sun.shadow.camera.far = Math.max(90, dist * 3);
  // particles
  let n = 0, n2 = 0; const put = (x, y, z) => { if (n < NP) { pPos[n * 3] = x; pPos[n * 3 + 1] = y; pPos[n * 3 + 2] = z; n++; } }, put2 = (x, y, z) => { if (n2 < NP) { pPos2[n2 * 3] = x; pPos2[n2 * 3 + 1] = y; pPos2[n2 * 3 + 2] = z; n2++; } };
  parts.material.size = .5; parts.material.color.set('#dff6ff'); parts.material.opacity = .85; parts2.material.size = .5; parts2.material.color.set('#ffb35a');
  const SP = st.sub ? V(...st.sub.p) : V(); const sc = st.sub?.scale || 1;
  if (st.vent) for (let i = 0; i < 700; i++) { const R = mulberry(i + 3); const x = (R() > .5 ? .42 : -.4) * L * sc + (R() - .5) * 6, ph = (t * .7 + R()) % 1; put(SP.x + x + (R() - .5) * ph * 3, SP.y + SUB.R * .9 * sc + ph * 14 * st.vent, SP.z + (R() - .5) * (2 + ph * 4)); }
  if (st.blow) for (let i = 0; i < 600; i++) { const R = mulberry(i + 13); const x = (R() > .5 ? .42 : -.4) * L, ph = (t * .9 + R()) % 1; put(SP.x + x + (R() - .5) * 5, SP.y - SUB.R + ph * 8 * (R() > .5 ? 1 : .4), SP.z + (R() - .5) * (3 + ph * 8)); }
  if (st.inflow) for (let i = 0; i < 400; i++) { const R = mulberry(i + 23); const ph = (t * 1.6 + R()) % 1; put(SP.x - .28 * L + (R() - .5) * 1.4, SP.y + SUB.R - ph * 6, SP.z + (R() - .5) * 1.4); }
  if (st.spray) { parts.material.size = .18; for (let i = 0; i < 900; i++) { const R = mulberry(i + 33); const ph = (t * 1.8 + R()) % 1; const a = R() * 6.28; put(SP.x - .27 * L + Math.cos(a) * ph * 4 * st.spray, SP.y + SUB.Rp * .55 - ph * ph * 3.5, SP.z - SUB.Rp * .5 + Math.sin(a) * ph * 2.5 * st.spray); } }
  if (st.puff) for (let i = 0; i < 900; i++) { const R = mulberry(i + 43); const a = R() * 6.28, r = (10 + R() * 30) * eo(st.puff), x = (R() - .5) * L * sc; parts.material.color.set('#c9bc94'); parts.material.size = 1.4; put(SP.x + x, (st.floor ?? SP.y) + R() * 5 * Math.sin(st.puff * 3.14), SP.z + Math.sin(a) * r); }
  if (st.climb) for (let i = 0; i < 200; i++) { const R = mulberry(i + 53); const ph = (t * .5 + R()) % 1; put(SP.x + .3 * L + (R() - .5), SP.y + SUB.R + ph * 4, SP.z + (R() - .5)); }
  if (st.escape) for (let i = 0; i < 400; i++) { const R = mulberry(i + 63); const ph = (t * .8 + R()) % 1; put(st.escape.p[0] + (R() - .5) * 2, st.escape.p[1] + ph * 24, st.escape.p[2] + (R() - .5) * 2); }
  if (st.divers) for (let i = 0; i < 300; i++) { const R = mulberry(i + 73); const ph = (t * .6 + R()) % 1; put(st.divers[0] + (R() > .5 ? 1.6 : -1.2) + (R() - .5) * .6, st.divers[1] + 1 + ph * 12, st.divers[2] + (R() - .5)); }
  // blast + debris
  chunkG.visible = false;
  if (st.blast) { const b = st.blast, u = t - b.t0, P0 = V(...b.at); parts2.material.size = b.big ? 2.2 : 1.2; for (let i = 0; i < 1200; i++) { const R = mulberry(i + 83); const d = V(R() - .5, R() - .5, R() - .5).normalize(); const r = (b.big ? 40 : 22) * eo(clamp(u * 1.6)) * (.3 + R()); if (u < 1.4) put2(P0.x + d.x * r, P0.y + d.y * r, P0.z + d.z * r); }
    parts2.material.opacity = clamp(1 - u / 1.4); chunkG.visible = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 80; i++) { const R = mulberry(i + 93); const d = V(R() - .5, (R() - .5) * .6, R() - .5).normalize(); const r = (8 + R() * 30) * eo(clamp(u * .8)); const s = .3 + R() * 1.4; m4.compose(V(P0.x + d.x * r, P0.y + d.y * r - u * u * 1.5, P0.z + d.z * r), q.setFromEuler(new THREE.Euler(u * R() * 4, u * R() * 3, R() * 6)), V(s, s * .5, s)); chunkG.setMatrixAt(i, m4); } chunkG.instanceMatrix.needsUpdate = true;
    heat.visible = u < .7; heat.position.copy(P0); heat.scale.setScalar((b.big ? 60 : 30) * eo(clamp(u * 3))); heat.material.opacity = .5 * clamp(1 - u / .7); } else heat.visible = false;
  if (st.heatAt) { heat.visible = st.heatAt.a > 0; heat.position.set(...st.heatAt.p); heat.scale.setScalar(st.heatAt.r * 2.4 * (.6 + .4 * st.heatAt.a)); heat.material.opacity = .3 * st.heatAt.a; }
  if (st.sinking) { const P0 = V(...st.sinking.at), u = t - st.sinking.t0; chunkG.visible = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 80; i++) { const R = mulberry(i + 93); const d = V(R() - .5, (R() - .5) * .6, R() - .5).normalize(); const r = 38 * (.3 + R() * .7); const s = .3 + R() * 1.4; m4.compose(V(P0.x + d.x * r, P0.y + d.y * r - u * (2 + R() * 2), P0.z + d.z * r), q.setFromEuler(new THREE.Euler(u * R(), u * R() * .5, R() * 6)), V(s, s * .5, s)); chunkG.setMatrixAt(i, m4); } chunkG.instanceMatrix.needsUpdate = true; }
  if (st.reveal != null && st.sub) { SUB.g.visible = st.reveal > .05; }
  pG.setDrawRange(0, n); pG.attributes.position.needsUpdate = true; parts.visible = n > 0; pG2.setDrawRange(0, n2); pG2.attributes.position.needsUpdate = true; parts2.visible = n2 > 0;
  // arrows, beams, sonar
  ARW.forEach(a => a.visible = false); beams.forEach(b => b.visible = false); sonar.forEach(r => r.visible = false);
  if (st.press && st.press.a > 0) { const p = st.press, ctr = st.titan && p.titan ? TI.g.position : SP; const rad = p.titan ? 1.3 : SUB.R * sc, len = (p.titan ? 2.2 : 7) * (.5 + .5 * p.k), w = p.titan ? .45 : 1.4;
    const pts = p.titan ? [[0, 1], [1.2, 1], [-1.2, 1], [0, -1], [1.2, -1], [-1.2, -1], [2.6, 0, 1], [-3.6, 0, -1]] : [[-24, 1], [-8, 1], [8, 1], [24, 1], [-24, -1], [-8, -1], [8, -1], [24, -1], [HH * sc + 1, 0, 1], [-HH * sc - 1, 0, -1]];
    pts.forEach((q, i) => { const a = ARW[i]; const pulse = .85 + .15 * Math.sin(t * 6 + i); if (q.length === 3) { const from = V(ctr.x + q[0] + q[2] * len * pulse, ctr.y, ctr.z); setArrow(a, from, V(-q[2], 0, 0), len * pulse, p.a, w); } else { const from = V(ctr.x + q[0], ctr.y + q[1] * (rad + len * pulse + .3), ctr.z); setArrow(a, from, V(0, -q[1], 0), len * pulse, p.a, w); } }); }
  if (st.upBeam) setBeam(beams[0], TI.g.position.clone().add(V(0, 1.5, 0)), TI.g.position.clone().add(V(0, 60, 0)), .06, st.upBeam, '#7fe3ff');
  if (st.bell) setBeam(beams[1], V(...st.bell.p).add(V(0, 5, 0)), V(st.bell.p[0], 0, st.bell.p[2]), .05, 1, '#2a2a2a');
  if (st.airFlow) { const a = V(SP.x - .38 * L, SP.y + SUB.Rp * .7, SP.z - SUB.Rp * .35), b = V(SP.x + .42 * L, SP.y + SUB.Rp * .7, SP.z - SUB.Rp * .35); const stopX = .05 * L; const reach = lerp(-.38 * L, .42 * L, st.airFlow.k); const end = Math.min(reach, st.airFlow.stop > 0 ? stopX : 1e9); setBeam(beams[0], a, V(SP.x + end, a.y, a.z), .25, st.airFlow.k > 0 ? 1 : 0, '#ffb35a'); }
  if (st.pipeHot) setBeam(beams[2], V(SP.x - .33 * L, SP.y + SUB.Rp * .55, SP.z - SUB.Rp * .5), V(SP.x - .21 * L, SP.y + SUB.Rp * .55, SP.z - SUB.Rp * .5), .3, st.pipeHot, '#ff3a1a');
  if (st.depthLine) { const x = -HH * 1.25 - 20; setBeam(beams[3], V(x, st.depthLine.y0, 0), V(x, 0, 0), .5, st.depthLine.a, '#ffffff'); }
  if (st.sonar) sonar.forEach((r, i) => { const u = ((t - st.sonar.t0) - i * 1.2); if (u < 0 || u > 3) return; r.visible = true; const k = u / 3; r.position.set(F.x, lerp(st.sonar.y, F.y + 4, k), F.z); r.scale.setScalar(20 + k * 260); r.material.opacity = (1 - k) * .9; });
  st._ref = st.sub ? SP.clone() : F.clone();
  // render
  post.dof.focus = dist; post.dof.aper = dist < 20 ? .4 : .8; post.dof.maxCoc = 4;
  post.composer.render();
  // overlay
  OV.clear();
  if (st.tint) { OV.g.save(); OV.g.fillStyle = (st.tintCol || 'rgba(170,20,10,') + st.tint + ')'; OV.g.fillRect(0, 0, W, H); OV.g.restore(); }
  if (!CLEAN) {
    drawHud(st, t); drawGauge(st, t); drawLadder(st, t); tags(st, t); chapterCard(t); cards(st, t);
    OV.caption(CAP, t);
  }
  const cuts = S.map(s => s[0]).filter(x => x > .5); const ct = cuts.find(x => t >= x && t < x + .06); OV.flash(ct ? .12 : 0);
  if (st.flash) OV.flash(st.flash);
  if (st.fade) OV.flash(st.fade, '#000000');
  if (t < .5) OV.flash(1 - t / .5, '#000000');
}
// —— overlay helpers ——
const HOT = { bg: 'rgba(200,80,10,.9)' }, RED = { bg: 'rgba(170,25,20,.9)' }, ICE = { bg: 'rgba(40,110,170,.9)' };
function tags(st, t) {
  for (const [text, p, off, a, kind] of st.tags || []) { if (!(a > 0)) continue; const s = toScreen(p.clone().add(st._ref)); if (s[2] > 1) continue; const hw = text.length * 9 + 30;
    OV.tag(text, clamp(s[0] + off[0], hw + 20, W - hw - 20), clamp(s[1] + off[1], 60, H * .72), s[0], s[1], a, kind === 'hot' ? HOT : kind === 'red' ? RED : kind === 'ice' ? ICE : {}); }
}
const fmt = n => Math.round(n).toLocaleString('en-US');
function box(g, x, y, w, label, val, warn) { g.fillStyle = warn ? 'rgba(170,25,20,.85)' : 'rgba(10,22,34,.72)'; g.beginPath(); g.roundRect(x, y, w, 70, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 18px Figtree'; g.fillText(label, x + 18, y + 10); g.fillStyle = '#fff'; g.font = '800 32px Figtree'; g.fillText(val, x + 18, y + 31); }
function drawHud(st, t) {
  const h = st.hud; if (!h) return; const g = OV.g; g.save(); g.textBaseline = 'top'; let y = 46; const x = 52;
  if (h.label) { g.fillStyle = '#ff9a3c'; g.font = '800 22px Figtree'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText(h.label.toUpperCase(), x + 4, y); g.shadowBlur = 0; y += 36; }
  if (h.depth != null) { box(g, x, y, 300, 'DEPTH', fmt(h.depth) + ' m', false); y += 82; box(g, x, y, 300, 'PRESSURE', fmt(1 + h.depth / 10) + ' atm', h.depth > 1000); y += 82; }
  if (h.lost) { g.fillStyle = 'rgba(255,80,60,' + (.6 + .4 * Math.sin(t * 10)) + ')'; g.font = '800 24px Figtree'; g.fillText('● NO SIGNAL', x + 4, y); }
  g.restore();
}
function drawGauge(st, t) {
  const G = st.gauge; if (!G || !(G.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = G.a;
  const x = W - 150, y0 = 150, y1 = H - 200, Y = f => lerp(y0, y1, f);
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(120,200,255,.8)'); gr.addColorStop(1, 'rgba(10,20,40,.9)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x - 10, y0, 20, y1 - y0, 10); g.fill();
  g.font = '700 18px Figtree'; g.fillStyle = 'rgba(255,255,255,.8)'; g.textAlign = 'center'; g.fillText('SURFACE', x, y0 - 16); g.fillText('DEEPER ↓', x, y1 + 30);
  if (G.margin > 0) { const ys = Y(G.marks[0][1]), ye = Y(G.marks[1]?.[1] ?? .8); g.globalAlpha = G.a * G.margin; g.fillStyle = 'rgba(255,154,60,.35)'; g.fillRect(x - 60, ys, 120, ye - ys); g.fillStyle = '#ff9a3c'; g.font = '800 22px Figtree'; g.textAlign = 'right'; g.fillText('SAFETY MARGIN', x - 70, (ys + ye) / 2 + 8); g.globalAlpha = G.a; }
  g.textAlign = 'right'; for (const [lab, f, col, a] of G.marks) { if (!(a > 0)) continue; g.globalAlpha = G.a * a; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 60, Y(f)); g.lineTo(x + 60, Y(f)); g.stroke(); g.fillStyle = col; g.font = '800 24px Figtree'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText(lab, x - 72, Y(f) + 8); g.shadowBlur = 0; }
  g.globalAlpha = G.a; const cy = Y(G.cur); g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(x + 16, cy); g.lineTo(x + 40, cy - 12); g.lineTo(x + 40, cy + 12); g.fill(); g.textAlign = 'left'; g.font = '800 22px Figtree'; g.fillText(G.curLabel || 'SUB', x + 46, cy + 8);
  g.restore();
}
function drawLadder(st, t) {
  const Ld = st.ladder; if (!Ld || !(Ld.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = Ld.a; const x = W - 420, y0 = 120, y1 = H - 230, Y = d => lerp(y0, y1, d / 100);
  g.fillStyle = 'rgba(10,22,34,.6)'; g.beginPath(); g.roundRect(x - 30, y0 - 50, 360, y1 - y0 + 90, 18); g.fill();
  g.font = '700 22px Figtree'; for (let d = 0; d <= 100; d += 10) { const on = Ld.d >= d - .01; g.fillStyle = on ? '#fff' : 'rgba(255,255,255,.35)'; g.fillRect(x, Y(d) - 1, 40, 3); g.textAlign = 'left'; g.fillText(d + ' m', x + 54, Y(d) + 8); g.fillStyle = on ? '#ff9a3c' : 'rgba(255,154,60,.35)'; g.fillText((1 + d / 10) + ' atm', x + 190, Y(d) + 8); }
  g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(x + 20, Y(Ld.d), 10, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '800 26px Figtree'; g.textAlign = 'center'; g.fillText('every 10 m  =  +1 atm', x + 150, y0 - 18); g.restore();
}
function cards(st, t) {
  const g = OV.g;
  if (st.pill && st.pill[2] > 0) { const [text, kind, a] = st.pill; g.save(); g.globalAlpha = a; g.font = '800 34px Figtree'; const w = g.measureText(text).width + 70; g.fillStyle = kind === 'red' ? 'rgba(180,25,20,.92)' : kind === 'ok' ? 'rgba(20,120,80,.9)' : 'rgba(200,110,20,.9)'; g.beginPath(); g.roundRect(W / 2 - w / 2, 120, w, 64, 32); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(text, W / 2, 164); g.restore(); }
  if (st.big && st.big.a > 0) { const b = st.big; g.save(); g.globalAlpha = b.a; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 20; const y = H * (b.y ?? .4); const s = .94 + .06 * eo(b.a); g.translate(W / 2, y); g.scale(s, s); g.font = '900 120px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText(b.text, 0, 0); if (b.sub) { g.font = '700 34px Figtree'; g.fillStyle = '#fff'; g.fillText(b.sub, 0, 62); } g.restore(); }
  if (st.counter && st.counter[2] > 0) { const [lab, val, a] = st.counter; g.save(); g.globalAlpha = a; g.textBaseline = 'top'; g.font = '800 30px Figtree'; const w = Math.max(300, g.measureText(lab).width + 50); box(g, 52, 46, w, lab.toUpperCase(), String(val), false); g.restore(); }
  if (st.counter2 && st.counter2[2] > 0) { const [lab, val, a] = st.counter2; g.save(); g.globalAlpha = a; g.textBaseline = 'top'; box(g, 52, 128, 300, lab, String(val), false); g.restore(); }
  if (st.timer && st.timer.a > 0) { g.save(); g.globalAlpha = st.timer.a; g.font = '900 72px Figtree'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; g.fillText(st.timer.text, W / 2, H * .3); g.restore(); }
  if (st.checks) { g.save(); g.textBaseline = 'top'; g.font = '800 34px Figtree'; st.checks.forEach(([text, t0], i) => { const a = clamp((t - t0) / .3); if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(10,22,34,.75)'; g.beginPath(); g.roundRect(60, 200 + i * 74, 460, 60, 14); g.fill(); g.fillStyle = i === 3 ? '#ff9a3c' : '#7dffa0'; g.fillText(text, 84, 210 + i * 74); }); g.restore(); }
  if (st.note && st.note.a > 0) { g.save(); g.globalAlpha = st.note.a; const w = 820, h = 300, x = W / 2 - w / 2, y = H * .16; g.translate(W / 2, y + h / 2); g.rotate(-.02); g.translate(-W / 2, -(y + h / 2)); g.fillStyle = '#efe6cf'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.fillRect(x, y, w, h); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(80,110,160,.25)'; g.lineWidth = 2; for (let yy = y + 60; yy < y + h; yy += 44) { g.beginPath(); g.moveTo(x + 30, yy); g.lineTo(x + w - 30, yy); g.stroke(); }
    g.fillStyle = '#23324f'; g.font = 'italic 700 40px Figtree'; g.fillText('“There are 23 people here.', x + 50, y + 90); g.globalAlpha = st.note.a * st.note.l2; g.fillText('None of us can get to the surface.”', x + 50, y + 160);
    g.globalAlpha = st.note.a; g.font = '700 22px Figtree'; g.fillStyle = 'rgba(35,50,79,.7)'; g.fillText('— from the note of Lt. Capt. Dmitry Kolesnikov (translated excerpt)', x + 50, y + 240); g.restore(); }
  if (st.depthLine && st.depthLine.a > 0) { const p = toScreen(V(-HH * 1.25 - 20, st.depthLine.y0 / 2, 0)); if (p[2] < 1) { g.save(); g.globalAlpha = st.depthLine.a; g.font = '900 56px Figtree'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12; g.textAlign = 'right'; g.fillText(st.depthLine.label, p[0] - 24, p[1] + 18); g.restore(); } }
}
const CHN = ['The Last Message', 'How a Submarine Dives', 'Test Depth vs Crush Depth', 'The Thresher', 'The Squalus', 'The Kursk', 'The Nanggala', 'Why the Deep Is Survivable'];
function chapterCard(t) { for (let k = 1; k < 8; k++) { const a = env(t, c(k) - .1, c(k) + 3.2, .3, .6); if (a <= 0) continue; const g = OV.g; g.save(); g.globalAlpha = a; g.textAlign = 'right'; g.font = '800 22px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText('CHAPTER ' + (k + 1), W - 56, 66); g.font = '800 40px Figtree'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12; g.fillText(CHN[k], W - 56, 112); g.restore(); } }

const P0 = +(QS.get('p0') || 0), P1d = QS.has('p1') ? +QS.get('p1') : DUR;
window.DUR = P1d - P0; window.EV = P0 === 0 && P1d === DUR ? EV : []; window.render = t => render(t + P0); window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t + P0); return OV.texts.slice(); };
window.DBG = { camera, scene, S };
window.READY = true;
