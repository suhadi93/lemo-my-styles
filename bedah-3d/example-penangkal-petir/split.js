// Bedah 3D — the "belah tembus" move: an orange seam draws across a surface, two thick slabs part, dust puffs from the cut edges
// Local frame: x along the surface, y up the surface, z out of the surface toward the viewer; the surface front face is at z = 0
import * as THREE from 'three';
import { clamp, seg, eo, eio, mulberry, lerp } from '/core/lib.js';
import { plasterMat, brickMat, mat, COL, TEX } from './world.js';

// o: { w, h, th (slab thickness), faceCol, core: 'brick'|'soil'|'metal'|Material, depth (cavity depth behind), dir: 'v' (seam vertical, slabs go left/right) | 'h', T: {seam, open, dur} }
export function makeSplit(o) {
  const { w, h, th = .12, faceCol = COL.wallIn } = o; const depth = o.depth ?? .25; const dir = o.dir || 'v';
  const g = new THREE.Group();
  const coreMat = o.core instanceof THREE.Material ? o.core : o.core === 'soil' ? mat('#ffffff', { map: TEX.soil, roughness: 1 }) : o.core === 'metal' ? mat('#9aa1a8', { metalness: .8, roughness: .35 }) : brickMat(Math.max(w, th), h);
  const faceMat = o.faceMat || plasterMat(faceCol, w, h);
  // cavity behind the surface (back wall + 4 sides), in the core material
  const cav = new THREE.Group(); g.add(cav);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), o.backMat || coreMat); cb.position.set(0, 0, -th - depth); cb.receiveShadow = true; cav.add(cb);
  if (o.sides) for (const s of [-1, 1]) {   // only when the surface around the hole has no thickness of its own
    const sv = new THREE.Mesh(new THREE.BoxGeometry(.02, h, depth), coreMat); sv.position.set(s * (w / 2 + .01), 0, -th - depth / 2); sv.receiveShadow = true; cav.add(sv);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(w, .02, depth), coreMat); sh.position.set(0, s * (h / 2 + .01), -th - depth / 2); sh.receiveShadow = true; cav.add(sh);
  }
  // slabs: front face plaster, cut faces = core
  const slabs = [];
  for (const s of [-1, 1]) {
    const sw = dir === 'v' ? w / 2 : w, shh = dir === 'v' ? h : h / 2;
    const m = [coreMat, coreMat, coreMat, coreMat, faceMat, coreMat];
    const me = new THREE.Mesh(new THREE.BoxGeometry(sw, shh, th), m); me.castShadow = me.receiveShadow = true;
    const base = dir === 'v' ? new THREE.Vector3(s * w / 4, 0, -th / 2) : new THREE.Vector3(0, s * h / 4, -th / 2);
    me.position.copy(base); me.userData.base = base; me.userData.s = s; g.add(me); slabs.push(me);
  }
  // seam: thin emissive bar on the front face, grows from one end
  const seamMat = new THREE.MeshStandardMaterial({ color: COL.orange, emissive: COL.orange, emissiveIntensity: 6, roughness: .5 });
  const seam = new THREE.Mesh(new THREE.BoxGeometry(dir === 'v' ? .012 : w, dir === 'v' ? h : .012, .01), seamMat); seam.position.z = .006; g.add(seam);
  // spark at the seam tip while it draws: a hot core + flying sparks
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff1d6' })); g.add(tip);
  const NS = 60, spos = new Float32Array(NS * 3), sR = mulberry((o.seed || 7) + 99), sseed = []; for (let i = 0; i < NS; i++) sseed.push([sR(), sR(), sR(), sR()]);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(spos, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffc27a', size: .006, transparent: true, depthWrite: false })); sparks.frustumCulled = false; g.add(sparks);
  // dust: points spawned along the seam
  const N = 260, R = mulberry(o.seed || 7), pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([R() * 2 - 1, R(), R(), R(), R()]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dm = new THREE.PointsMaterial({ color: '#efe6d6', size: .0045, transparent: true, opacity: .8, depthWrite: false });
  const dust = new THREE.Points(dg, dm); dust.frustumCulled = false; g.add(dust);
  g.userData.inner = new THREE.Group(); g.add(g.userData.inner);   // put the hidden thing (cable, pipe) here, at negative z

  // u = seconds since the split starts. Timing: seam 0→.35, hold, open .45→1.1
  const T = { seam: .35, open0: .45, open1: 1.1, ...(o.T || {}) };
  function update(u) {
    const sp = eio(seg(u, 0, T.seam));
    seam.visible = u > 0 && u < T.open1 + .2;
    if (dir === 'v') { seam.scale.y = Math.max(sp, 1e-3); seam.position.y = h / 2 - h * sp / 2; } else { seam.scale.x = Math.max(sp, 1e-3); seam.position.x = -w / 2 + w * sp / 2; }
    const drawing = u > 0 && u < T.seam + .08; tip.visible = drawing; sparks.visible = drawing;
    const tx = dir === 'v' ? 0 : -w / 2 + w * sp, ty = dir === 'v' ? h / 2 - h * sp : 0; tip.position.set(tx, ty, .015); tip.scale.setScalar(1 + .4 * Math.sin(u * 140));
    for (let i = 0; i < NS; i++) { const [a, b, c, d] = sseed[i], life = (u * 3 + d) % 1, ang = a * Math.PI * 2, sp2 = .08 + b * .25;
      spos[i * 3] = tx + Math.cos(ang) * sp2 * life; spos[i * 3 + 1] = ty + Math.sin(ang) * sp2 * life - life * life * .15; spos[i * 3 + 2] = .015 + c * .12 * life; }
    sg.attributes.position.needsUpdate = true;
    seamMat.emissiveIntensity = 6 * (1 - seg(u, T.open0 + .2, T.open1 + .2)) + 1.5 * Math.sin(u * 60) ** 2 * (u < T.open0 ? 1 : 0);
    const op = seg(u, T.open0, T.open1), out = eo(seg(op, 0, .35)), slide = eo(seg(op, .2, 1));
    const over = Math.sin(seg(op, .8, 1) * Math.PI) * .03;
    for (const me of slabs) {
      const b = me.userData.base, s = me.userData.s;
      const away = (dir === 'v' ? w / 2 : h / 2) * (1.02) * slide + over;
      me.position.set(b.x + (dir === 'v' ? s * away : 0), b.y + (dir === 'h' ? s * away : 0), b.z + out * (th + .04));
      me.visible = o.hideOpen ? slide < .999 : true;
    }
    // dust: burst at open0 from the seam, drifting out and falling
    const du = u - T.open0; dm.opacity = du > 0 ? .85 * (1 - seg(du, .3, 1.6)) : 0; dust.visible = du > 0 && du < 1.7;
    for (let i = 0; i < N; i++) {
      const [a, b, c, d, e] = seeds[i], tt = Math.max(du, 0) * (.6 + d * .8);
      const along = (b - .5) * (dir === 'v' ? h : w), lat = a * (.05 + tt * .5) * (.4 + e);
      const x = dir === 'v' ? lat : along, y = dir === 'v' ? along : lat;
      pos[i * 3] = x; pos[i * 3 + 1] = y - tt * tt * .6; pos[i * 3 + 2] = .02 + c * tt * .6;
    }
    dg.attributes.position.needsUpdate = true;
  }
  update(0);
  return { g, update, slabs, inner: g.userData.inner, T, seam };
}
