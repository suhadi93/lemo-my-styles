// Bedah 3D — 2D overlay: mid-frame captions (2–4 words, *key* word in orange) and world-anchored pill tags
import { clamp, seg, eo, back } from '/core/lib.js';

const ORANGE = '#ff9a3c';
export function makeOverlay(canvas) {
  const g = canvas.getContext('2d'); const W = canvas.width, H = canvas.height;
  const texts = [];
  function clear() { g.clearRect(0, 0, W, H); texts.length = 0; }
  // cue: {t0, t1, text} where *word* marks the key word
  function caption(cues, t) {
    const c = cues.find(c => t >= c.t0 && t < c.t1); if (!c) return;
    const u = seg(t, c.t0, c.t0 + .12), sc = .92 + .08 * eo(u), al = clamp(u * 1.5);
    const size = c.size || 60; g.save(); g.font = `800 ${size}px Figtree`; g.textBaseline = 'middle';
    let inKey = false; const words = c.text.split(' ').map(w => { const st = w.startsWith('*'); if (st) inKey = true; const k = inKey; if (w.replace(/[.,!?…]+$/, '').endsWith('*')) inKey = false; return { k, s: w.replace(/\*/g, '') }; });
    // wrap into max two lines of ≤ 900 px
    const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
    for (const w of words) { const ww = g.measureText(w.s).width; if (lw + ww > 1300 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, w: ww }); lw += ww + sp; }
    const cy = H * (c.y ?? .86), lh = size * 1.12;
    g.translate(W / 2, cy); g.scale(sc, sc); g.globalAlpha = al;
    let full = '', x0 = 1e9, x1 = -1e9;
    lines.forEach((L, li) => {
      const tw = L.reduce((a, w) => a + w.w, 0) + sp * (L.length - 1); let x = -tw / 2; const y = (li - (lines.length - 1) / 2) * lh;
      x0 = Math.min(x0, W / 2 - tw / 2); x1 = Math.max(x1, W / 2 + tw / 2);
      for (const w of L) {
        g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
        g.fillStyle = w.k ? ORANGE : '#ffffff'; g.fillText(w.s, x, y); x += w.w + sp; full += w.s + ' ';
      }
    });
    g.restore();
    texts.push({ id: 'cap' + c.t0, text: full.trim(), x0, x1, y0: cy - lh * lines.length / 2, y1: cy + lh * lines.length / 2 });
  }
  // pill tag at screen point (sx, sy) with a leader line to anchor (ax, ay); a = 0..1 appearance
  function tag(text, sx, sy, ax, ay, a = 1, o = {}) {
    if (a <= 0) return; g.save(); g.globalAlpha = clamp(a);
    const size = o.size || 30; g.font = `700 ${size}px Figtree`; const tw = g.measureText(text).width, ph = size * 1.55, pw = tw + size * 1.2;
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay); g.lineTo(sx, sy); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ax, ay, 7, 0, 7); g.fill();
    const s = .8 + .2 * back(a); g.translate(sx, sy); g.scale(s, s);
    g.fillStyle = o.bg || 'rgba(28,30,34,.78)'; g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); g.fill();
    g.fillStyle = o.color || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2);
    g.restore();
    texts.push({ id: 'tag' + text, text, x0: sx - pw / 2, x1: sx + pw / 2, y0: sy - ph / 2, y1: sy + ph / 2, pass: !!o.pass });
  }
  function flash(a, col = '#ffffff') { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
  return { clear, caption, tag, flash, texts, g };
}
