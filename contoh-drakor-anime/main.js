// Hujan di Lantai 27 · Eps 1 — 10 s sample, 80s Cel Anime, vertical 1080×1920
import { canvas, W, H, cel, line, poly, path, rgba, mix, airbrush, vgrad, rng, hash, TAU, LWK } from './cel.js';
import { makePost } from './post.js';
import { rain, flare, lamp, speedLines } from './fx.js';
import { head80, HAIR } from './head.js';
import { PS, PR } from './pal.js';

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [cc, c] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(document.getElementById('gl'));

await document.fonts.load('italic 800 60px Kanit'); await document.fonts.load('italic 900 60px Kanit');
await document.fonts.load('600 56px "Barlow SC"'); await document.fonts.load('700 56px "Barlow SC"');

export const DUR = 10.0;
const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;           // 2.5 s per bar: one shot per bar
const T = { s2: BAR, s3: BAR * 2, s4: BAR * 3, impact: 7.8125, freeze: 8.2, card: 8.2, track: 9.72 };
const LINES = [
  { who: 'S', t0: 2.62, t1: 4.95, talk: [2.66, 4.3], text: 'Maaf, Pak… lantainya masih basah.' },
  { who: 'R', t0: 5.15, t1: 7.45, talk: [5.25, 6.95], text: 'Mulai besok, kamu sekretaris saya.' },
];
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const on12 = t => Math.floor(t * 12 + 1e-6) / 12, on8 = t => Math.floor(t * 8 + 1e-6) / 8;
function mouthAt(t, a, b) {
  if (t < a || t >= b) return 'closed';
  const k = Math.floor(t * 8), r = hash(k * 3.7);
  return r < .45 ? 'talk' : r < .7 ? 'oh' : 'closed';
}

// ——— hair set for the man: short, swept, wet ———
const HAIR_M = { q: {
  back: [[-78, -30], [-90, 6], [-84, 44], [-62, 58], [-30, 46], [30, 36], [56, 10], [56, -20], [-10, -60]],
  cap: HAIR.q.cap,
  locks: [[-90, -50, -60, -72, -82, -2, -4], [-70, -76, -30, -90, -46, -22, 2], [-56, -86, -24, -94, -26, -26, 6], [-20, -96, 16, -96, 22, -24, 6], [4, -94, 42, -86, 44, -14, 6], [26, -86, 62, -70, 60, -4, 6], [-6, -94, 22, -92, 10, 6, 5]],
  strays: [[14, -92, 28, 14, 4]],
  side: [[-78, -44, -58, -58, -72, 36, -6], [56, -40, 62, -30, 58, 14, 6]],
  halo: HAIR.q.halo, goggles: [],
} };

// ——— outfits ———
function sariBody(g, P, view, E) {
  const dx = view === 'front' ? 0 : view === 'q' ? -14 : -34, dy = E.shoulders || 0, LW = 1.6;
  cel(g, [[-186 + dx, 460], [-178 + dx, 210 + dy], [-138 + dx, 160 + dy], [-60 + dx, 140], [50 + dx, 140], [122 + dx, 158 + dy], [162 + dx, 206 + dy], [172 + dx, 460]],
    { f: P.shirt.f, s: P.shirt.s, so: [-30, -10], h: P.shirt.h, ho: [8, 6], l: P.shirt.l, lw: LW,
      sh: [[[-40 + dx, 150], [-6 + dx, 460], [-30 + dx, 460], [-60 + dx, 160]]] });
  // collar
  cel(g, [[-58 + dx, 132], [-4 + dx, 172, 1], [-20 + dx, 196, 1], [-74 + dx, 160, 1]], { f: P.collar.f, s: P.collar.s, so: [-4, -6], l: P.collar.l, lw: LW });
  cel(g, [[52 + dx, 132], [2 + dx, 172, 1], [18 + dx, 196, 1], [66 + dx, 160, 1]], { f: P.collar.f, s: P.collar.s, so: [-4, -6], l: P.collar.l, lw: LW });
  line(g, [[0 + dx, 176], [2 + dx, 460]], P.shirt.l, LW);
  for (const y of [214, 268, 318]) { g.fillStyle = P.collar.f; g.beginPath(); g.arc(8 + dx, y, 4, 0, TAU); g.fill(); }
  // name tag (her accent colour)
  cel(g, [[60 + dx, 236, 1], [118 + dx, 232, 1], [120 + dx, 262, 1], [62 + dx, 266, 1]], { f: P.tag.f, s: P.tag.s, so: [-3, -3], l: P.tag.l, lw: LW * .8 });
  g.fillStyle = mix(P.tag.f, '#ffffff', .75); g.fillRect(70 + dx, 246, 38, 4); g.fillRect(70 + dx, 254, 26, 3);
}
function rakaBody(g, P, view, E) {
  const dx = -14, LW = 1.7;
  cel(g, [[-196 + dx, 460], [-188 + dx, 200], [-146 + dx, 152], [-62 + dx, 134], [54 + dx, 134], [130 + dx, 150], [172 + dx, 198], [182 + dx, 460]],
    { f: P.suit.f, s: P.suit.s, so: [-30, -10], h: P.suit.h, ho: [8, 6], l: P.suit.l, lw: LW });
  cel(g, [[-40 + dx, 136], [36 + dx, 136], [14 + dx, 460, 1], [-18 + dx, 460, 1]], { f: P.shirt.f, s: P.shirt.s, so: [-6, -6], l: P.shirt.l, lw: LW });
  cel(g, [[-12 + dx, 156], [10 + dx, 156], [16 + dx, 300], [-2 + dx, 330, 1], [-18 + dx, 300]], { f: P.tie.f, s: P.tie.s, so: [-5, -4], h: P.tie.h, ho: [3, 2], l: P.tie.l, lw: LW });
  cel(g, [[-12 + dx, 150], [10 + dx, 150], [6 + dx, 168], [-8 + dx, 168]], { f: P.tie.f, l: P.tie.l, lw: LW });
  // lapels
  cel(g, [[-44 + dx, 136], [-14 + dx, 250, 1], [-34 + dx, 460, 1], [-80 + dx, 186, 1]], { f: P.suit.f, s: P.suit.s, so: [-6, -4], h: P.suit.h, ho: [4, 2], l: P.suit.l, lw: LW });
  cel(g, [[40 + dx, 136], [12 + dx, 250, 1], [30 + dx, 460, 1], [76 + dx, 184, 1]], { f: P.suit.f, s: P.suit.s, so: [-6, -4], h: P.suit.h, ho: [4, 2], l: P.suit.l, lw: LW });
}

// ——— painted plates (colour + emissive pair), made once ———
const NEON = ['#ff3fa4', '#35e7ff', '#ffd23f', '#ff7a5c', '#b36bff'];
function towerPlate() {
  const PW = 1080, PH = 4300, [c0, p] = canvas(PW, PH), [c1, q] = canvas(PW, PH), R = rng(27);
  q.fillStyle = '#000'; q.fillRect(0, 0, PW, PH);
  vgrad(p, 0, 0, PW, 3800, [[0, '#08071e'], [.35, '#1c1446'], [.62, '#3d1f5e'], [.85, '#8a3a74'], [1, '#c8607a']]);
  for (let i = 0; i < 26; i++) {   // airbrushed clouds, lit from below by the city
    const x = R() * PW, y = 200 + R() * 2400, rx = 220 + R() * 360;
    airbrush(p, x, y, rx, rx * .28, '#2a2050', .55, .9);
    airbrush(p, x + 30, y + rx * .12, rx * .8, rx * .12, mix('#c05a8a', '#3a2a60', y / 2800), .4, .8);
  }
  for (let i = 0; i < 240; i++) { const x = R() * PW, y = R() * 1400; p.fillStyle = rgba('#ffffff', .2 + R() * .5); p.fillRect(x, y, 2, 2); }
  // far towers, both sides
  for (const [x, w, top, col] of [[-40, 220, 1500, '#2a1f4e'], [930, 200, 1300, '#2c2250'], [-20, 160, 2300, '#34265a'], [960, 180, 2100, '#30245a']]) {
    vgrad(p, x, top, w, PH - top, [[0, mix(col, '#000', .3)], [1, mix(col, '#c0507a', .25)]]);
    for (let y = top + 30; y < 3700; y += 46) for (let k = 0; k < w / 34; k++) if (R() < .3) {
      const cl = R() < .7 ? '#ffd98a' : '#9fe8ff'; p.fillStyle = cl; p.fillRect(x + 10 + k * 34, y, 18, 22); q.fillStyle = rgba(cl, .3); q.fillRect(x + 10 + k * 34, y, 18, 22);
    }
  }
  // main tower
  const X0 = 210, X1 = 870, TOP = 560;
  vgrad(p, X0, TOP, X1 - X0, 3700 - TOP, [[0, '#1c1838'], [.6, '#2a2450'], [1, '#3a2a58']]);
  p.fillStyle = rgba('#ffffff', .07); p.fillRect(X0, TOP, 26, 3700 - TOP);
  p.fillStyle = rgba('#000000', .3); p.fillRect(X1 - 40, TOP, 40, 3700 - TOP);
  cel(p, [[X0 + 60, TOP], [X0 + 330, TOP - 220, 1], [X1 - 60, TOP, 1]], { f: '#221c44', s: '#151030', so: [-40, 0], l: '#0c0820', lw: 4 });
  // the tower's name in backlit letters (fictional)
  for (const [ctx, k] of [[p, 0], [q, 1]]) {
    ctx.save(); ctx.font = 'italic 800 58px Kanit'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.strokeStyle = k ? '#ffb46a' : rgba('#ffcf8a', .9); ctx.lineWidth = k ? 10 : 6; ctx.strokeText('GRAHA NUSA', 540, TOP + 110);
    ctx.fillStyle = k ? '#ffe0b0' : '#fff4dc'; ctx.fillText('GRAHA NUSA', 540, TOP + 110); ctx.restore();
  }
  // window rows; floor 27 is the only row fully lit (her floor)
  let floor = 40;
  for (let y = TOP + 180; y < 3560; y += 74, floor--) {
    const full = floor === 27;
    for (let x = X0 + 40; x < X1 - 60; x += 58) {
      const lit = full || R() < .16, cl = full ? '#ffe6a8' : R() < .75 ? '#ffd98a' : '#9fe8ff';
      p.fillStyle = lit ? cl : '#151230'; p.fillRect(x, y, 40, 44);
      if (lit) { q.fillStyle = rgba(cl, full ? .8 : .3); q.fillRect(x - (full ? 6 : 0), y - (full ? 6 : 0), 40 + (full ? 12 : 0), 44 + (full ? 12 : 0)); }
      p.fillStyle = rgba('#000', .3); p.fillRect(x, y + 34, 40, 10);
    }
    if (full) { p.save(); p.font = '700 30px "Barlow SC"'; p.fillStyle = '#ffd98a'; p.fillText('27', X1 - 36, y + 34); p.restore(); }
  }
  // lobby: canopy, warm glass doors
  const LY = 3700;
  p.fillStyle = '#120e24'; p.fillRect(X0 - 40, LY - 40, X1 - X0 + 80, 60);
  vgrad(p, X0 + 60, LY + 20, X1 - X0 - 120, 300, [[0, '#ffe2a8'], [1, '#ff9a5c']]);
  q.fillStyle = rgba('#ffc070', .45); q.fillRect(X0 + 60, LY + 20, X1 - X0 - 120, 300);
  p.fillStyle = '#1c1428'; for (let x = X0 + 60; x <= X1 - 60; x += 110) p.fillRect(x - 6, LY + 20, 12, 300);
  p.fillStyle = '#2a2034'; p.fillRect(X0 - 60, LY + 320, X1 - X0 + 120, 24);
  // the wet street: a flipped, blurred, darkened copy of what stands above, with ripple bands
  const RY = LY + 344, RH = PH - RY;
  for (const [src, dst, a] of [[c0, p, .55], [c1, q, .45]]) {
    dst.save(); dst.filter = 'blur(6px)'; dst.globalAlpha = a; dst.translate(0, RY * 2); dst.scale(1, -1);
    dst.drawImage(src, 0, RY - RH, PW, RH, 0, RY - RH, PW, RH); dst.restore();
  }
  p.fillStyle = rgba('#100a22', .45); p.fillRect(0, RY, PW, RH);
  for (let y = RY; y < PH; y += 9 + R() * 12) { p.fillStyle = rgba('#0a0618', .35); p.fillRect(0, y, PW, 3); }
  return { c0, c1, PH, LY };
}
function fgPlate() {   // near building edge for the multiplane crane
  const [c0, p] = canvas(260, 5600), R = rng(5);
  vgrad(p, 0, 0, 260, 5600, [[0, '#0a0818'], [1, '#1a1030']]);
  for (let y = 60; y < 5600; y += 140) { p.fillStyle = R() < .3 ? '#ffcf7a' : '#120c22'; p.fillRect(40, y, 70, 90); p.fillStyle = '#05030c'; p.fillRect(0, y + 100, 260, 12); }
  p.fillStyle = rgba('#ff7aa8', .35); p.fillRect(0, 0, 4, 5600);
  return c0;
}
function lobbyPlate() {   // shot 2: inside the lobby, glass doors onto the rainy street
  const [c0, p] = canvas(W, H), [c1, q] = canvas(W, H), R = rng(11);
  q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  vgrad(p, 0, 0, W, H, [[0, '#2a1a30'], [1, '#1a1222']]);
  // street seen through the glass: neon bokeh
  vgrad(p, 60, 120, W - 120, 1380, [[0, '#120c2c'], [.7, '#2a1a48'], [1, '#4a2850']]);
  for (let i = 0; i < 46; i++) {
    const x = 60 + R() * (W - 120), y = 300 + R() * 1100, r = 30 + R() * 90, cl = NEON[Math.floor(R() * NEON.length)];
    airbrush(p, x, y, r, r, cl, .35, .25); airbrush(q, x, y, r, r, cl, .35, .3);
  }
  // door mullions + frame
  p.fillStyle = '#120a18'; for (const x of [40, 520, 1020]) p.fillRect(x, 100, 40, 1420); p.fillRect(40, 90, 1020, 40); p.fillRect(40, 1500, 1020, 30);
  p.fillStyle = rgba('#ffffff', .07); for (const x of [80, 560]) p.fillRect(x + 20, 130, 60, 1370);
  // ceiling light, warm
  airbrush(p, 540, 40, 700, 160, '#ffcf8a', .45, .9); airbrush(q, 540, 40, 500, 110, '#ffb060', .45, .9);
  // polished wet floor
  vgrad(p, 0, 1530, W, H - 1530, [[0, '#3a2638'], [1, '#1a1020']]);
  for (let y = 1560; y < H; y += 26) { p.fillStyle = rgba('#ffc890', .05 + (y - 1530) / 4000); p.fillRect(0, y, W, 2); }
  // "lantai basah" sign: a cel prop (it tells her line before she says it)
  const sx = 150, sy = 1460;
  cel(p, [[sx - 70, sy + 300, 1], [sx - 20, sy, 1], [sx + 20, sy, 1], [sx + 70, sy + 300, 1]], { f: '#ffd23f', s: '#c9921c', so: [-14, 0], h: '#fff0a0', ho: [6, 0], l: '#5a3a08', lw: 4 });
  p.save(); p.font = '700 30px "Barlow SC"'; p.textAlign = 'center'; p.fillStyle = '#2a1a04'; p.fillText('AWAS', sx, sy + 150); p.fillText('LICIN', sx, sy + 186); p.restore();
  return { c0, c1 };
}
function streetPlate() {   // shot 3: the street outside, behind him
  const [c0, p] = canvas(W, H), [c1, q] = canvas(W, H), R = rng(41);
  q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  vgrad(p, 0, 0, W, H, [[0, '#0a0820'], [.55, '#24184a'], [.8, '#3a2050'], [1, '#160c22']]);
  for (let i = 0; i < 9; i++) { const x = i * 130 - 40 + R() * 40, top = 200 + R() * 500; vgrad(p, x, top, 120, 1300 - top, [[0, '#1a1438'], [1, '#2a1c48']]);
    for (let y = top + 30; y < 1250; y += 50) if (R() < .4) { const cl = R() < .7 ? '#ffd98a' : '#9fe8ff'; p.fillStyle = cl; p.fillRect(x + 20 + R() * 60, y, 22, 26); q.fillStyle = rgba(cl, .25); q.fillRect(x + 20, y, 80, 26); } }
  for (let i = 0; i < 28; i++) { const x = R() * W, y = 500 + R() * 800, r = 40 + R() * 100, cl = NEON[Math.floor(R() * NEON.length)]; airbrush(p, x, y, r, r, cl, .28, .3); airbrush(q, x, y, r, r, cl, .3, .3); }
  vgrad(p, 0, 1300, W, H - 1300, [[0, '#24183a'], [1, '#0e0818']]);
  // a black car, far, headlights on (the flares are drawn per frame)
  cel(p, [[640, 1330], [700, 1260], [880, 1250], [960, 1320], [980, 1380, 1], [620, 1384, 1]], { f: '#0e0c18', s: '#06050c', so: [-20, 0], l: '#04030a', lw: 3 });
  return { c0, c1 };
}
const A = { tower: towerPlate(), fg: fgPlate(), lobby: lobbyPlate(), street: streetPlate() };

// ——— characters into the cel layer ———
function drawHead(ctx, P, o, x, y, s, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); LWK.k = Math.max(.32, 1.9 / s);
  head80(ctx, P, { headset: false, goggles: false, scarf: false, ...o }); ctx.restore(); LWK.k = 1;
}
function stampOut(layer) {   // glow must not bleed through a cel: punch its silhouette out of the emissive canvas
  e.save(); e.globalCompositeOperation = 'destination-out'; e.drawImage(layer, 0, 0); e.restore();
}
function tinySari(g, x, y, s, t, stamp = false) {   // shot 1: small backlit figure with her mop, on twos
  const k = Math.floor(t * 12), push = Math.sin(k * .9) * 6;
  const sil = stamp ? '#000000' : '#1a1028', rim = stamp ? '#000000' : '#ffb46a';
  g.save(); g.translate(x, y); g.scale(s, s);
  const body = [[-14, -96], [14, -96], [20, -40], [12, 0, 1], [4, 0, 1], [0, -36], [-4, 0, 1], [-12, 0, 1], [-20, -40]];
  cel(g, body, { f: sil, rim: { c: rim, d: [-3, 0] } });
  const hd = new Path2D(); hd.arc(0, -110, 14, 0, TAU); cel(g, hd, { f: sil, rim: { c: rim, d: [-3, 0] } });
  g.fillStyle = sil; g.beginPath(); g.arc(-12, -104, 8, 0, TAU); g.fill();
  line(g, [[16, -70], [44 + push, 2]], '#0c0814', 4); cel(g, [[30 + push, 0, 1], [62 + push, 0, 1], [58 + push, 8, 1], [34 + push, 8, 1]], { f: '#2a2034' });
  g.restore();
}

// ——— type ———
function chrome(ctx, txt, x, y, size, glowCtx) {
  ctx.save(); ctx.font = `italic 900 ${size}px Kanit`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const gr = ctx.createLinearGradient(0, y - size * .5, 0, y + size * .5);
  [[0, '#8fd8ff'], [.46, '#ffffff'], [.5, '#3a2a6a'], [.62, '#b05ac0'], [.8, '#ff7aa8'], [1, '#ffd23f']].forEach(([o, cl]) => gr.addColorStop(o, cl));
  ctx.strokeStyle = '#ff3fa4'; ctx.lineWidth = size * .2; ctx.strokeText(txt, x, y);
  ctx.strokeStyle = '#120a24'; ctx.lineWidth = size * .11; ctx.strokeText(txt, x, y);
  ctx.fillStyle = gr; ctx.fillText(txt, x, y); ctx.restore();
  if (glowCtx) { glowCtx.save(); glowCtx.font = `italic 900 ${size}px Kanit`; glowCtx.textAlign = 'center'; glowCtx.textBaseline = 'middle'; glowCtx.lineJoin = 'round'; glowCtx.strokeStyle = '#ff3fa4'; glowCtx.lineWidth = size * .22; glowCtx.strokeText(txt, x, y); glowCtx.restore(); }
}
const BADGE = { x: 64, y: 150 };
function badge(o, t) {
  const a = seg(t, .2, .2); if (t < .2 || t >= T.s4) return;
  if (t < .5 && Math.floor(t * 12) % 2) return;   // flickers on at 12 fps
  o.save(); o.fillStyle = '#ffd23f'; o.fillRect(BADGE.x, BADGE.y - 4, 9, 84);
  o.font = 'italic 800 44px Kanit'; o.textBaseline = 'top'; o.lineJoin = 'round';
  o.strokeStyle = '#120a1e'; o.lineWidth = 8; o.strokeText('HUJAN DI LANTAI 27', BADGE.x + 26, BADGE.y - 6);
  o.fillStyle = '#fff6e0'; o.fillText('HUJAN DI LANTAI 27', BADGE.x + 26, BADGE.y - 6);
  o.font = '700 34px "Barlow SC"'; o.strokeText('EPS 1', BADGE.x + 26, BADGE.y + 46); o.fillStyle = '#ffd23f'; o.fillText('EPS 1', BADGE.x + 26, BADGE.y + 46);
  o.restore();
}
const SUB_Y = H - 560;   // above the Shorts/Reels interface at the bottom
function subtitle(o, t) {
  const v = LINES.find(l => t >= l.t0 && t < l.t1); if (!v) return;
  o.save(); o.font = '600 56px "Barlow SC"'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round';
  o.shadowColor = 'rgba(0,0,0,.55)'; o.shadowBlur = 10; o.shadowOffsetY = 3;
  o.strokeStyle = '#120a1e'; o.lineWidth = 10; o.strokeText(v.text, W / 2, SUB_Y);
  o.shadowColor = 'transparent'; o.fillStyle = v.who === 'S' ? '#fff0a0' : '#8ff4ff'; o.fillText(v.text, W / 2, SUB_Y);
  o.restore();
}

// ——— shots ———
function shot1(t) {   // 0–2.5: multiplane crane down from the storm to the lobby
  const u = ease(seg(t, 0, BAR) * .92 + .08 * seg(t, 0, BAR) ** 2), Tw = A.tower;
  const cy = u * (Tw.PH - H);
  g.drawImage(Tw.c0, 0, -cy); e.drawImage(Tw.c1, 0, -cy);
  if (t < .16) {   // lightning, two drawings
    const R = rng(t < .08 ? 3 : 4); let x = 700, y = -cy; const pts = [[x, y]];
    for (let i = 0; i < 9; i++) { x += (R() - .5) * 120; y += 90; pts.push([x, y]); }
    for (const [ctx, w, cl] of [[e, 18, '#b0c8ff'], [g, 5, '#ffffff']]) line(ctx, pts, cl, w);
  }
  tinySari(g, 600, Tw.LY + 318 - cy, 1.5, t); tinySari(e, 600, Tw.LY + 318 - cy, 1.5, t, true);
  // near layer: moves 1.35× faster than the plate
  g.drawImage(A.fg, W - 200, -cy * 1.35 - 200);
  rain(g, e, Math.floor(t * 12), { n: 260, ang: .18, len: [60, 160], a: .4, w: 1.8 });
  return { expo: 1 + (t < .3 ? (1 - t / .3) * .9 : 0) };
}
function shot2(t) {   // 2.5–5: Sari, slow push, a headlight band crosses her
  const lt = t - T.s2, s = 3.05 + .25 * ease(lt / BAR);
  g.drawImage(A.lobby.c0, 0, 0); e.drawImage(A.lobby.c1, 0, 0);
  g.save(); g.beginPath(); g.rect(80, 130, W - 160, 1370); g.clip(); rain(g, null, Math.floor(t * 12), { n: 140, ang: .05, len: [40, 90], a: .22 }); g.restore();
  // headlights growing behind the glass, from the right (they arrive in the next shot)
  const hl = seg(t, 3.9, 5); if (hl > 0) flare(e, 900 + 60 * hl, 900, .5 + hl, '#fff2c8', { ghosts: false, streak: 700 });
  const tc = on12(t);
  c.clearRect(0, 0, W, H);
  const blink = t >= 3.72 && t < 3.845;
  drawHead(c, PS.lobby, { view: 'q', expr: 'talk', E: { brow: [-6, 3, 2.5], lid: .08, look: [.35, .05] }, open: blink ? 0 : .92, mouth: mouthAt(t, ...LINES[0].talk), ph: tc * .5, wind: 0, bodyFn: sariBody, blush: .28 },
    540 + (s - 3.05) * 40, 700, s);
  // light band sweep on the held cel (source-atop: only where she is)
  const b = seg(t, 4.25, 4.95);
  if (b > 0 && b < 1) {
    const bx = -500 + b * 2100;
    c.save(); c.globalCompositeOperation = 'source-atop';
    const gr = c.createLinearGradient(bx - 260, 0, bx + 260, 0);
    gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(.5, 'rgba(255,240,200,.42)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    c.setTransform(1, 0, 0, 1, 0, 0); c.translate(W / 2, H / 2); c.rotate(-.35); c.translate(-W / 2, -H / 2);
    c.fillStyle = gr; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore();
  }
  stampOut(cc); g.drawImage(cc, 0, 0);
  // the mop handle, foreground, diagonal (her hands are out of frame)
  cel(g, [[60, 1920, 1], [250, 1180, 1], [272, 1186, 1], [92, 1920, 1]], { f: '#c9b48a', s: '#8a7550', so: [-8, 0], l: '#3a2a10', lw: 3 });
  return {};
}
function shot3(t) {   // 5–7.5: the man, backlit, then the lobby light comes up on him; slow pull-out
  const lt = t - T.s3, s = 3.55 - .3 * ease(lt / BAR);
  g.drawImage(A.street.c0, 0, 0); e.drawImage(A.street.c1, 0, 0);
  for (const x of [690, 900]) flare(e, x, 1318, 1.1, '#fff4d8', { ghosts: false, streak: 900 });
  for (const x of [690, 900]) lamp(g, null, x, 1318, 26, '#fff4d8');
  rain(g, e, Math.floor(t * 12), { n: 300, ang: .12, len: [60, 170], a: .45, w: 1.8, seed: 9 });
  // lighting: backlit silhouette, then the lobby light flickers on (5.55 on, 5.62 off, 5.68 on)
  const lit = (t >= 5.55 && t < 5.62) || t >= 5.68;
  const P = lit ? PR.lobby : PR.backlit, tc = on12(t);
  c.clearRect(0, 0, W, H);
  drawHead(c, P, { view: 'q', expr: 'determined', hair: HAIR_M, male: true, ponytail: false, tie: false, mouth: mouthAt(t, ...LINES[1].talk), bodyFn: rakaBody, blush: 0,
    E: { brow: [5, -2, 1], lid: .3, look: [.25, .05] }, rim: { c: '#fff0c8', d: [1.4, .6] }, skinRim: lit ? null : '#ffd9a0', ph: tc * .3, wind: 0 }, 520, 760, s, -1);
  // wet hair: drops at the lock tips, on twos
  const R = rng(Math.floor(t * 12) % 4 + 70);
  for (let i = 0; i < 5; i++) { const dx = (R() - .5) * 120, dy = -20 + R() * 40; const x = 520 - dx * s, y = 760 + (dy - 10) * s + (R() * 30); c.fillStyle = lit ? '#e8f6ff' : '#fff0c8'; c.beginPath(); c.ellipse(x, y, 3.5, 6, 0, 0, TAU); c.fill(); }
  stampOut(cc); g.drawImage(cc, 0, 0);
  return { expo: t >= 5.55 && t < 5.62 ? 1.12 : 1 };
}
function shot4(t) {   // 7.5–10: her eyes. silence, impact frame, the shock, freeze, "Bersambung…"
  const ft = Math.min(t, T.freeze);
  const imp = ft >= T.impact && ft < T.impact + 2 / 24, after = ft >= T.impact + 2 / 24;
  const s = after ? 7.9 - .3 * ease(seg(ft, T.impact, T.freeze)) : 7.0 + .3 * ease(seg(ft, T.s4, T.impact));
  vgrad(g, 0, 0, W, H, [[0, '#2a1a30'], [1, '#1a1222']]);
  if (after) speedLines(g, Math.floor(ft * 12), { type: 'radial', cx: W / 2, cy: 940, n: 80, col: '#ff9ac8', a: .5, r0: 300 });
  c.clearRect(0, 0, W, H);
  const trem = !after ? (hash(Math.floor(ft * 12)) - .5) * .12 : 0;
  const o = after
    ? { expr: 'surprised', E: { brow: [-10, -7, 5] }, mouth: 'oh', reflect: '#ffe6a8' }
    : { expr: 'neutral', E: { brow: [-4, 2, 2.5], look: [trem, .05] }, open: 1, mouth: 'closed' };
  drawHead(c, PS.lobby, { view: 'front', ponytail: false, bodyFn: sariBody, wind: 0, blush: after ? .4 : .25, ...o }, 540, 940 - 22 * s, s);
  if (imp) {   // impact frame: monochrome silhouette over radial lines
    g.fillStyle = '#fff6f0'; g.fillRect(0, 0, W, H);
    speedLines(g, 7, { type: 'radial', cx: W / 2, cy: 940, n: 120, col: '#120a1e', a: 1, r0: 200, wmul: 1.6 });
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#120a1e'; c.fillRect(0, 0, W, H); c.restore();
  }
  stampOut(cc); g.drawImage(cc, 0, 0);
  let over = {};
  if (t >= T.freeze) {   // freeze-frame: colour drains to a warm still
    over = { sat: .55, tint: [1.05, .93, .86], fade: .12 };
    if (t >= T.card + .25 || Math.floor((t - T.card) * 12) % 2 === 0) chrome(g, 'BERSAMBUNG…', W / 2, 1640, 104, e);
  }
  if (t >= T.track) over.track = .6 + .4 * seg(t, T.track, DUR);
  return over;
}

function render(t) {
  for (const x of [g, e, c]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const over = t < T.s2 ? shot1(t) : t < T.s3 ? shot2(t) : t < T.s4 ? shot3(t) : shot4(t);
  ov.clearRect(0, 0, W, H);
  if (!qs.get('nosub')) { badge(ov, t); subtitle(ov, t); }
  post.render(sc, gc, Math.round(t * 24), ovc, { power: Math.min(1, t / .4 + .35), ...over });
}
window.TEXTS = t => {
  const out = [];
  if (t >= .5 && t < T.s4) out.push({ id: 'badge', text: 'HUJAN DI LANTAI 27 · EPS 1', x0: BADGE.x, y0: BADGE.y - 6, x1: 560, y1: BADGE.y + 84 });
  if (t >= T.card + .25) out.push({ id: 'card', text: 'BERSAMBUNG…', x0: 180, y0: 1580, x1: 900, y1: 1700 });
  return out;
};
window.EV = [
  { t: 0, type: 'thunder' }, { t: 2.5, type: 'squeak' }, { t: 4.2, type: 'tires' }, { t: 5.0, type: 'door' },
  { t: 5.55, type: 'lighton' }, { t: T.impact, type: 'impact' }, { t: T.track, type: 'tapenoise' }, { t: 9.92, type: 'tapeclick' },
];
window.LINES = LINES; window.TIMING = { BPM, BAR, ...T };
window.render = render; window.DUR = DUR;
render(parseFloat(qs.get('t') ?? '3.5'));
window.READY = true;
