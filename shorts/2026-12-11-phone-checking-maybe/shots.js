// WHY YOU KEEP CHECKING YOUR PHONE — variable-ratio reward. PsychoBytes STYLE v4: Dr. Byte in his clinic + motion-graphics layer.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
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
  ham: { body: '#E8743B', pattern: 'plain', hat: 'beanie', hatCol: '#1F2A44', neck: 'none' },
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

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { bloom: 0.06, exposure: 1.45, aperture: 0.0014, maxblur: 0.01 };

  const SH = WD.interior(E, { w: 7, depth: 6, h: 4.0, wall: '#C9D8CF', motif: '#BFD0C6', floor: '#9C7A5A', ceiling: '#F2EEE6', signText: 'PSYCHOLOGY CLINIC', counterOn: false, litter: false, picture: true, bulbs: false });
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

  const byte = person('byte'), ham = person('ham'); SH.scene.add(byte.group); SH.scene.add(ham.group);
  const place = (h = true) => { byte.at(0.9, 0, -2.0); ham.at(h ? 2.2 : 60, 0, -2.2); };
  const P = [byte, ham];
  const shoot = (from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = from.clone().lerp(to, k); p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;
    cam.position.copy(p); const tgt = at2 ? at.clone().lerp(at2, k) : at; cam.lookAt(tgt); P.forEach((q) => q.face(cam));
    E.render(SH.scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };

  // ---------- 2D graphic kit for this reel ----------
  const AV = (x, y, r, col, mood = 'neutral', lookx = 0, step = 0) => { ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = INK; ctx.globalAlpha *= 0.25; ctx.beginPath(); ctx.ellipse(0, r + 14, r * 0.9, 9, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 4);
    ctx.fillStyle = INK; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.ellipse(s * r * 0.4 + Math.sin(step + (s > 0 ? 3.14 : 0)) * 8, r + 6, 12, 8, 0, 0, TAU); ctx.fill(); });
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
    [-1, 1].forEach((s) => { ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(s * r * 0.36, -r * 0.1, r * 0.22, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s * r * 0.36 + lookx * r * 0.08, -r * 0.08, r * 0.1, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    if (mood === 'angry') { ctx.moveTo(-r * 0.62, -r * 0.5); ctx.lineTo(-r * 0.12, -r * 0.3); ctx.moveTo(r * 0.62, -r * 0.5); ctx.lineTo(r * 0.12, -r * 0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(0, r * 0.62, r * 0.28, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (mood === 'happy') { ctx.arc(0, r * 0.28, r * 0.32, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else if (mood === 'shock') { ctx.arc(0, r * 0.5, r * 0.14, 0, TAU); ctx.stroke(); }
    else { ctx.moveTo(-r * 0.2, r * 0.46); ctx.lineTo(r * 0.2, r * 0.46); ctx.stroke(); }
    ctx.restore(); };
  const laneBG = (x, y, w, h, label = 'FOOTPATH') => { card(x, y, w, h, '#2C3350', 30); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 30); ctx.clip();
    ctx.fillStyle = '#3B4466'; ctx.fillRect(x, y + h * 0.62, w, h * 0.38); ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 4;
    for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 9, y + h * 0.62); ctx.lineTo(x + i * w / 9, y + h); ctx.stroke(); } ctx.restore();
    txt(label, x + 26, y + 30, 24, '#8D97BA', 800, 'left'); };
  const stickyX = (x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = B.red; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-26, -26); ctx.lineTo(26, 26); ctx.moveTo(26, -26); ctx.lineTo(-26, 26); ctx.stroke(); ctx.restore(); };
  const flag = (x, y, col = B.green) => { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -70); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(50, -52 + Math.sin(performance.now() / 200) * 0); ctx.lineTo(0, -34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const clock = (x, y, r, t, col = B.gold) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#F5F2EA'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 6 - 1.57) * r * 0.7, Math.sin(t * 6 - 1.57) * r * 0.7); ctx.stroke(); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 0.5 - 1.57) * r * 0.45, Math.sin(t * 0.5 - 1.57) * r * 0.45); ctx.stroke(); ctx.restore(); };
  const steam = (x, y, t, n = 4) => { for (let i = 0; i < n; i++) { const k = ((t * 0.9 + i / n) % 1); ctx.save(); ctx.globalAlpha = (1 - k) * 0.85; ctx.fillStyle = '#F5F2EA'; ctx.beginPath(); ctx.arc(x + Math.sin(k * 7 + i) * 26 + (i - 1.5) * 34, y - k * 150, 16 + k * 22, 0, TAU); ctx.fill(); ctx.restore(); } };
  const countTo = (t, t0, dur, v, dec = 0) => (v * eo(clamp((t - t0) / dur))).toFixed(dec);
  const tick = (x, y, k) => { if (k <= 0) return; ctx.save(); ctx.strokeStyle = B.green; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 4 * Math.min(1, k * 2), y + 12 * Math.min(1, k * 2)); if (k > 0.5) ctx.lineTo(x - 4 + 22 * ((k - 0.5) * 2), y + 12 - 28 * ((k - 0.5) * 2)); ctx.stroke(); ctx.restore(); };
  const stamp = (x, y, s, t, t0, col = B.red, rot = -0.2) => withPop(x, y, popIn(t, t0, 0.22), rot, () => { ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(-290, -70, 580, 140); ctx.lineWidth = 4; ctx.strokeRect(-278, -58, 556, 116); txt(s, 0, 4, 78, col); });
  const sparks = (x, y, t0, t, n = 18, cols = [B.gold, B.teal, B.orange, B.white]) => { const k = (t - t0) / 0.9; if (k < 0 || k > 1) return;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + i * 0.37, sp = 260 + (i % 5) * 70, r = sp * eo(k); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = cols[i % cols.length];
      ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r + 180 * k * k); ctx.rotate(a + k * 6); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); } };
  const ring = (x, y, t0, t, col = B.teal) => { const k = (t - t0) / 0.55; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 60 + 260 * eo(k), 0, TAU); ctx.stroke(); ctx.restore(); };
  const chip = (x, y, s, col, fg = B.ink, size = 34) => { ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + 50; card(x - w / 2, y - size * 0.85, w, size * 1.7, col, size * 0.85); txt(s, x, y + 1, size, fg); };
  const pop = (t, w, x, y, rot, fn, dly = 0.1) => withPop(x, y, popIn(t, w - dly, 0.35), rot, fn);

  // ---------- extra graphics for this reel ----------
  const PH1 = PHONE(1);
  const phoneUI = (x, y, s, fn, glow = true) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#1B1D22'; ctx.beginPath(); ctx.roundRect(-150, -290, 300, 580, 42); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = '#0F1424'; ctx.beginPath(); ctx.roundRect(-134, -274, 268, 548, 30); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.roundRect(-134, -274, 268, 548, 30); ctx.clip(); fn(); ctx.restore();
    ctx.fillStyle = '#1B1D22'; ctx.beginPath(); ctx.roundRect(-40, -270, 80, 22, 11); ctx.fill(); ctx.restore(); };
  const pigeon = (x, y, s, t, peck = 0) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 58); ctx.lineTo(-6, 92); ctx.moveTo(26, 58); ctx.lineTo(26, 92); ctx.stroke();
    ctx.fillStyle = '#8D97B0'; ctx.beginPath(); ctx.ellipse(0, 20, 76, 54, -0.15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6F7A96'; ctx.beginPath(); ctx.ellipse(-26, 24, 44, 28, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-70, 10); ctx.lineTo(-118, 30); ctx.lineTo(-72, 40); ctx.closePath(); ctx.fillStyle = '#6F7A96'; ctx.fill(); ctx.stroke();
    const hx = 62 + peck * 26, hy = -34 + peck * 38; ctx.fillStyle = '#A8B1C8'; ctx.beginPath(); ctx.arc(hx, hy, 34, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2FD6A0'; ctx.beginPath(); ctx.arc(hx - 14, hy + 26, 16, 0.4, 2.6); ctx.fill();
    ctx.fillStyle = '#FF9A3D'; ctx.beginPath(); ctx.moveTo(hx + 28, hy - 6); ctx.lineTo(hx + 62, hy + 4 + peck * 2); ctx.lineTo(hx + 28, hy + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(hx + 10, hy - 8, 10, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + 13, hy - 8, 5, 0, TAU); ctx.fill(); ctx.restore(); };
  const pellet = (x, y, r = 12) => { ctx.fillStyle = B.gold; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); };
  const box = (x, y, w, h, t, peck, label) => { card(x, y, w, h, '#232B45', 34); txt(label, x + 28, y + 36, 26, '#8D97BA', 800, 'left'); ctx.fillStyle = '#3B4466'; ctx.fillRect(x + 18, y + h - 70, w - 36, 12);
    ctx.fillStyle = '#FF4D5E'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + w - 90, y + h * 0.42, 34, 0, TAU); ctx.fill(); ctx.stroke(); txt('KEY', x + w - 90, y + h * 0.42 + 2, 20, B.white, 900);
    pigeon(x + w * 0.38, y + h - 150, 0.95, t, peck); };
  const slot = (x, y, t, t0, tStop, res = ['7', '?', '7']) => { ctx.save(); ctx.translate(x, y); card(-260, -190, 520, 380, B.red, 46); ctx.fillStyle = '#10131F'; ctx.beginPath(); ctx.roundRect(-220, -130, 440, 190, 24); ctx.fill();
    for (let i = 0; i < 3; i++) { const stopT = tStop + i * 0.28, spinning = t < stopT; ctx.save(); ctx.beginPath(); ctx.roundRect(-210 + i * 145, -120, 130, 170, 16); ctx.clip(); ctx.fillStyle = '#F5F2EA'; ctx.fillRect(-210 + i * 145, -120, 130, 170);
      const syms = ['7', '?', '$', '7', '?', '$']; if (spinning) { const o = (t * 700 + i * 90) % 170; for (let r = -1; r < 3; r++) txt(syms[(r + i * 2 + 6) % 6], -145 + i * 145, -35 + r * 85 + o - 85, 100, i % 2 ? B.orange : B.red); } else txt(res[i], -145 + i * 145, -34, 120, res[i] === '?' ? B.orange : B.red); ctx.restore(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(240, -70); ctx.lineTo(300, -150 + 70 * (Math.sin(Math.min(1, Math.max(0, t - t0)) * 6) > 0.5 ? 1 : 0)); ctx.stroke(); ctx.fillStyle = B.gold; ctx.beginPath(); ctx.arc(300, -150, 22, 0, TAU); ctx.fill(); ctx.stroke();
    txt('SLOT MACHINE', 0, 120, 44, B.gold); ctx.restore(); };
  const notif = (x, y, w, label, sub, col, k = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.translate(x, y + (1 - k) * 30); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -34, w, 68, 18); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -18, 36, 36, 10); ctx.fill(); txt(label, -w / 2 + 66, -9, 22, B.white, 900, 'left'); txt(sub, -w / 2 + 66, 15, 19, 'rgba(255,255,255,0.75)', 700, 'left'); ctx.restore(); };
  const monkey = (x, y, r, t) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#9A6A43'; ctx.strokeStyle = INK; ctx.lineWidth = 6; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(s * r * 0.95, -r * 0.1, r * 0.34, 0, TAU); ctx.fill(); ctx.stroke(); }); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8C9A0'; ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 0.62, r * 0.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); [-1, 1].forEach((s) => { ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(s * r * 0.32, -r * 0.14, r * 0.17, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s * r * 0.32 + 3, -r * 0.12, r * 0.08, 0, TAU); ctx.fill(); });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-r * 0.1, r * 0.2, 4, 0, TAU); ctx.arc(r * 0.1, r * 0.2, 4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, r * 0.38, r * 0.2, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore(); };

  // ---------- shots ----------
  const TWO = [0, 1, 7, 10, 11];
  const SOLO = [[V3(0.1, 2.1, 1.5), V3(0.9, 2.0, 0.8)], [V3(1.7, 2.1, 1.5), V3(0.9, 2.0, 0.8)], [V3(0.9, 2.4, 2.0), V3(0.9, 1.9, 0.8)], [V3(0.2, 1.9, 1.2), V3(0.9, 2.0, 0.7)]];
  const CAMS = Array.from({ length: 12 }, (_, i) => TWO.includes(i)
    ? [V3(0.3 + (i % 2) * 0.5, 2.2, 2.6), V3(1.3 + (i % 3) * 0.1, 2.0, 1.7), V3(1.55, 1.6, -2.3), 50]
    : [SOLO[i % 4][0], SOLO[i % 4][1], V3(0.9, 1.6, -2.2), 36]);
  const LKS = (i, extra = {}) => ({ ...LK, fov: CAMS[i][3], ...extra });
  const mk = (i, id, note, st, over, snd = []) => { const lt0 = cut(i);
    add({ id, at: lt0, note, draw(lt, d, t, blit) { place(TWO.includes(i)); st(t, lt, d);
      const c = CAMS[i]; shoot(c[0], c[1], c[2], null, eio(clamp(lt / d)), LKS(i), 0.016, t);
      blit(); vignette(0.38); over(t, lt, d); } });
    cue(lt0 + 0.02, 'whoosh', { gain: 0.45 }); snd.forEach(([tt, ty, g]) => cue(tt, ty, { gain: g ?? 0.6 })); };
  const hamPh = (t, mood = 'worried', extra = {}) => ham.set({ mood, look: [-0.5, 0.4], blink: blink(t, 1), holdR: PH1, armR: [75, -70], ...extra });

  // 0 hook
  { const wn = Wd('nothing', 0), wc = Wd('checking', 0);
    mk(0, 'S01', 'hook: phone lock screen, tap rings, check counter, then NO NEW; thumbnail title first 0.7 s',
      (t) => { byte.set({ mood: 'sly', look: [0.6, 0], blink: blink(t), armR: [10, 8], talk: talk(t) * 0.6 }); hamPh(t, t > wn ? 'sad' : 'worried'); },
      (t, lt) => {
        const n = Math.min(9, Math.floor(Math.max(0, t - wc + 0.2) * 3.2) + 1); const empty = t > wn - 0.05;
        phoneUI(330, 440, 0.72, () => { txt('9:41', 0, -190, 84, B.white, 800); txt('Friday', 0, -125, 26, '#8D97BA', 700);
          const nk = popIn(t, wn, 0.3); if (!empty) { notif(0, -20, 238, 'Messages', '…', '#2E3A55', 1); ctx.fillStyle = '#10131F'; ctx.fillRect(-120, 40, 240, 6); } else { ctx.save(); ctx.globalAlpha = nk; txt('No new', 0, 0, 40, B.gold, 900); txt('notifications', 0, 44, 32, B.gold, 900); ctx.restore(); }
          ctx.save(); ctx.globalAlpha = (Math.sin(t * 13) > 0 ? 1 : 0.55); ctx.fillStyle = B.teal; ctx.beginPath(); ctx.arc(0, 200, 26, 0, TAU); ctx.fill(); ctx.restore(); });
        if (t > wc - 0.1) { const k = (t * 3.2) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = B.teal; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(330, 590, 20 + k * 80, 0, TAU); ctx.stroke(); ctx.restore(); }
        pop(t, wc, 760, 330, 0.08, () => { card(-220, -110, 440, 220, B.card, 40, B.teal); txt('CHECK', 0, -48, 46, B.teal); txt(`#${n}`, 0, 28, 100, B.white); }, 0.1);
        pop(t, wn, 760, 600, -0.1, () => chip(0, 0, 'nothing there 😶', B.gold, B.ink, 34), 0.05); sparks(330, 440, wn, t, 14, [B.gold, B.teal, B.white]);
        if (lt < 0.85) { const sl = lt < 0.6 ? 0 : eio((lt - 0.6) / 0.25) * 600; ctx.save(); ctx.translate(0, sl); card(60, 1010, 960, 250, '#0F1A3A', 40); txt('WHY YOU KEEP', 540, 1090, 66, B.white); txt('CHECKING', 540, 1155, 70, B.gold); txt('YOUR PHONE', 540, 1225, 66, B.orange); ctx.restore(); }
      }, [[wc, 'tock', 0.5], [wc + 0.3, 'tock', 0.5], [wc + 0.6, 'tock', 0.5], [wn, 'boing', 0.6]]); }

  // 1 not willpower, slot machine rule
  { const ww = Wd('willpower', 1), wl = Wd('slot', 1), wr = Wd('rule', 1);
    mk(1, 'S02', 'WEAK WILLPOWER struck out, slot machine reels spin and stop on ? ', (t) => { byte.set({ mood: 'proud', blink: blink(t), armR: [100, -10], talk: talk(t) * 0.7 }); hamPh(t, t > wl ? 'shock' : 'sad'); },
      (t, lt) => { pop(t, ww - 0.4, 540, 200, -0.06, () => { card(-340, -60, 680, 120, B.card, 40, B.red); txt('WEAK WILLPOWER', 0, 4, 66, B.white); const k = clamp((t - ww - 0.1) / 0.3); if (k > 0) { ctx.strokeStyle = B.red; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-320, 0); ctx.lineTo(-320 + 640 * k, 0); ctx.stroke(); } }, 0.1);
        pop(t, wl - 0.1, 540, 520, 0.05, () => slot(0, 0, t, wl, wl + 0.4, ['7', '?', '$']), 0.05); pop(t, wr, 540, 770, 0, () => chip(0, 0, 'a rule from the casino', B.teal, B.ink, 34), 0.05); sparks(540, 520, wl + 1.2, t, 16); ring(540, 520, wl + 0.4, t, B.red); },
      [[ww + 0.1, 'stamp', 0.6], [wl, 'whoosh', 0.5], [wl + 0.4, 'tock', 0.5], [wl + 0.68, 'tock', 0.5], [wl + 0.96, 'ding', 0.7]]); }

  // 2 Skinner pigeons
  { const wf = Wd('fifties', 2), ws = Wd('Skinner', 2), wp = Wd('pigeons', 2), wk = Wd('pecking', 2);
    mk(2, 'S03', 'Skinner box: pigeon pecks key, pellets drop; chip B. F. Skinner · 1950s', (t) => { byte.set({ mood: 'smug', look: [0.4, 0], blink: blink(t), armR: [85, -20], talk: talk(t) * 0.7 }); },
      (t, lt) => { pop(t, wf, 300, 190, -0.06, () => chip(0, 0, '1950s', B.gold, B.ink, 40), 0.05); pop(t, ws, 700, 190, 0.05, () => chip(0, 0, 'B. F. Skinner · psychologist', B.card, B.gold, 30), 0.05);
        pop(t, wp - 0.1, 540, 440, 0, () => { const pk = t > wk - 0.1 ? Math.max(0, Math.sin((t - wk) * 9)) : 0; box(-350, -250, 700, 500, t, pk, 'LAB BOX'); if (t > wk) for (let i = 0; i < 3; i++) { const k = ((t - wk) * 1.3 + i / 3) % 1; ctx.globalAlpha = 1 - k * k; pellet(60 + i * 40, 20 + k * 180, 12); ctx.globalAlpha = 1; } }, 0.05);
        pop(t, wk, 540, 760, 0, () => chip(0, 0, 'peck the key → get food', B.teal, B.ink, 34), 0.05); sparks(540, 440, wp, t, 12, [B.gold, B.white, B.teal]); },
      [[wp, 'pop', 0.6], [wk, 'tock', 0.5], [wk + 0.35, 'tock', 0.5], [wk + 0.7, 'tock', 0.5]]); }

  // 3 food every time, they quit fast
  { const we = Wd('every', 3), wq = Wd('quit', 3), wst = Wd('stopped', 3);
    mk(3, 'S04', 'peck row: food on every peck, then food stops and pecks fade; QUITS FAST', (t) => { byte.set({ mood: t > wq ? 'smug' : 'happy', look: [0.4, 0], blink: blink(t), armR: [90, -20], talk: talk(t) * 0.7 }); },
      (t, lt) => { pop(t, L(3) + 0.1, 540, 190, 0, () => chip(0, 0, 'food EVERY peck', B.green, B.ink, 40), 0.05);
        card(70, 270, 940, 330, 'rgba(20,26,46,0.94)', 36); txt('PECKS', 110, 310, 26, '#8D97BA', 800, 'left');
        for (let i = 0; i < 8; i++) { const ti = we + 0.15 + i * 0.22, k = clamp((t - ti) / 0.2), x = 140 + i * 108, quit = t > wst && i >= 5; if (k <= 0) continue; ctx.save(); ctx.translate(x, 400); ctx.scale(k, k); ctx.fillStyle = quit ? '#46506F' : B.teal; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); if (!quit && i < 5) { pellet(x, 500, 14 * k); } else if (i >= 5) stickyX(x, 500, 0.4 * k); }
        pop(t, wq, 540, 700, -0.1, () => { card(-300, -62, 600, 124, B.red, 44); txt('QUITS FAST', 0, 4, 78, B.white); }, 0.05); sparks(540, 700, wq, t, 14, [B.red, B.orange, B.white]); },
      [[we, 'pop', 0.5], [we + 0.4, 'plop', 0.4], [we + 0.8, 'plop', 0.4], [wq, 'stamp', 0.7]]); }

  // 4 at random
  { const wr = Wd('random', 4);
    mk(4, 'S05', 'dice + random reward pattern: pellet only after unpredictable pecks', (t) => { byte.set({ mood: 'sly', look: [0.5, -0.3], blink: blink(t), armL: [150, -150], talk: talk(t) * 0.6 }); },
      (t, lt) => { pop(t, wr - 0.3, 540, 230, 0, () => { card(-290, -80, 580, 160, B.gold, 50); txt('AT RANDOM', 0, 6, 88, B.ink); }, 0.1);
        const win = [2, 5, 6]; card(70, 400, 940, 300, 'rgba(20,26,46,0.94)', 36); txt('PECK #', 110, 434, 24, '#8D97BA', 800, 'left');
        for (let i = 0; i < 9; i++) { const ti = wr - 0.1 + i * 0.1, k = clamp((t - ti) / 0.18), x = 130 + i * 100; if (k <= 0) continue; ctx.save(); ctx.translate(x, 520); ctx.scale(k, k); ctx.fillStyle = win.includes(i) ? B.gold : '#3B4466'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 38, 0, TAU); ctx.fill(); ctx.stroke(); txt(win.includes(i) ? '🍬' : String(i + 1), 0, 4, win.includes(i) ? 38 : 34, B.white, 900); ctx.restore(); }
        pop(t, wr + 0.7, 540, 640, 0, () => chip(0, 0, "you never know which one pays", B.teal, B.ink, 30), 0.05);
        const dr = t > wr - 0.2 ? Math.sin(t * 8) * 0.3 : 0; ctx.save(); ctx.translate(900, 270); ctx.rotate(dr + 0.3); ctx.fillStyle = B.white; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-50, -50, 100, 100, 18); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; [[-22, -22], [22, 22], [0, 0], [-22, 22], [22, -22]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); }); ctx.restore(); },
      [[wr, 'boing', 0.6]]); }

  // 5 fastest, longest
  { const wf = Wd('fastest', 5), wl = Wd('longest', 5);
    mk(5, 'S06', 'two bars: random reward = highest rate + longest persistence', (t) => { byte.set({ mood: 'happy', blink: blink(t), armR: [100, -20], talk: talk(t) * 0.7 }); },
      (t, lt) => { card(70, 160, 940, 560, 'rgba(20,26,46,0.94)', 36); txt('RANDOM REWARD', 540, 205, 32, B.gold, 900);
        const bar = (y, label, col, k, big) => { txt(label, 110, y, 30, B.white, 800, 'left'); ctx.fillStyle = '#3B4466'; ctx.beginPath(); ctx.roundRect(110, y + 24, 820, 46, 23); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(110, y + 24, Math.max(14, 820 * big * eo(k)), 46, 23); ctx.fill(); };
        bar(260, 'SPEED of pecking', B.teal, clamp((t - wf + 0.1) / 0.8), 1); bar(400, 'KEEPS GOING for', B.orange, clamp((t - wl + 0.1) / 0.9), 1); bar(540, '(food every time)', '#6F7A96', clamp((t - wf + 0.1) / 0.8), 0.45);
        pop(t, wf, 800, 780, 0.1, () => chip(0, 0, 'FASTEST', B.teal, B.ink, 46), 0.05); pop(t, wl, 300, 780, -0.1, () => chip(0, 0, 'LONGEST', B.orange, B.ink, 46), 0.05); sparks(540, 400, wl, t, 16, [B.orange, B.teal, B.gold]); },
      [[wf, 'ding', 0.6], [wl, 'ding', 0.7]]); }

  // 6 monkeys dopamine 50/50
  { const wm = Wd('monkeys', 6), wd = Wd('dopamine', 6), wf = Wd('fifty', 6);
    mk(6, 'S07', 'monkey chip + dopamine curve peaking at 50% (fifty fifty maybe)', (t) => { byte.set({ mood: 'sly', look: [0.4, -0.2], blink: blink(t), armR: [100, -20], talk: talk(t) * 0.7 }); },
      (t, lt) => { pop(t, wm, 200, 220, -0.1, () => monkey(0, 0, 60, t), 0.05); pop(t, wm + 0.1, 470, 220, 0, () => chip(0, 0, 'Schultz lab · Science 2003', B.card, B.gold, 26), 0.05);
        pop(t, wd, 540, 520, 0, () => { card(-440, -240, 880, 450, 'rgba(20,26,46,0.95)', 36, B.teal); txt('DOPAMINE RAMP', 0, -196, 34, B.teal); const x0 = -380, x1 = 380, yb = 150, yt = -120; ctx.strokeStyle = '#6F7A96'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke();
          const k = clamp((t - wd - 0.2) / 1.2); ctx.strokeStyle = B.orange; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60, y = yb - (yb - yt) * (4 * u * (1 - u)); if (i === 0) ctx.moveTo(x0 + (x1 - x0) * u, y); else ctx.lineTo(x0 + (x1 - x0) * u, y); } ctx.stroke();
          txt('0%', x0, yb + 36, 26, '#8D97BA', 800); txt('100%', x1, yb + 36, 26, '#8D97BA', 800); txt('chance of reward  (simplified)', 0, yb + 36, 24, '#8D97BA', 700); if (t > wf - 0.1) { const a = popIn(t, wf - 0.1, 0.3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = B.gold; ctx.setLineDash([10, 10]); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, yb); ctx.lineTo(0, yt - 10); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = B.gold; ctx.beginPath(); ctx.arc(0, yt, 20, 0, TAU); ctx.fill(); ctx.restore(); txt('50 / 50', 130, yt + 6, 52, B.gold, 900, 'left'); } }, 0.1);
        sparks(540, 400, wf, t, 18, [B.gold, B.orange, B.white]); ring(540, 400, wf, t, B.gold); },
      [[wm, 'pop', 0.5], [wd, 'whoosh', 0.5], [wf, 'ding', 0.8]]); }

  // 7 your phone is that maybe
  { const wy = Wd('phone', 7), wm = Wd('maybe', 7);
    mk(7, 'S08', 'big phone with spinning ? reel lands on MAYBE', (t) => { byte.set({ mood: 'proud', blink: blink(t), armL: [100, -10], talk: talk(t) * 0.7 }); hamPh(t, 'worried'); },
      (t, lt) => { pop(t, wy - 0.1, 330, 450, -0.06, () => phoneUI(0, 0, 0.78, () => { txt('NEW?', 0, -150, 52, B.white, 900); ctx.fillStyle = '#F5F2EA'; ctx.beginPath(); ctx.roundRect(-100, -90, 200, 200, 22); ctx.fill(); const sp = t < wm; txt(sp ? ['?', '✉', '0', '?'][Math.floor(t * 14) % 4] : '?', 0, 12, 170, B.orange, 900); txt(t < wm ? '' : 'MAYBE', 0, 190, 44, B.gold, 900); }), 0.05);
        pop(t, wm, 760, 360, 0.1, () => { card(-240, -100, 480, 200, B.gold, 50); txt('MAYBE', 0, 6, 110, B.ink); }, 0.05); sparks(760, 360, wm, t, 18); ring(760, 360, wm, t, B.gold); waves(560, 450, t, B.orange); },
      [[wy, 'pop', 0.6], [wm, 'boing', 0.8]]); }

  // 8 sometimes a message, usually nothing
  { const wm = Wd('message', 8), wn = Wd('nothing', 8);
    mk(8, 'S09', 'notification stack: 1 green message among many empty pings', (t) => { byte.set({ mood: 'smug', look: [0.4, 0], blink: blink(t), armR: [90, -20], talk: talk(t) * 0.7 }); },
      (t, lt) => { const rows = [['', 'nothing', '#46506F'], ['', 'nothing', '#46506F'], ['Message', 'hey! 💬', B.green], ['', 'nothing', '#46506F'], ['', 'nothing', '#46506F']];
        rows.forEach(([a, b, c], i) => { const ti = i === 2 ? wm - 0.05 : (i < 2 ? L(8) + 0.1 + i * 0.2 : wn + 0.1 + (i - 3) * 0.25); notif(540, 240 + i * 100, 760, a || 'Check…', b === 'nothing' ? 'no new notifications' : b, c, clamp((t - ti) / 0.25)); });
        pop(t, wm, 880, 240 + 2 * 100, 0.15, () => chip(0, 0, '✔ yes!', B.green, B.ink, 34), 0.05); pop(t, wn, 540, 790, -0.06, () => { card(-290, -60, 580, 120, B.card, 40, B.gold); txt('usually… nothing', 0, 4, 54, B.gold); }, 0.05); sparks(540, 440, wm, t, 14, [B.green, B.gold, B.white]); },
      [[wm, 'ding', 0.8], [wn, 'plop', 0.5]]); }

  // 9 researchers: habitual, unconscious
  { const wr = Wd('researchers', 9), wh = Wd('habitual', 9), wu = Wd('unconscious', 9);
    mk(9, 'S10', 'autopilot cycle: pick up → unlock → look → lock, <15 s chip, Lancaster 2018', (t) => { byte.set({ mood: 'happy', look: [0.3, -0.3], blink: blink(t), armR: [110, -30], talk: talk(t) * 0.7 }); },
      (t, lt) => { pop(t, wr, 540, 180, 0, () => chip(0, 0, 'Lancaster University · 2018', B.card, B.gold, 30), 0.05);
        const steps = ['PICK UP', 'UNLOCK', 'LOOK', 'LOCK']; const cx = 540, cy = 470, R = 170; ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.restore();
        steps.forEach((s, i) => { const a = -Math.PI / 2 + i * TAU / 4, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, act = Math.floor(t * 2.2) % 4 === i; pop(t, wr + 0.1 + i * 0.15, x, y, 0, () => chip(0, 0, s, act ? B.gold : B.teal, B.ink, 26), 0); });
        const a2 = -Math.PI / 2 + ((t * 2.2) % 4) * TAU / 4; ctx.fillStyle = B.orange; ctx.beginPath(); ctx.arc(cx + Math.cos(a2) * R, cy + Math.sin(a2) * R, 14, 0, TAU); ctx.fill();
        pop(t, wh, 190, 740, -0.1, () => chip(0, 0, 'habitual', B.orange, B.ink, 46), 0.05); pop(t, wu, 800, 740, 0.1, () => chip(0, 0, 'unconscious', B.red, B.white, 46), 0.05);
        pop(t, wr + 0.5, 540, 470, 0, () => { txt('under', 0, -26, 28, '#8D97BA', 800); txt('15 s', 0, 24, 62, B.white); }, 0); ring(540, 470, wu, t, B.red); },
      [[wr, 'pop', 0.5], [wh, 'plop', 0.6], [wu, 'plop', 0.6]]); }

  // 10 ask yourself
  { const ww = Wd('waiting', 10), wm = Wd('maybe', 10);
    mk(10, 'S11', 'two choice cards: WAITING for something vs JUST THE MAYBE', (t) => { byte.set({ mood: 'happy', blink: blink(t), armR: [100, -20], talk: talk(t) * 0.7 }); hamPh(t, t > wm ? 'shock' : 'neutral'); },
      (t, lt) => { pop(t, L(10) + 0.1, 540, 180, 0, () => chip(0, 0, 'ask yourself…', B.card, B.white, 36), 0.05);
        [['WAITING', 'for something real', 300, B.teal, ww - 0.1], ['THE MAYBE', 'just the thrill', 780, B.orange, wm - 0.35]].forEach(([a, b, x, c, w0], i) => pop(t, w0, x, 450, i ? 0.08 : -0.08, () => { card(-200, -170, 400, 340, c, 40); ctx.fillStyle = INK; ctx.globalAlpha = 0.15; ctx.beginPath(); ctx.arc(0, -40, 74, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; if (i === 0) { txt('✉', 0, -34, 90, B.ink); } else txt('?', 0, -34, 120, B.ink); txt(a, 0, 76, 54, B.ink); txt(b, 0, 126, 26, B.ink, 800); }, 0));
        sparks(780, 450, wm, t, 14, [B.orange, B.gold]); ring(780, 450, wm, t, B.orange); pop(t, wm + 0.5, 540, 760, 0, () => chip(0, 0, 'which one is it?', B.gold, B.ink, 36), 0.05); },
      [[ww, 'plop', 0.5], [wm - 0.3, 'plop', 0.5], [wm, 'ding', 0.8]]); }

  // 11 CTA
  { const wc = Wd('comment', 11), wp = Wd('part', 11);
    mk(11, 'S12', 'COMMENT CHECKED card + counter of hands, PART 2 badge', (t) => { byte.set({ mood: 'happy', look: [0, 0], blink: blink(t), armL: [150, -20 + Math.sin(t * 10) * 20], talk: talk(t) * 0.5 }); hamPh(t, 'happy', { holdR: PH1, armR: [150, -20 + Math.sin(t * 9) * 20] }); },
      (t) => { pop(t, wc, 540, 300, -0.12, () => { card(-340, -100, 680, 200, B.orange, 100); txt('COMMENT', 0, -26, 76, B.ink); txt('CHECKED ✔', 0, 48, 56, B.ink, 900); }, 0.12);
        pop(t, wc + 0.7, 540, 520 + Math.sin(t * 4) * 8, 0.05, () => chip(0, 0, 'if you just checked your phone 📱', B.teal, B.ink, 32), 0);
        pop(t, wp, 540, 730, 0, () => { card(-250, -60, 500, 120, B.card, 60, B.teal); txt('PART 2 coming', 0, 4, 52, B.teal); }, 0.1); sparks(540, 300, wc, t); ring(540, 300, wc, t, B.gold); },
      [[wc, 'pop', 0.7], [wp, 'ding', 0.6]]); }

  // ---------- motion-graphics layer on every shot (Style v4) ----------
  const cuts = S.map((o) => o.at), TOTAL = L(11) + 3;
  const dots = (t) => { for (let i = 0; i < 14; i++) { const x = (i * 173 + t * (18 + (i % 4) * 9)) % 1140 - 30, y = 1880 - ((t * (40 + (i % 5) * 14) + i * 137) % 1900); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = [B.teal, B.gold, B.white][i % 3]; ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); } };
  const hud = (t) => { dots(t);
    const pk = clamp(t / TOTAL); ctx.fillStyle = 'rgba(11,16,32,0.35)'; ctx.fillRect(0, 0, 1080, 12); ctx.fillStyle = B.teal; ctx.fillRect(0, 0, 1080 * pk, 12); ctx.fillStyle = B.gold; ctx.fillRect(1080 * pk - 14, 0, 14, 12);
    ctx.save(); ctx.globalAlpha = 0.85; chip(540, 1800, '@psychobytesdaily', 'rgba(11,16,32,0.75)', B.white, 26); ctx.restore();
    const c = cuts.filter((x) => x <= t).pop() ?? 0, k = (t - c) / 0.14; if (c > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); } };
  S.forEach((o) => { const f = o.draw; o.draw = function (lt, d, t, blit) { f.call(this, lt, d, t, blit); hud(t); }; });

  return { shots: S, cues: CUES };
}
