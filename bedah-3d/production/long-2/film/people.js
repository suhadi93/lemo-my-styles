// Bedah 3D — smooth faceless mannequin on a joint rig; poses are keyframed rotation sets blended with easing
import * as THREE from 'three';
import { clamp, lerp, eio, seg } from '/core/lib.js';
import { COL } from './world.js';

const cap = (r, len, m) => { const me = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m); me.castShadow = true; me.receiveShadow = true; return me; };
// limb hanging down from its joint: capsule centred at -len/2
function limb(parent, r, len, m, at) {
  const j = new THREE.Group(); j.position.set(...at); parent.add(j);
  const c = cap(r, len, m); c.position.y = -len / 2; j.add(c); return j;
}

export function makeMannequin(o = {}) {
  const skin = new THREE.MeshStandardMaterial({ color: o.skin || COL.skin, roughness: .55 });
  const shirt = new THREE.MeshStandardMaterial({ color: o.shirt || '#8fb3c9', roughness: .9 });
  const pants = new THREE.MeshStandardMaterial({ color: o.pants || '#5b5348', roughness: .9 });
  const root = new THREE.Group();
  const pelvis = new THREE.Group(); pelvis.position.y = .93; root.add(pelvis);
  const hipM = cap(.13, .08, pants); hipM.rotation.z = Math.PI / 2; hipM.scale.set(1, 1, .8); pelvis.add(hipM);
  const spine = new THREE.Group(); spine.position.y = .05; pelvis.add(spine);
  const torso = cap(.155, .3, shirt); torso.position.y = .24; torso.scale.set(1, 1, .72); spine.add(torso);
  const chest = new THREE.Group(); chest.position.y = .42; spine.add(chest);
  const neck = new THREE.Group(); neck.position.y = .06; chest.add(neck);
  const nm = cap(.045, .06, skin); nm.position.y = .04; neck.add(nm);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.105, 24, 18), skin); head.scale.set(.9, 1.12, 1); head.position.y = .17; head.castShadow = true; neck.add(head);
  const J = { root, pelvis, spine, neck };
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? .19 : -.19;
    const sh = limb(chest, .052, .22, shirt, [x, -.02, 0]); J['sh' + s] = sh;
    const fore = limb(sh, .043, .2, skin, [0, -.29, 0]); J['el' + s] = fore;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), skin); hand.scale.set(.8, 1.2, .55); hand.position.y = -.28; hand.castShadow = true; fore.add(hand); J['hand' + s] = hand;
    const hip = limb(pelvis, .072, .3, pants, [s === 'L' ? .1 : -.1, -.03, 0]); J['hip' + s] = hip;
    const kn = limb(hip, .06, .31, pants, [0, -.44, 0]); J['kn' + s] = kn;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.1, .07, .24), skin); foot.position.set(0, -.44, .05); foot.castShadow = true; kn.add(foot);
  }
  root.userData.J = J;
  return root;
}

// A pose: joint → [x,y,z] radians (missing = 0); 'y' = pelvis height offset
export const POSE = {
  stand: { shL: [0, 0, .08], shR: [0, 0, -.08], elL: [-.15, 0, 0], elR: [-.15, 0, 0] },
  point: { shL: [0, 0, .08], elL: [-.15, 0, 0], shR: [-1.45, .25, -.1], elR: [-.1, 0, 0], spine: [0, -.15, 0], neck: [0, -.2, 0] },
  reach: { shR: [-1.25, 0, -.05], elR: [-.25, 0, 0], shL: [0, 0, .08], elL: [-.2, 0, 0], neck: [-.1, 0, 0] },
  press: { shR: [-1.3, 0, -.02], elR: [-.05, 0, 0], shL: [0, 0, .08], elL: [-.2, 0, 0], spine: [.05, 0, 0], neck: [-.05, 0, 0] },
  reachL: { shL: [-1.2, 0, -.12], elL: [-.3, 0, 0], shR: [0, 0, -.08], elR: [-.2, 0, 0], neck: [-.05, .1, 0] },
  pressL: { shL: [-1.64, 0, -.22], elL: [-.05, 0, 0], shR: [0, 0, -.08], elR: [-.2, 0, 0], spine: [.05, .05, 0], neck: [0, .1, 0] },
  lookUp: { shL: [0, 0, .1], shR: [0, 0, -.1], elL: [-.2, 0, 0], elR: [-.2, 0, 0], neck: [-.5, 0, 0], spine: [-.08, 0, 0] },
  flinch: { shL: [-1.9, 0, .5], elL: [-1.6, 0, 0], shR: [-1.9, 0, -.5], elR: [-1.6, 0, 0], spine: [.25, 0, 0], neck: [.3, 0, 0], hipL: [-.15, 0, 0], hipR: [-.15, 0, 0], knL: [.3, 0, 0], knR: [.3, 0, 0], y: -.05 },
  sit: { hipL: [-1.5, 0, .05], hipR: [-1.5, 0, -.05], knL: [1.5, 0, 0], knR: [1.5, 0, 0], shL: [-.3, 0, .1], shR: [-.3, 0, -.1], elL: [-.6, 0, 0], elR: [-.6, 0, 0], y: -.45 },
};
const JOINTS = ['spine', 'neck', 'shL', 'shR', 'elL', 'elR', 'hipL', 'hipR', 'knL', 'knR'];
export function blendPose(a, b, u) {
  const r = {}; for (const j of JOINTS) { const A = a[j] || [0, 0, 0], B = b[j] || [0, 0, 0]; r[j] = [lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)]; }
  r.y = lerp(a.y || 0, b.y || 0, u); return r;
}
// keys: [[t, poseObj], ...] with eased transitions of `blend` seconds before each key
export function poseAt(keys, t, blend = .35) {
  let p = blendPose(keys[0][1], keys[0][1], 0);
  for (let i = 1; i < keys.length; i++) { const [tk, pk] = keys[i]; const u = eio(seg(t, tk - blend, tk)); if (u <= 0) break; p = blendPose(p, pk, u); }
  return p;
}
// walk cycle overlay: phase in metres walked
export function walkPose(base, phase, amt = 1) {
  const s = Math.sin(phase * Math.PI / .7), c = Math.cos(phase * Math.PI / .7);
  const p = blendPose(base, base, 0);
  p.hipL[0] += .45 * s * amt; p.hipR[0] -= .45 * s * amt; p.knL[0] += Math.max(0, -c) * .7 * amt; p.knR[0] += Math.max(0, c) * .7 * amt;
  p.shL[0] -= .35 * s * amt; p.shR[0] += .35 * s * amt; p.y += -Math.abs(c) * .02 * amt; return p;
}
export function applyPose(m, p) {
  const J = m.userData.J;
  for (const j of JOINTS) J[j].rotation.set(p[j][0], p[j][1], p[j][2]);
  J.pelvis.position.y = .93 + (p.y || 0);
}
