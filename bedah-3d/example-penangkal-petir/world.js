// Bedah 3D — world kit: procedural textures, sky + sun, materials, room and house builders (metres, y up)
import * as THREE from 'three';
import { mulberry, clamp } from '/core/lib.js';

export const COL = {
  wall: '#efe6d6', wallIn: '#f3ece0', roof: '#b4553a', floor: '#e9e4dc', teak: '#7a4f2e', grass: '#5f9440',
  asphalt: '#5d6066', brick: '#b0593a', mortar: '#d8cbb4', concrete: '#a9a59d', skin: '#c99a72',
  orange: '#ff7a1a', glow: '#ffb36b', ice: '#7fd3ff', soil: '#7a5a3c',
};

// —— canvas textures ——
function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function speckle(g, w, h, n, a, seed, cols) {
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.globalAlpha = a * R(); g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
  g.globalAlpha = 1;
}
export const TEX = {};
export function makeTextures() {
  TEX.plaster = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 3000, .08, 3, ['#000', '#865']); });
  // ceramic floor tiles 60 cm: one repeat = 1 tile
  TEX.tile = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1500, .05, 5, ['#987', '#000']); g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); });
  // brick wall core: 4 courses per repeat (each course 6.5 cm + mortar) → 1 repeat ≈ .3 m
  TEX.brick = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = COL.mortar; g.fillRect(0, 0, w, h); const R = mulberry(9);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
      const x = c * 128 + (r % 2) * 64 + 4, y = r * 64 + 5; const v = .85 + R() * .25;
      g.fillStyle = `rgb(${168 * v | 0},${98 * v | 0},${74 * v | 0})`; g.fillRect(x, y, 120, 54);
    }
    speckle(g, w, h, 2500, .12, 11, ['#000', '#fff']);
  });
  // roof tiles: rows along x
  TEX.roof = canvasTex(256, 256, (g, w, h) => {
    for (let r = 0; r < 8; r++) { const gr = g.createLinearGradient(0, r * 32, 0, r * 32 + 32); gr.addColorStop(0, '#c4654a'); gr.addColorStop(.8, '#a84c33'); gr.addColorStop(1, '#6e2f20'); g.fillStyle = gr; g.fillRect(0, r * 32, w, 32);
      for (let c = 0; c < 8; c++) { g.fillStyle = 'rgba(60,20,10,.35)'; g.fillRect(c * 32 + (r % 2) * 16, r * 32, 2, 32); } }
  });
  TEX.grass = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, .25, 13, ['#2c4a1c', '#9fc46a', '#4f7a30']); });
  TEX.wood = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const R = mulberry(17); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(60,30,10,${.08 + R() * .12})`; g.lineWidth = 1 + R() * 2; const y = R() * h; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .05 + i) * 3); g.stroke(); } });
  // soil strata (vertical cut through ground): topsoil, clay, sandy, rocky; v=0 bottom → v=1 top, one repeat = 3 m depth
  TEX.soil = canvasTex(64, 512, (g, w, h) => {
    const L = [['#3f362c', 0, .06], ['#5e5244', .06, .3], ['#776a58', .3, .55], ['#8c8170', .55, .8], ['#6e675e', .8, 1]];
    for (const [c, a, b] of L) { g.fillStyle = c; g.fillRect(0, a * h, w, (b - a) * h); }
    speckle(g, w, h, 1500, .4, 21, ['#2a1d10', '#c9b28a', '#555']);
  }, [1, 1]);
  return TEX;
}
const texRep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .88, metalness: 0, ...o });
export function plasterMat(color, w, h) { return mat(color, { map: texRep(TEX.plaster, w / 1.5, h / 1.5) }); }
export function brickMat(w, h) { return mat('#ffffff', { map: texRep(TEX.brick, w / .6, h / .3), roughness: .95 }); }

// —— sky: gradient dome + PMREM env + sun + hemisphere ——
const skyMat = new THREE.ShaderMaterial({
  uniforms: { zen: { value: new THREE.Color('#5f9de0') }, hor: { value: new THREE.Color('#d6e7f5') }, sunDir: { value: new THREE.Vector3(.4, .6, .5).normalize() } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `varying vec3 vD; uniform vec3 zen, hor, sunDir; void main(){ vec3 d = normalize(vD); float t = max(d.y, 0.);
    vec3 c = mix(hor, zen, pow(t, .55)); float s = max(dot(d, sunDir), 0.); c += vec3(1.,.93,.8) * (pow(s, 12.) * .25 + pow(s, 200.) * 1.5);
    if (d.y < 0.) c = hor * .92; gl_FragColor = vec4(c, 1.); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
export function makeSky(scene, renderer) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0, .1, 200).texture; scene.environmentIntensity = .45;
  const sun = new THREE.DirectionalLight('#fff3e2', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#bcd6f2', '#8a7a64', .9); scene.add(hemi);
  // aim(focus, span, azDeg, elevDeg): fit the shadow camera to a scene and cheat the sun per scene
  function aim(focus, span = 8, az = 35, el = 55) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, d = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    sun.position.copy(focus).addScaledVector(d, 40); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
    Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 90 }); sun.shadow.camera.updateProjectionMatrix();
    skyMat.uniforms.sunDir.value.copy(d);
  }
  return { dome, sun, hemi, aim, skyMat };
}

// —— geometry helpers ——
export function box(w, h, d, m, x = 0, y = 0, z = 0, o = {}) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z);
  me.castShadow = o.cast ?? true; me.receiveShadow = true; return me;
}
// A wall panel along x (thickness along z), with plaster faces and brick cut faces; `holes` = [{x0,x1,y0,y1}] in panel coordinates (from its left/bottom)
export function wallPanel(w, h, th, faceCol, holes = [], o = {}) {
  const g = new THREE.Group();
  // split the panel into vertical strips around holes (simple: holes don't overlap in x)
  const xs = [0, w]; for (const H of holes) xs.push(H.x0, H.x1); xs.sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1]; if (b - a < 1e-3) continue;
    const H = holes.find(H => H.x0 <= a + 1e-4 && H.x1 >= b - 1e-4);
    const parts = H ? [[0, H.y0], [H.y1, h]] : [[0, h]];
    for (const [y0, y1] of parts) {
      if (y1 - y0 < 1e-3) continue;
      const pw = b - a, ph = y1 - y0;
      const face = plasterMat(faceCol, pw, ph), core = brickMat(Math.max(pw, th), ph);
      const m = [core, core, core, core, face, o.backCol ? plasterMat(o.backCol, pw, ph) : face];
      const me = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, th), m); me.position.set(a + pw / 2, y0 + ph / 2, 0);
      me.castShadow = true; me.receiveShadow = true; g.add(me);
    }
  }
  return g;
}
// Gabled roof along x over a footprint [x0,x1]×[z0,z1], eaves overhang ov
export function gableRoof(x0, x1, z0, z1, y0, rise, ov = .5) {
  const g = new THREE.Group(); const L = x1 - x0 + 2 * ov, D = (z1 - z0) / 2 + ov, sl = Math.hypot(D, rise), ang = Math.atan2(rise, D);
  const m = mat('#ffffff', { map: texRep(TEX.roof, L / 2, sl / 2), roughness: .7 });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(L, .06, sl), m); p.castShadow = p.receiveShadow = true;
    p.position.set((x0 + x1) / 2, y0 + rise / 2, (z0 + z1) / 2 + s * D / 2 * (D / D)); p.position.z = (z0 + z1) / 2 + s * (D / 2);
    p.rotation.x = s * ang; g.add(p);
  }
  // gable triangles
  const tri = new THREE.Shape(); const hw = (z1 - z0) / 2; tri.moveTo(-hw, 0); tri.lineTo(hw, 0); tri.lineTo(0, rise * (hw / D)); tri.closePath();
  for (const x of [x0, x1]) { const me = new THREE.Mesh(new THREE.ShapeGeometry(tri), plasterMat(COL.wall, 2 * hw, rise)); me.material.side = THREE.DoubleSide; me.rotation.y = Math.PI / 2; me.position.set(x, y0, (z0 + z1) / 2); me.castShadow = me.receiveShadow = true; g.add(me); }
  return g;
}
export function floorTiles(w, d, x, z, y = 0, col = COL.floor) {
  const m = mat(col, { map: texRep(TEX.tile, w / .6, d / .6), roughness: .35 });
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, .1, d), m); me.position.set(x, y - .05, z); me.receiveShadow = true; return me;
}
export function ground(size = 200) {
  const m = mat(COL.grass, { map: texRep(TEX.grass, size / 3, size / 3) });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); me.rotation.x = -Math.PI / 2; me.position.y = -.02; me.receiveShadow = true; return me;
}
// A glowing tube along points (the orange subject): returns {mesh, setProgress(p0,p1)} drawing the part between fractions p0..p1
export function glowTube(pts, r = .012, color = COL.orange, intensity = 4) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .05);
  const geo = new THREE.TubeGeometry(curve, Math.max(64, pts.length * 24), r, 10, false);
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: .4 });
  m.onBeforeCompile = sh => {
    sh.uniforms.p0 = m.userData.p0; sh.uniforms.p1 = m.userData.p1;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vU;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvU = uv.x;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vU; uniform float p0, p1;').replace('#include <clipping_planes_fragment>', 'if (vU < p0 || vU > p1) discard;\n#include <clipping_planes_fragment>');
  };
  m.userData.p0 = { value: 0 }; m.userData.p1 = { value: 1 };
  const mesh = new THREE.Mesh(geo, m);
  return { mesh, curve, mat: m, set(p0, p1) { m.userData.p0.value = p0; m.userData.p1.value = p1; mesh.visible = p1 > p0 + 1e-4; } };
}
