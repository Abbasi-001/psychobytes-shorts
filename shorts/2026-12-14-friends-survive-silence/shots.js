// SIX MONTHS, NO TEXTS: why some friendships survive silence. STYLE v5, PsychoBytes (Dr. Byte clinic + 2D B-roll).
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const talk = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
const B = { card: '#141A2E', teal: '#19D3C5', orange: '#FF8A3D', gold: '#FFC94A', white: '#F5F2EA', red: '#FF4D5E', green: '#2BD47D', ink: '#10131F' };
const INK = '#14110F';
const PHONE = (glow = 0) => (g, x, y) => { g.save(); g.translate(x, y - 60); g.rotate(-0.12); g.fillStyle = '#1B1D22'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-38, -70, 76, 140, 14); g.fill(); g.stroke(); g.fillStyle = glow ? '#DFF7F4' : '#2E3A55'; g.beginPath(); g.roundRect(-30, -60, 60, 120, 8); g.fill();
  if (glow) { g.fillStyle = '#10131F'; g.fillRect(-20, -40, 40, 26); g.fillStyle = B.green; g.beginPath(); g.arc(0, 22, 14, 0, TAU); g.fill(); } g.restore(); };

const LOOK = {
  byte: { body: '#F7F7F5', pattern: 'labcoat', patCol: '#2B3A66', hat: 'hair', hairCol: '#22170F', neck: 'tie', neckCol: '#19D3C5', extra: ['glasses'] },
  clerk: { body: '#4FB3A9', hat: 'bun', hatCol: '#3A2A22', neck: 'none' },
};
const person = (k) => new Toon({ ...LOOK[k] });

function card(x, y, w, h, fill = B.card, r = 26, stroke = null) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); }
}
function txt(s, x, y, size, col = B.white, weight = 900, align = 'center', outline = 0) {
  ctx.font = `${weight} ${size}px Inter`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineJoin = 'round'; ctx.strokeStyle = B.ink; ctx.lineWidth = outline; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
const popIn = (t, t0, dur = 0.32) => (t < t0 ? 0 : eob(clamp((t - t0) / dur)));
function withPop(x, y, k, rot, fn) { if (k <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot * (1 - Math.min(1, k))); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, k * 1.6); fn(); ctx.restore(); }
function vignette(a = 0.5) { const g = ctx.createRadialGradient(540, 900, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, `rgba(5,8,20,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
function dim(a) { ctx.fillStyle = `rgba(11,16,32,${a})`; ctx.fillRect(0, 0, 1080, 1920); }
function badge(kind, x, y, r = 30) { ctx.save(); ctx.fillStyle = kind === 'ok' ? B.green : kind === 'maybe' ? B.gold : B.red; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = B.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
  if (kind === 'ok') { ctx.moveTo(x - 13, y + 1); ctx.lineTo(x - 3, y + 11); ctx.lineTo(x + 14, y - 10); ctx.stroke(); }
  else if (kind === 'no') { ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11); ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11); ctx.stroke(); }
  else { ctx.restore(); txt('?', x, y + 2, 40, B.ink); return; } ctx.restore(); }
function waves(x, y, t, col = B.teal) { for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, 30 + k * 110, -0.7, 0.7); ctx.stroke(); ctx.restore(); } }

const chip = (x, y, s, col, fg = B.ink, size = 34) => { ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + 50; card(x - w / 2, y - size * 0.85, w, size * 1.7, col, size * 0.85); txt(s, x, y + 1, size, fg); };

const bubble = (x, y, s, fill = B.white, fg = B.ink, size = 56, tail = 1) => { ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + 70, h = size * 1.7;
  card(x - w / 2, y - h / 2, w, h, fill, h / 2); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x + tail * 30, y + h / 2 - 4); ctx.lineTo(x + tail * 70, y + h / 2 + 42); ctx.lineTo(x + tail * 80, y + h / 2 - 4); ctx.fill(); txt(s, x, y + 2, size, fg); };
const brain = (x, y, s = 1, glow = 0) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const C = [[-60, -20, 70], [10, -50, 70], [70, -10, 62], [40, 45, 60], [-35, 45, 60], [5, 5, 70]];
  ctx.fillStyle = B.ink; ctx.beginPath(); C.forEach(([a, b, r]) => { ctx.moveTo(a + r + 8, b); ctx.arc(a, b, r + 8, 0, TAU); }); ctx.fill();
  ctx.fillStyle = '#FF9EC4'; ctx.beginPath(); C.forEach(([a, b, r]) => { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, TAU); }); ctx.fill();
  ctx.strokeStyle = '#D9578F'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(5, -105); ctx.quadraticCurveTo(-15, 0, 10, 100); ctx.moveTo(-95, -10); ctx.quadraticCurveTo(-50, 10, -65, 60); ctx.moveTo(-50, -70); ctx.quadraticCurveTo(-30, -40, -50, -20); ctx.moveTo(95, -35); ctx.quadraticCurveTo(55, -5, 85, 40); ctx.moveTo(55, -80); ctx.quadraticCurveTo(40, -55, 60, -40); ctx.stroke();
  if (glow) { ctx.globalAlpha = glow; ctx.fillStyle = B.red; ctx.beginPath(); ctx.arc(110, -110, 22, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; txt('REC', 180, -110, 34, B.red, 900); } ctx.restore(); };
const ear = (x, y, s = 1, dimmed = 0) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = dimmed ? 0.45 : 1; ctx.fillStyle = '#F5C9A8'; ctx.strokeStyle = B.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-10, 90); ctx.bezierCurveTo(-90, 60, -70, -100, 10, -100); ctx.bezierCurveTo(90, -100, 80, -10, 30, 20); ctx.bezierCurveTo(10, 40, 30, 90, -10, 90); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5, 40); ctx.bezierCurveTo(-40, 20, -30, -60, 15, -55); ctx.bezierCurveTo(45, -50, 40, -10, 15, 0); ctx.stroke(); ctx.restore(); };
const soundIn = (x0, y0, x1, y1, t, col = B.teal) => { for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i / 4) % 1; const x = lerp(x0, x1, k), y = lerp(y0, y1, k); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, 40, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(x - 22, y, 22, -0.8, 0.8); ctx.stroke(); ctx.restore(); } };
const wave = (x, y, w, h, t, col = B.teal, rev = 0) => { const n = 28; for (let i = 0; i < n; i++) { const p = i / n, a = Math.abs(Math.sin(i * 1.7 + (rev ? -t : t) * 9)) * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.4)));
  ctx.fillStyle = col; const bh = h * a + 8; ctx.beginPath(); ctx.roundRect(x - w / 2 + p * w, y - bh / 2, w / n - 6, bh, 4); ctx.fill(); } };
const timer = (x, y, r, frac, label) => { ctx.save(); ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = B.gold; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(frac)); ctx.stroke(); ctx.restore(); txt(label, x, y + 4, r * 0.62, B.white); };
const stamp = (x, y, s, col, t, t0, rot = -0.12) => { const k = popIn(t, t0, 0.3); if (!k) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(1.8, 1, Math.min(1, k)), lerp(1.8, 1, Math.min(1, k))); ctx.globalAlpha = Math.min(1, k * 2);
  ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.font = '900 70px Inter'; const w = ctx.measureText(s).width + 60; ctx.beginPath(); ctx.roundRect(-w / 2, -55, w, 110, 18); ctx.stroke(); txt(s, 0, 4, 70, col); ctx.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { bloom: 0.06, exposure: 1.45, aperture: 0.0014, maxblur: 0.01 };
  const SH = WD.interior(E, { w: 7, depth: 6, h: 4.0, wall: '#C9D8CF', motif: '#BFD0C6', floor: '#9C7A5A', ceiling: '#F2EEE6', signText: 'PSYCHOLOGY CLINIC', counterOn: true, litter: false, picture: true, bulbs: false });
  SH.scene.add(new THREE.HemisphereLight('#FFFFFF', '#C9A57A', 2.6)); { const k = new THREE.DirectionalLight('#FFF1DC', 2.4); k.position.set(2, 5, 3); k.castShadow = true; SH.scene.add(k); }
  if (SH.sun && SH.sun.key) { SH.sun.key.color.set('#FFF1DC'); }
  { const mm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
    const bx = (w, h, d, c, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm(c)); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; SH.scene.add(q); return q; };
    bx(2.0, 0.45, 0.8, '#4E6E8E', -2.0, 0.32, -5.4); bx(2.0, 0.6, 0.22, '#46647F', -2.0, 0.75, -5.75); bx(0.22, 0.55, 0.8, '#46647F', -3.0, 0.5, -5.4); bx(0.22, 0.55, 0.8, '#46647F', -1.0, 0.5, -5.4);
    bx(0.55, 0.35, 0.18, '#F2C14E', -2.5, 0.72, -5.55); bx(0.5, 0.33, 0.18, '#19D3C5', -1.55, 0.72, -5.55);
    bx(1.3, 2.6, 0.4, '#6B4A34', 0.6, 1.3, -5.7);
    const cols = ['#C0392B', '#2E86AB', '#F4D35E', '#3D9970', '#8E6C8A', '#EE964B', '#1B998B'];
    for (let r = 0; r < 4; r++) { bx(1.24, 0.04, 0.36, '#4A3020', 0.6, 0.35 + r * 0.6, -5.66); for (let i = 0; i < 9; i++) bx(0.1, 0.38 + (i % 3) * 0.05, 0.28, cols[(i + r * 2) % 7], 0.05 + i * 0.13, 0.57 + r * 0.6 + (i % 3) * 0.025, -5.66); }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 24), mm('#E9E2D4')); pot.position.set(-0.4, 0.2, -5.3); SH.scene.add(pot);
    for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mm('#4F8A5B')); l.scale.set(0.5, 1.4, 0.35); l.position.set(-0.4 + Math.sin(i * 2.1) * 0.22, 0.65 + (i % 4) * 0.16, -5.3 + Math.cos(i * 2.1) * 0.15); l.rotation.z = Math.sin(i * 2.1) * 0.7; SH.scene.add(l); }
    [[-2.9, 2.3], [-2.2, 2.3]].forEach(([x, y]) => { bx(0.5, 0.38, 0.04, '#3B2A1E', x, y, -5.93); bx(0.42, 0.3, 0.02, '#FFFDF4', x, y, -5.9); bx(0.08, 0.08, 0.01, '#D4A017', x + 0.12, y - 0.08, -5.885); });
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), mm('#D9C7A7')); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.01, -3.4); SH.scene.add(rug);
    SH.scene.traverse((o) => { if (o.isMesh && o.material && o.material.map && Math.abs(o.position.y - 1.14) < 0.01) { o.material.map = null; o.material.color.set('#F4F1EA'); o.material.needsUpdate = true; }
      if (o.isMesh && o.material && o.material.map && Math.abs(o.position.y - 0.55) < 0.01 && o.parent !== SH.scene) { o.material.map = null; o.material.color.set('#2B3A66'); o.material.needsUpdate = true; } }); }
  const byte = person('byte'), clerk = person('clerk'); SH.scene.add(byte.group); SH.scene.add(clerk.group);
  const place = () => { byte.at(0.9, 0, -2.0); clerk.at(30, 0, -30); };
  const P = [byte, clerk];
  const shoot = (from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = from.clone().lerp(to, k); p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;
    cam.position.copy(p); const tgt = at2 ? at.clone().lerp(at2, k) : at; cam.lookAt(tgt); P.forEach((q) => q.face(cam));
    E.render(SH.scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const CAM = {
    wide: [V3(-0.6, 2.4, 3.2), V3(0.2, 2.0, 0.6), V3(1.3, 1.5, -2.6), 40],
    med: [V3(-0.6, 2.05, 1.3), V3(-0.3, 2.0, 0.8), V3(0.9, 1.6, -2.1), 36],
    close: [V3(-0.7, 1.95, 1.0), V3(-0.25, 1.8, 0.35), V3(1.4, 1.3, -2.2), 36],
    orbit: [V3(-1.6, 2.2, 0.8), V3(-0.4, 2.0, 0.2), V3(1.0, 1.6, -2.4), 40],
    two: [V3(-0.4, 2.1, 0.8), V3(-0.1, 2.0, 0.3), V3(0.9, 1.5, -2.3), 36],
    pan: [V3(-0.9, 2.1, 1.3), V3(0.5, 2.1, 0.4), V3(1.2, 1.5, -2.5), 40],
    back: [V3(0.2, 2.0, 0.6), V3(-0.8, 2.6, 3.4), V3(1.2, 1.5, -2.5), 40],
  };
  const go = (name, lt, d, t, extra = {}) => { const c = CAM[name]; shoot(c[0], c[1], c[2], null, eio(clamp(lt / d)), { ...LK, fov: c[3], ...extra }, 0.012, t); };
  const shot = (i, id, note, setup, cam_, over, cues = []) => { const st = cut(i);
    add({ id, at: st, note, draw(lt, d, t, blit) { place(); setup(t); go(cam_, lt, d, t); blit(); vignette(0.42); over(t, lt, d); } });
    cue(st + 0.01, 'whoosh', { gain: 0.45 }); cues.forEach(([tt, ty, g]) => cue(tt, ty, { gain: g })); };


  // ---------- 2D B-roll helpers (Style v5) ----------
  const bg = (t, c1 = '#0D1630', c2 = '#1B2C5A') => { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.save(); ctx.globalAlpha = 0.06; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; for (let x = 0; x <= 1080; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); } for (let y = (t * 20) % 90; y <= 1920; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); } ctx.restore(); };
  const phone = (cx, cy, s, t, o = {}) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    card(-280, -500, 560, 1000, '#111318', 64, '#3A3F4A'); ctx.fillStyle = '#F2F4F8'; ctx.beginPath(); ctx.roundRect(-252, -470, 504, 940, 44); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-252, -470, 504, 120); ctx.fillStyle = '#C9D3E6'; ctx.beginPath(); ctx.arc(-190, -410, 34, 0, TAU); ctx.fill(); txt(o.name || 'Ali', -130, -412, 36, B.ink, 800, 'left');
    ctx.fillStyle = '#2B7FFF'; ctx.beginPath(); ctx.roundRect(-20, -230, 240, 90, 36); ctx.fill(); txt('Can we talk?', 100, -184, 32, '#FFFFFF', 700);
    if (o.seen) { ctx.globalAlpha = Math.min(1, o.seen); txt('Seen 11:42', 190, -110, 26, '#6B7280', 700, 'right'); ctx.globalAlpha = 1; }
    if (o.typing) { ctx.globalAlpha = o.typing; ctx.fillStyle = '#E4E7EE'; ctx.beginPath(); ctx.roundRect(-220, -40, 140, 70, 34); ctx.fill(); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#8A93A6'; ctx.beginPath(); ctx.arc(-180 + i * 30, -5 + Math.sin(t * 10 + i) * 6, 9, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.restore(); };
  const fig = (x, y, s, col, mood = 0, alpha = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -150, 52, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -98); ctx.lineTo(0, 30); ctx.moveTo(0, -60); ctx.lineTo(-55, -5); ctx.moveTo(0, -60); ctx.lineTo(55, -5); ctx.moveTo(0, 30); ctx.lineTo(-40, 120); ctx.moveTo(0, 30); ctx.lineTo(40, 120); ctx.stroke();
    ctx.fillStyle = B.ink; ctx.beginPath(); ctx.arc(-17, -158, 6, 0, TAU); ctx.arc(17, -158, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, mood < 0 ? -112 : -140, 18, mood < 0 ? Math.PI * 1.15 : 0.15 * Math.PI, mood < 0 ? Math.PI * 1.85 : 0.85 * Math.PI); ctx.stroke(); ctx.restore(); };
  const P3 = [[540, 520], [250, 930], [830, 930]];
  const ballGame = (t, t0, exclude, dimC = 0) => { const order = exclude ? [0, 2, 0, 2, 0, 2, 0, 2] : [0, 1, 2, 0, 2, 1, 0, 1]; const seg = 0.55, k = Math.max(0, t - t0) / seg, i = Math.floor(k) % order.length, f = k - Math.floor(k);
    P3.forEach(([x, y], j) => fig(x, y + 120, 0.95, j === 1 ? (exclude ? '#8A93A6' : B.teal) : B.gold, j === 1 && exclude ? -1 : 1, j === 1 ? 1 - dimC * 0.5 : 1));
    const a = P3[order[i]], b = P3[order[(i + 1) % order.length]]; const x = lerp(a[0], b[0], eio(f)), y = lerp(a[1], b[1], eio(f)) - Math.sin(f * Math.PI) * 140 + 60;
    ctx.fillStyle = B.orange; ctx.strokeStyle = B.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 26, 0, TAU); ctx.fill(); ctx.stroke(); };
  const shot2d = (i, id, note, fn, cues = []) => { const st = cut(i);
    add({ id, at: st, note, draw(lt, d, t) { fn(t, lt, d); } }); cue(st + 0.01, 'whoosh', { gain: 0.45 }); cues.forEach(([tt, ty, g]) => cue(tt, ty, { gain: g })); };

  // ---------- this reel: friendships that survive silence ----------
  const byte2d = (x, y, s = 1, o = {}) => { const ink = '#141826'; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = o.alpha ?? 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // legs
  ctx.strokeStyle = ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-22, 60); ctx.lineTo(-30, 190); ctx.moveTo(22, 60); ctx.lineTo(30, 190); ctx.stroke();
  // coat
  ctx.fillStyle = '#F7F7F5'; ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-55, -40); ctx.quadraticCurveTo(-62, 40, -50, 80); ctx.lineTo(50, 80); ctx.quadraticCurveTo(62, 40, 55, -40); ctx.quadraticCurveTo(0, -62, -55, -40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2B3A66'; ctx.beginPath(); ctx.moveTo(-18, -46); ctx.lineTo(0, 10); ctx.lineTo(18, -46); ctx.fill();
  ctx.fillStyle = '#19D3C5'; ctx.beginPath(); ctx.moveTo(-7, -40); ctx.lineTo(7, -40); ctx.lineTo(10, 18); ctx.lineTo(0, 30); ctx.lineTo(-10, 18); ctx.fill();
  // arms
  const a = o.arm ?? 0; ctx.strokeStyle = ink; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-52, -25); ctx.lineTo(-95, 30); ctx.moveTo(52, -25); ctx.lineTo(95 + a * 10, 30 - a * 110); ctx.stroke();
  // head
  ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -140, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#22170F'; ctx.beginPath(); ctx.moveTo(-88, -150); ctx.quadraticCurveTo(-90, -236, 0, -232); ctx.quadraticCurveTo(92, -232, 88, -150); ctx.quadraticCurveTo(30, -200, -88, -150); ctx.fill();
  // glasses + eyes
  const [lx, ly] = o.look || [0, 0]; ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-34, -132, 26, 0, Math.PI * 2); ctx.moveTo(60, -132); ctx.arc(34, -132, 26, 0, Math.PI * 2); ctx.moveTo(-8, -134); ctx.lineTo(8, -134); ctx.stroke();
  ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(-34 + lx * 8, -132 + ly * 6, 8, 0, Math.PI * 2); ctx.arc(34 + lx * 8, -132 + ly * 6, 8, 0, Math.PI * 2); ctx.fill();
  // mouth
  ctx.lineWidth = 6; ctx.beginPath(); const m = o.mood || 'happy';
  if (m === 'happy') ctx.arc(0, -98, 18, 0.15 * Math.PI, 0.85 * Math.PI); else if (m === 'sad') ctx.arc(0, -72, 18, 1.15 * Math.PI, 1.85 * Math.PI); else { ctx.moveTo(-14, -84); ctx.lineTo(14, -88); }
  ctx.stroke(); ctx.restore(); };
  const phoneFrame = (cx, cy, s, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    card(-280, -500, 560, 1000, '#111318', 64, '#3A3F4A'); ctx.save(); ctx.beginPath(); ctx.roundRect(-252, -470, 504, 940, 44); ctx.clip(); fn(); ctx.restore(); ctx.restore(); };
  const chat = (t, months) => { ctx.fillStyle = '#F2F4F8'; ctx.fillRect(-252, -470, 504, 940);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-252, -470, 504, 120); ctx.fillStyle = '#C9D3E6'; ctx.beginPath(); ctx.arc(-190, -410, 34, 0, TAU); ctx.fill(); txt('Zara', -130, -412, 36, B.ink, 800, 'left');
    txt('JUNE 2', 0, -320, 24, '#8A93A6', 800);
    ctx.fillStyle = '#E4E7EE'; ctx.beginPath(); ctx.roundRect(-225, -280, 330, 76, 34); ctx.fill(); txt('miss you already!', -60, -242, 28, B.ink, 700);
    ctx.fillStyle = '#2B7FFF'; ctx.beginPath(); ctx.roundRect(-5, -185, 230, 76, 34); ctx.fill(); txt('same, call soon', 110, -147, 28, '#FFFFFF', 700);
    ctx.setLineDash([10, 12]); ctx.strokeStyle = '#C3C9D6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 300); ctx.stroke(); ctx.setLineDash([]);
    if (months > 0) { const m = Math.min(6, Math.max(1, Math.round(months))); card(-170, 40, 340, 120, '#FFFFFF', 30, '#E1E5EE'); txt(`${m} MONTH${m === 1 ? '' : 'S'}`, 0, 84, 44, B.orange, 900); txt('no messages', 0, 130, 26, '#8A93A6', 700); } };
  const callScreen = (t) => { const g = ctx.createLinearGradient(0, -470, 0, 470); g.addColorStop(0, '#1C3B57'); g.addColorStop(1, '#0E1A2B'); ctx.fillStyle = g; ctx.fillRect(-252, -470, 504, 940);
    for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = B.teal; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -220, 80 + k * 140, 0, TAU); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#C9D3E6'; ctx.beginPath(); ctx.arc(0, -220, 80, 0, TAU); ctx.fill(); txt('Z', 0, -216, 80, '#2B3A66', 900);
    txt('Zara', 0, -60, 56, '#FFFFFF', 900); txt('incoming call...', 0, 0, 30, '#A9C2D9', 700);
    const b = 1 + 0.08 * Math.sin(t * 9); [[-130, B.red], [130, B.green]].forEach(([x, c]) => { ctx.save(); ctx.translate(x, 300); ctx.scale(x > 0 ? b : 1, x > 0 ? b : 1); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.fill(); ctx.restore(); }); };
  const gradCap = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = B.ink; ctx.strokeStyle = B.white; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(110, 0); ctx.lineTo(0, 50); ctx.lineTo(-110, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(-60, 20, 120, 50); ctx.strokeRect(-60, 20, 120, 50);
    ctx.strokeStyle = B.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(90, 20); ctx.lineTo(90, 80); ctx.stroke(); ctx.restore(); };
  // closeness chart (x 140..940, y 420..1060)
  const chart = (t, kFam, kFri, o = {}) => { const X0 = 160, X1 = 940, Y0 = 1040, Y1 = 440; card(110, 380, 860, 740, 'rgba(255,255,255,0.06)', 30);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X0, Y1 - 10); ctx.lineTo(X0, Y0); ctx.lineTo(X1, Y0); ctx.stroke();
    txt('CLOSENESS', X0 + 10, Y1 - 30, 28, '#CFE3EA', 900, 'left'); txt('MONTH 1', X0 + 40, Y0 + 40, 26, '#CFE3EA', 800, 'left'); txt('MONTH 18', X1, Y0 + 40, 26, '#CFE3EA', 800, 'right');
    const line = (k, ys, col, w = 12, a = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); const n = 40;
      for (let i = 0; i <= n * k; i++) { const p = i / n, x = lerp(X0 + 30, X1 - 20, p), y = lerp(ys[0], ys[1], eio(p)) + Math.sin(p * 9) * 6; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      const p = k, x = lerp(X0 + 30, X1 - 20, p), y = lerp(ys[0], ys[1], eio(p)); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill(); ctx.restore(); return [x, y]; };
    const f = line(kFam, [560, 520], B.teal); if (f && kFam > 0.6) txt('FAMILY', f[0] - 20, f[1] - 50, 38, B.teal, 900, 'right');
    const fr = line(kFri, [560, o.effort ? 900 : 940], B.orange, 12, o.effort ? 0.35 : 1); if (fr && kFri > 0.6) txt('FRIENDS', fr[0] - 20, fr[1] + (o.effort ? 50 : -50), 38, B.orange, 900, 'right');
    if (o.effort) { const e = line(o.effort, [560, 700], B.green, 14); if (e && o.effort > 0.6) txt('+ EFFORT', e[0] - 30, e[1] + 55, 40, B.green, 900, 'right'); } };
  const meter = (x, label, v, col, t) => { card(x - 120, 420, 240, 640, 'rgba(255,255,255,0.08)', 30); const h = 560 * v; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - 80, 1020 - h, 160, h, 20); ctx.fill();
    if (v > 0.02) txt(`${Math.round(v * 100)}%`, x, 1000 - h - 40 < 470 ? 480 : 1000 - h - 30, 48, '#FFFFFF', 900); label.split('|').forEach((s, i) => txt(s, x, 1110 + i * 44, 34, col, 900)); };
  const notif = (y, k, s1, s2) => { ctx.save(); ctx.translate(0, lerp(-260, 0, eob(clamp(k)))); card(90, y - 80, 900, 160, '#FFFFFF', 40); ctx.fillStyle = '#25D366'; ctx.beginPath(); ctx.roundRect(120, y - 50, 100, 100, 26); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(170, y, 26, 0.3, TAU - 0.3); ctx.stroke(); txt(s1, 250, y - 28, 34, B.ink, 900, 'left'); txt(s2, 250, y + 24, 34, '#4B5563', 700, 'left'); ctx.restore(); };

  // 1 hook: old chat, months counting up (cover title slides away first)
  { const wn = Wd('texts', 0);
    shot2d(0, 'S01', 'chat with Zara from June; dashed gap; months counter 1->6; cover title slides off at 0.8 s', (t) => { bg(t); const z = 0.9 + 0.05 * clamp(t / 1.5);
      phoneFrame(540, 760, z, () => chat(t, clamp((t - 0.25) / 1.0) * 6));
      withPop(540, 230, popIn(t, wn - 0.1, 0.3), 0, () => chip(0, 0, 'NO TEXTS', B.orange, B.ink, 54));
      const k = clamp(1 - (t - 0.8) / 0.3); if (k > 0) { ctx.save(); ctx.translate(0, (1 - k) * 1100); ctx.fillStyle = '#0D1630'; ctx.fillRect(0, 990, 1080, 300); txt('6 MONTHS NO TALK', 540, 1075, 84, '#FFFFFF', 900); txt('STILL CLOSE?', 540, 1195, 96, B.gold, 900); ctx.restore(); } }, [[wn - 0.05, 'pop', 0.4]]); }
  // 2 the call, then laughing like nothing changed
  { const wc = Wd('call', 1), wt = Wd('time', 1);
    shot2d(1, 'S02', 'incoming call screen rings; on "time" whip to two friends laughing, clock spins back', (t, lt) => { bg(t, '#102033', '#173A4A');
      if (t < wt - 0.15) { phoneFrame(540, 760, 0.92 + 0.03 * Math.sin(t * 30) * clamp((t - wc) * 3) * 0.3, () => callScreen(t)); }
      else { const k = eo(clamp((t - wt + 0.15) / 0.3)); ctx.save(); ctx.translate((1 - k) * 1080, 0);
        byte2d(330, 860, 1.25, { mood: 'happy', look: [1, 0], arm: Math.sin(t * 8) * 0.5 + 0.5 }); fig(760, 880, 1.25, B.gold, 1);
        ctx.save(); ctx.translate(540, 470); card(-90, -90, 180, 180, '#FFFFFF', 90, B.ink); ctx.strokeStyle = B.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.rotate(-t * 9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -62); ctx.stroke(); ctx.rotate(t * 9 * 0.9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, 0); ctx.stroke(); ctx.restore();
        txt('HAHA', 250, 560 + Math.sin(t * 10) * 8, 46, B.gold, 900); txt('HAHA', 850, 590 + Math.cos(t * 10) * 8, 46, B.teal, 900); ctx.restore(); }
      withPop(540, 230, popIn(t, wt - 0.1, 0.3), 0, () => chip(0, 0, 'LIKE NO TIME PASSED', B.gold, B.ink, 50)); }, [[wc - 0.05, 'ding', 0.45], [wt - 0.15, 'whoosh', 0.45]]); }
  // 3 Dr. Byte asks why
  { const wf = Wd('friendships', 2), ws = Wd('silence', 2);
    shot(2, 'S03', 'Dr. Byte in clinic, puzzled; chips FRIENDSHIPS vs SILENCE', (t) => { byte.set({ mood: t > ws ? 'smug' : 'worried', blink: blink(t), talk: talk(t) * 0.5, armR: [150, -60] }); clerk.set({}); }, 'med', (t) => {
      withPop(540, 250, popIn(t, cut(2) + 0.05, 0.3), 0, () => txt('WHY?', 0, 0, 90, B.gold, 900, 'center', 14));
      withPop(300, 400, popIn(t, wf - 0.1, 0.3), -0.1, () => chip(0, 0, 'FRIENDSHIP', B.teal, B.ink, 44)); withPop(780, 400, popIn(t, ws - 0.1, 0.3), 0.1, () => chip(0, 0, 'vs SILENCE', B.white, B.ink, 44)); }, [[wf - 0.1, 'pop', 0.4], [ws - 0.1, 'pop', 0.4]]); }
  // 4 the study timeline
  { const wf = Wd('followed', 3), w18 = Wd('eighteen', 3);
    shot2d(3, 'S04', 'grad cap; timeline month 1 -> 9 -> 18 fills; citation chip', (t, lt) => { bg(t, '#0E1A33', '#1B2C5A'); gradCap(540, 520, 1.4 + 0.05 * Math.sin(t * 3));
      const k = clamp((t - wf) / (w18 + 0.6 - wf)); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(160, 820); ctx.lineTo(920, 820); ctx.stroke();
      ctx.strokeStyle = B.teal; ctx.beginPath(); ctx.moveTo(160, 820); ctx.lineTo(lerp(160, 920, k), 820); ctx.stroke();
      [[0, '1'], [8 / 17, '9'], [1, '18']].forEach(([p, s]) => { const on = k >= p - 0.001; ctx.fillStyle = on ? B.gold : '#3A4766'; ctx.beginPath(); ctx.arc(lerp(160, 920, p), 820, 30, 0, TAU); ctx.fill(); txt(`MONTH ${s}`, lerp(160, 920, p), 900, 30, on ? '#FFFFFF' : '#6B7A99', 900); });
      withPop(540, 250, popIn(t, cut(3) + 0.05, 0.3), 0, () => chip(0, 0, 'ONE STUDY · 18 MONTHS', B.teal, B.ink, 48));
      withPop(540, 1040, popIn(t, w18, 0.3), 0, () => txt('Roberts & Dunbar, 2015', 0, 0, 34, '#CFE3EA', 700)); }, [[w18, 'ding', 0.4]]); }
  // 5 chart: friends fade, family holds
  { const wf = Wd('faded', 4), wm = Wd('family', 4);
    shot2d(4, 'S05', 'closeness chart: FRIENDS line drops (orange), FAMILY line stays (teal)', (t) => { bg(t, '#141A2E', '#22203F');
      chart(t, clamp((t - wm + 0.2) / 0.8), clamp((t - wf + 0.3) / 1.0));
      withPop(540, 250, popIn(t, wf - 0.1, 0.3), 0, () => chip(0, 0, 'FRIENDSHIPS FADED MORE', B.orange, B.ink, 46)); }, [[wf, 'boing', 0.35]]); }
  // 6 effort softens the fade
  { const we = Wd('effort', 5), ws = Wd('smaller', 5);
    shot2d(5, 'S06', 'same chart; green EFFORT line falls much less; chips CALLS + HANGOUTS', (t) => { bg(t, '#141A2E', '#22203F');
      chart(t, 1, 1, { effort: clamp((t - we + 0.1) / 1.0) });
      withPop(340, 250, popIn(t, we - 0.1, 0.3), -0.08, () => chip(0, 0, 'CALLS', B.green, B.ink, 46)); withPop(740, 250, popIn(t, we + 0.15, 0.3), 0.08, () => chip(0, 0, 'HANGOUTS', B.green, B.ink, 46));
      withPop(540, 1210, popIn(t, ws - 0.05, 0.3), 0, () => chip(0, 0, 'SMALLER FADE', B.white, B.ink, 44)); }, [[we - 0.1, 'pop', 0.4], [ws - 0.05, 'ding', 0.4]]); }
  // 7 twist: 5,900 people
  { const wt = Wd('twist', 6), wx = Wd('thousand', 6);
    shot2d(6, 'S07', 'TWIST stamp; dot grid of people fills, counter to 5,900', (t) => { bg(t, '#0B1022', '#1A1440');
      const n = Math.floor(clamp((t - wx + 1.0) / 1.4) * 5900), cells = Math.floor(n / 5900 * 160);
      for (let i = 0; i < 160; i++) { const x = 170 + (i % 16) * 49, y = 560 + Math.floor(i / 16) * 52; ctx.fillStyle = i < cells ? [B.teal, B.gold, B.orange, B.white][i % 4] : 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(x, y - 12, 12, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 14, y + 2, 28, 22, 10); ctx.fill(); }
      if (t > wx - 1.0) txt(n.toLocaleString('en-US') + ' PEOPLE', 540, 440, 72, '#FFFFFF', 900);
      stamp(540, 260, 'THE TWIST', B.gold, t, wt - 0.05, -0.08);
      withPop(540, 1150, popIn(t, wx, 0.3), 0, () => txt('Liu et al., 2022 · JPSP', 0, 0, 32, '#CFE3EA', 700)); }, [[wt - 0.05, 'stamp', 0.55]]); }
  // 8 meters: guess vs reality
  { const wu = Wd('underestimated', 7), wh = Wd('hello', 7);
    shot2d(7, 'S08', 'two meters: YOU GUESS low vs THEY FEEL high; hey bubble', (t) => { bg(t, '#0E1A33', '#1B2C5A');
      meter(320, 'WHAT YOU|GUESS', 0.38 * eo(clamp((t - wu + 0.2) / 0.6)), B.orange, t); meter(760, 'HOW THEY|FEEL', 0.82 * eo(clamp((t - wh + 0.1) / 0.8)), B.green, t);
      withPop(540, 250, popIn(t, wh - 0.15, 0.3), 0, () => bubble(0, 0, 'hey! thought of you', B.white, B.ink, 48)); }, [[wu, 'boing', 0.35], [wh, 'pop', 0.45]]); }
  // 9 out of nowhere: notification lands, friend lights up
  { const wn = Wd('nowhere', 8);
    shot2d(8, 'S09', 'notification slides in; 2D friend (Dr. Byte look) smiles; SURPRISE = MORE chip', (t) => { bg(t, '#102033', '#173A4A');
      byte2d(540, 960, 1.6, { mood: t > cut(8) + 0.5 ? 'happy' : 'worried', look: [0, -1], arm: t > cut(8) + 0.5 ? 0.8 : 0 });
      notif(420, (t - cut(8) - 0.15) / 0.35, 'Zara', 'random but... I miss you!');
      withPop(540, 1210, popIn(t, wn - 0.1, 0.3), 0, () => chip(0, 0, 'SURPRISE = EVEN BETTER', B.gold, B.ink, 46)); }, [[cut(8) + 0.15, 'ding', 0.5], [wn - 0.1, 'pop', 0.4]]); }
  // 10 Dr. Byte: text them first
  { const wf = Wd('first', 9);
    shot(9, 'S10', 'Dr. Byte points; TEXT THEM FIRST chip with send arrow', (t) => { byte.set({ mood: 'happy', blink: blink(t), talk: talk(t) * 0.5, armR: [150, -60] }); clerk.set({}); }, 'orbit', (t) => {
      withPop(540, 250, popIn(t, cut(9) + 0.1, 0.3), 0, () => txt('THAT FRIEND YOU MISS?', 0, 0, 54, '#FFFFFF', 900, 'center', 12));
      withPop(540, 390, popIn(t, wf - 0.1, 0.3), 0, () => chip(0, 0, 'TEXT THEM FIRST  >', B.teal, B.ink, 58)); }, [[wf - 0.1, 'pop', 0.55]]); }
  // 11 CTA
  { const wg = Wd('tag', 10);
    shot(10, 'S11', 'Dr. Byte waves; TAG THEM chip + @ icon', (t) => { byte.set({ mood: 'laugh', blink: blink(t), talk: talk(t) * 0.5, armL: [150, -20 + Math.sin(t * 10) * 20] }); clerk.set({}); }, 'back', (t) => {
      withPop(540, 250, popIn(t, cut(10) + 0.05, 0.3), 0, () => txt('WHO IS YOUR PERSON?', 0, 0, 58, B.gold, 900, 'center', 12));
      withPop(540, 390, popIn(t, wg - 0.1, 0.3), 0, () => chip(0, 0, '@ TAG THEM', B.orange, B.ink, 64)); }, [[wg - 0.1, 'pop', 0.6]]); }

  // ---------- extra motion graphics on every shot (Style v4) ----------
  const cuts = S.map((o) => o.at), TOTAL = L(10) + 2.0;
  const sparks = (x, y, t0, t, n = 18, cols = [B.gold, B.teal, B.orange, B.white]) => { const k = (t - t0) / 0.9; if (k < 0 || k > 1) return;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + i * 0.37, sp = 260 + (i % 5) * 70, r = sp * eo(k); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = cols[i % cols.length];
      ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r + 180 * k * k); ctx.rotate(a + k * 6); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); } };
  const ring = (x, y, t0, t, col = B.teal) => { const k = (t - t0) / 0.55; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 60 + 260 * eo(k), 0, TAU); ctx.stroke(); ctx.restore(); };
  const EXTRA = {
    S01: (t) => { ring(540, 844, L(0) + 1.0, t, B.orange); },
    S06: (t) => { sparks(540, 1210, Wd('smaller', 5), t, 10, [B.green, B.white]); },
    S09: (t) => { sparks(540, 420, cut(8) + 0.4, t, 16); },
    S11: (t) => { sparks(540, 390, Wd('tag', 10), t, 14); },
  };
  const dots = (t) => { for (let i = 0; i < 14; i++) { const x = (i * 173 + t * (18 + (i % 4) * 9)) % 1140 - 30, y = 1880 - ((t * (40 + (i % 5) * 14) + i * 137) % 1900); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = [B.teal, B.gold, B.white][i % 3]; ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); } };
  const hud = (t) => { dots(t);
    const pk = clamp(t / TOTAL); ctx.fillStyle = 'rgba(11,16,32,0.35)'; ctx.fillRect(0, 0, 1080, 12); ctx.fillStyle = B.teal; ctx.fillRect(0, 0, 1080 * pk, 12); ctx.fillStyle = B.gold; ctx.fillRect(1080 * pk - 14, 0, 14, 12);
    ctx.save(); ctx.globalAlpha = 0.85; chip(540, 1800, '@psychobytesdaily', 'rgba(11,16,32,0.75)', B.white, 26); ctx.restore();
    const c = cuts.filter((x) => x <= t).pop() ?? 0, k = (t - c) / 0.14; if (c > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); } };
  S.forEach((o) => { const f = o.draw; o.draw = function (lt, d, t, blit) { f.call(this, lt, d, t, blit); if (EXTRA[o.id]) EXTRA[o.id](t); hud(t); }; });

  return { shots: S, cues: CUES };
}
