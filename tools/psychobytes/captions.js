// Captions: ONE word at a time (short words ride along with the next: "a single", "the whole"), white heavy sans with
// a black outline and a soft drop shadow, centre of the screen. No colour highlight. Words keep their punctuation.
// A script line may set "caps": "He bet | his life | savings" to choose the chunks; otherwise they're made automatically.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1340, size: 88, maxW: 960 };
let caps = [];
const SHORT = /^(a|an|the|to|of|in|on|at|by|and|but|or|so|is|it|he|she|we|i|his|her|my|no|up|for|was)$/i;

function autoChunks(ws) {
  const out = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], n = ws[i + 1], bare = w.replace(/[^A-Za-z']/g, '');
    if (n && SHORT.test(bare) && !/[,.!?;:]$/.test(w) && (w + n).length <= 11) { out.push([i, i + 1]); i++; } else out.push([i, i]);
  }
  return out;
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean);
    const spoken = ws.length === textWords.length ? textWords : ws.map((w) => w.w);
    if (ln.caps) {
      const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
      let from = 0;
      ln.caps.split('|').map((c) => c.trim()).filter(Boolean).forEach((c, j) => {
        const first = nm(c.split(/\s+/)[0]);
        let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && nm(w.w) === first);
        if (idx < 0) idx = Math.min(ws.length - 1, from + 1);
        from = idx; caps.push({ line: i, s: ws[idx].s - 0.03, text: c });
      });
    } else autoChunks(spoken).forEach(([a, b]) => caps.push({ line: i, s: ws[a].s - 0.03, text: spoken.slice(a, b + 1).join(' ') }));
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.6 && next.line !== c.line ? lineEnd + 0.25 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: [{ txt: c.text }] }));

/** PsychoBytes caption (owner reference 2026-12-07, viral AI-reel style): a dark rounded PILL with a small dot,
 *  white heavy words, and ONE highlighted word (mark it with * in "caps", e.g. "Where's the | *catch?") drawn in
 *  orange italic serif. Pops in with a small overshoot. */
const HL = '#FF8A3D';
export function captionText(text, x = 540, y = CAP.y, sc = 1) {
  const size = 66, parts = text.split(/\s+/).filter(Boolean).map((w) => ({ hl: w.startsWith('*'), w: w.replace(/\*/g, '') }));
  ctx.save(); ctx.letterSpacing = '0px'; ctx.textBaseline = 'middle';
  const fontOf = (p) => (p.hl ? `italic 700 ${size * 1.08}px Caladea, Georgia, serif` : `800 ${size}px Inter`);
  const gap = size * 0.28; let total = 0; parts.forEach((p) => { ctx.font = fontOf(p); p.wd = ctx.measureText(p.w).width; total += p.wd; });
  total += gap * (parts.length - 1); const dot = 22, padX = 44, w = total + dot + padX * 2, h = size * 1.55;
  const fit = Math.min(1, 980 / w); ctx.translate(x, y); ctx.scale(sc * fit, sc * fit);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(16,18,28,0.86)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 2; ctx.stroke();
  let cx = -w / 2 + padX; ctx.fillStyle = '#F5F2EA'; ctx.beginPath(); ctx.arc(cx + 6, 0, 7, 0, Math.PI * 2); ctx.fill(); cx += dot;
  parts.forEach((p) => { ctx.font = fontOf(p); ctx.textAlign = 'left'; ctx.fillStyle = p.hl ? HL : '#FFFFFF'; ctx.fillText(p.w, cx, p.hl ? 2 : 0); cx += p.wd + gap; });
  ctx.restore();
}
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s; captionText(c.text, 540, CAP.y, lt < 0.14 ? lerp(0.8, 1, eob(seg(lt, 0, 0.14))) : 1);
}
