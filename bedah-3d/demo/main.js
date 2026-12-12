// Bedah 3D — style demo: "Lewat mana listriknya?" (where does the current go when you flip a switch)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ss, track, env } from '/core/lib.js';
import { COL, makeTextures, makeSky, mat, box, wallPanel, gableRoof, floorTiles, ground, glowTube, plasterMat } from './world.js';
import { makeSplit } from './split.js';
import { makeMannequin, POSE, poseAt, applyPose } from './people.js';
import { makeOverlay } from './caption.js';

const W = innerWidth, H = innerHeight, QS = new URLSearchParams(location.search);
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, .02, 600);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: !QS.has('noao'), aoRadius: .35, aoThickness: .5, aoScale: 1.2, aoAmt: .6 });
post.bloom.strength = .35; post.bloom.threshold = 1.05; post.bloom.radius = .45; post.vig.uniforms.amt.value = .22;
makeTextures();
const sky = makeSky(scene, renderer);
sky.aim(new THREE.Vector3(0, 1.4, -.5), 7, 28, 50);

// —— set: one room (x −2..2, z −2..2, 2.8 m), front wall removed (dollhouse section), a neighbour room to the right ——
const RH = 2.8, TH = .15;
scene.add(ground(160));
scene.add(floorTiles(4, 4, 0, 0, .0));
const slab = box(8.6, .22, 4.6, mat(COL.concrete), 1.3, -.11, -.1); scene.add(slab);
// back wall (z = −2, facing +z) with the split hole above the switch: panel x from −2 → panel 0
const SW = { x: 1.12, y: 1.4 }; const HX0 = .82, HX1 = 1.42, HY0 = 1.55;
const back = wallPanel(4.3, RH + TH, TH, COL.wallIn, [{ x0: HX0 + 2.15, x1: HX1 + 2.15, y0: HY0, y1: RH }], { backCol: COL.wall });
back.position.set(-2.15, 0, -2 - TH / 2); scene.add(back);
// left wall with a window
const left = wallPanel(4.15, RH + TH, TH, COL.wallIn, [{ x0: 1.4, x1: 2.8, y0: .95, y1: 2.15 }], { backCol: COL.wall });
left.rotation.y = Math.PI / 2; left.position.set(-2 - TH / 2, 0, 2); scene.add(left);
{ // window frame + sill
  const wood = mat(COL.teak, { roughness: .6 });
  for (const [y, h] of [[.95, .05], [2.15, .05]]) scene.add(box(TH + .04, h, 1.4, wood, -2 - TH / 2, y, 2 - 2.1));
  for (const z of [2 - 1.4, 2 - 2.1, 2 - 2.8]) scene.add(box(TH + .02, 1.2, .05, wood, -2 - TH / 2, 1.55, z));
}
// right wall (shared with the neighbour room)
const right = wallPanel(4.15, RH + TH, TH, COL.wallIn, [{ x0: 1.0, x1: 1.9, y0: 0, y1: 2.1 }], { backCol: '#e8dcc9' });
right.rotation.y = -Math.PI / 2; right.position.set(2 + TH / 2, 0, -2.15); scene.add(right);
// neighbour room: floor, back wall, far wall
scene.add(floorTiles(4, 4, 4.15, 0, 0, '#ddd3c2'));
const back2 = wallPanel(4.3, RH + TH, TH, '#e8dcc9', [], { backCol: COL.wall }); back2.position.set(2.15, 0, -2 - TH / 2); scene.add(back2);
const far2 = wallPanel(4.15, RH + TH, TH, '#e8dcc9', [], { backCol: COL.wall }); far2.rotation.y = -Math.PI / 2; far2.position.set(6.3 + TH / 2, 0, -2.15); scene.add(far2);
// ceiling with a hole for the ceiling split (x .6..1.2, z −2..−.4)
const cm = plasterMat('#f7f3ec', 4, 4);
const ceil = new THREE.Group(); scene.add(ceil);
const cy = RH + TH / 2;
ceil.add(box(2.6, TH, 4.15, cm, -.7, cy, -.075 + 0), box(5.1, TH, 4.15, cm, 3.75 + .0, cy, -.075), box(.6, TH, 2.55, cm, SW.x, cy, 0));
ceil.children[2].position.z = -.4 + 2.55 / 2;
ceil.children[0].scale.x = (SW.x - .3 + 2) / 2.6; ceil.children[0].position.x = (-2 + SW.x - .3) / 2;
ceil.children[1].scale.x = (6.3 - SW.x - .3) / 5.1; ceil.children[1].position.x = (SW.x + .3 + 6.3) / 2;
// roof over both rooms
const roof = gableRoof(-2.15, 6.45, -2.15, 2.0, RH + TH, 1.5, .55); scene.add(roof);
// furniture: teak sideboard, rug, sofa in the neighbour room, a plant
const teak = mat(COL.teak, { roughness: .6 });
scene.add(box(1.4, .75, .45, teak, -.9, .375, -1.75));
scene.add(box(1.8, .01, 1.2, mat('#c7b08a', { roughness: 1 }), -.3, .005, .1, { cast: false }));
scene.add(box(2.0, .42, .85, mat('#5f7f8c'), 4.2, .21, -1.5), box(2.0, .45, .2, mat('#5f7f8c'), 4.2, .62, -1.83));
{ const pot = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .35, 20), mat('#a65a3a')); pot.position.set(-1.6, .175, -1.6); pot.castShadow = true; scene.add(pot);
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(.32, 1), mat('#4f7f3a', { flatShading: true })); leaf.position.set(-1.6, .62, -1.6); leaf.scale.set(1, 1.3, 1); leaf.castShadow = true; scene.add(leaf); }
// wall picture, curtains, low TV cabinet with TV
{ const fr = box(.7, .5, .03, mat('#2b2b2b', { roughness: .5 }), -.6, 1.75, -2 + .015); scene.add(fr);
  scene.add(box(.62, .42, .01, mat('#8fb6c8', { roughness: .8 }), -.6, 1.75, -2 + .031));
  scene.add(box(.4, .2, .011, mat('#d9a066', { roughness: .8 }), -.68, 1.68, -2 + .036));
  for (const z of [.0, -1.75]) scene.add(box(.04, 2.0, .32, mat('#d7c49e', { roughness: 1 }), -2 + .04, 1.15, z + .1));
  scene.add(box(.9, .55, .04, mat('#151515', { roughness: .25 }), -.9, 1.06, -1.72)); }
// switch plate + box
const plate = box(.08, .12, .015, mat('#f8f8f4', { roughness: .4 }), SW.x, SW.y, -2 + .0075); scene.add(plate);
const rocker = box(.035, .055, .012, mat('#eeeeea', { roughness: .35 }), SW.x, SW.y, -2 + .018); scene.add(rocker);
// lamp: cord + bulb under the ceiling at (0.9, ·, −0.6)
const LAMP = new THREE.Vector3(SW.x, 2.48, -.6);
scene.add(box(.008, RH - LAMP.y - .06, .008, mat('#222'), LAMP.x, (RH + LAMP.y + .06) / 2, LAMP.z));
const shade = new THREE.Mesh(new THREE.ConeGeometry(.16, .14, 28, 1, true), mat('#eae4d8', { side: THREE.DoubleSide, roughness: .6 })); shade.position.set(LAMP.x, LAMP.y + .06, LAMP.z); shade.castShadow = true; scene.add(shade);
const bulbM = new THREE.MeshStandardMaterial({ color: '#fff7e8', emissive: '#ffd59a', emissiveIntensity: 0, roughness: .2 });
const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 20, 14), bulbM); bulb.position.copy(LAMP); scene.add(bulb);
const lampLight = new THREE.PointLight('#ffc98a', 0, 7, 1.6); lampLight.position.copy(LAMP).add(new THREE.Vector3(0, -.05, 0)); scene.add(lampLight);

// —— splits ——
// wall split: local x along wall, centred on the hole
const wallSplit = makeSplit({ w: HX1 - HX0, h: RH - HY0, th: .05, depth: .08, faceCol: COL.wallIn, seed: 3, T: { seam: .5, open0: .7, open1: 1.45 } });
wallSplit.g.position.set((HX0 + HX1) / 2, (HY0 + RH) / 2, -2); scene.add(wallSplit.g);
// ceiling split: surface faces down; local y runs along world +z
const ceilSplit = makeSplit({ w: .6, h: 1.6, th: .05, depth: .08, faceCol: '#f7f3ec', seed: 5 });
ceilSplit.g.rotation.x = Math.PI / 2; ceilSplit.g.position.set(SW.x, RH, -1.2); scene.add(ceilSplit.g);
// conduit + wires inside the wall and the ceiling (world coordinates)
const ZW = -2 - .05 - .045, YC = RH + .05 + .04;
const WIRE_PTS = [[SW.x + .012, SW.y + .06, ZW], [SW.x + .012, 2.5, ZW], [SW.x + .012, RH - .02, ZW], [SW.x + .012, YC, ZW + .12], [SW.x + .012, YC, -1.0], [SW.x + .012, YC, -.62], [SW.x + .012, RH - .02, -.6]];
const tubeOf = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .05), 96, r, 10, false), m);
const conduitPts = WIRE_PTS.map(p => [p[0] - .012, p[1], p[2]]);
const conduit = tubeOf(conduitPts, .022, new THREE.MeshPhysicalMaterial({ color: '#f2f2f0', roughness: .3, transmission: .0, transparent: true, opacity: .35, depthWrite: false })); scene.add(conduit);
scene.add(tubeOf(WIRE_PTS, .0055, mat('#b87333', { metalness: .9, roughness: .35 })));   // live (copper-coloured)
scene.add(tubeOf(WIRE_PTS.map(p => [p[0] - .024, p[1], p[2]]), .0055, mat('#3c66b8', { roughness: .5 })));   // neutral (blue)
const current = glowTube(WIRE_PTS, .0085, COL.orange, 5); scene.add(current.mesh);

// —— cast ——
const man = makeMannequin({ shirt: '#9cb7c4', pants: '#4f4a44' }); man.position.set(1.45, 0, -1.42); man.rotation.y = Math.PI + .3; scene.add(man);

// —— timeline (seconds) ——
const T = { wallSplit: .35, ceilSplit: 3.0, press: 5.0, flowEnd: 7.0, lamp: 7.05, pull: 9.6 };
const DUR = 16.0;
const CAP = [
  { t0: .2, t1: 1.9, text: 'Di balik *saklar* ini…' },
  { t0: 1.95, t1: 4.2, text: 'ada yang *tersembunyi*' },
  { t0: 5.0, t1: 5.9, text: '*Klik.*' },
  { t0: 5.95, t1: 7.9, text: 'listriknya *lari* ke atas' },
  { t0: 7.95, t1: 9.7, text: 'sampai ke *lampu*' },
  { t0: 11.0, t1: 15.4, text: 'Semua lewat *dalam tembok*' },
];
// camera keys: [t, [px,py,pz, tx,ty,tz, fov]]
const CAM = track([
  [0.0, [.05, 1.5, .5, 1.15, 1.85, -2.0, 48]],
  [1.3, [.55, 1.75, -.75, 1.18, 1.95, -2.05, 46]],
  [2.6, [.8, 1.95, -1.3, 1.17, 2.0, -2.1, 48]],
  [3.8, [.78, 1.7, -1.15, 1.14, 1.68, -2.1, 50]],
  [4.7, [.72, 1.6, -1.02, 1.13, 1.58, -2.06, 50]],
  [5.4, [.9, 1.85, -1.38, 1.13, 2.1, -2.1, 52]],
  [6.2, [.98, 2.35, -1.42, 1.13, 2.85, -1.95, 56]],
  [7.0, [.98, 2.4, -1.0, 1.13, 2.82, -.6, 58]],
  [8.2, [.1, 1.7, .4, 1.0, 2.15, -1.2, 50]],
  [9.6, [-.1, 1.65, .9, 1.0, 1.9, -1.2, 48]],
  [12.6, [.3, 1.95, 5.3, .8, 1.6, -1.0, 44]],
  [16.0, [.2, 2.05, 5.8, .8, 1.6, -1.0, 43]],
]);
const POSES = [[0, POSE.stand], [4.3, POSE.reachL], [4.95, POSE.pressL], [5.6, POSE.stand], [7.6, POSE.lookUp], [9.2, POSE.lookUp]];

const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };

function render(t) {
  const c = CAM(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
  wallSplit.update(t - T.wallSplit); ceilSplit.update(t - T.ceilSplit);
  applyPose(man, poseAt(POSES, t));
  // switch rocker tilts at the press
  rocker.rotation.x = t > T.press ? -.25 : .25;
  // current: head runs press → flowEnd along the wire, tail stays
  const fp = eio(seg(t, T.press + .08, T.flowEnd));
  current.set(0, fp); current.mat.emissiveIntensity = 5 + 3 * Math.exp(-Math.max(0, t - T.press - .08) * 4);
  // lamp
  const lu = seg(t, T.lamp, T.lamp + .18); bulbM.emissiveIntensity = lu * 9 * (1 - .25 * Math.exp(-(t - T.lamp) * 6) * Math.sin((t - T.lamp) * 90) ** 2);
  lampLight.intensity = lu * 2.2;
  // conduit fades in only when its split is open (it sits inside the wall)
  // depth of field: shallow inside the wall, deep outside
  const inside = env(t, 2.4, 9.0, 1.0, 1.2);
  post.dof.focus = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); post.dof.aper = lerp(.8, 1.8, inside); post.dof.maxCoc = 8;
  post.composer.render();
  // overlay
  OV.clear();
  const ta = env(t, 3.0, 4.6, .25, .2);
  if (ta > 0) { const a = toScreen(new THREE.Vector3(WIRE_PTS[1][0], 2.1, ZW)); OV.tag('kabel listrik', a[0] + 260, a[1] - 120, a[0] + 10, a[1], ta); }
  const tb = env(t, 12.4, 15.6, .3, .3);
  if (tb > 0) { const a = toScreen(bulb.position); OV.tag('lampu', a[0] + 150, a[1] - 190, a[0], a[1] - 10, tb, { size: 34 }); }
  OV.caption(CAP, t);
  OV.flash(.0);
}

// events for the mixer
const EV = [
  { t: T.wallSplit, type: 'seam' }, { t: T.wallSplit + .7, type: 'crack' }, { t: T.wallSplit + .75, type: 'slide' },
  { t: 2.0, type: 'whoosh', dur: 1.2 }, { t: T.ceilSplit, type: 'seam', gain: .5 }, { t: T.ceilSplit + .45, type: 'crack', gain: .4 }, { t: T.ceilSplit + .5, type: 'slide', gain: .4 },
  { t: 3.0, type: 'tick' }, { t: T.press - .9, type: 'musicOut' }, { t: T.press, type: 'click' }, { t: T.press + .08, type: 'zap', dur: T.flowEnd - T.press }, { t: 5.9, type: 'whoosh', dur: 1.1 },
  { t: T.lamp, type: 'lamp' }, { t: T.lamp, type: 'musicIn' }, { t: T.pull, type: 'whoosh', dur: 2.6, gain: .7 }, { t: 12.4, type: 'tick' },
  { t: 0, type: 'room' }, { t: 0, type: 'birds' },
];
for (const c of CAP) EV.push({ t: c.t0, type: 'cap', text: c.text });
window.DUR = DUR; window.EV = EV; window.render = render;
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post };
window.READY = true;
