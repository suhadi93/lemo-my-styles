// Kok Rumah Ini Nggak Kebakar Disambar Petir? — Bedah 3D film (1080×1920, 30 fps)
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, ss, track, env, mulberry, hash } from '/core/lib.js';
import { COL, TEX, makeTextures, makeSky, mat, box, wallPanel, gableRoof, floorTiles, glowTube, plasterMat } from './world.js';
import { makeSplit } from './split.js';
import { makeMannequin, POSE, poseAt, applyPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, T, LINES, CAP, TAGS, WARP, UNWARP } from './story.js';

const W = innerWidth, H = innerHeight, QS = new URLSearchParams(location.search);
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, .03, 900);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: !QS.has('noao'), aoRadius: .5, aoThickness: .8, aoScale: 1.2, aoAmt: .55 });
post.bloom.strength = .5; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .25;
makeTextures();
const sky = makeSky(scene, renderer);
// overcast storm daylight: blue-grey sky, softer sun, stronger fill
sky.skyMat.uniforms.zen.value.set('#56677d'); sky.skyMat.uniforms.hor.value.set('#b3bcc6');
sky.sun.intensity = 1.5; sky.sun.color.set('#e6ecf5'); sky.hemi.intensity = 1.35; sky.hemi.color.set('#c3d0de'); sky.hemi.groundColor.set('#6e6a5e');
scene.environmentIntensity = .55;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— ground with a hole for the soil split; street; fence; trees ——
const G = { x: 4.9, z: 0, w: 2.0, d: 2.4, depth: 3.2 };   // soil split centre and size
const grassMat = (w, d) => mat(COL.grass, { map: (() => { const t = TEX.grass.clone(); t.needsUpdate = true; t.repeat.set(w / 3, d / 3); return t; })() });
function groundPiece(x0, x1, z0, z1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), grassMat(x1 - x0, z1 - z0)); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, -.01, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); }
{ const X0 = -60, X1 = 70, Z0 = -60, Z1 = 7, gx0 = G.x - G.w / 2, gx1 = G.x + G.w / 2, gz0 = G.z - G.d / 2, gz1 = G.z + G.d / 2;
  groundPiece(X0, X1, Z0, gz0); groundPiece(X0, X1, gz1, Z1); groundPiece(X0, gx0, gz0, gz1); groundPiece(gx1, X1, gz0, gz1);
  scene.add(box(130, .04, 6, mat(COL.asphalt, { roughness: .95 }), 5, -.01, 10, { cast: false }));
  scene.add(box(130, .12, .3, mat('#b9b4aa'), 5, .04, 6.95, { cast: false }));
  const R = mulberry(4);
  for (const [x, z, s] of [[-7, -6, 1.2], [-9, 2, 1], [16, -5, 1.3], [17.5, 2.5, 1], [-6, 5.5, .8], [6.8, -6.5, 1.1]]) {
    const tr = box(.22 * s, 2.2 * s, .22 * s, mat('#5b4330'), x, 1.1 * s, z); scene.add(tr);
    const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 * s, 1), mat('#3f6e34', { flatShading: true })); cr.position.set(x, 2.9 * s, z); cr.scale.set(1, 1.15, 1); cr.castShadow = true; cr.receiveShadow = true; scene.add(cr);
  }
  for (let x = -10; x <= 20; x += 2.2) scene.add(box(.08, .9, .08, mat('#e9e5dc'), x, .45, 6.4));
  scene.add(box(30.2, .06, .05, mat('#e9e5dc'), 5, .8, 6.4), box(30.2, .06, .05, mat('#e9e5dc'), 5, .35, 6.4));
}

// —— houses ——
const WH = 3.0, TH = .15, RISE = 1.8, RIDGE = WH + TH + RISE;
function house(cx, wallCol, o = {}) {
  const g = new THREE.Group(); g.position.x = cx; scene.add(g);
  const x0 = -3.5, x1 = 3.5, z0 = -3, z1 = 3;
  g.add(box(7.4, .25, 6.4, mat(COL.concrete), 0, .05, 0, { cast: false }));
  g.add(floorTiles(7, 6, 0, 0, .18));
  // front wall (z = +3) with window and door, optional split hole
  const holes = [{ x0: 1.0, x1: 3.0, y0: .95, y1: 2.2 }, { x0: 4.4, x1: 5.4, y0: 0, y1: 2.2 }];
  if (o.frontHole) holes.push(o.frontHole);
  const front = wallPanel(7.3, WH + TH, TH, wallCol, holes.sort((a, b) => a.x0 - b.x0), { backCol: COL.wallIn }); front.position.set(x0 - .15, 0, z1 + TH / 2); g.add(front);
  const backW = wallPanel(7.3, WH + TH, TH, COL.wallIn, [], { backCol: wallCol }); backW.position.set(x0 - .15, 0, z0 - TH / 2); g.add(backW);
  for (const [x, ry] of [[x0 - TH / 2, Math.PI / 2], [x1 + TH / 2, -Math.PI / 2]]) {
    const s = wallPanel(6.3, WH + TH, TH, ry > 0 ? COL.wallIn : COL.wallIn, [{ x0: 2.4, x1: 3.9, y0: 1.0, y1: 2.1 }], { backCol: wallCol });
    s.rotation.y = ry; s.position.set(x, 0, ry > 0 ? z1 + .15 : z0 - .15); g.add(s);
  }
  g.add(box(7.3, TH, 6.3, plasterMat('#f4efe6', 7, 6), 0, WH + TH / 2, 0));
  g.add(gableRoof(x0 - .15, x1 + .15, z0 - .15, z1 + .15, WH + TH, RISE, .55));
  // window frames and door
  const wood = mat(COL.teak, { roughness: .6 });
  const fx = x0 - .15;
  g.add(box(2.0, .06, TH + .06, wood, fx + 2.0, .95, z1 + TH / 2), box(2.0, .06, TH + .06, wood, fx + 2.0, 2.2, z1 + TH / 2));
  g.add(box(1.0, 2.2, .05, wood, fx + 4.9, 1.1, z1 + .02));
  return g;
}
const houseA = house(0, '#efe3cf');
const BX = 11.5;
const houseB = house(BX, '#dfe6e1', { frontHole: { x0: .1, x1: .9, y0: .4, y1: 2.9 } });

// interior of house A: sofa, TV, a sitting mannequin, warm room light (seen through the front window)
const teak = mat(COL.teak, { roughness: .6 });
houseA.add(box(.9, .45, 2.2, mat('#6f8f9a'), -1.2, .4, -.6), box(.22, .5, 2.2, mat('#6f8f9a'), -.75, .85, -.6));
houseA.add(box(.45, .5, 1.6, teak, -3.1, .43, -.6));
const tvMatA = new THREE.MeshStandardMaterial({ color: '#111', emissive: '#7fb6e6', emissiveIntensity: 1.6, roughness: .3 });
houseA.add(box(.05, .75, 1.3, tvMatA, -3.15, 1.1, -.6));
const sitter = makeMannequin({ shirt: '#c98f5a', pants: '#4b5563' }); sitter.position.set(-1.1, .18, -1.05); sitter.rotation.y = -Math.PI / 2; houseA.add(sitter); applyPose(sitter, poseAt([[0, POSE.sit]], 0));
const kid = makeMannequin({ shirt: '#8fb3c9', pants: '#5b5348' }); kid.scale.setScalar(.72); kid.position.set(-1.15, .18, -.1); kid.rotation.y = -Math.PI / 2; houseA.add(kid); applyPose(kid, poseAt([[0, POSE.sit]], 0));
const roomA = new THREE.PointLight('#ffd7a8', 9, 9, 1.2); roomA.position.set(-1, 2.6, 0); houseA.add(roomA);
// interior of house B: TV + socket behind the split wall
houseB.add(box(1.6, .5, .45, teak, -1.65, .43, -2.6));
const tvMatB = new THREE.MeshStandardMaterial({ color: '#111', emissive: '#7fb6e6', emissiveIntensity: 1.6, roughness: .3 });
const tvB = box(1.3, .75, .05, tvMatB, -1.65, 1.1, -2.75); houseB.add(tvB);
const roomB = new THREE.PointLight('#ffd7a8', 7, 9, 1.2); roomB.position.set(-1, 2.6, 0); houseB.add(roomB);

// —— lightning rod, down conductor, grounding rod (house A) ——
const ROD = { base: V(3.3, RIDGE - .02, 0), tip: V(3.3, RIDGE + 1.45, 0) };
const copper = mat('#c27a45', { metalness: 1, roughness: .32 });
{ const r = new THREE.Mesh(new THREE.CylinderGeometry(.018, .028, ROD.tip.y - ROD.base.y, 12), copper); r.position.copy(ROD.base).add(ROD.tip).multiplyScalar(.5); r.castShadow = true; scene.add(r);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.028, .12, 12), copper); tip.position.copy(ROD.tip).add(V(0, .06, 0)); scene.add(tip);
  scene.add(box(.16, .06, .16, mat('#777', { metalness: .8, roughness: .4 }), ROD.base.x, ROD.base.y + .02, 0)); }
const XW = 3.5 + TH + .035;   // outside face of the east gable wall
const CABLE = [[ROD.base.x, RIDGE + .03, .02], [XW, RIDGE - .05, .02], [XW, RIDGE - .6, .02], [XW, 2.0, .02], [XW, .35, .02], [XW, -.1, .02], [XW + .05, -.45, .02], [G.x - .05, -.45, .02], [G.x, -.6, 0], [G.x, -1.4, 0], [G.x, -2.95, 0]];
const cableCurve = new THREE.CatmullRomCurve3(CABLE.map(p => V(...p)), false, 'catmullrom', .02);
scene.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 300, .014, 8, false), copper));
for (let y = .5; y < RIDGE - .3; y += .8) scene.add(box(.04, .03, .07, mat('#888', { metalness: .7, roughness: .4 }), XW - .01, y, .02));
const groundRod = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 2.6, 12), copper); groundRod.position.set(G.x, -1.75, 0); scene.add(groundRod);
const current = glowTube(CABLE, .018, COL.orange, 4); scene.add(current.mesh);
// fraction of the cable where it goes underground
let FG = 1; for (let u = 0; u <= 1; u += .002) if (current.curve.getPointAt(u).y < 0) { FG = u; break; }
const safeGlow = glowTube(CABLE, .022, COL.ice, 2.5); scene.add(safeGlow.mesh); safeGlow.set(0, 0);

// —— soil split (surface faces up) with the shaft walls in soil ——
const grassFace = grassMat(G.w, G.d);
const soilSplit = makeSplit({ w: G.w, h: G.d, th: .3, depth: G.depth, faceMat: grassFace, core: 'soil', seed: 8, T: { seam: .5, open0: .65, open1: 1.6 } });
soilSplit.g.rotation.x = -Math.PI / 2; soilSplit.g.position.set(G.x, 0, G.z); scene.add(soilSplit.g);
{ const soil = () => mat('#ffffff', { map: TEX.soil, roughness: 1 });
  const D = G.depth + .3, cy = -D / 2;
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(.05, D, G.d), soil()); a.position.set(G.x + s * (G.w / 2 + .025), cy, G.z); a.receiveShadow = true; scene.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(G.w, D, .05), soil()); b.position.set(G.x, cy, G.z + s * (G.d / 2 + .025)); b.receiveShadow = true; scene.add(b);
  }
  const fl = box(G.w, .05, G.d, mat('#5e5246', { roughness: 1 }), G.x, -D, G.z, { cast: false }); scene.add(fl);
  const pit = new THREE.PointLight('#f4f6ff', 0, 6, 1.0); pit.position.set(G.x + .3, -1.2, .8); scene.add(pit); soilSplit.pit = pit;
}
// current spreading into the soil: expanding glowing rings along the grounding rod
const rings = [];
for (let i = 0; i < 9; i++) {
  const m = new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 4, transparent: true, opacity: 1, depthWrite: false });
  const r = new THREE.Mesh(new THREE.TorusGeometry(1, .008, 6, 64), m); r.rotation.x = Math.PI / 2; r.position.set(G.x, -1.1 - (i % 3) * .7, 0); r.userData.i = i; scene.add(r); rings.push(r);
}

// —— house B: split in the front wall showing the current running wild through the wiring ——
const BS = { x: BX - 3.65 + .5, y: (.4 + 2.9) / 2, w: .8, h: 2.5 };
const wallSplitB = makeSplit({ w: BS.w, h: BS.h, th: .05, depth: .08, faceCol: '#dfe6e1', seed: 12 });
wallSplitB.g.position.set(BS.x, BS.y, 3 + TH); scene.add(wallSplitB.g);
const wildPaths = [];
{ const R = mulberry(21); const z = 3 + TH - .05 - .04;
  for (let k = 0; k < 5; k++) {
    const pts = []; let x = BS.x + (R() - .5) * .1, y = BS.y + BS.h / 2 + .05;
    for (let i = 0; i <= 10; i++) { pts.push([x, y, z]); y -= BS.h / 10 * (.8 + R() * .3); x = clamp(x + (R() - .5) * .28, BS.x - BS.w / 2 + .05, BS.x + BS.w / 2 - .05); }
    const tb = glowTube(pts, .007 + R() * .006, COL.orange, 7); scene.add(tb.mesh); tb.set(0, 0); tb.d = R() * .5; wildPaths.push(tb);
  }
  // the house wiring the strike jumps into: a real cable inside the wall
  const cab = []; for (let i = 0; i <= 8; i++) cab.push([BS.x + .2, BS.y + BS.h / 2 - i * BS.h / 8, z]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cab.map(p => V(...p))), 40, .006, 8), mat('#3c3c3c')));
}
// roof damage on house B: tile shards, scorch, smoke
const HIT_B = V(BX + .4, RIDGE, 0);
const shardMat = mat('#b4553a', { roughness: .7 });
const shards = []; { const R = mulberry(33); for (let i = 0; i < 70; i++) { const s = box(.08 + R() * .1, .02, .06 + R() * .08, shardMat, 0, 0, 0); s.userData.v = [(R() - .5) * 6, 2 + R() * 5, (R() - .2) * 5]; s.userData.w = [R() * 15, R() * 15, R() * 15]; s.visible = false; scene.add(s); shards.push(s); } }
const scorch = new THREE.Mesh(new THREE.CircleGeometry(.9, 24), new THREE.MeshBasicMaterial({ color: '#1d1410', transparent: true, opacity: 0, depthWrite: false }));
scorch.position.copy(HIT_B).add(V(0, .05, .35)); scorch.rotation.x = -Math.PI / 2 + Math.atan2(RISE, 3.5); scene.add(scorch);
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const smoke = []; { const R = mulberry(44); for (let i = 0; i < 40; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: '#55565a', transparent: true, depthWrite: false })); sp.userData.r = [R(), R(), R()]; scene.add(sp); smoke.push(sp); } }
const flames = []; { const R = mulberry(77); for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: new THREE.Color(3, 1.2, .3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.userData.r = [R(), R(), R()]; scene.add(sp); flames.push(sp); } }
const fireL = new THREE.PointLight('#ff8a3a', 0, 8, 1.4); fireL.position.copy(HIT_B).add(V(0, .6, .6)); scene.add(fireL);
// sparks at B's socket / TV
const sparkPts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(80 * 3), 3)), new THREE.PointsMaterial({ color: '#ffc27a', size: .025, transparent: true, depthWrite: false }));
sparkPts.frustumCulled = false; scene.add(sparkPts);

// —— lightning bolts ——
function boltPath(from, to, seed, rough = .12) {
  const R = mulberry(seed); let pts = [from.clone(), to.clone()];
  for (let lvl = 0; lvl < 7; lvl++) {
    const np = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = a.clone().lerp(b, .4 + R() * .2), L = a.distanceTo(b);
      m.x += (R() - .5) * L * rough * 2; m.z += (R() - .5) * L * rough * 2; np.push(m, b); }
    pts = np;
  }
  return pts;
}
function makeBolt(to, seed) {
  const from = to.clone().add(V(-6 + hash(seed) * 4, 42, -10));
  const main = boltPath(from, to, seed); const R = mulberry(seed + 5);
  const branches = []; for (let k = 0; k < 6; k++) { const i = 10 + Math.floor(R() * (main.length * .75)); const a = main[i]; const b = a.clone().add(V((R() - .5) * 10, -4 - R() * 8, (R() - .5) * 8)); branches.push(boltPath(a, b, seed + 10 + k, .2)); }
  const g = new THREE.Group(); scene.add(g);
  const coreM = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 5.0) });
  const haloM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.0, .25), transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending });
  const tube = (pts, r, m) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const me = new THREE.Mesh(new THREE.TubeGeometry(c, pts.length * 2, r, 6, false), m); g.add(me); return me; };
  const core = tube(main, .06, coreM), halo = tube(main, .2, haloM);
  const br = branches.map(p => [tube(p, .03, coreM), tube(p, .16, haloM)]).flat();
  const light = new THREE.PointLight('#e6eeff', 0, 40, 1.5); light.position.copy(to).add(V(0, 9, 4)); scene.add(light);
  // reveal fraction from the cloud downward (leader)
  const setReveal = (u, a) => {
    g.visible = a > 0.001; coreM.color.setRGB(6 * a, 5.6 * a, 5 * a); haloM.opacity = .4 * a;
    for (const me of [core, halo]) me.geometry.setDrawRange(0, Math.floor(me.geometry.index.count * clamp(u)));
    br.forEach((me, i) => { me.visible = u > .5; });
    light.intensity = a * 35;
  };
  return { g, setReveal, light };
}
const boltA = makeBolt(ROD.tip.clone().add(V(0, .1, 0)), 7);
const boltB = makeBolt(HIT_B.clone().add(V(0, .05, 0)), 19);

// —— rain (line segments; frozen while time is stopped) ——
const NR = 2600; const rainPos = new Float32Array(NR * 6), RR = mulberry(55), rs = [];
for (let i = 0; i < NR; i++) rs.push([-10 + RR() * 32, RR() * 24, -8 + RR() * 22, RR()]);
const rainG = new THREE.BufferGeometry(); rainG.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: '#dfe7f0', transparent: true, opacity: .35, depthWrite: false })); rain.frustumCulled = false; scene.add(rain);
// dark storm cloud deck
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = mulberry(66);
  for (let i = 0; i < 160; i++) { const x = R() * 256, y = R() * 256, r = 20 + R() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); const v = 60 + R() * 40 | 0; gr.addColorStop(0, `rgba(${v},${v + 4},${v + 12},.55)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace;
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, color: '#9aa2ad' }));
  cl.rotation.x = Math.PI / 2; cl.position.set(5, 44, 0); scene.add(cl); }
scene.fog = new THREE.Fog('#9aa5b1', 30, 150);

// —— timeline: camera ——
const CAM = track([
  // S1 frozen strike, slow orbit, low angle
  [0.0, [10.5, 1.3, 11.5, 2.0, 5.6, 0, 50]],
  [4.2, [7.2, 1.6, 12.8, 2.4, 5.4, 0, 48]],
  // S2 push to the rod
  [9.0, [6.3, 5.6, 3.6, 3.3, 6.0, 0, 42]],
  // S3 crane down the gable: the copper cable
  [11.8, [6.2, 4.6, 2.6, 3.62, 4.1, 0, 44]],
  [14.5, [6.0, 3.6, 2.4, 3.62, 3.0, 0, 46]],
  // S4 the current runs down; chase it
  [17.5, [5.8, 2.2, 2.3, 3.7, 1.5, 0, 48]],
  [20.4, [6.2, 1.3, 2.6, 4.6, -.2, 0, 50]],
  // S5 soil split and dive
  [22.2, [6.1, 1.6, 2.4, 4.9, -.3, 0, 50]],
  [24.6, [5.5, -.8, 1.0, 4.9, -2.0, -.1, 58]],
  [28.4, [5.55, -2.55, .95, 4.9, -2.0, -.3, 62]],
  // S6 rise to the safe house (window view of the family)
  [30.6, [5.6, .6, 3.6, 4.8, 0, 0, 55]],
  [33.0, [-1.4, 1.65, 6.4, -1.9, .95, -.6, 40]],
  [35.0, [-1.45, 1.62, 5.8, -1.9, .95, -.6, 38]],
  // S7–S8 hard cut to house B (35.0): strike, push to the split wall
  [35.001, [15.8, 2.0, 12.0, 11.2, 3.6, 0, 50]],
  [37.4, [13.2, 2.2, 10.2, 11.0, 3.3, 0, 48]],
  [39.6, [BS.x + .9, 1.9, 5.3, BS.x - .05, 1.75, 3.0, 46]],
  [43.0, [BS.x + .8, 1.65, 5.1, BS.x, 1.5, 3.0, 46]],
  // window view: TV pops
  [44.4, [BX - 1.4, 1.6, 5.4, BX - 1.65, 1.1, -2.6, 40]],
  [46.8, [BX - 1.45, 1.6, 4.7, BX - 1.65, 1.1, -2.6, 38]],
  // S9 roof damage
  [47.2, [BX + 3.6, 4.2, 8.6, BX + .4, 4.6, 0, 46]],
  [50.2, [BX + 3.0, 4.6, 7.8, BX + .4, 4.7, 0, 44]],
  // S10 rise: both houses
  [54.5, [27.0, 12.5, 10.5, 6.5, 1.8, -.5, 42]],
  [62.0, [25.0, 11.0, 9.5, 6.0, 1.8, -.5, 42]],
  // S11 push to the ground connection
  [66.5, [7.2, 2.3, 4.8, 4.9, -.4, 0, 46]],
  [70.5, [6.8, 1.9, 4.0, 4.9, -.5, 0, 46]],
]);

// —— render ——
const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
let lastRain = -1;
function render(tn) {
  const t = QS.has('old') ? tn : WARP(tn);
  const c = CAM(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6]; camera.near = c[1] < .3 ? .02 : .03; camera.updateProjectionMatrix();
  sky.aim(V(c[3], 0, c[5]), Math.max(8, Math.hypot(c[0] - c[3], c[2] - c[5]) * .9), 40, 60);
  // bolt A: leader 0→0.22, frozen until T.resume, then fades with the time running again
  const aA = t < T.resume ? 1 : 1 - seg(t, T.resume, T.resume + .5);
  boltA.setReveal(eo(seg(t, 0, .22)), aA * (t < .22 ? .7 : 1) * (1 + .15 * Math.sin(t * 7)));
  // bolt B
  const tb = t - T.strikeB; boltB.setReveal(eo(seg(tb, 0, .15)), tb < 0 ? 0 : (tb < .45 ? 1 : 1 - seg(tb, .45, .9)) * (1 + .4 * Math.sin(tb * 60)));
  // flashes: global fill pops
  const fl = Math.max(Math.exp(-Math.max(0, t) * 5) * (t >= 0 ? 1 : 0), tb >= 0 ? Math.exp(-tb * 5) : 0);
  sky.hemi.intensity = 1.35 + fl * 3;
  // rain: frozen while time stops (0.22 → resume), falling otherwise
  const rt = t < .22 ? t : t < T.resume ? .22 : .22 + (t - T.resume);
  if (rt !== lastRain) { lastRain = rt; for (let i = 0; i < NR; i++) { const [x, y0, z, s] = rs[i]; const y = ((y0 - rt * 9 - s * 3) % 24 + 24) % 24; rainPos.set([x, y, z, x - .02, y + .32, z], i * 6); } rainG.attributes.position.needsUpdate = true; }
  rain.material.opacity = t > 22.5 && t < 30 ? .1 : .35;
  // current down the cable (orange), safe glow (ice blue) at the end
  const cp = t < T.flow2 ? FG * eio(seg(t, T.flow0, T.flowG)) : FG + (1 - FG) * eio(seg(t, T.flow2, T.flow1)); current.set(Math.max(0, cp - (t < T.flow2 ? .35 : .12)), cp); current.mesh.visible = t > T.flow0 && t < T.rings + 3.5;
  current.mat.emissiveIntensity = 4 * (1 - seg(t, T.rings + 2, T.rings + 3.5));
  const sp = eio(seg(t, T.safe, T.safe + 3)); safeGlow.set(0, sp);
  // soil split + light inside the pit
  soilSplit.update(t - T.soil); soilSplit.pit.intensity = 3 * seg(t, T.soil + .6, T.soil + 1.6);
  rings.forEach(r => { const u = (t - T.rings - (r.userData.i % 3) * .25 - Math.floor(r.userData.i / 3) * .9); const k = u > 0 && u < 1.6 ? u / 1.6 : -1;
    r.visible = k >= 0; if (k >= 0) { r.scale.setScalar(.08 + k * 1.6); r.material.opacity = 1 - k; r.material.emissiveIntensity = 2.5 * (1 - k); } });
  // house B wall split + wild current + TV pop
  wallSplitB.update(t - T.splitB);
  wildPaths.forEach(p => { const u = eio(seg(t, T.wild + p.d, T.wild + p.d + 1.2)); p.set(Math.max(0, u - .6), u); p.mat.emissiveIntensity = 7 * (1 - seg(t, T.wild + 3.5, T.wild + 4.5)); p.mesh.visible = u > 0 && t < T.wild + 4.5; });
  const tvOn = t < T.tvPop ? 1 : 0; tvMatB.emissiveIntensity = tvOn * 1.6 + (t > T.tvPop && t < T.tvPop + .12 ? 12 : 0);
  roomB.intensity = t < T.tvPop ? 7 : 1.2;
  { const a = sparkPts.geometry.attributes.position.array, u = t - T.tvPop, R = mulberry(5); sparkPts.visible = u > 0 && u < 1.2; sparkPts.material.opacity = 1 - seg(u, .5, 1.2);
    for (let i = 0; i < 80; i++) { const vx = (R() - .5) * 2.5, vy = R() * 2.5, vz = R() * 2; a.set([BX - 1.65 + vx * u, 1.1 + vy * u - 4.9 * u * u, -2.7 + vz * u], i * 3); } sparkPts.geometry.attributes.position.needsUpdate = true; }
  // shards, scorch, smoke after strike B
  shards.forEach(s => { const u = tb; s.visible = u > 0 && u < 2.5; if (!s.visible) return; const [vx, vy, vz] = s.userData.v; const y = HIT_B.y + vy * u - 4.9 * u * u; s.position.set(HIT_B.x + vx * u, Math.max(.02, y), HIT_B.z + .3 + vz * u); s.rotation.set(s.userData.w[0] * u, s.userData.w[1] * u, s.userData.w[2] * u); });
  scorch.visible = false;
  smoke.forEach((s, i) => { const [a, b, d] = s.userData.r; const u = tb - .2 - a * 2; const L = 6; const k = (u % L + L) % L; s.visible = tb > .2 && u > 0;
    if (!s.visible) return; s.position.set(HIT_B.x + (b - .5) * .8 + k * .35, HIT_B.y + .2 + k * .9, HIT_B.z + .3 + (d - .5) * .6); s.scale.setScalar(.6 + k * .7); s.material.opacity = .55 * (1 - k / L) * seg(u, 0, .4); });
  flames.forEach(f => { const [a, b, d] = f.userData.r; const u = tb - .3; f.visible = u > 0; if (!f.visible) return; const k = ((u * (1.2 + a) + a) % 1);
    f.position.set(HIT_B.x + (b - .5) * .7, HIT_B.y + .1 + k * .9, HIT_B.z + .55 + (d - .5) * .4); f.scale.setScalar((.5 + a * .4) * (1 - k * .7) * seg(u, 0, .6)); f.material.opacity = (1 - k) * .9; });
  fireL.intensity = tb > .3 ? 6 * (.7 + .3 * Math.sin(t * 23) * Math.sin(t * 7.3)) : 0;
  // TV glow in house A
  tvMatA.emissiveIntensity = 1.6 + .2 * Math.sin(t * 3.1);
  // depth of field: focus on the look-at point
  post.dof.focus = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); post.dof.aper = 1.2; post.dof.maxCoc = 7;
  post.bloom.strength = .5 - .3 * env(t, 23.2, 29.5, .6, .6);
  post.composer.render();
  // overlay: tags, captions, flash
  OV.clear();
  for (const g of TAGS) { const a = env(t, g.t0, g.t1, .3, .25); if (a <= 0) continue; const p = toScreen(V(...g.at)); OV.tag(g.text, p[0] + g.off[0], p[1] + g.off[1], p[0], p[1], a, { size: 40, bg: g.bg }); }
  OV.caption(CAP, QS.has('old') ? UNWARP(tn) : tn);
  OV.flash(fl * .85);
}

// events for the mixer
const EV = [
  { t: 0, type: 'thunder', big: 1 }, { t: 0, type: 'rainBed' }, { t: .22, type: 'freeze' }, { t: 9.5, type: 'tick' }, { t: 12.5, type: 'tick' },
  { t: T.resume, type: 'unfreeze' }, { t: T.flow0, type: 'zap', dur: T.flow1 - T.flow0 }, { t: T.flow0, type: 'whoosh', dur: 2.5, gain: .6 },
  { t: T.soil, type: 'seam' }, { t: T.soil + .65, type: 'crackSoil' }, { t: T.soil + .7, type: 'slide' }, { t: T.soil + 1.6, type: 'whoosh', dur: 1.6 },
  { t: T.rings, type: 'rumble', dur: 4 }, { t: 23.8, type: 'tick' }, { t: 30.6, type: 'whoosh', dur: 2.4, gain: .7 }, { t: 30.8, type: 'tv' },
  { t: 35.0, type: 'cut' }, { t: T.strikeB, type: 'thunder', big: 1 }, { t: T.strikeB + .05, type: 'shatter' },
  { t: T.splitB, type: 'seam' }, { t: T.splitB + .45, type: 'crack' }, { t: T.splitB + .5, type: 'slide' }, { t: T.wild, type: 'zap', dur: 3.2, gain: 1.2 },
  { t: T.tvPop, type: 'pop' }, { t: T.tvPop + .1, type: 'smoke', dur: 6 }, { t: 47.2, type: 'whoosh', dur: 1.2, gain: .5 },
  { t: 50.2, type: 'whoosh', dur: 4, gain: .6 }, { t: 55.0, type: 'tick' }, { t: 58.0, type: 'tick' }, { t: 62.0, type: 'whoosh', dur: 4, gain: .5 }, { t: 64.0, type: 'tick' },
];
for (const e of EV) { const t0 = e.t; e.t = UNWARP(t0); if (e.dur) e.dur = UNWARP(t0 + e.dur) - e.t; }
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && o.material.blending === THREE.AdditiveBlending))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
window.DUR = DUR; window.EV = EV; window.render = render; window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post };
window.READY = true;
