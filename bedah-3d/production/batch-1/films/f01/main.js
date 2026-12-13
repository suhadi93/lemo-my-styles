// Why Pipes Burst in Winter — Bedah 3D film (1080×1920, 30 fps). Times are film seconds, taken from the voice alignment (story.js at()).
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, track, env, mulberry } from '/core/lib.js';
import { COL, TEX, makeTextures, makeSky, mat, box, wallPanel, gableRoof, floorTiles, glowTube, plasterMat } from './world.js';
import { makeSplit } from './split.js';
import { makeMannequin, POSE, poseAt, applyPose } from './people.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, at } from './story.js';

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .88;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, .02, 900);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .3, aoThickness: .5, aoScale: 1.2, aoAmt: .5 });
post.bloom.strength = .45; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .25;
makeTextures();
const sky = makeSky(scene, renderer);
// cold winter daylight
sky.skyMat.uniforms.zen.value.set('#7d98b8'); sky.skyMat.uniforms.hor.value.set('#dde6ee');
sky.sun.intensity = 2.0; sky.sun.color.set('#f2f4ff'); sky.hemi.intensity = .95; sky.hemi.color.set('#d4e2f2'); sky.hemi.groundColor.set('#c9ced6');
scene.environmentIntensity = .6; scene.fog = new THREE.Fog('#dfe6ee', 25, 110);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— T: beats from the narration ——
const T = {
  cut1: at('let\'s cut open') - .05, split: at('this wall') + .05, cold: at('cold air'), freeze0: at('the water in this'), plug: at('into a plug'),
  trap: at('and traps'), push: at('and pushes'), climb: at('so the pressure'), psi: at('thousands of'), give: at('until the pipe'), weak: at('weakest'),
  notice: at('and you won\'t'), thaw: at('thaws'), leak: at('then a crack'), gal: at('two hundred'), walls: at('inside your walls'),
  stop: at('so how do'), drip: at('let a faucet') - .05, cab: at('open the cabinet'), warm: at('warm air'), ins: at('and insulate'), end: at('so do you') - .1,
};
T.cut2 = T.drip; T.cut3 = T.end; T.crack = at('point', 0) + .05;

// —— snowy ground, trees, neighbours ——
const snow = mat('#e4e9ef', { map: (() => { const t = TEX.plaster.clone(); t.needsUpdate = true; t.repeat.set(40, 40); return t; })(), roughness: .95 });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), snow); g.rotation.x = -Math.PI / 2; g.position.y = -.01; g.receiveShadow = true; scene.add(g);
  const R = mulberry(3);
  for (const [x, z, s] of [[-6, -3, 1.2], [-7.5, 2.5, 1], [6.8, -2, 1.3], [8, 3.5, .9], [-4.5, 6, .8], [5, 7.5, 1.1], [-10, -8, 1.4], [11, -9, 1.2]]) {
    scene.add(box(.18 * s, 1 * s, .18 * s, mat('#5b4330'), x, .5 * s, z));
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.1 - k * .28) * s, 1.2 * s, 9), mat(k === 2 ? '#e9eef2' : '#2f5a3a', { flatShading: true })); c.position.set(x, (1.1 + k * .65) * s, z); c.castShadow = true; c.receiveShadow = true; scene.add(c);
      const cap = new THREE.Mesh(new THREE.ConeGeometry((1.0 - k * .28) * s, .45 * s, 9), mat('#f1f4f7', { flatShading: true })); cap.position.set(x, (1.5 + k * .65) * s, z); scene.add(cap); }
  }
}
const snowRoofMat = mat('#f1f4f8', { roughness: .9 });
function snowRoof(x0, x1, z0, z1, y0, rise) { const r = gableRoof(x0, x1, z0, z1, y0, rise, .45); r.children.slice(0, 2).forEach(p => { const s = p.clone(); s.material = snowRoofMat; s.scale.set(1.0, 1.6, 1.0); s.position.y += .05; r.add(s); }); return r; }
for (const [x, z, col] of [[-11, -4, '#d9cdb8'], [11, -5, '#cfd8d2']]) { scene.add(box(6, 2.8, 5, plasterMat(col, 6, 3), x, 1.4, z)); scene.add(snowRoof(x - 3, x + 3, z - 2.5, z + 2.5, 2.8, 1.5)); }

// —— the house: front wall at z = 0 (outside +z), interior z ∈ [-5, -.2] ——
const WH = 2.8, TH = .2;
const SP = { x0: -1.95, x1: .5, y0: .12, y1: .95 };       // wall split (belah tembus) region
const WIN = { x0: .65, x1: 1.55, y0: 1.15, y1: 2.0 };    // kitchen window above the sink
const wallCol = '#e8dcc6';
{ const front = wallPanel(6, WH, TH, wallCol, [{ x0: SP.x0 + 3, x1: SP.x1 + 3, y0: SP.y0, y1: SP.y1 }, { x0: WIN.x0 + 3, x1: WIN.x1 + 3, y0: WIN.y0, y1: WIN.y1 }], { backCol: COL.wallIn });
  front.position.set(-3, 0, -TH / 2); scene.add(front);
  const back = wallPanel(6, WH, TH, COL.wallIn, [], { backCol: wallCol }); back.position.set(-3, 0, -5 - TH / 2); scene.add(back);
  for (const [x, ry] of [[-3 - TH / 2, Math.PI / 2], [3 + TH / 2, -Math.PI / 2]]) { const s = wallPanel(5.2, WH, TH, COL.wallIn, [], { backCol: wallCol }); s.rotation.y = ry; s.position.set(x, 0, ry > 0 ? .0 : -5.2); scene.add(s); }
  scene.add(box(6.4, .2, 5.4, mat(COL.concrete), 0, -.1, -2.6, { cast: false }), floorTiles(6, 5, 0, -2.6, .02));
  scene.add(box(6.2, .12, 5.4, plasterMat('#f4efe6', 6, 5), 0, WH + .06, -2.6));
  scene.add(snowRoof(-3.1, 3.1, -5.3, .1, WH + .12, 1.6));
  // window: frame + glass
  const wood = mat('#f2f2ee', { roughness: .5 });
  const wx = (WIN.x0 + WIN.x1) / 2, wy = (WIN.y0 + WIN.y1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
  scene.add(box(ww + .08, .05, TH + .04, wood, wx, WIN.y0, -TH / 2), box(ww + .08, .05, TH + .04, wood, wx, WIN.y1, -TH / 2), box(.05, wh, TH + .04, wood, WIN.x0, wy, -TH / 2), box(.05, wh, TH + .04, wood, WIN.x1, wy, -TH / 2), box(.03, wh, .05, wood, wx, wy, -TH / 2));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ color: '#b8cfdd', transparent: true, opacity: .28, roughness: .05, metalness: .3, depthWrite: false })); glass.position.set(wx, wy, -TH / 2); scene.add(glass);
}
// split the outer skin of the wall; the pipe runs in the cavity behind it
const SPw = SP.x1 - SP.x0, SPh = SP.y1 - SP.y0;
const wsplit = makeSplit({ w: SPw, h: SPh, th: .09, depth: .06, faceCol: wallCol, seed: 5, dir: 'h', backMat: plasterMat('#d6cfc2', 2.4, .9) });
wsplit.g.position.set((SP.x0 + SP.x1) / 2, (SP.y0 + SP.y1) / 2, 0); scene.add(wsplit.g);
scene.add(box(SPw, SPh, .04, plasterMat(COL.wallIn, SPw, SPh), (SP.x0 + SP.x1) / 2, (SP.y0 + SP.y1) / 2, -.18, { cast: false }));
// sill gap where the cold leaks in (bottom left of the cavity)
scene.add(box(.35, .012, .2, mat('#1b1d22'), -1.82, SP.y0 + .005, -.08, { cast: false }));

// —— the pipe ——
const PZ = -.118, PR = .014;
const PIPE = [[-1.6, -.5, PZ], [-1.6, .3, PZ], [-1.6, .42, PZ], [-1.54, .48, PZ], [-1.3, .48, PZ], [.1, .48, PZ], [.3, .48, PZ], [.36, .48, PZ - .06], [.36, .48, -.3], [.5, .48, -.36], [1.0, .48, -.36], [1.1, .5, -.36], [1.1, .6, -.36], [1.1, .84, -.36]];
const copper = mat('#c27a45', { metalness: 1, roughness: .32 });
const pipeCurve = new THREE.CatmullRomCurve3(PIPE.map(p => V(...p)), false, 'catmullrom', .02);
scene.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 400, PR, 12, false), copper));
for (const x of [-1.1, -.5, .2]) scene.add(box(.04, .05, .03, mat('#888', { metalness: .7, roughness: .4 }), x, .48, PZ - .02));
// ice plug on the riser (ice blue), trapped water (orange, from the ice to the faucet)
const ice = glowTube([[-1.6, .05, PZ], [-1.6, .25, PZ], [-1.6, .41, PZ]], PR * 1.55, COL.ice, 1.4); scene.add(ice.mesh); ice.mat.transparent = true;
const frost = []; { const R = mulberry(9); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.006 + R() * .008), new THREE.MeshStandardMaterial({ color: '#e8f6ff', emissive: COL.ice, emissiveIntensity: .8, roughness: .2 })); const a = R() * 6.28; m.position.set(-1.6 + Math.cos(a) * .024, .06 + R() * .34, PZ + Math.sin(a) * .024 + .004); m.userData.y = m.position.y; scene.add(m); frost.push(m); } }
const TRAP = [[-1.6, .41, PZ], [-1.6, .43, PZ], [-1.54, .48, PZ], [-1.3, .48, PZ], [.1, .48, PZ], [.3, .48, PZ], [.36, .48, PZ - .06], [.36, .48, -.3], [.5, .48, -.36], [1.0, .48, -.36], [1.1, .5, -.36], [1.1, .6, -.36], [1.1, .84, -.36]];
const trapped = glowTube(TRAP, PR * 1.12, COL.orange, 3); scene.add(trapped.mesh); trapped.set(0, 0);
// weak point: bulge + crack at x = 0
const CR = V(0, .48, PZ);
const bulge = new THREE.Mesh(new THREE.SphereGeometry(PR, 20, 14), copper); bulge.position.copy(CR); bulge.scale.set(2.2, 1, 1); scene.add(bulge);
const crackM = box(.05, .0035, .004, new THREE.MeshBasicMaterial({ color: '#120a05' }), CR.x, CR.y + .002, CR.z + PR * 1.5); crackM.castShadow = false; scene.add(crackM);
// spray from the crack (points), water pool at the bottom of the cavity, wet stain
const NSP = 420, spPos = new Float32Array(NSP * 3), spSeed = []; { const R = mulberry(14); for (let i = 0; i < NSP; i++) spSeed.push([R(), R(), R(), R()]); }
const spG = new THREE.BufferGeometry(); spG.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
const spray = new THREE.Points(spG, new THREE.PointsMaterial({ color: '#d6eeff', size: .006, transparent: true, opacity: .9, depthWrite: false })); spray.frustumCulled = false; scene.add(spray);
const pool = box(SPw - .02, .012, .055, new THREE.MeshStandardMaterial({ color: '#7fb6d8', roughness: .05, metalness: .2, transparent: true, opacity: .75 }), (SP.x0 + SP.x1) / 2, SP.y0 + .006, -.12, { cast: false }); scene.add(pool);
const wet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#7d6a52', transparent: true, opacity: 0, depthWrite: false })); wet.position.set(.05, .35, -.159); scene.add(wet);
// cold air leaking in: ice-blue wisps from the sill gap toward the riser
const NC = 160, cPos = new Float32Array(NC * 3), cSeed = []; { const R = mulberry(21); for (let i = 0; i < NC; i++) cSeed.push([R(), R(), R()]); }
const cG = new THREE.BufferGeometry(); cG.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
const cold = new THREE.Points(cG, new THREE.PointsMaterial({ color: '#bfe9ff', size: .012, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); cold.frustumCulled = false; scene.add(cold);
// falling snow outside
const NS = 1400, snPos = new Float32Array(NS * 3), snS = []; { const R = mulberry(31); for (let i = 0; i < NS; i++) snS.push([-6 + R() * 12, R() * 6, -1 + R() * 9, R()]); }
const snG = new THREE.BufferGeometry(); snG.setAttribute('position', new THREE.BufferAttribute(snPos, 3));
const snowfall = new THREE.Points(snG, new THREE.PointsMaterial({ color: '#ffffff', size: .025, transparent: true, opacity: .9, depthWrite: false })); snowfall.frustumCulled = false; scene.add(snowfall);

// —— kitchen inside: sink cabinet against the front wall, faucet, a mannequin ——
const cabCol = mat('#5e7f8f', { roughness: .6 }), cabIn = mat('#d9d2c4', { roughness: .9 });
const CZ0 = -.8, CZ1 = -.2;
scene.add(box(1.86, .06, .6, cabIn, 1.1, .03, -.5), box(.03, .86, .6, cabCol, .18, .43, -.5), box(.03, .86, .6, cabCol, 2.02, .43, -.5), box(.03, .86, .6, cabIn, .65, .43, -.5), box(.03, .86, .6, cabIn, 1.55, .43, -.5));
scene.add(box(.45, .76, .03, cabCol, .42, .46, CZ0), box(.45, .76, .03, cabCol, 1.78, .46, CZ0), box(1.9, .08, .03, cabCol, 1.1, .04, CZ0));
const top = mat('#efece6', { roughness: .35 });
scene.add(box(.5, .05, .64, top, .4, .885, -.51), box(.5, .05, .64, top, 1.8, .885, -.51), box(.9, .05, .12, top, 1.1, .885, -.25), box(.9, .05, .12, top, 1.1, .885, -.77));
const steel = mat('#b9bec4', { metalness: .9, roughness: .3 });
scene.add(box(.8, .02, .4, steel, 1.1, .7, -.51), box(.02, .2, .4, steel, .71, .8, -.51), box(.02, .2, .4, steel, 1.49, .8, -.51), box(.8, .2, .02, steel, 1.1, .8, -.32), box(.8, .2, .02, steel, 1.1, .8, -.7));
const doors = []; for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(1.1 + s * .45, .46, CZ0); scene.add(piv); const d = box(.44, .74, .025, cabCol, -s * .22, 0, -.0125); piv.add(d); d.add(box(.02, .14, .02, steel, -s * .17, .1, -.02)); piv.userData.s = s; doors.push(piv); }
const cabLight = new THREE.PointLight('#ffd9b0', 0, 1.2, 1.5); cabLight.position.set(1.1, .45, -.6); scene.add(cabLight);
// faucet + drip
scene.add(box(.05, .03, .05, steel, 1.1, .925, -.28));
{ const c = new THREE.CatmullRomCurve3([V(1.1, .92, -.28), V(1.1, 1.1, -.28), V(1.1, 1.16, -.36), V(1.1, 1.08, -.46)]); scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .014, 10), steel)); }
const drop = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), new THREE.MeshStandardMaterial({ color: '#cfe9ff', roughness: .05, metalness: .1, transparent: true, opacity: .85 })); scene.add(drop);
// warm air into the cabinet (orange: the subject of that beat), foam insulation
const NW = 120, wPos = new Float32Array(NW * 3), wSeed = []; { const R = mulberry(41); for (let i = 0; i < NW; i++) wSeed.push([R(), R(), R()]); }
const wG = new THREE.BufferGeometry(); wG.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
const warm = new THREE.Points(wG, new THREE.PointsMaterial({ color: '#ffb36b', size: .011, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending })); warm.frustumCulled = false; scene.add(warm);
const foamCab = glowTube([[.36, .48, -.2], [.36, .48, -.3], [.5, .48, -.36], [1.0, .48, -.36], [1.1, .5, -.36], [1.1, .6, -.36], [1.1, .7, -.36]], .03, '#8a8f96', 0); scene.add(foamCab.mesh); foamCab.mat.emissiveIntensity = 0; foamCab.mat.roughness = 1; foamCab.set(0, 0);
const foamWall = glowTube(PIPE.slice(1, 7), .03, '#8a8f96', 0); scene.add(foamWall.mesh); foamWall.mat.emissiveIntensity = 0; foamWall.mat.roughness = 1; foamWall.set(0, 0);
// x-ray of every pipe in the house for the end
const XR = [PIPE, [[-1.6, -.5, PZ], [-1.6, -.4, -2.5], [2.5, -.4, -2.5], [2.6, .5, -4.7], [2.6, 1.2, -4.7]], [[-1.6, -.4, -2.5], [-2.7, -.4, -3.5], [-2.7, 1.0, -3.6]], [[2.5, -.4, -2.5], [2.8, .2, -1.0], [2.8, .9, -1.0]]];
const xray = XR.map(p => { const g = glowTube(p, .012, COL.orange, 3.5); g.mat.depthTest = false; g.mat.transparent = true; g.mesh.renderOrder = 10; scene.add(g.mesh); g.set(0, 0); return g; });
const roomL = new THREE.PointLight('#ffe2c0', 0, 7, 1.2); roomL.position.set(.8, 2.4, -2.2); scene.add(roomL);
const man = makeMannequin({ shirt: '#b9774f', pants: '#3f4a5a' }); man.position.set(.45, 0, -1.1); man.rotation.y = .6; scene.add(man);

// —— camera (film time) ——
const C = (x, y, z, lx, ly, lz, f) => [x, y, z, lx, ly, lz, f];
const CAM = track([
  [0.0, C(.35, .62, .95, -.05, .47, PZ, 40)],
  [5.9, C(-.35, .6, .85, -.2, .45, PZ, 40)],
  [8.6, C(-1.2, .55, .85, -1.55, .3, PZ, 40)],
  [T.cut1 - .01, C(-1.35, .45, .7, -1.6, .27, PZ, 38)],
  [T.cut1, C(-4.6, 1.7, 8.6, -.5, 1.5, -1, 45)],
  [T.split + .5, C(-.9, 1.0, 3.4, -.75, .55, 0, 45)],
  [T.cold + 1.4, C(-1.5, .5, 1.6, -1.75, .3, 0, 44)],
  [T.plug + .6, C(-1.4, .5, 1.05, -1.6, .3, PZ, 42)],
  [T.trap + 1.6, C(-.7, .9, 4.2, -.7, .5, PZ, 46)],
  [T.push + .5, C(-.65, .85, 3.8, -.65, .5, PZ, 46)],
  [T.psi + 1.2, C(-.3, .65, 1.4, -.35, .47, PZ, 42)],
  [T.weak + 1.3, C(.15, .6, .9, 0, .47, PZ, 40)],
  [T.thaw + .6, C(-.8, .8, 3.0, -.75, .42, PZ, 45)],
  [T.gal, C(.25, .55, 1.1, 0, .4, PZ, 42)],
  [T.stop - .2, C(-.2, .5, 1.5, -.4, .25, PZ, 42)],
  [T.cut2 - .01, C(0, 1.8, 8, 0, 1.2, 0, 45)],
  [T.cut2, C(2.1, 1.5, -2.3, 1.1, 1.0, -.4, 42)],
  [T.cab - .3, C(1.9, 1.3, -1.8, 1.1, .95, -.4, 38)],
  [T.warm + .4, C(1.75, .8, -1.9, 1.1, .45, -.5, 44)],
  [T.cut3 - .01, C(1.6, .7, -1.5, .95, .45, -.4, 44)],
  [T.cut3, C(6.0, 6.8, 11.0, 0, .2, -2.3, 42)],
  [DUR, C(5.0, 5.8, 9.4, 0, .2, -2.3, 42)],
]);

const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
const fmt = n => n.toLocaleString('en-US');
function render(t) {
  const c = CAM(t); camera.position.set(c[0], c[1], c[2]); const dd = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); camera.lookAt(c[3], c[4] - (dd < 5 ? .1 * dd : 0), c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
  const inside = t >= T.cut2 && t < T.cut3, hook = t < T.cut1;
  sky.aim(inside ? V(1, .5, -1) : V(-.5, .5, 0), inside ? 4 : 6, inside ? 15 : 25, 40);
  // split: open from the start in the hook (flash-forward), then for real after the cut
  wsplit.update(hook ? 9 : t - T.split);
  // ice: present in the hook; grows on the riser after the cold leaks in; melts at "thaws"
  const ig = hook ? 1 : eio(seg(t, T.freeze0 + .3, T.plug + .5)), im = hook ? 0 : seg(t, T.thaw, T.thaw + 1.4);
  ice.set(.5 - .5 * ig, .5 + .5 * ig); ice.mat.opacity = 1 - im; ice.mat.emissiveIntensity = 1.4 + .6 * seg(t, T.push, T.climb) * (1 - im);
  ice.mesh.visible = ig > .01 && im < .99;
  frost.forEach((f, i) => { const k = clamp(ig * 1.3 - Math.abs(f.userData.y - .23) * 2); f.visible = k > .02 && im < .9; f.scale.setScalar(k * (1 - im)); });
  // trapped water + pressure
  const tr = hook ? 0 : eio(seg(t, T.trap, T.trap + 1.8)), pr = hook ? 1 : seg(t, T.push, T.psi + 1.5);
  const relief = seg(t, T.crack, T.crack + .6);
  trapped.set(0, tr * (1 - seg(t, T.thaw, T.thaw + 1))); trapped.mat.emissiveIntensity = (1.6 + 3.5 * pr * (1 + .25 * Math.sin(t * (6 + 12 * pr)))) * (1 - .6 * relief);
  // bulge then crack at the weak point
  const bg = hook ? 1 : eo(seg(t, T.give, T.weak + .5)); bulge.scale.set(2.2, 1 + .45 * bg, 1 + .45 * bg); bulge.visible = bg > .01;
  crackM.visible = hook || t > T.crack;
  // spray: in the hook, and after the thaw
  const sOn = hook ? 1 : seg(t, T.leak - .3, T.leak + .3) * (1 - seg(t, T.cut2 - .2, T.cut2));
  spray.visible = sOn > .01; spray.material.opacity = .9 * sOn;
  if (spray.visible) for (let i = 0; i < NSP; i++) { const [a, b, d, e] = spSeed[i]; const L = .45, u = ((t * (.9 + a * .4) + e) % 1) * L;
    const vz = .7 + b * .9, vx = (a - .5) * .6, vy = .25 + d * .6;
    let z = CR.z + PR + vz * u, x = CR.x + vx * u, y = CR.y + vy * u - 4.9 * u * u; if (z > -.095) { z = -.095 - (z + .095) * .05; } if (y < SP.y0 + .01) y = SP.y0 + .01;
    spPos.set([x, y, z], i * 3); }
  spG.attributes.position.needsUpdate = true;
  const pl = hook ? .8 : seg(t, T.leak + .5, T.stop); pool.scale.set(1, .2 + pl * 2.5, 1); pool.position.y = SP.y0 + .006 * (.2 + pl * 2.5); pool.visible = pl > .01;
  const wt = hook ? .7 : seg(t, T.walls - .5, T.stop + 1); wet.material.opacity = .45 * wt; wet.scale.set(.3 + wt * .7, .2 + wt * .45, 1); wet.position.y = .25 + wt * .08;
  // cold air: from the sill gap toward the riser
  const co = env(t, T.cold - .1, T.plug + 1, .4, .6) * (hook ? 0 : 1); cold.visible = co > .01; cold.material.opacity = .85 * co;
  if (cold.visible) for (let i = 0; i < NC; i++) { const [a, b, d] = cSeed[i]; const u = (t * .45 + a) % 1;
    cPos.set([-1.85 + (b - .5) * .3 + u * .25 * (b - .2), SP.y0 + .01 + u * .3 + Math.sin(u * 9 + d * 6) * .02, -.02 - u * .1 + Math.sin(u * 7 + a * 5) * .01], i * 3); }
  cG.attributes.position.needsUpdate = true;
  // snowfall (outside only)
  snowfall.visible = !inside; if (!inside) { for (let i = 0; i < NS; i++) { const [x, y0, z, s] = snS[i]; const y = ((y0 - t * (.5 + s * .3)) % 6 + 6) % 6; snPos.set([x + Math.sin(t * .7 + s * 9) * .15, y, z], i * 3); } snG.attributes.position.needsUpdate = true; }
  // kitchen beats
  const dr = t - T.drip - .6; drop.visible = inside && dr > 0 && t < T.cab; if (drop.visible) { const u = (dr % .7) / .7; drop.position.set(1.1, 1.07 - 4.9 * (u * .33) ** 2, -.46); drop.scale.set(1, 1 + u * .6, 1); }
  const dOpen = eio(seg(t, T.cab + .1, T.cab + 1.0)); doors.forEach(p => { p.rotation.y = p.userData.s * dOpen * 1.75; });
  cabLight.intensity = 1.2 * dOpen;
  const wa = env(t, T.warm - .4, T.ins + 1.2, .4, .6); warm.visible = inside && wa > .01; warm.material.opacity = .8 * wa;
  if (warm.visible) for (let i = 0; i < NW; i++) { const [a, b, d] = wSeed[i]; const u = (t * .35 + a) % 1; wPos.set([.75 + b * .7 + Math.sin(u * 6 + d * 9) * .05, .2 + d * .5 + u * .08, -1.35 + u * .85], i * 3); }
  wG.attributes.position.needsUpdate = true;
  const fi = eio(seg(t, T.ins + .2, T.ins + 1.8)); foamCab.set(0, fi); foamWall.set(0, fi);
  const xr = eio(seg(t, T.end, T.end + 1.6)); xray.forEach(g => g.set(0, xr)); xray.forEach(g => g.mesh.visible = xr > .01);
  roomL.intensity = inside ? 4 : 2.5; renderer.toneMappingExposure = inside ? .8 : .88;
  // mannequin: walks up, opens the tap a crack, then crouches to the cabinet
  applyPose(man, poseAt([[0, POSE.stand], [T.drip + .3, POSE.reachL], [T.drip + 2.4, POSE.stand], [T.cab + .1, POSE.reachL], [T.cab + 1.3, POSE.stand]], t));
  man.visible = false;
  // depth of field
  post.dof.focus = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); post.dof.aper = 1.4; post.dof.maxCoc = 8;
  post.composer.render();
  // overlay
  OV.clear();
  const tagAt = (text, p, off, a, o) => { if (a <= 0) return; const s = toScreen(p); if (s[2] > 1) return; OV.tag(text, s[0] + off[0], s[1] + off[1], s[0], s[1], a, { size: 40, ...o }); };
  tagAt('burst', CR, [140, -330], env(t, .4, 5.9, .3, .3));
  tagAt('ice', V(-1.6, .25, PZ + .02), [-150, -300], env(t, 5.4, at('it expands'), .3, .3), { bg: 'rgba(30,70,95,.85)' });
  tagAt('+9% volume', V(-1.6, .25, PZ + .02), [150, -360], env(t, at('it expands'), T.cut1 - .3, .3, .3), { bg: 'rgba(30,70,95,.85)' });
  tagAt('ice plug', V(-1.6, .26, PZ + .02), [-140, -320], env(t, T.plug, T.trap + 1.4, .3, .3), { bg: 'rgba(30,70,95,.85)' });
  tagAt('trapped water', V(-.7, .48, PZ + .015), [0, -330], env(t, T.trap + .6, T.push + .3, .3, .3));
  const psi = Math.round(2000 * ei(seg(t, T.climb, T.psi + 1.3)) / 50) * 50;
  tagAt(fmt(psi) + (t > T.psi + 1.3 ? '+' : '') + ' PSI', V(-.4, .48, PZ + .015), [60, -330], env(t, T.climb, T.give, .3, .3));
  tagAt('weakest point', CR, [-40, -320], env(t, T.weak, T.notice, .3, .3));
  tagAt('up to 250 gal / day', CR, [20, -360], env(t, T.gal, T.stop, .3, .3));
  tagAt('foam sleeve', V(.8, .48, -.36), [-60, -380], env(t, T.ins + .8, T.end, .3, .3));
  OV.caption(CAP, t);
  OV.flash((t >= T.cut1 && t < T.cut1 + .12) || (t >= T.cut3 && t < T.cut3 + .1) ? .2 : 0);
}

// events for the mixer
const EV = [
  { t: 0, type: 'spray', dur: T.cut1 }, { t: 0, type: 'hit' }, { t: at('it expands'), type: 'creak', dur: 1.6 }, { t: at('not quite'), type: 'tick' },
  { t: T.cut1, type: 'cut' }, { t: T.cut1, type: 'wind', dur: T.cut2 - T.cut1 }, { t: T.split - .1, type: 'seam' }, { t: T.split + .35, type: 'crack' }, { t: T.split + .4, type: 'slide' },
  { t: T.split + 1.2, type: 'whoosh', dur: 1.4 }, { t: T.cold, type: 'draft', dur: T.plug - T.cold + 1 }, { t: T.freeze0 + .3, type: 'freeze', dur: 2.6 }, { t: T.plug, type: 'tick' },
  { t: T.trap, type: 'flow', dur: 1.8 }, { t: T.push, type: 'pressure', dur: T.give - T.push + .6 }, { t: T.climb, type: 'tick' }, { t: T.psi, type: 'tick' },
  { t: T.crack, type: 'burst' }, { t: T.weak, type: 'tick' }, { t: T.thaw, type: 'melt', dur: 1.4 }, { t: T.leak, type: 'spray', dur: T.cut2 - T.leak - .2 },
  { t: T.gal, type: 'tick' }, { t: T.stop - .2, type: 'whoosh', dur: 1.4, gain: .6 },
  { t: T.cut2, type: 'cut' }, { t: T.cut2, type: 'room', dur: DUR - T.cut2 }, { t: T.drip + .2, type: 'tap' }, { t: T.drip + .6, type: 'drips', dur: T.cab - T.drip - .6 },
  { t: T.cab + .1, type: 'door' }, { t: T.warm, type: 'warm', dur: 2.6 }, { t: T.ins + .2, type: 'foam', dur: 1.6 }, { t: T.cut3, type: 'cut' }, { t: T.cut3, type: 'wind', dur: DUR - T.cut3 }, { t: T.end, type: 'whoosh', dur: 2.2, gain: .7 }, { t: T.end + .3, type: 'tick' },
];
EV.push({ t: 0, type: 'beats', T });
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && (o.material.blending === THREE.AdditiveBlending || o.material.depthTest === false)))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
window.DUR = DUR; window.EV = EV; window.render = render; window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post, T };
window.READY = true;
