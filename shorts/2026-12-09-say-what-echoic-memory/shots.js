// WHY YOU SAY 'WHAT?' THEN ANSWER — echoic memory. PsychoBytes Style v4 (Dr. Byte clinic).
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
  const place = () => { byte.at(0.9, 0, -2.0); clerk.at(2.75, 0, -2.7); };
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

  // 0 hook
  { const w1 = Wd('what', 0), w2 = Wd('answered', 0);
    shot(0, 'S01', 'receptionist asks; Dr. Byte on his phone says WHAT? then answers', (t) => {
      byte.set({ mood: t < w2 ? 'neutral' : 'happy', look: t < w1 ? [0.4, 0.7] : [0.6, 0], blink: blink(t), holdR: PHONE(1), armR: [70, -60], talk: t > w1 - 0.1 && t < w1 + 0.4 ? talk(t) : 0 });
      clerk.set({ mood: 'smug', blink: blink(t, 1), talk: t < w1 - 0.1 ? talk(t) : 0 }); }, 'wide', (t) => {
      withPop(800, 420, popIn(t, 0.25, 0.3), 0.2, () => bubble(0, 0, 'Coffee?', B.white, B.ink, 54, -1));
      withPop(330, 560, popIn(t, w1 - 0.08, 0.3), -0.25, () => bubble(0, 0, 'WHAT?', B.orange, B.ink, 80, 1));
      withPop(330, 760, popIn(t, w2 - 0.05, 0.3), 0, () => bubble(0, 0, '...yes please', B.teal, B.ink, 46, 1));
      const k = clamp(1 - (t - 0.8) / 0.3); if (k > 0) { ctx.save(); ctx.translate(0, -(1 - k) * 700); ctx.fillStyle = '#0D1630'; ctx.fillRect(0, 0, 1080, 640);
        txt("YOU SAY 'WHAT?'", 540, 200, 96, B.white); txt('THEN ANSWER?', 540, 330, 96, B.gold); txt("HERE'S WHY", 540, 460, 84, B.orange); ctx.restore(); }
    }, [[w1 - 0.1, 'boing', 0.6], [w2 - 0.05, 'ding', 0.6]]); }
  // 1 everyone
  { const w = Wd('everyone', 1);
    shot(1, 'S02', 'row of little heads, each pops a WHAT? bubble', (t) => { byte.set({ mood: 'smug', blink: blink(t), talk: talk(t) * 0.6, armL: [140, -40] }); clerk.set({ mood: 'happy' }); }, 'med', (t) => {
      for (let i = 0; i < 5; i++) { const x = 140 + i * 200, k = popIn(t, w - 0.3 + i * 0.09, 0.3); withPop(x, 470, k, 0, () => { ctx.fillStyle = B.white; ctx.strokeStyle = B.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = B.ink; ctx.beginPath(); ctx.arc(-17, -6, 7, 0, TAU); ctx.arc(17, -6, 7, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, 24, 10, 0, TAU); ctx.fill(); });
        withPop(x, 340, popIn(t, w - 0.1 + i * 0.09, 0.25), 0, () => bubble(0, 0, 'WHAT?', [B.orange, B.gold, B.teal][i % 3], B.ink, 32, 0)); }
    }, [[w - 0.2, 'pop', 0.5]]); }
  // 2 not slow / not genius
  { const ws = Wd('slow', 2), wg = Wd('genius', 2);
    shot(2, 'S03', 'two stamped myth cards: SLOW? and GENIUS? both crossed', (t) => { byte.set({ mood: 'sly', blink: blink(t), talk: talk(t) * 0.5, armR: [120, -90 + Math.sin(t * 9) * 15] }); clerk.set({ mood: 'neutral' }); }, 'orbit', (t) => {
      withPop(300, 380, popIn(t, ws - 0.15, 0.3), -0.2, () => { card(-200, -80, 400, 160, B.card, 30, B.red); txt('SLOW?', 0, 4, 70, B.white); });
      withPop(780, 380, popIn(t, wg - 0.15, 0.3), 0.2, () => { card(-220, -80, 440, 160, B.card, 30, B.red); txt('GENIUS?', 0, 4, 70, B.gold); });
      stamp(300, 380, 'MYTH', B.red, t, ws + 0.25, -0.18); stamp(780, 380, 'MYTH', B.red, t, wg + 0.2, 0.14);
    }, [[ws + 0.25, 'stamp', 0.6], [wg + 0.2, 'stamp', 0.6]]); }
  // 3 what's happening
  { const w = Wd('actually', 3);
    shot(3, 'S04', 'Dr. Byte points up; WHAT IS ACTUALLY HAPPENING title with brain', (t) => { byte.set({ mood: 'happy', look: [0, -0.5], blink: blink(t), armR: [160, -120], talk: talk(t) * 0.5 }); clerk.set({ mood: 'neutral' }); }, 'two', (t) => {
      withPop(540, 360, popIn(t, w - 0.2, 0.35), 0.15, () => { card(-380, -100, 760, 200, B.gold, 100); txt("WHAT'S REALLY", 0, -28, 62, B.ink); txt('HAPPENING', 0, 42, 62, B.ink); });
      withPop(540, 640, popIn(t, w + 0.1, 0.35), 0, () => brain(0, 0, 0.6 + 0.03 * Math.sin(t * 6)));
    }, [[w - 0.15, 'ding', 0.5]]); }
  // 4 recorder
  { const wr = Wd('recorder', 4), we = Wd('echoic', 4);
    shot(4, 'S05', 'brain with a REC dot; label ECHOIC MEMORY', (t) => { byte.set({ mood: 'happy', blink: blink(t), armL: [150, -150], talk: talk(t) * 0.5 }); clerk.set({ mood: 'neutral' }); }, 'close', (t) => {
      dim(0.25); withPop(540, 470, popIn(t, cut(4) + 0.05, 0.35), 0, () => brain(0, 0, 1.15, t > wr - 0.1 ? 0.6 + 0.4 * Math.sin(t * 10) : 0));
      withPop(540, 760, popIn(t, we - 0.1, 0.35), -0.15, () => { card(-340, -60, 680, 120, B.teal, 60); txt('ECHOIC MEMORY', 0, 3, 62, B.ink); });
    }, [[wr - 0.1, 'tock', 0.6], [we - 0.1, 'pop', 0.6]]); }
  // 5 3-4 seconds
  { const w3 = Wd('three', 5), ws = Wd('seconds', 5);
    shot(5, 'S06', 'big timer ring fills 0 to 4 s; 3-4 SECONDS chip', (t) => { byte.set({ mood: 'happy', blink: blink(t), talk: talk(t) * 0.5, armR: [110, -40] }); clerk.set({ mood: 'neutral' }); }, 'pan', (t) => {
      dim(0.3); const f = clamp((t - cut(5) - 0.2) / 2.6); withPop(540, 480, popIn(t, cut(5) + 0.05, 0.35), 0, () => { card(-230, -230, 460, 460, 'rgba(14,20,40,0.9)', 230); timer(0, 0, 175, f, (f * 4).toFixed(1) + 's'); });
      wave(540, 800, 620, 90, t, B.teal);
      withPop(540, 960, popIn(t, w3 - 0.1, 0.35), 0, () => { card(-260, -55, 520, 110, B.gold, 55); txt('3–4 SECONDS', 0, 3, 56, B.ink); });
    }, [[w3 - 0.1, 'ding', 0.6]]); }
  // 6 busy scrolling, words come in
  { const wb = Wd('busy', 6), wsc = Wd('scrolling', 6), wi = Wd('come', 6);
    shot(6, 'S07', 'receptionist talks, sound arcs fly toward an ear icon; Byte scrolls', (t) => { byte.set({ mood: 'neutral', look: [0.4, 0.8], blink: blink(t), holdR: PHONE(1), armR: [70, -60] }); clerk.set({ mood: 'happy', talk: talk(t) }); }, 'two', (t) => {
      withPop(250, 470, popIn(t, cut(6) + 0.05, 0.3), 0, () => ear(0, 0, 1.1));
      if (t > wi - 0.6) soundIn(900, 470, 330, 470, t, B.teal);
      withPop(800, 300, popIn(t, wb - 0.1, 0.3), 0.2, () => chip(0, 0, 'BUSY', B.orange, B.ink, 44));
      withPop(780, 640, popIn(t, wsc - 0.1, 0.3), -0.2, () => { card(-110, -170, 220, 340, '#1B1D22', 34, '#3A3F4A'); ctx.save(); ctx.beginPath(); ctx.roundRect(-92, -150, 184, 300, 22); ctx.clip(); ctx.fillStyle = '#DFF7F4'; ctx.fillRect(-92, -150, 184, 300);
        for (let i = 0; i < 5; i++) { const y = ((i * 90 - t * 260) % 450 + 450) % 450 - 170; ctx.fillStyle = [B.orange, B.teal, B.gold][i % 3]; ctx.beginPath(); ctx.roundRect(-76, y, 152, 70, 12); ctx.fill(); } ctx.restore(); });
    }, [[wb - 0.1, 'pop', 0.4], [wi - 0.3, 'whoosh', 0.4]]); }
  // 7 attention elsewhere
  { const wa = Wd('attention', 7), we = Wd('else', 7);
    shot(7, 'S08', 'attention meter: 100% PHONE, 0% EARS; ear icon dims', (t) => { byte.set({ mood: 'neutral', look: [0.4, 0.8], blink: blink(t), holdR: PHONE(1), armR: [70, -60] }); clerk.set({ mood: 'neutral', talk: talk(t) * 0.4 }); }, 'close', (t) => {
      dim(0.25); withPop(540, 360, popIn(t, wa - 0.15, 0.35), 0, () => { card(-400, -150, 800, 300, 'rgba(14,20,40,0.92)', 30, B.teal); txt('ATTENTION', 0, -95, 44, B.gold);
        const k = clamp((t - wa) / 0.8); [['PHONE', 1, B.orange], ['EARS', 0.05, B.teal]].forEach(([l, v, c], i) => { const y = -20 + i * 90; txt(l, -360, y, 40, B.white, 900, 'left');
          ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(-160, y - 24, 520, 48, 24); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-160, y - 24, Math.max(48, 520 * v * k), 48, 24); ctx.fill(); }); });
      withPop(540, 680, popIn(t, we - 0.1, 0.3), 0, () => ear(0, 0, 0.9, 1));
    }, [[wa - 0.1, 'whoosh', 0.4], [we - 0.1, 'boing', 0.4]]); }
  // 8 autopilot WHAT?
  { const ww = Wd('what', 8), wa = Wd('autopilot', 8);
    shot(8, 'S09', 'huge WHAT? bubble from Dr. Byte; AUTOPILOT chip with blinking light', (t) => { byte.set({ mood: 'worried', blink: blink(t), holdR: PHONE(1), armR: [70, -60], talk: t > ww - 0.1 && t < ww + 0.4 ? talk(t) : 0 }); clerk.set({ mood: 'neutral' }); }, 'med', (t) => {
      withPop(540, 400, popIn(t, ww - 0.1, 0.3), -0.2, () => bubble(0, 0, 'WHAT?', B.orange, B.ink, 120, 0));
      withPop(540, 660, popIn(t, wa - 0.1, 0.3), 0, () => { card(-250, -55, 500, 110, B.card, 55, B.gold); ctx.fillStyle = Math.sin(t * 14) > 0 ? B.red : '#5A2030'; ctx.beginPath(); ctx.arc(-190, 0, 18, 0, TAU); ctx.fill(); txt('AUTOPILOT', 30, 3, 54, B.gold); });
    }, [[ww - 0.1, 'boing', 0.7], [wa - 0.1, 'tock', 0.5]]); }
  // 9 replay
  { const wr = Wd('replay', 9);
    shot(9, 'S10', 'brain rewinds the recording: waveform runs backwards with a replay arrow', (t) => { byte.set({ mood: 'neutral', look: [0, -0.4], blink: blink(t), holdR: PHONE(1), armR: [70, -60] }); clerk.set({ mood: 'neutral' }); }, 'orbit', (t) => {
      dim(0.3); withPop(540, 420, popIn(t, cut(9) + 0.05, 0.35), 0, () => brain(0, 0, 0.8, 1));
      withPop(540, 720, popIn(t, wr - 0.15, 0.3), 0, () => { card(-360, -80, 720, 160, 'rgba(14,20,40,0.92)', 40, B.teal); wave(60, 0, 480, 100, t, B.teal, 1);
        ctx.save(); ctx.translate(-270, 0); ctx.rotate(-t * 6); ctx.strokeStyle = B.gold; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 44, 0.4, TAU - 0.4); ctx.stroke();
        ctx.fillStyle = B.gold; ctx.beginPath(); ctx.moveTo(44 * Math.cos(0.4) + 18, 44 * Math.sin(0.4)); ctx.lineTo(44 * Math.cos(0.4) - 18, 44 * Math.sin(0.4)); ctx.lineTo(44 * Math.cos(0.4), 44 * Math.sin(0.4) + 26); ctx.fill(); ctx.restore(); });
      withPop(540, 900, popIn(t, wr + 0.1, 0.3), 0, () => chip(0, 0, '◀◀ REPLAY', B.gold, B.ink, 44));
    }, [[wr - 0.1, 'whoosh', 0.6]]); }
  // 10 understood
  { const wu = Wd('understood', 10);
    shot(10, 'S11', 'lightbulb + GOT IT; Dr. Byte happy, answers', (t) => { const ok = t > wu - 0.1; byte.set({ mood: ok ? 'happy' : 'neutral', blink: blink(t), holdR: PHONE(1), armR: [70, -60], talk: ok ? talk(t) * 0.5 : 0 }); clerk.set({ mood: ok ? 'happy' : 'neutral' }); }, 'two', (t) => {
      withPop(540, 360, popIn(t, wu - 0.15, 0.35), 0, () => { const g = 0.6 + 0.4 * Math.sin(t * 9); ctx.save(); ctx.globalAlpha = 0.35 * g; ctx.fillStyle = B.gold; ctx.beginPath(); ctx.arc(0, -10, 150, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = B.gold; ctx.strokeStyle = B.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -30, 80, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9AA3B5'; ctx.fillRect(-36, 48, 72, 50); ctx.strokeRect(-36, 48, 72, 50); });
      withPop(540, 620, popIn(t, wu + 0.15, 0.3), 0.2, () => { card(-200, -60, 400, 120, B.green, 60); txt('GOT IT', 30, 3, 62, B.ink); badge('ok', -130, 2, 34); });
    }, [[wu - 0.1, 'ding', 0.8]]); }
  // 11 Neisser 1967
  { const wn = Wd('nyser', 11), wy = Wd('nineteen', 11);
    shot(11, 'S12', 'research card: Ulric Neisser named echoic memory, 1967 (book icon)', (t) => { byte.set({ mood: 'smug', blink: blink(t), armL: [150, -150], talk: talk(t) * 0.4 }); clerk.set({ mood: 'neutral' }); }, 'pan', (t) => {
      dim(0.3); withPop(540, 420, popIn(t, wn - 0.2, 0.35), 0, () => { card(-400, -170, 800, 340, '#F5F2EA', 30); ctx.fillStyle = '#2B3A66'; ctx.beginPath(); ctx.roundRect(-360, -120, 170, 230, 10); ctx.fill(); ctx.fillStyle = B.gold; ctx.fillRect(-340, -80, 130, 14); ctx.fillRect(-340, -50, 90, 10);
        txt('Ulric Neisser', 60, -70, 58, B.ink); txt('Cognitive Psychology', 60, -4, 36, '#3A4766', 800); txt('named "echoic memory"', 60, 50, 34, '#3A4766', 700); });
      withPop(540, 690, popIn(t, wy - 0.05, 0.3), -0.2, () => { card(-140, -60, 280, 120, B.orange, 60); txt('1967', 0, 3, 72, B.ink); });
    }, [[wn - 0.15, 'pop', 0.5], [wy, 'stamp', 0.5]]); }
  // 12 wait 2 seconds
  { const ww = Wd('wait', 12), wq = Wd('what', 12);
    shot(12, 'S13', 'WAIT 2 SECONDS: countdown ring 2..0 with a stop hand, then WHAT? crossed', (t) => { byte.set({ mood: 'happy', blink: blink(t), armR: [150, -10], talk: talk(t) * 0.5 }); clerk.set({ mood: 'happy' }); }, 'med', (t) => {
      const f = clamp((t - ww) / 2); withPop(540, 420, popIn(t, ww - 0.15, 0.35), 0, () => { card(-200, -200, 400, 400, 'rgba(14,20,40,0.9)', 200); timer(0, 0, 150, 1 - f, Math.max(0, 2 - f * 2).toFixed(1)); });
      withPop(540, 700, popIn(t, ww, 0.3), 0, () => { card(-260, -55, 520, 110, B.teal, 55); txt('WAIT 2 SECONDS', 0, 3, 50, B.ink); });
      if (t > wq - 0.1) { withPop(840, 260, popIn(t, wq - 0.1, 0.25), 0.2, () => bubble(0, 0, 'WHAT?', B.orange, B.ink, 44, 0)); stamp(840, 260, 'X', B.red, t, wq + 0.15, 0); }
    }, [[ww - 0.1, 'tock', 0.6], [wq + 0.15, 'stamp', 0.5]]); }
  // 13 CTA
  { const wc = Wd('comment', 13);
    shot(13, 'S14', 'camera pulls back; Dr. Byte waves; COMMENT WHAT + FOLLOW', (t) => { byte.set({ mood: 'happy', blink: blink(t), armL: [150, -20 + Math.sin(t * 10) * 20], talk: talk(t) * 0.5 }); clerk.set({ mood: 'happy', armR: [150, -20 + Math.sin(t * 9 + 1) * 20] }); }, 'back', (t) => {
      withPop(540, 340, popIn(t, wc - 0.12, 0.4), -0.2, () => { card(-340, -100, 680, 200, B.orange, 100); txt('COMMENT', 0, -26, 72, B.ink); txt('"WHAT" if you do', 0, 46, 44, B.ink, 800); });
      withPop(540, 560, popIn(t, wc + 0.6, 0.4), 0, () => { card(-220, -55, 440, 110, 'rgba(14,20,40,0.92)', 55, B.teal); txt('FOLLOW for more', 0, 2, 44, B.teal); });
    }, [[wc - 0.1, 'pop', 0.6]]); }

  // ---------- extra motion graphics on every shot (Style v4) ----------
  const cuts = S.map((o) => o.at), TOTAL = L(13) + 3;
  const sparks = (x, y, t0, t, n = 18, cols = [B.gold, B.teal, B.orange, B.white]) => { const k = (t - t0) / 0.9; if (k < 0 || k > 1) return;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + i * 0.37, sp = 260 + (i % 5) * 70, r = sp * eo(k); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = cols[i % cols.length];
      ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r + 180 * k * k); ctx.rotate(a + k * 6); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); } };
  const ring = (x, y, t0, t, col = B.teal) => { const k = (t - t0) / 0.55; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 60 + 260 * eo(k), 0, TAU); ctx.stroke(); ctx.restore(); };
  const EXTRA = {
    S01: (t) => { ring(330, 560, Wd('what', 0) - 0.1, t, B.orange); },
    S04: (t) => { sparks(540, 360, Wd('actually', 3), t); },
    S05: (t) => { ring(540, 760, Wd('echoic', 4) - 0.05, t, B.teal); },
    S06: (t) => { sparks(540, 960, Wd('three', 5), t, 14); },
    S09: (t) => { ring(540, 400, Wd('what', 8) - 0.1, t, B.orange); },
    S11: (t) => { sparks(540, 360, Wd('understood', 10), t, 22); ring(540, 360, Wd('understood', 10) - 0.05, t, B.gold); },
    S12: (t) => { ring(540, 690, Wd('nineteen', 11), t, B.orange); },
    S14: (t) => { const w = Wd('comment', 13); sparks(540, 340, w, t); const b = popIn(t, w + 0.9, 0.35);
      withPop(860, 560, b, 0.4, () => { ctx.rotate(Math.sin(t * 18) * 0.25 * clamp(1 - (t - w - 0.9) / 1.2)); ctx.fillStyle = B.gold; ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-40, -50, 0, -50); ctx.quadraticCurveTo(40, -50, 40, 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 40, 12, 0, TAU); ctx.fill(); ctx.stroke(); }); },
  };
  const dots = (t) => { for (let i = 0; i < 14; i++) { const x = (i * 173 + t * (18 + (i % 4) * 9)) % 1140 - 30, y = 1880 - ((t * (40 + (i % 5) * 14) + i * 137) % 1900); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = [B.teal, B.gold, B.white][i % 3]; ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); } };
  const hud = (t) => { dots(t);
    const pk = clamp(t / TOTAL); ctx.fillStyle = 'rgba(11,16,32,0.35)'; ctx.fillRect(0, 0, 1080, 12); ctx.fillStyle = B.teal; ctx.fillRect(0, 0, 1080 * pk, 12); ctx.fillStyle = B.gold; ctx.fillRect(1080 * pk - 14, 0, 14, 12);
    ctx.save(); ctx.globalAlpha = 0.85; chip(540, 1800, '@psychobytesdaily', 'rgba(11,16,32,0.75)', B.white, 26); ctx.restore();
    const c = cuts.filter((x) => x <= t).pop() ?? 0, k = (t - c) / 0.14; if (c > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); } };
  S.forEach((o) => { const f = o.draw; o.draw = function (lt, d, t, blit) { f.call(this, lt, d, t, blit); if (EXTRA[o.id]) EXTRA[o.id](t); hud(t); }; });

  return { shots: S, cues: CUES };
}
