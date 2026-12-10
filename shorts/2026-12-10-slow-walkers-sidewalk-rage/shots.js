// WHY SLOW WALKERS MAKE YOU SO ANGRY — sidewalk rage. PsychoBytes STYLE v4: Dr. Byte in his psychology clinic + motion-graphics layer.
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
  ham: { body: '#E8743B', pattern: 'plain', hat: 'cap', hatCol: '#1F2A44', neck: 'none' },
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

  // ---------- shots ----------
  const TWO = [0, 5, 7, 11, 12];
  const SOLO = [[V3(0.1, 2.1, 1.5), V3(0.9, 2.0, 0.8)], [V3(1.7, 2.1, 1.5), V3(0.9, 2.0, 0.8)], [V3(0.9, 2.4, 2.0), V3(0.9, 1.9, 0.8)], [V3(0.2, 1.9, 1.2), V3(0.9, 2.0, 0.7)]];
  const CAMS = Array.from({ length: 13 }, (_, i) => TWO.includes(i)
    ? [V3(0.3 + (i % 2) * 0.5, 2.2, 2.6), V3(1.3 + (i % 3) * 0.1, 2.0, 1.7), V3(1.55, 1.6, -2.3), 50]
    : [SOLO[i % 4][0], SOLO[i % 4][1], V3(0.9, 1.6, -2.2), 36]);
  const LKS = (i, extra = {}) => ({ ...LK, fov: CAMS[i][3], ...extra });
  const mk = (i, id, note, st, over, snd = []) => { const lt0 = cut(i);
    add({ id, at: lt0, note, draw(lt, d, t, blit) { place(TWO.includes(i)); st(t, lt, d);
      const c = CAMS[i]; shoot(c[0], c[1], c[2], null, eio(clamp(lt / d)), LKS(i), 0.016, t);
      blit(); vignette(0.38); over(t, lt, d); } });
    cue(lt0 + 0.02, 'whoosh', { gain: 0.45 }); snd.forEach(([tt, ty, g]) => cue(tt, ty, { gain: g ?? 0.6 })); };

  // 0 hook: Hamza stuck behind a slow walker
  { const w = Wd('furious', 0), ws = Wd('slow', 0);
    mk(0, 'S01', 'hook: Hamza fuming, lane graphic with stuck fast dot + RAGE meter, thumbnail title first 0.7 s',
      (t) => { byte.set({ mood: 'sly', look: [0.6, 0], blink: blink(t), armR: [10, 8], talk: talk(t) * 0.6 }); ham.set({ mood: t > w - 0.1 ? 'angry' : 'worried', blink: blink(t, 1), legs: 'walk', phase: t * 5, bob: Math.abs(Math.sin(t * 5)) * 6, sweat: 0 }); },
      (t, lt) => {
        laneBG(70, 150, 940, 330); const sx = 520 + lt * 26, fx = Math.min(sx - 170, 160 + lt * 150) + (lt > 1.0 ? Math.sin(t * 40) * 4 : 0);
        AV(sx, 330, 44, B.orange, 'neutral', 1, t * 3); txt('slow', sx, 250, 30, B.orange, 900); AV(fx, 330, 44, B.teal, t > w - 0.1 ? 'angry' : 'neutral', 1, t * 8); txt('you', fx, 250, 30, B.teal, 900);
        if (t > w - 0.1) steam(fx, 270, t, 3);
        const k = t > ws ? clamp((t - ws) / (w - ws + 0.5)) : 0; card(70, 500, 940, 96, 'rgba(20,26,46,0.92)', 30); txt('RAGE', 130, 548, 38, B.white, 900, 'left');
        ctx.fillStyle = '#3B4466'; ctx.beginPath(); ctx.roundRect(260, 524, 600, 48, 24); ctx.fill(); const g = ctx.createLinearGradient(260, 0, 860, 0); g.addColorStop(0, B.green); g.addColorStop(0.55, B.gold); g.addColorStop(1, B.red); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(260, 524, Math.max(10, 600 * eo(k)), 48, 24); ctx.fill();
        txt(`${Math.round(100 * eo(k))}%`, 940, 548, 38, B.gold, 900, 'right'); sparks(540, 560, w, t, 16, [B.red, B.orange, B.gold]); ring(sx - 100, 330, w - 0.05, t, B.red);
        if (lt < 0.85) { const sl = lt < 0.6 ? 0 : eio((lt - 0.6) / 0.25) * 600; ctx.save(); ctx.translate(0, sl); card(60, 1010, 960, 250, '#0F1A3A', 40); txt('WHY SLOW WALKERS', 540, 1090, 66, B.white); txt('MAKE YOU', 540, 1155, 66, B.gold); txt('FURIOUS', 540, 1225, 70, B.orange); ctx.restore(); }
      }, [[w - 0.1, 'boing', 0.6]]); }

  // 1 sidewalk rage
  { const w = Wd('rage', 1);
    mk(1, 'S02', 'SIDEWALK RAGE card with steam; = road rage, on foot', (t) => { byte.set({ mood: 'proud', blink: blink(t), armR: [100, -10], talk: talk(t) * 0.7 }); ham.set({ mood: 'angry', blink: blink(t, 1), sweat: 0 }); },
      (t) => { pop(t, w, 540, 330, -0.15, () => { card(-380, -120, 760, 240, B.red, 40); txt('SIDEWALK', 0, -52, 92, B.white); txt('RAGE', 0, 48, 108, B.gold); }, 0.3); steam(540, 190, t, 5);
        pop(t, w + 0.5, 540, 560, 0.1, () => chip(0, 0, '= road rage, on foot', B.teal, B.ink, 40), 0); sparks(540, 330, w, t); ring(540, 330, w - 0.05, t, B.red);
        pop(t, L(1) + 0.2, 150, 700, -0.3, () => { ctx.fillStyle = B.gold; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(10, -50); ctx.lineTo(-30, 8); ctx.lineTo(0, 8); ctx.lineTo(-10, 50); ctx.lineTo(34, -12); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill(); ctx.stroke(); }, 0); },
      [[w - 0.1, 'stamp', 0.6]]); }

  // 2 the scale
  { const w = Wd('scale', 2), items = ['Dirty looks', 'Muttering', 'Not giving way', 'Walking too close', 'Cutting back in too soon'];
    mk(2, 'S03', 'scale clipboard: 15 questions counter + 5 items tick; researcher chip', (t) => { byte.set({ mood: 'smug', look: [0.4, 0], blink: blink(t), armR: [80, -20], talk: talk(t) * 0.6 }); ham.set({ mood: 'sly', blink: blink(t, 1) }); },
      (t, lt, d) => { pop(t, Wd('researcher', 2), 540, 190, 0, () => chip(0, 0, 'Prof. Leon James · Univ. of Hawaii', B.gold, B.ink, 32), 0.1);
        pop(t, w, 540, 450, 0, () => { card(-430, -240, 860, 560, 'rgba(20,26,46,0.94)', 36, B.teal); txt('PEDESTRIAN AGGRESSIVENESS SCALE', 0, -190, 36, B.gold); txt(`${countTo(t, w, 0.7, 15)} questions`, 0, -138, 34, B.teal, 800);
          items.forEach((s, i) => { const k = clamp((t - (w + 0.45 + i * 0.42)) / 0.35), y = -70 + i * 72; if (t > w + 0.3) { ctx.globalAlpha = 0.5 + 0.5 * clamp(k * 3); txt(s, -330, y, 42, B.white, 800, 'left'); ctx.globalAlpha = 1; ctx.strokeStyle = B.teal; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-400, y - 22, 44, 44, 8); ctx.stroke(); tick(-378, y, k); } }); }, 0.3);
        ring(540, 450, w - 0.05, t, B.teal); },
      [[w + 0.5, 'tock', 0.5], [w + 0.92, 'tock', 0.5], [w + 1.34, 'tock', 0.5], [w + 1.76, 'tock', 0.5], [w + 2.18, 'tock', 0.5]]); }

  // 3 why?
  { const w = Wd('why', 3);
    mk(3, 'S04', 'big WHY? card, floating question marks, thinking dots', (t) => { byte.set({ mood: 'sly', look: [-0.4, -0.6], blink: blink(t), armL: [150, -150], talk: talk(t) * 0.4 }); ham.set({ mood: 'worried', blink: blink(t, 1) }); },
      (t) => { pop(t, w, 540, 330, 0.1, () => { card(-300, -130, 600, 260, B.gold, 50); txt('WHY?', 0, 8, 170, B.ink); }, 0.1);
        [[170, 560, 0.2], [880, 520, 0.9], [300, 180, 1.6], [820, 190, 2.3]].forEach(([x, y, o], i) => pop(t, w + 0.15 + i * 0.13, x, y + Math.sin(t * 3 + o) * 14, i % 2 ? 0.3 : -0.3, () => { ctx.fillStyle = B.teal; ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); txt('?', 0, 4, 74, B.ink); }, 0));
        sparks(540, 330, w, t, 14); for (let i = 0; i < 3; i++) { ctx.fillStyle = B.white; ctx.globalAlpha = 0.4 + 0.6 * (Math.sin(t * 6 - i) > 0 ? 1 : 0.3); ctx.beginPath(); ctx.arc(480 + i * 60, 640, 14, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } },
      [[w, 'boing', 0.6]]); }

  // 4 footpath like a road
  { const wf = Wd('footpath', 4), wr = Wd('road', 4), wu = Wd('unwritten', 4);
    mk(4, 'S05', 'road vs footpath top graphic + unwritten rules checklist', (t) => { byte.set({ mood: 'happy', look: [0.5, 0.2], blink: blink(t), armR: [95, -15], talk: talk(t) * 0.6 }); ham.set({ mood: 'neutral', blink: blink(t, 1) }); },
      (t, lt) => { pop(t, wf, 300, 300, 0, () => { card(-240, -150, 480, 300, '#2C3350', 28); ctx.fillStyle = '#3B4466'; ctx.fillRect(-240, 60, 480, 90); ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 4; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-240 + i * 80, 60); ctx.lineTo(-240 + i * 80, 150); ctx.stroke(); }
          txt('FOOTPATH', 0, -118, 28, '#8D97BA', 800); for (let i = 0; i < 3; i++) AV(-170 + ((lt * 90 + i * 150) % 420), 20, 30, [B.teal, B.orange, B.gold][i], 'neutral', 1, t * 8); }, 0.1);
        pop(t, wr, 780, 300, 0, () => { card(-240, -150, 480, 300, '#2A2F3F', 28); ctx.fillStyle = '#4A5068'; ctx.fillRect(-240, 40, 480, 110); ctx.fillStyle = B.white; for (let i = 0; i < 6; i++) ctx.fillRect(-230 + i * 80 + ((t * 80) % 80) * 0, 92, 46, 8);
          txt('ROAD', 0, -118, 28, '#8D97BA', 800); for (let i = 0; i < 3; i++) { const x = -200 + ((lt * 150 + i * 160) % 440); ctx.fillStyle = [B.red, B.teal, B.gold][i]; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x - 40, 52, 80, 40, 12); ctx.fill(); ctx.stroke(); } }, 0.1);
        pop(t, wr + 0.1, 540, 300, 0, () => { ctx.fillStyle = B.gold; ctx.font = '900 80px Inter'; ctx.textAlign = 'center'; ctx.fillText('=', 0, 28); }, 0);
        pop(t, wu, 540, 640, 0, () => { card(-400, -62, 800, 124, B.card, 40, B.gold); txt('UNWRITTEN RULES', 0, 4, 66, B.gold); }, 0.1);
        ['Keep moving', 'Keep to your side', "Don't stop dead"].forEach((s, i) => pop(t, wu + 0.6 + i * 0.5, 130 + i * 410 - (i === 2 ? 0 : 0), 780, 0, () => { chip(0, 0, s, B.teal, B.ink, 28); }, 0));
        sparks(540, 640, wu, t, 12, [B.gold, B.white]); },
      [[wu, 'pop', 0.6], [wu + 0.6, 'plop', 0.4], [wu + 1.1, 'plop', 0.4], [wu + 1.6, 'plop', 0.4]]); }

  // 5 someone stops dead
  { const ws = Wd('stops', 5), wb = Wd('break', 5);
    mk(5, 'S06', 'slow dot stops dead, fast dot slams into it, RULE BROKEN stamp', (t) => { const hit = t > ws + 0.3; byte.set({ mood: 'shock', blink: blink(t), armR: [60, 10] }); ham.set({ mood: hit ? 'shock' : 'angry', blink: blink(t, 1), lean: hit ? -10 : 0, squash: hit ? 0.12 * Math.max(0, 1 - (t - ws - 0.3) * 3) : 0 }); },
      (t, lt) => { laneBG(70, 150, 940, 330); const stopX = 640, sx = Math.min(stopX, 380 + lt * 70), hit = t > ws + 0.3; const fx = hit ? stopX - 110 - 14 * Math.max(0, 1 - (t - ws - 0.3) * 4) : Math.min(stopX - 100, 150 + lt * 110);
        AV(sx, 330, 46, B.orange, 'neutral', 1, t * (sx < stopX ? 4 : 0)); AV(fx, 330, 46, B.teal, hit ? 'shock' : 'angry', 1, hit ? 0 : t * 9);
        if (t > ws) { pop(t, ws, stopX, 235, 0, () => { card(-70, -34, 140, 68, B.red, 20); txt('STOP', 0, 2, 40, B.white); }, 0.05); }
        if (hit) { ring(stopX - 55, 330, ws + 0.3, t, B.orange); sparks(stopX - 55, 330, ws + 0.3, t, 12, [B.gold, B.orange]); stickyX(stopX, 420, 0.8 + 0.2 * Math.sin(t * 10)); }
        stamp(540, 620, 'RULE BROKEN', t, wb, B.red, -0.15); pop(t, wb + 0.5, 540, 760, 0, () => chip(0, 0, 'Brain: "that is not allowed!"', B.gold, B.ink, 32), 0); },
      [[ws + 0.3, 'stamp', 0.7], [wb, 'boing', 0.5]]); }

  // 6 hurry + anger narrows focus
  { const wh = Wd('hurry', 6), wn = Wd('narrows', 6), wf = Wd('focus', 6);
    mk(6, 'S07', 'clock + tunnel-vision circle shrinking onto the goal flag', (t) => { byte.set({ mood: 'sly', look: [0.4, 0], blink: blink(t), armR: [100, -20], talk: talk(t) * 0.7 }); ham.set({ mood: 'angry', blink: blink(t, 1), legs: 'walk', phase: t * 7, bob: Math.abs(Math.sin(t * 7)) * 6 }); },
      (t) => { const k = clamp((t - wn) / 0.9), r = lerp(330, 70, eio(k)); ctx.save(); card(160, 150, 760, 560, '#2C3350', 36); ctx.beginPath(); ctx.roundRect(160, 150, 760, 560, 36); ctx.clip();
        [[250, 250], [840, 260], [300, 640], [860, 620]].forEach(([x, y], i) => { ctx.fillStyle = ['#46506F', '#53607F', '#46506F', '#53607F'][i]; ctx.beginPath(); ctx.arc(x, y, 40 + i * 6, 0, TAU); ctx.fill(); });
        flag(540, 480, B.green); txt('GOAL', 540, 520, 34, B.white, 900); AV(540 + Math.sin(t * 2) * 6, 580, 40, B.orange, 'neutral', 0, t * 3);
        ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.beginPath(); ctx.rect(160, 150, 760, 560); ctx.arc(540, 520, r, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); ctx.strokeStyle = B.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, 520, r, 0, TAU); ctx.stroke();
        pop(t, wh, 270, 220, 0, () => { clock(0, 0, 60, t); }, 0.1); pop(t, wh + 0.2, 280, 330, 0, () => chip(0, 0, 'LATE', B.red, B.white, 30), 0);
        pop(t, wn, 810, 220, 0.15, () => chip(0, 0, 'tunnel vision', B.red, B.white, 34), 0.1);
        pop(t, wf, 540, 770, 0, () => chip(0, 0, 'anger = laser-like focus · Prof. S. Preston', B.teal, B.ink, 28), 0.05); },
      [[wn, 'whoosh', 0.6], [wh, 'tock', 0.5]]); }

  // 7 person becomes a barrier
  { const wb = Wd('barrier', 7), wp = Wd('person', 7);
    mk(7, 'S08', 'slow person turns into a brick wall between you and the goal', (t) => { byte.set({ mood: 'proud', blink: blink(t), armL: [100, -10], talk: talk(t) * 0.7 }); ham.set({ mood: 'angry', blink: blink(t, 1) }); },
      (t, lt) => { laneBG(70, 150, 940, 330); flag(900, 400, B.green); AV(190, 330, 44, B.teal, 'angry', 1, 0); const k = clamp((t - wb + 0.1) / 0.35);
        if (k < 1) AV(560, 330, 46 * (1 - eo(k) * 0.3), B.orange, 'neutral', 0, t * 3);
        if (k > 0) { const n = 12; for (let i = 0; i < n; i++) { const kk = clamp(k * 1.6 - i * 0.06); if (kk <= 0) continue; const col = i % 2, row = Math.floor(i / 2) % 3, cx = 520 + (i % 2) * 70 + (Math.floor(i / 6) % 2) * 0, bx = 500 + (i % 2) * 90, by = 400 - Math.floor(i / 2) * 52 + (1 - eo(kk)) * -120; ctx.save(); ctx.globalAlpha = kk; ctx.fillStyle = i % 3 === 0 ? '#C85A3A' : '#D8694A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(bx, by, 86, 46, 6); ctx.fill(); ctx.stroke(); ctx.restore(); } }
        pop(t, wp, 540, 600, 0, () => chip(0, 0, 'a human', B.orange, B.ink, 38), 0.05); pop(t, wb, 540, 700, 0.1, () => { card(-300, -60, 600, 120, B.red, 40); txt('BARRIER', 0, 4, 80, B.white); }, 0.05); sparks(560, 400, wb, t, 14, [B.orange, B.gold, '#D8694A']); ring(560, 380, wb, t, B.red); },
      [[wb, 'stamp', 0.7]]); }

  // 8 speed is cultural
  { const wc = Wd('cultural', 8);
    mk(8, 'S09', 'pace-of-life globe with pins + 32-city counter', (t) => { byte.set({ mood: 'happy', look: [0.3, -0.3], blink: blink(t), armR: [130, -30], talk: talk(t) * 0.7 }); ham.set({ mood: 'neutral', blink: blink(t, 1) }); },
      (t) => { const gx = 330, gy = 400; pop(t, L(8) + 0.05, gx, gy, 0, () => { ctx.fillStyle = '#2C6DB0'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 148, 0, TAU); ctx.clip(); ctx.fillStyle = '#4BA86A'; const o = (t * 40) % 300;
          [[-100, -40, 90, 60], [40, -70, 80, 90], [60, 40, 90, 50], [-60, 70, 60, 50]].forEach(([x, y, w, h]) => { for (const sh of [-300, 0, 300]) { ctx.beginPath(); ctx.ellipse(x - o + sh, y, w / 2, h / 2, 0, 0, TAU); ctx.fill(); } }); ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 150, 60, 0, 0, TAU); ctx.stroke(); }, 0);
        [[-60, -60, B.red], [50, -10, B.gold], [-10, 70, B.orange]].forEach(([x, y, c], i) => pop(t, wc + 0.2 + i * 0.25, gx + x, gy + y - 20, 0, () => { ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -16, 18, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(0, 22); ctx.lineTo(10, -4); ctx.fill(); }, 0));
        pop(t, wc, 760, 320, 0.1, () => { card(-220, -100, 440, 200, B.card, 36, B.gold); txt('PACE OF LIFE', 0, -42, 44, B.gold); txt(`${countTo(t, wc, 0.8, 32)} cities`, 0, 36, 70, B.white); }, 0.1);
        pop(t, wc + 0.7, 760, 520, -0.1, () => chip(0, 0, 'walking speed tested', B.teal, B.ink, 32), 0); ring(330, 400, wc, t, B.gold); },
      [[wc, 'pop', 0.6]]); }

  // 9 Singapore 10.55 s
  const track = (y, label, col, t, t0, T10, dur, who) => { card(70, y, 940, 150, 'rgba(20,26,46,0.94)', 30); txt(label, 100, y + 38, 34, col, 900, 'left'); txt('0 ft', 110, y + 120, 24, '#8D97BA', 700, 'left'); txt('60 ft', 960, y + 120, 24, '#8D97BA', 700, 'right');
    ctx.fillStyle = '#3B4466'; ctx.beginPath(); ctx.roundRect(100, y + 78, 860, 10, 5); ctx.fill(); const k = clamp((t - t0) / dur); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(100, y + 78, 860 * k, 10, 5); ctx.fill();
    AV(120 + 820 * eo(k * 0 + k), y + 46, 28, col, k >= 1 ? 'happy' : 'neutral', 1, t * 10 * (k < 1)); txt(`${(T10 * k).toFixed(2)} s`, 540, y + 118, 36, B.white, 900, 'center'); if (k >= 1) { ctx.fillStyle = B.green; ctx.beginPath(); ctx.arc(900, y + 38, 0, 0, TAU); ctx.fill(); } };
  { const ws = Wd('singapore', 9), wt = Wd('ten', 9), we = Wd('seconds', 9), wsf = Wd('sixty', 9);
    mk(9, 'S10', 'Singapore 60 ft track with runner + stopwatch counting to 10.55 s', (t) => { byte.set({ mood: 'smug', look: [0.3, 0], blink: blink(t), armR: [90, -20], talk: talk(t) * 0.7 }); ham.set({ mood: 'neutral', blink: blink(t, 1) }); },
      (t, lt) => { pop(t, L(9) + 0.1, 540, 190, 0, () => chip(0, 0, '2007 · University of Hertfordshire / British Council', B.card, B.gold, 24), 0);
        if (t > ws - 0.1) track(250, 'SINGAPORE', B.teal, t, ws + 0.1, 10.55, Wd('half', 9) - ws + 0.15);
        pop(t, wsf, 280, 560, 0, () => chip(0, 0, '60 feet', B.gold, B.ink, 40), 0.05); pop(t, we, 790, 560, 0.1, () => chip(0, 0, 'fastest of 32 cities', B.green, B.ink, 34), 0.05); sparks(540, 330, we, t, 16, [B.teal, B.green, B.gold]); },
      [[ws, 'ding', 0.5], [we, 'ding', 0.8]]); }

  // 10 New Yorkers 12 s
  { const wn = Wd('new', 10), wt = Wd('twelve', 10);
    mk(10, 'S11', 'two tracks: Singapore 10.55 finished, New York runs to 12 s, +1.5 s', (t) => { byte.set({ mood: 'sly', look: [0.4, 0], blink: blink(t), armL: [60, -30], armR: [100, -20] }); ham.set({ mood: 'shock', blink: blink(t, 1) }); },
      (t, lt, d) => { track(190, 'SINGAPORE', B.teal, 99, 0, 10.55, 1); track(370, 'NEW YORK', B.orange, t, wn, 12, Le(10) - wn + 0.2); pop(t, wt, 540, 610, 0.1, () => { card(-250, -60, 500, 120, B.gold, 40); txt('+1.5 seconds', 0, 4, 62, B.ink); }, 0.1); sparks(540, 610, wt, t, 12, [B.gold, B.orange]); },
      [[wt, 'plop', 0.6]]); }

  // 11 slow or late?
  { const wsl = Wd('slow', 11), wl = Wd('late', 11), wb = Wd('blocks', 11);
    mk(11, 'S12', 'two choice cards: SLOW? vs LATE? — LATE wins', (t) => { byte.set({ mood: 'happy', blink: blink(t), armR: [100, -20], talk: talk(t) * 0.7 }); ham.set({ mood: t > wl ? 'sad' : 'angry', blink: blink(t, 1), sweat: t > wl ? 1 : 0 }); },
      (t) => { const win = t > wl + 0.15; pop(t, wb, 540, 190, 0, () => chip(0, 0, 'someone blocks you…', B.card, B.white, 34), 0.1);
        [['SLOW?', 300, B.orange, 'them'], ['LATE?', 780, B.teal, 'me']].forEach(([s, x, c, who], i) => pop(t, i ? wl - 0.35 : wsl - 0.1, x, 440, i ? 0.08 : -0.08, () => { const dimk = (i === 0 && win) ? 0.35 : 1; ctx.globalAlpha = dimk; card(-200, -170, 400, 340, c, 40); if (i === 0) { ctx.fillStyle = '#7A5A2E'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, -20, 90, 66, 0, Math.PI, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6FB36F'; ctx.beginPath(); ctx.ellipse(90, 16, 40, 22, 0, 0, TAU); ctx.fill(); ctx.stroke(); } else clock(0, -40, 70, t, B.red);
          txt(s, 0, 110, 70, B.ink); txt(who === 'them' ? 'is it them' : 'is it me', 0, 160, 28, B.ink, 800); ctx.globalAlpha = 1; if (i === 1 && win) { ctx.strokeStyle = B.green; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-212, -182, 424, 364, 46); ctx.stroke(); } }, 0));
        if (win) { sparks(780, 440, wl + 0.15, t, 16, [B.green, B.teal, B.gold]); ring(780, 440, wl + 0.15, t, B.green); } pop(t, Wd('just', 11), 540, 720, 0, () => chip(0, 0, '(be honest)', B.gold, B.ink, 36), 0.05); },
      [[wsl, 'plop', 0.5], [wl - 0.3, 'plop', 0.5], [wl + 0.15, 'ding', 0.8]]); }

  // 12 CTA
  { const wc = Wd('comment', 12), wp = Wd('part', 12);
    mk(12, 'S13', 'camera pulls back; COMMENT FAST or SLOW, PART 2 badge + follow', (t) => { byte.set({ mood: 'happy', look: [0, 0], blink: blink(t), armL: [150, -20 + Math.sin(t * 10) * 20], talk: talk(t) * 0.5 }); ham.set({ mood: 'happy', blink: blink(t, 1), armR: [150, -20 + Math.sin(t * 9) * 20] }); },
      (t) => { pop(t, wc, 540, 300, -0.12, () => { card(-340, -100, 680, 200, B.orange, 100); txt('COMMENT', 0, -26, 76, B.ink); txt('FAST  or  SLOW', 0, 48, 52, B.ink, 800); }, 0.12);
        pop(t, wc + 0.7, 300, 560 + Math.sin(t * 4) * 8, -0.1, () => chip(0, 0, 'FAST', B.teal, B.ink, 54), 0); pop(t, wc + 0.9, 780, 560 + Math.cos(t * 4) * 8, 0.1, () => chip(0, 0, 'SLOW', B.gold, B.ink, 54), 0);
        pop(t, wp, 540, 730, 0, () => { card(-250, -60, 500, 120, B.card, 60, B.teal); txt('PART 2 coming', 0, 4, 52, B.teal); }, 0.1); sparks(540, 300, wc, t); ring(540, 300, wc, t, B.gold); },
      [[wc, 'pop', 0.7], [wp, 'ding', 0.6]]); }

  // ---------- motion-graphics layer on every shot (Style v4) ----------
  const cuts = S.map((o) => o.at), TOTAL = L(12) + 3;
  const dots = (t) => { for (let i = 0; i < 14; i++) { const x = (i * 173 + t * (18 + (i % 4) * 9)) % 1140 - 30, y = 1880 - ((t * (40 + (i % 5) * 14) + i * 137) % 1900); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = [B.teal, B.gold, B.white][i % 3]; ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); } };
  const hud = (t) => { dots(t);
    const pk = clamp(t / TOTAL); ctx.fillStyle = 'rgba(11,16,32,0.35)'; ctx.fillRect(0, 0, 1080, 12); ctx.fillStyle = B.teal; ctx.fillRect(0, 0, 1080 * pk, 12); ctx.fillStyle = B.gold; ctx.fillRect(1080 * pk - 14, 0, 14, 12);
    ctx.save(); ctx.globalAlpha = 0.85; chip(540, 1800, '@psychobytesdaily', 'rgba(11,16,32,0.75)', B.white, 26); ctx.restore();
    const c = cuts.filter((x) => x <= t).pop() ?? 0, k = (t - c) / 0.14; if (c > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); } };
  S.forEach((o) => { const f = o.draw; o.draw = function (lt, d, t, blit) { f.call(this, lt, d, t, blit); hud(t); }; });

  return { shots: S, cues: CUES };
}
