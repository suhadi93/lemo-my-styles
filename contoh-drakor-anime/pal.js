// Colour models (色指定) for this film: each character is defined in neutral light, then derived per lighting set
import { hex } from './cel.js';

const COMMON = {
  white_eye: '#fbf8ff', mouth: '#9a3b4a', blush: '#ff9a9a',
  phone: { f: '#2a2a34', s: '#16161d', h: '#5c5c70', l: '#08080c' },
  chrome: { f: '#dfe7f3', s: '#646f90', h: '#ffffff', l: '#2b3350' },
  lens: { f: '#86e6ff', s: '#3a9fd0', h: '#ffffff', l: '#1d3a58' },
  strap: { f: '#5a4c66', s: '#3a3044', l: '#16101c' },
  magenta: { f: '#d94a6a', s: '#9a2e4c', l: '#4c1226' },
};
// Sari: cleaner on the 27th floor. Accent colour = coral hair tie + name tag
export const SARI = { ...COMMON,
  skin: { f: '#f6d2b8', s: '#d79c86', h: '#fff0e2', l: '#5a2e2a' },
  hair: { f: '#3b2a34', s: '#24161f', h: '#7c5e78', l: '#1e0f1a' },
  lash: '#1a0c14',
  eye: { f: '#7a4a2e', s: '#3e2214', h: '#d9a070', l: '#1c0c06' },
  shirt: { f: '#5f8fa0', s: '#3f6474', h: '#a4cfdc', l: '#1c3440' },
  collar: { f: '#e9eef2', s: '#a9b6c4', l: '#3c4a5c' },
  tag: { f: '#ff7a5c', s: '#c94c3a', l: '#5c1a10' },
};
// The man (CEO): black suit, white shirt, dark-wine tie. Accent = the tie
export const RAKA = { ...COMMON,
  skin: { f: '#f0ccb2', s: '#c98f7c', h: '#fff0e2', l: '#4e2822' },
  hair: { f: '#262236', s: '#141020', h: '#5e5880', l: '#0e0a18' },
  lash: '#120a14',
  eye: { f: '#4a3428', s: '#22140e', h: '#a07a60', l: '#100806' },
  suit: { f: '#2a2c3a', s: '#171822', h: '#565a74', l: '#08080e' },
  shirt: { f: '#eef0f6', s: '#aab2c8', h: '#ffffff', l: '#3a4258' },
  tie: { f: '#8a2236', s: '#561424', h: '#c8506a', l: '#2a0610' },
};

const mul = (c, m) => { const v = hex(c); return '#' + v.map((x, i) => Math.max(0, Math.min(255, Math.round(x * m[i])))).map(x => x.toString(16).padStart(2, '0')).join(''); };
export const LIGHTS = {
  day: { lit: [1, 1, 1], shade: [1, 1, 1], line: [1, 1, 1] },
  lobby: { lit: [1.0, .9, .8], shade: [.72, .6, .74], line: [.9, .75, .85] },          // warm interior, violet shadow
  night: { lit: [.74, .74, 1.0], shade: [.52, .5, .9], line: [.8, .7, 1.1] },
  backlit: { lit: [.36, .28, .5], shade: [.22, .16, .34], line: [.4, .25, .5] },
};
export function palette(BASE, name, skin) {
  const L = LIGHTS[name], out = {};
  for (const [k, v] of Object.entries(BASE)) {
    if (typeof v === 'string') { out[k] = mul(v, L.lit); continue; }
    out[k] = {};
    for (const [kk, c] of Object.entries(v)) out[k][kk] = mul(c, kk === 's' ? L.shade : kk === 'l' ? L.line : L.lit);
  }
  if (skin) Object.assign(out.skin, skin);   // skin gets its own colour per set (multiplying turns faces pink)
  return out;
}
export const PS = {
  lobby: palette(SARI, 'lobby', { f: '#f4cdb0', s: '#b98a96', h: '#fff1e0' }),
  night: palette(SARI, 'night', { f: '#e6c6c0', s: '#9682b0', h: '#fff2f2' }),
};
export const PR = {
  backlit: palette(RAKA, 'backlit'),
  lobby: palette(RAKA, 'lobby', { f: '#eec6aa', s: '#b0828e', h: '#fff1e0' }),
};
