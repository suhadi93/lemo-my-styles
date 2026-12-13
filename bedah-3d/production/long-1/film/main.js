// What Really Happens If an Elevator Cable Snaps — Bedah 3D long-form (1920×1080, 30 fps). Rendered in parts: ?p0=&p1= (film seconds)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, env, mulberry, spring } from '/core/lib.js';
import { makeTextures, makeSky, mat, box } from './world.js';
import { makeMannequin, POSE, poseAt, applyPose as AP0, walkPose, blendPose } from './people.js';
const applyPose = (m, p) => AP0(m, blendPose(p, p, 0));
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, CH, at } from './story.js';
import { makeTower, placeRig, NF, FH, PIT, MR, SHX, SHY, SHR, CWX, K_CW, GX, GY, GZ, GR, SZ0, floorY } from './tower.js';
import { makeOtis, placeOtis, makeSkyline, makeRopeMacro, makeEmpire, OX, SKX, RMX, EX } from './sets.js';

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 60px Figtree'); await document.fonts.load('700 30px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .03, 1500);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .4, aoThickness: .6, aoScale: 1.2, aoAmt: .45 });
post.bloom.strength = .5; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .28;
makeTextures();
const sky = makeSky(scene, renderer);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— sets ——
const before = new Set(scene.children); const R = makeTower(scene); const TOWER = scene.children.filter(o => !before.has(o));
const O = makeOtis(scene), S = makeSkyline(scene), M = makeRopeMacro(scene), E = makeEmpire(scene);
const lobbyL = new THREE.PointLight('#ffe8c8', 8, 14, 1.6); lobbyL.position.set(0, 3.0, -4.5); scene.add(lobbyL);
const mrL = new THREE.PointLight('#fff1dc', 25, 14, 1.4); mrL.position.set(-.5, MR + 2.9, -1.2); scene.add(mrL);
const camL = new THREE.PointLight('#dfe8ff', 0, 12, 1.5); scene.add(camL);
const pitL = new THREE.PointLight('#fff1dc', 0, 8, 1.4); pitL.position.set(.5, PIT + 2.2, .8); scene.add(pitL);
// people
const P1 = makeMannequin({ shirt: '#3f6f9a', pants: '#3b3a40' }); scene.add(P1);
const BETTY = makeMannequin({ shirt: '#7a3f5f', pants: '#3a3035' }); scene.add(BETTY);
const MECH = makeMannequin({ shirt: '#d07a2a', pants: '#3a4a5a' }); scene.add(MECH);
{ const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2c230', { roughness: .4 })); h.position.y = .2; MECH.userData.J.neck.add(h); }
// air in the shaft (1945: the air cushion under the falling car)
const NA = 500, aG = new THREE.BufferGeometry(), aPos = new Float32Array(NA * 3); aG.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
const air = new THREE.Points(aG, new THREE.PointsMaterial({ color: '#ff9a3c', size: .05, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); air.frustumCulled = false; scene.add(air);
const aS = []; { const Ra = mulberry(31); for (let i = 0; i < NA; i++) aS.push([Ra(), Ra(), Ra()]); }

// —— timeline ——
const c = (k, i) => CH[k][i];
const T = {
  // 01
  stepIn: at('you step in'), close: at('the doors close'), few: at('and for a few'), ground: at('the ground', 0, true), everyone: at('almost everyone'), whatIf: at('what if the'),
  movies: at('in movies'), breaks: at('the cable breaks'), flicker: at('the lights flicker'), drops: at('and the elevator drops'), thing: at('but here\'s the thing'), real: at('in real life'),
  see: at('and when you see'), understand: at('you\'ll understand why'), today: at('today we\'re going'), cables: at('the cables the motor'), motor: at('the motor'), brakes: at('the brakes'),
  weight: at('the hidden weight'), clever: at('and the clever'), saves: at('and still saves'), atEnd: at('and at the end'), woman: at('the one woman'), open: at('let\'s open it up'),
  // 02
  shaft: at('this is the shaft'), top: at('at the top'), insideIt: at('inside it an electric'), sheave: at('called the sheave'), wrap: at('steel cables wrap'), oneSide: at('on one side'),
  otherSide: at('on the other side'), stack: at('a huge stack'), cwIs: at('the counterweight is about'), half: at('plus roughly half'), goesUp: at('so when the car goes up'), goesDown: at('and when the car goes down'),
  pass: at('they pass each other'), why: at('why bother'), onlyDiff: at('it only has to lift'), energy: at('that saves a huge'), rails: at('and on each side'), train: at('the car slides'), remember: at('remember those rails'),
  // 03
  deal: at('first let\'s deal'), closer: at('look closer'), typical: at('a typical passenger'), four: at('four six or even'), six: at('six or even'), eight: at('even eight', 0, true), made: at('and each rope is made'),
  strands: at('twisted into strands'), again: at('and then twisted again'), important: at('here\'s the important part'), anyOne: at('any one of those'), codes: at('and building codes'), whole: at('the whole set'),
  forCar: at('so for a car'), every: at('every single rope'), sameMoment: at('at the same moment'), warn: at('and ropes don\'t'), oneAtATime: at('wires break one'), inspect: at('and inspectors check'),
  replace: at('and replace the ropes'), anyway: at('but let\'s say it happens'), snapAll: at('every cable snaps', 0, true),
  // 04
  y1854: at('in eighteen fifty four'), mechanic: at('a mechanic named'), crazy: at('then he did'), told: at('he told his assistant'), gasped: at('the crowd gasped'), dropped4: at('the platform dropped'),
  stopped: at('and then it stopped'), invented: at('otis had invented'), idea: at('and the idea'), mounted: at('he mounted a strong'), asLong: at('as long as the rope'), moment: at('but the moment'),
  snappedOpen: at('the spring snapped'), teeth: at('and pushed metal teeth'), locked4: at('the platform locked'), before: at('before this nobody'), without: at('and without elevators'), after: at('after otis'),
  up1: at('and up', 0), up2: at('and up', 1), skys: at('skyscrapers as we know'), manCut: at('with a man cutting'), modern: at('modern elevators still'), smarter: at('but it\'s become'),
  // 05
  backTop: at('back at the top'), gov: at('it\'s called the governor'), loop: at('a separate loop'), attached: at('and this rope is attached'), whenever: at('so whenever the car'), insideGov: at('inside the governor'),
  faster: at('when the wheel spins'), normal: at('at normal speed'), tooFast: at('but if the car starts'), swingFar: at('the weights swing out far'), grabs: at('and the governor grabs'), watch: at('now watch the car'),
  stillFalling: at('it\'s still falling'), notMoving: at('but the governor rope isn\'t'), lever: at('so it pulls on a lever'), yanks: at('that lever yanks'), jam: at('the wedges jam'), slows: at('and the car slows'),
  stops: at('and stops', 1), noMatter: at('it doesn\'t matter'), noElec: at('the governor doesn\'t need'), gravity: at('just gravity'),
  // 06
  more: at('and there\'s more'), ownBrake: at('the motor has its own'), clever6: at('and here\'s the clever'), heldOpen: at('it\'s held open'), springs: at('springs push the brake'), power: at('so if the power'),
  slams: at('the brake slams'), bottom: at('at the very bottom'), buffers: at('there are buffers'), bigSprings: at('big springs'), ever: at('if a car ever'), doors6: at('then there are the doors'),
  eachDoor: at('each floor\'s door'), onlyOpen: at('it can only open'), wontMove: at('and the car won\'t'), lCables: at('cables governor'), lGov: at('governor safety wedges'), lWedges: at('safety wedges'),
  lBrake: at('the motor brake'), lBuffers: at('buffers door locks'), lLocks: at('door locks'), allFail: at('to fall all the way'), billions: at('that\'s why elevators'), accidents: at('most elevator accidents'), repair: at('they happen to the people'),
  // 07
  happened: at('but it has happened'), july: at('july twenty eighth'), fog: at('a thick fog'), b25: at('a b twenty five'), crashes: at('crashes into the empire'), near79: at('near the seventy ninth'),
  operator: at('an elevator operator'), hurt: at('is badly hurt'), rescuers: at('rescuers put her'), damaged: at('but the crash'), asDoors: at('and as the doors closed'), snapped: at('they snapped'),
  dropped: at('the car dropped'), survived: at('and she survived'), how: at('how part of it'), cablesFell: at('the broken cables fell'), coil: at('piled up into a coil'), softened: at('that softened'),
  narrow: at('and the car was falling'), air: at('so the air'), injuries: at('she had a broken back'), months: at('but five months'), rode: at('and she even rode'), record: at('it\'s still the record'),
  // 08
  whatDo: at('so what should you do'), panic: at('first don\'t panic'), stuckIs: at('a stuck elevator is'), lockedIn: at('the car is locked'), alarm: at('press the alarm'), phone: at('or use the phone'),
  help: at('help will come'), dontTry: at('and don\'t try'), hurtHere: at('that\'s where people'), trick: at('and forget the trick'), jump: at('where you jump'), sameSpeed: at('you\'d be falling'),
  noHelp: at('jumping doesn\'t help'), truth: at('the truth is'), behind: at('behind those walls'), onlyJob: at('whose only job'), nextTime: at('so next time'), know: at('you\'ll know exactly'),
  want: at('and if you want'), subscribe: at('subscribe'),
};
const F7 = { t0: T.snapped + .35, t1: Math.min(T.survived - .35, T.dropped + 3.6) };
T.cutRope = T.gasped - .35; T.snap1 = T.breaks + .5; T.land1 = T.drops + 2.6;

// —— car motion ——
const tw = (t, a, b, y0, y1, f = eio) => lerp(y0, y1, f(seg(t, a, b)));
function makeFall(y0, t0, ts, te, drop) {   // accelerate t0→ts, decelerate ts→te; total drop `drop`
  const N = 600, v = [], dt = (te - t0) / N; let s = 0; const prof = [];
  for (let i = 0; i <= N; i++) { const t = t0 + i * dt; const vv = t < ts ? Math.pow(seg(t, t0, ts), 1.3) : 1 - eio(seg(t, ts, te)) * 1; prof.push(s); s += vv * dt; }
  return t => { if (t <= t0) return y0; if (t >= te) return y0 - drop; const k = (t - t0) / dt, i = Math.floor(k); return y0 - drop * lerp(prof[i], prof[Math.min(N, i + 1)], k - i) / s; };
}
const fall5 = makeFall(44, T.tooFast + .4, T.slows - .2, T.stops + .3, 24);
function carState(t) {
  const st = { frozenCW: 56, carY: 0, n: 8, snap: 0, recoil: 0, glowRope: 0, glowCW: 0, only: null, red: 0, frozenRope: null };
  if (t < c(1, 0) - .6) {                                     // 01
    st.carY = tw(t, T.close + 1.4, T.ground + .3, 0, 63);
    if (t > T.snap1 && t < T.thing) { st.snap = 1; st.frozenCW = 63; st.recoil = seg(t, T.snap1, T.snap1 + .5); st.red = 1; st.glowRope = 1; st.carY = t < T.drops ? 63 : lerp(63, 0, ei(seg(t, T.drops, T.land1))); }
    if (t >= T.thing) st.carY = tw(t, T.thing, T.thing + 1.6, 0, 63, eo);
    if (t > T.cables && t < T.motor) st.glowRope = 1; if (t > T.weight && t < T.clever) st.glowCW = .22;
  } else if (t < c(2, 0) - .6) {                              // 02
    st.carY = 21 + 1.5 * eio(seg(t, T.insideIt, T.wrap)); if (t > T.goesUp) st.carY = tw(t, T.goesUp, T.goesDown - .1, 22.5, 60); if (t > T.goesDown) st.carY = tw(t, T.goesDown, T.why - .2, 60, 21);
    st.glowRope = env(t, T.wrap, T.otherSide + 1, .3, .4); st.glowCW = .22 * env(t, T.stack, T.goesUp, .3, .4);
  } else if (t < c(3, 0) - .6) {                              // 03
    st.carY = 56; st.n = t < T.typical ? 8 : t < T.six ? 4 : t < T.eight - .25 ? 6 : 8;
    st.glowRope = env(t, T.typical, T.made, .2, .3) + env(t, T.anyOne, T.forCar, .2, .3) + env(t, T.every, T.warn, .2, .3) + env(t, T.replace, T.anyway, .3, .3);
    if (t > T.anyOne && t < T.forCar) st.only = 0, st.n = t < T.codes ? 1 : 8; if (t > T.every && t < T.warn) st.red = 1;
    if (t > T.snapAll) { st.snap = 1; st.recoil = seg(t, T.snapAll, T.snapAll + .5); st.carY = 56 - 4 * Math.pow(seg(t, T.snapAll + .2, c(3, 0) - .6), 2); }
  } else if (t < c(4, 0) - .6) { st.carY = 40; }               // 04 (modern idea at the end)
  else if (t < c(5, 0) - .6) {                                // 05
    st.carY = tw(t, T.whenever, T.insideGov, 56, 52); if (t > T.faster) st.carY = tw(t, T.faster, T.normal, 52, 44);
    if (t > T.tooFast) { st.carY = fall5(t); st.snap = 1; st.frozenCW = 44; st.recoil = 1; }
    if (t > T.grabs) st.frozenRope = fall5(T.grabs + .3);
  } else if (t < c(6, 0) - .6) {                              // 06
    st.carY = 28; if (t > T.bottom) st.carY = t < T.ever ? 3.5 : tw(t, T.ever + .3, T.doors6 - .3, 3.5, -.38, x => x < .85 ? eio(x / .85) * .93 : .93 + .07 * eo((x - .85) / .15));
    if (t > T.doors6) st.carY = tw(t, T.wontMove + 1.2, T.lCables - .2, 0, 14); if (t > T.lCables) st.carY = 35; if (t > T.accidents) st.carY = 14;
    st.glowRope = env(t, T.lCables, T.lGov, .1, .1) + env(t, T.allFail, T.billions, .3, .3);
  } else if (t < c(7, 0) - .6) {                              // 07
    st.carY = 70; if (t > T.snapped) { st.snap = 1; st.frozenCW = 70; st.recoil = seg(t, T.snapped, T.snapped + .5); st.carY = lerp(70, -.38, Math.pow(seg(t, F7.t0, F7.t1), 2)); }
    if (t > T.narrow) { st.carY = tw(t, T.narrow, T.injuries - .3, 12, .2, x => x); }
    if (t > T.months) { st.snap = 0; st.carY = 0; }
  } else {                                                    // 08
    st.carY = 5.2; if (t > T.trick) { st.carY = 40 - 18 * Math.pow(seg(t, T.trick + .4, T.truth - .2), 2); st.n = 0; }
    if (t > T.truth) { st.carY = 35; st.n = 8; } if (t > T.nextTime) st.carY = 0;
    st.glowRope = env(t, T.behind, T.nextTime, .4, .3);
  }
  st.cwY = st.snap ? K_CW - st.frozenCW : K_CW - st.carY;
  return st;
}
// which set is visible
function setAt(t) {
  if (t > T.atEnd + .1 && t < T.open - .1) return 'empire';
  if (t > T.made - .1 && t < T.important - .1) return 'macro'; if (t > T.oneAtATime - .1 && t < T.inspect - .1) return 'macro';
  if (t > c(3, 0) - .6 && t < T.before - .1) return 'otis'; if (t > T.before - .1 && t < T.manCut - .1) return 'sky'; if (t > T.manCut - .1 && t < T.modern - .1) return 'otis';
  if (t > c(6, 0) - .6 && t < T.operator - .1) return 'empire';
  if (t > T.billions - .1 && t < T.accidents - .1) return 'tower';
  return 'tower';
}

// —— camera: piecewise keys; K(t, keys) eases between consecutive [t, pos, look, fov] ——
function K(t, keys) {
  let i = 0; while (i < keys.length - 1 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = b === a ? 0 : eio(seg(t, a[0], b[0]));
  const ev = (v, tt) => typeof v === 'function' ? v(tt) : v;
  const pa = ev(a[1], t), pb = ev(b[1], t), la = ev(a[2], t), lb = ev(b[2], t);
  return { p: V(...pa.map((x, j) => lerp(x, pb[j], u))), l: V(...la.map((x, j) => lerp(x, lb[j], u))), fov: lerp(a[3] || 40, b[3] || 40, u) };
}
let ST; const cy = () => ST.carY, cw = () => ST.cwY;
function cam(t) {
  // 01
  if (t < T.few) return K(t, [[0, [.6, 1.65, -7.2], [0, 1.4, -1], 42], [T.close - .4, [.3, 1.6, -5.2], [0, 1.4, -1], 40], [T.close + .5, [0, 1.6, -4.4], [0, 1.4, -1], 38], [T.few, [0, 1.6, -4.0], [0, 1.4, -1], 38]]);
  if (t < T.whatIf) return K(t, [[T.few, [38, 30, 80], [0, 34, 0], 40], [T.everyone, [26, 52, 62], [0, 58, 0], 38], [T.whatIf, [18, 62, 40], [0, 64, 0], 36]]);
  if (t < T.movies) return K(t, [[T.whatIf, [1.2, 66.4, 1.1], [0, 68.6, 0], 50], [T.movies, [1.1, 66.5, 1.0], [0, 68.8, 0], 48]]);
  if (t < T.flicker) return K(t, [[T.movies, [1.2, 66.4, 1.1], [0, 68.4, 0], 50], [T.flicker, [1.1, 66.6, 1.0], [0, 69, 0], 50]]);
  if (t < T.drops) return K(t, [[T.flicker, [.2, 64.6, .85], [0, 64.8, -.6], 60], [T.drops, [.2, 64.6, .85], [0, 64.8, -.6], 62]]);
  if (t < T.see) return K(t, [[T.drops, [30, 40, 72], [0, 30, 0], 44], [T.thing, [32, 42, 74], [0, 32, 0], 44], [T.real, [40, 45, 90], [0, 45, 0], 44], [T.see, [44, 48, 98], [0, 46, 0], 44]]);
  if (t < T.today) return K(t, [[T.see, [26, 86, 50], [0, 86, 0], 40], [T.see + 1.0, [26, 5, 50], [0, 4, 0], 40], [T.understand, [50, 30, 50], [0, 40, 0], 44], [T.today, [55, 40, 70], [0, 44, 0], 44]]);
  if (t < T.cables) return K(t, [[T.today, [55, 40, 70], [0, 44, 0], 44], [T.cables, [45, 60, 60], [0, 60, 0], 40]]);
  if (t < T.motor) return K(t, [[T.cables, [1.8, 72, 1.0], [-.2, 75, 0], 50], [T.motor, [1.6, 74, 1.0], [-.3, 77, 0], 50]]);
  if (t < T.brakes) return K(t, [[T.motor, [2.2, SHY + .4, 3.0], [SHX, SHY, -.6], 45], [T.brakes, [1.8, SHY + .5, 2.6], [SHX, SHY, -.6], 45]]);
  if (t < T.weight) return K(t, [[T.brakes, [SHX + 1.4, SHY + .6, 2.2], [SHX, SHY + .2, .55], 45], [T.weight, [SHX + 1.2, SHY + .7, 2.0], [SHX, SHY + .2, .55], 45]]);
  if (t < T.clever) return K(t, [[T.weight, () => [.9, cw() + 2.6, 3.8], () => [CWX, cw() + 1.3, 0], 46], [T.clever, () => [.8, cw() + 2.2, 3.6], () => [CWX, cw() + 1.3, 0], 46]]);
  if (t < T.saves) return K(t, [[T.clever, [GX + 1.3, GY + .4, GZ + 1.6], [GX, GY, GZ], 45], [T.saves, [GX + 1.1, GY + .3, GZ + 1.4], [GX, GY, GZ], 45]]);
  if (t < T.atEnd) return K(t, [[T.saves, () => [.9, cy() - 2.0, 1.0], () => [1.15, cy() - .45, 0], 50], [T.atEnd, () => [.95, cy() - 1.8, .9], () => [1.15, cy() - .45, 0], 50]]);
  if (t < T.open) return K(t, [[T.atEnd, [EX + 110, 60, 160], [EX, 70, 0], 40], [T.open, [EX + 95, 70, 140], [EX, 78, 0], 40]]);
  if (t < c(1, 0) - .6) return K(t, [[T.open, [40, 40, 90], [0, 42, 0], 44], [T.open + 2.5, [30, 46, 105], [0, 44, 0], 44], [c(1, 0), [20, 46, 115], [0, 44, 0], 44]]);
  // 02
  if (t < T.top) return K(t, [[c(1, 0) - .6, [16, 44, 118], [0, 43, 0], 44], [T.top, [10, 44, 125], [0, 44, 0], 44]]);
  if (t < T.insideIt) return K(t, [[T.top, [10, MR - 4, 40], [-.5, MR + 1, 0], 40], [T.insideIt, [5, MR + 2.2, 9], [-.5, MR + 1.2, -.5], 42]]);
  if (t < T.wrap) return K(t, [[T.insideIt, [2.2, SHY + .6, 3.6], [SHX, SHY, -.6], 45], [T.sheave, [1.3, SHY + .3, 2.8], [SHX, SHY, 0], 45], [T.wrap, [1.1, SHY + .4, 2.6], [SHX, SHY, 0], 45]]);
  if (t < T.oneSide) return K(t, [[T.wrap, [.9, SHY + .5, 3.2], [SHX, SHY + .2, 0], 48], [T.oneSide, [.8, SHY + .3, 3.6], [SHX, SHY, 0], 48]]);
  if (t < T.otherSide) return K(t, [[T.oneSide, () => [3.4, cy() + 4.5, 6], () => [0, cy() + 2.2, 0], 44], [T.otherSide, () => [3.2, cy() + 4.2, 5.6], () => [0, cy() + 2.0, 0], 44]]);
  if (t < T.goesUp) return K(t, [[T.otherSide, () => [1.2, cw() + 2.6, 4.2], () => [CWX, cw() + 1.3, 0], 46], [T.cwIs, () => [.9, cw() + 2.0, 3.6], () => [CWX, cw() + 1.3, 0], 46], [T.goesUp, () => [.8, cw() + 1.8, 3.4], () => [CWX, cw() + 1.3, 0], 46]]);
  if (t < T.why) return K(t, [[T.goesUp, [2.6, 41, 13], [-.8, 41.2, 0], 46], [T.why, [3, 41, 14], [-.8, 41.2, 0], 46]]);
  if (t < T.rails) return K(t, [[T.why, [4.5, MR + 2.0, 7], [-.6, MR + 1.1, -.4], 42], [T.energy, [3.2, MR + 1.6, 5.2], [SHX, SHY - .2, -.8], 44], [T.rails, [2.8, MR + 1.5, 4.8], [SHX, SHY - .2, -.8], 44]]);
  if (t < T.remember) return K(t, [[T.rails, [.4, PIT + .9, 3.4], [0, 40, 0], 55], [T.train, [.5, 12, 5], [0, 22, 0], 50], [T.remember, [.6, 14, 5.4], [0, 22.5, 0], 50]]);
  if (t < c(2, 0) - .6) return K(t, [[T.remember, [1.9, 19.4, .8], [1.15, 19.6, 0], 45], [c(2, 0), [1.8, 19.6, .7], [1.15, 19.9, 0], 45]]);
  // 03
  if (t < T.closer) return K(t, [[c(2, 0) - .6, [2.8, 61.5, 4.0], [0, 60.4, 0], 45], [T.closer, [2.4, 61, 3.4], [0, 60.4, 0], 45]]);
  if (t < T.made) return K(t, [[T.closer, [.9, 59.8, 1.3], [0, 59.6, 0], 45], [T.typical, [.7, 59.7, 1.0], [0, 59.6, 0], 45], [T.made, [.6, 59.8, .9], [0, 59.7, 0], 45]]);
  if (t < T.important) return K(t, [[T.made, [RMX + 3.5, 1.6, 4.2], [RMX + .5, 0, 0], 40], [T.strands, [RMX + 4.5, 1.2, 2.2], [RMX + 2.7, 0, 0], 45], [T.again, [RMX + 5.5, .6, 1.2], [RMX + 3, 0, 0], 45], [T.important, [RMX + 5.8, .4, 1.0], [RMX + 3, 0, 0], 45]]);
  if (t < T.forCar) return K(t, [[T.important, [3.4, 58.5, 6], [0, 59, 0], 46], [T.anyOne, [2.3, 60.6, 3.3], [0, 60.2, 0], 46], [T.codes, [2.6, 61.5, 3.8], [0, 61, 0], 46], [T.forCar, [3.0, 62, 4.6], [0, 61.4, 0], 46]]);
  if (t < T.oneAtATime) return K(t, [[T.forCar, [2.4, 60.4, 3.4], [0, 60.6, 0], 46], [T.warn, [2.2, 60.6, 3.2], [0, 60.8, 0], 46], [T.oneAtATime, [2.2, 60.6, 3.2], [0, 60.8, 0], 46]]);
  if (t < T.inspect) return K(t, [[T.oneAtATime, [RMX + 2.2, 2.0, 2.4], [RMX + .7, .8, .2], 45], [T.inspect, [RMX + 2.0, 1.8, 2.2], [RMX + .7, .8, .2], 45]]);
  if (t < T.anyway) return K(t, [[T.inspect, [2.6, 60.4, 3.6], [-.2, 59.6, 0], 46], [T.replace, [2.4, 60.8, 3.4], [-.2, 60, 0], 46], [T.anyway, [2.4, 61.2, 3.6], [-.2, 60.6, 0], 46]]);
  if (t < c(3, 0) - .6) return K(t, [[T.anyway, [2.8, 60.2, 4.2], [0, 60.4, 0], 46], [T.snapAll, [2.4, 60.4, 3.4], [0, 61, 0], 46], [c(3, 0), [2.6, 59, 3.8], [0, 59.4, 0], 46]]);
  // 04 (Otis set: x = OX)
  if (t < T.told) return K(t, [[c(3, 0) - .6, [OX + 9, 2.2, 15], [OX, 6.5, 0], 40], [T.mechanic, [OX + 7, 3, 13], [OX, 7, 0], 40], [T.told, [OX + 5, 5, 9], [OX, 7.6, 0], 40]]);
  if (t < T.gasped) return K(t, [[T.told, [OX + 3.5, 12, 4.5], [OX + .3, 10.3, 0], 42], [T.gasped, [OX + 3.0, 11.8, 4.0], [OX + .3, 10.3, 0], 42]]);
  if (t < T.invented) return K(t, [[T.gasped, [OX + 6, 1.7, 9], [OX, 6.8, 0], 40], [T.stopped, [OX + 5.5, 1.8, 8.5], [OX, 6.8, 0], 40], [T.invented, [OX + 5, 2, 8], [OX, 7, 0], 40]]);
  if (t < T.before) return K(t, [[T.invented, [OX + 2.6, 10.6, 3.6], [OX, 9.4, 0], 40], [T.mounted, [OX + 1.8, 10.2, 3.0], [OX, 9.3, 0], 42], [T.moment, [OX + 1.5, 10, 2.6], [OX, 9.25, 0], 44], [T.teeth, [OX + .9, 9.6, 1.6], [OX + 1.1, 9.2, 0], 44], [T.locked4, [OX + 1.3, 9.8, 2.4], [OX + .5, 9.2, 0], 44], [T.before, [OX + 1.6, 9.9, 2.8], [OX + .3, 9.2, 0], 44]]);
  if (t < T.manCut) return K(t, [[T.before, [SKX + 70, 22, 80], [SKX, 10, -40], 44], [T.after, [SKX + 75, 40, 90], [SKX, 25, -40], 44], [T.skys, [SKX + 60, 90, 110], [SKX, 45, -50], 44], [T.manCut, [SKX - 20, 100, 120], [SKX, 50, -50], 44]]);
  if (t < T.modern) return K(t, [[T.manCut, [OX + 10, 4, 16], [OX, 6, 0], 40], [T.modern, [OX + 11, 4.2, 17], [OX, 6, 0], 40]]);
  if (t < c(4, 0) - .6) return K(t, [[T.modern, [.3, 39.4, 1.6], [1.15, 39.6, 0], 45], [T.smarter, [2.4, 40.4, 3.0], [1.0, 40, 0], 45], [c(4, 0), [2.6, 40.6, 3.4], [1.0, 40, 0], 45]]);
  // 05
  if (t < T.gov) return K(t, [[c(4, 0) - .6, [4.5, MR + 2.4, 8], [-.3, MR + .9, -.3], 42], [T.gov, [3.8, MR + 2.0, 6.8], [.5, MR + .8, 0], 42]]);
  if (t < T.loop) return K(t, [[T.gov, [GX + 1.5, GY + .5, GZ + 1.8], [GX, GY, GZ], 42], [T.loop, [GX + 1.3, GY + .4, GZ + 1.5], [GX, GY, GZ], 42]]);
  if (t < T.attached) return K(t, [[T.loop, [2.8, GY - 1.5, 3.6], [GX, GY - 2.5, GZ], 45], [T.loop + 2.4, [2.8, 4, 3.6], [GX, 2, GZ], 45], [T.attached, [2.6, PIT + 1.6, 3.2], [GX, PIT + .6, GZ], 45]]);
  if (t < T.insideGov) return K(t, [[T.attached, () => [3.4, cy() + 1.8, 4.0], () => [GX - .2, cy() + .4, GZ - .2], 44], [T.whenever, () => [3.0, cy() + 1.5, 3.6], () => [GX - .2, cy() + .6, GZ - .2], 44], [T.insideGov, () => [2.8, cy() + 1.5, 3.4], () => [GX - .2, cy() + .6, GZ - .2], 44]]);
  if (t < T.tooFast) return K(t, [[T.insideGov, [GX + 1.0, GY + .25, GZ + 1.0], [GX, GY, GZ], 42], [T.faster, [GX + .9, GY + .2, GZ + .9], [GX, GY, GZ], 42], [T.tooFast, [GX + .95, GY + .25, GZ + .95], [GX, GY, GZ], 42]]);
  if (t < T.swingFar) return K(t, [[T.tooFast, () => [3.0, cy() + 2.0, 5.5], () => [0, cy() + 1.2, 0], 46], [T.swingFar, () => [3.0, cy() + 2.0, 5.5], () => [0, cy() + 1.2, 0], 46]]);
  if (t < T.watch) return K(t, [[T.swingFar, [GX + .95, GY + .25, GZ + .95], [GX, GY, GZ], 42], [T.watch, [GX + .9, GY + .2, GZ + .9], [GX, GY, GZ], 42]]);
  if (t < T.lever) return K(t, [[T.watch, () => [3.0, cy() + 2.0, 5.5], () => [0, cy() + 1.2, 0], 46], [T.lever, () => [3.0, cy() + 2.0, 5.5], () => [0, cy() + 1.2, 0], 46]]);
  if (t < T.slows) return K(t, [[T.lever, () => [1.2, cy() - 1.6, 2.6], () => [.6, cy() - .6, 0], 46], [T.yanks, () => [1.3, cy() - .9, 2.0], () => [1.15, cy() - .45, 0], 46], [T.jam, () => [1.25, cy() - .5, 1.7], () => [1.15, cy() - .45, 0], 46], [T.slows, () => [1.25, cy() - .45, 1.75], () => [1.15, cy() - .45, 0], 46]]);
  if (t < T.noMatter) return K(t, [[T.slows, () => [3.0, cy() + 2.0, 5.5], () => [0, cy() + 1.0, 0], 46], [T.noMatter, () => [3.4, cy() + 2.2, 6.5], () => [0, cy() + 1.0, 0], 46]]);
  if (t < T.noElec) return K(t, [[T.noMatter, [14, 32, 40], [0, 30, 0], 44], [T.noElec, [12, 34, 36], [0, 32, 0], 44]]);
  if (t < c(5, 0) - .6) return K(t, [[T.noElec, [GX + 1.4, GY + .4, GZ + 1.7], [GX, GY, GZ], 42], [T.gravity, [GX + 1.6, GY + .6, GZ + 2.0], [GX, GY - .2, GZ], 42], [c(5, 0), [GX + 1.8, GY + .7, GZ + 2.3], [GX, GY - .2, GZ], 42]]);
  // 06
  if (t < T.ownBrake) return K(t, [[c(5, 0) - .6, [4.5, MR + 2.4, 8], [-.3, MR + .9, -.3], 42], [T.ownBrake, [4, MR + 2.2, 7.4], [-.3, MR + 1, -.3], 42]]);
  if (t < T.power) return K(t, [[T.ownBrake, [SHX + 1.6, SHY + .8, 2.6], [SHX, SHY + .2, .55], 44], [T.heldOpen, [SHX + 1.2, SHY + .9, 2.1], [SHX, SHY + .35, .55], 44], [T.springs, [SHX + 1.3, SHY + 1.0, 2.2], [SHX, SHY + .45, .55], 44], [T.power, [SHX + 1.4, SHY + .9, 2.3], [SHX, SHY + .3, .55], 44]]);
  if (t < T.slams) return K(t, [[T.power, [12, 30, 34], [0, 30, 0], 44], [T.slams, [11, 30, 32], [0, 29.5, 0], 44]]);
  if (t < T.slams + 2.2) return K(t, [[T.slams, [SHX + 1.4, SHY + .9, 2.3], [SHX, SHY + .3, .55], 44], [T.slams + 2.2, [SHX + 1.3, SHY + .9, 2.2], [SHX, SHY + .3, .55], 44]]);
  if (t < T.bottom) return K(t, [[T.slams + 2.2, () => [2.4, cy() + 1.7, 3.6], () => [0, cy() + 1.2, -.3], 46], [T.bottom, () => [2.2, cy() + 1.6, 3.4], () => [0, cy() + 1.2, -.3], 46]]);
  if (t < T.doors6) return K(t, [[T.bottom, [3.2, PIT + 2.2, 5.5], [0, PIT + .6, 0], 46], [T.bigSprings, [2.4, PIT + 1.3, 4.0], [0, PIT + .5, 0], 46], [T.ever, [3.4, PIT + 2.2, 6.0], [0, PIT + 1.4, 0], 46], [T.doors6, [3.6, PIT + 2.4, 6.4], [0, PIT + 1.2, 0], 46]]);
  if (t < T.lCables) return K(t, [[T.doors6, [2.8, 1.9, 5.2], [0, 1.3, -1.1], 44], [T.onlyOpen, [3.2, 4.0, 6.5], [0, 3.0, -1.1], 46], [T.wontMove, [3.6, 6, 9], [0, 4.5, -1.1], 46], [T.lCables, [4.5, 9, 13], [0, 8, -1], 46]]);
  if (t < T.lGov) return K(t, [[T.lCables, [1.4, 40.5, 1.6], [0, 41, 0], 48], [T.lGov, [1.3, 40.6, 1.5], [0, 41, 0], 48]]);
  if (t < T.lWedges) return K(t, [[T.lGov, [GX + 1.2, GY + .3, GZ + 1.4], [GX, GY, GZ], 42], [T.lWedges, [GX + 1.1, GY + .3, GZ + 1.3], [GX, GY, GZ], 42]]);
  if (t < T.lBrake) return K(t, [[T.lWedges, () => [1.3, cy() - .5, 1.8], () => [1.15, cy() - .45, 0], 46], [T.lBrake, () => [1.3, cy() - .5, 1.75], () => [1.15, cy() - .45, 0], 46]]);
  if (t < T.lBuffers + .25) return K(t, [[T.lBrake, [SHX + 1.4, SHY + .9, 2.3], [SHX, SHY + .3, .55], 44], [T.lBuffers, [SHX + 1.3, SHY + .9, 2.2], [SHX, SHY + .3, .55], 44]]);
  if (t < T.lLocks) return K(t, [[T.lBuffers + .25, [2.4, PIT + 1.3, 4.0], [0, PIT + .5, 0], 46], [T.lLocks, [2.3, PIT + 1.3, 3.8], [0, PIT + .5, 0], 46]]);
  if (t < T.allFail) return K(t, [[T.lLocks, [1.6, 2.6, 2.4], [.3, 2.2, -1.1], 46], [T.allFail, [1.5, 2.6, 2.3], [.3, 2.2, -1.1], 46]]);
  if (t < T.billions) return K(t, [[T.allFail, [10, 40, 120], [0, 42, 0], 44], [T.billions, [14, 42, 126], [0, 42, 0], 44]]);
  if (t < T.accidents) return K(t, [[T.billions, [70, 25, 120], [0, 40, 0], 40], [T.accidents, [60, 35, 110], [0, 42, 0], 40]]);
  if (t < c(6, 0) - .6) return K(t, [[T.accidents, [2.8, 18.6, 4.0], [-.3, 17.5, 0], 46], [T.repair, [2.5, 18.4, 3.5], [-.4, 17.6, 0], 46], [c(6, 0), [2.4, 18.4, 3.3], [-.4, 17.6, 0], 46]]);
  // 07 (Empire set at EX; then the tower, re-labelled 1945)
  if (t < T.b25) return K(t, [[c(6, 0) - .6, [EX + 140, 40, 200], [EX, 60, 0], 40], [T.july, [EX + 120, 55, 180], [EX, 70, 0], 40], [T.fog, [EX + 100, 70, 150], [EX, 78, 0], 40], [T.b25, [EX + 70, 82, 110], [EX, 80, 0], 40]]);
  if (t < T.operator) return K(t, [[T.b25, [EX + 45, 84, 70], [EX - 10, 80, 20], 42], [T.crashes, [EX + 40, 84, 64], [EX - 2, 80, 10], 42], [T.near79, [EX + 36, 82, 58], [EX, 79, 6], 42], [T.operator, [EX + 40, 84, 64], [EX, 80, 6], 42]]);
  if (t < T.snapped) return K(t, [[T.operator, [2.8, 72, 3.8], [0, 71.1, -.4], 46], [T.rescuers, [2.6, 71.9, 3.4], [0, 71.1, -.5], 46], [T.asDoors, [2.5, 71.9, 3.2], [0, 71.1, -.5], 46], [T.snapped, [2.4, 72.2, 3.4], [0, 72.0, 0], 46]]);
  if (t < T.survived) return K(t, [[T.snapped, () => [3.4, cy() + 2.0, 6.2], () => [0, cy() + 1.2, 0], 48], [F7.t1, () => [3.4, Math.max(cy(), .3) + 2.0, 6.2], () => [0, Math.max(cy(), .3) + 1.2, 0], 48], [T.survived, [3.4, 2.0, 6.2], [0, 1.0, 0], 48]]);
  if (t < T.narrow) return K(t, [[T.survived, [3.6, PIT + 2.4, 6.4], [0, PIT + 1.2, 0], 46], [T.how, [3.0, PIT + 1.6, 4.8], [0, PIT + .5, 0], 46], [T.coil, [2.4, PIT + 1.3, 3.6], [0, PIT + .4, 0], 46], [T.narrow, [2.5, PIT + 1.4, 3.8], [0, PIT + .4, 0], 46]]);
  if (t < T.injuries) return K(t, [[T.narrow, () => [5, cy() + 1.0, 9], () => [0, cy() - 1.5, 0], 44], [T.injuries, () => [5, cy() + 1.5, 9], () => [0, cy() - .5, 0], 44]]);
  if (t < T.months) return K(t, [[T.injuries, [2.5, 1.9, 3.4], [0, 1.0, -.2], 46], [T.months, [2.3, 1.8, 3.0], [0, 1.0, -.2], 46]]);
  if (t < T.record) return K(t, [[T.months, [.4, 1.7, -4.4], [0, 1.3, -.5], 40], [T.record, [.2, 1.6, -3.9], [0, 1.3, -.5], 40]]);
  if (t < c(7, 0) - .6) return K(t, [[T.record, [20, 30, 70], [0, 35, 0], 44], [c(7, 0), [22, 32, 76], [0, 35, 0], 44]]);
  // 08
  if (t < T.trick) return K(t, [[c(7, 0) - .6, [.7, 7.0, 4.6], [0, 6.1, -.4], 46], [T.panic, [.5, 6.9, 3.8], [0, 6.2, -.4], 46], [T.lockedIn, [1.3, 4.8, 3.4], [1.0, 4.9, 0], 46], [T.alarm, [1.0, 6.7, 2.4], [.7, 6.3, -.5], 46], [T.dontTry, [.5, 6.9, 3.6], [0, 6.2, -.6], 46], [T.trick, [.6, 7.0, 4.0], [0, 6.2, -.6], 46]]);
  if (t < T.truth) return K(t, [[T.trick, () => [4.5, cy() + 2.0, 8], () => [0, cy() + 1.2, 0], 46], [T.truth, () => [4.5, cy() + 2.0, 8], () => [0, cy() + 1.2, 0], 46]]);
  if (t < T.nextTime) return K(t, [[T.truth, [14, 40, 50], [0, 40, 0], 44], [T.onlyJob, [10, 44, 110], [0, 44, 0], 44], [T.nextTime, [6, 44, 125], [0, 44, 0], 44]]);
  if (t < T.want) return K(t, [[T.nextTime, [0, 1.6, -5.2], [0, 1.4, -1], 40], [T.want, [0, 1.6, -4.2], [0, 1.4, -1], 38]]);
  return K(t, [[T.want, [30, 30, 80], [0, 40, 0], 44], [DUR, [60, 45, 150], [0, 45, 0], 44]]);
}

// —— render ——
const tmp = new THREE.Vector3();
function toScreen(p) { tmp.copy(p).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, tmp.z]; }
function doorOpen(t) {   // landing door open amount on the car's floor (0..1)
  let o = 0; const r = (a, b, c2, d) => Math.min(eio(seg(t, a, b)), 1 - eio(seg(t, c2, d)));
  if (t < c(1, 0)) o = t < T.close ? 1 : 1 - eio(seg(t, T.close, T.close + 1.0));
  if (t > T.doors6 && t < T.lCables) o = r(t, T.doors6 + .3, T.doors6 + 1.2, T.wontMove + .1, T.wontMove + 1.0);
  if (t > T.rescuers && t < T.snapped) o = r(t, T.rescuers - .2, T.rescuers + .7, T.asDoors, T.asDoors + .8);
  if (t > T.months && t < c(7, 0)) o = eio(seg(t, T.months + .2, T.months + 1.2));
  if (t > T.nextTime && t < T.want) o = 1 - eio(seg(t, T.know - .4, T.know + .6));
  return o;
}
function render(t) {
  const set = setAt(t); ST = carState(t);
  TOWER.forEach(o => o.visible = set === 'tower'); O.g.visible = set === 'otis'; S.g.visible = set === 'sky'; M.g.visible = set === 'macro'; E.g.visible = set === 'empire';
  O.blade.visible = set === 'otis' && t < T.gasped + .5;
  // rig
  const st = ST; st.glowRope = clamp(st.glowRope);
  placeRig(R, { ...st, redRope: st.red });
  R.sheave.rotation.z = -st.carY / SHR * (st.snap ? 0 : 1);
  // xray for exterior shots (before the cut and at the end)
  const ext = (t > T.few && t < T.whatIf) || (t > T.drops && t < T.see + 1.2) || (t > T.understand && t < T.cables) || (t > T.want);
  R.xray.material.opacity = ext ? 1 : 0; R.xrayF.material.opacity = ext ? .18 + (st.red ? .2 : 0) : 0; R.xray.material.color.set(st.red ? '#ff4a3a' : '#ff9a3c');
  R.xrope.material.opacity = ext && !st.snap ? .9 : 0; R.xrope.position.set(0, (st.carY + 3.2 + SHY) / 2, 0); R.xrope.scale.y = SHY - st.carY - 3.2;
  // front half: slides off at "let's open it up", back at the end
  const sl = eio(seg(t, T.open + .4, T.open + 2.4)); const slide = t >= T.want ? 0 : sl;
  R.front.position.z = slide * 40; R.front.visible = set === 'tower' && slide < .999;
  R.front.traverse(o => { if (o.material) { o.material.transparent = slide > 0; o.material.opacity = 1 - seg(slide, .3, 1); o.material.depthWrite = slide < .3; } });
  // doors on the car's floor
  const fi = Math.round(st.carY / FH), atFloor = Math.abs(st.carY - fi * FH) < .05, dO = atFloor ? doorOpen(t) : 0;
  R.landing.forEach((d, i) => { const o = i === fi ? dO : 0; d.L.position.x = -.3 - .58 * o; d.R.position.x = .3 + .58 * o;
    d.lockG.material.opacity = env(t, T.eachDoor, T.lCables, .3, .3) * (i < 8 ? 1 : 0) + (i === 0 ? env(t, T.lLocks, T.allFail, .1, .2) : 0) + (t > T.allFail && t < T.billions ? .8 : 0); });
  R.carDoor[0].position.x = -.2 - .38 * dO; R.carDoor[1].position.x = .2 + .38 * dO;
  // lights: power cut in chapter 6, flicker in the movie version
  const off = t > T.slams - .1 && t < T.bottom ? 1 : 0, flick = t > T.flicker && t < T.drops ? (Math.sin(t * 37) > .3 ? 1 : .1) : 1;
  R.carLight.emissiveIntensity = 1.6 * (1 - off) * flick; R.carPL.intensity = 2.2 * (1 - off) * flick; R.strips.emissiveIntensity = 1.4 * (1 - off);
  // governor: rope travel follows the car unless the governor has grabbed it; flyweights swing out with speed
  const sp = (() => { const a = carState(t - 1 / 30).carY; ST = carState(t); return Math.abs(st.carY - a) * 30; })();
  const travel = st.frozenRope ?? st.carY; R.gov.rotation.x = travel / GR;
  const trip = t > T.swingFar && t < c(5, 0) ? 1 : 0, fly = clamp(sp / 4) * .55 + trip * .35;
  R.fly.forEach(({ fw, s }) => fw.rotation.x = s * fly);
  const Lv = GY - PIT - .55; R.govBeads.forEach((b, i) => { const L2 = 2 * Lv, s = (((i / 40) * L2 + travel) % L2 + L2) % L2; if (s < Lv) b.position.set(GX, PIT + .55 + s, GZ - GR); else b.position.set(GX, GY - (s - Lv), GZ + GR); });
  R.govG.material.opacity = .35 * (env(t, T.clever, T.saves, .2, .2) + env(t, T.gov, T.loop, .3, .3) + env(t, T.insideGov, T.normal, .3, .3) + env(t, T.swingFar, T.watch, .2, .3) + env(t, T.noElec, c(5, 0), .3, .3) + env(t, T.lGov, T.lWedges, .1, .1));
  // safeties: wedges rise and grip when the governor rope stops (ch 5), stay set in ch 8 "locked in place"
  const eng = t > T.yanks && t < c(5, 0) ? eo(seg(t, T.yanks, T.jam + .3)) : (t > T.lockedIn && t < T.alarm ? 1 : 0);
  R.wedges.forEach(({ w, z }) => { w.position.y = -.45 + .1 * eng; w.position.z = z * (.12 - .055 * eng); });
  R.linkBar.rotation.x = -.12 * eng;
  R.wedgeG.forEach(g => g.material.opacity = .3 * (env(t, T.saves, T.atEnd, .2, .2) + env(t, T.yanks, T.noMatter, .3, .4) + env(t, T.lWedges, T.lBrake, .1, .1) + env(t, T.lockedIn, T.alarm, .3, .3) + env(t, T.modern, c(4, 0), .3, .3)));
  R.linkG.material.opacity = .5 * env(t, T.lever, T.jam, .3, .3) + .5 * env(t, T.attached, T.insideGov, .3, .3);
  R.railG.forEach(g => g.material.opacity = .5 * (env(t, T.rails, T.anyOne - 20, .5, .3) + env(t, T.jam, T.noMatter, .3, .4)));
  // motor brake: held open by the magnet, springs close it when the power goes
  const bOpen = t > T.slams - .1 && t < T.bottom ? 0 : (t > c(4, 0) && t < c(5, 0) && t > T.tooFast ? 0 : 1);
  R.shoes.forEach(({ arm, s }) => arm.rotation.z = s * .05 * bOpen);
  R.magnet.material.emissive.set('#ff5a2a'); R.magnet.material.emissiveIntensity = env(t, T.heldOpen, T.power, .3, .3) * 1.5 * bOpen;
  R.brakeG.material.opacity = .14 * (env(t, T.brakes, T.weight, .2, .2) + env(t, T.ownBrake, T.heldOpen, .3, .3) + env(t, T.slams, T.slams + 2.2, .1, .3) + env(t, T.lBrake, T.lBuffers, .1, .1) + env(t, T.lockedIn, T.alarm, .3, .3));
  R.springs.forEach(s => s.scale.x = .8 + .2 * bOpen);
  // buffers squash under the car
  const bottom = st.carY - .62; R.buffers.forEach(b => b.scale.y = .9 * clamp((bottom - PIT) / .9, .55, 1));
  // 1945: the pile of cable in the pit, the air under the car
  R.pile.visible = t > T.snapped + 1.2 && t < c(7, 0) - .6; R.pileG.visible = R.pile.visible; R.pileG.material.opacity = .3 * env(t, T.cablesFell, T.softened + 1, .3, .4);
  const aOn = env(t, T.air - .3, T.injuries, .4, .3); air.material.opacity = aOn; air.visible = aOn > .01;
  if (air.visible) for (let i = 0; i < NA; i++) { const [a, b, d] = aS[i]; aPos.set([lerp(-1.0, 1.0, a) + Math.sin(t * 3 + i) * .03, PIT + (st.carY - .65 - PIT) * b, lerp(-1.0, 1.0, d)], i * 3); }
  aG.attributes.position.needsUpdate = true;
  // people
  const inTower = set === 'tower';
  P1.visible = inTower && (t < c(1, 0) - .6 || (t > c(7, 0) - .6 && t < T.want)); BETTY.visible = inTower && t > c(6, 0) && t < c(7, 0) - .6; MECH.visible = inTower && ((t > T.inspect && t < T.anyway) || (t > T.accidents && t < c(6, 0) - .6));
  if (t < c(1, 0)) {
    const w = seg(t, 0, T.close - .5), z = lerp(-5.5, -.25, eio(w)); const turn = eio(seg(t, T.close - .8, T.close + .2));
    P1.position.set(0, st.carY, z); P1.rotation.y = Math.PI * turn;
    applyPose(P1, t < T.flicker ? (w < 1 ? walkPose(POSE.stand, z, 1) : POSE.stand) : poseAt([[0, POSE.stand], [T.flicker + .2, POSE.lookUp]], t));
  } else {
    P1.position.set(.35, st.carY, -.2); P1.rotation.y = Math.PI * .5;
    const jump = t > T.jump && t < T.truth ? .25 * Math.sin(Math.PI * seg(t, T.jump, T.jump + .6)) : 0; P1.position.y += jump;
    if (t > T.nextTime) { P1.position.set(0, 0, .2); P1.rotation.y = Math.PI; }
    applyPose(P1, poseAt([[0, POSE.stand], [T.alarm + .3, POSE.press], [T.help, POSE.stand]], t));
  }
  BETTY.position.set(-.3, st.carY, .2); BETTY.rotation.y = Math.PI; applyPose(BETTY, t > T.months ? POSE.stand : poseAt([[0, POSE.stand], [T.snapped + .3, POSE.flinch]], t));
  if (t > T.months) { BETTY.position.set(0, 0, -.3); }
  MECH.position.set(-.45, st.carY + 3.2, .3); MECH.rotation.y = Math.PI * .75; applyPose(MECH, POSE.reach);
  // otis
  if (set === 'otis') {
    let platY = 6, bend = 1, pawl = 0, cut = 0;
    if (t > T.cutRope && t < T.mounted) { cut = seg(t, T.cutRope, T.cutRope + .6) + .01; bend = 1 - eo(seg(t, T.cutRope + .05, T.cutRope + .2)); pawl = eo(seg(t, T.cutRope + .1, T.cutRope + .3)); platY = 6 - .22 * eo(seg(t, T.cutRope + .05, T.cutRope + .35)); }
    if (t > T.moment && t < T.before) { cut = seg(t, T.moment + .2, T.moment + .9) + .01; bend = 1 - eo(seg(t, T.snappedOpen - .1, T.snappedOpen + .3)); pawl = eo(seg(t, T.teeth, T.teeth + .5)); platY = 6 - .22 * eo(seg(t, T.teeth + .2, T.teeth + .6)); }
    if (t > T.manCut) { cut = 1.01; bend = 0; pawl = 1; platY = 5.78; }
    placeOtis(O, platY, bend, pawl, cut, t, .5 * (env(t, T.mounted, T.moment, .3, .2) + env(t, T.snappedOpen, T.locked4 + 1, .2, .4)), .4 * env(t, T.teeth, T.before, .3, .3));
    applyPose(O.otis, poseAt([[0, POSE.stand], [T.crazy + .4, POSE.point], [T.gasped, POSE.stand], [T.stopped + .2, { ...POSE.stand, shL: [-2.6, 0, .3], shR: [-2.6, 0, -.3] }], [T.invented + .5, POSE.stand]], t));
    const rais = T.told + .5; applyPose(O.asst, poseAt([[0, POSE.stand], [rais, POSE.reach], [T.cutRope, { ...POSE.reach, shR: [-.4, 0, -.05] }], [T.cutRope + .6, POSE.stand]], t));
    const hand = new THREE.Vector3(); O.asst.userData.J.handR.getWorldPosition(hand); O.blade.position.copy(hand); O.blade.rotation.z = .4;
    O.crowd.forEach((m, i) => { const g = env(t, T.gasped - .1, T.invented, .2, .8) * (i % 3 === 0 ? 1 : .6); applyPose(m, { ...POSE.stand, shL: [-1.6 * g, 0, .2 * g], shR: [-1.6 * g, 0, -.2 * g], elL: [-1.2 * g, 0, 0], elR: [-1.2 * g, 0, 0], neck: [-.45, 0, 0] }); });
  }
  if (set === 'sky') { const g0 = eio(seg(t, T.after, T.up1)), g1 = eio(seg(t, T.up1, T.up2)), g2 = eio(seg(t, T.up2, T.skys + 1.5));
    S.b.forEach(({ m, tiers }) => { const h = lerp(lerp(lerp(tiers[0], tiers[1] * .7, g0), tiers[1], g1), tiers[2], g2); m.scale.y = h; m.position.y = h / 2; }); }
  if (set === 'macro') { M.g.rotation.x = (t - T.made) * .12; M.broken.visible = t > T.oneAtATime - .2; }
  // Empire State: plane path, impact fire
  if (set === 'empire') {
    const imp = T.near79 - .1, u = seg(t, T.b25 - 1, imp); E.plane.visible = t < imp && t > T.fog;
    const p0 = V(-90, 84, 70), p1 = V(0, 79, 7.6); E.plane.position.lerpVectors(p0, p1, u); E.plane.lookAt(p1.x + 0, p1.y, p1.z); E.plane.rotateY(-Math.PI / 2);
    const f = t > imp && t < c(6, 0) + 60 ? 1 : 0, ft = t - imp;
    E.fire.forEach((s, i) => { const [a, b, d] = s.userData.r; s.visible = f && !(t > T.atEnd && t < T.open); const g = eo(clamp(ft / 1.2)); s.position.set((a - .5) * 10 * g, 79 + (b - .3) * 4 * g + Math.sin(ft * 3 + i) * .3, 9 + d * 3 * g); s.scale.setScalar(2 + 3 * b * g); s.material.opacity = .7 * clamp(ft * 3) * (.7 + .3 * Math.sin(ft * 9 + i)); });
    E.smoke.forEach((s, i) => { const [a, b, d] = s.userData.r; s.visible = f; const u2 = (ft * .1 + a) % 1; s.position.set((b - .5) * 12 + u2 * 25, 80 + u2 * 25, 10 + d * 4); s.scale.setScalar(5 + u2 * 14); s.material.opacity = .35 * clamp(ft) * (1 - u2); });
    E.light.intensity = f ? 400 * (.8 + .2 * Math.sin(ft * 13)) : 0;
  }
  // environment per set
  if (set === 'empire') { scene.fog = new THREE.Fog('#a3a9ad', 30, 230); sky.skyMat.uniforms.zen.value.set('#8c949b'); sky.skyMat.uniforms.hor.value.set('#b5babd'); sky.sun.intensity = 1.0; sky.hemi.intensity = 1.0; }
  else if (set === 'otis') { scene.fog = null; sky.skyMat.uniforms.zen.value.set('#7fa6cf'); sky.skyMat.uniforms.hor.value.set('#e8e0cf'); sky.sun.intensity = 2.6; sky.hemi.intensity = .9; }
  else { scene.fog = new THREE.Fog('#c9d6e2', 120, 520); sky.skyMat.uniforms.zen.value.set('#5f8fca'); sky.skyMat.uniforms.hor.value.set('#e3e8ec'); sky.sun.intensity = 2.8 * (t > T.slams - .1 && t < T.bottom ? .25 : 1); sky.hemi.intensity = .9 * (t > T.slams - .1 && t < T.bottom ? .35 : 1); }
  // camera
  const C = cam(t); camera.position.copy(C.p); camera.lookAt(C.l); camera.fov = C.fov; camera.updateProjectionMatrix();
  const span = Math.min(60, C.p.distanceTo(C.l) * .9 + 3); sky.aim(C.l, span, set === 'otis' ? -30 : 28, set === 'otis' ? 60 : 38);
  // interior lights: lobby, machine room, flashlight before the cut, pit
  const preCut = t < T.open + .6 && set === 'tower' && Math.abs(C.p.x) < 9 && C.p.z < 5;
  camL.intensity = 0; if (preCut && C.p.z > -1.4) R.front.visible = false;
  sky.dome.position.copy(C.p);
  R.city.children[0].visible = !(C.p.y < 3 && Math.hypot(C.p.x, C.p.z) < 14); lobbyL.intensity = C.p.z < -1.6 && C.p.y < 3.5 ? 8 : 0; mrL.intensity = C.p.y > MR && C.p.y < MR + 4 ? 7 : 0; pitL.intensity = C.p.y < 3 && C.p.z > -1 ? 6 : 0;
  const dd = C.p.distanceTo(C.l); post.dof.focus = dd; post.dof.aper = dd < 2 ? .5 : 1.3; post.dof.maxCoc = 6;
  renderer.toneMappingExposure = 1.0 - (t > T.slams - .1 && t < T.bottom ? .25 : 0);
  post.composer.render();
  // overlay
  OV.clear();
  if (set === 'otis' || set === 'sky') { OV.g.save(); OV.g.fillStyle = 'rgba(150,105,45,.10)'; OV.g.fillRect(0, 0, W, H); OV.g.restore(); }
  if (st.red && t > T.movies && t < T.thing) { OV.g.save(); OV.g.fillStyle = 'rgba(160,20,10,.12)'; OV.g.fillRect(0, 0, W, H); OV.g.restore(); }
  tags(t, set);
  OV.caption(CAP, t);
  const cutFlash = [T.open, c(1, 0), c(2, 0), c(3, 0) - .6, c(4, 0), c(5, 0), c(6, 0) - .6, c(7, 0)].some(x => t >= x && t < x + .08);
  OV.flash(cutFlash ? .15 : 0);
  // black dip between chapters for the 'movie snap' cliffhanger
  const dip = env(t, c(3, 0) - 1.2, c(3, 0) - .55, .5, .05); if (dip > 0) OV.flash(dip, '#000');
}
// —— tags ——
function tags(t, set) {
  const tagAt = (text, p, off, a, o) => { if (a <= 0) return; const s = toScreen(p); if (s[2] > 1) return; const hw = text.length * 9 + 30; OV.tag(text, clamp(s[0] + off[0], hw + 20, W - hw - 20), clamp(s[1] + off[1], 40, H * .74), s[0], s[1], a, o); };
  const hot = { bg: 'rgba(170,60,10,.88)' };
  const cy = ST.carY, cw = ST.cwY;
  if (set === 'tower') {
    tagAt('call button', V(.95, 1.15, SZ0 - .3), [180, -120], env(t, .3, T.close - .4, .3, .3));
    tagAt('your elevator', V(0, cy + 1.4, 0), [260, -160], env(t, T.few + .5, T.everyone, .3, .3), hot);
    tagAt('steel cables', V(0, cy + 4.6, 0), [220, -140], env(t, T.whatIf, T.movies, .3, .3));
    tagAt('the movie version', V(0, cy + 1.4, 0), [260, -200], env(t, T.drops, T.thing, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('real life', V(0, cy + 1.4, 0), [260, -200], env(t, T.real, T.see, .3, .3));
    tagAt('cables', V(0, cy + 7, 0), [220, -150], env(t, T.cables, T.motor, .15, .15), hot);
    tagAt('motor', V(SHX, SHY, -1.15), [-260, -200], env(t, T.motor, T.brakes, .15, .15), hot);
    tagAt('brake', V(SHX, SHY + .4, .55), [260, -200], env(t, T.brakes, T.weight, .15, .15), hot);
    tagAt('hidden weight', V(CWX, cw + 1.3, .3), [260, -160], env(t, T.weight, T.clever, .15, .15), hot);
    tagAt('the clever device', V(GX, GY, GZ), [-300, -200], env(t, T.clever, T.saves, .15, .15), hot);
    tagAt('safety brakes', V(1.15, cy - .4, 0), [260, -200], env(t, T.saves, T.atEnd, .15, .15), hot);
    tagAt('shaft', V(-.5, 30, -1.2), [-300, -200], env(t, T.shaft + .3, T.top, .3, .3));
    tagAt('machine room', V(-.5, MR + 2.5, -1.5), [0, -140], env(t, T.top + .5, T.insideIt, .3, .3));
    tagAt('motor', V(SHX, SHY + .6, -1.15), [-280, -180], env(t, T.insideIt, T.sheave, .3, .3));
    tagAt('sheave', V(SHX + .6, SHY + .6, .2), [260, -200], env(t, T.sheave, T.oneSide, .3, .3), hot);
    tagAt('car', V(0, cy + 1.4, 0), [300, -100], env(t, T.oneSide, T.otherSide, .3, .3));
    tagAt('counterweight', V(CWX, cw + 2.0, .3), [300, -220], env(t, T.stack, T.cwIs, .3, .3), hot);
    tagAt('= empty car', V(CWX, cw + 1.6, .3), [320, -120], env(t, T.cwIs + .3, T.goesUp, .3, .3));
    tagAt('+ ½ full load', V(CWX, cw + .8, .3), [320, 0], env(t, T.half, T.goesUp, .3, .3));
    tagAt('car ↑', V(0, cy + 1.4, .5), [280, 0], env(t, T.goesUp + .3, T.goesDown, .3, .2));
    tagAt('counterweight ↓', V(CWX, cw + 1.3, .3), [-320, 0], env(t, T.goesUp + .3, T.goesDown, .3, .2));
    tagAt('car ↓', V(0, cy + 1.4, .5), [280, 0], env(t, T.goesDown + .3, T.why, .3, .2));
    tagAt('counterweight ↑', V(CWX, cw + 1.3, .3), [-320, 0], env(t, T.goesDown + .3, T.why, .3, .2));
    tagAt('lifts only the difference', V(SHX, SHY, -1.15), [-120, -260], env(t, T.onlyDiff, T.rails, .3, .3), hot);
    tagAt('guide rails', V(1.15, 18, 0), [300, -100], env(t, T.rails + .5, T.remember, .3, .3), hot);
    tagAt('remember these', V(1.15, 19.6, 0), [-300, -180], env(t, T.remember, c(2, 0) - .6, .3, .3), hot);
    tagAt('hoist ropes', V(0, 60, 0), [300, -150], env(t, T.deal, T.typical, .3, .3));
    const n = ST.n; tagAt(n + ' ropes', V(0, 59.6, 0), [260, -200], env(t, T.typical + .3, T.made, .2, .2), hot);
    tagAt('one rope can hold the car', V(0, 60.5, -.18), [300, -200], env(t, T.anyOne, T.codes, .3, .3), hot);
    tagAt('built-in safety margin', V(0, 60.5, 0), [300, -200], env(t, T.codes, T.forCar, .3, .3));
    tagAt('all must fail at once', V(0, 60, 0), [300, -200], env(t, T.every, T.warn, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('inspection', V(-.45, cy + 4.6, .3), [-260, -160], env(t, T.inspect, T.replace, .3, .3));
    tagAt('new ropes', V(0, 61, 0), [280, -180], env(t, T.replace, T.anyway, .3, .3), hot);
    tagAt('same idea, today', V(1.15, cy - .45, 0), [-300, -200], env(t, T.modern + .3, c(4, 0) - .6, .3, .3), hot);
    tagAt('governor', V(GX, GY + .2, GZ), [-260, -220], env(t, T.gov, T.attached, .3, .3), hot);
    tagAt('governor rope', V(GX, 20, GZ - GR), [280, -100], env(t, T.loop + .5, T.attached, .3, .3));
    tagAt('attached to the car', V(GX, cy + 1.0, GZ - GR), [280, -160], env(t, T.attached, T.insideGov, .3, .3), hot);
    tagAt('flyweights', V(GX + .05, GY, GZ + .07), [260, -200], env(t, T.insideGov + .3, T.normal, .3, .3), hot);
    tagAt('normal speed', V(GX, GY - .3, GZ), [260, 120], env(t, T.normal, T.tooFast, .3, .3));
    tagAt('too fast!', V(0, cy + 1.4, 0), [300, -200], env(t, T.tooFast + .4, T.swingFar, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('latch trips', V(GX, GY, GZ), [260, -200], env(t, T.swingFar + .3, T.grabs, .3, .2), hot);
    tagAt('rope grabbed', V(GX, GY - .3, GZ - GR), [260, -120], env(t, T.grabs + .3, T.watch, .3, .2), hot);
    tagAt('still falling', V(0, cy + 1.4, 0), [300, -200], env(t, T.stillFalling, T.lever, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('safety lever', V(.6, cy - .62, .25), [260, 160], env(t, T.lever, T.yanks, .3, .3), hot);
    tagAt('wedges', V(1.15, cy - .45, .12), [240, -200], env(t, T.yanks + .3, T.slows, .3, .3), hot);
    tagAt('stopped', V(0, cy + 1.4, 0), [300, -200], env(t, T.stops, T.noMatter + 1, .2, .3), hot);
    tagAt('no electricity needed', V(GX, GY, GZ), [-320, -200], env(t, T.noElec, c(5, 0) - .6, .3, .3), hot);
    tagAt('motor brake', V(SHX, SHY + .3, .55), [280, -200], env(t, T.ownBrake, T.heldOpen, .3, .3), hot);
    tagAt('electromagnet: holds it open', V(SHX, SHY + .65, .55), [300, -160], env(t, T.heldOpen, T.springs, .3, .3), hot);
    tagAt('springs push it closed', V(SHX + .8, SHY + .65, .55), [300, -120], env(t, T.springs, T.power, .3, .3), hot);
    tagAt('power out', V(0, 30, 0), [300, -200], env(t, T.power + .3, T.slams, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('brake closes', V(SHX, SHY + .3, .55), [280, -200], env(t, T.slams, T.slams + 2.2, .2, .3), hot);
    tagAt('car holds', V(0, cy + 1.4, 0), [300, -200], env(t, T.slams + 2.3, T.bottom, .3, .3));
    tagAt('pit', V(0, PIT + .1, -.8), [-260, -200], env(t, T.bottom, T.buffers, .3, .3));
    tagAt('spring buffer', V(.45, PIT + .8, 0), [260, -200], env(t, T.buffers, T.ever, .3, .3), hot);
    tagAt('oil buffer', V(CWX, PIT + 1, 0), [-260, -200], env(t, T.bigSprings + .8, T.ever, .3, .3), hot);
    tagAt('door locked', V(.42, floorY(1) + 2.32, SZ0 + .05), [260, -120], env(t, T.eachDoor, T.wontMove + 1, .3, .3), hot);
    tagAt('car here: unlocked', V(.42, 2.32, SZ0 + .05), [300, 80], env(t, T.onlyOpen, T.wontMove + 1, .3, .3));
    const L = [['cables', V(0, 41.5, 0), T.lCables, T.lGov], ['governor', V(GX, GY, GZ), T.lGov, T.lWedges], ['safety wedges', V(1.15, cy - .45, 0), T.lWedges, T.lBrake], ['motor brake', V(SHX, SHY + .3, .55), T.lBrake, T.lBuffers + .25], ['buffers', V(.45, PIT + .8, 0), T.lBuffers + .25, T.lLocks], ['door locks', V(.42, 2.32, SZ0 + .05), T.lLocks, T.allFail]];
    L.forEach(([s, p, a, b]) => tagAt(s, p, [260, -180], env(t, a, b, .1, .1), hot));
    tagAt('6 safety layers', V(0, 42, 0), [400, -260], env(t, T.allFail + .3, T.billions, .3, .3), hot);
    tagAt('mechanic', V(-.45, cy + 4.5, .3), [-260, -160], env(t, T.accidents, c(6, 0) - .6, .3, .3));
    tagAt('Empire State Building, 1945', V(0, cy + 1.4, 0), [300, -220], env(t, T.operator, T.hurt + .5, .3, .3));
    tagAt('Betty Lou Oliver', V(-.3, cy + 1.6, .2), [-300, -200], env(t, T.hurt, T.damaged, .3, .3), hot);
    tagAt('damaged cables', V(0, cy + 5, 0), [280, -200], env(t, T.damaged, T.snapped, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    if (t > F7.t0 && t < F7.t1 + .4) { const fl = Math.max(1, Math.round(1 + 74 * clamp(cy / 70))); tagAt('floor ' + fl, V(0, cy + 1.4, 0), [320, -100], 1, { bg: 'rgba(150,20,20,.88)', size: 40 }); }
    tagAt('cable piles up', V(0, PIT + .3, 0), [280, -200], env(t, T.cablesFell, T.narrow, .3, .3), hot);
    tagAt('like a spring', V(.3, PIT + .4, .3), [-280, -160], env(t, T.coil + .4, T.narrow, .3, .3));
    tagAt('narrow shaft', V(-2.3, cy - 2, 0), [-280, -120], env(t, T.narrow + .3, T.air, .3, .3));
    tagAt('air squeezed', V(0, (cy + PIT) / 2, .3), [300, 0], env(t, T.air + .3, T.injuries, .3, .3), hot);
    tagAt('back at work', V(0, 1.4, -.3), [260, -200], env(t, T.months + .5, T.record, .3, .3), hot);
    tagAt('record: 75 floors', V(0, 40, 0), [320, -200], env(t, T.record, c(7, 0) - .6, .3, .3), hot);
    tagAt('locked in place', V(1.15, cy - .45, 0), [260, -200], env(t, T.lockedIn, T.alarm, .3, .3), hot);
    tagAt('alarm button', V(.9, cy + 1.05, -.55), [260, -200], env(t, T.alarm, T.help, .3, .3), hot);
    tagAt('intercom', V(.92, cy + 1.45, -.55), [260, -120], env(t, T.phone, T.dontTry, .3, .3));
    tagAt('don\'t force the doors', V(0, cy + 1.2, -1.0), [-320, -220], env(t, T.dontTry, T.trick, .3, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('you: falling', P1.position.clone().add(V(0, 1.7, 0)), [-320, -200], env(t, T.sameSpeed, T.truth, .3, .3));
    tagAt('car: falling', V(0, cy + 2.6, 0), [320, -200], env(t, T.sameSpeed, T.truth, .3, .3));
    tagAt('same speed', V(0, cy + 1.2, 0), [0, -320], env(t, T.sameSpeed + 1, T.truth, .3, .3), hot);
  }
  if (set === 'macro') {
    tagAt('wire', V(RMX - 1.6, .62, .4), [-200, -220], env(t, T.made + .4, T.strands, .3, .3), hot);
    tagAt('strand', V(RMX + 1, .58, .2), [200, -250], env(t, T.strands, T.again, .3, .3), hot);
    tagAt('core', V(RMX + 2.9, 0, .3), [220, 180], env(t, T.again + .4, T.important, .3, .3), hot);
    tagAt('broken wire', V(RMX + .9, 1.25, .5), [240, -160], env(t, T.oneAtATime + .2, T.inspect, .3, .3), { bg: 'rgba(150,20,20,.88)' });
  }
  if (set === 'otis') {
    tagAt('New York, 1854', V(OX, 7.4, 0), [-380, -260], env(t, c(3, 0) - .2, T.mechanic + 1.2, .3, .3));
    tagAt('Elisha Otis', O.otis.getWorldPosition(new THREE.Vector3()).add(V(0, 1.8, 0)), [300, -180], env(t, T.mechanic, T.told, .3, .3), hot);
    tagAt('cut!', V(OX, 10.1, 0), [-240, -120], env(t, T.cutRope, T.gasped + 1.5, .1, .3), { bg: 'rgba(150,20,20,.88)' });
    tagAt('safety brake', V(OX, O.pl.position.y + 3.4, 0), [300, -160], env(t, T.invented, T.mounted, .3, .3), hot);
    tagAt('spring', V(OX, O.pl.position.y + 3.6, 0), [-280, -160], env(t, T.mounted, T.moment, .3, .3), hot);
    tagAt('rope pulls → spring bent', V(OX, O.pl.position.y + 3.7, 0), [280, -200], env(t, T.asLong, T.moment, .3, .3));
    tagAt('rope slack → spring opens', V(OX, O.pl.position.y + 3.4, 0), [280, -200], env(t, T.snappedOpen, T.teeth, .3, .3), hot);
    tagAt('teeth lock into the rails', V(OX + 1.2, O.pl.position.y + 3.3, 0), [-300, -220], env(t, T.teeth + .3, T.before, .3, .3), hot);
  }
  if (set === 'sky') {
    tagAt('before: 5–6 floors', V(SKX, 8, -40), [0, -260], env(t, T.before, T.after, .3, .3));
    tagAt('after: up and up', V(SKX, 60, -50), [0, -240], env(t, T.up2, T.manCut, .3, .3), hot);
  }
  if (set === 'empire') {
    tagAt('Empire State Building', V(EX, 98, 0), [340, -100], env(t, T.atEnd + .3, T.open - .1, .3, .2) + env(t, T.july, T.b25, .3, .3));
    tagAt('B-25 bomber', E.plane.position.clone().add(V(EX, 0, 0)), [-280, -160], env(t, T.b25 + .2, T.near79 - .2, .3, .2), { bg: 'rgba(150,20,20,.88)' });
    tagAt('79th floor', V(EX, 79, 9), [320, -160], env(t, T.near79, T.operator, .3, .3), hot);
  }
}

// —— sound events ——
const EV = [];
const add = (t, type, o = {}) => EV.push({ t, type, ...o });
[T.open, c(1, 0), c(2, 0), c(4, 0), c(5, 0), c(7, 0)].forEach(x => { add(x, 'cut'); add(x - .2, 'whoosh', { dur: 1.2, gain: .45 }); });
add(.2, 'room', { dur: T.few }); for (let k = 0; k < 6; k++) add(.25 + k * .55, 'tap', { gain: .35 }); add(.6, 'ding'); add(T.close, 'door');
add(T.few, 'wind', { dur: T.whatIf - T.few, gain: .5 }); add(T.close + 1.4, 'hum', { dur: T.ground - T.close, gain: .25 });
add(T.snap1, 'crack', { gain: 1.2 }); add(T.snap1 + .05, 'twang'); add(T.drops + .2, 'whoosh', { dur: 2.4, gain: 1.0 }); add(T.land1, 'boom', { gain: .9 }); add(T.thing, 'rewind');
[T.cables, T.motor, T.brakes, T.weight, T.clever, T.saves].forEach(x => add(x, 'tick'));
add(T.open - .05, 'seam'); add(T.open + .5, 'crack'); add(T.open + .55, 'slide'); add(T.open + 1, 'whoosh', { dur: 1.4 });
add(T.insideIt, 'hum', { dur: T.oneSide - T.insideIt, gain: .4 }); add(T.goesUp, 'hum', { dur: T.why - T.goesUp, gain: .45 }); add(T.goesUp, 'whoosh', { dur: 4, gain: .35 }); add(T.goesDown, 'whoosh', { dur: 4, gain: .35 });
[T.stack, T.cwIs, T.half, T.onlyDiff, T.energy, T.rails + .5].forEach(x => add(x, 'tick'));
add(c(2, 0), 'cut'); [T.typical + .1, T.four, T.six, T.eight - .2].forEach(x => add(x, 'pop')); add(T.made, 'cut'); add(T.important, 'cut');
[T.anyOne, T.codes, T.every].forEach(x => add(x, 'tick')); add(T.oneAtATime, 'cut'); add(T.inspect, 'cut'); add(T.snapAll, 'crack', { gain: 1.3 }); add(T.snapAll + .03, 'twang'); add(T.snapAll + .2, 'whoosh', { dur: 1.6, gain: .8 });
add(c(3, 0) - .6, 'crowd', { dur: T.gasped - c(3, 0) + 1 }); add(T.cutRope, 'chop'); add(T.gasped, 'gasp'); add(T.cutRope + .12, 'clack', { gain: 1.1 }); add(T.snappedOpen, 'clack'); add(T.teeth + .2, 'clack');
add(T.before, 'cut'); add(T.after, 'rise', { dur: 6 }); add(T.manCut, 'cut'); add(T.modern, 'cut');
add(T.gov, 'tick'); add(T.faster, 'hum', { dur: T.normal - T.faster, gain: .3 }); add(T.tooFast + .4, 'crack'); add(T.tooFast + .45, 'twang'); add(T.tooFast + .5, 'whoosh', { dur: T.slows - T.tooFast, gain: .6 });
add(T.swingFar + .3, 'clack', { gain: 1.2 }); add(T.grabs + .3, 'clack'); add(T.yanks + .2, 'hit'); add(T.jam, 'screech', { dur: T.stops - T.jam + .3 }); add(T.stops + .3, 'hit', { gain: .8 });
add(T.ownBrake, 'hum', { dur: T.power - T.ownBrake, gain: .3 }); add(T.slams - .1, 'powerdown'); add(T.slams, 'clack', { gain: 1.3 }); add(T.ever + .3, 'hum', { dur: 2.2, gain: .3 }); add(T.doors6 - .6, 'hit', { gain: .6 });
add(T.doors6 + .3, 'door'); add(T.wontMove + .1, 'door'); [T.lCables, T.lGov, T.lWedges, T.lBrake, T.lBuffers + .25, T.lLocks].forEach(x => { add(x, 'cut'); add(x, 'pop'); });
add(c(6, 0) - .6, 'cut'); add(c(6, 0) - .6, 'wind', { dur: T.operator - c(6, 0), gain: .6 }); add(T.b25 - 1, 'plane', { dur: T.near79 - T.b25 + 1 }); add(T.near79 - .1, 'boom', { gain: 1.3 }); add(T.near79, 'burner', { dur: T.operator - T.near79 });
add(T.operator, 'cut'); add(T.rescuers + .1, 'door'); add(T.asDoors, 'door'); add(T.snapped, 'crack', { gain: 1.3 }); add(T.snapped + .03, 'twang'); add(F7.t0, 'whoosh', { dur: F7.t1 - F7.t0, gain: 1.1 }); add(F7.t1, 'boom', { gain: 1.2 });
add(T.how, 'cut'); add(T.narrow, 'cut'); add(T.narrow, 'whoosh', { dur: T.injuries - T.narrow, gain: .4 }); add(T.months, 'cut'); add(T.months + .1, 'ding');
add(T.alarm + .3, 'bell', { dur: 1.6 }); add(T.trick, 'cut'); add(T.trick + .4, 'whoosh', { dur: 2.5, gain: .6 }); add(T.truth, 'cut'); add(T.nextTime, 'cut'); add(T.know - .4, 'door'); add(T.want, 'cut');
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
EV.push({ t: 0, type: 'beats', T, CH });

if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && !Array.isArray(o.material) && (o.material.blending === THREE.AdditiveBlending || o.material.depthTest === false || (o.material.transparent && o.material.opacity < .99))))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
const Q = new URLSearchParams(location.search), P0 = +(Q.get('p0') || 0), P1d = Q.has('p1') ? +Q.get('p1') : DUR;
window.DUR = P1d - P0; window.EV = P0 === 0 && P1d === DUR ? EV : []; window.render = t => render(t + P0); window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t + P0); return OV.texts.slice(); };
window.DBG = { camera, scene, post, T, R };
window.READY = true;
