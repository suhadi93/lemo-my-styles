// What Really Happens If the Power Grid Goes Down — Bedah 3D long-form (1920×1080, 30 fps). Parts: ?p0=&p1= (film seconds)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, env, mulberry } from '/core/lib.js';
import { makeTextures, makeSky, mat } from './world.js';
import { makeMannequin, POSE, applyPose as AP0, blendPose, walkPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, CH, at } from './story.js';
import { M, makeGround, makeCity, makeTower, makeLineRun, catPts, wire, makeTransformer, makeSubstation, makePlant, makeTurbine, makeSolar, makeDam, makeTrees, makeControlRoom, makeGasStation, makePipeline, makeCellTower, makeWaterTower, makeHospital, makeFridge, makeServerRoom, makeTrailer, ARMS } from './grid.js';
const applyPose = (m, p) => AP0(m, blendPose(p, p, 0));
const QS = new URLSearchParams(location.search), TCAM = QS.get('tcam')?.split(',').map(Number), CLEAN = QS.has('clean');
const W = innerWidth, H = innerHeight;
await document.fonts.load('800 60px Figtree'); await document.fonts.load('700 30px Figtree'); await document.fonts.load('900 60px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .1, 60000);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .5, aoThickness: .6, aoScale: 1.2, aoAmt: .35 });
post.bloom.strength = .7; post.bloom.threshold = .85; post.bloom.radius = .55; post.vig.uniforms.amt.value = .38;
makeTextures();
const sky = makeSky(scene, renderer); sky.dome.scale.setScalar(150);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const dotT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

// —— world (fixed layout, metres) ——
const GND = makeGround(); scene.add(GND.g);
const CITY = makeCity(); scene.add(CITY.g);
const SUBP = V(-760, 0, -260); const SUB = makeSubstation(); SUB.g.position.copy(SUBP); SUB.g.rotation.y = .3; scene.add(SUB.g);
const PLP = V(-2300, 0, -1000); const PLANT = makePlant(); PLANT.g.position.copy(PLP); PLANT.g.rotation.y = .5; scene.add(PLANT.g);
const wireM = mat('#2a2c30', { roughness: .6, metalness: .5 });
const pathA = [V(-2150, 0, -880), V(-1880, 0, -770), V(-1610, 0, -660), V(-1340, 0, -540), V(-1070, 0, -430), V(-830, 0, -330)];
const RUNA = makeLineRun(pathA, wireM); scene.add(RUNA.g);
const pathB = [V(-690, 0, -190), V(-560, 0, -110), V(-430, 0, -30)]; const RUNB = makeLineRun(pathB, wireM, 6); scene.add(RUNB.g);
const WIND = Array.from({ length: 5 }, (_, i) => { const t = makeTurbine(); t.g.position.set(-1900 + i * 140, 0, 900 + (i % 2) * 90); t.g.rotation.y = .4; scene.add(t.g); return t; });
const SOLAR = makeSolar(14); SOLAR.position.set(-1500, 0, -1700); scene.add(SOLAR);
const DAMP = V(-4200, 0, 700); const DAM = makeDam(); DAM.g.position.copy(DAMP); DAM.g.rotation.y = .9; scene.add(DAM.g);
const pathD = [V(-4050, 0, 620), V(-3700, 0, 380), V(-3350, 0, 140), V(-3000, 0, -100), V(-2650, 0, -340), V(-2400, 0, -560)]; const RUND = makeLineRun(pathD, wireM); scene.add(RUND.g);
const GASP = V(760, 0, 340); const GAS = makeGasStation(); GAS.g.position.copy(GASP); GAS.g.rotation.y = -.4; scene.add(GAS.g);
const CELLP = V(660, 0, -320); const CELL = makeCellTower(); CELL.g.position.copy(CELLP); scene.add(CELL.g);
const WTP = V(-470, 0, 560); const WT = makeWaterTower(); WT.position.copy(WTP); scene.add(WT);
const HOSP = V(520, 0, -700); const HOS = makeHospital(); HOS.g.position.copy(HOSP); HOS.g.rotation.y = -.3; scene.add(HOS.g);
const TREES0 = makeTrees(260, [-1400, 1400, 650, 1600], 4); scene.add(TREES0.g);
// Ohio line (2003): own wires so they can sag, glow and trip
const OH = V(6000, 0, 0); const pathO = [V(6000, 0, -900), V(6000, 0, -600), V(6000, 0, -300), V(6000, 0, 0), V(6000, 0, 300), V(6000, 0, 600)];
const ohM = Array.from({ length: 5 }, () => mat('#2a2c30', { roughness: .6, metalness: .5, emissive: '#000000' }));
const OHT = pathO.map((p, i) => { const t = makeTower(); t.position.copy(p); t.rotation.y = Math.PI / 2; scene.add(t); return t; });
const OHW = []; scene.updateMatrixWorld(true);
for (let i = 0; i < pathO.length - 1; i++) for (let k = 0; k < 6; k++) { const [x, y] = ARMS[k]; const A0 = OHT[i].localToWorld(V(x, y - 3.2, 0)), B0 = OHT[i + 1].localToWorld(V(x, y - 3.2, 0)); const o = wire(A0, B0, 9, .22, ohM[i]); scene.add(o); OHW.push({ A: A0, B: B0, o, i, k, sag: 9 }); }
const OHTREE = makeTrees(140, [5940, 6060, -260, -60], 9); scene.add(OHTREE.g);
const OHTREE2 = makeTrees(500, [5600, 6400, -1200, 900], 12); scene.add(OHTREE2.g);
// pipeline (Colonial)
const PIPP = V(3000, 0, -3200); const PIPE = makePipeline(3000); PIPE.g.position.copy(PIPP); scene.add(PIPE.g);
// traffic light at a crossing
const TL = new THREE.Group(); { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 7, 8), M.dark); pole.position.y = 3.5; TL.add(pole); const box = new THREE.Mesh(new THREE.BoxGeometry(.8, 2.4, .7), M.black); box.position.set(0, 7.2, 0); TL.add(box); TL.userData.l = ['#ff3a2a', '#ffc23a', '#3aff7a'].map((c2, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.28, 16), new THREE.MeshBasicMaterial({ color: c2, toneMapped: false })); m.position.set(0, 7.9 - i * .7, .36); TL.add(m); return m; }); }
TL.position.set(146, 0, 146); scene.add(TL);
// worker (Ukraine)
const worker = makeMannequin({ shirt: '#ff7a1a', pants: '#2e2f36' }); applyPose(worker, POSE.stand); scene.add(worker); worker.visible = false;
const scaleMan = makeMannequin({ shirt: '#ff7a1a', pants: '#2e2f36' }); applyPose(scaleMan, POSE.stand); scene.add(scaleMan); scaleMan.visible = false;
// interiors (far above the world)
const CTRLP = V(0, 20000, 0); const CTRL = makeControlRoom(); CTRL.g.position.copy(CTRLP); scene.add(CTRL.g);
const SRVP = V(0, 21000, 0); const SRV = makeServerRoom(); SRV.g.position.copy(SRVP); scene.add(SRV.g);
const KITP = V(0, 22000, 0); const KIT = new THREE.Group(); KIT.position.copy(KITP); scene.add(KIT);
const FRIDGE = makeFridge(); KIT.add(FRIDGE.g);
{ const wm = mat('#d9d2c4', { roughness: .9 }); const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat('#8a7a66', { roughness: .8 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; KIT.add(fl); const bw = new THREE.Mesh(new THREE.BoxGeometry(14, 6, .2), wm); bw.position.set(0, 3, -.6); KIT.add(bw); const cn = new THREE.Mesh(new THREE.BoxGeometry(3, .9, .7), mat('#5a4636')); cn.position.set(-2.2, .45, -.2); KIT.add(cn); const ct = new THREE.Mesh(new THREE.BoxGeometry(3.1, .06, .75), mat('#e8e2d6')); ct.position.set(-2.2, .93, -.2); KIT.add(ct); }
const kitL = new THREE.PointLight('#ffe8c8', 0, 12, 1.4); kitL.position.set(0, 4, 3); KIT.add(kitL);
const STUP = V(0, 23000, 0); const STU = new THREE.Group(); STU.position.copy(STUP); scene.add(STU);
const XF = makeTransformer(1); STU.add(XF); const TRL = makeTrailer(); TRL.position.set(0, 0, 0); STU.add(TRL);
{ const fl = new THREE.Mesh(new THREE.CircleGeometry(160, 48), mat('#4a4e55', { roughness: .9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; STU.add(fl); }
const stuL = new THREE.PointLight('#ffffff', 0, 200, 1.2); stuL.position.set(10, 30, 20); STU.add(stuL);

// —— effects ——
const NP = 5000;
function pts(col, add, size = 1) { const g = new THREE.BufferGeometry(), a = new Float32Array(NP * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotT, size, transparent: true, depthWrite: false, color: col, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !add, fog: !add })); p.frustumCulled = false; scene.add(p); return { p, g, a, n: 0 }; }
const PS = pts('#e8edf2', false), PF = pts('#ffb35a', true), PC = pts('#7fe3ff', true), PSN = pts('#ffffff', false), PK = pts('#8d9096', false), PD = pts('#140f08', false);
const flares = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: '#ffd28a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); scene.add(s); return s; });
const ringM = new THREE.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false });
const rings = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 6, 96), ringM.clone()); scene.add(r); return r; });
const markers = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: '#ff2a1a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); scene.add(s); return s; });
// span point caches for power-flow pulses
const SP = { A: RUNA.spans.map(s => catPts(s.A, s.B, 9, 30)), B: RUNB.spans.map(s => catPts(s.A, s.B, 6, 30)), D: RUND.spans.map(s => catPts(s.A, s.B, 9, 30)) };

// —— timeline ——
const c = k => CH[k][0], A = (p, k = 0) => at(p, k), AE = (p, k = 0) => at(p, k, true);
const EV = [];
const CAM = (p0, p1, l0, l1, f0 = 40, f1) => u => { const e = eio(u); return [p0.map((x, i) => lerp(x, p1[i], e)), l0.map((x, i) => lerp(x, l1[i], e)), lerp(f0, f1 ?? f0, e)]; };
const orbit = (r, h, a0, a1, l = [0, 0, 0], f = 40) => u => { const a = lerp(a0, a1, eio(u)); return [[l[0] + Math.sin(a) * r, l[1] + h, l[2] + Math.cos(a) * r], l, f]; };
const add = (a, b) => a.map((x, i) => x + b[i]);
const S = []; const sh = (t0, fn) => S.push([t0, fn]);
const P3 = v => [v.x, v.y, v.z];
const CT = P3(CTRLP), SV = P3(SRVP), KT = P3(KITP), ST = P3(STUP), SB = P3(SUBP), PL = P3(PLP), GS = P3(GASP), DM = P3(DAMP), OHp = P3(OH);
const ctrlCam = (p0, p1, l0, l1, f = 40) => CAM(add(CT, p0), add(CT, p1), add(CT, l0), add(CT, l1), f);
const NEXT = ['', 'The biggest machine on Earth', 'How one tree blacked out 50 million', 'What fails first', 'Hackers inside the control room', 'One stolen password', 'Bullets, not code', 'Already inside', 'Turning the lights back on', 'Why the lights stay on'];
const CHN = ['Five Minutes', 'The Biggest Machine on Earth', 'One Tree, Fifty Million People', 'What Fails First', 'The Hackers in the Control Room', 'One Password', 'Bullets, Not Code', 'Already Inside', 'Turning the Lights Back On', 'Why the Lights Stay On'];
const lit = (v) => Array.from({ length: 8 }, () => v);
const roll = (t, t0, rate = 1.2, base = 1) => Array.from({ length: 8 }, (_, i) => base * (seg(t, t0 + i / rate * .5, t0 + i / rate * .5 + .25) > .5 ? 0 : 1));
const upOne = (t, t0, dt = .8) => Array.from({ length: 8 }, (_, i) => seg(t, t0 + i * dt, t0 + i * dt + .3));
const winter = { env: 'winter', snow: 1, snowGround: 1 };

// ===== 1. FIVE MINUTES =====
const t2 = A("that's how close");
sh(0, (u, t) => ({ ...winter, city: lit(1), cam: CAM([520, 260, 900], [420, 180, 700], [0, 40, 0], [0, 60, 0], 40)(u), big: { text: 'LESS THAN 5 MINUTES', sub: 'from a blackout lasting months', a: env(t, .5, A('came to a blackout'), .3, .3), y: .38 } }));
// flash-forward montage
sh(A('came to a blackout'), (u, t) => ({ env: 'night', city: roll(t, A('came to a blackout') + .2, 3), cam: CAM([300, 420, 600], [240, 380, 520], [0, 0, 0], [0, 0, 0], 44)(u), shake: .6 }));
sh(A('that could have'), (u, t) => ({ env: 'night', focus: SB, sub: { spark: [0, 1, 2], t0: A('that could have') + .1 }, cam: CAM([60, 40, 90], [50, 34, 70], [0, 8, 0], [0, 8, 0], 40)(u), flash: env(t, A('that could have') + .1, A('that could have') + .4, .05, .2) * .5 }));
sh(A('for months'), (u, t) => ({ env: 'room', ctrl: { mode: 'alarm' }, cam: ctrlCam([6, 4.5, 6], [4, 4.2, 4], [0, 4, -8], [0, 4, -9], 42)(u), alarm: 1 }));
const tFeb = A('february fifteenth');
sh(tFeb, (u, t) => ({ ...winter, focus: PL, steam: 1 - seg(t, A('power plants are failing'), A('power plants are failing') + 3) * .8, hud: { label: 'Texas · February 15, 2021' }, cam: orbit(620, 160, .9, 1.3, [0, 40, 0], 42)(u), tags: [['frozen equipment', V(-60, 60, 30), [-160, -120], env(t, A('a winter storm'), DUR, .3, .2), 'ice'], ['plants failing', V(90, 120, -40), [180, -100], env(t, A('power plants are failing'), DUR, .3, .2), 'red']] }));
sh(A('and the grid starts'), (u, t) => ({ ...winter, focus: P3(pathA[2]), flow: { run: 'A', a: 1, col: 'hot' }, lineShake: 1, cam: CAM([120, 50, 160], [100, 44, 130], [0, 40, 0], [0, 42, 0], 38)(u), pill: ['Not the wires…', '', env(t, A('not the wires'), A('the frequency') + .1, .2, .2)], freq: { v: 59.9 - .1 * u, a: 1 } }));
sh(A('the heartbeat'), (u, t) => ({ ...winter, city: lit(1), cam: CAM([900, 500, 1400], [700, 400, 1100], [0, 0, 0], [0, 0, 0], 40)(u), freqBig: { v: 60 - .7 * seg(t, A('now it is falling'), A('now it is falling') + 2.4), a: env(t, A('the heartbeat'), A('operators have'), .3, .3) } }));
sh(A('operators have'), (u, t) => ({ env: 'room', ctrl: { mode: 'shed', k: seg(t, A('they cut power'), A('they cut power') + .6) }, alarm: 1, cam: ctrlCam([2.5, 3.8, 2], [1.6, 3.6, .6], [0, 3.6, -4.2], [0, 3.6, -4.2], 38)(u) }));
sh(A('they cut power'), (u, t) => ({ ...winter, city: roll(t, A('they cut power') + .3, 2.5), cam: CAM([600, 900, 600], [500, 820, 500], [0, 0, 0], [0, 0, 0], 44)(u), pill: ['ON PURPOSE', 'red', env(t, A('on purpose'), DUR, .2, .2)], counter: ['Homes & businesses dark', fmt(4.5e6 * seg(t, A('they cut power'), A('they cut power') + 4)), 1] }));
const tQ = A('so what really happens');
sh(tQ, (u, t) => ({ env: 'night', city: lit(.15), cam: orbit(1500, 520, 0, .5, [0, 0, 0], 40)(u), checks: [['What fails first?', A('what fails first')], ['Can hackers switch off a city?', A('can hackers')], ['Why can one machine take years to replace?', A('and why is one')]] }));
sh(A('to find out'), (u, t) => ({ env: 'day', city: lit(0), flow: { run: 'ALL', a: 1 }, cam: CAM([-200, 700, 1800], [600, 2600, 3600], [-1200, 0, -300], [-1400, 0, -400], 40)(u), pill: ['The biggest machine ever built', '', env(t, A('the biggest machine'), DUR, .3, .2)] }));

// ===== 2. THE BIGGEST MACHINE =====
sh(c(1), (u, t) => ({ env: 'day', city: lit(0), flow: { run: 'ALL', a: 1 }, cam: CAM([180, 14, 180], [1600, 1600, 2800], [140, 10, 120], [-800, 0, -300], 40)(u), pill: ['thousands of km wide', '', env(t, A('thousands of kilometers'), DUR, .3, .2)] }));
const tPl = A('it starts at power plants');
sh(tPl, (u, t) => ({ env: 'day', focus: PL, steam: 1, cam: orbit(520, 140, 1.1, 1.5, [0, 40, 0], 40)(u), tags: [['gas · coal · nuclear', V(0, 90, 0), [0, -170], env(t, A('gas coal'), DUR, .2, .1), 'hot']] }));
sh(A('wind'), (u, t) => ({ env: 'day', wind: 1, cam: CAM([-1700, 60, 560], [-1650, 70, 600], [-1750, 90, 900], [-1700, 90, 900], 44)(u), tags: [['wind', V(-1760, 140, 900), [0, -120], env(t, A('wind'), DUR, .15, .1), 'ok']] }));
sh(A('solar'), (u, t) => ({ env: 'day', cam: CAM([-1600, 60, -1500], [-1560, 50, -1530], [-1350, 0, -1600], [-1350, 0, -1620], 44)(u), tags: [['solar', V(-1360, 10, -1640), [0, -150], env(t, A('solar'), DUR, .15, .1), 'hot']] }));
sh(A('and hydro'), (u, t) => ({ env: 'day', focus: DM, cam: CAM([300, 120, 420], [260, 110, 380], [0, 40, 0], [0, 40, 0], 44)(u), tags: [['hydro', V(0, 82, 0), [0, -130], env(t, A('and hydro'), DUR, .15, .1), 'ice']] }));
sh(A('their electricity is pushed'), (u, t) => ({ env: 'day', flow: { run: 'A', a: 1 }, cam: CAM(add(P3(pathA[3]), [160, 80, 220]), add(P3(pathA[3]), [60, 70, 160]), add(P3(pathA[3]), [-100, 40, -40]), add(P3(pathA[3]), [-200, 40, -80]), 40)(u), tags: [['very high voltage', add3(pathA[3], 0, 50, 0), [-200, -120], env(t, A('very high voltage'), DUR, .3, .2), 'hot'], ['travels far', add3(pathA[2], 0, 50, 0), [140, -100], env(t, A('travel far'), DUR, .3, .2), '']] }));
sh(A('then substations step'), (u, t) => ({ env: 'day', focus: SB, flow: { run: 'B', a: 1 }, cam: orbit(200, 120, .2, .7, [0, 5, 0], 40)(u), tags: [['substation', V(0, 25, 0), [-160, -150], env(t, A('then substations'), DUR, .3, .2), 'hot'], ['voltage stepped down', V(0, 10, 12), [200, -80], env(t, A('step the voltage'), DUR, .3, .2), '']] }));
sh(A('and smaller lines'), (u, t) => ({ env: 'dusk', city: lit(.8), cam: CAM([140, 8, 360], [140, 10, 210], [140, 12, 100], [140, 14, 0], 50)(u), tags: [['to your street', V(140, 10, 60), [0, -160], env(t, A('to your street'), DUR, .3, .2), 'ok']] }));
const tMap = A('the u s and canada');
sh(tMap, (u, t) => ({ env: 'night', city: lit(.5), cam: orbit(2200, 1200, .2, .35, [0, 0, 0], 40)(u), dark: .3, map: { a: env(t, tMap, DUR, .4, .3), e: seg(t, A('one in the east'), A('one in the east') + .5), w: seg(t, A('one in the west'), A('one in the west') + .5), x: seg(t, A('and texas'), A('and texas') + .5) } }));
const tPart = A("here's the part");
sh(tPart, (u, t) => ({ env: 'day', city: lit(0), flow: { run: 'ALL', a: 1 }, cam: CAM([-600, 900, 1200], [-500, 800, 1000], [-900, 0, -300], [-900, 0, -300], 40)(u), big: { text: 'NO BIG BATTERY', sub: 'the grid can store very little energy', a: env(t, A('the grid can store'), A('electricity has to be') - .1, .3, .3), y: .42 }, bal: { s: 1, d: 1, a: env(t, A('electricity has to be'), DUR, .3, .3) } }));
const tDem = A('if demand is bigger');
sh(tDem, (u, t) => ({ env: 'day', focus: P3(WIND[2].g.position), wind: 1 - .7 * seg(t, tDem, tDem + 3), cam: CAM([250, 60, -200], [220, 70, -160], [0, 80, 0], [0, 80, 0], 42)(u), bal: { s: 1, d: 1 + .5 * seg(t, tDem, tDem + 1.2), a: 1 }, freq: { v: 60 - .5 * seg(t, A('the frequency drops'), A('the frequency drops') + 2), a: 1 } }));
const tTrip = A('too far and power plants');
sh(tTrip, (u, t) => ({ env: 'day', focus: PL, steam: 1 - seg(t, tTrip + .6, tTrip + 2.5), plantDark: seg(t, tTrip + .6, tTrip + .9), cam: orbit(560, 160, 1.8, 2.0, [0, 40, 0], 42)(u), tags: [['disconnects itself', V(-60, 100, 30), [-200, -120], env(t, tTrip + .6, DUR, .3, .2), 'red'], ['even less supply', V(60, 60, 0), [200, -60], env(t, A('that makes supply'), DUR, .3, .2), 'red']], bal: { s: 1 - .4 * seg(t, A('that makes supply'), A('that makes supply') + 1), d: 1.5, a: 1 }, freq: { v: 59.5 - .3 * seg(t, tTrip, tTrip + 3), a: 1 } }));
const tAct = A('so the grid is a balancing');
sh(tAct, (u, t) => ({ env: 'dusk', city: lit(1 - seg(t, A('it can break very fast'), A('it can break very fast') + .3)), flow: { run: 'ALL', a: 1 }, cam: CAM([900, 600, 1500], [700, 450, 1200], [0, 0, 0], [0, 0, 0], 40)(u), bal: { s: 1, d: 1, a: env(t, tAct, A('and when the balance'), .3, .3), wob: 1 }, shake: seg(t, A('it can break very fast'), DUR) * 2, freq: { v: 60 - 1.2 * seg(t, A('it can break very fast'), A('it can break very fast') + .6), a: 1 } }));

// ===== 3. ONE TREE =====
const tOh = c(2);
const ohSag = (t) => 9 + 9 * seg(t, A('power lines heat'), A('one by one several') + 1.5);
sh(tOh, (u, t) => ({ env: 'hot', focus: OHp, hud: { label: 'Ohio · August 14, 2003' }, oh: { sag: 9 }, flow2: 1, cam: CAM([600, 260, 900], [500, 200, 700], [0, 30, -100], [0, 30, -100], 40)(u) }));
sh(A('power lines heat'), (u, t) => ({ env: 'hot', focus: OHp, oh: { sag: ohSag(t), hot: seg(t, A('power lines heat'), A('heavy load')) }, cam: CAM([110, 22, -150], [100, 20, -190], [0, 26, -150], [0, 24, -180], 42)(u), tags: [['heat + heavy load', V(10, 40, -150), [-200, -120], env(t, A('heat up'), DUR, .3, .2), 'hot'], ['lines sag', V(10, 30, -160), [220, 60], env(t, A('and sag'), DUR, .3, .2), '']] }));
const tTree = A('one by one several');
sh(tTree, (u, t) => ({ env: 'hot', focus: OHp, oh: { sag: ohSag(t), trip: [0, seg(t, A('and shut off') - .2, A('and shut off') + .1)] }, sparkAt: { p: V(6000, 22, -160), t0: A('sag into trees') + .4, on: 1 }, cam: CAM([70, 14, -110], [60, 16, -130], [0, 20, -160], [0, 20, -160], 40)(u), tags: [['trees not trimmed', V(10, 12, -160), [-220, 80], env(t, A('that should have been'), DUR, .3, .2), 'red']], flash: env(t, A('sag into trees') + .4, A('sag into trees') + .6, .02, .15) * .5 }));
sh(A('that alone'), (u, t) => ({ env: 'room', ctrl: { mode: t > A('it freezes') ? 'frozen' : 'normal' }, cam: ctrlCam([5, 5, 7], [3, 4.6, 5], [0, 4, -6], [0, 4, -7], 42)(u), pill: ['ALARM SOFTWARE FROZE', 'red', env(t, A('it freezes'), DUR, .2, .2)], tags: [['software bug', add3v(CTRLP, 0, 4.5, -11), [0, -160], env(t, A('a software bug'), DUR, .3, .2), 'red']] }));
sh(A('no alarms'), (u, t) => ({ env: 'room', ctrl: { mode: 'frozen' }, cam: ctrlCam([1.5, 3.6, -.4], [1.2, 3.6, -1.2], [0, 3.7, -4.2], [0, 3.7, -4.2], 34)(u), big: { text: 'NO ALARMS', sub: '', a: env(t, A('no alarms'), A("the operators don't"), .2, .3), y: .3 } }));
const tDom = A('as each line fails');
sh(tDom, (u, t) => ({ env: 'hot', focus: OHp, oh: { sag: 18, trip: [1, seg(t, tDom + 2.5, tDom + 2.8), seg(t, A('like dominoes') - .3, A('like dominoes')), seg(t, A('like dominoes') + .5, A('like dominoes') + .8), seg(t, A('like dominoes') + 1.2, A('like dominoes') + 1.5)], over: [0, seg(t, tDom + .5, tDom + 1.5), seg(t, A('they overload'), A('they overload') + .5), 1, 1] }, cam: CAM([700, 300, 300], [800, 380, 200], [0, 20, -100], [0, 20, 0], 38)(u), tags: [['overload', V(0, 50, -450), [180, -120], env(t, A('they overload'), DUR, .3, .2), 'red']], pill: ['LIKE DOMINOES', 'hot', env(t, A('like dominoes'), DUR, .2, .2)] }));
const tMin = A('then in a matter');
sh(tMin, (u, t) => ({ env: 'night', city: lit(.3), dark: .5, cam: orbit(2200, 1400, .4, .5, [0, 0, 0], 40)(u), map: { a: env(t, tMin, A('new york city goes') - .1, .3, .3), e: 1, w: 1, x: 1, ne: seg(t, tMin + .5, A('about fifty million') + 1), dots: [['Ohio', -81.6, 41, 1], ['New York', -74, 40.7, seg(t, A('about fifty million'), DUR)], ['Ontario', -79.4, 43.9, seg(t, A('ontario canada'), DUR)]] }, counter: ['Power plants shut down', (seg(t, A('more than two hundred'), A('more than two hundred') + 1.5) * 250 | 0) + '+', env(t, A('more than two hundred'), DUR, .2, .2)], counter2: ['People without power', fmt(5e7 * seg(t, A('about fifty million'), A('about fifty million') + 2)), env(t, A('about fifty million'), DUR, .2, .2)] }));
const tNY = A('new york city goes');
sh(tNY, (u, t) => ({ env: 'night', city: roll(t, A('goes dark'), 4), cam: CAM([700, 380, 900], [600, 320, 760], [0, 60, 0], [0, 50, 0], 40)(u), hud: { label: 'New York City' } }));
sh(A('subway trains'), (u, t) => ({ env: 'night', city: lit(0), cam: CAM([140, 6, 420], [140, 7, 320], [140, 10, 0], [140, 10, 0], 50)(u), traffic: 'off', pill: ['Subway trains stuck in tunnels', 'red', env(t, A('subway trains'), DUR, .3, .2)] }));
const tBack = A('some areas got power');
sh(tBack, (u, t) => ({ env: 'night', city: [1, 1, 1, 0, 0, 0, 0, 0].map((v, i) => i < 3 ? seg(t, tBack + i * .5, tBack + i * .5 + .3) : 0), cam: CAM([900, 700, 900], [800, 640, 800], [0, 0, 0], [0, 0, 0], 40)(u), tags: [['hours', V(-300, 80, -200), [0, -140], env(t, A('within hours'), DUR, .3, .2), 'ok'], ['days', V(300, 60, 200), [0, -140], env(t, A('others waited days'), DUR, .3, .2), 'red']] }));
sh(A('a tree a bug'), (u, t) => ({ env: 'hot', focus: OHp, oh: { sag: 18, trip: [1, 1, 1, 1, 1] }, cam: CAM([140, 30, -200], [180, 40, -260], [0, 20, -160], [0, 20, -160], 40)(u), checks: [['A tree', A('a tree')], ['A software bug', A('a bug')], ['A few missed warnings', A('a few missed')]], checkCol: '#ffb36b' }));

// ===== 4. WHAT FAILS FIRST =====
const tGo = A('the lights go out');
sh(c(3), (u, t) => ({ env: 'night', city: lit(1 - seg(t, tGo, tGo + .25)), cam: CAM([800, 420, 1000], [700, 360, 860], [0, 40, 0], [0, 40, 0], 40)(u), clock: { text: '0 SECONDS', a: env(t, tGo, DUR, .2, .2) } }));
const tSec = A('in the first seconds');
sh(tSec, (u, t) => ({ env: 'night', city: lit(0), traffic: 'off', cam: CAM([140, 5, 182], [141, 6, 172], [146, 7, 146], [146, 7, 146], 42)(u), clock: { text: 'FIRST SECONDS', a: 1 }, tags: [['traffic lights fail', V(146, 8, 146), [-220, -60], env(t, A('traffic lights fail'), DUR, .3, .2), 'red']], pill: ['Some elevators stop', 'red', env(t, A('some elevators'), DUR, .3, .2)] }));
const tHrs = A('within hours the problems');
sh(tHrs, (u, t) => ({ env: 'night', city: lit(0), focus: P3(CELLP), cell: { batt: 1 - seg(t, tHrs, A('the signal disappears') + .3), sig: 1 - seg(t, A('the signal disappears'), A('the signal disappears') + .3) }, cam: CAM([60, 30, 80], [50, 34, 60], [0, 30, 0], [0, 34, 0], 42)(u), clock: { text: '+ HOURS', a: 1 }, tags: [['backup batteries', V(3, 3, 0), [200, -40], env(t, A('backup batteries'), DUR, .3, .2), 'hot'], ['no signal', V(0, 46, 0), [-180, -80], env(t, A('the signal disappears'), DUR, .3, .2), 'red']] }));
const tGas = A("gas stations can't");
sh(tGas, (u, t) => ({ env: 'night', city: lit(0), focus: GS, gas: { off: 1, queue: 0 }, cam: CAM([40, 8, 40], [34, 7, 30], [0, 2, 0], [-6, 2, 0], 44)(u), tags: [['pumps are electric', V(-4, 2.5, 0), [-200, -120], env(t, A('the pumps are electric'), DUR, .3, .2), 'red']], pill: [t < A('cash becomes king') ? 'Card payments stop' : 'Cash becomes king', t < A('cash becomes king') ? 'red' : 'ok', env(t, A('card payments'), DUR, .2, .2)] }));
const tWat = A('water is next');
sh(tWat, (u, t) => ({ env: 'night', city: lit(0), focus: P3(WTP), cam: CAM([90, 20, 90], [70, 24, 70], [0, 30, 0], [0, 32, 0], 42)(u), tags: [['pumps need power', V(0, 36, 0), [-200, -100], env(t, A('treatment plants'), DUR, .3, .2), 'hot'], ['some have generators', V(0, 10, 0), [200, -40], env(t, A('some have generators'), DUR, .3, .2), 'ok']] }));
sh(A('in tall buildings'), (u, t) => ({ env: 'night', city: lit(0), cam: CAM([260, 60, 260], [220, 120, 220], [0, 120, 0], [0, 140, 0], 40)(u), pill: ['Upper floors lose water first', 'red', env(t, A('the upper floors'), DUR, .3, .2)] }));
const tFr = A('your fridge keeps');
sh(tFr, (u, t) => ({ env: 'room', kit: { door: 0, light: 0 }, cam: CAM(add(KT, [2.6, 1.6, 3.2]), add(KT, [1.8, 1.4, 2.4]), add(KT, [0, 1.1, 0]), add(KT, [0, 1.1, 0]), 40)(u), timer: { text: t < A('a full freezer') ? '≈ 4 HOURS' : '≈ 2 DAYS', a: env(t, A('about four hours'), DUR, .2, .2) }, pill: [t < A('a full freezer') ? 'Keep the door closed' : 'Full freezer', 'ok', env(t, A('if you keep'), DUR, .2, .2)] }));
const tHos = A('hospitals switch');
sh(tHos, (u, t) => ({ env: 'night', city: lit(0), focus: P3(HOSP), hosp: 1, cam: orbit(200, 60, -.4, -.1, [0, 20, 0], 42)(u), tags: [['backup generators', V(38, 6, 0), [200, -80], env(t, A('switch to generators'), DUR, .3, .2), 'hot'], ['need fuel deliveries', V(38, 3, 0), [200, 40], env(t, A('fuel deliveries'), DUR, .3, .2), 'red']] }));
sh(A('and fuel trucks'), (u, t) => ({ env: 'night', city: lit(0), focus: GS, gas: { off: 1, queue: 1 }, cam: CAM([70, 30, 60], [60, 26, 50], [0, 2, 0], [0, 2, 0], 42)(u), pill: ['…need gas stations that work', 'red', env(t, A('and fuel trucks'), DUR, .3, .2)] }));
const tAll = A("a grid failure isn't");
sh(tAll, (u, t) => ({ env: 'night', city: lit(0), cam: CAM([1600, 900, 1600], [1300, 1000, 1300], [0, 0, 0], [0, 0, 0], 40)(u), big: { text: 'EVERY PROBLEM', sub: 'all at once', a: env(t, A("it's every problem"), DUR, .3, .3), y: .42 } }));

// ===== 5. HACKERS =====
const tUk = A('december twenty third');
sh(c(4), (u, t) => ({ ...winter, city: lit(1), cam: CAM([800, 300, 900], [700, 260, 800], [0, 30, 0], [0, 30, 0], 40)(u), pill: ['What if it isn’t a storm?', '', env(t, c(4), tUk, .3, .3)] }));
sh(tUk, (u, t) => ({ ...winter, focus: SB, hud: { label: 'Western Ukraine · December 23, 2015' }, cam: orbit(240, 90, 2.4, 2.8, [0, 5, 0], 40)(u) }));
const tCur = A("in a power company's");
sh(tCur, (u, t) => ({ env: 'room', ctrl: { mode: 'cursor', k: 0, cur: seg(t, A('watches his mouse'), A('someone far away')) }, cam: ctrlCam([3.5, 4.5, 3], [2.4, 4.0, 1.6], [0, 3.6, -4.2], [0, 3.7, -4.2], 40)(u), tags: [['mouse cursor moving', add3v(CTRLP, 0, 4.4, -4.2), [0, -200], env(t, A('mouse cursor'), DUR, .3, .2), 'red']], pill: ["He isn't touching it", 'red', env(t, A("he isn't touching"), DUR, .2, .2)] }));
sh(A('someone far away'), (u, t) => ({ env: 'room', ctrl: { mode: 'cursor', k: 0, cur: 1 + u }, cam: ctrlCam([.8, 3.8, -1.2], [.5, 3.8, -1.8], [0, 3.7, -4.2], [0, 3.7, -4.2], 32)(u), big: { text: 'REMOTE CONTROL', sub: 'by someone far away', a: env(t, A('is controlling his computer') - .5, DUR, .3, .2), y: .3 } }));
const tBrk = A('one by one the hackers');
sh(tBrk, (u, t) => ({ env: 'room', ctrl: { mode: 'cursor', k: seg(t, tBrk + .5, A('substations switch off') + .5) * 6, cur: 2 }, cam: ctrlCam([1.2, 3.9, -.8], [.9, 3.8, -1.4], [-.2, 3.7, -4.2], [.2, 3.7, -4.2], 34)(u), clicks: [tBrk + .7, tBrk + 1.4, tBrk + 2.1, tBrk + 2.8] }));
sh(A('substations switch off'), (u, t) => ({ ...winter, city: roll(t, A('substations switch off'), 3), cam: CAM([900, 600, 900], [800, 560, 800], [0, 0, 0], [0, 0, 0], 40)(u), counter: ['People without power', fmt(230000 * seg(t, A('about two hundred'), A('about two hundred') + 2)), env(t, A('about two hundred'), DUR, .2, .2)] }));
const tWipe = A('then the attackers');
sh(tWipe, (u, t) => ({ env: 'room', ctrl: { mode: t > A('they wipe') ? 'wiped' : 'cursor', k: 6, cur: 2 }, alarm: 1, cam: ctrlCam([5, 4.6, 5.5], [4, 4.4, 4], [0, 4, -6], [0, 4, -7], 42)(u), checks: [['Wiped computers', A('they wipe')], ['Broke remote controls', A('break the devices')], ['Flooded the phone lines', A('flood the customer')]], checkCol: '#ff7a6a' }));
const tHand = A('workers had to drive');
sh(tHand, (u, t) => ({ ...winter, focus: SB, workerP: { k: seg(t, tHand, A('by hand') + .5) }, cam: CAM([-24, 4, 30], [-27, 3.5, 12], [-39, 2, 8], [-38, 2, -15], 44)(u), pill: ['Back on by hand', 'ok', env(t, A('by hand'), DUR, .3, .2)], timer: { text: '≈ 6 HOURS', a: env(t, A('about six hours'), DUR, .2, .2) } }));
const tFirst = A('it was the first');
sh(tFirst, (u, t) => ({ env: 'night', city: lit(.6), cam: orbit(1800, 800, 1.2, 1.4, [0, 0, 0], 40)(u), big: { text: 'FIRST', sub: 'publicly confirmed cyberattack blackout', a: env(t, tFirst, A('and it had been') - .1, .3, .3), y: .4 } }));
sh(A('and it had been'), (u, t) => ({ env: 'room', ctrl: { mode: 'spy' }, lampDim: .25, cam: ctrlCam([3, 4, 4], [2, 4, 3], [0, 3.8, -4.2], [0, 3.8, -4.2], 40)(u), pill: [t < A('quietly watching') ? 'Planned for months' : 'Quietly watching', 'red', env(t, A('planned for months'), DUR, .3, .2)] }));

// ===== 6. ONE PASSWORD =====
sh(c(5), (u, t) => ({ env: 'day', focus: P3(PIPP), pipeFlow: 1, cam: CAM([200, 40, 120], [600, 60, 90], [100, 2, 0], [700, 2, 0], 40)(u), pill: ['Not the power lines…', '', env(t, c(5), A('may twenty twenty one'), .3, .3)] }));
const tCol = A('may twenty twenty one');
sh(tCol, (u, t) => ({ env: 'day', city: lit(0), dark: .45, cam: orbit(2200, 1400, .1, .2, [0, 0, 0], 40)(u), hud: { label: 'Colonial Pipeline · May 2021' }, map: { a: env(t, tCol, A('hackers got into') - .1, .3, .3), e: 1, w: 1, x: 1, route: seg(t, A('carries fuel'), A('from texas to') + 1.5), routeLab: env(t, A('about eight thousand'), DUR, .3, .1) }, pill: ['≈45% of East Coast fuel', 'hot', env(t, A('roughly forty five'), DUR, .3, .2)] }));
const tPw = A('hackers got into');
sh(tPw, (u, t) => ({ env: 'room', srv: { mode: t < A('a single stolen') + 1.4 ? 'login' : 'granted', k: seg(t, tPw, A('a single stolen') + 1.2) }, cam: CAM(add(SV, [4, 4, 6]), add(SV, [2.4, 4, 3.5]), add(SV, [0, 4, -7.7]), add(SV, [0, 4, -7.7]), 40)(u), pill: [t < A("didn't use a second") ? 'One stolen password' : 'No second security check', 'red', env(t, A('a single stolen'), DUR, .2, .2)] }));
const tLock = A('they locked');
sh(tLock, (u, t) => ({ env: 'room', srv: { mode: 'locked' }, ledRed: 1, cam: CAM(add(SV, [-8, 4, 6]), add(SV, [-6, 4, 4]), add(SV, [-2, 3.5, -6]), add(SV, [0, 3.5, -7]), 40)(u), tags: [['ransomware', add3v(SRVP, 0, 6, -7.7), [0, -160], env(t, A('with ransomware'), DUR, .3, .2), 'red']], pill: ['Pay to unlock', 'red', env(t, A('and demanded money'), DUR, .3, .2)] }));
const tNever = A('the hackers never touched');
sh(tNever, (u, t) => ({ env: 'day', focus: P3(PIPP), pipeFlow: 1 - seg(t, A('shut the whole'), A('shut the whole') + 1.5), valve: seg(t, A('shut the whole'), A('shut the whole') + 1.5), cam: CAM([90, 14, 30], [80, 12, 20], [62, 4, -2], [62, 4, -2], 40)(u), tags: [['pipeline controls: untouched', V(60, 6, -10), [-220, -120], env(t, A('never touched'), DUR, .3, .2), 'ok'], ['shut down anyway', V(70, 5, 0), [200, -60], env(t, A('shut the whole'), DUR, .3, .2), 'red']] }));
const tDays = A('for about five days');
sh(tDays, (u, t) => ({ env: 'day', focus: GS, gas: { off: 1, queue: 1 }, cam: CAM([90, 40, 90], [70, 30, 70], [0, 2, 0], [0, 2, 0], 42)(u), timer: { text: '≈ 5 DAYS', a: env(t, tDays, A('panic buying'), .2, .3) }, pill: [t < A('thousands of gas') ? 'Panic buying' : 'Thousands of stations ran dry', 'red', env(t, A('panic buying'), DUR, .2, .2)] }));
const tPaid = A('the company paid');
sh(tPaid, (u, t) => ({ env: 'room', srv: { mode: 'locked' }, ledRed: 1, cam: CAM(add(SV, [0, 4, 4]), add(SV, [0, 4, 2]), add(SV, [0, 4, -7.7]), add(SV, [0, 4, -7.7]), 40)(u), big: { text: '$4.4 MILLION', sub: t < A('the f b i later') ? 'ransom paid in bitcoin' : 'FBI later recovered most of the bitcoin', a: env(t, A('four point four'), DUR, .3, .2), y: .4 } }));
const tOne = A('one password a whole');
sh(tOne, (u, t) => ({ env: 'night', city: lit(1), focus: SB, cam: orbit(260, 120, 3.4, 3.8, [0, 5, 0], 40)(u), checks: [['One password', tOne], ['A whole coast short of fuel', A('a whole coast')], ['The grid runs on networks too', A('and the power grid runs')]], checkCol: '#ffb36b' }));

// ===== 7. BULLETS =====
const tMet = A('april twenty thirteen');
sh(c(6), (u, t) => ({ env: 'night', focus: SB, cam: orbit(320, 140, 4.2, 4.5, [0, 5, 0], 40)(u), pill: ['No computer needed', 'red', env(t, c(6), tMet, .3, .3)] }));
sh(tMet, (u, t) => ({ env: 'night', focus: SB, hud: { label: 'Metcalf substation · California · April 2013' }, sparkAt: { p: add3(SUBP, -50, 1, 38), t0: A('cuts fiber optic') + .3, on: 1 }, cam: CAM([-90, 12, 90], [-80, 10, 70], [-50, 2, 38], [-50, 2, 38], 42)(u), tags: [['fiber cables cut', V(-50, 1, 38), [-200, -100], env(t, A('cuts fiber optic'), DUR, .3, .2), 'red']] }));
const tFire = A('then gunmen open fire');
sh(tFire, (u, t) => ({ env: 'night', focus: SB, guns: { t0: tFire + .4 }, sub: { spark: [0, 1, 2], t0: tFire + .5, rep: 1 }, cam: CAM([20, 10, 110], [10, 12, 90], [0, 6, 12], [0, 6, 12], 40)(u), counter: ['Transformers hit', String(Math.round(17 * seg(t, tFire + .5, A('seventeen transformers') + .8))), env(t, tFire + .4, DUR, .2, .2)], timer: { text: '≈ 19 MINUTES', a: env(t, A('in about nineteen'), A('oil leaks out') - .1, .2, .2) } }));
const tOil = A('oil leaks out');
sh(tOil, (u, t) => ({ env: 'night', focus: SB, oil: seg(t, tOil, tOil + 4), sub: { spark: [1], t0: tOil, rep: 1 }, smoke: 1, cam: CAM([-8, 4, 34], [-6, 3.5, 28], [0, 3, 12], [0, 2, 12], 42)(u), tags: [['oil leaks', V(0, 1, 15), [-200, -60], env(t, tOil, DUR, .3, .2), 'red'], ['overheats', V(0, 9, 12), [200, -120], env(t, A('they overheat'), DUR, .3, .2), 'hot']] }));
const tYet = A('yet the lights');
sh(tYet, (u, t) => ({ env: 'night', city: lit(1), flow: { run: 'ALL', a: 1 }, cam: CAM([1100, 600, 900], [900, 520, 780], [-200, 0, -100], [-200, 0, -100], 40)(u), pill: [t < A('the shooters were never') ? 'Power rerouted — lights stay on' : 'Shooters never caught', t < A('the shooters were never') ? 'ok' : 'red', env(t, A('stay on'), DUR, .2, .2)] }));
const tMoore = A('december twenty twenty two');
sh(tMoore, (u, t) => ({ env: 'night', city: lit(.5), dark: .5, cam: orbit(2200, 1400, .6, .65, [0, 0, 0], 40)(u), hud: { label: 'Moore County · North Carolina · December 2022' }, map: { a: env(t, tMoore, A('this time about') - .1, .3, .3), e: 1, w: 1, x: 1, dots: [['Metcalf, CA (2013)', -121.8, 37.2, 1], ['Moore County, NC (2022)', -79.4, 35.3, 1]] } }));
sh(A('this time about'), (u, t) => ({ env: 'night', city: roll(t, A('this time about') + .3, 3), cam: CAM([900, 500, 700], [800, 460, 640], [0, 0, 0], [0, 0, 0], 40)(u), counter: ['Customers without power', fmt(45000 * seg(t, A('about forty five'), A('about forty five') + 2)), env(t, A('about forty five'), DUR, .2, .2)], timer: { text: 'UP TO ≈ 4 DAYS', a: env(t, A('around four days'), DUR, .2, .2) } }));
const tWhy = A('why do substations');
sh(tWhy, (u, t) => ({ env: 'day', focus: SB, cam: orbit(220, 110, .9, 1.2, [0, 5, 0], 40)(u), tags: [['large power transformer', V(0, 12, 12), [-220, -140], env(t, A('the large power'), DUR, .3, .2), 'hot']] }));
const tLPT = A('the biggest can weigh');
sh(tLPT, (u, t) => ({ env: 'studio', stu: { trailer: 0 }, scaleMan: 1, cam: orbit(26, 6, -.6, .3, [0, 5, 0], 40)(u), focus: ST, big: { text: 'HUNDREDS OF TONS', sub: '', a: env(t, A('hundreds of tons'), DUR, .3, .2), y: .22 } }));
const tCust = A('many are custom');
sh(tCust, (u, t) => ({ env: 'studio', focus: ST, stu: { trailer: 1, x: lerp(-20, 20, u) }, cam: CAM([30, 10, 46], [10, 8, 40], [0, 4, 0], [20, 4, 0], 42)(u), tags: [['custom-built', V(0, 10, 0), [-180, -150], env(t, A('custom built'), DUR, .3, .2), 'hot']], timer: { text: 'NEW ONE: YEARS', a: env(t, A('can take years'), DUR, .2, .2) } }));
sh(A("you can't pick"), (u, t) => ({ env: 'day', focus: SB, cam: CAM([40, 18, 60], [30, 16, 46], [0, 6, 12], [0, 6, 12], 40)(u), pill: ['Not something you pick up at a store', '', env(t, A("you can't pick"), DUR, .3, .2)] }));
sh(A("that's why engineers worry"), (u, t) => ({ env: 'day', focus: SB, cam: CAM([200, 160, 200], [300, 260, 300], [0, 0, 0], [0, 0, 0], 40)(u) }));

// ===== 8. ALREADY INSIDE =====
const tVT = A('in twenty twenty four');
sh(c(7), (u, t) => ({ env: 'night', city: lit(1), cam: CAM([1400, 700, 1400], [1200, 620, 1200], [0, 0, 0], [0, 0, 0], 40)(u), tint: .12 }));
sh(tVT, (u, t) => ({ env: 'night', city: lit(1), cam: orbit(2000, 900, .8, 1.0, [-300, 0, -200], 40)(u), hud: { label: '2024 warning · CISA · NSA · FBI' }, big: { text: 'VOLT TYPHOON', sub: 'hackers backed by the Chinese government', a: env(t, A('nicknamed volt'), A('energy water') - .1, .3, .3), y: .3 } }));
const tEn = A('energy water');
sh(tEn, (u, t) => ({ env: 'night', city: lit(1), cam: CAM([600, 900, 1500], [500, 800, 1300], [-500, 0, -300], [-500, 0, -300], 40)(u), marks: [[PLP.clone().add(V(0, 130, 0)), A('energy water')], [WTP.clone().add(V(0, 50, 0)), A('water communications')], [CELLP.clone().add(V(0, 52, 0)), A('communications')], [GASP.clone().add(V(0, 12, 0)), A('transportation')]], tags: [['energy', PLP.clone().add(V(0, 130, 0)), [0, -80], env(t, A('energy water'), DUR, .2, .2), 'red'], ['water', WTP.clone().add(V(0, 50, 0)), [0, -80], env(t, A('water communications'), DUR, .2, .2), 'red'], ['communications', CELLP.clone().add(V(0, 52, 0)), [0, -80], env(t, A('communications'), DUR, .2, .2), 'red'], ['transportation', GASP.clone().add(V(0, 12, 0)), [0, 80], env(t, A('transportation'), DUR, .2, .2), 'red']], abs: 1 }));
sh(A('in some cases'), (u, t) => ({ env: 'night', city: lit(1), cam: orbit(1600, 500, 1.6, 1.8, [0, 0, 0], 40)(u), big: { text: '5+ YEARS', sub: 'hiding inside the networks', a: env(t, A('at least five'), DUR, .3, .2), y: .4 } }));
const tSt = A("they weren't stealing");
sh(tSt, (u, t) => ({ env: 'room', ctrl: { mode: 'spy' }, lampDim: .3, cam: ctrlCam([2, 3.9, 1], [1.2, 3.8, -.4], [-.3, 3.7, -4.2], [0, 3.7, -4.2], 36)(u), pill: [t < A('according to the') ? 'Not stealing secrets' : t < A('possibly during') ? 'Getting into position' : 'For a future conflict', 'red', env(t, tSt, DUR, .2, .2)] }));
const tUt = A('and the u s grid');
sh(tUt, (u, t) => ({ env: 'night', city: lit(.6), dark: .55, cam: orbit(2400, 900, 2.0, 2.1, [0, 0, 0], 40)(u), utils: { a: env(t, A("it's run by"), DUR, .4, .3), red: seg(t, A('the weakest'), A('the weakest') + .4) }, counter: ['Utilities', '≈ 3,000', env(t, A('about three thousand'), DUR, .2, .2)] }));
const tRules = A("that's why since");
sh(tRules, (u, t) => ({ env: 'day', focus: SB, cam: orbit(240, 120, 1.6, 2.0, [0, 5, 0], 40)(u), checks: [['Mandatory cybersecurity rules', A('mandatory cybersecurity')], ['Heavy fines', A('with heavy fines')]] }));

// ===== 9. TURNING THE LIGHTS BACK ON =====
const tRe = c(8);
sh(tRe, (u, t) => ({ env: 'night', city: lit(0), dark: .1, cam: CAM([-400, 1200, 1600], [-600, 1400, 1900], [-1200, 0, -300], [-1300, 0, -300], 40)(u), pill: ['Restart a completely dark grid?', '', env(t, tRe + .5, A("it's harder than"), .3, .3)] }));
const tNeed = A('most big power plants');
sh(tNeed, (u, t) => ({ env: 'night', focus: PL, steam: 0, plantDark: 1, cam: orbit(480, 120, 2.4, 2.7, [0, 40, 0], 42)(u), tags: [['pumps', V(-20, 30, 0), [-200, -80], env(t, A('their pumps'), DUR, .2, .2), ''], ['fans', V(20, 40, 0), [0, -170], env(t, A('fans'), DUR, .2, .2), ''], ['controls', V(40, 20, 0), [200, -60], env(t, A('and controls'), DUR, .2, .2), '']], pill: ['…but the grid is down', 'red', env(t, A('but the grid is down'), DUR, .2, .2)] }));
const tBS = A('so engineers use');
sh(tBS, (u, t) => ({ env: 'night', focus: DM, damOn: seg(t, A('that can start from'), A('that can start from') + .5), cam: CAM([420, 140, 520], [360, 120, 460], [0, 40, 0], [0, 40, 0], 42)(u), big: { text: 'BLACK START', sub: 'plants that can start from nothing', a: env(t, A('black start'), DUR, .3, .2), y: .3 } }));
const tLn = A('they power up one');
sh(tLn, (u, t) => ({ env: 'night', damOn: 1, flow: { run: 'D', a: 1, k: seg(t, tLn, tLn + 2) }, plantDark: 1 - seg(t, A('then they help'), A('then they help') + .5), steam: seg(t, A('then they help'), A('then they help') + 2), cam: CAM([-3150, 150, 480], [-2950, 190, 260], [-3550, 40, 380], [-2650, 40, -330], 44)(u), tags: [['one line at a time', V(-3350, 60, 140), [0, -140], env(t, tLn, DUR, .3, .2), 'ok'], ['bigger plant starts', V(-2300, 120, -1000), [0, -140], env(t, A('then they help'), DUR, .3, .2), 'hot']], abs: 1 }));
const tBlk = A('then they slowly');
sh(tBlk, (u, t) => ({ env: 'night', city: upOne(t, A('block by block') - .5, 1.1), flow: { run: 'ALL', a: 1 }, cam: CAM([900, 600, 1100], [760, 520, 900], [0, 0, 0], [0, 0, 0], 40)(u), freq: { v: 60 - .05 * Math.sin(t * 3), a: 1 }, bal: { s: 1, d: 1, a: env(t, A('while keeping'), DUR, .3, .2) } }));
const tCol2 = A('connect too many');
sh(tCol2, (u, t) => ({ env: 'night', city: lit(1 - seg(t, A('collapses again'), A('collapses again') + .3)), cam: CAM([700, 400, 800], [640, 360, 720], [0, 0, 0], [0, 0, 0], 40)(u), freq: { v: 60 - 1.3 * seg(t, A('the frequency drops', 1), A('collapses again') + .2), a: 1 }, bal: { s: 1, d: 1 + .6 * seg(t, tCol2, tCol2 + 1), a: 1 }, shake: seg(t, A('collapses again'), A('collapses again') + .5) * 3 }));
const tAfter = A('after the two thousand three blackout');
sh(tAfter, (u, t) => ({ env: 'night', focus: SB, oil: 1, smoke: 1, sub: { spark: [1], t0: A('if the damage is'), rep: 1 }, cam: CAM([-10, 5, 36], [-14, 6, 44], [0, 4, 12], [0, 4, 12], 42)(u), timer: { text: t < A('if the damage is') ? 'HOURS → DAYS' : 'FAR LONGER', a: env(t, A('this took from'), DUR, .2, .2) } }));
const tTX = A("that's why texas");
sh(tTX, (u, t) => ({ ...winter, city: roll(t, tTX + .3, 2.5), cam: CAM([800, 460, 1000], [700, 420, 900], [0, 0, 0], [0, 0, 0], 40)(u), big: { text: t < A('a total collapse') ? 'DAYS' : 'MONTHS', sub: t < A('a total collapse') ? 'of planned outages' : 'if the grid had collapsed', a: env(t, A('days of planned'), DUR, .2, .2), y: .38 } }));

// ===== 10. WHY THE LIGHTS STAY ON =====
const tNat = A('experts say');
sh(c(9), (u, t) => ({ env: 'dawn', city: lit(.7), flow: { run: 'ALL', a: 1 }, cam: CAM([-200, 1500, 2600], [-300, 1300, 2300], [-800, 0, -300], [-800, 0, -300], 40)(u), pill: ['Could the whole country go dark?', '', env(t, c(9) + .2, tNat, .3, .3)] }));
sh(tNat, (u, t) => ({ env: 'dawn', city: lit(.7), dark: .45, cam: orbit(2400, 1400, 1.0, 1.1, [0, 0, 0], 40)(u), map: { a: env(t, tNat, A('protective relays') - .1, .3, .3), e: 1, w: 1, x: 1, sep: seg(t, A('split into separate'), A('split into separate') + .8) }, pill: ['Very unlikely', 'ok', env(t, A('very unlikely'), DUR, .2, .2)] }));
const tRel = A('protective relays');
sh(tRel, (u, t) => ({ env: 'day', focus: SB, sub: { spark: [2], t0: A('when something goes') + .3 }, cam: CAM([30, 12, -60], [24, 10, -50], [0, 4, -28], [0, 4, -28], 42)(u), tags: [['protective relays', V(0, 7, -28), [-200, -120], env(t, tRel, DUR, .3, .2), 'ok']], timer: { text: '< 1 SECOND', a: env(t, A('in a fraction'), DUR, .2, .2) } }));
const tRul = A('after two thousand three grid');
sh(tRul, (u, t) => ({ env: 'day', focus: OHp, oh: { sag: 9, trim: 1 }, cam: CAM([200, 60, -300], [160, 50, -240], [0, 20, -150], [0, 20, -150], 40)(u), checks: [['Tree rules near power lines', A('how close trees')], ['Cyberattack drills', A('cyberattack drills')], ['Shared spare transformers', A('keep spare transformers')]] }));
const tOut = A('but big outages');
sh(tOut, (u, t) => ({ env: 'storm', rainy: 1, city: lit(.3), cam: CAM([700, 260, 800], [640, 230, 720], [0, 40, 0], [0, 40, 0], 40)(u), counter: ['Texas freeze 2021 · deaths', String(Math.round(246 * seg(t, A('two hundred and forty'), A('two hundred and forty') + 1.5))), env(t, A('two hundred and forty'), DUR, .2, .2)], pill: [t < A('some from carbon') ? 'Many from the cold' : 'Carbon monoxide from generators indoors', 'red', env(t, A('many from the cold'), DUR, .2, .2)] }));
const tKeep = A('so keep water');
sh(tKeep, (u, t) => ({ env: 'room', kit: { door: 0, light: 1 }, cam: CAM(add(KT, [3.4, 2.2, 4]), add(KT, [2.6, 1.8, 3]), add(KT, [-1, 1, 0]), add(KT, [-1, 1, 0]), 40)(u), checks: [['Water', A('so keep water')], ['Flashlight', A('a flashlight')], ['Battery radio', A('a battery radio')], ['Never run a generator inside', A('never run a')]], checkCol: '#7dffa0' }));
const tEnd = A('and next time you flip');
sh(tEnd, (u, t) => ({ env: 'night', city: lit(1), flow: { run: 'ALL', a: 1 }, cam: CAM([160, 12, 240], [1400, 2400, 3600], [140, 20, 100], [-900, 0, -400], 40)(u), freq: { v: 60 + .01 * Math.sin(t * 2), a: env(t, A('is balancing itself'), DUR, .3, .3) }, fade: seg(t, DUR - 1.2, DUR) }));

function add3(v, x, y, z) { return V(v.x + x, v.y + y, v.z + z); }
function add3v(v, x, y, z) { return V(v.x + x, v.y + y, v.z + z); }
function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
function shotAt(t) { let i = 0; while (i < S.length - 1 && t >= S[i + 1][0]) i++; const t0 = S[i][0], t1 = i < S.length - 1 ? S[i + 1][0] : DUR; return { st: S[i][1](seg(t, t0, t1), t, t1 - t0), t0, t1, i }; }

// —— sound events ——
EV.push({ t: 0, type: 'beats', CH });
for (const [t0] of S) if (t0 > .5) EV.push({ t: t0 - .05, type: 'whoosh' });
EV.push({ t: 0, type: 'wind', dur: A('to find out') }, { t: c(4), type: 'wind', dur: A("in a power company's") - c(4) }, { t: A('but big outages'), type: 'wind', dur: 8 });
EV.push({ t: A('came to a blackout') + .2, type: 'powerdown' }, { t: A('that could have') + .1, type: 'zap', dur: 1.2 }, { t: A('for months'), type: 'alarm', dur: 2 }, { t: A('and the grid starts'), type: 'hum', dur: 4, f: 60 },
  { t: A('they cut power') + .3, type: 'powerdown' }, { t: A('they cut power') + .1, type: 'tap' }, { t: A('too far and power plants') + .6, type: 'powerdown' }, { t: A('it can break very fast'), type: 'boom' },
  { t: A('power lines heat'), type: 'hum', dur: 4, f: 120 }, { t: A('sag into trees') + .4, type: 'zap', dur: 1.5 }, { t: A('and shut off'), type: 'crack' }, { t: A('it freezes'), type: 'tick' },
  { t: tDom + 2.5, type: 'crack' }, { t: A('like dominoes'), type: 'crack' }, { t: A('like dominoes') + .6, type: 'crack' }, { t: A('like dominoes') + 1.3, type: 'crack' }, { t: A('goes dark'), type: 'powerdown' },
  { t: tGo, type: 'powerdown' }, { t: A('the signal disappears'), type: 'tick' }, { t: A('hospitals switch'), type: 'burner', dur: 3 },
  { t: A('watches his mouse'), type: 'tap' }, ...[0, 1, 2, 3].map(i => ({ t: tBrk + .7 + i * .7, type: 'tap' })), { t: A('substations switch off'), type: 'powerdown' }, { t: A('they wipe'), type: 'alarm', dur: 2.5 },
  { t: A('by hand'), type: 'lamp' }, { t: A('a single stolen') + 1.4, type: 'tick' }, { t: tLock, type: 'alarm', dur: 2 }, { t: A('shut the whole'), type: 'creak', dur: 1.5 },
  { t: A('cuts fiber optic') + .3, type: 'zap', dur: .8 }, ...Array.from({ length: 10 }, (_, i) => ({ t: tFire + .5 + i * .37 + (i % 3) * .05, type: 'shot' })), { t: tOil, type: 'zap', dur: 1.5 },
  { t: A('this time about') + .3, type: 'powerdown' }, { t: A('black start'), type: 'lamp' }, { t: A('then they help'), type: 'hum', dur: 3, f: 60 }, { t: A('collapses again'), type: 'powerdown' }, { t: A('collapses again'), type: 'boom' },
  { t: A('when something goes') + .3, type: 'zap', dur: .6 }, { t: tTX + .3, type: 'powerdown' });

// —— render ——
const tmp = new THREE.Vector3();
function toScreen(p) { tmp.copy(p).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, tmp.z]; }
const ENV = {
  day: { zen: '#4f86c6', hor: '#dfe9f2', fog: ['#cfdbe6', 2500, 16000], sun: 3.0, hemi: 1.0, exp: 1.0, az: 35, el: 45 },
  hot: { zen: '#6e8fb8', hor: '#efe2c8', fog: ['#e6dcc4', 1500, 9000], sun: 3.4, hemi: 1.0, exp: 1.0, az: 250, el: 35 },
  dusk: { zen: '#33507c', hor: '#f0a878', fog: ['#c99a86', 2500, 14000], sun: 1.6, hemi: .7, exp: 1.0, az: 260, el: 8 },
  dawn: { zen: '#3c5f9a', hor: '#f2c08a', fog: ['#e8c09a', 2500, 16000], sun: 2.0, hemi: .8, exp: 1.0, az: 90, el: 10 },
  night: { zen: '#050a18', hor: '#1a2742', fog: ['#0f182b', 2500, 14000], sun: .35, hemi: .35, exp: 1.25, az: 210, el: 35, stars: 1 },
  winter: { zen: '#0b1424', hor: '#34445e', fog: ['#28354a', 900, 7000], sun: .4, hemi: .5, exp: 1.25, az: 210, el: 35 },
  storm: { zen: '#1d242c', hor: '#4b555d', fog: ['#3c454c', 500, 5000], sun: .5, hemi: .6, exp: 1.2, az: 60, el: 30 },
  room: { zen: '#10141a', hor: '#1a2028', fog: null, sun: .0, hemi: .35, exp: 1.0, az: 30, el: 50 },
  studio: { zen: '#0f1a2b', hor: '#22364f', fog: null, sun: 2.4, hemi: .9, exp: 1.0, az: 30, el: 50 },
};
const starG = new THREE.BufferGeometry(); { const R = mulberry(77), P = []; for (let i = 0; i < 2500; i++) { const a = R() * 6.28, e = .05 + R() * 1.4; P.push(Math.cos(a) * Math.cos(e) * 20000, Math.sin(e) * 20000, Math.sin(a) * Math.cos(e) * 20000); } starG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })); scene.add(stars);
const camSpot = new THREE.PointLight('#eaf3ff', 0, 400, 1.0); scene.add(camSpot);
const plantL = new THREE.PointLight('#ffd890', 0, 900, 1.2); plantL.position.copy(PLP).add(V(0, 60, 80)); scene.add(plantL);
const subL = new THREE.PointLight('#ffe2b0', 0, 300, 1.2); subL.position.copy(SUBP).add(V(0, 30, 40)); scene.add(subL);
const damL = new THREE.PointLight('#ffe2b0', 0, 900, 1.2); damL.position.copy(DAMP).add(V(0, 60, 120)); scene.add(damL);
const fireL = new THREE.PointLight('#ffb46a', 0, 120, 1.5); scene.add(fireL);
const OHB = OHW.map(w => ({ ...w }));
let lastSag = -1, lastTrim = -1;
function rebuildOhio(sag, trim) {
  if (Math.abs(sag - lastSag) < .05 && trim === lastTrim) return; lastSag = sag; lastTrim = trim;
  OHW.forEach(w => { const s = w.i === 2 ? sag : 9; w.o.geometry.dispose(); w.o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(catPts(w.A, w.B, s)), 24, .22, 5, false); });
  OHTREE.g.scale.y = trim ? .45 : 1;
}
function render(t) {
  const { st } = shotAt(t);
  const R0 = mulberry(1);
  // world states
  CITY.setLights(st.city ?? lit(st.env === 'night' || st.env === 'winter' || st.env === 'storm' || st.env === 'dusk' ? 1 : 0));
  const night = ['night', 'winter', 'storm'].includes(st.env);
  GND.snowM.opacity = st.snowGround ? .85 : 0;
  plantL.intensity = night && !st.plantDark ? 2500 : 0; subL.intensity = night ? (st.snowGround ? 120 : 500) : 0; damL.intensity = (st.damOn || 0) * 3000;
  // turbines
  WIND.forEach((w, i) => { w.rotor.rotation.z = t * .9 * (st.wind ?? 1) + i; });
  // Ohio line
  if (st.oh) rebuildOhio(st.oh.sag, st.oh.trim ? 1 : 0); else rebuildOhio(9, 0);
  ohM.forEach((m, i) => { const tr = st.oh?.trip?.[i] || 0, ov = st.oh?.over?.[i] || 0, hot = i === 2 ? st.oh?.hot || 0 : 0; m.emissive.set(ov > 0 && tr < .5 ? '#ff5a1a' : hot ? '#ff8a3a' : '#000000'); m.emissiveIntensity = tr > .5 ? 0 : ov * (1.5 + Math.sin(t * 20) * .5) + hot * .6; m.color.set(tr > .5 ? '#151515' : '#2a2c30'); });
  // control room
  CTRL.g.visible = !!st.ctrl || st.env === 'room' && !st.srv && !st.kit; if (st.ctrl) drawCtrl(st.ctrl, t);
  CTRL.lamp.intensity = 60 * (st.lampDim ?? 1); CTRL.alarmL.intensity = st.alarm ? 80 * (Math.sin(t * 8) > 0 ? 1 : .1) : 0;
  SRV.g.visible = !!st.srv; if (st.srv) drawSrv(st.srv, t); SRV.leds.forEach((l, i) => { l.material.color.set(st.ledRed ? (Math.sin(t * 6 + i) > 0 ? '#ff2a1a' : '#400') : (Math.sin(t * 9 + i * 7) > -.2 ? '#7dffa0' : '#063')); });
  KIT.visible = !!st.kit; if (st.kit) { FRIDGE.doorP.rotation.y = -(st.kit.door || 0) * 1.4; kitL.intensity = st.kit.light ? 9 : 2.5; FRIDGE.light.intensity = 0; }
  STU.visible = !!st.stu; if (st.stu) { TRL.visible = !!st.stu.trailer; XF.position.set(st.stu.trailer ? (st.stu.x || 0) - 4 : 0, st.stu.trailer ? 2.2 : 0, 0); TRL.position.x = st.stu.x || 0; stuL.intensity = 110; }
  scaleMan.visible = !!st.scaleMan; if (st.scaleMan) { scaleMan.position.copy(STUP).add(V(7, 0, 5)); scaleMan.rotation.y = .6; }
  worker.visible = !!st.workerP; if (st.workerP) { const k = st.workerP.k; worker.position.copy(SUBP).add(V(lerp(-40, -38, k), 0, lerp(8, -24, Math.min(1, k * 1.2)))); worker.rotation.y = Math.PI; applyPose(worker, k < .85 ? walkPose(POSE.stand, t * 6, 1) : POSE.reach); }
  // gas station
  GAS.pumps.forEach(p => p.material.color.set(st.gas?.off ? (st.env === 'day' ? '#ff3a2a' : '#111') : '#7dffa0'));
  GAS.cars.forEach((car, i) => { const q = st.gas?.queue; car.visible = !!st.gas && (q || i < 2); if (i < 4) car.position.set(-12 + i * 8 * (q ? 1 : 2), 0, 3.5); else car.position.set(30 + (i - 4) * 6, 0, 22); car.rotation.y = i < 4 ? 0 : Math.PI / 2; });
  // pipeline valve
  PIPE.wheel.rotation.x = (st.valve || 0) * 8;
  // traffic light
  TL.userData.l.forEach((l, i) => l.material.color.set(st.traffic === 'off' ? '#111' : ['#ff3a2a', '#ffc23a', '#3aff7a'][i]));
  // hospital
  HOS.wm.emissiveIntensity = st.hosp ? 1.2 : night ? 0 : 0;
  // cell tower
  CELL.led.material.color.set(st.cell ? (st.cell.batt > .5 ? '#7dffa0' : st.cell.batt > .15 ? '#ffc23a' : '#ff2a1a') : '#7dffa0');
  // transformers oil
  SUB.xf.forEach((x, i) => { x.userData.pool.scale.setScalar(i === 1 ? .01 + (st.oil || 0) * 9 : .01); });
  // focus + camera
  const F = Array.isArray(st.focus) ? V(...st.focus) : V(0, 0, 0);
  let C = st.cam; if (TCAM) C = [TCAM.slice(0, 3), TCAM.slice(3, 6), TCAM[6]];
  const sk = st.shake || 0; const shake = V(Math.sin(t * 31) * sk, Math.sin(t * 27 + 1) * sk, Math.sin(t * 23 + 2) * sk * .5);
  camera.position.set(...C[0]).add(F).add(shake); const look = V(...C[1]).add(F); camera.lookAt(look); camera.fov = C[2]; camera.updateProjectionMatrix();
  st._ref = st.abs ? V(0, 0, 0) : F.clone();
  // environment
  const E = ENV[st.env] || ENV.day;
  sky.skyMat.uniforms.zen.value.set(E.zen); sky.skyMat.uniforms.hor.value.set(E.hor); sky.sun.intensity = E.sun; sky.hemi.intensity = E.hemi;
  sky.hemi.color.set(night ? '#8aa4d6' : '#bcd6f2'); sky.hemi.groundColor.set('#6a6a5a');
  scene.fog = E.fog ? new THREE.Fog(E.fog[0], E.fog[1], E.fog[2]) : null;
  renderer.toneMappingExposure = E.exp * (1 - (st.dark || 0) * .6);
  scene.environmentIntensity = night ? .05 : st.env === 'room' ? .12 : st.env === 'dusk' ? .3 : .45;
  post.bloom.threshold = night ? .96 : .88; post.bloom.strength = night ? .45 : .6;
  stars.visible = !!E.stars; stars.position.copy(camera.position);
  const dist = camera.position.distanceTo(look);
  sky.dome.position.copy(camera.position);
  sky.aim(look, Math.min(2500, Math.max(30, dist * .9)), E.az, E.el); sky.sun.shadow.camera.far = Math.max(90, dist * 3);
  camSpot.position.copy(camera.position); camSpot.intensity = night && dist < 300 ? 25 : 0; camSpot.distance = 400;
  // particles
  const P = [PS, PF, PC, PSN, PK, PD]; PK.p.material.size = 5; PK.p.material.opacity = .45; PD.p.material.size = .5; PD.p.material.opacity = .9; P.forEach(p => p.n = 0);
  const put = (p, x, y, z) => { if (p.n < NP) { p.a[p.n * 3] = x; p.a[p.n * 3 + 1] = y; p.a[p.n * 3 + 2] = z; p.n++; } };
  PS.p.material.size = 70; PS.p.material.color.set('#e8edf2'); PS.p.material.opacity = .22;
  // steam from cooling towers + stacks
  const stm = st.steam ?? (st.env === 'day' || st.env === 'dusk' || st.env === 'dawn' || st.env === 'hot' ? 1 : .6);
  if (stm > .01 && camera.position.y < 15000) { for (const s of PLANT.steam) { const w = PLANT.g.localToWorld(s.clone()); for (let i = 0; i < 320 * stm; i++) { const R = mulberry(i + 3); const ph = (t * .08 + R()) % 1; put(PS, w.x + (R() - .5) * 40 * (1 + ph * 2) + ph * 120, w.y + ph * 160, w.z + (R() - .5) * 40 * (1 + ph * 2)); } } }
  if (st.smoke) for (let i = 0; i < 260; i++) { const R = mulberry(i + 50); const ph = (t * .25 + R()) % 1; const o = SUB.xf[1].localToWorld(V(0, 9, 0)); put(PK, o.x + (R() - .5) * 4 * (1 + ph * 2) + ph * 6, o.y + ph * 30, o.z + (R() - .5) * 4 * (1 + ph * 2)); }
  if (st.hosp) for (let i = 0; i < 120; i++) { const R = mulberry(i + 70); const ph = (t * .4 + R()) % 1; const o = HOS.g.localToWorld(HOS.ex.clone()); put(PK, o.x + (R() - .5) * 2 + ph * 6, o.y + ph * 16, o.z + (R() - .5) * 2); }
  // power-flow pulses along spans
  PF.p.material.size = st.flow ? 1 : 1; PF.p.material.color.set('#ffb35a'); PC.p.material.size = 1;
  if (st.flow) { const runs = st.flow.run === 'ALL' ? ['A', 'B', 'D'] : [st.flow.run]; const hot = st.flow.col === 'hot'; for (const r of runs) { const arr = SP[r]; const lim = st.flow.k != null ? st.flow.k : 1; arr.forEach((pts2, si) => { for (let j = 0; j < 3; j++) { const R = mulberry(si * 7 + j + (r === 'D' ? 300 : r === 'B' ? 100 : 0)); const span = Math.floor(si / 6), nsp = arr.length / 6; const u2 = (t * .6 + R()) % 1; const g = (span + u2) / nsp; if (g > lim) continue; const idx = u2 * (pts2.length - 1); const a = pts2[Math.floor(idx)], b = pts2[Math.min(pts2.length - 1, Math.floor(idx) + 1)]; const f = idx % 1; put(hot ? PF : PC, lerp(a.x, b.x, f), lerp(a.y, b.y, f) + (st.lineShake ? Math.sin(t * 40 + si) * .4 : 0), lerp(a.z, b.z, f)); } }); } PC.p.material.size = 9; PF.p.material.size = 9; PC.p.material.sizeAttenuation = PF.p.material.sizeAttenuation = true; }
  if (st.flow2) { OHW.forEach((w, si) => { if (w.i > 3) return; for (let j = 0; j < 3; j++) { const R = mulberry(si * 5 + j); const u2 = (t * .6 + R()) % 1; const p = w.A.clone().lerp(w.B, u2); p.y -= 9 * 4 * u2 * (1 - u2); put(PC, p.x, p.y, p.z); } }); PC.p.material.size = 9; }
  if (st.pipeFlow) { for (let i = 0; i < 200 * st.pipeFlow; i++) { const R = mulberry(i + 5); const x = ((t * 30 + R() * 3000) % 3000); put(PC, PIPP.x + x, 3.4, PIPP.z); } PC.p.material.size = 6; }
  // sparks
  const sparkBurst = (o, t0, rep) => { let tt = t - t0; if (tt < 0) return; if (rep) tt = tt % .9; if (tt > 1.2) return; for (let i = 0; i < 120; i++) { const R = mulberry(i + Math.floor((t - t0) / .9) * 13); const v = V(R() - .5, R() * .9, R() - .5).normalize().multiplyScalar(8 + R() * 10); put(PF, o.x + v.x * tt, o.y + v.y * tt - 9 * tt * tt, o.z + v.z * tt); } fireL.position.copy(o); fireL.intensity = Math.max(fireL.intensity, 250 * Math.max(0, 1 - tt * 3)); };
  fireL.intensity = 0;
  if (st.sub?.spark) { SUB.g.updateMatrixWorld(true); st.sub.spark.forEach((k, j) => { const o = SUB.xf[k].localToWorld(V(0, 9, 1)); sparkBurst(o, st.sub.t0 + j * .25, st.sub.rep); }); PF.p.material.size = 1.2; }
  if (st.sparkAt?.on) { const o = st.sparkAt.p.clone(); sparkBurst(o, st.sparkAt.t0, 0); PF.p.material.size = 1.2; }
  // muzzle flashes
  flares.forEach((f, i) => { f.visible = false; if (!st.guns) return; const tt = t - st.guns.t0 - i * .37; if (tt < 0 || tt > 4) return; const on = (tt * 2.7 + i * .3) % 1 < .08; f.visible = on; f.position.copy(SUBP).add(V(-56, 2, -30 + i * 12)); f.scale.setScalar(5); });
  // oil drips
  if (st.oil) for (let i = 0; i < 200; i++) { const R = mulberry(i + 90); const ph = (t * .9 + R()) % 1; const o = SUB.xf[1].localToWorld(V((R() - .5) * 8, 7 - ph * 7, 2.6)); put(PD, o.x, o.y, o.z); }
  // snow / rain
  PSN.p.material.size = .6; PSN.p.material.opacity = .8;
  if (st.snow || st.rainy) { const cp = camera.position; for (let i = 0; i < 3000; i++) { const R = mulberry(i + 400); const s = st.rainy ? 120 : 10; put(PSN, cp.x + ((R() * 200 - cp.x * 0 + Math.sin(t + i) * 3) % 200) - 100, cp.y + ((((R() * 120 - t * s) % 120) + 120) % 120) - 60, cp.z + R() * 200 - 100); } PSN.p.material.size = st.rainy ? .3 : .6; }
  P.forEach(p => { p.g.attributes.position.needsUpdate = true; p.g.setDrawRange(0, p.n); });
  // cell signal rings
  rings.forEach((r, i) => { r.visible = false; if (!st.cell) return; const sg = st.cell.sig; if (sg <= 0) return; const u = ((t * .6) - i * .25) % 1; if (u < 0) return; r.visible = true; r.rotation.set(Math.PI / 2, 0, 0); r.position.copy(CELLP).add(CELL.top); r.scale.setScalar(4 + u * 40); r.material.opacity = (1 - u) * .9 * sg; });
  // threat markers
  markers.forEach((m, i) => { m.visible = false; const mk = st.marks?.[i]; if (!mk) return; const a = seg(t, mk[1], mk[1] + .3); if (a <= 0) return; m.visible = true; m.position.copy(mk[0]); m.scale.setScalar(60 * (1 + .2 * Math.sin(t * 6 + i))); m.material.opacity = a; });
  post.dof.focus = dist; post.dof.aper = dist < 20 ? .4 : .8; post.dof.maxCoc = 4;
  post.composer.render();
  // overlay
  OV.clear();
  if (st.tint) { OV.g.save(); OV.g.fillStyle = `rgba(170,20,10,${st.tint})`; OV.g.fillRect(0, 0, W, H); OV.g.restore(); }
  if (!CLEAN) {
    drawMap(st, t); drawUtils(st, t); drawHud(st, t); tags(st, t); chapterCard(t); nextCard(t); cards(st, t); drawFreq(st, t); drawBal(st, t); drawClock(st, t);
    OV.caption(CAP, t);
  }
  const cuts = S.map(s => s[0]).filter(x => x > .5); const ct = cuts.find(x => t >= x && t < x + .06); OV.flash(ct ? .12 : 0);
  if (st.flash) OV.flash(st.flash);
  if (st.fade) OV.flash(st.fade, '#000000');
  if (t < .5) OV.flash(1 - t / .5, '#000000');
}
// —— screens ——
function drawSchem(g, w, h, t, st) {
  g.fillStyle = '#071425'; g.fillRect(0, 0, w, h); const R = mulberry(5); const N = []; for (let i = 0; i < 18; i++) N.push([60 + R() * (w - 120), 60 + R() * (h - 120)]);
  g.lineWidth = 6; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const d = Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]); if (d > w * .22) continue; const red = st === 'frozen' && (i + j) % 3 === 0; g.strokeStyle = red ? '#ff3a2a' : '#2fd27a'; g.beginPath(); g.moveTo(...N[i]); g.lineTo(...N[j]); g.stroke(); }
  for (const n of N) { g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(n[0], n[1], 9, 0, 7); g.fill(); }
}
function drawCtrl(s, t) {
  const { ctx: g, c, tex } = CTRL.wall; drawSchem(g, c.width, c.height, t, s.mode);
  g.font = '800 46px Figtree'; g.fillStyle = s.mode === 'alarm' ? '#ff3a2a' : '#e8f0ff'; g.fillText(s.mode === 'alarm' ? 'GRID EMERGENCY' : s.mode === 'frozen' ? 'ALARMS: OK' : 'SYSTEM STATUS', 40, 70); if (s.mode === 'alarm' && Math.sin(t * 8) > 0) { g.strokeStyle = '#ff3a2a'; g.lineWidth = 16; g.strokeRect(8, 8, c.width - 16, c.height - 16); }
  if (s.mode === 'wiped' || s.mode === 'spy') { g.fillStyle = s.mode === 'wiped' ? '#000' : 'rgba(0,0,0,.6)'; g.fillRect(0, 0, c.width, c.height); }
  tex.needsUpdate = true;
  CTRL.mons.forEach((m, i) => { const g2 = m.ctx, w = m.c.width, h = m.c.height;
    if (s.mode === 'wiped') { g2.fillStyle = '#000'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#ff3a2a'; g2.font = '800 40px Figtree'; g2.fillText('SYSTEM ERASED', 40, 200); }
    else if (s.mode === 'spy') { drawSchem(g2, w, h, t); g2.fillStyle = 'rgba(0,0,0,.55)'; g2.fillRect(0, 0, w, h); if (i === 1 && Math.sin(t * 5) > -.3) { g2.fillStyle = '#ff2a1a'; g2.beginPath(); g2.arc(w * .62, h * .4, 14, 0, 7); g2.fill(); g2.font = '700 22px Figtree'; g2.fillText('unknown device', w * .62 + 24, h * .4 + 8); } }
    else if (s.mode === 'shed' && i === 1) { g2.fillStyle = '#0b1a2c'; g2.fillRect(0, 0, w, h); g2.font = '800 34px Figtree'; g2.fillStyle = '#fff'; g2.fillText('FREQUENCY ' + (59.4 - .1 * Math.sin(t)).toFixed(2) + ' Hz', 40, 80); const k = s.k || 0; g2.fillStyle = k > .5 ? '#a01810' : '#d8301f'; g2.beginPath(); g2.roundRect(140, 170, 360, 140, 20); g2.fill(); g2.fillStyle = '#fff'; g2.font = '900 46px Figtree'; g2.fillText('LOAD SHED', 200, 258); }
    else if (s.mode === 'cursor' && i === 1) { g2.fillStyle = '#0b1a2c'; g2.fillRect(0, 0, w, h); g2.font = '800 26px Figtree'; g2.fillStyle = '#9fb3c8'; g2.fillText('SUBSTATION BREAKERS', 30, 46); for (let b = 0; b < 6; b++) { const x = 40 + (b % 3) * 190, y = 90 + Math.floor(b / 3) * 140; const open = b < (s.k || 0); g2.fillStyle = open ? '#d8301f' : '#2fd27a'; g2.beginPath(); g2.roundRect(x, y, 160, 110, 14); g2.fill(); g2.fillStyle = '#fff'; g2.font = '800 26px Figtree'; g2.fillText(open ? 'OPEN' : 'CLOSED', x + 26, y + 66); }
      const cu = s.cur || 0; const tb = Math.min(5, Math.floor(s.k || 0)); const tx = 40 + (tb % 3) * 190 + 80, ty = 90 + Math.floor(tb / 3) * 140 + 55; const cx = cu < 1 ? lerp(560, 300, eio(cu)) + Math.sin(t * 3) * 20 : s.k ? tx + Math.sin(t * 20) * 2 : 300 + Math.sin(t * 2) * 60, cy = cu < 1 ? lerp(340, 160, eio(cu)) : s.k ? ty : 200 + Math.cos(t * 1.7) * 40;
      g2.fillStyle = '#fff'; g2.strokeStyle = '#000'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(cx, cy); g2.lineTo(cx, cy + 40); g2.lineTo(cx + 11, cy + 30); g2.lineTo(cx + 26, cy + 30); g2.closePath(); g2.fill(); g2.stroke(); }
    else { drawSchem(g2, w, h, t, s.mode); }
    m.tx.needsUpdate = true; });
}
function drawSrv(s, t) { const { ctx: g, c, tx } = SRV.scr; const w = c.width, h = c.height;
  if (s.mode === 'locked') { g.fillStyle = Math.sin(t * 4) > 0 ? '#8a0e08' : '#6a0a06'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 56px Figtree'; g.textAlign = 'center'; g.fillText('FILES ENCRYPTED', w / 2, 170); g.font = '700 30px Figtree'; g.fillText('Pay to get your data back', w / 2, 230); g.lineWidth = 12; g.strokeStyle = '#fff'; g.beginPath(); g.arc(w / 2, 300, 30, Math.PI, 0); g.stroke(); g.fillRect(w / 2 - 45, 300, 90, 70); g.textAlign = 'left'; }
  else { g.fillStyle = '#0b1a2c'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fb3c8'; g.font = '700 28px Figtree'; g.fillText('REMOTE ACCESS (VPN)', 60, 80); g.fillText('user: old_account', 60, 150); g.fillStyle = '#fff'; g.fillRect(60, 180, 520, 60); g.fillStyle = '#000'; g.font = '800 40px Figtree'; g.fillText('•'.repeat(Math.round((s.k || 0) * 10)), 80, 225);
    if (s.mode === 'granted') { g.fillStyle = '#d8301f'; g.font = '900 44px Figtree'; g.fillText('ACCESS GRANTED', 60, 320); } }
  tx.needsUpdate = true; }
// —— overlay helpers ——
const HOT = { bg: 'rgba(200,80,10,.9)' }, RED = { bg: 'rgba(170,25,20,.9)' }, ICE = { bg: 'rgba(40,110,170,.9)' }, OK = { bg: 'rgba(20,120,80,.9)' };
function tags(st, t) {
  for (const [text, p, off, a, kind] of st.tags || []) { if (!(a > 0)) continue; const s = toScreen(p.clone().add(st._ref)); if (s[2] > 1) continue; const hw = text.length * 9 + 30;
    OV.tag(text, clamp(s[0] + off[0], hw + 20, W - hw - 20), clamp(s[1] + off[1], 60, H * .72), s[0], s[1], a, kind === 'hot' ? HOT : kind === 'red' ? RED : kind === 'ice' ? ICE : kind === 'ok' ? OK : {}); }
}
function box(g, x, y, w, label, val, warn) { g.fillStyle = warn ? 'rgba(170,25,20,.85)' : 'rgba(10,22,34,.72)'; g.beginPath(); g.roundRect(x, y, w, 70, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 18px Figtree'; g.fillText(label, x + 18, y + 10); g.fillStyle = '#fff'; g.font = '800 32px Figtree'; g.fillText(val, x + 18, y + 31); }
function drawHud(st, t) { const h = st.hud; if (!h) return; const g = OV.g; g.save(); g.textBaseline = 'top'; g.fillStyle = '#ff9a3c'; g.font = '800 22px Figtree'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText(h.label.toUpperCase(), 56, 46); g.restore(); }
function cards(st, t) {
  const g = OV.g;
  if (st.pill && st.pill[2] > 0) { const [text, kind, a] = st.pill; g.save(); g.globalAlpha = a; g.font = '800 34px Figtree'; const w = g.measureText(text).width + 70; g.fillStyle = kind === 'red' ? 'rgba(180,25,20,.92)' : kind === 'ok' ? 'rgba(20,120,80,.9)' : kind === 'hot' ? 'rgba(200,110,20,.9)' : 'rgba(10,22,34,.82)'; g.beginPath(); g.roundRect(W / 2 - w / 2, 120, w, 64, 32); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(text, W / 2, 164); g.restore(); }
  if (st.big && st.big.a > 0) { const b = st.big; g.save(); g.globalAlpha = b.a; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 20; const y = H * (b.y ?? .4); const s = .94 + .06 * eo(b.a); g.translate(W / 2, y); g.scale(s, s); g.font = '900 120px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText(b.text, 0, 0); if (b.sub) { g.font = '700 38px Figtree'; g.fillStyle = '#fff'; g.fillText(b.sub, 0, 64); } g.restore(); }
  const cy = st.hud ? 90 : 46;
  if (st.counter && st.counter[2] > 0) { const [lab, val, a] = st.counter; g.save(); g.globalAlpha = a; g.textBaseline = 'top'; g.font = '800 32px Figtree'; const w = Math.max(320, g.measureText(String(val)).width + 60, lab.length * 12 + 50); box(g, 52, cy, w, lab.toUpperCase(), String(val), false); g.restore(); }
  if (st.counter2 && st.counter2[2] > 0) { const [lab, val, a] = st.counter2; g.save(); g.globalAlpha = a; g.textBaseline = 'top'; g.font = '800 32px Figtree'; box(g, 52, cy + 82, Math.max(340, g.measureText(String(val)).width + 60), lab.toUpperCase(), String(val), true); g.restore(); }
  if (st.timer && st.timer.a > 0) { g.save(); g.globalAlpha = st.timer.a; g.font = '900 72px Figtree'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; g.fillText(st.timer.text, W / 2, H * .3); g.restore(); }
  if (st.checks) { g.save(); g.textBaseline = 'top'; g.font = '800 34px Figtree'; st.checks.forEach(([text, t0], i) => { const a = clamp((t - t0) / .3); if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(10,22,34,.78)'; const w = g.measureText(text).width + 50; g.beginPath(); g.roundRect(60, 200 + i * 74, w, 60, 14); g.fill(); g.fillStyle = st.checkCol || '#7dffa0'; g.fillText(text, 84, 210 + i * 74); }); g.restore(); }
}
// frequency gauge (top right) / big centre version
function gauge(g, cx, cy, r, v, big) {
  g.fillStyle = 'rgba(10,22,34,.8)'; g.beginPath(); g.roundRect(cx - r - 40, cy - r - 50, 2 * r + 80, r + 150, 20); g.fill();
  const ang = x => Math.PI + clamp((x - 59) / 2) * Math.PI;
  g.lineWidth = big ? 26 : 14; g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(cx, cy, r, Math.PI, 2 * Math.PI); g.stroke();
  g.strokeStyle = '#d8301f'; g.beginPath(); g.arc(cx, cy, r, ang(59), ang(59.4)); g.stroke(); g.strokeStyle = '#2fd27a'; g.beginPath(); g.arc(cx, cy, r, ang(59.9), ang(60.1)); g.stroke();
  const a = ang(v); g.strokeStyle = v < 59.5 ? '#ff4a3a' : '#fff'; g.lineWidth = big ? 10 : 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10)); g.stroke();
  g.textAlign = 'center'; g.fillStyle = v < 59.5 ? '#ff6a5a' : '#fff'; g.font = `900 ${big ? 96 : 46}px Figtree`; g.fillText(v.toFixed(2) + ' Hz', cx, cy + (big ? 100 : 54)); g.font = `700 ${big ? 30 : 18}px Figtree`; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('GRID FREQUENCY', cx, cy - r - (big ? 18 : 12));
}
function drawFreq(st, t) { const g = OV.g; if (st.freq && st.freq.a > 0) { g.save(); g.globalAlpha = st.freq.a; gauge(g, W - 230, 240, 130, st.freq.v, false); g.restore(); } if (st.freqBig && st.freqBig.a > 0) { g.save(); g.globalAlpha = st.freqBig.a; gauge(g, W / 2, H * .48, 260, st.freqBig.v, true); g.restore(); } }
function drawBal(st, t) { const b = st.bal; if (!b || !(b.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = b.a; const cx = W / 2, cy = 300; const tilt = clamp((b.d - b.s) * .5, -.35, .35) + (b.wob ? Math.sin(t * 3) * .05 : 0);
  g.fillStyle = 'rgba(10,22,34,.8)'; g.beginPath(); g.roundRect(cx - 360, cy - 150, 720, 260, 20); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy + 10); g.lineTo(cx - 30, cy + 90); g.lineTo(cx + 30, cy + 90); g.fill();
  g.translate(cx, cy); g.rotate(tilt); g.fillStyle = '#e8f0ff'; g.fillRect(-300, -6, 600, 12);
  g.font = '800 32px Figtree'; g.textAlign = 'center'; g.fillStyle = '#4fd1ff'; g.fillRect(-300, -6 - 70 * b.s, 140, 70 * b.s); g.fillStyle = '#ff9a3c'; g.fillRect(160, -6 - 70 * b.d, 140, 70 * b.d);
  g.fillStyle = '#fff'; g.fillText('SUPPLY', -230, 50); g.fillText('DEMAND', 230, 50); g.restore(); }
function drawClock(st, t) { const c2 = st.clock; if (!c2 || !(c2.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = c2.a; g.font = '800 34px Figtree'; const w = g.measureText(c2.text).width + 110; g.fillStyle = 'rgba(10,22,34,.82)'; g.beginPath(); g.roundRect(W - 56 - w, 150, w, 64, 32); g.fill(); g.strokeStyle = '#ff9a3c'; g.lineWidth = 4; g.beginPath(); g.arc(W - 56 - w + 38, 182, 16, 0, 7); g.moveTo(W - 56 - w + 38, 182); g.lineTo(W - 56 - w + 38, 172); g.moveTo(W - 56 - w + 38, 182); g.lineTo(W - 56 - w + 46, 186); g.stroke(); g.fillStyle = '#fff'; g.fillText(c2.text, W - 56 - w + 68, 194); g.restore(); }
// —— US map ——
const US = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-94.8, 49.4], [-89.6, 48], [-84.8, 46.6], [-83.5, 46], [-82.5, 43], [-79, 43.3], [-76.5, 44.2], [-74.7, 45], [-71.5, 45], [-70, 46.7], [-67.8, 47.1], [-67, 44.8], [-70, 43.7], [-70.6, 42.6], [-70, 41.6], [-71.9, 41.3], [-74, 40.6], [-74.9, 38.9], [-75.9, 37], [-75.5, 35.2], [-77.9, 33.9], [-79.2, 33.2], [-81, 32], [-81.4, 30.7], [-80, 26.7], [-80.4, 25.2], [-81.8, 25.9], [-82.8, 27.9], [-83, 29.1], [-84.3, 30], [-86, 30.4], [-88, 30.4], [-89.6, 30.2], [-89.4, 29], [-90.5, 29.1], [-92, 29.6], [-93.8, 29.7], [-94.7, 29.4], [-96.4, 28.4], [-97.2, 27.6], [-97.2, 26], [-99.1, 26.4], [-100.4, 28.1], [-101.4, 29.8], [-102.4, 29.8], [-103.1, 29], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-111.1, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6], [-121.9, 36.6], [-122.5, 37.8], [-123.8, 39.8], [-124.2, 41.9], [-124.1, 43.7], [-123.9, 46.2]];
const TX = [[-102, 32.8], [-100, 34.3], [-97.5, 33.9], [-95.5, 33.8], [-94.6, 32], [-95.3, 30.3], [-94.7, 29.4], [-96.4, 28.4], [-97.2, 27.6], [-97.2, 26], [-99.1, 26.4], [-100.4, 28.1], [-101.4, 29.8], [-102.4, 29.8], [-103.1, 29], [-104, 30], [-103.5, 31.5]];
const ROUTE = [[-95.4, 29.8], [-91, 30.5], [-88, 32.5], [-84.4, 33.8], [-81, 35.2], [-77.5, 37.5], [-75.5, 39.8], [-74.2, 40.6]];
const MK = 26, MX = W / 2 - (58 * .79 * MK) / 2, MY = H * .17;
const pj = ([lo, la]) => [MX + (lo + 125) * .79 * MK, MY + (50 - la) * MK];
function poly(g, P) { g.beginPath(); P.forEach((p, i) => { const [x, y] = pj(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }
function drawMap(st, t) { const m = st.map; if (!m || !(m.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = m.a;
  g.fillStyle = 'rgba(6,12,22,.6)'; g.fillRect(0, 0, W, H);
  const sep = (m.sep || 0) * 10; const xw = pj([-104, 0])[0];
  // east
  g.save(); g.translate(sep, 0); poly(g, US); g.fillStyle = m.e ? `rgba(79,209,255,${.25 + .45 * m.e})` : 'rgba(255,255,255,.12)'; g.fill(); g.restore();
  // west (clip)
  g.save(); g.translate(-sep, 0); g.beginPath(); g.rect(0, 0, xw, H); g.clip(); poly(g, US); g.fillStyle = m.w ? `rgba(125,255,160,${.25 + .45 * m.w})` : 'rgba(255,255,255,.12)'; g.fill(); g.restore();
  g.save(); g.translate(0, sep * .6); poly(g, TX); g.fillStyle = m.x ? `rgba(255,154,60,${.3 + .5 * m.x})` : 'rgba(255,255,255,.12)'; g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; poly(g, US); g.stroke();
  g.font = '800 30px Figtree'; g.textAlign = 'center'; g.fillStyle = '#fff';
  if (m.e) { g.globalAlpha = m.a * m.e; g.fillText('EAST', ...pj([-86, 39])); } if (m.w) { g.globalAlpha = m.a * m.w; g.fillText('WEST', ...pj([-115, 41])); } if (m.x) { g.globalAlpha = m.a * m.x; g.fillText('TEXAS', ...pj([-99, 31])); } g.globalAlpha = m.a;
  if (m.ne > 0) { const [x, y] = pj([-79, 42]); const r = 40 + m.ne * 230; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.92)'); gr.addColorStop(.8, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#ff3a2a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * .85, 0, 7); g.stroke(); }
  if (m.route > 0) { g.strokeStyle = '#ff9a3c'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); const n = (ROUTE.length - 1) * m.route; for (let i = 0; i <= Math.floor(n); i++) { const [x, y] = pj(ROUTE[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); } const i0 = Math.floor(n), f = n - i0; if (i0 < ROUTE.length - 1) { const a = pj(ROUTE[i0]), b = pj(ROUTE[i0 + 1]); g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } g.stroke();
    if (m.routeLab > 0) { g.globalAlpha = m.a * m.routeLab; g.fillStyle = '#ff9a3c'; g.font = '900 44px Figtree'; g.fillText('≈ 8,800 km', ...pj([-84, 37.6])); g.globalAlpha = m.a; } for (const [p, lab] of [[ROUTE[0], 'Texas'], [ROUTE[ROUTE.length - 1], 'New York']]) { const [x, y] = pj(p); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.font = '800 24px Figtree'; g.fillText(lab, x + 10, y + 40); } }
  for (const [lab, lo, la, a] of m.dots || []) { if (a <= 0) continue; const [x, y] = pj([lo, la]); g.globalAlpha = m.a * a; g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(x, y, 12 + 4 * Math.sin(t * 6), 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 26px Figtree'; g.textAlign = lo > -90 ? 'right' : 'left'; g.fillText(lab, x + (lo > -90 ? -20 : 20), y - 16); g.textAlign = 'center'; }
  g.restore(); }
function drawUtils(st, t) { const u = st.utils; if (!u || !(u.a > 0)) return; const g = OV.g; g.save(); g.globalAlpha = u.a; g.fillStyle = 'rgba(6,12,22,.7)'; g.fillRect(0, 0, W, H); const cols = 75, rows = 40, s = 18, x0 = W / 2 - cols * s / 2, y0 = H * .14; for (let i = 0; i < cols * rows; i++) { const x = x0 + (i % cols) * s, y = y0 + Math.floor(i / cols) * s; const weak = i === 1712; g.fillStyle = weak && u.red > 0 ? `rgba(255,${80 - 60 * u.red},50,1)` : 'rgba(127,227,255,.75)'; g.beginPath(); g.arc(x, y, weak ? 4 + 10 * u.red : 4, 0, 7); g.fill(); } if (u.red > 0) { g.globalAlpha = u.a * u.red; g.fillStyle = '#fff'; g.font = '800 30px Figtree'; g.fillText('the weakest one', x0 + (1712 % cols) * s + 26, y0 + Math.floor(1712 / cols) * s + 10); } g.restore(); }
function chapterCard(t) { for (let k = 1; k < CH.length; k++) { const a = env(t, c(k) - .1, c(k) + 3.2, .3, .6); if (a <= 0) continue; const g = OV.g; g.save(); g.globalAlpha = a; g.textAlign = 'right'; g.font = '800 22px Figtree'; g.fillStyle = '#ff9a3c'; g.fillText('CHAPTER ' + (k + 1), W - 56, 66); g.font = '800 40px Figtree'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12; g.fillText(CHN[k], W - 56, 112); g.restore(); } }
function nextCard(t) { for (let k = 1; k < CH.length; k++) { const te = CH[k - 1][1]; const a = env(t, te - 3.2, c(k) - .15, .3, .25); if (a <= 0) continue; const g = OV.g; g.save(); g.globalAlpha = a; g.font = '800 30px Figtree'; const txt = NEXT[k]; const w = g.measureText(txt).width + 150; const x = W - 56 - w, y = 46; g.fillStyle = 'rgba(10,22,34,.78)'; g.beginPath(); g.roundRect(x, y, w, 64, 16); g.fill(); g.fillStyle = '#ff9a3c'; g.fillText('NEXT ▸', x + 22, y + 43); g.fillStyle = '#fff'; g.fillText(txt, x + 128, y + 43); g.restore(); } }

const P0 = +(QS.get('p0') || 0), P1d = QS.has('p1') ? +QS.get('p1') : DUR;
window.DUR = P1d - P0; window.EV = P0 === 0 && P1d === DUR ? EV : []; window.render = t => render(t + P0); window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t + P0); return OV.texts.slice(); };
window.DBG = { camera, scene, S };
window.READY = true;
