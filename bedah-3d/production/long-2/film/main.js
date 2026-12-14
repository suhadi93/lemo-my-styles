// What Really Happens If a Plane Loses Both Engines — Bedah 3D long-form (1920×1080, 30 fps). Rendered in parts: ?p0=&p1= (film seconds)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, env, mulberry } from '/core/lib.js';
import { makeTextures, makeSky, mat } from './world.js';
import { makeMannequin, POSE, applyPose as AP0, blendPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, CH, at } from './story.js';
import { makePlane, posePlane, loft, gmat } from './plane.js';
const applyPose = (m, p) => AP0(m, blendPose(p, p, 0));
const QS = new URLSearchParams(location.search), TCAM = QS.get('tcam')?.split(',').map(Number), CLEAN = QS.has('clean');

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 60px Figtree'); await document.fonts.load('700 30px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 60000);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .5, aoThickness: .6, aoScale: 1.2, aoAmt: .35 });
post.bloom.strength = .6; post.bloom.threshold = .95; post.bloom.radius = .55; post.vig.uniforms.amt.value = .32;
makeTextures();
const sky = makeSky(scene, renderer); sky.dome.scale.setScalar(100);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R0 = mulberry(7);

// —— planes ——
const P = makePlane({ engines: 2 }), Q = makePlane({ engines: 4 }); scene.add(P.g, Q.g);
const pilots = [.55, -.55].map(z => { const m = makeMannequin({ shirt: '#e9eef4', pants: '#1f2a3a' }); m.position.set(17.0, -.66, z); m.rotation.y = Math.PI / 2; applyPose(m, POSE.sit); m.scale.setScalar(.95); return m; });
pilots.forEach(m => P.cabin.add(m)); const pilotsQ = [.55, -.55].map(z => { const m = makeMannequin({ shirt: '#e9eef4', pants: '#1f2a3a' }); m.position.set(17.0, -.66, z); m.rotation.y = Math.PI / 2; applyPose(m, POSE.sit); return m; }); pilotsQ.forEach(m => Q.cabin.add(m));
const wingPeople = []; { const spots = [[3.5, 3.2], [2.6, 4.6], [1.6, 6.0], [3.0, 7.4], [-.2, 5.1], [3.6, -3.2], [2.4, -4.8], [1.2, -6.3], [2.8, -7.6], [-.4, -5.4]];
  spots.forEach(([x, z], i) => { const m = makeMannequin({ shirt: ['#d9534f', '#3f6f9a', '#e0b84a', '#6a9a5a', '#8a5aa0'][i % 5], pants: '#2e2f36' }); const az = Math.abs(z);
    m.position.set(x - Math.tan(27 * Math.PI / 180) * (az - 1.2) + 2.5 - 2.5, -1.1 + Math.tan(5 * Math.PI / 180) * (az - 1.2) + .42, z); m.rotation.y = R0() * 6; applyPose(m, i % 3 ? POSE.stand : POSE.point); P.g.add(m); wingPeople.push(m); }); }

// —— shared textures ——
function ctex(w, h, draw, rep = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
const fieldsT = ctex(512, 512, (g, w, h) => { const R = mulberry(3); const cols = ['#6f8f4a', '#8aa05a', '#9c9a62', '#5e7d44', '#a8a070', '#7d9452'];
  for (let i = 0; i < 60; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(R() * w, R() * h, 40 + R() * 160, 30 + R() * 120); }
  g.strokeStyle = 'rgba(80,70,50,.35)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(R() * w, 0); g.lineTo(R() * w, h); g.stroke(); } }, 60);
const puffT = ctex(128, 128, (g, w, h) => { const R = mulberry(5); for (let i = 0; i < 26; i++) { const x = 30 + R() * 68, y = 40 + R() * 50, r = 14 + R() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
puffT.wrapS = puffT.wrapT = THREE.ClampToEdgeWrapping; puffT.repeat.set(1, 1);
const dotT = ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
dotT.wrapS = dotT.wrapT = THREE.ClampToEdgeWrapping; dotT.repeat.set(1, 1);
const runwayT = ctex(64, 512, (g, w, h) => { g.fillStyle = '#3c3f44'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e8e8'; g.fillRect(31, 0, 3, h * .5); g.fillRect(2, 0, 2, h); g.fillRect(w - 4, 0, 2, h); }, 1);

// —— ground sets (group moves: plane stays at origin) ——
const GROUND = new THREE.Group(); scene.add(GROUND);
const SET = {}; const addSet = (k) => { const g = new THREE.Group(); GROUND.add(g); SET[k] = g; return g; };
const bigPlane = (m, y = 0, s = 80000) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), m); p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; return p; };
const oceanM = mat('#1f5577', { roughness: .22, metalness: .15 });
addSet('fields').add(bigPlane(mat('#ffffff', { map: fieldsT, roughness: 1 })));
addSet('ocean').add(bigPlane(oceanM));
const runway = (len, wid) => { const t = runwayT.clone(); t.repeat.set(1, len / 300); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(len, .3, wid), mat('#ffffff', { map: t, roughness: .9 })); m.geometry.rotateY(0); m.material.map.rotation = Math.PI / 2; m.position.set(len / 2, .15, 0); m.receiveShadow = true; return m; };
{ // river + city (Hudson)
  const g = addSet('river'); g.add(bigPlane(mat('#8d8f8c', { roughness: 1 }), -.5));
  const w = new THREE.Mesh(new THREE.PlaneGeometry(40000, 1300), oceanM); w.rotation.x = -Math.PI / 2; w.position.y = .3; g.add(w);
  const R = mulberry(11), N = 3200, bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { roughness: .8 }), N); const m4 = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < N; i++) { const side = i % 2 ? 1 : -1, x = -4000 + R() * 26000, z = side * (700 + R() ** 1.5 * 2600), h = 20 + R() ** 2 * (side < 0 ? 240 : 90), s = 35 + R() * 45;
    m4.compose(V(x, h / 2, z), new THREE.Quaternion(), V(s, h, s * (.8 + R() * .6))); bm.setMatrixAt(i, m4); bm.setColorAt(i, col.set(['#9aa3ad', '#b8b2a7', '#7f8894', '#c9c4bb', '#6f7b88'][Math.floor(R() * 5)])); }
  bm.castShadow = true; bm.receiveShadow = true; g.add(bm);
  SET.ferries = [0, 1, 2].map(i => { const f = new THREE.Group(); f.add(new THREE.Mesh(new THREE.BoxGeometry(26, 3, 9), mat('#2f3e57'))); const top = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 7.5), mat('#f1f1ef')); top.position.y = 3.4; f.add(top); g.add(f); return f; });
}
{ // Gimli: fields, old air base runway, drag racing at the far end
  const g = addSet('gimli'); g.add(bigPlane(mat('#ffffff', { map: fieldsT, roughness: 1 }), -.2)); g.add(runway(2000, 46));
  const R = mulberry(4);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.4, 2), mat(['#d23b2b', '#2b6cd2', '#e8c02b', '#f1f1f1'][i % 4], { roughness: .4 })); c.position.set(1500 + i * 9, 1, (i % 2 ? 1 : -1) * 8); g.add(c); }
  const crowd = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 1.7, .6), mat('#ffffff'), 300); const m4 = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < 300; i++) { m4.makeTranslation(1440 + R() * 160, .9, (R() > .5 ? 1 : -1) * (27 + R() * 10)); crowd.setMatrixAt(i, m4); crowd.setColorAt(i, col.setHSL(R(), .5, .5)); } g.add(crowd);
  for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.BoxGeometry(60, 18, 40), mat('#9a9c96')); h.position.set(400 + i * 90, 9, -140); g.add(h); }
}
{ // Azores island with a runway
  const g = addSet('island'); g.add(bigPlane(oceanM));
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(3200, 3700, 40, 64), mat('#5f8a48', { roughness: 1 })); isl.position.set(1400, 0, 600); g.add(isl);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(2200, 32, 16), mat('#577f42', { roughness: 1 })); hill.scale.y = .12; hill.position.set(1400, 20, 2600); g.add(hill);
  const r = runway(3000, 60); r.position.y = 20.2; g.add(r);
}
{ // Jakarta at night: dark ground, city lights, runway lights
  const g = addSet('jakarta'); g.add(bigPlane(mat('#0e1116', { roughness: 1 }), -.2)); const rw = runway(3000, 60); g.add(rw);
  const R = mulberry(8), pts = [], cols = []; const cA = new THREE.Color('#ffcf8a'), cB = new THREE.Color('#ffffff');
  for (let i = 0; i < 5000; i++) { const x = -8000 + R() * 16000, z = (R() > .5 ? 1 : -1) * (300 + R() * 7000); pts.push(x, 1, z); const c = R() > .7 ? cB : cA; cols.push(c.r, c.g, c.b); }
  for (let x = 0; x <= 3000; x += 60) for (const z of [-31, 31]) { pts.push(x, .8, z); cols.push(1, 1, 1); }
  for (let x = -900; x < 0; x += 60) { pts.push(x, 1, 0); cols.push(1, .9, .6); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.add(new THREE.Points(gg, new THREE.PointsMaterial({ size: 3.5, sizeAttenuation: false, vertexColors: true, map: dotT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
}
{ // Galunggung at night
  const g = addSet('volcano'); g.add(bigPlane(mat('#141518', { roughness: 1 }), -.2));
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(160, 2600, 1500, 64, 4), mat('#2a2522', { roughness: 1 })); cone.position.set(2500, 750, -3200); g.add(cone);
  const crater = new THREE.Mesh(new THREE.SphereGeometry(220, 20, 12), new THREE.MeshBasicMaterial({ color: '#ff5a10', toneMapped: false })); crater.position.set(2500, 1500, -3200); g.add(crater);
  const lava = new THREE.PointLight('#ff6a20', 4e6, 9000, 1.6); lava.position.set(2500, 1700, -3200); g.add(lava); SET.lava = lava;
  const ashM = new THREE.SpriteMaterial({ map: puffT, color: '#4a4440', transparent: true, opacity: .85, depthWrite: false, fog: true });
  SET.ash = []; const R = mulberry(12);
  for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(ashM.clone()); const u = i / 70; s.userData = { u, a: R() * 6.28, r: R() }; g.add(s); SET.ash.push(s); }
}
// stars (night), clouds (follow the plane), birds, particles, arrows, beams
const starG = new THREE.BufferGeometry(); { const p = [], R = mulberry(2); for (let i = 0; i < 2500; i++) { const a = R() * 6.28, b = Math.acos(R() * .95); p.push(Math.sin(b) * Math.cos(a) * 30000, Math.cos(b) * 30000, Math.sin(b) * Math.sin(a) * 30000); } starG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, color: '#dfe8ff', map: dotT, transparent: true, depthWrite: false, fog: false })); scene.add(stars);
const clouds = []; { const R = mulberry(21); for (let i = 0; i < 110; i++) { const m = new THREE.SpriteMaterial({ map: puffT, color: '#ffffff', transparent: true, opacity: .9, depthWrite: false }); const s = new THREE.Sprite(m); const deck = i < 80;
  s.userData = { x: R() * 8000, y: deck ? -260 - R() * 80 : -140 + R() * 300, z: deck ? (R() - .5) * 6000 : (R() > .5 ? 1 : -1) * (160 + R() * 1200), s: deck ? 500 + R() * 700 : 90 + R() * 160, deck }; scene.add(s); clouds.push(s); } }
const birdGeo = new THREE.BufferGeometry(); birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.35, 0, .9, .25, 0, 0, 0, 0, 0, .25, 0, 0, -.35, 0, -.9], 3)); birdGeo.computeVertexNormals();
const birds = new THREE.InstancedMesh(birdGeo, new THREE.MeshStandardMaterial({ color: '#4a4036', side: THREE.DoubleSide, roughness: 1 }), 60); scene.add(birds);
const NP = 3000, pG = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3); pG.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const parts = new THREE.Points(pG, new THREE.PointsMaterial({ map: dotT, size: .25, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#9fd4ff', toneMapped: false })); parts.frustumCulled = false; scene.add(parts);
const pG2 = new THREE.BufferGeometry(), pPos2 = new Float32Array(NP * 3); pG2.setAttribute('position', new THREE.BufferAttribute(pPos2, 3));
const parts2 = new THREE.Points(pG2, new THREE.PointsMaterial({ map: dotT, size: .25, transparent: true, depthWrite: false, color: '#ffffff' })); parts2.frustumCulled = false; scene.add(parts2);
function arrow(col) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 12), m); sh.position.y = .5; const hd = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 16), m); g.add(sh, hd); g.userData = { sh, hd, m }; scene.add(g); return g; }
function setArrow(a, from, dir, len, op = 1, w = 1) { a.visible = op > .01; if (!a.visible) return; a.position.copy(from); a.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); a.userData.sh.scale.set(w, Math.max(.01, len - .6 * w), w); a.userData.hd.position.y = len - .35 * w; a.userData.hd.scale.setScalar(w); a.userData.m.opacity = op; }
const ARW = [arrow('#ff8a2a'), arrow('#ff8a2a'), arrow('#7fd3ff'), arrow('#7fd3ff')];
const beamM = new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false, transparent: true }); const beams = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), beamM.clone()); scene.add(b); return b; });
function setBeam(b, A, B, r, op = 1, col) { b.visible = op > .01; if (!b.visible) return; const d = B.clone().sub(A); b.position.copy(A).addScaledVector(d, .5); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.scale.set(r, d.length(), r); b.material.opacity = op; if (col) b.material.color.set(col); }
// lab: big wing section + flight simulator (far away from everything)
const LAB = V(0, 30000, 0); const lab = new THREE.Group(); lab.position.copy(LAB); scene.add(lab);
const foil = new THREE.Mesh(loft([0, 1].map(f => ({ o: V(5, 0, -4 + 8 * f), c: 10, cd: V(-1, 0, 0), td: V(0, 1, 0) }))), mat('#eef1f4', { roughness: .4, metalness: .1 })); foil.rotation.z = .07; lab.add(foil);
const sim = new THREE.Group(); sim.position.set(0, 0, 60); lab.add(sim); { const fl = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, .4, 48), mat('#d8dde3')); fl.position.y = -.2; sim.add(fl);
  const cab = new THREE.Group(); cab.position.y = 4.2; sim.add(cab); sim.userData.cab = cab;
  const body = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 4.4), mat('#f4f5f6', { roughness: .5 })); cab.add(body); const nose = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 12, 0, Math.PI), mat('#2c3340')); nose.rotation.y = Math.PI / 2; nose.position.x = 2.4; nose.scale.set(.6, .7, 1); cab.add(nose);
  const st = new THREE.Mesh(new THREE.BoxGeometry(5, .2, .6), mat('#ff7a1a')); st.position.set(0, -.6, 2.21); cab.add(st);
  sim.userData.legs = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1, 10), mat('#6c7480', { metalness: .5 })); sim.add(l); sim.userData.legs.push([l, i]); } }
// ETOPS map
const MAP = V(0, -30000, 0); const map = new THREE.Group(); map.position.copy(MAP); scene.add(map);
{ map.add(bigPlane(mat('#1d4a6a', { roughness: .8 }), 0, 20000)); const land = mat('#6f8f4a', { roughness: 1 });
  const w = new THREE.Mesh(new THREE.BoxGeometry(3000, 20, 8000), land); w.position.set(-5200, 10, 0); const e = new THREE.Mesh(new THREE.BoxGeometry(3000, 20, 8000), land); e.position.set(5200, 10, 0); map.add(w, e);
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(260, 300, 20, 24), land); isl.position.set(300, 10, 900); map.add(isl);
  map.userData.rings = [[-3700, 200], [300, 900], [3700, -300]].map(([x, z]) => { const r = new THREE.Mesh(new THREE.TorusGeometry(2600, 30, 8, 96), gmat('#7fd3ff', 0)); r.rotation.x = Math.PI / 2; r.position.set(x, 30, z); map.add(r);
    const d = new THREE.Mesh(new THREE.CircleGeometry(2600, 64), new THREE.MeshBasicMaterial({ color: '#7fd3ff', transparent: true, opacity: 0, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.set(x, 25, z); map.add(d);
    const ap = new THREE.Mesh(new THREE.CylinderGeometry(90, 90, 40, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' })); ap.position.set(x, 30, z); map.add(ap); return [r, d]; }); }

// —— lights ——
const fillL = new THREE.PointLight('#ffd9b0', 0, 60, 1.2); scene.add(fillL);

// —— timeline ——
const c = k => CH[k][0], A = (p, k = 0) => at(p, k), AE = (p, k = 0) => at(p, k, true);
const T = {
  oneByOne: A('then one by one'), captain: A('the captain picks'), ladies: A('ladies and gentlemen'), people263: A('two hundred and sixty three people'), most: A('most of us imagine'), notWhat: A("but that's not what happens"), today: A("today we're going"), atEnd: A('and at the end', 0),
  asWing: A('as the wing moves'), engOnly: A('the engines only have'), soWhen: A('so when the engines stop'), howFar: A('how far'), fromCruise: A('from a cruising height'), atPoint: A('at that point the plane'),
  normally: A('normally that power'), evenWith: A('even with no fuel'), sometimes: A("and sometimes it's enough"), inTail: A('in the tail'), onMany: A('and on many airliners'), whenMain: A('when the main power'), essentials: A('the flight controls'), soCockpit: A("so the cockpit doesn't"),
  twoMin: A('about two minutes later'), swallow: A('both engines swallow'), sully: A('captain chesley'), bold: A('so he makes'), threeHalf: A('just three and a half'), ferries: A('within minutes ferries'), all155: A('all one hundred and fifty five survived'),
  july: A('july twenty third'), metric: A('canada was switching'), result: A('the result'), at41: A('at forty one thousand'), pearson: A('the captain robert pearson'), nearestRw: A('the nearest runway'), tooHigh: A('he was coming in'), crossed: A('he crossed the controls'), noseWheel: A('the nose wheel'),
  aug: A('august twenty fourth'), fuelLine: A('a fuel line had been'), oneStop: A('one engine stopped'), nearestLand: A('the nearest land'), piche: A('captain robert', 1), arrived: A('he arrived too high'), hard: A('the landing was hard'), longest: A("it's one of the longest"),
  ashIs: A('volcanic ash is made'), insideJet: A('inside a jet engine'), crew: A('the crew turned back'), cameDown: A('but as it came down'), at13: A('at about thirteen thousand'), landed: A('the seven forty seven landed'), nights: A('and because of nights'),
  practice: A('they practice engine'), losing: A('and losing both engines'), longFlights: A('long flights over'), every: A('every story you heard'), nextTime: A('so next time'), want: A('if you want to see'),
};
T.strike = A('flies into a flock') ; T.noEng = [0, 1, 2, 3].map(i => T.oneByOne + .9 + i * .75);
// engines (BA9): out one by one, relight one by one
const quadRun = t => [0, 1, 2, 3].map(i => t < T.noEng[i] ? 1 : (t > T.at13 + .6 + [0, 1.6, 2.6, 3.4][i] ? clamp((t - (T.at13 + .6 + [0, 1.6, 2.6, 3.4][i])) * 2) : 0));
const EV = [];

// —— shots ——
// each: [t0, fn(u, t, d) -> state]; state: {env, plane:'P'|'Q'|null, rot:[pitch,yaw,roll], s:{pose}, ground, alt, gx, gz, cam:[p,l,fov], tags:[], hud, tint, parts, birds}
const CAM = (p0, p1, l0, l1, f0 = 40, f1) => u => { const e = eio(u); return [p0.map((x, i) => lerp(x, p1[i], e)), l0.map((x, i) => lerp(x, l1[i], e)), lerp(f0, f1 ?? f0, e)]; };
const orbit = (r, h, a0, a1, l = [0, 0, 0], f = 40, ry = 0) => u => { const a = lerp(a0, a1, eio(u)); return [[l[0] + Math.cos(a) * r, l[1] + h, l[2] + Math.sin(a) * r], l, f]; };
const OFF = [0, 0, 0, 0];
const S = [];
const sh = (t0, fn) => S.push([t0, fn]);
const night = { env: 'night' }, day = { env: 'day' };
const allOff2 = { eng: [0, 0], fan: [.18, .18] };
// 01 — The Silence
sh(0, (u, t) => ({ ...night, plane: 'Q', s: { eng: [1, 1, 1, 1], engGlowAll: 0, exhaust: 1.4 }, cam: CAM([-6, -3, 34], [-30, 6, 70], [-4, -2, 8], [2, 0, 0], 34, 40)(u), alt: 600, hud: { alt: 37000 }, tags: [['over Java, Indonesia', V(0, 4, 0), [0, -170], env(t, 5.5, T.oneByOne - .3, .4, .3)], ['Boeing 747', V(10, 2, 0), [260, -120], env(t, 2.6, 6.0, .3, .3)]] }));
sh(T.oneByOne, (u, t) => ({ ...night, plane: 'Q', s: { eng: quadRun(t), fan: quadRun(t).map(r => .12 + .88 * r), exhaust: 1.4, engGlow: quadRun(t).map((r, i) => env(t, T.noEng[i] - .1, T.noEng[i] + .9, .1, .5)) }, cam: CAM([14, -4, 34], [8, -6, 28], [-2, -3, 8], [-2, -3, 10], 36, 30)(u), alt: 600, hud: { alt: 37000, warn: t > T.noEng[3] }, tint: env(t, T.noEng[3], T.captain + 2, .3, .5) * .25 }));
sh(T.captain, (u, t) => ({ ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12], cut: 1, cabinLight: .25, cockGlow: 0 }, cam: CAM([18.5, 1.0, 6.5], [19.5, .9, 5], [24.6, .2, 0], [24.6, .2, 0], 40, 36)(u), alt: 600, hud: { alt: 36000 } }));
sh(T.ladies, (u, t) => ({ ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12] }, rot: [-.04, 0, 0], cam: CAM([-60, 18, -40], [-40, 10, -26], [0, 0, 0], [4, -2, 0], 40, 36)(u), alt: 600, hud: { alt: 35500 }, quote: env(t, T.ladies, T.people263 - .2, .3, .3) }));
sh(T.people263, (u, t) => ({ ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12], cut: 1, cabinLight: .35, cabinGlow: env(t, T.people263, T.most, .3, .3) }, cam: CAM([6, 22, 30], [-4, 20, 28], [4, 0, 0], [-4, 0, 0], 50, 46)(u), alt: 600, hud: { alt: 35000 }, tags: [['263 people', V(0, 2, 0), [0, -200], env(t, T.people263 + .3, T.most, .3, .3), 'hot']] }));
sh(T.most, (u, t) => { const dive = eio(seg(t, T.most + 2.6, T.notWhat)); return { ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.1, .1, .1, .1] }, rot: [-.65 * dive, 0, .25 * dive], cam: CAM([30, 10, 60], [40, -20, 60], [0, 0, 0], [5, -30 * dive, 0], 40, 46)(u), alt: 600 - 900 * dive, tint: .35 * dive, tintCol: 'rgba(170,20,10,', tags: [['the movie version', V(0, 3, 0), [260, -200], seg(t, T.most + 2.8, T.most + 3.2) * (t < T.notWhat ? 1 : 0), 'red']], shake: dive * .8 }; });
sh(T.notWhat, (u, t) => ({ ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12] }, rot: [-.05, 0, 0], cam: CAM([-26, 4, 52], [-6, 2, 62], [0, 0, 0], [4, -2, 0], 40, 38)(u), alt: 600, rewind: env(t, T.notWhat - .1, T.notWhat + .7, .05, .4), tags: [['real life: it glides', V(0, 3, 0), [280, -180], env(t, T.notWhat + 1.2, T.today, .3, .3), 'hot']] }));
sh(T.today, (u, t) => { const cut = eio(seg(t, T.today + 1.6, T.today + 3.4)); return { ...day, plane: 'P', s: { cut, cabinLight: 1, apuGlow: env(t, T.today + 4.2, T.atEnd, .3, .3), engGlowAll: env(t, T.today + 3.8, T.atEnd, .3, .3), wingGlow: env(t, T.today + 4.6, T.atEnd, .3, .3) }, cam: orbit(62, 18, 1.2, 1.9, [0, -2, 0], 38)(u), alt: 500, tags: [['engines', V(3, -2.4, 5.6), [-260, 140], env(t, T.today + 3.8, T.atEnd, .3, .3)], ['hidden backups', V(-17, 0, 0), [-260, -160], env(t, T.today + 4.2, T.atEnd, .3, .3), 'hot']] }; });
sh(T.atEnd, (u, t) => ({ ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12] }, cam: CAM([60, 25, -50], [70, 30, -70], [0, 0, 0], [0, 0, 0], 36, 30)(u), alt: 600, tags: [['how did it end?', V(0, 3, 0), [0, -200], env(t, T.atEnd + .8, c(1) - .3, .3, .3), 'hot']] }));
// 02 — Every airliner is a glider
sh(c(1), (u, t) => ({ ...day, plane: 'P', s: { engGlowAll: env(t, c(1) + .5, c(1) + 3.6, .3, .3), wingGlow: env(t, c(1) + 3.6, T.asWing, .2, .3) }, cam: CAM([20, 14, 50], [-4, 18, 54], [0, -1, 0], [-2, -1, 0], 36, 38)(u), alt: 500, tags: [["engines don't hold it up", V(3, -2.4, 5.6), [-280, 160], env(t, c(1) + .8, c(1) + 3.6, .3, .3), 'red'], ['wings do', V(0, -1, 9), [260, -180], env(t, c(1) + 3.8, T.asWing, .3, .3), 'hot']] }));
sh(T.asWing, (u, t) => ({ env: 'studio', plane: null, cam: CAM([4, 2, 19], [-1, 1, 15.5], [-1, 0, 0], [0, .5, 0], 40, 44)(u), labPos: true, flow: 1, lift: seg(t, A('and the air pushes'), A('and the air pushes') + 1), down: seg(t, A('its shape pushes'), A('its shape pushes') + 1),
  tags: [['air pushed down', V(-9, -3, 0), [-160, 160], env(t, A('its shape pushes') + .5, T.engOnly, .3, .3)], ['LIFT', V(0, 6, 0), [240, -60], env(t, A("that's lift"), T.engOnly, .2, .3), 'hot']] }));
sh(T.engOnly, (u, t) => ({ ...day, plane: 'P', s: { engGlowAll: env(t, T.engOnly + .3, T.soWhen, .3, .3) }, cam: CAM([-10, 6, 46], [8, 4, 46], [0, -1, 0], [2, -1, 0], 40, 38)(u), alt: 500, thrust: env(t, T.engOnly + .5, T.soWhen, .3, .3), tags: [['thrust: push forward', V(8, -2.4, 5.6), [200, 140], env(t, T.engOnly + .6, T.soWhen, .3, .3), 'hot']] }));
sh(T.soWhen, (u, t) => { const k = eio(seg(t, T.soWhen + 2.5, T.soWhen + 5)); return { ...day, plane: 'P', s: { ...allOff2, wingGlow: env(t, T.soWhen + 1.4, T.soWhen + 3.6, .3, .3) }, rot: [-.06 * k, 0, 0], cam: CAM([-30, 0, 30], [-30, -6, 34], [0, -1, 0], [0, -2, 0], 40, 38)(u), alt: 500, tags: [['engines off', V(3, -2.4, -5.6), [-200, -140], env(t, T.soWhen + .3, T.soWhen + 2.6, .3, .3), 'red'], ['wings still work', V(0, -1, 9), [260, -160], env(t, T.soWhen + 1.6, T.howFar, .3, .3), 'hot'], ['height → speed', V(0, 0, 0), [300, 120], env(t, A('trades height') + .3, T.howFar, .3, .3)]] }; });
sh(T.howFar, (u, t) => ({ ...day, plane: 'P', s: allOff2, rot: [-.066, 0, 0], cam: CAM([0, -3, 120], [10, -6, 140], [12, -4, 0], [20, -6, 0], 40, 40)(u), alt: 500, clouds: false, ratio: seg(t, A('a modern airliner') - .2, A('a modern airliner') + 1.6), tags: [['glide ratio', V(0, 3, 0), [-200, 200], env(t, A('pilots call it') + .4, T.fromCruise, .3, .3), 'hot']] }));
sh(T.fromCruise, (u, t) => { const k = seg(t, T.fromCruise + 1.5, A('in calm air')); return { ...day, plane: 'P', s: allOff2, rot: [-.066, 0, 0], cam: CAM([-400, 300, 2600], [2600, -200, 9000], [200, -200, 0], [4500, -500, 0], 40, 46)(u), alt: 700, glideLine: k, clouds: false,
  tags: [['35,000 ft', V(0, -350, 0), [-240, 0], env(t, T.fromCruise + 1, T.atPoint, .3, .3)], ['≈ 100 miles · 160 km', V(5250 * k, -700, 0), [0, 120], env(t, A('roughly one hundred') + .2, T.atPoint, .3, .3), 'hot']] }; });
sh(T.atPoint, (u, t) => ({ ...day, plane: 'P', s: allOff2, rot: [-.066, 0, 0], cam: CAM([-14, 3, 24], [-2, 1, 22], [0, -1, 0], [4, -1, 0], 40, 34)(u), alt: 400, speed: 1.5, tags: [["it's flying", V(0, 2, 0), [280, -170], env(t, A("it's flying") , c(2) - .3, .2, .3), 'hot']] }));
// 03 — What still works
sh(c(2), (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, cut: 1, cockGlow: env(t, c(2) + 2.5, T.normally, .3, .3) }, cam: CAM([12.5, 1.2, 5], [14, .9, 3.6], [18.3, .2, 0], [18.3, .2, 0], 40, 36)(u), alt: 500, tags: [['instruments', V(18.1, .3, .5), [260, -160], env(t, A('see their instruments'), T.normally, .3, .3), 'hot'], ['controls', V(17.3, -.1, -.55), [-260, 140], env(t, A('steer it'), T.normally, .3, .3)]] }));
sh(T.normally, (u, t) => ({ ...day, plane: 'P', s: { eng: [1, 1], engCut: 1, engGlowAll: env(t, T.normally + .5, T.evenWith, .3, .3) }, cam: CAM([3, -1.6, 13], [1.5, -1.8, 11], [1.0, -2.07, 5.6], [.5, -2.07, 5.6], 40, 36)(u), alt: 500, wire: env(t, A('generators on the engines'), T.evenWith, .3, .3), tags: [['generator', V(.3, -2.8, 5.6), [260, 140], env(t, A('generators on the engines') + .2, T.evenWith, .3, .3), 'hot']] }));
sh(T.evenWith, (u, t) => ({ ...day, plane: 'P', s: { eng: [0, 0], fan: [.22, .22], spark: [env(t, T.sometimes + .5, T.inTail, .1, .3) * (Math.sin(t * 40) > 0 ? 1 : .3), 0] }, cam: CAM([14, -1.6, 10], [9, -1.9, 8], [1.9, -2.07, 5.6], [1.9, -2.07, 5.6], 40, 34)(u), alt: 500, windmill: 1, tags: [['windmilling', V(1.9, -2.07, 5.6), [260, -200], env(t, A('pilots call this') + .2, T.inTail, .3, .3), 'hot'], ['air spins the fan', V(9, -2.6, 5.6), [-160, 160], env(t, T.evenWith + 2, A('pilots call this'), .3, .3)]] }));
sh(T.inTail, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, cut: 1, apu: seg(t, A("it's normally used"), A("it's normally used") + .6), apuGlow: env(t, T.inTail + .6, T.onMany, .3, .3) }, cam: CAM([-23, 7, 7], [-22, 5.5, 5.5], [-17.6, .3, 0], [-17.8, .3, 0], 40, 36)(u), alt: 500, wireApu: env(t, A('in the air it can'), T.onMany, .3, .3), tags: [['APU', V(-17.8, .5, 0), [-220, -180], env(t, T.inTail + .8, T.onMany, .3, .3), 'hot'], ['makes electricity', V(-17.8, .2, 0), [240, 150], env(t, A('in the air it can') + .3, T.onMany, .3, .3)]] }));
sh(T.onMany, (u, t) => { const r = eo(seg(t, T.whenMain + .6, T.whenMain + 2.2)); return { ...day, plane: 'P', s: { ...allOff2, rat: r, ratGlow: env(t, A('a little propeller'), T.essentials, .3, .3), ctrlGlow: 0 }, cam: CAM([6, -9, -12], [3, -8, -8], [1.2, -2.6, -.9], [1.2, -3, -.9], 40, 38)(u), alt: 500, tags: [['ram air turbine', V(1.2, -3.4, -.9), [260, 120], env(t, A('a little propeller') + .3, T.essentials, .3, .3), 'hot']] }; });
sh(T.essentials, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, rat: 1, ratGlow: .6, ctrlGlow: env(t, T.essentials, A('and the key'), .2, .3), cockGlow: env(t, A('and the key'), T.soCockpit, .2, .3) }, cam: CAM([-40, 22, -40], [-30, 20, -56], [-2, -1, 0], [0, -1, 0], 40, 38)(u), alt: 500, tags: [['flight controls', V(-18, 1, -4), [-240, -170], env(t, T.essentials, A('and the key'), .2, .3), 'hot'], ['key instruments', V(18, .5, 0), [240, -170], env(t, A('and the key'), T.soCockpit, .2, .3), 'hot']] }));
sh(T.soCockpit, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, rat: 1, cut: 1, cockGlow: .5 }, cam: CAM([30, 2, 12], [24, 1.5, 6], [18, .3, 0], [18, .3, 0], 40, 34)(u), alt: 500, tags: [['still flyable', V(17.5, .5, 0), [260, -170], env(t, A('the plane can still'), c(3) - .3, .3, .3), 'hot']] }));
// 04 — Miracle on the Hudson
const hud4 = t => ({ alt: Math.round(t < T.strike ? lerp(500, 2800, seg(t, c(3), T.strike)) : lerp(2800, 0, seg(t, T.strike, T.threeHalf + 3.2))), timer: t > T.strike ? Math.min(t, T.threeHalf + 3.2) - T.strike : null, timerScale: 210 / (T.threeHalf + 3.2 - T.strike), label: 'Flight 1549 · 2009' });
sh(c(3), (u, t) => ({ ...day, plane: 'P', s: { gear: 1 - seg(t, c(3) + 3, c(3) + 5) }, rot: [.16, 0, 0], ground: 'river', alt: lerp(150, 420, u), gx: -lerp(-500, 1800, u), gz: 0, cam: CAM([60, -10, 50], [30, 8, 60], [0, 0, 0], [0, 0, 0], 40, 36)(u), hud: hud4(t), tags: [['New York', V(0, -150, 900), [0, -160], env(t, c(3) + 2.6, T.twoMin, .3, .3)], ['155 people', V(0, 2, 0), [280, -170], env(t, A('with one hundred and fifty five'), T.twoMin, .3, .3), 'hot']] }));
sh(T.twoMin, (u, t) => ({ ...day, plane: 'P', s: {}, rot: [.12, 0, 0], ground: 'river', alt: lerp(500, 850, u), gx: -lerp(3000, 6000, u), cam: CAM([46, 1, 10], [30, 2, 8], [0, 0, 0], [8, 0, 0], 40, 38)(u), birds: { x: lerp(260, 20, seg(t, T.twoMin, T.swallow)), y: 1, z: 4 }, hud: hud4(t), tags: [['Canada geese', V(lerp(260, 20, seg(t, T.twoMin, T.swallow)), 2, 4), [200, -160], env(t, A('canada geese') - .3, T.swallow, .3, .3), 'red']] }));
sh(T.swallow, (u, t) => { const hit = seg(t, T.swallow, T.swallow + .5); return { ...day, plane: 'P', s: { eng: [1 - hit, 1 - hit], fan: [lerp(1, .25, seg(t, T.swallow, T.swallow + 2.5)), lerp(1, .25, seg(t, T.swallow, T.swallow + 2.5))], engGlowAll: env(t, T.swallow + .2, T.sully, .1, .3), spark: [env(t, T.swallow, T.swallow + .6, .05, .3), env(t, T.swallow + .2, T.swallow + .8, .05, .3)] }, rot: [.08, 0, 0], ground: 'river', alt: 860, gx: -6100, cam: CAM([14, -2.2, 12], [12, -2.6, 10], [3, -2.6, 5.6], [3, -2.6, 5.6], 40, 36)(u), birds: { x: lerp(20, -30, hit), y: -2.6, z: 5.6, small: 1 }, smoke: seg(t, T.swallow + .3, T.sully), flash: env(t, T.swallow, T.swallow + .25, .02, .2) * .5, hud: hud4(t), tags: [['thrust lost', V(3, -2.6, 5.6), [-220, -160], env(t, T.swallow + 1.4, T.sully, .3, .3), 'red']] }; });
sh(T.sully, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, apu: 1, apuGlow: env(t, A('starts the a p u'), A('takes control'), .2, .3), cockGlow: env(t, A('takes control'), T.bold, .3, .3) }, rot: [-.05, 0, -.28], ground: 'river', alt: lerp(800, 600, u), gx: -lerp(6200, 9000, u), cam: CAM([-60, 30, -50], [-50, 26, -70], [0, 0, 0], [0, 0, 0], 40, 38)(u), hud: hud4(t), tags: [['APU on', V(-17.8, .5, 0), [-240, -160], env(t, A('starts the a p u') + .2, A('takes control'), .3, .3), 'hot'], ['runways: too far', V(0, -600, -2500), [0, -120], env(t, A('the runways behind'), T.bold, .3, .3), 'red']] }));
sh(T.bold, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, apu: 1 }, rot: [.02, 0, 0], ground: 'river', alt: lerp(380, 160, u), gx: -lerp(9000, 11500, u), cam: CAM([-90, 60, 40], [40, 40, 90], [0, -20, 0], [0, -40, 0], 44, 46)(u), hud: hud4(t), tags: [['Hudson River', V(400, -lerp(380, 160, u), 0), [0, 140], env(t, A('onto the hudson'), T.threeHalf, .3, .3), 'hot']] }));
sh(T.threeHalf, (u, t) => { const td = T.threeHalf + 3.2, k = seg(t, T.threeHalf, td); const alt = t < td ? lerp(40, 2.0, eo(k)) : lerp(2.0, 1.1, seg(t, td, td + 2)); return { ...day, plane: 'P', s: { ...allOff2, apu: 1 }, rot: [.12 * (t < td + .5 ? 1 : 1 - seg(t, td + .5, td + 2)), 0, 0], ground: 'river', alt, gx: -(11500 + 70 * Math.min(t - T.threeHalf, 3.2) + 20 * eo(seg(t, td, td + 3))), cam: CAM([20, -1, 36], [-10, 1, 44], [0, -1, 0], [0, -1, 0], 40, 40)(u), spray: t > td ? seg(t, td, td + 1) * (1 - seg(t, td + 2, td + 4)) : 0, hud: hud4(t),
  tags: [['nose up, level', V(15, 1, 0), [220, -170], env(t, A('level with the nose') , T.ferries, .3, .3), 'hot']] }; });
sh(T.ferries, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2 }, rot: [.0, 0, 0], ground: 'river', alt: 1.1, gx: -11800, people: 1, ferries: seg(t, T.ferries, T.all155), cam: CAM([60, 26, 50], [40, 18, 30], [0, -1, 0], [0, -1, 0], 40, 38)(u), tags: [['ferries', V(60, -1, -40), [0, -150], env(t, T.ferries + .6, A('people stand'), .3, .3)], ['standing on the wings', V(2, 0, 5), [-220, -170], env(t, A('people stand') + .2, T.all155, .3, .3), 'hot']] }));
sh(T.all155, (u, t) => ({ ...day, plane: 'P', s: {}, ground: 'river', alt: 1.1, gx: -11800, people: 1, ferries: 1, cam: CAM([60, 60, 90], [200, 300, 400], [0, 0, 0], [0, 0, 0], 40, 44)(u), tags: [['155 / 155 survived', V(0, 3, 0), [0, -200], env(t, T.all155 + .4, c(4) - .3, .3, .3), 'hot']] }));
// 05 — Gimli
sh(c(4), (u, t) => { const f = lerp(1, .08, seg(t, c(4) + 1, T.july - .4)); return { ...day, plane: 'P', s: { fuelShow: 1, fuel: f, eng: [f > .1 ? 1 : 0, f > .1 ? 1 : 0] }, cam: CAM([0, 40, 6], [0, 30, 4], [0, 0, 4], [0, -1, 4], 40, 44)(u), alt: 600, tags: [['fuel', V(-1, -1, 6.5), [240, -120], env(t, c(4) + 1, T.july, .3, .3), 'hot']] }; });
sh(T.july, (u, t) => ({ ...day, plane: 'P', s: {}, cam: CAM([60, 10, -30], [44, 5, -48], [0, 0, 0], [4, 0, 0], 36, 38)(u), alt: 600, hud: { label: 'Flight 143 · 1983' }, tags: [['brand new Boeing 767', V(0, 2, 0), [260, -170], env(t, A('a brand new'), T.metric, .3, .3)], ['Montreal → Edmonton', V(-5, 0, 0), [-260, 150], env(t, A('from montreal'), T.metric, .3, .3)]] }));
sh(T.metric, (u, t) => ({ ...day, plane: 'P', s: { fuelShow: 1, fuel: .45 }, cam: CAM([0, 30, 14], [-6, 26, 18], [0, -1, 5], [0, -1, 6], 40, 42)(u), alt: 600, kg: env(t, A('in kilograms') - .3, T.result, .3, .3), lb: env(t, A('the factor for pounds') - .2, T.result, .3, .3), tags: [['measured in kg', V(-1, -1, 6.5), [-250, -150], env(t, A('in kilograms') - .2, T.result, .3, .3), 'hot'], ['math done in lb', V(-1, -1, -6.5), [250, 150], env(t, A('the factor for pounds'), T.result, .3, .3), 'red']] }));
sh(T.result, (u, t) => ({ ...day, plane: 'P', s: { fuelShow: 1, fuel: lerp(.9, .42, eio(seg(t, T.result + .5, T.result + 2.5))) }, cam: CAM([-14, 16, 26], [-4, 12, 30], [0, -1, 4], [0, -1, 4], 40, 40)(u), alt: 600, tags: [['needed', V(-1, 0, 6.5), [-260, -160], env(t, T.result + .3, T.at41, .3, .3)], ['less than half', V(-1, -1, 6.5), [260, 120], env(t, A('less than half'), T.at41, .3, .3), 'red']] }));
sh(T.at41, (u, t) => { const k = seg(t, A('both engines went quiet'), A('both engines went quiet') + 1.2); return { ...day, plane: 'P', s: { eng: [1 - k, 1 - k], fan: [lerp(1, .2, k), lerp(1, .2, k)], fuelShow: 1, fuel: .02, engGlowAll: env(t, A('both engines went quiet'), T.pearson, .2, .3) }, cam: CAM([10, -6, 30], [-6, -6, 30], [2, -2, 4], [0, -2, 4], 36, 36)(u), alt: 600, hud: { alt: 41000, warn: k > .5, label: 'Flight 143 · 1983' }, tags: [['out of fuel', V(3, -2.6, 5.6), [-240, -150], env(t, A('both engines went quiet') + .6, T.pearson, .3, .3), 'red']] }; });
sh(T.pearson, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, cut: 1, cockGlow: 0, rat: 1 }, cam: CAM([13.4, .9, 4.6], [14.2, .8, 3.6], [18.3, .2, 0], [18.3, .2, 0], 40, 36)(u), alt: 600, tags: [['experienced glider pilot', V(17.1, .5, .55), [260, -170], env(t, A('an experienced glider') - .2, T.nearestRw, .3, .3), 'hot']] }));
sh(T.nearestRw, (u, t) => ({ ...day, plane: 'P', s: { ...allOff2, rat: 1 }, rot: [-.06, 0, 0], ground: 'gimli', alt: lerp(420, 200, u), gx: lerp(1500, 500, u), cam: (uu => { const gx = lerp(1500, 500, uu), al = lerp(420, 200, uu); return uu < .5 ? [[gx + 1150, -al + 260, 420], [gx + 1250, -al, 0], 40] : [[260, -al + 5, 60], [0, 0, 0], 34]; })(u), clouds: false, hud: { label: 'Flight 143 · 1983' }, tags: [['Gimli: old air force base', V(4800 + 400 - lerp(4800, 3600, u) - 4800 + 4800, -lerp(900, 700, u), -140), [0, -140], 0], ['old air force base', V(lerp(1500, 500, u) + 430, -lerp(420, 200, u) + 18, -140), [-200, -140], env(t, A('an old air force'), T.tooHigh, .3, .3)], ['race track', V(lerp(1500, 500, u) + 1520, -lerp(420, 200, u), 0), [200, -140], env(t, A('a race track'), T.tooHigh, .3, .3), 'hot']] }));
sh(T.tooHigh, (u, t) => { const sl = eio(seg(t, T.crossed, T.crossed + 2)) * (1 - seg(t, T.noseWheel - 1.5, T.noseWheel)); return { ...day, plane: 'P', s: { ...allOff2, rat: 1, gear: 1 }, rot: [-.05, .38 * sl, .3 * sl], ground: 'gimli', alt: lerp(260, 40, u), gx: lerp(1400, 300, u), cam: CAM([80, -10, 6], [70, -14, 10], [0, 0, 0], [0, -4, 0], 40, 38)(u), tags: [['too high', V(0, 3, 0), [-240, -170], env(t, T.tooHigh + .4, T.crossed, .3, .3), 'red'], ['slipping sideways', V(0, 3, 0), [260, -170], env(t, A('turned the plane slightly'), T.noseWheel, .3, .3), 'hot']] }; });
sh(T.noseWheel, (u, t) => { const td = T.noseWheel + .6, k = seg(t, T.noseWheel, td); const col = eo(seg(t, td + .4, td + 1.2)); return { ...day, plane: 'P', s: { ...allOff2, gear: 1, noseCollapse: col, rat: 1 }, rot: [lerp(.06, -.05 * col, seg(t, td, td + 1.2)), 0, 0], ground: 'gimli', alt: lerp(12, 3.95, eo(k)) - 1.1 * col, gx: -(lerp(0, 60, k) + 55 * Math.min(Math.max(t - td, 0), 6) - 2 * Math.max(t - td, 0) ** 2), cam: CAM([30, -2, 28], [10, -2.5, 34], [0, -2, 0], [6, -3, 0], 40, 38)(u), sparks: col * (1 - seg(t, td + 4, td + 6)),
  tags: [['nose wheel collapsed', V(15, -3, 0), [200, -170], env(t, td + 1.2, A('but all sixty nine'), .3, .3), 'red'], ['69 / 69 walked away', V(0, 3, 0), [0, -220], env(t, A('but all sixty nine') + .3, c(5) - .3, .3, .3), 'hot']] }; });
// 06 — The longest glide
const pre = { env: 'predawn' };
sh(c(5), (u, t) => ({ ...pre, plane: 'P', s: {}, ground: 'ocean', alt: 600, cam: CAM([-40, 6, 40], [-10, 2, 56], [0, 0, 0], [6, 0, 0], 40, 36)(u), hud: { label: 'Flight 236 · 2001' }, tags: [['the record holder', V(0, 3, 0), [0, -190], env(t, c(5) + .3, T.aug, .3, .3), 'hot']] }));
sh(T.aug, (u, t) => ({ ...pre, plane: 'P', s: {}, ground: 'ocean', alt: 600, cam: CAM([50, 20, -40], [30, 12, -60], [0, 0, 0], [0, 0, 0], 40, 36)(u), hud: { label: 'Flight 236 · 2001' }, tags: [['Toronto → Lisbon', V(-5, 0, 0), [-260, -170], env(t, A('from toronto'), T.fuelLine, .3, .3)], ['306 people', V(5, 2, 0), [260, -170], env(t, A('with three hundred and six'), T.fuelLine, .3, .3), 'hot']] }));
sh(T.fuelLine, (u, t) => ({ ...pre, plane: 'P', s: { engCut: 1, engGlow: [0, env(t, T.fuelLine + .5, T.oneStop, .3, .3)] }, ground: 'ocean', alt: 600, cam: CAM([5, -5.5, -15], [3, -4.6, -12.5], [.6, -2.4, -5.6], [.2, -2.5, -5.6], 40, 38)(u), leak: seg(t, A('fuel was leaking') - .5, A('fuel was leaking') + .5), tags: [['fuel leak', V(2, -1.9, -5.6), [-240, -170], env(t, A('fuel was leaking'), T.oneStop, .3, .3), 'red'], ['damaged in maintenance', V(2, -1.9, -5.6), [240, 150], env(t, T.fuelLine + .6, T.oneStop, .3, .3)]] }));
sh(T.oneStop, (u, t) => { const e1 = seg(t, T.oneStop + .2, T.oneStop + 1), e2 = seg(t, A('then the other', 0) + .1, A('then the other', 0) + .9); return { ...pre, plane: 'P', s: { eng: [1 - e2, 1 - e1], fan: [lerp(1, .2, e2), lerp(1, .2, e1)], engGlow: [env(t, A('then the other') , T.nearestLand, .1, .3), env(t, T.oneStop, T.nearestLand, .1, .3)] }, ground: 'ocean', alt: 600, cam: CAM([10, 4, 40], [14, 2, 34], [2, -2, 0], [2, -2, 0], 40, 38)(u), hud: { warn: e2 > .5, label: 'Flight 236 · 2001' } }; });
sh(T.nearestLand, (u, t) => ({ ...pre, plane: 'P', s: allOff2, rot: [-.06, 0, 0], ground: 'island', alt: 600, gx: 12000, clouds: false, cam: CAM([-300, 500, 900], [-600, 1100, 1800], [4000, -500, 0], [7000, -600, 0], 40, 44)(u), dist: env(t, A('about seventy five') - .4, T.piche, .3, .3), tags: [['Azores', V(13400, -600, 600), [0, -130], env(t, A('in the azores'), T.piche, .3, .3), 'hot'], ['≈ 75 miles', V(6500, -400, 0), [0, -120], env(t, A('about seventy five'), T.piche, .3, .3)]] }));
sh(T.piche, (u, t) => ({ ...pre, plane: 'P', s: { ...allOff2, rat: 1 }, rot: [-.06, 0, 0], ground: 'ocean', alt: 300, clouds: false, cam: CAM([-30, 6, -30], [-18, -4, -46], [0, 0, 0], [4, -2, 0], 40, 38)(u), speed: 1.3, hud: { timer: lerp(0, 19 * 60, seg(t, T.piche, T.arrived)), timerScale: 1, label: 'gliding · no engines' }, tags: [['19 minutes', V(0, 3, 0), [260, -170], env(t, A('about nineteen minutes'), T.arrived, .3, .3), 'hot']] }));
sh(T.arrived, (u, t) => { const a = lerp(-1.2, 3.6, eio(u)); const px = 1400 + Math.cos(a) * 1200, pz = 600 + Math.sin(a * 1.7) * 900; return { ...pre, plane: 'P', s: { ...allOff2, rat: 1 }, rot: [-.04, -a * .3, .5 * Math.cos(a * 1.7)], ground: 'island', alt: lerp(700, 250, u), gx: -px, gz: -pz, cam: [[-30, 260, 140], [0, -40, 0], 40], tags: [['wide turns to lose height', V(0, 0, 0), [280, -150], env(t, A('a series of wide'), T.hard, .3, .3), 'hot']] }; });
sh(T.hard, (u, t) => { const td = T.hard + .7, k = seg(t, T.hard, td); return { ...pre, plane: 'P', s: { ...allOff2, gear: 1, rat: 1 }, rot: [.04, 0, 0], ground: 'island', alt: 20 + lerp(18, 3.95, eo(k)), gx: -(lerp(-180, 0, k) + 60 * Math.max(t - td, 0) - 2.5 * Math.max(t - td, 0) ** 2), cam: CAM([10, -2, 22], [4, -2.8, 18], [0, -3, 0], [2, -3, 0], 40, 38)(u), burst: seg(t, td, td + .6) * (1 - seg(t, td + 2, td + 4)), flash: env(t, td, td + .2, .02, .15) * .3,
  tags: [['tires burst', V(.2, -4, 3.6), [240, -150], env(t, A('tires burst'), T.longest, .2, .3), 'red'], ['306 / 306 survived', V(0, 3, 0), [0, -220], env(t, A('but all three hundred'), T.longest, .3, .3), 'hot']] }; });
sh(T.longest, (u, t) => ({ ...pre, plane: 'P', s: { ...allOff2, gear: 1 }, ground: 'island', alt: 23.95, gx: -900, cam: CAM([60, 30, 70], [300, 400, 900], [0, 0, 0], [0, 0, 0], 40, 46)(u), tags: [['longest airliner glide', V(0, 3, 0), [0, -200], env(t, T.longest + .5, c(6) - .3, .3, .3), 'hot']] }));
// 07 — Back to Java
sh(c(6), (u, t) => ({ ...night, plane: 'Q', s: { eng: [1, 1, 1, 1] }, ground: 'volcano', alt: 1900, gx: lerp(0, -900, u), cam: CAM([-300, 120, 700], [-120, 60, 420], [600, -300, -2200], [200, -100, -900], 40, 40)(u), ashOn: 1, hud: { alt: 37000, label: 'Flight 9 · 1982' }, tags: [['Mount Galunggung', V(2500 - lerp(0, -900, u) * -1 - 0, -1900 + 1500, -3200), [-200, -160], env(t, A('mount galunggung') - .3, A('its ash cloud'), .3, .3), 'hot'], ['invisible in the dark', V(400, 0, -300), [240, 150], env(t, A('invisible in the dark'), T.ashIs, .3, .3)], ['not on radar', V(400, 0, -300), [-240, 150], env(t, A("didn't show up"), T.ashIs, .3, .3), 'red']] }));
sh(T.ashIs, (u, t) => ({ ...night, plane: 'Q', s: { engCut: 1, eng: [1, 1, 1, 1], ash: [seg(t, T.insideJet + 1.5, A('and the fire goes') + .5), 0, 0, 0], engGlow: [env(t, A('then it sticks'), A('and the fire goes'), .3, .3), 0, 0, 0] }, ground: 'volcano', alt: 1900, cam: CAM([3, -2.2, 17], [0, -2.5, 14.5], [0, -2.75, 8.4], [-.9, -2.75, 8.4], 40, 34)(u), ashIn: 1, burnOut: seg(t, A('and the fire goes') - .3, A('and the fire goes') + .8), tags: [['rock + glass dust', V(2.6, -2.75, 8.4), [240, -170], env(t, T.ashIs + .6, T.insideJet, .3, .3)], ['melts', V(-.9, -2.75, 8.4), [-220, -170], env(t, A('hot enough to melt'), A('then it sticks'), .3, .3), 'hot'], ['sticks, chokes the airflow', V(-1.8, -2.75, 8.4), [240, 150], env(t, A('then it sticks'), A('and the fire goes'), .3, .3), 'red'], ['flame out', V(-.9, -2.75, 8.4), [-220, 140], env(t, A('and the fire goes') + .3, T.crew, .3, .3), 'red']] }));
sh(T.crew, (u, t) => ({ ...night, plane: 'Q', s: { eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12] }, rot: [-.05, 0, -.35 * env(t, T.crew, A('and kept trying'), .8, .8)], ground: 'jakarta', alt: 1400, gx: 18000, cam: CAM([60, 30, 60], [-40, 30, 70], [0, 0, 0], [0, 0, 0], 40, 40)(u), hud: { alt: Math.round(lerp(37000, 15000, seg(t, T.crew, T.cameDown))), timer: lerp(0, 13 * 60, seg(t, A('for around thirteen'), T.cameDown)), timerScale: 1, label: 'Flight 9 · no engines' }, tags: [['toward Jakarta', V(200, -300, 0), [200, 140], env(t, A('toward jakarta'), A('for around'), .3, .3), 'hot'], ['13 minutes', V(0, 3, 0), [-240, -170], env(t, A('for around thirteen'), T.cameDown, .3, .3), 'hot']] }));
sh(T.cameDown, (u, t) => { const cool = seg(t, A('the melted ash') + .5, A('hardened')); const brk = seg(t, A('and broke away') - .2, A('and broke away') + 1.5); return { ...night, plane: 'Q', s: { engCut: 1, eng: [0, 0, 0, 0], fan: [.12, .12, .12, .12], ash: [1 - brk, 0, 0, 0], ashHot: 1 - cool }, ground: 'jakarta', alt: 900, gx: 14000, cam: CAM([-1, -2.3, 15], [-1.4, -2.5, 13.8], [-.9, -2.75, 8.4], [-1.2, -2.75, 8.4], 40, 34)(u), flakes: brk, tags: [['colder air', V(0, -3, 9), [-240, -170], env(t, A('into colder air'), A('the melted ash'), .3, .3), 'ice'], ['ash hardens', V(-.9, -2.75, 8.4), [240, -150], env(t, A('the melted ash') + .4, A('and broke away'), .3, .3)], ['breaks away', V(-.9, -2.75, 8.4), [-240, 150], env(t, A('and broke away'), T.at13, .3, .3), 'hot']] }; });
sh(T.at13, (u, t) => ({ ...night, plane: 'Q', s: { eng: quadRun(t), fan: quadRun(t).map(r => .12 + .88 * r), exhaust: 1.4, engGlow: quadRun(t).map(r => r > 0 && r < 1 ? 1 : 0) }, ground: 'jakarta', alt: 700, gx: 11000, cam: CAM([22, -3, 40], [6, -5, 44], [0, -3, 6], [0, -3, 6], 40, 38)(u), hud: { alt: 13000, label: 'Flight 9 · 1982' }, tags: [['engine back!', V(3.2 * 1.35, -2.6 * 1.35, 6.2 * 1.35), [-240, -170], env(t, T.at13 + .7, T.landed, .3, .3), 'hot']] }));
sh(T.landed, (u, t) => { const td = T.landed + 2.6, k = seg(t, T.landed, td); return { ...night, plane: 'Q', s: { eng: [1, 1, 1, 1], gear: 1, exhaust: .6 }, rot: [.05, 0, 0], ground: 'jakarta', alt: lerp(70, 5.3, eo(k)), gx: -(lerp(-900, 0, k) + 55 * Math.max(t - td, 0)), cam: CAM([60, -3, 40], [30, -4, 50], [0, -2, 0], [10, -4, 0], 40, 38)(u), tags: [['Jakarta', V(600, -6, -40), [0, -150], env(t, T.landed + .5, A('everyone survived'), .3, .3)], ['everyone survived', V(0, 3, 0), [0, -220], env(t, A('everyone survived'), T.nights, .3, .3), 'hot']] }; });
sh(T.nights, (u, t) => ({ ...night, plane: null, ground: 'volcano', alt: 1900, gx: -2000, cam: CAM([-2600, 900, 6000], [-1800, 700, 4200], [500, -800, -3200], [500, -900, -3200], 40, 38)(u), ashOn: 1, tags: [['volcanic ash advisory centers', V(500, -100, -3200), [0, -200], env(t, A('special centers'), c(7) - .3, .3, .3), 'hot']] }));
// 08 — Why you can relax
sh(c(7), (u, t) => ({ ...day, env: 'sunset', plane: 'P', s: { ...allOff2, rat: 1, ctrlGlow: env(t, A('the controls still'), A('and the pilots'), .2, .3), wingGlow: env(t, A("it doesn't fall") + 1, A('the controls still'), .2, .3) }, rot: [-.06, 0, 0], cam: CAM([-40, 10, 40], [-16, 4, 46], [0, 0, 0], [4, -1, 0], 40, 36)(u), alt: 500, tags: [['it glides', V(0, -1, 9), [260, -170], env(t, A("it doesn't fall") + .8, A('the controls still'), .3, .3), 'hot'], ['controls work', V(-18, 1, -4), [-240, -170], env(t, A('the controls still'), A('and the pilots'), .3, .3)], ['pilots have a plan', V(18, .5, 0), [240, -150], env(t, A('and the pilots'), T.practice, .3, .3), 'hot']] }));
sh(T.practice, (u, t) => ({ env: 'lab', plane: null, labPos: true, simOn: 1, cam: CAM([24, 8, 80], [14, 6, 74], [0, 4, 60], [0, 4.2, 60], 40, 38)(u), tags: [['flight simulator', V(0, 7, 60), [260, -170], env(t, T.practice + .4, T.losing, .3, .3), 'hot']] }));
sh(T.losing, (u, t) => ({ ...day, env: 'sunset', plane: 'P', s: { eng: [1, 0], fan: [1, .2], engGlow: [env(t, A('a twin engine') , T.longFlights, .3, .3), 0] }, cam: CAM([30, -2, 44], [14, -2, 52], [0, -1, 0], [2, -1, 0], 40, 38)(u), alt: 500, tags: [['extremely rare', V(0, 3, 0), [-260, -170], env(t, A('is extremely rare') - .3, A('a twin engine'), .3, .3)], ['one engine is enough', V(3, -2.6, 5.6), [260, -170], env(t, A('a twin engine') + .5, T.longFlights, .3, .3), 'hot']] }));
sh(T.longFlights, (u, t) => ({ env: 'map', plane: null, cam: CAM([0, 9000, 6000], [0, 11000, 2600], [0, 0, 0], [0, 0, 0], 40, 40)(u), mapRings: seg(t, A('within reach') - .6, A('within reach') + .8), route: seg(t, T.longFlights + .5, A('even have to')), tags: [['always within reach of an airport', V(0, 0, -2600), [0, -170], env(t, A('within reach'), T.every, .3, .3), 'hot']] }));
// montage (quick recap cuts)
const recap = [[T.every, 'hudson'], [T.every + 1.4, 'gimli'], [T.every + 2.6, 'azores'], [T.every + 3.8, 'jakarta']];
sh(T.every, (u, t) => { const k = recap.filter(r => t >= r[0]).length - 1; const which = recap[Math.max(0, k)][1];
  if (which === 'hudson') return { ...day, plane: 'P', s: {}, ground: 'river', alt: 1.1, gx: -11800, people: 1, ferries: 1, cam: [[40, 18, -46], [0, -1, 0], 40] };
  if (which === 'gimli') return { ...day, plane: 'P', s: { gear: 1, noseCollapse: 1 }, rot: [-.05, 0, 0], ground: 'gimli', alt: 2.85, gx: -500, cam: [[34, 2, 24], [0, -2, 0], 40] };
  if (which === 'azores') return { ...pre, plane: 'P', s: { gear: 1 }, ground: 'island', alt: 23.95, gx: -900, cam: [[-30, 4, 26], [0, -1, 0], 40] };
  return { ...night, plane: 'Q', s: { eng: [1, 1, 1, 1], gear: 1 }, ground: 'jakarta', alt: 5.3, gx: -300, cam: [[40, 6, 50], [0, -1, 0], 40], tags: [['wings · backups · training', V(0, 4, 0), [0, -220], env(t, A('not because of luck'), T.nextTime, .3, .3), 'hot']] }; });
sh(T.every + 5, (u, t) => ({ ...day, env: 'sunset', plane: 'P', s: { ...allOff2, rat: 1 }, rot: [-.05, 0, 0], cam: CAM([-30, 4, 30], [-20, 2, 36], [0, 0, 0], [0, 0, 0], 40, 38)(u), alt: 500, tags: [['wings · backups · training', V(0, 4, 0), [0, -220], env(t, A('not because of luck'), T.nextTime, .3, .3), 'hot']] }));
sh(T.nextTime, (u, t) => ({ ...day, env: 'sunset', plane: 'P', s: { cut: env(t, A('even with every') , T.want, 1.0, .8) }, cam: CAM([20, 6, 40], [6, 3, 30], [2, 0, 0], [2, 0, 0], 40, 38)(u), alt: 500, shake: env(t, A('a bump'), A('a bump') + 1.2, .1, .5) * .6, speed: 1.3, tags: [['35,000 ft', V(0, 3, 0), [-260, -170], env(t, A('at thirty five'), A('remember'), .3, .3)]] }));
sh(T.want, (u, t) => ({ ...day, env: 'sunset', plane: 'P', s: {}, cam: CAM([30, 8, 50], [120, 60, 260], [0, 0, 0], [0, 0, 0], 40, 44)(u), alt: 500, tags: [['subscribe', V(0, 3, 0), [0, -200], env(t, A('subscribe') - .2, DUR, .3, .3), 'hot']] }));

S.sort((a, b) => a[0] - b[0]);
function shotAt(t) { let i = 0; while (i < S.length - 1 && t >= S[i + 1][0]) i++; const t0 = S[i][0], t1 = i < S.length - 1 ? S[i + 1][0] : DUR; return { st: S[i][1](seg(t, t0, t1), t, t1 - t0), t0, t1, i }; }
// sound events
EV.push({ t: 0, type: 'beats', T, CH });
T.noEng.forEach(x => EV.push({ t: x, type: 'powerdown' }));
for (const [t0] of S) if (t0 > .5) EV.push({ t: t0 - .05, type: 'whoosh' });
EV.push({ t: T.notWhat - .1, type: 'rewind' }, { t: T.swallow, type: 'thud' }, { t: T.swallow + .2, type: 'thud' }, { t: T.swallow + .3, type: 'powerdown' }, { t: T.threeHalf + 3.2, type: 'splash' }, { t: T.noseWheel + 1.0, type: 'scrape', dur: 4 }, { t: T.hard + .7, type: 'burst' },
  { t: c(6), type: 'rumble', dur: 6 }, { t: T.at13 + .6, type: 'spool' }, { t: T.at13 + 2.2, type: 'spool' }, { t: T.at13 + 3.2, type: 'spool' }, { t: T.at13 + 4.0, type: 'spool' }, { t: A('both engines went quiet') , type: 'powerdown' }, { t: T.oneStop + .2, type: 'powerdown' }, { t: A('then the other') + .1, type: 'powerdown' }, { t: T.whenMain + .6, type: 'clack' }, { t: T.most + 2.8, type: 'dive', dur: 3 }, { t: T.noEng[3] + .4, type: 'alarm', dur: 2.4 }, { t: A('both engines went quiet') + .8, type: 'alarm', dur: 2 });

// —— render ——
const tmp = new THREE.Vector3();
function toScreen(p) { tmp.copy(p).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, tmp.z]; }
const ENV = {
  day: { zen: '#4f86c6', hor: '#dfe9f2', fog: ['#cfdbe6', 2500, 26000], sun: 3.0, hemi: 1.0, exp: 1.0, cloud: '#ffffff', az: 35, el: 50 },
  sunset: { zen: '#3c5f9a', hor: '#f2b27a', fog: ['#e8b48a', 2500, 24000], sun: 2.6, hemi: .8, exp: 1.0, cloud: '#ffd9c0', az: -60, el: 14 },
  predawn: { zen: '#1d2c4c', hor: '#7d7fa0', fog: ['#4a5270', 1500, 18000], sun: 1.0, hemi: .7, exp: 1.25, cloud: '#9aa2bd', az: 200, el: 8 },
  night: { zen: '#060a16', hor: '#1a2238', fog: ['#10172a', 1500, 16000], sun: .55, hemi: .45, exp: 1.35, cloud: '#4a5570', az: -30, el: 40 },
  studio: { zen: '#0f1a2b', hor: '#2a3f5c', fog: null, sun: 2.2, hemi: .8, exp: 1.0, cloud: '#ffffff', az: 30, el: 50 },
  lab: { zen: '#9fb4c8', hor: '#eef2f5', fog: null, sun: 2.4, hemi: 1.0, exp: 1.0, cloud: '#ffffff', az: 30, el: 50 },
  map: { zen: '#4f86c6', hor: '#dfe9f2', fog: null, sun: 2.6, hemi: 1.0, exp: 1.0, cloud: '#ffffff', az: 30, el: 60 },
};
let lastT = 0;
function render(t) {
  const dt = Math.min(Math.max(t - lastT, 0), .1); lastT = t;
  const { st } = shotAt(t), E = ENV[st.env];
  // env
  sky.skyMat.uniforms.zen.value.set(E.zen); sky.skyMat.uniforms.hor.value.set(E.hor); sky.sun.intensity = E.sun; sky.hemi.intensity = E.hemi;
  scene.fog = E.fog ? new THREE.Fog(E.fog[0], E.fog[1], E.fog[2]) : null; renderer.toneMappingExposure = E.exp;
  stars.visible = st.env === 'night' || st.env === 'predawn'; stars.material.opacity = st.env === 'night' ? 1 : .4;
  // plane
  P.g.visible = st.plane === 'P'; Q.g.visible = st.plane === 'Q';
  const PL = st.plane === 'Q' ? Q : P;
  const r = st.rot || [0, 0, 0]; PL.g.rotation.set(r[2], r[1], r[0], 'YXZ'); PL.g.position.set(0, 0, 0);
  if (st.plane) posePlane(PL, st.s || {}, dt, t);
  wingPeople.forEach(m => m.visible = !!st.people && st.plane === 'P');
  (P.cabin.visible || Q.cabin.visible) && 0;
  // ground
  GROUND.visible = !!st.ground; for (const k in SET) if (SET[k].isGroup) SET[k].visible = k === st.ground;
  if (!st.ground && st.env !== 'lab' && st.env !== 'map') { GROUND.visible = true; SET.fields.visible = st.env !== 'predawn'; SET.ocean.visible = st.env === 'predawn'; }
  if (st.env === 'night' && !st.ground) { SET.fields.visible = false; }
  GROUND.position.set(st.gx || 0, -(st.alt ?? 500), st.gz || 0);
  if (SET.ferries) SET.ferries.forEach((f, i) => { const k = st.ferries || 0; f.position.set(11800 + [90, -70, 150][i] - (1 - k) * [500, 600, 800][i], .8, [-60, 75, -45][i] - (1 - k) * [-300, 400, 0][i]); f.rotation.y = [.3, -.5, 1.4][i]; f.visible = k > 0; });
  // volcano ash column + lava flicker
  if (SET.ash) SET.ash.forEach(s => { const { u, a, r: rr } = s.userData; const h = u * 2300; s.position.set(2500 - u * u * 2600 + Math.cos(a) * 200 * u, 1500 + h, -3200 + u * 2900 + Math.sin(a) * 300 * u); s.scale.setScalar(300 + u * 1400 + rr * 300); s.material.opacity = .85 * (st.ashOn ? 1 : 0); s.material.rotation = a + t * .05; });
  if (SET.lava) SET.lava.intensity = 4e6 * (.8 + .2 * Math.sin(t * 7));
  // clouds
  const sp = (st.speed || 1) * 140, showCl = st.clouds !== false && st.env !== 'lab' && st.env !== 'map' && (st.alt ?? 500) > 250 && st.ground !== 'river';
  clouds.forEach(cl => { const d = cl.userData; cl.visible = showCl && (!d.deck || (st.alt ?? 500) > 400); if (!cl.visible) return;
    const x = ((d.x - t * sp * (d.deck ? .4 : 1)) % 8000 + 8000) % 8000 - 4000; cl.position.set(x, d.deck ? -(st.alt ?? 500) + 360 + d.y * .2 : d.y, d.z); cl.scale.setScalar(d.s); cl.material.color.set(E.cloud); cl.material.opacity = d.deck ? .85 : .55; });
  // birds
  birds.visible = !!st.birds; if (st.birds) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const R = mulberry(9); for (let i = 0; i < 60; i++) { const ox = (R() - .5) * 40, oy = (R() - .5) * 14, oz = (R() - .5) * 30; const fl = .3 + .7 * Math.abs(Math.sin(t * 9 + i)); const sc = st.birds.small ? .7 : 1;
    m4.compose(V(st.birds.x + ox * (st.birds.small ? .2 : 1), st.birds.y + oy * (st.birds.small ? .15 : 1), st.birds.z + oz * (st.birds.small ? .1 : 1)), q.setFromEuler(new THREE.Euler(0, Math.PI, 0)), V(sc, 1, sc * fl)); birds.setMatrixAt(i, m4); } birds.instanceMatrix.needsUpdate = true; }
  // lab / map
  lab.visible = !!st.labPos; foil.visible = !!st.flow; sim.visible = !!st.simOn; map.visible = st.env === 'map';
  if (st.simOn) { const cab = sim.userData.cab; cab.rotation.set(Math.sin(t * 1.3) * .12, 0, Math.sin(t * .9) * .1); cab.position.y = 4.2 + Math.sin(t * 1.7) * .3; cab.updateMatrixWorld(); sim.userData.legs.forEach(([l, i]) => { const a = i / 6 * 6.28; const top = V(Math.cos(a) * 1.8, -1.7, Math.sin(a) * 1.8).applyMatrix4(cab.matrix); const bot = V(Math.cos(a + .5) * 3.5, 0, Math.sin(a + .5) * 3.5); const d = top.clone().sub(bot); l.position.copy(bot).addScaledVector(d, .5); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); l.scale.set(1, d.length(), 1); }); }
  if (map.visible) { map.userData.rings.forEach(([r2, d]) => { r2.material.opacity = .9 * (st.mapRings || 0); d.material.opacity = .12 * (st.mapRings || 0); }); }
  // particles
  let n = 0, n2 = 0; const put = (x, y, z) => { if (n < NP) { pPos[n * 3] = x; pPos[n * 3 + 1] = y; pPos[n * 3 + 2] = z; n++; } }, put2 = (x, y, z) => { if (n2 < NP) { pPos2[n2 * 3] = x; pPos2[n2 * 3 + 1] = y; pPos2[n2 * 3 + 2] = z; n2++; } };
  parts.material.size = .25; parts.material.color.set('#9fd4ff'); parts2.material.size = .25; parts2.material.color.set('#ffffff'); parts2.material.opacity = 1; parts.material.opacity = 1;
  const engW = i => PL.engines[i].e.getWorldPosition(new THREE.Vector3());
  if (st.flow) { parts.material.size = .45; for (let i = 0; i < 1600; i++) { const R = mulberry(i + 1); const y0 = ((i % 16) - 7.5) * .8 + (i % 16 < 8 ? -.2 : .5), ph = Math.floor(i / 16) / 100 + R() * .004; const x = 14 - ((t * 9 + ph * 30) % 30); const k = clamp((5 - x) / 10); const bump = Math.exp(-((x - 0) ** 2) / 30) * (y0 > 0 ? 1.4 : -.3) * Math.exp(-Math.abs(y0) / 6); const down = -(st.down || 0) * 3.2 * ss1(clamp((-x + 2) / 10)) * Math.exp(-Math.abs(y0) / 8); put(LAB.x + x, LAB.y + y0 + bump + down, LAB.z + 1.5 + ((i % 3) - 1) * 1.2); } }
  if (st.windmill || st.ashIn) { const e = engW(0); const ash = !!st.ashIn; if (ash) { parts.material.color.set('#c8b8a8'); parts.material.size = .09; parts.material.opacity = .9; } else parts.material.size = .12;
    for (let i = 0; i < 900; i++) { const R = mulberry(i + 7); const a = R() * 6.28, rr = Math.sqrt(R()) * .95 * (PL.S); const ph = (t * (ash ? 1.2 : 2.2) + R()) % 1; const x = lerp(14, -6, ph) * PL.S * .5; put(e.x + x, e.y + Math.cos(a) * rr * (x > 0 ? 1 + x * .04 : .55), e.z + Math.sin(a) * rr * (x > 0 ? 1 + x * .04 : .55)); } }
  if (st.flakes) { const e = engW(0); parts2.material.color.set('#5a5048'); parts2.material.size = .14; for (let i = 0; i < 300; i++) { const R = mulberry(i + 99); const k = clamp(st.flakes * 1.4 - R() * .4); if (k <= 0) continue; const a = R() * 6.28; put2(e.x - 3.1 * PL.S - k * 14 * R(), e.y + Math.cos(a) * (.6 + k * 2 * R()), e.z + Math.sin(a) * (.6 + k * 2 * R())); } }
  if (st.spray) { parts2.material.size = .9; for (let i = 0; i < 1500; i++) { const R = mulberry(i + 3); const x = -16 + R() * 26, s = R() > .5 ? 1 : -1, ph = (t * 1.3 + R()) % 1; put2(x - ph * 8, -1.2 + Math.sin(ph * 3.14) * (2 + R() * 4) * st.spray, s * (2 + ph * 10 * R()) ); } }
  if (st.smoke) { parts2.material.color.set('#7c7670'); parts2.material.size = .8; parts2.material.opacity = .6; for (let j = 0; j < 2; j++) { const e = engW(j); for (let i = 0; i < 300; i++) { const R = mulberry(i + j * 1000); const ph = (t * .8 + R()) % 1; put2(e.x - 2.5 - ph * 30, e.y + (R() - .5) * ph * 4, e.z + (R() - .5) * ph * 4); } } }
  if (st.sparks) { parts.material.color.set('#ffb35a'); parts.material.size = .35; for (let i = 0; i < 500; i++) { const R = mulberry(i + 5); const ph = (t * 2 + R()) % 1; put(15.5 - ph * 10, -2.8 + Math.sin(ph * 3) * R() * 1.5, (R() - .5) * ph * 6); } }
  if (st.burst) { parts2.material.color.set('#d0d0d0'); parts2.material.size = 1.2; parts2.material.opacity = .5; for (let i = 0; i < 400; i++) { const R = mulberry(i + 77); const ph = (t * .9 + R()) % 1; put2(.2 - ph * 25, -3.8 + ph * R() * 3 * st.burst, (R() > .5 ? 3.6 : -3.6) + (R() - .5) * ph * 5); } }
  if (st.leak) { const e = engW(1); parts.material.color.set('#ffd27a'); parts.material.size = .1; for (let i = 0; i < 600; i++) { const R = mulberry(i + 55); const ph = (t * 1.6 + R()) % 1; put(e.x - 1.6 - ph * 8, e.y + .9 - ph * ph * 3 * st.leak - R() * .2, e.z + (R() - .5) * .5 * ph); } }
  pG.setDrawRange(0, n); pG.attributes.position.needsUpdate = true; parts.visible = n > 0; pG2.setDrawRange(0, n2); pG2.attributes.position.needsUpdate = true; parts2.visible = n2 > 0;
  // arrows + beams
  ARW.forEach(a => a.visible = false); beams.forEach(b => b.visible = false);
  if (st.flow) { setArrow(ARW[0], V(LAB.x, LAB.y + 1, LAB.z), V(0, 1, 0), 2 + 5 * (st.lift || 0), st.lift || 0, 2.2); setArrow(ARW[2], V(LAB.x - 9, LAB.y - .5, LAB.z), V(-.3, -1, 0), 4 * (st.down || 0) + .1, st.down || 0, 1.5); }
  if (st.thrust) { for (const j of [0, 1]) { const e = engW(j); setArrow(ARW[j], e.clone().add(V(3, 0, 0)), V(1, 0, 0), 5 * st.thrust, st.thrust, .9); } }
  if (st.glideLine) { const B = V(10500, -700, 0); setBeam(beams[0], V(0, 0, 0), V(0, 0, 0).lerp(B, st.glideLine), 14, 1); setBeam(beams[1], V(0, 0, 0), V(0, -700, 0), 6, .9 * st.glideLine, '#ffffff'); }
  if (st.wire) { const e = engW(0); setBeam(beams[0], e.clone().add(V(-1.6, -.75, 0)), V(16, -1, 0), .06, st.wire, '#ffb36b'); }
  if (st.wireApu) { setBeam(beams[0], V(-17.8, .25, 0), V(17, .2, 0), .08, st.wireApu, '#ffb36b'); }
  if (st.dist) { setBeam(beams[0], V(0, -560, 0), V(13400, -560 , 0), 12, st.dist, '#ffffff'); }
  if (st.route) { const B = MAP.clone().add(V(-3700, 60, 200)), C = MAP.clone().add(V(300, 60, 900)), D = MAP.clone().add(V(3700, 60, -300)); const k = st.route * 2; setBeam(beams[0], B, B.clone().lerp(C, clamp(k)), 40, 1); if (k > 1) setBeam(beams[1], C, C.clone().lerp(D, clamp(k - 1)), 40, 1, '#ff8a2a'); }
  // camera
  let C = st.cam; if (TCAM) C = [TCAM.slice(0, 3), TCAM.slice(3, 6), TCAM[6]];
  const off = st.labPos ? LAB : st.env === 'map' ? MAP : V(0, 0, 0);
  const sk = st.shake || 0; const shake = V(Math.sin(t * 31) * sk, Math.sin(t * 27 + 1) * sk, Math.sin(t * 23 + 2) * sk * .5);
  camera.position.set(...C[0]).add(off).add(shake); camera.lookAt(V(...C[1]).add(off)); camera.fov = C[2]; camera.updateProjectionMatrix();
  const dist = camera.position.distanceTo(V(...C[1]).add(off));
  clouds.forEach(cl => { if (cl.visible && cl.position.distanceTo(camera.position) < cl.scale.x * .9) cl.visible = false; });
  sky.dome.position.copy(camera.position); stars.position.copy(camera.position);
  sky.aim(V(...C[1]).add(off), Math.min(400, Math.max(30, dist * .8)), E.az, E.el);
  sky.sun.shadow.camera.far = Math.max(90, dist * 3);
  fillL.position.copy(camera.position); fillL.intensity = st.env === 'night' ? 30 : 0; fillL.distance = 200;
  post.dof.focus = dist; post.dof.aper = dist < 20 ? .4 : .9; post.dof.maxCoc = 4;
  post.composer.render();
  // overlay
  OV.clear();
  if (st.tint) { OV.g.save(); OV.g.fillStyle = (st.tintCol || 'rgba(170,20,10,') + st.tint + ')'; OV.g.fillRect(0, 0, W, H); OV.g.restore(); }
  if (st.rewind) { OV.g.save(); OV.g.globalAlpha = st.rewind * .5; OV.g.fillStyle = '#fff'; for (let y = 0; y < H; y += 6) OV.g.fillRect(0, y + (t * 900 % 6), W, 1); OV.g.restore(); }
  if (!CLEAN) {
    drawHud(st, t); diagrams(st, t); tags(st, t); chapterCard(t);
    if (st.quote) quote(st.quote);
    OV.caption(CAP, t);
  }
  const cuts = S.map(s => s[0]).filter(x => x > .5); const ct = cuts.find(x => t >= x && t < x + .06); OV.flash(ct ? .12 : 0);
  if (st.flash) OV.flash(st.flash);
}
const ss1 = x => x * x * (3 - 2 * x);
// —— overlay helpers ——
const HOT = { bg: 'rgba(200,80,10,.9)' }, RED = { bg: 'rgba(170,25,20,.9)' }, ICE = { bg: 'rgba(40,110,170,.9)' };
function tags(st, t) {
  for (const [text, p, off, a, kind] of st.tags || []) { if (!(a > 0)) continue; const s = toScreen(p); if (s[2] > 1) continue; const hw = text.length * 9 + 30;
    OV.tag(text, clamp(s[0] + off[0], hw + 20, W - hw - 20), clamp(s[1] + off[1], 60, H * .72), s[0], s[1], a, kind === 'hot' ? HOT : kind === 'red' ? RED : kind === 'ice' ? ICE : {}); }
}
function drawHud(st, t) {
  const h = st.hud; if (!h) return; const g = OV.g; g.save(); g.font = '700 26px Figtree'; g.textBaseline = 'top';
  let y = 46; const x = 52;
  const box = (label, val, warn) => { g.fillStyle = warn ? 'rgba(170,25,20,.85)' : 'rgba(18,20,26,.72)'; g.beginPath(); g.roundRect(x, y, 300, 70, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 18px Figtree'; g.fillText(label, x + 18, y + 10); g.fillStyle = '#fff'; g.font = '800 32px Figtree'; g.fillText(val, x + 18, y + 31); y += 82; };
  if (h.label) { g.fillStyle = 'rgba(255,154,60,1)'; g.font = '800 22px Figtree'; g.fillText(h.label.toUpperCase(), x + 4, y); y += 36; }
  if (h.alt != null) box('ALTITUDE', h.alt.toLocaleString('en-US') + ' ft', h.warn);
  if (h.timer != null) { const s = Math.max(0, h.timer * (h.timerScale || 1)); box('NO ENGINES FOR', Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), false); }
  if (h.warn) { g.fillStyle = 'rgba(255,80,60,' + (.6 + .4 * Math.sin(t * 12)) + ')'; g.font = '800 24px Figtree'; g.fillText('⚠ ALL ENGINES OUT', x + 4, y); }
  g.restore();
}
function diagrams(st, t) {
  const g = OV.g;
  if (st.ratio) { const a = toScreen(V(0, 0, 0)), b = toScreen(V(60, 0, 0)), cpt = toScreen(V(60, -4, 0)); const k = eio(st.ratio); g.save(); g.lineWidth = 5; g.setLineDash([14, 10]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); g.stroke();
    g.setLineDash([]); g.strokeStyle = '#ff9a3c'; g.lineWidth = 7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], cpt[0], k), lerp(a[1], cpt[1], k)); g.stroke();
    if (k > .95) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(cpt[0], cpt[1]); g.stroke(); g.font = '800 40px Figtree'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.fillText('15 ft forward', (a[0] + b[0]) / 2, a[1] - 30); g.textAlign = 'left'; g.fillStyle = '#ff9a3c'; g.fillText('1 ft down', b[0] + 20, (b[1] + cpt[1]) / 2 + 12); }
    g.restore(); }
  if (st.kg || st.lb) { g.save(); g.font = '800 120px Figtree'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.globalAlpha = st.kg || 0; g.fillStyle = '#fff'; g.fillText('kg', W * .36, H * .38); g.globalAlpha = st.lb || 0; g.fillStyle = '#ff5a3a'; g.fillText('≠  lb', W * .56, H * .38); g.restore(); }
}
function quote(a) { const g = OV.g; g.save(); g.globalAlpha = a; g.font = 'italic 700 44px Figtree'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14; g.fillText('“We have a small problem.', W / 2, H * .2); g.fillStyle = '#ff9a3c'; g.fillText('All four engines have stopped.”', W / 2, H * .2 + 56); g.font = '700 24px Figtree'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('— Captain Eric Moody, British Airways Flight 9', W / 2, H * .2 + 104); g.restore(); }
const CHN = ['The Silence', 'Every Airliner Is a Glider', 'What Still Works', 'Miracle on the Hudson', 'The Gimli Glider', 'The Longest Glide', 'Back to Java', 'Why You Can Relax'];
function chapterCard(t) { for (let k = 1; k < 8; k++) { const a = env(t, c(k) - .1, c(k) + 3.2, .3, .6); if (a <= 0) continue; const g = OV.g; g.save(); g.globalAlpha = a; g.textAlign = 'right'; g.font = '800 22px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText('CHAPTER ' + (k + 1), W - 56, 66); g.font = '800 40px Figtree'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12; g.fillText(CHN[k], W - 56, 112); g.restore(); } }

const Q0 = QS, P0 = +(Q0.get('p0') || 0), P1d = Q0.has('p1') ? +Q0.get('p1') : DUR;
window.DUR = P1d - P0; window.EV = P0 === 0 && P1d === DUR ? EV : []; window.render = t => render(t + P0); window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t + P0); return OV.texts.slice(); };
window.DBG = { camera, scene, T, S };
window.READY = true;
