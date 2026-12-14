// What Really Happens When a Ship Sinks — Bedah 3D long-form (1920×1080, 30 fps). Parts: ?p0=&p1= (film seconds)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, env, mulberry } from '/core/lib.js';
import { makeTextures, makeSky, mat } from './world.js';
import { makeMannequin, POSE, applyPose as AP0, blendPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, CH, at } from './story.js';
import { makeLiner, poseLiner, makeFerry, poseFerry, makeSection, poseSection, makeIceberg, makeCarrier, makeBoat, makeCargo, makeRaft, makeBeacon, makeSat, makeRuler } from './ship.js';
import { makeShip } from './sub.js';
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
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 60000);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .5, aoThickness: .6, aoScale: 1.2, aoAmt: .35 });
post.bloom.strength = .6; post.bloom.threshold = .92; post.bloom.radius = .55; post.vig.uniforms.amt.value = .38;
makeTextures();
const sky = makeSky(scene, renderer); sky.dome.scale.setScalar(150);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— textures ——
function ctex(w, h, draw, rep = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
const dotT = ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
dotT.wrapS = dotT.wrapT = THREE.ClampToEdgeWrapping;
const sandT = ctex(512, 512, (g, w, h) => { const R = mulberry(3); g.fillStyle = '#6f6a58'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 90 + R() * 50; g.fillStyle = `rgba(${v},${v * .95 | 0},${v * .8 | 0},.35)`; g.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); } }, 200);
const rippleT = ctex(512, 512, (g, w, h) => { const R = mulberry(8); g.fillStyle = '#2f7aa0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,250,255,.14)'; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 10 + R() * 40; g.beginPath(); g.ellipse(x, y, r, r * .6, R() * 3, 0, 6.28); g.stroke(); } }, 40);
const seaT = ctex(512, 512, (g, w, h) => { const R = mulberry(9); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(150,190,215,${R() * .5})`; g.fillRect(R() * w, R() * h, 20 + R() * 60, 2 + R() * 2); } }, 400);

// —— world ——
const seaM = mat('#ffffff', { map: seaT, color: '#2a6a8e', roughness: .25, metalness: .15 });
const surfTop = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), seaM); surfTop.rotation.x = -Math.PI / 2; surfTop.receiveShadow = true; scene.add(surfTop);
const surfBot = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshBasicMaterial({ map: rippleT, side: THREE.BackSide, transparent: true, opacity: .95, fog: true, toneMapped: false })); surfBot.rotation.x = -Math.PI / 2; surfBot.position.y = -.05; scene.add(surfBot);
const FLOOR = new THREE.Group(); scene.add(FLOOR);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mat('#ffffff', { map: sandT, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; FLOOR.add(f);
  const R = mulberry(12), N = 200, rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat('#4d4a40', { roughness: 1 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) { const a = R() * 6.28, r = 40 + R() * 900, s = .6 + R() ** 3 * 6; m4.compose(V(Math.cos(a) * r, s * .3, Math.sin(a) * r), q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V(s, s * .6, s * 1.2)); rk.setMatrixAt(i, m4); }
  rk.castShadow = rk.receiveShadow = true; FLOOR.add(rk); }
// debris field (coal, dishes, plates) — instanced, placed relative to FLOOR
const DEB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#3a3631', { roughness: .8, metalness: .3 }), 700); DEB.castShadow = true; FLOOR.add(DEB);
{ const R = mulberry(21), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 700; i++) { const x = -150 + R() * 900 + (R() - .5) * 80, z = (R() - .5) * (120 + R() * 260); const s = .4 + R() ** 2 * 3; m4.compose(V(x, s * .2, z), q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V(s, s * (R() < .3 ? .15 : .6), s * (.5 + R()))); DEB.setMatrixAt(i, m4); DEB.setColorAt(i, new THREE.Color(R() < .25 ? '#e8e4da' : R() < .5 ? '#6b4a32' : '#2b2a28')); } }
const ISLAND = new THREE.Group(); scene.add(ISLAND);
{ const h = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 16), mat('#5d6a52', { roughness: 1 })); h.scale.y = .12; ISLAND.add(h); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(60, 40 + i * 9, 60), mat('#c9c3b5')); b.position.set(-900 + i * 90, 300, 1500); ISLAND.add(b); } }
// stars (night)
const starG = new THREE.BufferGeometry(); { const R = mulberry(77), P = []; for (let i = 0; i < 2500; i++) { const a = R() * 6.28, e = .05 + R() * 1.4; P.push(Math.cos(a) * Math.cos(e) * 20000, Math.sin(e) * 20000, Math.sin(a) * Math.cos(e) * 20000); } starG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })); scene.add(stars);
// rays + marine snow
const rayM = new THREE.MeshBasicMaterial({ color: '#cff3ff', transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
const rays = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(4 + i % 3 * 2, 12 + (i % 4) * 4, 260, 16, 1, true), rayM); m.geometry.translate(0, -130, 0); scene.add(m); m.userData = { ox: Math.sin(i * 2.3) * 140, oz: Math.cos(i * 1.7) * 120 - 40, tilt: .25 + (i % 3) * .04 }; return m; });
const NS = 2500, snG = new THREE.BufferGeometry(), snP = new Float32Array(NS * 3), snB = new Float32Array(NS * 3); { const R = mulberry(4); for (let i = 0; i < NS * 3; i++) snB[i] = R() * 100; }
snG.setAttribute('position', new THREE.BufferAttribute(snP, 3)); const snow = new THREE.Points(snG, new THREE.PointsMaterial({ map: dotT, size: .5, transparent: true, depthWrite: false, color: '#cfe8f0', opacity: .5, fog: false })); snow.frustumCulled = false; scene.add(snow);
// particles
const NP = 4000, pG = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3); pG.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const parts = new THREE.Points(pG, new THREE.PointsMaterial({ map: dotT, size: 1, transparent: true, depthWrite: false, color: '#dff6ff', fog: false })); parts.frustumCulled = false; scene.add(parts);
const pG2 = new THREE.BufferGeometry(), pPos2 = new Float32Array(NP * 3); pG2.setAttribute('position', new THREE.BufferAttribute(pPos2, 3));
const parts2 = new THREE.Points(pG2, new THREE.PointsMaterial({ map: dotT, size: 1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffb35a', toneMapped: false, fog: false })); parts2.frustumCulled = false; scene.add(parts2);
const chunkG = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), mat('#2a2b2e', { roughness: .6, metalness: .4 }), 90); chunkG.castShadow = true; scene.add(chunkG); chunkG.frustumCulled = false;
function arrow(col) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true, depthTest: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 12), m); sh.position.y = .5; const hd = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 16), m); sh.renderOrder = hd.renderOrder = 9; g.add(sh, hd); g.userData = { sh, hd, m }; scene.add(g); return g; }
function setArrow(a, from, dir, len, op = 1, w = 1, col) { a.visible = op > .01; if (!a.visible) return; a.position.copy(from); a.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); a.userData.sh.scale.set(w, Math.max(.01, len - .6 * w), w); a.userData.hd.position.y = len - .35 * w; a.userData.hd.scale.setScalar(w); a.userData.m.opacity = op; if (col) a.userData.m.color.set(col); }
const ARW = Array.from({ length: 16 }, () => arrow('#ff8a2a'));
const beamM = new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false, transparent: true, fog: false }); const beams = [0, 1, 2, 3].map(() => { const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), beamM.clone()); scene.add(b); return b; });
function setBeam(b, A, B, r, op = 1, col = '#ff8a2a') { b.visible = op > .01; if (!b.visible) return; const d = B.clone().sub(A); b.position.copy(A).addScaledVector(d, .5); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.scale.set(r, d.length(), r); b.material.opacity = op; b.material.color.set(col); }
const ringM = new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false });
const rings = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 6, 96), ringM.clone()); scene.add(r); return r; });
const heat = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); scene.add(heat);
const flares = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); scene.add(s); return s; });

// —— actors ——
const LN = makeLiner(); scene.add(LN.g);
const WRK = makeLiner(); scene.add(WRK.g);
const FY = makeFerry(); scene.add(FY.g);
const SEC = makeSection(); scene.add(SEC.g); scene.add(SEC.Bw);
const BERG = makeIceberg(); scene.add(BERG);
const CARR = makeCarrier(); scene.add(CARR);
const FISH = makeBoat(); scene.add(FISH);
const CARGO = makeCargo(); scene.add(CARGO.g);
const RAFT = makeRaft(); scene.add(RAFT.g);
const BEA = makeBeacon(); scene.add(BEA);
const SAT = makeSat(); scene.add(SAT);
const SHIPS = [makeShip(150, '#2b2f36'), makeShip(130, '#3d434b'), makeShip(180, '#4a4f57'), makeShip(120, '#3a4a5a')]; SHIPS.forEach(s => scene.add(s));
const LBOATS = Array.from({ length: 8 }, () => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 6, 4, 10), mat('#f4f2ea')); b.rotation.z = Math.PI / 2; b.castShadow = true; scene.add(b); return b; });
const swimmer = makeMannequin({ shirt: '#ff7a1a', pants: '#2e2f36' }); applyPose(swimmer, POSE.lookUp); scene.add(swimmer);
const baker = makeMannequin({ shirt: '#f2f2ee', pants: '#2e2f36' }); applyPose(baker, POSE.stand); scene.add(baker);
// lab (Archimedes tank + ruler)
const LAB = V(0, 30000, 0), lab = new THREE.Group(); lab.position.copy(LAB); scene.add(lab);
const tank = {};
{ const fl = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, .4, 48), mat('#d9dde2', { roughness: .8 })); fl.position.y = -.2; fl.receiveShadow = true; lab.add(fl);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 5), new THREE.MeshPhysicalMaterial({ color: '#dff3ff', roughness: .05, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 3; lab.add(glass);
  const water = new THREE.Mesh(new THREE.BoxGeometry(11.8, 4, 4.8), new THREE.MeshStandardMaterial({ color: '#3a9ae0', transparent: true, opacity: .45, roughness: .1, depthWrite: false })); water.position.y = 2; lab.add(water); tank.water = water;
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.6, 6), mat('#9aa3ad', { metalness: .85, roughness: .3 })); bolt.rotation.z = Math.PI / 2; bolt.castShadow = true; lab.add(bolt); tank.bolt = bolt;
  const hullS = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#9aa3ad', { metalness: .85, roughness: .3, side: THREE.DoubleSide })); hullS.scale.set(1.6, .8, 1); hullS.castShadow = true; lab.add(hullS); tank.hull = hullS;
  const disp = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); disp.scale.set(1.62, .82, 1.02); lab.add(disp); tank.disp = disp;
  const ruler = makeRuler(); ruler.position.set(-6, 3, 12); lab.add(ruler); tank.ruler = ruler; const clampB = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), mat('#2e2f36')); clampB.position.set(-7.5, 3, 12); lab.add(clampB); const legs = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), mat('#2e2f36')); legs.position.set(-7.5, 1.5, 12); lab.add(legs); tank.clampB = [clampB, legs]; }

// —— timeline ——
const c = k => CH[k][0], A = (p, k = 0) => at(p, k), AE = (p, k = 0) => at(p, k, true);
const EV = [];
const CAM = (p0, p1, l0, l1, f0 = 40, f1) => u => { const e = eio(u); return [p0.map((x, i) => lerp(x, p1[i], e)), l0.map((x, i) => lerp(x, l1[i], e)), lerp(f0, f1 ?? f0, e)]; };
const orbit = (r, h, a0, a1, l = [0, 0, 0], f = 40) => u => { const a = lerp(a0, a1, eio(u)); return [[l[0] + Math.sin(a) * r, l[1] + h, l[2] + Math.cos(a) * r], l, f]; };
const S = []; const sh = (t0, fn) => S.push([t0, fn]);
const L = LN.L, HL = LN.H;
const N16 = (n, f = 1) => Array.from({ length: 16 }, (_, i) => i < n ? f : 0);
const lin = (o = {}) => ({ p: o.p || [0, 0, 0], r: o.r || [0, 0, 0], s: o.s || {} });
// sinking pose for the bow-first sinking: k 0..1 → pitch, depth, flooded compartments
const sinkP = k => ({ p: [0, -lerp(0, 9, k), 0], r: [-lerp(0, .09, k), 0, 0] });
const night = { env: 'night' };
const NEXT = ['', 'Why a 52,000-ton ship floats at all', 'The walls that should have saved her', 'Why some ships flip in 90 seconds', 'Lifeboats you can’t launch', 'The ship that saw the rockets… and slept', 'The moment the Titanic tore in half', 'Does a sinking ship pull you down?', 'The real killer isn’t the ship', 'Why ships rarely sink today'];

// ===== 1. ONE SQUARE METRE =====
const tHole = A('then a hole smaller');
sh(0, (u, t) => ({ ...night, liner: lin({ s: { lights: 1 } }), cam: orbit(420, 40, -.9, -.55, [0, 10, 0], 38)(u), tags: [['52,000 tons of steel', V(0, 60, 0), [0, -120], env(t, A('fifty two thousand'), tHole, .3, .3), 'hot']] }));
// flash-forward montage (curiosity): gash → bow under → stern up & break → ferry capsizing
sh(tHole, (u, t, d) => { const q = Math.min(3, Math.floor(u * 4)), uu = u * 4 - q;
  if (q === 0) return { ...night, liner: lin({ s: { lights: 1, gash: 1 } }), xray: 1, focus: [.3 * L, -3, 0], cam: CAM([30, 2, 60], [14, 0, 50], [0, 0, 0], [0, -1, 0], 36, 34)(uu), camLight: .6 };
  if (q === 1) return { ...night, liner: lin({ ...sinkP(.7), s: { lights: 1, flood: N16(6) } }), cam: CAM([260, 20, 260], [230, 14, 240], [0, 0, 0], [20, -4, 0], 40, 38)(uu) };
  if (q === 2) { const b = eio(uu); return { ...night, liner: lin({ p: [0, -20, 0], r: [-.4, 0, 0], s: { lights: .3, brk: b } }), cam: CAM([-60, 30, 380], [-60, 20, 360], [0, 20, 0], [0, 10, 0], 40, 40)(uu), flash: env(uu, .45, .6, .02, .2) * .5, shake: env(uu, .4, 1, .05, .5) * 2 }; }
  return { env: 'grey', ferry: { p: [0, 0, 0], r: [0, .3, -lerp(.3, 1.5, eio(uu))], s: {} }, focus: [0, 0, 0], cam: CAM([-60, 20, 200], [-50, 14, 190], [0, 5, 0], [0, 0, 0], 40, 40)(uu) }; });
sh(A('in under three hours'), (u, t) => ({ ...night, liner: lin({ ...sinkP(.5 + .3 * u), s: { lights: 1, flood: N16(6) } }), cam: CAM([380, 30, 220], [360, 18, 260], [0, 0, 0], [0, -4, 0], 40, 40)(u), timer: { text: '< 3 hours', a: env(t, A('in under three hours'), A("that's what happened"), .15, .2) } }));
sh(A("that's what happened"), (u, t) => ({ ...night, liner: lin({ s: { lights: 1 } }), ice: [700, -300], cam: CAM([900, 60, -200], [780, 30, -120], [300, 10, -150], [250, 10, -150], 40, 40)(u), focus: [0, 0, 0], big: { text: 'TITANIC', sub: 'April 14–15, 1912 · North Atlantic', a: env(t, A('the titanic') - .1, A('investigators'), .2, .3), y: .3 } }));
sh(A('investigators later'), (u, t) => ({ ...night, liner: lin({ s: { lights: 1, gash: seg(t, A('investigators later'), A('spread along')) } }), xray: 1, focus: [.32 * L, -3.5, 0], cam: CAM([34, 4, 70], [20, 1, 48], [0, 0, 0], [0, -1, 0], 38, 36)(u), camLight: .6,
  tags: [['≈ 1 m² in total', V(0, -.5, 14), [-200, -150], env(t, A('only about one square'), DUR, .2, .1), 'red'], ['thin gashes in the plates', V(-30, -1, 14), [180, 120], env(t, A('spread along thin'), DUR, .3, .1), 'hot']] }));
sh(A('so how does something'), (u, t) => ({ ...night, liner: lin({ s: { lights: 1, gash: 1 } }), xray: 1, focus: [.32 * L, -3.5, 0], cam: CAM([20, 1, 48], [100, 120, 900], [0, -1, 0], [-.32 * L, 0, 0], 36, 40)(ei(u)), camLight: .4, big: { text: 'HOW?', sub: 'small hole · giant ship', a: env(t, A('beat something that big') - .3, DUR, .2, .1), y: .35 } }));
sh(A('to understand it'), (u, t) => ({ env: 'sea', liner: lin({ s: { lights: .2 } }), cam: orbit(520, 70, .5, 1.0, [0, 10, 0], 40)(u), dark: .25,
  checks: [['1  Why a ship floats', A('why a ship floats')], ['2  How water gets inside', A('how water gets inside')], ['3  When floating stops', A('and the exact moment')]], checkCol: '#ffffff' }));

// ===== 2. WHY STEEL FLOATS =====
const tBolt = A('drop a steel bolt'), tHull = A('shape that same steel');
sh(c(1), (u, t) => ({ env: 'lab', labOn: 1, focus: LAB.toArray(), bolt: lerp(7, .35, eio(seg(t, tBolt + .5, tBolt + 1.9))), hullY: -20, cam: CAM([3, 5, 15], [1.5, 3.5, 12], [0, 2.5, 0], [0, 2, 0], 40, 40)(u), splash: seg(t, tBolt + 1.0, tBolt + 1.8),
  tags: [['steel bolt', V(0, 1, 0).add(V(0, lerp(7, .35, eio(seg(t, tBolt + .5, tBolt + 1.9))), 0)), [-150, -120], env(t, tBolt, tHull, .3, .3)], ['SINKS', V(0, .5, 0), [150, -60], env(t, A('and it sinks'), tHull, .2, .3), 'red']] }));
sh(tHull, (u, t) => ({ env: 'lab', labOn: 1, focus: LAB.toArray(), bolt: .35, hullY: lerp(8, 3.55, eio(seg(t, tHull + .3, tHull + 1.8))), cam: CAM([-4, 6, 14], [-2, 4.5, 11], [0, 3, 0], [0, 3, 0], 40, 40)(u), tags: [['same steel, shaped into a hull', V(0, 4.5, 0), [0, -140], env(t, tHull + .2, A('the rule behind'), .3, .3)], ['FLOATS', V(1.5, 4, 0), [180, -40], env(t, A('and it floats'), A('the rule behind'), .2, .3), 'ice']] }));
sh(A('the rule behind'), (u, t) => ({ env: 'studio', liner: lin({ s: {} }), cam: orbit(600, 120, -.3, .1, [0, 0, 0], 40)(u), dark: .45, big: { text: 'ARCHIMEDES', sub: 'a principle more than 2,000 years old', a: env(t, A('archimedes') - .3, DUR, .2, .1), y: .4 } }));
sh(A('anything in water is pushed'), (u, t) => ({ env: 'lab', labOn: 1, focus: LAB.toArray(), bolt: .35, hullY: 3.55, disp: env(t, A('the water it pushes aside') - .4, DUR, .3, .1), labUp: seg(t, A('is pushed upward'), A('is pushed upward') + .6), cam: CAM([0, 3, 13], [0, 2.6, 10], [0, 3, 0], [0, 2.8, 0], 40, 40)(u),
  tags: [['push up = weight of water pushed aside', V(0, 2.4, 0), [0, 170], env(t, A('a force equal'), DUR, .3, .1), 'ice']] }));
sh(A('a ship is mostly empty'), (u, t) => ({ env: 'sea', liner: lin({ s: { cut: eio(seg(t, A('a ship is mostly empty'), A('a ship is mostly empty') + 1.5)), cabin: 1 } }), xray: 1, cam: CAM([0, 30, 330], [-20, 10, 250], [0, 0, 0], [0, -2, 0], 40, 40)(u),
  tags: [['steel outside', V(.3 * L, -4, -14), [-160, 150], env(t, A('steel on the outside'), DUR, .2, .1), 'hot'], ['air inside', V(0, -2, -4), [0, -190], env(t, A('air on the inside'), DUR, .2, .1), 'ice']] }));
sh(A('the ship sinks deeper'), (u, t) => { const k = eio(seg(t, A('the ship sinks deeper'), A('then it stops'))); return { env: 'sea', liner: lin({ p: [0, lerp(8, 0, k), 0], s: { cut: .75 } }), xray: 1, cam: CAM([0, 6, 380], [0, 2, 360], [0, 0, 0], [0, -2, 0], 40, 40)(u), forces: { w: 1, b: k, at: [0, 0, 0] },
  tags: [['ship weight', V(0, 30, 0), [-220, -100], env(t, A('the ship sinks deeper'), DUR, .3, .1), 'hot'], ['displaced water', V(0, -12, 0), [220, 120], env(t, A('the water it displaces'), DUR, .3, .1), 'ice']], pill: ["✓ FLOATING", 'ok', env(t, A("that's floating"), DUR, .2, .1)] }; });
sh(A('it works the same way'), (u, t) => ({ env: 'sea', fish: [-150, 0, 120], carrier: [120, 0, -60], focus: [0, 0, 0], cam: CAM([-260, 40, 380], [-180, 30, 330], [-40, 10, 40], [0, 10, 20], 40, 40)(u),
  tags: [['fishing boat', V(-150, 6, 120), [-120, -120], env(t, A('small fishing boat'), DUR, .3, .1)], ['carrier · 100,000 t', V(120, 30, -60), [80, -140], env(t, A('an aircraft carrier'), DUR, .3, .1), 'hot']] }));
sh(A('the part of the hull'), (u, t) => ({ env: 'sea', liner: lin({ s: { reserve: [env(t, A('the part of the hull') + .4, DUR, .4, .1), LN.TOP] } }), cam: CAM([60, 6, 230], [20, 4, 200], [0, 2, 0], [0, 2, 0], 40, 40)(u), tags: [['RESERVE BUOYANCY', V(0, 5, LN.B / 2), [0, -170], env(t, A('engineers call it reserve'), DUR, .3, .1), 'ok']] }));
sh(A("that's why cargo ships"), (u, t) => ({ env: 'sea', cargo: { p: [0, 0, 0] }, mark: env(t, A('called a load line'), DUR, .3, .1), focus: [0, 0, 13], cam: CAM([40, 8, 90], [8, 1, 34], [0, 0, 0], [0, 0, 0], 40, 34)(u), tags: [['LOAD LINE', V(0, 4, 0), [-170, -120], env(t, A('called a load line'), DUR, .3, .1), 'hot']] }));
sh(A('load the ship until'), (u, t) => { const k = eio(seg(t, A('load the ship until'), A('goes under') + .6)); return { env: 'sea', cargo: { p: [0, -lerp(0, 5, k), 0] }, mark: 1, focus: [0, 0, 13], cam: CAM([10, 2, 40], [16, 3, 48], [0, -1, 0], [0, -1, 0], 34, 34)(u), pill: ['reserve spent before leaving port', 'red', env(t, A('you are spending'), DUR, .2, .1)] }; });
sh(A('every ton of water'), (u, t) => { const k = eio(seg(t, A('every ton of water'), AE('at that reserve'))); return { env: 'sea', liner: lin({ p: [0, -k * 3, 0], r: [-k * .03, 0, 0], s: { cut: .7, flood: N16(2), reserve: [1, lerp(LN.TOP, 3, k)] } }), xray: 1, cam: CAM([120, 10, 260], [80, 6, 230], [0, 0, 0], [10, -2, 0], 40, 40)(u) }; });

// ===== 3. WALLS INSIDE THE SHIP =====
const GX = .32 * L;
sh(c(2), (u, t) => ({ env: 'sea', liner: lin({ s: { cut: .75, gash: 1, flood: [seg(t, c(2), c(2) + 8) * .7] } }), xray: 1, focus: [GX, -4, 0], cam: CAM([20, 3, 55], [12, 1, 44], [0, 0, 0], [0, -1, 0], 40, 38)(u), inflow: 1,
  press: { a: env(t, A('the pressure of the sea') - .5, DUR, .3, .1), deep: seg(t, A('and the deeper the hole'), A('the harder it pushes')) } }));
sh(A('even a small opening'), (u, t) => ({ env: 'sea', liner: lin({ s: { cut: .75, gash: 1, flood: [lerp(.3, .95, u)] } }), xray: 1, focus: [GX, -4, 0], cam: CAM([-10, 8, 70], [0, 4, 80], [-8, -2, 0], [-6, -3, 0], 40, 40)(u), inflow: 1, pumps: env(t, A('pumps can slow'), DUR, .3, .1),
  counter: ['WATER IN', '100s of tons', env(t, A('hundreds of tons'), A('pumps can slow'), .2, .3)], tags: [['pumps', V(-20, -2, -4), [-150, -150], env(t, A('pumps can slow'), DUR, .3, .1), 'ice']], pill: ['the pumps rarely win', 'red', env(t, A('but they rarely win'), DUR, .2, .1)] }));
sh(A('and as the ship gets heavier'), (u, t) => { const k = eio(u); return { env: 'sea', liner: lin({ p: [0, -k * 4, 0], r: [-k * .03, 0, 0], s: { cut: .75, gash: 1, flood: N16(3, 1) } }), xray: 1, cam: CAM([200, 10, 300], [160, 6, 280], [40, -2, 0], [60, -6, 0], 40, 40)(u), inflow: 1, press: { a: 1, deep: k, big: 1 },
  tags: [['sits lower', V(0, 12, 0), [0, -150], env(t, A('it sits lower'), A('the hole goes deeper'), .2, .3)], ['deeper hole → faster water', V(GX, -6, 14), [160, 120], env(t, A('the hole goes deeper'), DUR, .2, .1), 'red']] }; });
sh(A('so engineers divide'), (u, t) => ({ env: 'studio', liner: lin({ s: { cut: 1, bulkGlow: env(t, A('called bulkheads') - .3, DUR, .3, .1) } }), cam: CAM([0, 140, 330], [-40, 90, 300], [0, -4, 0], [0, -4, 0], 40, 40)(u),
  tags: [['BULKHEADS', V(.2 * L, 2, -6), [0, -160], env(t, A('called bulkheads'), DUR, .3, .1), 'hot'], ['like an ice cube tray', V(-.1 * L, -3, -6), [150, 140], env(t, A('like an ice cube tray'), DUR, .3, .1)]] }));
sh(A('if one section floods'), (u, t) => ({ env: 'studio', liner: lin({ s: { cut: 1, flood: [0, 0, 0, 0, 0, 0, 0, .7 * eio(seg(t, A('if one section floods'), A('the others stay'))), 0] } }), cam: CAM([-20, 30, 140], [-30, 20, 120], [-.03 * L, -4, 0], [-.03 * L, -4, 0], 40, 40)(u), tags: [['one floods…', V(-.03 * L, -4, -6), [-160, -140], env(t, A('if one section floods'), DUR, .3, .1), 'ice'], ['…the others stay dry', V(.08 * L, -4, -6), [180, -140], env(t, A('the others stay dry'), DUR, .3, .1), 'ok']] }));
sh(A('the titanic had sixteen'), (u, t) => ({ env: 'studio', liner: lin({ s: { cut: 1, bulkGlow: .4 } }), cam: CAM([0, 60, 420], [0, 40, 380], [0, -4, 0], [0, -4, 0], 40, 40)(u), compNums: env(t, A('the titanic had sixteen'), A('she could stay'), .3, .3), counter: ['COMPARTMENTS', 16, env(t, A('sixteen'), A('she could stay'), .2, .3)] }));
sh(A('she could stay afloat'), (u, t) => { const k = eio(seg(t, A('she could stay afloat'), A('the iceberg opened'))); return { env: 'studio', liner: lin({ p: [0, -2 * k, 0], r: [-.012 * k, 0, 0], s: { cut: 1, flood: N16(4, 1) } }), seaLine: 1, cam: CAM([60, 30, 400], [40, 20, 380], [30, -4, 0], [30, -4, 0], 40, 40)(u), compNums: 1, pill: ['4 flooded → still floats ✓', 'ok', env(t, A('her first four') - .2, A('the iceberg opened'), .2, .3)] }; });
sh(A('the iceberg opened'), (u, t) => { const k = eio(seg(t, A('the iceberg opened'), AE('at least five') + 1)); return { env: 'studio', liner: lin({ p: [0, -2 - 2 * k, 0], r: [-.012 - .02 * k, 0, 0], s: { cut: 1, flood: N16(5, 1) } }), seaLine: 1, cam: CAM([40, 20, 380], [60, 14, 360], [30, -4, 0], [40, -6, 0], 40, 40)(u), compNums: 1, pill: ['5 flooded ✗', 'red', env(t, A('at least five'), DUR, .2, .1)], shake: env(t, A('at least five'), A('at least five') + .8, .05, .5) * .6 }; });
const BX5 = LN.BHX[4];
sh(A("and her bulkheads didn't"), (u, t) => ({ env: 'studio', liner: lin({ p: [0, -4, 0], r: [-.032, 0, 0], s: { cut: 1, flood: N16(5, 1), bulkGlow: .8 } }), seaLine: 1, focus: [BX5, 0, 0], cam: CAM([30, 14, 60], [18, 10, 44], [0, 3, 0], [0, 4, 0], 40, 40)(u), tags: [["wall stops here", V(0, LN.BH_TOP, -6), [-170, -130], env(t, A("didn't reach"), DUR, .3, .1), 'red'], ['open above', V(0, LN.TOP - 2, -6), [170, -150], env(t, A('all the way to the top'), DUR, .3, .1), 'hot']] }));
const tSp = A('as the bow sank lower');
sh(tSp, (u, t) => { const k = seg(t, tSp, A('from that moment')); const fl = N16(5, 1); for (let i = 5; i < 9; i++) fl[i] = clamp(k * 4.2 - (i - 5)) >= 1 ? 1 : clamp(k * 4.2 - (i - 5)) * .9; return { env: 'studio', liner: lin({ p: [0, -4 - 5 * k, 0], r: [-.032 - .06 * k, 0, 0], s: { cut: 1, flood: fl } }), seaLine: 1, spill: { k, at: Math.min(8, 5 + Math.floor(k * 4.2)) }, cam: CAM([80, 30, 330], [40, 20, 300], [40, -4, 0], [20, -6, 0], 40, 40)(u), counter: ['FLOODED', `${Math.min(9, 5 + Math.floor(k * 4.2))} / 16`, env(t, tSp, DUR, .2, .1)] }; });
sh(A('from that moment'), (u, t) => ({ ...night, liner: lin({ ...sinkP(.75 + .1 * u), s: { lights: 1 } }), cam: CAM([-300, 12, 300], [-330, 8, 330], [0, 0, 0], [0, -2, 0], 40, 40)(u), big: { text: 'NO WAY BACK', sub: 'only a question of time', a: env(t, A('it was only a question') - .2, DUR, .2, .1), y: .3 } }));

// ===== 4. THE TIPPING POINT =====
sh(c(3), (u, t) => { const q = u < .5; return q ? { ...night, liner: lin({ ...sinkP(.9), s: { lights: 1 } }), cam: CAM([330, 10, 260], [320, 8, 270], [0, 0, 0], [0, 0, 0], 40, 40)(u * 2), tags: [['slowly, bow first', V(80, 20, 0), [0, -150], env(t, c(3) + .2, DUR, .3, .1)]] }
  : { env: 'grey', ferry: { p: [0, -lerp(0, 3, u), 0], r: [0, .3, -lerp(0, 1.55, eio((u - .5) * 2))] }, focus: [0, 0, 0], cam: CAM([-30, 20, 210], [-40, 14, 200], [0, 5, 0], [0, 0, 0], 40, 40)((u - .5) * 2), pill: ['in seconds', 'red', env(t, A('some roll over'), DUR, .2, .1)] }; });
const tStab = A('that depends on stability');
const SECG = { p: [0, 0, 0] };
sh(tStab, (u, t) => ({ env: 'studio', section: { roll: 0, marks: seg(t, A('center of gravity') - .3, A('center of gravity')), bShow: seg(t, A('center of buoyancy') - .3, A('center of buoyancy')) }, focus: [0, 0, 0], cam: CAM([0, 8, 46], [0, 6, 40], [0, 4, 0], [0, 4, 0], 40, 40)(u), big: { text: 'STABILITY', a: env(t, tStab, A('every ship has'), .2, .3), y: .2 },
  tags: [['center of gravity', V(0, 3.2, 1.6), [-220, -80], env(t, A('center of gravity'), DUR, .3, .1), 'hot'], ['center of buoyancy', V(0, -2.5, 1.6), [220, 60], env(t, A('center of buoyancy'), DUR, .3, .1), 'ice']], forcesSec: { g: seg(t, A('where its weight'), A('where its weight') + .5), b: seg(t, A('where the water pushes'), A('where the water pushes') + .5) } }));
const tLean = A('when a ship leans');
sh(tLean, (u, t) => { const k = seg(t, tLean, A('like a weighted toy')); const roll = k < .5 ? .32 * eio(k * 2) : .32 * Math.cos((k - .5) * 2 * 3.0) * Math.exp(-(k - .5) * 3); return { env: 'studio', section: { roll, marks: 1, bShow: 1 }, focus: [0, 0, 0], cam: CAM([0, 7, 44], [0, 6, 42], [0, 4, 0], [0, 4, 0], 40, 40)(u), forcesSec: { g: 1, b: 1 },
  tags: [['push moves to the low side', V(-5, -2.5, 1.6), [-200, 120], env(t, A('moves to the low side'), A('like a weighted toy'), .3, .3), 'ice']], pill: ['rolls back upright ✓', 'ok', env(t, A('and rolls it back'), DUR, .2, .1)] }; });
sh(A('like a weighted toy'), (u, t) => ({ env: 'studio', section: { roll: .25 * Math.sin(t * 2.6) * Math.exp(-u * 1.5), marks: 1, bShow: 1 }, focus: [0, 0, 0], cam: CAM([20, 10, 40], [24, 8, 36], [0, 4, 0], [0, 4, 0], 40, 40)(u), forcesSec: { g: 1, b: 1 } }));
const tLoose = A('but loose water');
sh(tLoose, (u, t) => { const k = seg(t, A('when the ship leans'), A('this is called the free')); const roll = lerp(.05, .7, eio(k)); return { env: 'studio', section: { roll, marks: 1, bShow: 1, water: .35, gShift: -3.5 * eio(k) }, focus: [0, 0, 0], cam: CAM([0, 7, 46], [-4, 5, 42], [0, 4, 0], [-2, 3, 0], 40, 40)(u), forcesSec: { g: 1, b: 1 },
  tags: [['loose water', V(0, 4, 1.6), [180, -140], env(t, tLoose, A('when the ship leans'), .3, .3), 'ice'], ['water rushes to the low side', V(-6, 3, 1.6), [-220, -140], env(t, A('the water rushes'), DUR, .3, .1), 'red']], pill: ['pushes it further over ✗', 'red', env(t, A('pushes the ship further'), DUR, .2, .1)] }; });
sh(A('this is called the free'), (u, t) => ({ env: 'studio', section: { roll: lerp(.7, .95, u), marks: 1, bShow: 1, water: .35, gShift: -3.5 }, focus: [0, 0, 0], cam: CAM([-4, 5, 42], [-6, 4, 48], [-2, 3, 0], [-2, 3, 0], 40, 40)(u), dark: .3, big: { text: 'FREE SURFACE EFFECT', a: env(t, A('the free surface'), DUR, .2, .1), y: .3 } }));
sh(A('car ferries are'), (u, t) => ({ env: 'sea', ferry: { p: [0, 0, 0], r: [0, 0, 0], s: { cut: eio(seg(t, A('car ferries are'), A('car ferries are') + 1.6)) } }, focus: [0, 0, 0], cam: CAM([0, 20, 170], [-10, 10, 130], [0, 3, 0], [0, 4, 0], 40, 40)(u), tags: [['one huge open deck', V(0, 5, 0), [0, -170], env(t, A('one huge open deck'), DUR, .3, .1), 'red'], ['no walls across it', V(-40, 5, 0), [-160, 120], env(t, A('one huge open deck') + .6, DUR, .3, .1), 'hot']] }));
const tDoors = A('with her bow doors open');
sh(A('in nineteen eighty seven'), (u, t) => ({ env: 'sea', ferry: { p: [lerp(-40, 0, u), 0, 0], r: [0, -.2, 0], s: { door: seg(t, A('in nineteen eighty seven'), tDoors + .5) } }, island: [-2500, -3500], focus: [0, 0, 0], cam: CAM([180, 14, 120], [150, 8, 90], [40, 4, 0], [60, 4, 0], 40, 38)(u), hud: { label: 'March 6, 1987 · off Zeebrugge, Belgium' },
  tags: [['HERALD OF FREE ENTERPRISE', V(0, 30, 0), [-80, -120], env(t, A('the herald'), tDoors, .3, .3), 'hot'], ['bow doors OPEN', V(FY.H, 5, 0), [140, -120], env(t, tDoors, DUR, .2, .1), 'red']] }));
const tPour = A('water poured onto'), tRoll = A('and she rolled over');
sh(tPour, (u, t) => ({ env: 'sea', ferry: { p: [0, 0, 0], r: [0, -.2, -.05 * u], s: { door: 1, cut: .8, water: lerp(.02, .3, eio(u)) } }, focus: [20, 0, 0], cam: CAM([90, 10, 110], [60, 8, 90], [30, 3, 0], [20, 3, 0], 40, 40)(u), inflowF: 1, tags: [['water floods the car deck', V(30, 3, 0), [0, -170], env(t, tPour + .3, DUR, .3, .1), 'ice']] }));
sh(tRoll, (u, t) => { const k = eio(seg(t, tRoll, A('one hundred ninety three') - .2)); return { env: 'sea', ferry: { p: [0, -2 * k, 0], r: [0, -.2, -.05 - 1.5 * k], s: { door: 1, cut: .5, water: .3 } }, focus: [0, 0, 0], cam: CAM([0, 30, 220], [-30, 18, 230], [0, 4, 0], [0, 0, 0], 40, 40)(u), timer: { text: Math.round(lerp(0, 90, seg(t, tRoll + .4, A('one hundred ninety three') - .3))) + ' s', a: env(t, tRoll + .3, A('one hundred ninety three'), .2, .3) }, shake: k * (1 - k) * 1.2,
  counter: ['LIVES LOST', 193, env(t, A('one hundred ninety three'), DUR, .2, .1)], dark: .25 * seg(t, A('one hundred ninety three'), DUR) }; });

// ===== 5. WHY LIFEBOATS FAIL =====
sh(c(4), (u, t) => ({ env: 'sea', liner: lin({ s: {} }), focus: [.2 * L, 22, LN.B / 2], cam: CAM([20, 4, 40], [6, 2, 30], [0, -2, 0], [-4, -3, 0], 40, 40)(u), tags: [['having them…', V(0, -2, 0), [-170, -140], env(t, A('having lifeboats'), DUR, .3, .1)], ['…using them', V(-10, -2, 0), [170, -140], env(t, A('being able to use them'), DUR, .3, .1), 'hot']] }));
sh(A('lifeboats hang on'), (u, t) => ({ env: 'sea', liner: lin({ s: {} }), focus: [-.2 * L, 20, 0], cam: CAM([-60, 14, 70], [-50, 10, 60], [0, 0, 0], [0, 0, 0], 40, 40)(u), tags: [['davits', V(0, 2, LN.B / 2 * .8), [-160, -140], env(t, A('hang on the sides'), DUR, .3, .1)]] }));
const tLeanF = A('leans too far');
sh(tLeanF, (u, t) => { const k = eio(seg(t, tLeanF - .3, tLeanF + 1.5)); return { env: 'sea', liner: lin({ r: [0, 0, .42 * k], s: {} }), focus: [-HL + 10, 10, 0], cam: CAM([-HL - 80, 30, 0], [-HL - 70, 24, 6], [HL, 10, 0], [HL, 8, 0], 38, 38)(u), angle: { v: .42 * k, a: 1 },
  tags: [['swings out, away from the deck', V(-.2 * L + HL - 10, 12, 18), [-60, 150], env(t, A('the boats on the low side'), DUR, .3, .1), 'red'], ['stuck against the hull', V(-.2 * L + HL - 10, 30, -18), [60, -160], env(t, A('on the high side'), DUR, .3, .1), 'red']] }; });
sh(A('today rules require'), (u, t) => { const ang = lerp(0, .35, eio(seg(t, A('today rules require'), A('beyond that') + 1.5))); return { env: 'sea', liner: lin({ r: [0, 0, ang], s: {} }), focus: [-HL + 10, 10, 0], cam: CAM([-HL - 90, 24, -10], [-HL - 100, 20, -6], [HL, 10, 0], [HL, 8, 0], 38, 38)(u), angle: { v: ang, a: 1, mark: 20 * Math.PI / 180 }, pill: ['launch must work up to 20°', 'ok', env(t, A('twenty degrees') - .3, A('beyond that'), .2, .3)] }; });
const tEst = A('in nineteen ninety four'), tVisor = A('her bow door broke');
sh(tEst, (u, t) => ({ env: 'storm', ferry: { p: [0, 0, 0], r: [Math.sin(t * .9) * .03, .4, Math.sin(t * 1.1) * .05], s: {} }, focus: [0, 0, 0], cam: CAM([200, 30, 160], [170, 20, 140], [0, 5, 0], [0, 5, 0], 40, 40)(u), hud: { label: 'September 28, 1994 · Baltic Sea' }, rain: 1, tags: [['ESTONIA', V(0, 30, 0), [-80, -120], env(t, A('the car ferry estonia'), DUR, .3, .1), 'hot']] }));
sh(tVisor, (u, t) => { const k = seg(t, A('water flooded the car'), A('and she leaned over') + 2); return { env: 'storm', ferry: { p: [0, 0, 0], r: [0, .4, -lerp(.05, .6, eio(seg(t, A('and she leaned over'), A('eight hundred') - .3)))], s: { door: eio(seg(t, tVisor, tVisor + 1)), cut: .75 * seg(t, A('water flooded'), A('water flooded') + 1), water: lerp(0, .45, k) } }, focus: [20, 0, 0], cam: CAM([100, 14, 120], [70, 10, 130], [30, 3, 0], [10, 2, 0], 40, 40)(u), rain: 1, inflowF: seg(t, tVisor + .5, tVisor + 1),
  tags: [['bow door breaks open', V(FY.H, 6, 0), [150, -130], env(t, tVisor, A('water flooded'), .2, .3), 'red'], ['most lifeboats never launched', V(0, 24, 0), [0, -170], env(t, A('most lifeboats'), DUR, .3, .1), 'red']], angle: { v: lerp(.05, .6, eio(seg(t, A('and she leaned over'), A('eight hundred') - .3))), a: seg(t, A('and she leaned over'), A('and she leaned over') + .4), mark: 20 * Math.PI / 180 } }; });
sh(A('eight hundred and fifty two'), (u, t) => ({ env: 'storm', ferry: { p: [0, -lerp(2, 10, u), 0], r: [0, .4, -lerp(.9, 1.4, u)], s: {} }, focus: [0, 0, 0], cam: CAM([-140, 20, 240], [-150, 14, 250], [0, 0, 0], [0, -4, 0], 40, 40)(u), rain: 1, dark: .25, counter: ['LIVES LOST', 852, env(t, A('eight hundred'), DUR, .2, .1)], counter2: ['SURVIVED', 137, env(t, A('only one hundred and thirty'), DUR, .2, .1)] }));
sh(A('power matters too'), (u, t) => ({ ...night, liner: lin({ ...sinkP(.6), s: { cut: 1, lights: 1, crew: 50, boil: 1, flood: N16(6, 1), cabin: 1 } }), xray: 1, focus: [-.05 * L, -6, 0], cam: CAM([0, 10, 130], [-20, 4, 110], [0, 0, 0], [0, -2, 0], 40, 40)(u), camLight: .5,
  tags: [['engineers keep generators running', V(0, -4, -6), [0, -180], env(t, A('the engineers stayed'), DUR, .3, .1), 'hot'], ['lights + radio on', V(.2 * L, 14, 0), [160, -140], env(t, A('so the lights'), DUR, .3, .1), 'ok']] }));
sh(A('none of those engineers'), (u, t) => ({ ...night, liner: lin({ ...sinkP(.8), s: { lights: lerp(1, .6, u) } }), cam: CAM([-200, 6, 260], [-220, 4, 280], [0, 0, 0], [0, -2, 0], 40, 40)(u), dark: .3, big: { text: 'NONE SURVIVED', sub: 'the ship’s engineers stayed at their posts', a: env(t, A('none of those'), DUR, .2, .1), y: .3 } }));

// ===== 6. THE CALL FOR HELP =====
sh(c(5), (u, t) => ({ ...night, liner: lin({ ...sinkP(.6), s: { lights: 1, wire: 1 } }), cam: CAM([500, 80, 400], [460, 60, 380], [0, 20, 0], [0, 20, 0], 40, 40)(u), radio: { at: [0, 54, 0], t0: c(5) }, big: { text: 'DOES ANYONE KNOW?', a: env(t, A('does anyone know') - .2, DUR, .2, .1), y: .3 } }));
sh(A('in nineteen twelve'), (u, t) => ({ ...night, liner: lin({ ...sinkP(.6), s: { lights: 1, wire: 1 } }), focus: [0, 50, 0], cam: CAM([60, 10, 120], [40, 6, 100], [0, 0, 0], [0, -4, 0], 40, 40)(u), radio: { at: [0, 54, 0], t0: c(5) },
  big: { text: t < A('and the newer one') ? 'C Q D' : 'S O S', sub: t < A('and the newer one') ? 'the old distress call' : 'the new one', a: env(t, A('the old signal') + .5, DUR, .2, .1), y: .32 }, morse: env(t, A('the old signal'), DUR, .2, .1) }));
sh(A('the ship that answered'), (u, t) => { const k = eio(seg(t, A('she raced through'), A('by then') - .2)); return { ...night, map: 1, liner: lin({ ...sinkP(.8), s: { lights: 1 } }), ships: [[lerp(5200, 800, k), lerp(3600, 600, k), 150, -2.5]], focus: [2600, 0, 1800], cam: CAM([2600, 9000, 1900], [2600, 8000, 2000], [0, 0, 0], [0, 0, 0], 40, 40)(u), distLine: { a: [0, 0, 0], b: [lerp(5200, 800, k), 0, lerp(3600, 600, k)], label: '≈ 100 km', a1: env(t, A('about one hundred'), DUR, .3, .1) }, radio: { at: [0, 0, 0], t0: c(5), big: 1 },
  tags: [['CARPATHIA', V(lerp(5200, 800, k) - 2600, 30, lerp(3600, 600, k) - 1800), [0, -110], env(t, A('the carpathia'), DUR, .3, .1), 'ok'], ['TITANIC', V(-2600, 30, -1800), [0, -110], env(t, A('the ship that answered'), DUR, .3, .1), 'red']], timer: { text: '3+ hours', a: env(t, A('more than three hours') - .2, DUR, .2, .1) } }; });
sh(A('by then the titanic'), (u, t) => ({ env: 'dawn', lboats: 1, ships: [[400, 300, 150, 2.2]], focus: [0, 0, 0], cam: CAM([-60, 60, 200], [-40, 50, 180], [40, 0, 30], [60, 0, 40], 40, 40)(u), counter: ['RESCUED', '≈ 700', env(t, A('about seven hundred'), DUR, .2, .1)], tags: [['empty sea', V(0, 2, 0), [0, -150], env(t, A('was gone'), A('the carpathia picked'), .3, .3)]] }));
const tCal = A('another ship the californian');
sh(tCal, (u, t) => ({ ...night, liner: lin({ ...sinkP(.7), s: { lights: 1 } }), ships: [[-1800, -2400, 140, .8]], shipLights: 1, focus: [-900, 0, -1200], cam: CAM([800, 60, 900], [700, 50, 800], [-900, 0, -1200], [-1000, 20, -1300], 40, 40)(u), rockets: seg(t, A('even saw rockets') - .5, DUR),
  tags: [['CALIFORNIAN · much closer', V(-900, 40, -1200), [0, -120], env(t, tCal + .4, DUR, .3, .1), 'hot'], ['rockets', V(900, 200, 1200), [150, -60], env(t, A('even saw rockets'), A('but her only'), .3, .3), 'red']] }));
sh(A('but her only radio'), (u, t) => ({ ...night, ships: [[0, 0, 140, .8]], shipLights: 1, focus: [0, 20, 0], cam: CAM([60, 20, 90], [40, 16, 70], [0, 0, 0], [0, 0, 0], 40, 40)(u), pill: ['RADIO OFF · operator asleep', 'red', env(t, A('switched off his set'), DUR, .2, .1)], dark: .2 }));
sh(A('after that night'), (u, t) => ({ env: 'dawn', ships: [[0, 0, 150, .8]], focus: [0, 20, 0], cam: orbit(260, 40, .2, .6, [0, 10, 0], 40)(u), radio: { at: [0, 30, 0], t0: A('after that night') }, big: { text: '24 h', sub: 'radio watch on passenger ships', a: env(t, A('twenty four hours'), DUR, .2, .1), y: .3 } }));
sh(A('today a sinking ship'), (u, t) => { const k = seg(t, A('a small emergency beacon'), A('floats free') + 1.4); return { env: 'sea', liner: lin({ ...sinkP(.4), s: {} }), beacon: { p: [.1 * L, lerp(10, .3, eio(k)), LN.B / 2 + lerp(0, 14, eio(k))], on: seg(t, A('switches itself on'), A('switches itself on') + .3) }, focus: [.1 * L, 0, LN.B / 2 + 14], cam: CAM([20, 6, 30], [12, 3, 22], [0, 2, 0], [0, 1, 0], 40, 40)(u), sat: seg(t, A("sends the ship's position"), DUR),
  tags: [['EMERGENCY BEACON', V(0, 2, 0), [-170, -120], env(t, A('a small emergency beacon'), DUR, .3, .1), 'hot'], ['position → satellite', V(0, 3, 0), [180, -170], env(t, A("sends the ship's position"), DUR, .3, .1), 'ice']] }; });

// ===== 7. WHEN THE HULL BREAKS =====
sh(c(6), (u, t) => ({ env: 'sea', liner: lin({ s: { cut: .7 } }), xray: 1, cam: CAM([0, 20, 420], [0, 10, 380], [0, -4, 0], [0, -4, 0], 40, 40)(u), support: { a: env(t, c(6) + .3, DUR, .3, .1), from: -1, to: 1 }, tags: [['supported along its whole length', V(0, -14, 0), [0, 150], env(t, A('along its whole length'), DUR, .3, .1), 'ice']] }));
sh(A('when the front fills'), (u, t) => { const k = eio(seg(t, A('when the front fills'), A('now tens of') + .5)); return { env: 'sea', liner: lin({ p: [0, -10 * k, 0], r: [-.2 * k, 0, 0], s: { cut: .7, flood: N16(8, 1), stress: seg(t, A('now tens of'), DUR) } }), xray: 1, cam: CAM([0, 20, 440], [-40, 30, 440], [0, 0, 0], [-40, 10, 0], 40, 40)(u), support: { a: 1, from: -.1, to: 1 },
  tags: [['nothing beneath', V(-.35 * L, 4, 0), [-80, 150], env(t, A('with nothing beneath'), DUR, .3, .1), 'red'], ['tens of thousands of tons', V(-.3 * L, 40, 0), [-60, -150], env(t, A('now tens of'), DUR, .3, .1), 'hot']] }; });
sh(A('the hull bends'), (u, t) => ({ env: 'lab', labOn: 1, focus: LAB.toArray(), ruler: { bend: eio(seg(t, A('the hull bends'), A('the hull bends') + 1.6)), top: env(t, A('the steel at the top'), DUR, .3, .1), bot: env(t, A('the steel at the bottom'), DUR, .3, .1) }, cam: CAM([6, 6, 34], [4, 4, 28], [4, 2, 12], [4, 1.5, 12], 40, 40)(u),
  tags: [['top: STRETCHED', V(6, 3.6, 12), [0, -170], env(t, A('the steel at the top'), DUR, .3, .1), 'red'], ['bottom: CRUSHED', V(6, 1.4, 12), [0, 160], env(t, A('the steel at the bottom'), DUR, .3, .1), 'ice']] }));
sh(A('for decades'), (u, t) => ({ ...night, liner: lin({ p: [0, -20, 0], r: [-.38, 0, 0], s: { lights: .4 } }), cam: CAM([-100, 20, 400], [-80, 10, 380], [0, 20, 0], [0, 15, 0], 40, 40)(u), big: { text: 'ONE PIECE?', a: env(t, A('in one piece') - .3, DUR, .2, .1), y: .3 } }));
const WY = -3800;
sh(A('in nineteen eighty five'), (u, t) => ({ wreck: { p: [0, WY + 9, 0] }, floor: WY, clear: 1, focus: [-320, WY, -60], cam: CAM([0, 560, 460], [0, 500, 420], [0, 0, 0], [0, 0, 0], 50, 50)(u), camLight: 1.4, hud: { depth: 3800, label: 'Wreck found · 1985' },
  tags: [['BOW', V(300, 40, 0), [0, -120], env(t, A('two main pieces'), DUR, .3, .1), 'hot'], ['STERN', V(-330, 40, 0), [0, -120], env(t, A('two main pieces') + .3, DUR, .3, .1), 'hot']], distLine: { a: [0, WY + 20, 0], b: [-600, WY + 20, 0], label: '≈ 600 m apart', a1: env(t, A('six hundred'), DUR, .3, .1) } }));
const tTear = A('the stern had lifted');
sh(tTear, (u, t) => { const b = eio(seg(t, A('simply tore in half') - .2, A('simply tore in half') + 1)); return { ...night, liner: lin({ p: [0, -22, 0], r: [-lerp(.36, .42, u), 0, 0], s: { lights: .3, brk: b } }), cam: CAM([-40, 30, 330], [-30, 20, 310], [-.1 * L, 20, 0], [-.1 * L, 10, 0], 40, 40)(u), flash: env(t, A('tore in half'), A('tore in half') + .4, .02, .25) * .5, shake: env(t, A('tore in half'), A('tore in half') + 1.5, .05, .9), sparks: env(t, A('tore in half'), A('tore in half') + 1.6, .05, .6) }; });
sh(A('modern ships are checked'), (u, t) => ({ env: 'studio', liner: lin({ r: [Math.sin(t * 1.4) * .01, 0, 0], s: { stress: .6 + .4 * Math.sin(t * 2) } }), cam: orbit(460, 60, -.4, .2, [0, 0, 0], 40)(u),
  checks: [['✓ in waves', A('in waves')], ['✓ in storms', A('in storms')], ['✓ partly flooded', A('even when part')]] }));

// ===== 8. THE WAY DOWN =====
const tMyth = c(7);
sh(tMyth, (u, t) => ({ ...night, liner: lin({ p: [0, -40 - 15 * u, 0], r: [-1.45, 0, 0], s: { lights: 0, hideBow: 1 } }), swim: [40, 0, 50], focus: [0, 0, 0], cam: CAM([-40, 10, 220], [-30, 6, 200], [0, 40, 0], [0, 30, 0], 40, 40)(u), big: { text: 'MYTH?', sub: '“a sinking ship pulls you down”', a: env(t, tMyth + .3, DUR, .2, .1), y: .28 } }));
sh(A('the reality is less'), (u, t) => ({ ...night, liner: lin({ p: [0, -55 - 30 * u, 0], r: [-1.45, 0, 0], s: { hideBow: 1 } }), swim: [40, 0, 50], focus: [0, 0, 0], cam: CAM([60, 4, 140], [50, 3, 130], [10, 10, 20], [10, 6, 20], 40, 40)(u), swirl: 1, pill: ['suction: much weaker than in the movies', 'ok', env(t, A('much weaker'), DUR, .2, .1)] }));
const tBaker = A("the titanic's chief baker");
sh(tBaker, (u, t) => { const k = seg(t, A('stepped into the water') - .5, A('and barely got') + .5); return { ...night, liner: lin({ p: [0, lerp(-60, -140, seg(t, tBaker, DUR)), 0], r: [-1.45, 0, 0], s: { hideBow: 1 } }), bakerP: { k }, focus: [0, 0, 0], cam: CAM([50, 20, 120], [40, 8, 100], [-10, 50, 0], [-10, 4, 0], 40, 40)(u), pill: ['Charles Joughin · chief baker', 'warn', env(t, tBaker + .3, A('said he rode') + 1.5, .2, .3)],
  tags: [['“barely got my head wet”', V(0, 4, 8), [0, -170], env(t, A('and barely got'), DUR, .3, .1), 'ice']] }; });
sh(A('the bigger danger'), (u, t) => ({ ...night, focus: [0, 0, 0], cam: CAM([0, 30, 160], [10, 20, 140], [0, 10, 0], [0, 6, 0], 40, 40)(u), burst: seg(t, A('air trapped inside'), DUR), debrisUp: seg(t, A('loose debris'), DUR), tags: [['air bursts', V(-10, 20, 0), [-170, -140], env(t, A('air trapped inside'), DUR, .3, .1), 'ice'], ['debris shoots up', V(20, 10, 0), [170, -100], env(t, A('loose debris'), DUR, .3, .1), 'hot']] }));
const tDown = A('below the ship keeps');
sh(tDown, (u, t) => { const y = -lerp(300, 1400, u); return { liner: lin({ p: [0, y, 0], r: [-.6, 0, 0], s: { brk: 1, sep: [40, 30, .3] } }), cam: CAM([-200, y - 40, 300], [-160, y - 160, 260], [0, y, 0], [0, y - 120, 0], 40, 40)(u), focus: [0, 0, 0], camLight: .6, hud: { depth: -y } }; });
const tPock = A('as it goes deeper');
sh(tPock, (u, t) => { const y = -lerp(1500, 2400, u); const k1 = A('collapse with enough force'); return { liner: lin({ p: [0, y, 0], r: [-.3, .4, 0], s: { brk: 1, sep: [60, 40, .5] } }), focus: [-.3 * L, y, 0], cam: CAM([60, -10, 160], [40, -20, 130], [0, 0, 0], [0, -10, 0], 40, 40)(u), camLight: .6, hud: { depth: -y }, press: { a: env(t, A('squeezed by the rising'), k1, .3, .3), deep: 1, big: 1 },
  pops: t > k1 ? { at: [-.3 * L + 20, y + 5, 0], t0: k1 } : null, shake: env(t, k1, k1 + 1.2, .05, .8) * .8, tags: [['trapped air collapses', V(20, 10, 0), [160, -150], env(t, k1, DUR, .2, .1), 'red']] }; });
sh(A('behind it a trail'), (u, t) => ({ wreck: { p: [0, WY + 9, 0] }, floor: WY, clear: 1, focus: [0, WY, 0], cam: CAM([200, 60, 260], [-100, 50, 260], [0, 0, 0], [-200, 0, 0], 40, 40)(u), camLight: .5, hud: { depth: 3800 }, tags: [['coal · dishes · shoes', V(-150, 2, 60), [0, -160], env(t, A('a trail of coal'), DUR, .3, .1), 'hot']], big: { text: 'DEBRIS FIELD', a: env(t, A("today it's called"), DUR, .2, .1), y: .22 } }));
const tImp = A('on impact');
sh(A('the titanic fell for several'), (u, t) => { const k = seg(t, A('the titanic fell for several'), tImp + .3); const y = lerp(WY + 250, WY + 9, eio(k)); return { wreck: { p: [0, WY + 9, 0], sternY: y, squash: seg(t, tImp, tImp + .4) }, floor: WY, clear: 1, focus: [-600, WY, 0], cam: CAM([160, 330, 360], [120, 260, 300], [0, (y - WY) * .5, 0], [0, 10, 0], 40, 40)(u), camLight: .7, puffW: seg(t, tImp, tImp + 3), shake: env(t, tImp, tImp + 1, .05, .8) * 1.5, timer: { text: 'several minutes', a: env(t, A('for several minutes'), A('before hitting') + 1, .2, .3) } }; });

// ===== 9. THE REAL KILLER =====
sh(c(8), (u, t) => ({ ...night, swim: [0, 0, 0], focus: [0, 0, 0], cam: CAM([6, 3, 12], [4, 2, 8], [0, .5, 0], [0, .5, 0], 40, 40)(u), big: { text: 'THE WATER', a: env(t, A('the water is') - .1, DUR, .2, .1), y: .3 } }));
sh(A('the sea on the night'), (u, t) => ({ ...night, swim: [0, 0, 0], ice: [180, -260], focus: [0, 0, 0], cam: CAM([-20, 6, 30], [-14, 4, 24], [0, 1, 0], [0, 1, 0], 40, 40)(u), big: { text: '−2 °C', sub: 'salt water can stay liquid below zero', a: env(t, A('minus two'), DUR, .2, .1), y: .3 }, tintCol: 'rgba(30,90,170,', tint: .12 }));
const t1 = A('one minute of cold'), t10 = A('about ten minutes'), t60 = A('and up to about one hour');
sh(A('experts describe'), (u, t) => ({ ...night, swim: [0, 0, 0], focus: [0, 0, 0], cam: CAM([3, 1.2, 6], [2, 1, 4.6], [0, .6, 0], [0, .5, 0], 40, 40)(u), dark: .35, rule: { a: env(t, A('the one ten one'), DUR, .3, .1), on: [seg(t, t1, t1 + .3), seg(t, t10, t10 + .3), seg(t, t60, t60 + .3)] }, swimShiver: seg(t, t1, t10) }));
sh(A("that's why getting out"), (u, t) => ({ ...night, lboats: 1, focus: [0, 0, 0], cam: CAM([40, 8, 60], [30, 6, 50], [0, 1, 0], [0, 1, 0], 40, 40)(u) }));
sh(A('on the titanic the lifeboats'), (u, t) => ({ ...night, liner: lin({ ...sinkP(.6), s: { lights: 1 } }), focus: [0, 20, 0], cam: CAM([-60, 60, 260], [-20, 40, 220], [0, 0, 0], [0, 0, 0], 40, 40)(u), boatGlow: env(t, A('there were only twenty'), DUR, .3, .1), counter: ['LIFEBOATS', 20, env(t, A('only twenty'), DUR, .2, .1)], counter2: ['ON BOARD', '2,200+', env(t, A('two thousand two hundred'), DUR, .2, .1)] }));
sh(A('more than one thousand five hundred'), (u, t) => ({ ...night, focus: [0, 0, 0], lboats: 1, cam: CAM([0, 300, 400], [0, 600, 700], [0, 0, 0], [0, 0, 0], 40, 40)(u), dark: .35, big: { text: '1,500+', sub: 'people died', a: env(t, A('more than one thousand five hundred') + .3, DUR, .2, .1), y: .35 } }));

// ===== 10. WHY SHIPS RARELY SINK NOW =====
sh(c(9), (u, t) => ({ env: 'dawn', liner: lin({ s: { lights: .3 } }), cam: orbit(560, 50, 2.6, 3.1, [0, 10, 0], 40)(u) }));
sh(A('in nineteen fourteen'), (u, t) => ({ env: 'studio', liner: lin({ s: {} }), cam: orbit(600, 120, .3, -.1, [0, 0, 0], 40)(u), dark: .35, big: { text: 'SOLAS', sub: 'Safety of Life at Sea · 1914', a: env(t, A('known as solas') - .2, A('it required') + 2, .2, .3), y: .3 },
  checks: [['✓ lifeboat space for everyone', A('lifeboat space')], ['✓ radio watch around the clock', A('and a radio watch')]] }));
sh(A('today ships must be designed'), (u, t) => ({ env: 'sea', liner: lin({ p: [0, -2, 0], r: [-.01, 0, 0], s: { cut: 1, flood: [0, 0, 0, 0, 0, 0, 1, 1, 0], bulkGlow: .5 } }), xray: 1, cam: CAM([0, 40, 360], [-20, 30, 330], [0, -4, 0], [0, -4, 0], 40, 40)(u), pill: ['several compartments flooded → still floats ✓', 'ok', env(t, A('stay afloat even'), A('many have double'), .2, .3)] }));
sh(A('many have double'), (u, t) => ({ env: 'studio', section: { roll: 0, dbl: 1 }, focus: [0, 0, 0], cam: CAM([10, 4, 40], [4, 2, 34], [0, 0, 0], [0, -2, 0], 40, 40)(u), tags: [['DOUBLE HULL', V(0, -4.2, 1.6), [0, 140], env(t, A('double hulls'), DUR, .3, .1), 'hot']] }));
sh(A('after disasters like'), (u, t) => ({ env: 'sea', ferry: { p: [0, 0, 0], r: [0, 0, 0], s: { cut: .8 } }, focus: [0, 0, 0], cam: orbit(200, 40, .5, .1, [0, 4, 0], 40)(u), checks: [['✓ stricter ferry rules', A('car ferries got')], ['✓ stop water spreading', A('to stop water')]] }));
sh(A('life rafts now launch'), (u, t) => { const k = seg(t, A('and inflate'), A('and inflate') + 1.2); return { env: 'sea', raft: { p: [0, lerp(6, .4, eio(seg(t, A('life rafts now launch'), A('and inflate')))), 0], k }, focus: [0, 0, 0], cam: CAM([10, 5, 16], [8, 3, 13], [0, 1, 0], [0, 1, 0], 40, 40)(u), tags: [['inflates by itself', V(0, 3, 0), [0, -170], env(t, A('and inflate'), DUR, .3, .1), 'hot']] }; });
sh(A('thousands of ships cross'), (u, t) => ({ env: 'sunset', ships: [[0, 0, 180, .2], [-600, 500, 150, .4], [700, -400, 200, -.3], [-1200, -800, 160, .1]], focus: [0, 0, 0], cam: CAM([300, 120, 900], [200, 80, 800], [0, 0, 0], [0, 0, 0], 40, 40)(u), counter: ['LARGE-SHIP LOSSES', 'far rarer', env(t, A('losses of large ships'), DUR, .2, .1)] }));
sh(A('ships still sink'), (u, t) => ({ env: 'sunset', ferry: { p: [0, -1, 0], r: [0, .2, -.12], s: {} }, ships: [[lerp(-700, -260, eio(u)), 200, 150, .3]], focus: [0, 0, 0], cam: CAM([260, 30, 260], [240, 26, 240], [0, 4, 0], [0, 4, 0], 40, 40)(u), radio: { at: [0, 30, 0], t0: A('ships still sink') } }));
sh(A("it's the beginning of a rescue"), (u, t) => ({ env: 'sunset', ferry: { p: [0, -1, 0], r: [0, .2, -.12], s: {} }, ships: [[-200, 180, 150, .3]], raft: { p: [60, .4, 80], k: 1 }, focus: [0, 0, 0], cam: CAM([240, 26, 240], [500, 160, 700], [0, 4, 0], [0, 10, 0], 40, 40)(u), big: { text: 'RESCUE', a: env(t, A('a rescue') - .1, DUR - 1.5, .2, .4), y: .35 }, fade: seg(t, DUR - 1.6, DUR) }));

function shotAt(t) { let i = 0; while (i < S.length - 1 && t >= S[i + 1][0]) i++; const t0 = S[i][0], t1 = i < S.length - 1 ? S[i + 1][0] : DUR; return { st: S[i][1](seg(t, t0, t1), t, t1 - t0), t0, t1, i }; }
// sound events
EV.push({ t: 0, type: 'beats', CH });
for (const [t0] of S) if (t0 > .5) EV.push({ t: t0 - .05, type: 'whoosh' });
{ const q = A('in under three hours') - tHole; EV.push({ t: tHole + .05, type: 'creak', dur: 1 }, { t: tHole + q * .5 + q * .25 * .45, type: 'boom' }, { t: tHole + q * .75, type: 'creak', dur: .9 }); }
EV.push({ t: tBolt + 1.0, type: 'splash' }, { t: tHull + 1.2, type: 'splash' }, { t: A('at least five'), type: 'boom' }, { t: c(2), type: 'bubbles', dur: 4 }, { t: tSp, type: 'bubbles', dur: 4 }, { t: tSp + 1, type: 'creak', dur: 2.5 },
  { t: tRoll + .3, type: 'creak', dur: 3 }, { t: A('one hundred ninety three') - .3, type: 'thud' }, { t: tPour, type: 'bubbles', dur: 3 }, { t: tVisor, type: 'clank' }, { t: tVisor + .5, type: 'bubbles', dur: 3 }, { t: A('and she leaned over'), type: 'creak', dur: 2.5 },
  { t: A('the old signal'), type: 'morse', dur: 5 }, { t: A('switches itself on'), type: 'ping' }, { t: A("sends the ship's position"), type: 'ping' }, { t: A('tore in half'), type: 'boom', big: 1 }, { t: A('tore in half') - .4, type: 'creak', dur: 1.5 },
  { t: A('air trapped inside'), type: 'bubbles', dur: 4 }, { t: A('collapse with enough force'), type: 'implode' }, { t: tImp, type: 'thud' }, { t: A('the hull bends'), type: 'creak', dur: 1.6 }, { t: A('and inflate'), type: 'hiss', dur: 1.5 }, { t: A('switched off his set'), type: 'powerdown' });

// —— render ——
const tmp = new THREE.Vector3();
function toScreen(p) { tmp.copy(p).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, tmp.z]; }
const ENV = {
  sea: { zen: '#4f86c6', hor: '#dfe9f2', fog: ['#cfdbe6', 1500, 14000], sun: 3.0, hemi: 1.0, exp: 1.0, az: 35, el: 45, seaCol: '#2a6a8e' },
  night: { zen: '#050a18', hor: '#1a2742', fog: ['#0f182b', 1500, 12000], sun: .55, hemi: .5, exp: 1.35, az: 210, el: 35, seaCol: '#0d2233', stars: 1 },
  dawn: { zen: '#2c4670', hor: '#b98a6c', fog: ['#8a7470', 2500, 16000], sun: 1.4, hemi: .7, exp: .85, az: 90, el: 10, seaCol: '#3a5a72' },
  storm: { zen: '#2d353d', hor: '#6b757d', fog: ['#5c656c', 300, 3500], sun: .7, hemi: .9, exp: 1.15, az: 60, el: 30, seaCol: '#26343d' },
  grey: { zen: '#6c7680', hor: '#c2c8cc', fog: ['#aab1b6', 600, 6000], sun: 1.3, hemi: 1.1, exp: 1.05, az: 60, el: 30, seaCol: '#3d4f5a' },
  sunset: { zen: '#3c5f9a', hor: '#f2b27a', fog: ['#e8b48a', 1500, 14000], sun: 2.6, hemi: .8, exp: 1.0, az: 0, el: 8, seaCol: '#35597a' },
  studio: { zen: '#0f1a2b', hor: '#22364f', fog: null, sun: 2.2, hemi: .9, exp: 1.0, az: 30, el: 50 },
  lab: { zen: '#9fb4c8', hor: '#eef2f5', fog: null, sun: 2.4, hemi: 1.0, exp: 1.0, az: 30, el: 50 },
};
const cA = new THREE.Color(), cB = new THREE.Color();
function underEnv(d) {
  const k1 = clamp(d / 220), k2 = clamp((d - 220) / 1200);
  const mix = (a, b, c2) => cA.set(a).lerp(cB.set(b), k1).lerp(cB.set(c2), k2).getHexString();
  return { zen: '#' + mix('#4fb6e0', '#0f4a72', '#04141f'), hor: '#' + mix('#0d4d72', '#03182a', '#000306'), fogExp: ['#' + mix('#14587e', '#062a44', '#010912'), lerp(.0016, .0028, k1) + .0012 * k2], sun: lerp(2.2, .5, k1) * (1 - k2), hemi: lerp(.95, .45, k1) * (1 - .6 * k2), exp: lerp(1.05, 1.3, k1) + .15 * k2, az: 20, el: 70, under: true };
}
const fillL = new THREE.PointLight('#cfe6ff', 0, 1200, 1.0); scene.add(fillL);
const camSpot = new THREE.SpotLight('#eaf3ff', 0, 1500, .6, .6, 1.0); scene.add(camSpot, camSpot.target);
const shipL = new THREE.PointLight('#ffd890', 0, 600, 1.2); scene.add(shipL);
let lastT = 0;
function placeG(g, o) { g.visible = !!o; if (!o) return; g.position.set(...o.p); const r = o.r || [0, 0, 0]; g.rotation.set(r[2] || 0, r[1] || 0, r[0] || 0, 'YXZ'); }
function render(t) {
  const dt = Math.min(Math.max(t - lastT, 0), .1); lastT = t;
  const { st } = shotAt(t);
  // actors
  placeG(LN.g, st.liner); if (st.liner) poseLiner(LN, { ...st.liner.s, xray: st.xray }, t);
  WRK.g.visible = !!st.wreck; if (st.wreck) { WRK.g.position.set(...st.wreck.p); WRK.g.rotation.set(0, .3, 0, 'YXZ'); poseLiner(WRK, {}, t); const sq = st.wreck.squash ?? 1; WRK.segs[0].position.set(-560, (st.wreck.sternY != null ? st.wreck.sternY - st.wreck.p[1] : 0) - 3 * sq, 40); WRK.segs[0].rotation.set(0, .5, .05); WRK.segs[0].scale.set(1, 1 - .25 * sq, 1); WRK.segs[0].userData.tc.visible = true; WRK.segs[1].userData.tc.visible = true; WRK.segs[1].position.set(0, -2, 0); WRK.segs[1].rotation.set(0, 0, .03); WRK.g.updateMatrixWorld(true); }
  placeG(FY.g, st.ferry); if (st.ferry) poseFerry(FY, st.ferry.s || {});
  SEC.g.visible = !!st.section; SEC.Bw.visible = false; if (st.section) { const sc = st.section; SEC.g.position.set(0, 0, 0); SEC.g.rotation.set(0, 0, sc.roll || 0); poseSection(SEC, sc); SEC.G.visible = (sc.marks || 0) > .01; SEC.G.material.opacity = sc.marks ?? 0;
    // buoyancy centre: moves to the low side as she leans (world space)
    SEC.Bw.visible = (sc.bShow || 0) > .01; SEC.Bw.position.set(-Math.sin(sc.roll || 0) * 9, -2.5 + Math.abs(Math.sin(sc.roll || 0)) * 1.5, 1.6); }
  BERG.visible = !!st.ice; if (st.ice) BERG.position.set(st.ice[0], 0, st.ice[1]);
  CARR.visible = !!st.carrier; if (st.carrier) CARR.position.set(...st.carrier);
  FISH.visible = !!st.fish; if (st.fish) { FISH.position.set(...st.fish); FISH.scale.setScalar(2); FISH.rotation.set(Math.sin(t * 1.5) * .05, .4, 0); }
  CARGO.g.visible = !!st.cargo; if (st.cargo) { CARGO.g.position.set(...st.cargo.p); CARGO.mark.material.emissiveIntensity = (st.mark || 0) * .8; }
  RAFT.g.visible = !!st.raft; if (st.raft) { RAFT.g.position.set(...st.raft.p); const k = st.raft.k || 0; RAFT.can.visible = k < .5; RAFT.raft.scale.setScalar(Math.max(.01, eo(k))); RAFT.raft.visible = k > .01; RAFT.g.rotation.set(Math.sin(t * 1.2) * .06, t * .1, Math.sin(t) * .05); }
  BEA.visible = !!st.beacon; if (st.beacon) { BEA.position.set(...st.beacon.p); BEA.rotation.set(Math.sin(t * 2) * .2, 0, Math.cos(t * 1.7) * .2); BEA.userData.l.visible = st.beacon.on > .5 && Math.sin(t * 9) > 0; }
  SAT.visible = false;
  SHIPS.forEach((s, i) => { const o = st.ships?.[i]; s.visible = !!o; if (o) { s.position.set(o[0], Math.sin(t * .8 + i) * .3 + o[2] * .03, o[1]); s.rotation.set(Math.sin(t * .6 + i) * .02, o[3] || 0, Math.sin(t * .7) * .015); s.scale.setScalar((o[2] || 60) / (i === 0 ? 150 : i === 1 ? 130 : i === 2 ? 180 : 120)); } });
  LBOATS.forEach((b, i) => { b.visible = !!st.lboats; if (st.lboats) { const R = mulberry(i + 5); b.position.set((R() - .5) * 160 + 40, .3 + Math.sin(t + i) * .2, (R() - .5) * 120 + 30); b.rotation.set(Math.sin(t * .9 + i) * .05, R() * 3, Math.PI / 2); } });
  swimmer.visible = !!st.swim || !!st.bakerP; if (st.swim) { swimmer.position.set(st.swim[0], -1.15 + Math.sin(t * 1.3) * .06, st.swim[2]); swimmer.rotation.set(-.15 + (st.swimShiver || 0) * Math.sin(t * 40) * .02, .4, 0); }
  baker.visible = !!st.bakerP; if (st.bakerP) { const k = st.bakerP.k; const p = V(-HL + 6, 0, 2); if (st.liner) { LN.g.updateMatrixWorld(true); LN.segs[0].localToWorld(p.set(-HL + 6, LN.TOP + .2, 2)); } const y = Math.max(-1.1, p.y); baker.position.set(p.x, k > .5 ? -1.1 : y, p.z); baker.rotation.set(0, 1.2, 0); swimmer.visible = false; }
  lab.visible = !!st.labOn; if (st.labOn) { tank.bolt.position.set(-2.6, st.bolt ?? -20, 0); tank.bolt.visible = st.bolt != null; tank.hull.position.set(2.2, st.hullY ?? -20, 0); tank.hull.visible = (st.hullY ?? -20) > 0; tank.disp.position.copy(tank.hull.position); tank.disp.material.opacity = (st.disp || 0) * .5;
    const rl = st.ruler; tank.ruler.visible = !!rl; tank.clampB.forEach(m => m.visible = !!rl); tank.water.visible = !rl; lab.children.forEach(ch => { if (ch.isMesh && ch.material?.transmission !== undefined) ch.visible = !rl; });
    if (rl) tank.ruler.userData.segs.forEach((s, i) => { s.piv.rotation.z = -rl.bend * .035; s.m.material.emissive.set(rl.top > 0 || rl.bot > 0 ? '#000000' : '#000000'); }); }
  // focus
  const F = Array.isArray(st.focus) ? V(...st.focus) : st.liner ? V(...st.liner.p) : st.ferry ? V(...st.ferry.p) : V(0, 0, 0);
  // camera
  let C = st.cam; if (TCAM) C = [TCAM.slice(0, 3), TCAM.slice(3, 6), TCAM[6]];
  const sk = st.shake || 0; const shake = V(Math.sin(t * 31) * sk, Math.sin(t * 27 + 1) * sk, Math.sin(t * 23 + 2) * sk * .5);
  camera.position.set(...C[0]).add(F).add(shake); const look = V(...C[1]).add(F); camera.lookAt(look); camera.fov = C[2]; camera.updateProjectionMatrix();
  // environment
  const camD = -camera.position.y, underCam = camD > 0 && !st.labOn && st.env !== 'studio';
  const E = underCam ? underEnv(camD) : ENV[st.env] || ENV.sea; if (underCam && st.clear) E.fogExp[1] *= .3;
  sky.skyMat.uniforms.zen.value.set(E.zen); sky.skyMat.uniforms.hor.value.set(E.hor); sky.sun.intensity = E.sun; sky.hemi.intensity = E.hemi;
  sky.hemi.color.set(E.under ? '#9fdcff' : st.env === 'night' ? '#8aa4d6' : '#bcd6f2'); sky.hemi.groundColor.set(E.under ? '#0a2236' : '#8a7a64');
  scene.fog = E.fogExp ? new THREE.FogExp2(E.fogExp[0], E.fogExp[1]) : E.fog ? new THREE.Fog(E.fog[0], E.fog[1], E.fog[2]) : null;
  renderer.toneMappingExposure = E.exp * (1 - (st.dark || 0));
  const seaVis = !underCam && !st.labOn && st.env !== 'studio' && st.env !== 'lab';
  surfTop.visible = seaVis || (st.env === 'studio' && st.seaLine); seaM.color.set(E.seaCol || '#2a6a8e'); seaM.transparent = !!st.xray || !!st.seaLine; seaM.opacity = st.seaLine ? .3 : st.xray ? .32 : 1; seaM.depthWrite = !(st.xray || st.seaLine);
  surfBot.visible = underCam && camD < 600; surfBot.position.set(camera.position.x, -.05, camera.position.z);
  stars.visible = !!E.stars && !underCam; stars.position.copy(camera.position);
  ISLAND.visible = !!st.island && !underCam; if (st.island) ISLAND.position.set(st.island[0], -60, st.island[1]);
  FLOOR.visible = st.floor != null; if (st.floor != null) FLOOR.position.set(0, st.floor, 0);
  rays.forEach(r => { const o = r.userData; r.visible = underCam && camD < 260; r.position.set(Math.round(camera.position.x / 80) * 80 + o.ox, 0, camera.position.z + o.oz); r.rotation.set(0, 0, o.tilt); });
  rayM.opacity = .05 * clamp(1 - camD / 260);
  snow.visible = underCam || !!st.rain; if (snow.visible) { const cp = camera.position, rain = !!st.rain && !underCam; for (let i = 0; i < NS; i++) { const b = i * 3; snP[b] = cp.x + ((snB[b] - cp.x + t * .3) % 100 + 100) % 100 - 50; snP[b + 1] = cp.y + ((snB[b + 1] - cp.y - t * (rain ? 40 : .25)) % 60 + 60) % 60 - 30; snP[b + 2] = cp.z + ((snB[b + 2] - cp.z) % 100 + 100) % 100 - 50; } snG.attributes.position.needsUpdate = true; snow.material.size = rain ? .35 : .5; snow.material.color.set(camD > 300 ? '#8fb2c4' : '#d9f0f8'); }
  fillL.position.copy(camera.position); fillL.intensity = underCam ? lerp(0, 120, clamp((camD - 150) / 800)) + (st.camLight || 0) * 120 : (st.camLight || 0) * 60;
  camSpot.position.copy(camera.position); camSpot.target.position.copy(look); camSpot.target.updateMatrixWorld(); camSpot.intensity = (st.camLight || 0) * (underCam ? 1200 : 120);
  shipL.visible = !!st.shipLights; if (st.ships?.[0]) shipL.position.set(st.ships[0][0], 30, st.ships[0][1]); shipL.intensity = st.shipLights ? 8000 : 0;
  const dist = camera.position.distanceTo(look);
  sky.dome.position.copy(camera.position);
  sky.aim(look, Math.min(500, Math.max(30, dist * .9)), E.az, E.el); sky.sun.shadow.camera.far = Math.max(90, dist * 3);
  // particles
  let n = 0, n2 = 0; const put = (x, y, z) => { if (n < NP) { pPos[n * 3] = x; pPos[n * 3 + 1] = y; pPos[n * 3 + 2] = z; n++; } }, put2 = (x, y, z) => { if (n2 < NP) { pPos2[n2 * 3] = x; pPos2[n2 * 3 + 1] = y; pPos2[n2 * 3 + 2] = z; n2++; } };
  parts.material.size = 1; parts.material.color.set('#dff6ff'); parts.material.opacity = .85; parts2.material.size = 1; parts2.material.color.set('#ffb35a'); parts2.material.opacity = 1;
  const LW = (x, y, z) => { const p = V(x, y, z); LN.segs[x < LN.XB ? 0 : 1].localToWorld(p); return p; };
  if (st.inflow && st.liner) { parts.material.size = .5; for (let i = 0; i < 900; i++) { const R = mulberry(i + 3); const ph = (t * 1.4 + R()) % 1; const x = lerp(.44 * L, .2 * L, R()); const p = LW(x - ph * 4, -3.5 - R() * 1.5 + ph * ph * -1.5, LN.w(x) - ph * 8 * (.5 + R())); put(p.x, p.y, p.z); } }
  if (st.pumps && st.liner) for (let i = 0; i < 160; i++) { const R = mulberry(i + 9); const ph = (t * 1.2 + R()) % 1; const p = LW(.2 * L - 20, 9 + ph * 6, -4 + (R() - .5) * 2); put(p.x, p.y, p.z); }
  if (st.spill && st.liner) { parts.material.size = .6; for (let j = 5; j <= st.spill.at; j++) { const bx = LN.BHX[j - 1]; for (let i = 0; i < 260; i++) { const R = mulberry(i + j * 31); const ph = (t * 1.3 + R()) % 1; const p = LW(bx - ph * 3, LN.BH_TOP + .5 - ph * ph * 8, -R() * LN.w(bx) * .9); put(p.x, p.y, p.z); } } }
  if (st.inflowF && st.ferry) { parts.material.size = .6; for (let i = 0; i < 900; i++) { const R = mulberry(i + 13); const ph = (t * 1.4 + R()) % 1; const p = V(FY.H - ph * 30, FY.CD + .8 + R() * 3 * (1 - ph), (R() - .5) * 10); FY.body.localToWorld(p); put(p.x, p.y, p.z); } }
  if (st.splash) for (let i = 0; i < 300; i++) { const R = mulberry(i + 19); const a = R() * 6.28, r = st.splash * 2 * R(); put(LAB.x - 2.6 + Math.cos(a) * r, LAB.y + 4 + Math.sin(st.splash * 3.14) * 1.5 * R(), LAB.z + Math.sin(a) * r); }
  if (st.labUp) for (let i = 0; i < 6; i++) setArrow(ARW[10 + i], V(LAB.x + 2.2 + (i - 2.5) * .5, LAB.y + 1.2, LAB.z), V(0, 1, 0), 1.6 * st.labUp, st.labUp, .4, '#4fd1ff');
  if (st.burst) { parts.material.size = 3; parts.material.color.set('#ffffff'); for (let i = 0; i < 1500; i++) { const R = mulberry(i + 23); const ph = (t * .7 + R()) % 1; const a = R() * 6.28, r = R() * 30 * (1 + ph); put(F.x + Math.cos(a) * r, ph * 25 * st.burst * (R() < .5 ? 1 : .3), F.z + Math.sin(a) * r); } }
  if (st.debrisUp || st.sparks || st.pops || st.puffW) chunkG.visible = true; else chunkG.visible = false;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
  if (st.debrisUp) for (let i = 0; i < 90; i++) { const R = mulberry(i + 93); const ph = clamp(st.debrisUp * 1.5 - R() * .5); const s = .4 + R() * 1.6; m4.compose(V(F.x + (R() - .5) * 80, -10 + ph * 12 + Math.sin(t + i) * .3, F.z + (R() - .5) * 60), q4.setFromEuler(new THREE.Euler(t * R(), R() * 6, R() * 3)), V(s * 1.5, s * .3, s)); chunkG.setMatrixAt(i, m4); }
  if (st.sparks && st.liner) { parts2.material.size = 1.6; const P0 = LW(LN.XB, LN.TOP - 4, 0); for (let i = 0; i < 900; i++) { const R = mulberry(i + 41); const d = V(R() - .5, R() * .8, R() - .5).normalize(); const r = 40 * R() * eo(st.sparks); put2(P0.x + d.x * r, P0.y + d.y * r - (1 - st.sparks) * 10, P0.z + d.z * r); } parts2.material.opacity = st.sparks; for (let i = 0; i < 90; i++) { const R = mulberry(i + 7); const d = V(R() - .5, R() - .3, R() - .5).normalize(); const r = 60 * R() * eo(1 - st.sparks); const s = .5 + R() * 2; m4.compose(V(P0.x + d.x * r, P0.y + d.y * r, P0.z + d.z * r), q4.setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)), V(s, s * .4, s)); chunkG.setMatrixAt(i, m4); } }
  if (st.pops) { const u = t - st.pops.t0, P0 = V(...st.pops.at); parts2.material.size = 3; parts2.material.color.set('#dff6ff'); for (let i = 0; i < 900; i++) { const R = mulberry(i + 83); const d = V(R() - .5, R() - .5, R() - .5).normalize(); const r = 30 * eo(clamp(u * 1.6)) * (.3 + R()); if (u < 1.4) put2(P0.x + d.x * r, P0.y + d.y * r, P0.z + d.z * r); } parts2.material.opacity = clamp(1 - u / 1.4);
    for (let i = 0; i < 90; i++) { const R = mulberry(i + 99); const d = V(R() - .5, R() - .5, R() - .5).normalize(); const r = (6 + R() * 30) * eo(clamp(u * .8)); const s = .4 + R() * 1.6; m4.compose(V(P0.x + d.x * r, P0.y + d.y * r - u * u * 2, P0.z + d.z * r), q4.setFromEuler(new THREE.Euler(u * R() * 4, u * R() * 3, R() * 6)), V(s, s * .4, s)); chunkG.setMatrixAt(i, m4); } }
  if (st.puffW) { parts.material.color.set('#9c927a'); parts.material.size = 6; for (let i = 0; i < 1200; i++) { const R = mulberry(i + 43); const a = R() * 6.28, r = (60 + R() * 220) * eo(st.puffW); put(-600 + Math.cos(a) * r, WY + R() * 40 * Math.sin(Math.min(1, st.puffW * 1.5) * 3.14), Math.sin(a) * r * .6); } for (let i = 0; i < 90; i++) { m4.compose(V(0, -1e5, 0), q4, V(1, 1, 1)); chunkG.setMatrixAt(i, m4); } }
  if (st.rockets) { flares.forEach((f, i) => { const ph = ((t * .25 + i / 3) % 1); f.visible = st.rockets > 0; f.position.set(lerp(30, 40, ph), 60 + ph * 300, 0 + i * 5); f.scale.setScalar(30 * (1 - ph * .5)); f.material.opacity = (1 - ph) * st.rockets; }); } else flares.forEach(f => f.visible = false);
  if (st.rain) for (let i = 0; i < 0; i++);
  chunkG.instanceMatrix.needsUpdate = true;
  pG.setDrawRange(0, n); pG.attributes.position.needsUpdate = true; parts.visible = n > 0; pG2.setDrawRange(0, n2); pG2.attributes.position.needsUpdate = true; parts2.visible = n2 > 0;
  // arrows, beams, rings
  ARW.forEach((a, i) => { if (!(st.labUp && i >= 10)) a.visible = false; }); beams.forEach(b => b.visible = false); rings.forEach(r => r.visible = false); heat.visible = false;
  if (st.press && st.press.a > 0 && st.liner) { const p = st.press; for (let i = 0; i < 6; i++) { const x = lerp(.42 * L, .22 * L, i / 5); const deep = i % 2 ? 1 : 0; const len = (6 + 10 * p.deep * deep) * (p.big ? 1.6 : 1) * (.9 + .1 * Math.sin(t * 6 + i)); const tip = LW(x, -2 - deep * 6 * (1 + p.deep), LN.w(x) + .5); setArrow(ARW[i], tip.clone().add(V(0, 0, len)), V(0, 0, -1), len, p.a, 1.2 + deep * p.deep, deep ? '#ff3a1a' : '#ff8a2a'); } }
  if (st.press && st.press.a > 0 && !st.liner) { const p = st.press; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const len = 18; const tip = V(F.x + Math.cos(a) * 60, F.y + Math.sin(a) * 30, F.z + 20); setArrow(ARW[i], tip.clone().add(V(Math.cos(a) * len, Math.sin(a) * len, 0)), V(-Math.cos(a), -Math.sin(a), 0), len, p.a, 3); } }
  if (st.forces && st.liner) { const f = st.forces; setArrow(ARW[6], V(F.x, 40, F.z + 20), V(0, -1, 0), 28, f.w, 3, '#ff8a2a'); setArrow(ARW[7], V(F.x, -40, F.z + 20), V(0, 1, 0), 28 * Math.max(.05, f.b), f.b > .02 ? 1 : 0, 3, '#4fd1ff'); }
  if (st.support && st.liner) { const s = st.support; for (let i = 0; i < 9; i++) { const x = lerp(-.45, .45, i / 8); const on = x >= s.from * .45 && x <= s.to * .45 ? 1 : 0; if (!on) continue; const p = LW(x * L, LN.KEEL - 1, 0); setArrow(ARW[i], p.clone().add(V(0, -16, 16)), V(0, 1, 0), 16, s.a, 2.4, '#4fd1ff'); } }
  if (st.forcesSec && st.section) { const fs = st.forcesSec, gp = V(); SEC.G.getWorldPosition(gp); setArrow(ARW[8], gp.clone().add(V(0, -.8, 0)), V(0, -1, 0), 7, fs.g, 1.1, '#ff8a2a'); const bp = SEC.Bw.position; setArrow(ARW[9], bp.clone().add(V(0, .8, 0)), V(0, 1, 0), 7, fs.b * (SEC.Bw.visible ? 1 : 0), 1.1, '#4fd1ff'); }
  if (st.radio) rings.forEach((r, i) => { const u = ((t - st.radio.t0) * .5 - i * .25) % 1; if (u < 0) return; r.visible = true; r.rotation.set(Math.PI / 2, 0, 0); const P = V(...st.radio.at); if (st.liner) P.add(V(...st.liner.p)); r.position.copy(P); r.scale.setScalar((st.radio.big ? 600 : 30) + u * (st.radio.big ? 6000 : 400)); r.material.opacity = (1 - u) * .9; });
  if (st.distLine && st.distLine.a1 > 0) setBeam(beams[0], V(...st.distLine.a), V(...st.distLine.b), st.map ? 25 : 3, st.distLine.a1, '#ffffff');
  if (st.sat) { SAT.visible = true; const P = BEA.position.clone(); const S2 = camera.position.clone().add(V(-30, 60, -40)); SAT.position.copy(S2); setBeam(beams[1], P, S2, .15, st.sat, '#7fe3ff'); }
  if (st.boatGlow && st.liner) { heat.visible = false; }
  if (st.beacon && st.beacon.on > .5) { heat.visible = true; heat.position.copy(BEA.position).add(V(0, .7, 0)); heat.scale.setScalar(3 * (.6 + .4 * Math.sin(t * 9))); heat.material.opacity = .6; heat.material.color.set('#ffffff'); }
  st._ref = F.clone();
  // render
  post.dof.focus = dist; post.dof.aper = dist < 20 ? .4 : .8; post.dof.maxCoc = 4;
  post.composer.render();
  // overlay
  OV.clear();
  if (st.tint) { OV.g.save(); OV.g.fillStyle = (st.tintCol || 'rgba(170,20,10,') + st.tint + ')'; OV.g.fillRect(0, 0, W, H); OV.g.restore(); }
  if (!CLEAN) {
    drawHud(st, t); tags(st, t); chapterCard(t); nextCard(t); cards(st, t); drawAngle(st, t); drawRule(st, t); compNums(st, t); distLabel(st, t);
    OV.caption(CAP, t);
  }
  const cuts = S.map(s => s[0]).filter(x => x > .5); const ct = cuts.find(x => t >= x && t < x + .06); OV.flash(ct ? .12 : 0);
  if (st.flash) OV.flash(st.flash);
  if (st.fade) OV.flash(st.fade, '#000000');
  if (t < .5) OV.flash(1 - t / .5, '#000000');
}
// —— overlay helpers ——
const HOT = { bg: 'rgba(200,80,10,.9)' }, RED = { bg: 'rgba(170,25,20,.9)' }, ICE = { bg: 'rgba(40,110,170,.9)' }, OK = { bg: 'rgba(20,120,80,.9)' };
function tags(st, t) {
  for (const [text, p, off, a, kind] of st.tags || []) { if (!(a > 0)) continue; const s = toScreen(p.clone().add(st._ref)); if (s[2] > 1) continue; const hw = text.length * 9 + 30;
    OV.tag(text, clamp(s[0] + off[0], hw + 20, W - hw - 20), clamp(s[1] + off[1], 60, H * .72), s[0], s[1], a, kind === 'hot' ? HOT : kind === 'red' ? RED : kind === 'ice' ? ICE : kind === 'ok' ? OK : {}); }
}
function box(g, x, y, w, label, val, warn) { g.fillStyle = warn ? 'rgba(170,25,20,.85)' : 'rgba(10,22,34,.72)'; g.beginPath(); g.roundRect(x, y, w, 70, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 18px Figtree'; g.fillText(label, x + 18, y + 10); g.fillStyle = '#fff'; g.font = '800 32px Figtree'; g.fillText(val, x + 18, y + 31); }
const fmt = n => Math.round(n).toLocaleString('en-US');
function drawHud(st, t) {
  const h = st.hud; if (!h) return; const g = OV.g; g.save(); g.textBaseline = 'top'; let y = 46; const x = 52;
  if (h.label) { g.fillStyle = '#ff9a3c'; g.font = '800 22px Figtree'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText(h.label.toUpperCase(), x + 4, y); g.shadowBlur = 0; y += 36; }
  if (h.depth != null) { box(g, x, y, 300, 'DEPTH', fmt(h.depth) + ' m', false); y += 82; }
  g.restore();
}
function cards(st, t) {
  const g = OV.g;
  if (st.pill && st.pill[2] > 0) { const [text, kind, a] = st.pill; g.save(); g.globalAlpha = a; g.font = '800 34px Figtree'; const w = g.measureText(text).width + 70; g.fillStyle = kind === 'red' ? 'rgba(180,25,20,.92)' : kind === 'ok' ? 'rgba(20,120,80,.9)' : 'rgba(200,110,20,.9)'; g.beginPath(); g.roundRect(W / 2 - w / 2, 120, w, 64, 32); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(text, W / 2, 164); g.restore(); }
  if (st.big && st.big.a > 0) { const b = st.big; g.save(); g.globalAlpha = b.a; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 20; const y = H * (b.y ?? .4); const s = .94 + .06 * eo(b.a); g.translate(W / 2, y); g.scale(s, s); g.font = '900 120px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText(b.text, 0, 0); if (b.sub) { g.font = '700 34px Figtree'; g.fillStyle = '#fff'; g.fillText(b.sub, 0, 62); } g.restore(); }
  if (st.counter && st.counter[2] > 0) { const [lab, val, a] = st.counter; g.save(); g.globalAlpha = a; g.textBaseline = 'top'; g.font = '800 30px Figtree'; const w = Math.max(300, g.measureText(String(val)).width + 60, g.measureText(lab).width * .7 + 50); box(g, 52, st.hud?.label ? 90 : 46, w, lab.toUpperCase(), String(val), false); g.restore(); }
  if (st.counter2 && st.counter2[2] > 0) { const [lab, val, a] = st.counter2; g.save(); g.globalAlpha = a; g.textBaseline = 'top'; box(g, 52, (st.hud?.label ? 90 : 46) + 82, 300, lab, String(val), false); g.restore(); }
  if (st.timer && st.timer.a > 0) { g.save(); g.globalAlpha = st.timer.a; g.font = '900 72px Figtree'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; g.fillText(st.timer.text, W / 2, H * .3); g.restore(); }
  if (st.checks) { g.save(); g.textBaseline = 'top'; g.font = '800 34px Figtree'; st.checks.forEach(([text, t0], i) => { const a = clamp((t - t0) / .3); if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(10,22,34,.75)'; const w = g.measureText(text).width + 50; g.beginPath(); g.roundRect(60, 200 + i * 74, w, 60, 14); g.fill(); g.fillStyle = st.checkCol || '#7dffa0'; g.fillText(text, 84, 210 + i * 74); }); g.restore(); }
}
function drawAngle(st, t) { const A2 = st.angle; if (!A2 || !(A2.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = A2.a; const cx = W - 220, cy = 300, r = 130;
  g.fillStyle = 'rgba(10,22,34,.72)'; g.beginPath(); g.roundRect(cx - 170, cy - 170, 340, 250, 18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, Math.PI, 2 * Math.PI); g.stroke();
  if (A2.mark) for (const sgn of [1, -1]) { const a = -Math.PI / 2 + sgn * A2.mark; g.strokeStyle = '#7dffa0'; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20)); g.lineTo(cx + Math.cos(a) * (r + 14), cy + Math.sin(a) * (r + 14)); g.stroke(); }
  const v = A2.v, a = -Math.PI / 2 - v; g.strokeStyle = v > (A2.mark || 9) ? '#ff4a3a' : '#ff9a3c'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
  g.fillStyle = '#fff'; g.font = '900 54px Figtree'; g.textAlign = 'center'; g.fillText(Math.round(v * 180 / Math.PI) + '°', cx, cy + 62); g.font = '700 20px Figtree'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('LIST (LEAN)', cx, cy - r - 14); g.restore(); }
function drawRule(st, t) { const R2 = st.rule; if (!R2 || !(R2.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = R2.a; const items = [['1', 'minute', 'cold shock · gasping'], ['10', 'minutes', 'useful movement'], ['1', 'hour', 'until unconscious']];
  items.forEach(([n, u, d], i) => { const on = R2.on[i]; const x = W / 2 + (i - 1) * 420, y = H * .2; g.globalAlpha = R2.a * (.35 + .65 * on); g.fillStyle = on > .5 ? 'rgba(200,80,10,.92)' : 'rgba(10,22,34,.8)'; g.beginPath(); g.roundRect(x - 190, y, 380, 200, 20); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 96px Figtree'; g.fillText(n, x - 50, y + 110); g.font = '800 34px Figtree'; g.textAlign = 'left'; g.fillText(u, x - 5, y + 104); g.textAlign = 'center'; g.font = '700 28px Figtree'; g.fillText(d, x, y + 170); }); g.restore(); }
function compNums(st, t) { const a = st.compNums; if (!a || !st.liner) return; const g = OV.g; g.save(); g.globalAlpha = a; g.font = '800 22px Figtree'; g.textAlign = 'center'; LN.comps.forEach(([x0, x1], i) => { const p = V((x0 + x1) / 2, LN.KEEL - 4, 0); LN.segs[(x0 + x1) / 2 < LN.XB ? 0 : 1].localToWorld(p); const s = toScreen(p); if (s[2] > 1) return; const fl = (st.liner.s.flood || [])[i] > 0; g.fillStyle = fl ? '#4fb6ff' : 'rgba(255,255,255,.8)'; g.fillText(String(i + 1), s[0], s[1] + 26); }); g.restore(); }
function distLabel(st, t) { const d = st.distLine; if (!d || !(d.a1 > 0)) return; const p = toScreen(V(...d.a).add(V(...d.b)).multiplyScalar(.5)); if (p[2] > 1) return; const g = OV.g; g.save(); g.globalAlpha = d.a1; g.font = '900 56px Figtree'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 12; g.fillText(d.label, p[0], p[1] - 30); g.restore(); }
const CHN = ['One Square Metre', 'Why Steel Floats', 'Walls Inside the Ship', 'The Tipping Point', 'Why Lifeboats Fail', 'The Call for Help', 'When the Hull Breaks', 'The Way Down', 'The Real Killer', 'Why Ships Rarely Sink Now'];
function chapterCard(t) { for (let k = 1; k < CH.length; k++) { const a = env(t, c(k) - .1, c(k) + 3.2, .3, .6); if (a <= 0) continue; const g = OV.g; g.save(); g.globalAlpha = a; g.textAlign = 'right'; g.font = '800 22px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText('CHAPTER ' + (k + 1), W - 56, 66); g.font = '800 40px Figtree'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12; g.fillText(CHN[k], W - 56, 112); g.restore(); } }
// "NEXT" teaser before each chapter ends — keeps viewers watching into the next chapter
function nextCard(t) { for (let k = 1; k < CH.length; k++) { const te = CH[k - 1][1]; const a = env(t, te - 3.2, c(k) - .15, .3, .25); if (a <= 0) continue; const g = OV.g; g.save(); g.globalAlpha = a; g.font = '800 30px Figtree'; const txt = NEXT[k]; const w = g.measureText(txt).width + 150; const x = W - 56 - w, y = 46; g.fillStyle = 'rgba(10,22,34,.78)'; g.beginPath(); g.roundRect(x, y, w, 64, 16); g.fill(); g.fillStyle = '#ff9a3c'; g.fillText('NEXT ▸', x + 22, y + 43); g.fillStyle = '#fff'; g.fillText(txt, x + 128, y + 43); g.restore(); } }

const P0 = +(QS.get('p0') || 0), P1d = QS.has('p1') ? +QS.get('p1') : DUR;
window.DUR = P1d - P0; window.EV = P0 === 0 && P1d === DUR ? EV : []; window.render = t => render(t + P0); window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t + P0); return OV.texts.slice(); };
window.DBG = { camera, scene, S };
window.READY = true;
