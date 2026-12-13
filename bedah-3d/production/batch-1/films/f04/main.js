// Why Your Water Heater Can Explode — Bedah 3D film (1080×1920, 30 fps). Times from the voice alignment (story.js at()).
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, lerp, eio, eo, ei, track, env, mulberry, spring } from '/core/lib.js';
import { COL, TEX, makeTextures, makeSky, mat, box, floorTiles, glowTube, plasterMat, brickMat } from './world.js';
import { makeOverlay } from './caption.js';
import { DUR, CAP, LINES, at } from './story.js';

const W = innerWidth, H = innerHeight;
await document.fonts.load('800 70px Figtree'); await document.fonts.load('700 40px Figtree');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = .95;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ovc = document.getElementById('ov'); ovc.width = W; ovc.height = H; const OV = makeOverlay(ovc);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, .01, 900);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: true, aoRadius: .3, aoThickness: .5, aoScale: 1.2, aoAmt: .55 });
post.bloom.strength = .5; post.bloom.threshold = 1.0; post.bloom.radius = .5; post.vig.uniforms.amt.value = .3;
makeTextures();
const sky = makeSky(scene, renderer); sky.hemi.intensity = .55; sky.sun.intensity = 1.2; scene.environmentIntensity = .35;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const T = {
  valve0: at('and one little'), cut: at('let\'s cut it'), burner: at('at the bottom'), gal: at('about fifty'), thermo: at('a thermostat'), fails: at('but what if'),
  heat: at('the water keeps'), past: at('past two'), boil: at('but it can\'t'), press: at('and the pressure'), crack: at('if the tank'), flash: at('water instantly'),
  x1600: at('expanding about'), launch: at('that\'s enough'), why: at('that\'s why'), tp: at('the t and'), hits: at('if the water'), psi: at('or the pressure'),
  pops: at('it pops open'), out: at('and lets'), drops: at('pressure drops'), over: at('crisis over'), problem: at('the problem'), rust: at('rust and minerals'),
  year: at('so once a'), lift: at('carefully lift'), nothing: at('if nothing'), plumber: at('call a plumber'), end: at('so when did'),
};
T.cutB = T.why - .05;

// —— basement: concrete floor, block walls, joist ceiling, a small high window, a bare bulb ——
const conc = mat('#9a978f', { map: (() => { const t = TEX.plaster.clone(); t.needsUpdate = true; t.repeat.set(4, 4); return t; })(), roughness: .95 });
scene.add(box(8, .1, 6, conc, 0, -.05, 1));
const block = mat('#b8b2a6', { map: (() => { const t = TEX.brick.clone(); t.needsUpdate = true; t.repeat.set(10, 6); return t; })(), roughness: .95 });
scene.add(box(8, 2.5, .2, block, 0, 1.25, -1.1), box(.2, 2.5, 6, block, -2.6, 1.25, 1), box(.2, 2.5, 6, block, 2.6, 1.25, 1));
const ceil = new THREE.Group(); scene.add(ceil);
ceil.add(box(8, .03, 6, mat('#a07a52', { map: TEX.wood, roughness: .8 }), 0, 2.52, 1));
for (let x = -2.4; x <= 2.4; x += .4) ceil.add(box(.05, .2, 6, mat('#8a6440', { roughness: .8 }), x, 2.4, 1));
scene.add(box(.7, .35, .05, new THREE.MeshBasicMaterial({ color: '#d7e6f5' }), -1.2, 2.1, -.99, { cast: false }));
const bulb = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff4d6' })); bulb.position.set(-.9, 2.15, .6); scene.add(bulb);
const bulbL = new THREE.PointLight('#ffe2b8', 4, 7, 1.3); bulbL.position.copy(bulb.position); bulbL.castShadow = true; bulbL.shadow.mapSize.set(1024, 1024); scene.add(bulbL);
scene.add(box(.01, .3, .01, mat('#222'), -.9, 2.33, .6));

// —— water heater (section through z = 0): back half stays, front half slides away ——
const R = .3, Ri = .25, Y0 = .25, Y1 = 1.62, HT = Y1 - Y0, CY = (Y0 + Y1) / 2;
const heater = new THREE.Group(); scene.add(heater);
const jacket = mat('#e9e6df', { roughness: .45, metalness: .2, side: THREE.DoubleSide }), foam = mat('#e2c35a', { roughness: .9, side: THREE.DoubleSide }), steel = mat('#7c8288', { metalness: .7, roughness: .4, side: THREE.DoubleSide });
function shell(r, m, ts, tl, y0 = Y0 - .15, h = HT + .15) { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, ts, tl), m); me.position.y = y0 + h / 2; me.castShadow = true; me.receiveShadow = true; return me; }
const backHalf = new THREE.Group(); heater.add(backHalf);
backHalf.add(shell(R, jacket, Math.PI / 2, Math.PI), shell(Ri + .01, steel, Math.PI / 2, Math.PI, Y0, HT));
for (const s of [-1, 1]) { backHalf.add(box(R - Ri - .01, HT + .15, .004, foam, s * (Ri + R) / 2, Y0 - .15 + (HT + .15) / 2, 0)); }
backHalf.add(box(2 * R, .04, R, jacket, 0, Y1 + .02, -R / 2), box(2 * R, .03, R, steel, 0, Y0 - .015, -R / 2));
const frontHalf = new THREE.Group(); heater.add(frontHalf);
frontHalf.add(shell(R, jacket.clone(), -Math.PI / 2, Math.PI), box(2 * R, .04, R, jacket.clone(), 0, Y1 + .02, R / 2));
frontHalf.add(box(.16, .1, .01, mat('#444'), 0, .12, R + .002));   // burner access door
// legs, flue, cold in / hot out on top
for (const [x, z] of [[.2, .15], [-.2, .15], [0, -.22]]) heater.add(box(.04, .1, .04, steel, x, .05, z));
const flue = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 2.5 - Y0 + .1, 16), mat('#8d9399', { metalness: .7, roughness: .35 })); flue.position.set(0, (Y0 + 2.5) / 2, 0); heater.add(flue);
const copper = mat('#c27a45', { metalness: 1, roughness: .32 });
for (const [x, col] of [[-.16, '#5f8fb0'], [.16, '#c0563a']]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 2.5 - Y1, 12), copper); p.position.set(x, (Y1 + 2.5) / 2, -.05); heater.add(p); heater.add(box(.05, .012, .05, mat(col), x, Y1 + .25, -.05)); }
// water: half cylinder + the section face (its colour is the temperature)
const waterBack = new THREE.Mesh(new THREE.CylinderGeometry(Ri, Ri, HT - .02, 48, 1, false, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: '#6fa4c4', roughness: .2, side: THREE.DoubleSide, transparent: true, opacity: .85 })); waterBack.position.y = CY; heater.add(waterBack);
const faceM = new THREE.MeshStandardMaterial({ color: '#7fb6d8', emissive: COL.orange, emissiveIntensity: 0, roughness: .15, transparent: true, opacity: .55, depthWrite: false });
const waterFace = new THREE.Mesh(new THREE.PlaneGeometry(2 * Ri, HT - .02), faceM); waterFace.position.set(0, CY, .001); heater.add(waterFace);
// burner + flames in the chamber under the tank
const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.1, 2.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const flames = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const f = new THREE.Mesh(new THREE.ConeGeometry(.012, .06, 8), flameM); f.position.set(Math.cos(a) * .09, .14, Math.sin(a) * .09 * .6 - .02); heater.add(f); flames.push(f); }
heater.add(box(.24, .015, .14, mat('#555', { metalness: .6 }), 0, .1, -.02));
// thermostat / gas valve on the side
const thermo = box(.1, .14, .07, new THREE.MeshStandardMaterial({ color: '#3d4450', emissive: COL.orange, emissiveIntensity: 0, roughness: .5 }), R + .04, .42, -.06); heater.add(thermo);
const thermoDial = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .015, 16), mat('#c9302c')); thermoDial.rotation.z = Math.PI / 2; thermoDial.position.set(R + .095, .44, -.06); heater.add(thermoDial);
// convection specks
const NC = 220, cPos = new Float32Array(NC * 3), cS = []; { const Rr = mulberry(4); for (let i = 0; i < NC; i++) cS.push([Rr(), Rr(), Rr()]); }
const cG = new THREE.BufferGeometry(); cG.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
const specks = new THREE.Points(cG, new THREE.PointsMaterial({ color: '#ffd2a8', size: .008, transparent: true, opacity: .8, depthWrite: false })); specks.frustumCulled = false; heater.add(specks);
// T&P valve on the side near the top, discharge pipe down to the floor; the valve body is cut too
const VP = V(R + .05, 1.42, 0), brass = mat('#c9a24a', { metalness: .9, roughness: .3, side: THREE.DoubleSide });
heater.add(box(.06, .025, .03, brass, R + .02, 1.42, -.015));
heater.add(box(.07, .08, .008, brass, VP.x + .01, VP.y, -.034), box(.008, .08, .034, brass, VP.x - .025, VP.y, -.017), box(.008, .08, .034, brass, VP.x + .045, VP.y, -.017), box(.07, .008, .034, brass, VP.x + .01, VP.y + .04, -.017));
const seat = box(.03, .006, .02, mat('#6c6f73', { metalness: .8, roughness: .3 }), VP.x + .01, VP.y - .012, -.012); heater.add(seat);
const stem = new THREE.Group(); stem.position.set(VP.x + .01, VP.y - .008, -.012); heater.add(stem);
stem.add(box(.026, .006, .018, mat('#d9dde1', { metalness: .9, roughness: .25 }), 0, 0, 0), box(.006, .07, .006, mat('#d9dde1', { metalness: .9, roughness: .25 }), 0, .035, 0));
const spring_ = new THREE.Mesh(new THREE.TorusKnotGeometry(.008, .0015, 60, 6, 1, 6), mat('#9aa0a6', { metalness: .8 })); spring_.scale.set(1, 2.2, 1); spring_.position.set(VP.x + .01, VP.y + .022, -.012); heater.add(spring_);
const lever = new THREE.Group(); lever.position.set(VP.x + .01, VP.y + .045, .0); heater.add(lever); lever.add(box(.07, .008, .012, brass, .035, 0, 0));
const rustM = mat('#8a4b22', { roughness: 1 }); const rust = []; { const Rr = mulberry(9); for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(.003 + Rr() * .004, 0), rustM); r.position.set(VP.x + .01 + (Rr() - .5) * .03, VP.y - .012 + (Rr() - .5) * .012, -.012 + Rr() * .012); r.userData.k = Rr(); heater.add(r); rust.push(r); } }
const DIS = [[VP.x + .045, VP.y - .02, -.017], [VP.x + .07, VP.y - .05, -.017], [VP.x + .07, VP.y - .2, -.017], [VP.x + .07, .12, -.017]];
{ const c = new THREE.CatmullRomCurve3(DIS.map(p => V(...p))); heater.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, .016, 10), copper)); }
const jet = glowTube(DIS, .012, COL.orange, 3); heater.add(jet.mesh); jet.set(0, 0);
const bucket = new THREE.Mesh(new THREE.CylinderGeometry(.13, .11, .25, 24, 1, true), mat('#3c6fb0', { side: THREE.DoubleSide, roughness: .5 })); bucket.position.set(VP.x + .07, .125, -.017); scene.add(bucket);
// steam explosion + debris for the "what if" launch
const steamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const steam = []; { const Rr = mulberry(14); for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: '#f2f4f6', transparent: true, depthWrite: false })); s.userData.r = [Rr(), Rr(), Rr()]; scene.add(s); steam.push(s); } }
const debris = []; { const Rr = mulberry(31); for (let i = 0; i < 40; i++) { const d = box(.06 + Rr() * .15, .03, .05 + Rr() * .1, mat('#8a6440'), 0, 0, 0); d.userData.v = [(Rr() - .5) * 4, 6 + Rr() * 6, (Rr() - .5) * 4]; d.userData.w = [Rr() * 9, Rr() * 9, Rr() * 9]; d.visible = false; scene.add(d); debris.push(d); } }
const crackLine = box(.004, .25, .004, new THREE.MeshBasicMaterial({ color: '#1a120c' }), -.12, .5, .25, { cast: false }); crackLine.rotation.y = -.45; scene.add(crackLine);
const seamM = new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 6 }); const seam = box(.006, HT + .15, .006, seamM, 0, Y0 - .15 + (HT + .15) / 2, R + .004, { cast: false }); heater.add(seam);
const finger = new THREE.Mesh(new THREE.CapsuleGeometry(.009, .06, 6, 12), mat(COL.skin, { roughness: .55 })); scene.add(finger);

// —— camera ——
const C = (x, y, z, lx, ly, lz, f) => [x, y, z, lx, ly, lz, f];
const CAM = track([
  [0, C(1.4, .45, 2.8, 0, 1.0, 0, 46)],
  [T.valve0 - .2, C(1.05, .8, 2.0, .05, 1.05, 0, 44)],
  [T.cut - .3, C(.85, 1.48, .75, VP.x, VP.y - .02, 0, 40)],
  [T.cut + 1.6, C(.35, 1.0, 2.7, 0, .9, 0, 46)],
  [T.gal - .3, C(.3, .35, 1.3, 0, .32, 0, 46)],
  [T.thermo + 1.6, C(.95, .55, 1.0, R, .4, 0, 42)],
  [T.heat + .6, C(.3, 1.0, 2.6, 0, .9, 0, 46)],
  [T.crack, C(.25, .95, 2.5, 0, .9, 0, 46)],
  [T.launch, C(.9, .8, 3.6, 0, 1.1, 0, 50)],
  [T.cutB - .01, C(1.8, .5, 4.4, 0, 1.8, 0, 52)],
  [T.cutB, C(.95, 1.52, .8, VP.x, VP.y, 0, 36)],
  [T.hits - .2, C(.62, 1.44, .36, VP.x + .01, VP.y, -.01, 30)],
  [T.out + .3, C(.6, 1.43, .34, VP.x + .01, VP.y - .01, -.01, 30)],
  [T.drops + .2, C(1.0, .7, 1.2, VP.x + .07, .4, 0, 42)],
  [T.problem + .4, C(.6, 1.42, .32, VP.x + .01, VP.y - .005, -.01, 28)],
  [T.year + .2, C(.62, 1.44, .36, VP.x + .01, VP.y, -.01, 30)],
  [T.lift + .5, C(.9, 1.55, .65, VP.x + .03, VP.y + .02, 0, 36)],
  [T.nothing + .3, C(1.05, .95, 1.3, VP.x + .06, .55, 0, 42)],
  [T.end, C(1.0, .9, 1.25, VP.x + .06, .55, 0, 42)],
  [DUR, C(1.8, 1.2, 3.1, 0, 1.0, 0, 46)],
]);
const _v = new THREE.Vector3();
const toScreen = p => { _v.copy(p).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H, _v.z]; };
const blue = new THREE.Color('#7fb6d8'), hot = new THREE.Color('#ff8a3a');
function render(t) {
  const c = CAM(t); const dd = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]);
  camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4] - (dd < 4 ? .08 * dd : 0), c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
  sky.aim(V(0, 1, 0), 4, 200, 40);
  const what = t > T.crack && t < T.cutB;    // the "what if" explosion
  // cut: seam (orange line down the front), front half slides toward the camera and fades
  const fo = eo(seg(t, T.cut + .45, T.cut + 1.5)); frontHalf.position.z = fo * .9; frontHalf.visible = fo < .999;
  frontHalf.traverse(o => { if (o.material) { o.material.transparent = fo > 0; o.material.opacity = 1 - fo; } });
  const sd = eio(seg(t, T.cut, T.cut + .4)); seam.visible = t > T.cut && t < T.cut + .8; seam.scale.y = Math.max(.001, sd); seam.position.y = Y1 - (HT + .15) * sd / 2;
  // temperature (°F) and pressure (PSI) story
  let temp = 120 + 20 * seg(t, T.burner, T.fails) + 75 * eio(seg(t, T.heat, T.past + 1)) + 10 * seg(t, T.past + 1, T.crack);
  let psi = 60 + 10 * seg(t, T.burner, T.fails) + 50 * seg(t, T.boil, T.crack);
  if (t >= T.cutB) { temp = lerp(195, 210, seg(t, T.cutB, T.hits + 1)); psi = lerp(120, 150, seg(t, T.cutB, T.psi + 1.2));
    const rel = eio(seg(t, T.pops, T.over)); temp = lerp(temp, 140, rel); psi = lerp(psi, 60, rel); }
  const hk = clamp((temp - 140) / 80); faceM.color.copy(blue).lerp(hot, hk); faceM.emissiveIntensity = 1.6 * hk; faceM.opacity = .55 + .2 * hk;
  waterBack.material.color.set('#6fa4c4').lerp(hot, hk * .7);
  // burner flames: normal, then roaring when the thermostat fails, off when relieved
  const roar = env(t, T.fails + .4, T.crack, .6, .4); const flameOn = t < T.crack || t > T.cutB;
  flames.forEach((f, i) => { const fl = .8 + .3 * Math.sin(t * 23 + i * 1.7); f.scale.set(1, fl * (1 + roar * 1.4), 1); f.position.y = .13 + .03 * f.scale.y * .5; f.visible = flameOn; });
  thermo.material.emissiveIntensity = 2.2 * env(t, T.thermo, T.fails + .3, .3, .2) * (t > T.fails ? (Math.sin(t * 40) > 0 ? 1 : .2) : 1);
  // convection: specks rise faster with heat; tiny shake under pressure
  specks.visible = t > T.burner && !what; if (specks.visible) { const sp = .05 + .25 * hk; for (let i = 0; i < NC; i++) { const [a, b, d] = cS[i]; const u = (t * sp + a) % 1; const an = b * Math.PI; cPos.set([Math.cos(an) * Ri * .9 * d, Y0 + .02 + u * (HT - .05), -Math.sin(an) * Ri * .9 * d * .8 + .005], i * 3); } cG.attributes.position.needsUpdate = true; }
  const shake = t > T.boil && t < T.crack + .5 ? .0015 * seg(t, T.boil, T.crack) * Math.sin(t * 61) : 0;
  // what-if: crack, steam blast, tank launches through the ceiling
  crackLine.visible = what && t < T.flash + .3; crackLine.scale.y = eo(seg(t, T.crack + .3, T.crack + 1));
  const bl = t - T.flash; const lt = t - (T.launch + .2);
  steam.forEach(s => { const [a, b, d] = s.userData.r; const k = bl - a * .3; s.visible = what && k > 0; if (!s.visible) return; const g = eo(clamp(k / 1.6)); s.position.set((b - .5) * 3 * g, .3 + d * 1.6 * g + (lt > 0 ? lt * 3 * d : 0), (a - .5) * 2.4 * g); s.scale.setScalar(.2 + g * (.6 + b * .8)); s.material.opacity = .16 * (1 - seg(k, 1.8, 3.6)); });
  heater.position.set(shake, what && lt > 0 ? 2.5 * lt * lt + 1.0 * lt : 0, 0); heater.rotation.z = what && lt > 0 ? lt * .3 : 0;
  debris.forEach(d => { const u = lt - .25; d.visible = what && u > 0; if (!d.visible) return; const [vx, vy, vz] = d.userData.v; d.position.set(vx * u * .4, 2.5 + vy * u - 4.9 * u * u, vz * u * .4); d.rotation.set(d.userData.w[0] * u, d.userData.w[1] * u, d.userData.w[2] * u); });
  // the T&P valve pops, the jet runs down the discharge pipe; rust grows; the yearly lever test
  const pop = t > T.pops ? spring(t - T.pops, 10, .35) * (1 - seg(t, T.over, T.over + 1)) : 0;
  const testLift = env(t, T.lift + .4, T.nothing - .2, .4, .3), noLift = env(t, T.nothing + .3, T.plumber + .8, .3, .3);
  stem.position.y = VP.y - .008 + .012 * Math.max(pop, testLift) + (t > T.rust && t < T.year ? .0015 * Math.sin(t * 50) * seg(t, T.rust + 1, T.rust + 1.4) : 0);
  lever.rotation.z = .6 * Math.max(testLift, noLift);
  const flowJ = Math.max(env(t, T.pops + .1, T.over + .6, .5, .6), env(t, T.lift + .6, T.nothing - .1, .5, .4));
  jet.set(0, flowJ); jet.mesh.visible = flowJ > .01; jet.mat.emissiveIntensity = t > T.year ? 1.2 : 3; jet.mat.color.set(t > T.year ? '#7fd3ff' : COL.orange); jet.mat.emissive.set(t > T.year ? '#7fd3ff' : COL.orange);
  rust.forEach(r => { const k = seg(t, T.rust + r.userData.k * 1.2, T.rust + .4 + r.userData.k * 1.2) * (t < T.year ? 1 : 0); r.visible = k > .01; r.scale.setScalar(k); });
  bucket.visible = t > T.year;
  const fp = Math.max(testLift, noLift); finger.visible = fp > .01; finger.position.set(VP.x + .06, VP.y + .03 + .02 * fp, .02); finger.rotation.set(0, 0, 1.2);
  ceil.visible = !(what && lt > .25);
  bulbL.intensity = 4; post.dof.focus = dd; post.dof.aper = dd < .7 ? .5 : 1.3; post.dof.maxCoc = dd < .7 ? 5 : 8;
  renderer.toneMappingExposure = .95;
  post.composer.render();
  OV.clear();
  const tagAt = (text, p, off, a, o) => { if (a <= 0) return; const s = toScreen(p); if (s[2] > 1) return; OV.tag(text, s[0] + off[0], s[1] + off[1], s[0], s[1], a, { size: 40, ...o }); };
  tagAt('T&P valve', V(VP.x + .01, VP.y + .02, 0), [-200, -300], env(t, T.valve0 + .4, T.cut, .3, .3));
  tagAt('50 gallons', V(0, CY, 0), [0, -400], env(t, T.gal, T.thermo, .3, .3));
  tagAt('thermostat', V(R + .04, .45, 0), [-60, -330], env(t, T.thermo + .2, T.heat, .3, .3));
  tagAt(Math.round(temp) + '°F', V(-.1, 1.2, 0), [-150, -250], env(t, T.heat - .2, T.crack, .3, .3) + env(t, T.hits, T.over + .6, .3, .3), { bg: hk > .55 ? 'rgba(160,60,10,.85)' : undefined });
  tagAt(Math.round(psi) + ' PSI', V(.1, 1.0, 0), [170, -170], env(t, T.boil, T.crack, .3, .3) + env(t, T.psi, T.over + .6, .3, .3));
  tagAt('1,600× its volume', V(0, 1.2, 0), [0, -360], env(t, T.x1600, T.launch + .3, .3, .2));
  tagAt('T&P relief valve', V(VP.x + .01, VP.y + .02, 0), [-120, -360], env(t, T.tp, T.hits + .4, .3, .3));
  tagAt('rust + minerals', V(VP.x + .01, VP.y - .012, -.006), [-100, -340], env(t, T.rust + .5, T.year, .3, .3));
  tagAt('lift once a year', V(VP.x + .05, VP.y + .045, 0), [-150, -320], env(t, T.year + .3, T.nothing, .3, .3));
  tagAt('nothing comes out?', V(VP.x + .07, .2, -.017), [-60, -330], env(t, T.nothing + .5, DUR, .3, .3), { bg: 'rgba(160,60,10,.85)' });
  OV.caption(CAP, t);
  OV.flash((t > T.flash && t < T.flash + .25 ? .5 * (1 - (t - T.flash) / .25) : 0) + (t >= T.cutB && t < T.cutB + .1 ? .2 : 0));
}
const EV = [
  { t: 0, type: 'room', dur: DUR }, { t: 0, type: 'burner', dur: T.crack }, { t: .2, type: 'tick' }, { t: T.valve0 + .4, type: 'tick' },
  { t: T.cut - .05, type: 'seam' }, { t: T.cut + .45, type: 'crack' }, { t: T.cut + .5, type: 'slide' }, { t: T.gal, type: 'bubble', dur: 3 }, { t: T.thermo + .2, type: 'tick' },
  { t: T.fails + .3, type: 'zap', dur: .6, gain: .6 }, { t: T.fails + .4, type: 'burner', dur: T.crack - T.fails, gain: 1.5 }, { t: T.boil, type: 'pressure', dur: T.crack - T.boil + .3 }, { t: T.boil, type: 'creak', dur: 2.5 },
  { t: T.crack + .3, type: 'crack', gain: 1.2 }, { t: T.flash, type: 'boom' }, { t: T.flash + .1, type: 'steam', dur: 3 }, { t: T.launch + .2, type: 'whoosh', dur: 1.2, gain: 1.4 }, { t: T.launch + .4, type: 'boom', gain: .6 },
  { t: T.cutB, type: 'cut' }, { t: T.tp + .2, type: 'tick' }, { t: T.hits, type: 'pressure', dur: T.pops - T.hits + .2, gain: .7 }, { t: T.pops, type: 'pop' }, { t: T.pops + .1, type: 'steam', dur: 2.2 }, { t: T.pops + .2, type: 'water', dur: 3 },
  { t: T.over, type: 'tick' }, { t: T.rust + .5, type: 'creak', dur: 1.2, gain: .6 }, { t: T.lift + .4, type: 'tap' }, { t: T.lift + .6, type: 'water', dur: 1.8, gain: .7 }, { t: T.nothing + .3, type: 'tap' }, { t: T.plumber, type: 'tick' },
  { t: T.end, type: 'whoosh', dur: 1.6, gain: .5 },
];
EV.push({ t: 0, type: 'beats', T });
for (const L of LINES) EV.push({ t: L.t0, type: 'line', id: L.id, t1: L.t1 });
if (post.dof.ao) { const aoR = post.dof.ao.render.bind(post.dof.ao); post.dof.ao.render = (...a) => { const hid = []; scene.traverse(o => { if (o.visible && (o.isSprite || o.isPoints || o.isLineSegments || (o.material && (o.material.blending === THREE.AdditiveBlending || o.material.depthTest === false || (o.material.transparent && o.material.opacity < .99))))) { o.visible = false; hid.push(o); } }); aoR(...a); hid.forEach(o => o.visible = true); }; }
window.DUR = DUR; window.EV = EV; window.render = render; window.CUES = { LINES, CAP };
window.TEXTS = t => { render(t); return OV.texts.slice(); };
window.DBG = { camera, scene, post, T };
window.READY = true;
