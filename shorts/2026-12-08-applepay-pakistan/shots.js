// APPLE PAY IS LIVE IN PAKISTAN — which banks work (facts as of 8 Dec 2026). PsychoBytes Style v2 + Reference 2 look.
// Sets: a warm evening shop with a counter + card terminal (hero), Byte holding a phone; graphics carry the bank list.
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

const BANKS = [
  { n: 'Faysal Bank', c: 'Debit · Noor · Prepaid', k: 'ok', line: 4 },
  { n: 'UBL', c: 'Visa + Mastercard debit', k: 'ok', line: 5 },
  { n: 'Allied Bank', c: 'Visa debit', k: 'ok', line: 6 },
  { n: 'Easypaisa', c: 'All Visa cards (incl. virtual)', k: 'ok', line: 7 },
  { n: 'JazzCash', c: 'Mastercard debit · virtual too', k: 'ok', line: 8 },
  { n: 'Meezan Bank', c: 'Debit cards (users report)', k: 'ok', line: 9 },
  { n: 'HBL', c: 'Rumored — not confirmed', k: 'maybe', line: 10 },
  { n: 'PayPak cards', c: 'Not supported (yet)', k: 'no', line: 11 },
];
function bankList(t, upto, focus) {
  const x0 = 70, y0 = 300, rowH = 112, w = 940;
  card(x0 - 20, y0 - 110, w + 40, 100 + rowH * (upto + 1), 'rgba(20,26,46,0.92)', 30);
  txt('APPLE PAY · PAKISTAN', x0 + 10, y0 - 62, 40, B.gold, 900, 'left'); txt('as of 8 Dec 2026', x0 + w - 10, y0 - 62, 28, '#AEB6CC', 700, 'right');
  for (let i = 0; i <= upto && i < BANKS.length; i++) {
    const b = BANKS[i], st = L(b.line) - 0.05, k = i < upto ? 1 : popIn(t, st, 0.35), y = y0 + i * rowH;
    if (k <= 0) continue; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.translate(lerp(-80, 0, Math.min(1, k)), 0);
    if (i === focus) { ctx.fillStyle = 'rgba(255,138,61,0.16)'; ctx.beginPath(); ctx.roundRect(x0 - 6, y, w + 12, rowH - 12, 22); ctx.fill(); ctx.strokeStyle = B.orange; ctx.lineWidth = 4; ctx.stroke(); }
    badge(b.k, x0 + 50, y + rowH / 2 - 6, 32); txt(b.n, x0 + 105, y + 36, 46, B.white, 900, 'left'); txt(b.c, x0 + 105, y + 78, 30, b.k === 'ok' ? '#9FE8DF' : b.k === 'maybe' ? B.gold : '#FF9AA4', 700, 'left'); ctx.restore();
  }
}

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
  const m = (c) => WD.mat({ color: c });
  const term = new THREE.Group(); term.position.set(1.75, 1.18, -2.2); SH.scene.add(term);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.4), m('#22252C')); tb.position.y = 0.05; tb.rotation.y = 0.3; term.add(tb);
  const tscr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: '#0E1A1A', emissive: '#19D3C5', emissiveIntensity: 0.6 })); tscr.position.set(0, 0.11, -0.06); tscr.rotation.y = 0.3; term.add(tscr);
  
  const byte = person('byte'), clerk = person('clerk'); SH.scene.add(byte.group); SH.scene.add(clerk.group);
  const place = () => { byte.at(0.9, 0, -2.0); clerk.at(2.75, 0, -2.7); };
  const P = [byte, clerk];
  const shoot = (from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = from.clone().lerp(to, k); p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;
    cam.position.copy(p); const tgt = at2 ? at.clone().lerp(at2, k) : at; cam.lookAt(tgt); P.forEach((q) => q.face(cam));
    E.render(SH.scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const term_ = (col, i) => { tscr.material.emissive.set(col); tscr.material.emissiveIntensity = i; };

  { const st = cut(0), wl = Wd('lyve', 0);
    add({ id: 'S01', at: st, note: 'warm evening shop, Byte at the counter with his phone; NOW LIVE IN PAKISTAN badge', draw(lt, d, t, blit) {
      place(); term_('#19D3C5', 0.6); byte.set({ mood: 'happy', look: [0.3, 0], blink: blink(t), holdR: PHONE(0), armR: [70, -60] }); clerk.set({ mood: 'smug', blink: blink(t, 1) });
      shoot(V3(-0.6, 2.4, 3.2), V3(0.2, 2.0, 0.6), V3(1.3, 1.5, -2.6), null, eio(clamp(lt / d)), { ...LK, fov: 40 }, 0.02, t);
      blit(); vignette(0.45);
      withPop(540, 330, popIn(t, wl - 0.15, 0.4), -0.2, () => { card(-330, -95, 660, 190, B.card, 95, B.green); const p = 0.6 + 0.4 * Math.sin(t * 8);
        ctx.fillStyle = B.green; ctx.globalAlpha = p; ctx.beginPath(); ctx.arc(-250, -18, 18, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; txt('NOW LIVE', 20, -20, 78, B.white); txt('in Pakistan · 8 Dec 2026', 20, 48, 34, B.gold, 800); });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.5 }); cue(wl - 0.1, 'ding', { gain: 0.8 }); }

  { const st = cut(1), wi = Wd('iphone', 1);
    add({ id: 'S02', at: st, note: 'close on the terminal: Byte taps his phone, contactless waves, PAID check pops', draw(lt, d, t, blit) {
      place(); const done = t > wi; term_(done ? '#2BD47D' : '#19D3C5', done ? 2.2 : 0.8);
      byte.set({ mood: done ? 'happy' : 'neutral', look: [0.8, 0.6], blink: blink(t), holdR: PHONE(done ? 1 : 0), armR: [100, -10] }); clerk.set({ mood: done ? 'happy' : 'neutral' });
      shoot(V3(-0.7, 1.95, 1.0), V3(-0.25, 1.8, 0.35), V3(1.4, 1.3, -2.2), null, eo(clamp(lt / d)), { ...LK, fov: 36 }, 0.012, t);
      blit(); vignette(0.4); waves(620, 900, t);
      withPop(540, 340, popIn(t, wi - 0.1, 0.35), 0.3, () => { card(-200, -80, 400, 160, B.green, 80); txt('PAID', 30, 4, 84, B.ink); badge('ok', -125, 2, 40); });
    } });
    cue(st, 'whoosh'); cue(wi - 0.05, 'ding', { gain: 0.9 }); }

  { const st = cut(2), wc = Wd('catch', 2);
    add({ id: 'S03', at: st, note: 'Byte worried; red NOT EVERY CARD WORKS card shakes', draw(lt, d, t, blit) {
      place(); term_('#FF4D5E', 1.4); byte.set({ mood: 'worried', blink: blink(t), sweat: 1, holdR: PHONE(0), armR: [70, -60] }); clerk.set({ mood: 'worried' });
      shoot(V3(-0.6, 2.05, 1.3), V3(-0.3, 2.0, 0.8), V3(0.9, 1.6, -2.1), null, eio(clamp(lt / d)), { ...LK, fov: 36 }, 0.015, t);
      blit(); vignette(0.5);
      withPop(540, 360, popIn(t, wc - 0.1, 0.35), -0.3, () => { const sh = Math.sin(t * 40) * 6 * clamp(1 - (t - wc) / 0.6); ctx.translate(sh, 0);
        card(-330, -110, 660, 220, B.red, 30); txt('NOT EVERY', 60, -36, 66, B.white); txt('CARD WORKS', 60, 40, 66, B.white);
        ctx.fillStyle = '#F5F2EA'; ctx.beginPath(); ctx.roundRect(-300, -36, 110, 72, 10); ctx.fill(); ctx.fillStyle = B.gold; ctx.fillRect(-285, -18, 28, 20); });
    } });
    cue(st, 'whoosh'); cue(wc - 0.05, 'stamp', { gain: 0.6 }); }

  { const st = cut(3), wb = Wd('banks', 3);
    add({ id: 'S04', at: st, note: 'Byte scratching head, camera orbits; WHICH BANKS? title card', draw(lt, d, t, blit) {
      place(); term_('#19D3C5', 0.6); byte.set({ mood: 'sly', look: [-0.4, -0.6], blink: blink(t), armL: [150, -150], holdR: PHONE(0) }); clerk.set({ mood: 'neutral' });
      shoot(V3(-1.6, 2.2, 0.8), V3(-0.4, 2.0, 0.2), V3(1.0, 1.6, -2.4), null, eio(clamp(lt / d)), { ...LK, fov: 40 }, 0.012, t);
      blit(); vignette(0.45);
      withPop(540, 360, popIn(t, wb - 0.15, 0.4), 0.2, () => { card(-300, -90, 600, 180, B.gold, 90); txt('WHICH BANKS?', 0, 4, 72, B.ink); });
    } });
    cue(st, 'whoosh'); cue(wb - 0.1, 'boing', { gain: 0.5 }); }

  const listShot = (line, id, mood) => {
    const st = cut(line), idx = BANKS.findIndex((b) => b.line === line);
    add({ id, at: st, note: `bank list adds ${BANKS[idx].n} (${BANKS[idx].c})`, draw(lt, d, t, blit) {
      place(); term_(BANKS[idx].k === 'ok' ? '#2BD47D' : BANKS[idx].k === 'maybe' ? '#FFC94A' : '#FF4D5E', 1.4);
      byte.set({ mood, blink: blink(t), holdR: PHONE(BANKS[idx].k === 'ok' ? 1 : 0), armR: [70, -60] }); clerk.set({ mood: 'neutral' });
      const k = clamp((t - cut(4)) / (L(12) - cut(4)));
      shoot(V3(-0.9 + k * 1.4, 2.1, 1.3 - k * 0.9), V3(-0.9 + k * 1.4, 2.1, 1.3 - k * 0.9), V3(1.2, 1.5, -2.5), null, 0, { ...LK, fov: 40, aperture: 0.004, maxblur: 0.02 }, 0, t);
      blit(); dim(0.35); bankList(t, idx, idx);
    } });
    cue(st + 0.02, BANKS[idx].k === 'ok' ? 'pop' : BANKS[idx].k === 'maybe' ? 'boing' : 'stamp', { gain: 0.5 });
  };
  [[4, 'S05', 'happy'], [5, 'S06', 'happy'], [6, 'S07', 'happy'], [7, 'S08', 'happy'], [8, 'S09', 'happy'], [9, 'S10', 'smug'], [10, 'S11', 'sly'], [11, 'S12', 'worried']].forEach((a) => listShot(...a));

  { const st = cut(12), ws = [Wd('wallet', 12), Wd('plus', 12), Wd('scan', 12)];
    add({ id: 'S13', at: st, note: 'three step cards: 1 Open Wallet, 2 Tap +, 3 Scan your card', draw(lt, d, t, blit) {
      place(); term_('#19D3C5', 0.6); byte.set({ mood: 'happy', look: [0.6, 0.6], blink: blink(t), holdR: PHONE(1), armR: [100, -40] }); clerk.set({ mood: 'neutral' });
      shoot(V3(-0.4, 2.1, 0.8), V3(-0.1, 2.0, 0.3), V3(0.9, 1.5, -2.3), null, eio(clamp(lt / d)), { ...LK, fov: 36 }, 0.012, t);
      blit(); vignette(0.4);
      ['Open Wallet', 'Tap  +', 'Scan your card'].forEach((s, i) => withPop(540, 240 + i * 150, popIn(t, ws[i] - 0.12, 0.35), 0, () => {
        card(-330, -58, 660, 116, i === 2 ? B.orange : B.card, 58, i === 2 ? null : B.teal); ctx.fillStyle = B.teal; ctx.beginPath(); ctx.arc(-262, 0, 36, 0, TAU); ctx.fill();
        txt(String(i + 1), -262, 2, 44, B.ink); txt(s, 30, 2, 54, i === 2 ? B.ink : B.white); }));
    } });
    cue(st, 'whoosh'); ws.forEach((w) => cue(w - 0.1, 'plop', { gain: 0.45 })); }

  { const st = cut(13), wd = Wd('double', 13), wt = Wd('tap', 13);
    add({ id: 'S14', at: st, note: 'big phone graphic: side button pulses twice, then tap and a check', draw(lt, d, t, blit) {
      place(); const done = t > wt; term_(done ? '#2BD47D' : '#19D3C5', done ? 2.2 : 0.8);
      byte.set({ mood: done ? 'happy' : 'neutral', blink: blink(t), holdR: PHONE(done ? 1 : 0), armR: [100, -10] }); clerk.set({ mood: done ? 'happy' : 'neutral' });
      shoot(V3(-0.6, 1.95, 0.9), V3(-0.2, 1.85, 0.3), V3(1.3, 1.35, -2.2), null, eio(clamp(lt / d)), { ...LK, fov: 36 }, 0.01, t);
      blit(); dim(0.3);
      withPop(540, 560, popIn(t, st + 0.05, 0.35), 0, () => { card(-150, -300, 300, 600, '#1B1D22', 50, '#3A3F4A'); ctx.fillStyle = '#DFF7F4'; ctx.beginPath(); ctx.roundRect(-128, -278, 256, 556, 36); ctx.fill();
        ctx.fillStyle = B.ink; ctx.beginPath(); ctx.roundRect(-100, -150, 200, 126, 16); ctx.fill(); txt('Pay', 0, -88, 54, B.white); if (done) badge('ok', 0, 90, 56); else txt('Hold near reader', 0, 90, 24, '#20304F', 800);
        const pulse = [0, 0.28].some((o) => t > wd + o && t < wd + o + 0.18); ctx.fillStyle = pulse ? B.orange : '#3A3F4A'; ctx.beginPath(); ctx.roundRect(150, -170, 18, 110, 8); ctx.fill();
        if (t > wd && t < wd + 1.2) txt('x2', 230, -115, 56, B.orange, 900, 'center', 10); });
      if (done) waves(560, 1000, t, B.green);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wd, 'tock', { gain: 0.8 }); cue(wd + 0.28, 'tock', { gain: 0.8 }); cue(wt, 'ding', { gain: 0.9 }); }

  { const st = cut(14), wc = Wd('comment', 14);
    add({ id: 'S15', at: st, note: 'camera pulls back; Byte waves; COMMENT YOUR BANK + FOLLOW', draw(lt, d, t, blit) {
      place(); term_('#2BD47D', 1.2); byte.set({ mood: 'happy', look: [0, 0], blink: blink(t), armL: [150, -20 + Math.sin(t * 10) * 20], holdR: PHONE(1), talk: talk(t) * 0.5 }); clerk.set({ mood: 'happy' });
      shoot(V3(0.2, 2.0, 0.6), V3(-0.8, 2.6, 3.4), V3(1.2, 1.5, -2.5), null, eio(clamp(lt / d)), { ...LK, fov: 40 }, 0.01, t);
      blit(); vignette(0.45);
      withPop(540, 340, popIn(t, wc - 0.12, 0.4), -0.2, () => { card(-340, -100, 680, 200, B.orange, 100); txt('COMMENT', 0, -26, 72, B.ink); txt('your bank', 0, 46, 44, B.ink, 800); });
      withPop(540, 560, popIn(t, wc + 0.5, 0.4), 0, () => { card(-220, -55, 440, 110, 'rgba(14,20,40,0.92)', 55, B.teal); txt('FOLLOW for more', 0, 2, 44, B.teal); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wc - 0.1, 'pop', { gain: 0.6 }); }

  // ---------- extra motion graphics layered on every shot (Style v4) ----------
  const cuts = S.map((o) => o.at), TOTAL = L(14) + 3;
  const sparks = (x, y, t0, t, n = 18, cols = [B.gold, B.teal, B.orange, B.white]) => { const k = (t - t0) / 0.9; if (k < 0 || k > 1) return;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + i * 0.37, sp = 260 + (i % 5) * 70, r = sp * eo(k); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = cols[i % cols.length];
      ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r + 180 * k * k); ctx.rotate(a + k * 6); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); } };
  const ring = (x, y, t0, t, col = B.teal) => { const k = (t - t0) / 0.55; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 60 + 260 * eo(k), 0, TAU); ctx.stroke(); ctx.restore(); };
  const chip = (x, y, s, col, fg = B.ink, size = 34) => { ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + 50; card(x - w / 2, y - size * 0.85, w, size * 1.7, col, size * 0.85); txt(s, x, y + 1, size, fg); };
  const EXTRA = {
    S01: (t) => { const w = Wd('lyve', 0); sparks(540, 330, w - 0.05, t); ring(540, 330, w - 0.1, t, B.green);
      withPop(250, 560, popIn(t, w + 0.25, 0.35), -0.3, () => { ctx.save(); ctx.rotate(-0.08); card(-120, -60, 240, 120, '#0B6B3A', 16, B.white); ctx.fillStyle = B.white; ctx.fillRect(-120, -60, 60, 120); ctx.beginPath(); ctx.arc(20, 0, 36, 0, TAU); ctx.fill(); ctx.fillStyle = '#0B6B3A'; ctx.beginPath(); ctx.arc(34, -8, 32, 0, TAU); ctx.fill(); ctx.restore(); });
      withPop(800, 580, popIn(t, w + 0.45, 0.35), 0.3, () => chip(0, 0, 'iPhone + Watch', B.teal)); },
    S02: (t) => { const w = Wd('iphone', 1); ring(540, 340, w - 0.1, t, B.green); sparks(540, 340, w, t, 14, [B.green, B.white, B.gold]);
      withPop(820, 560, popIn(t, w + 0.3, 0.35), 0.3, () => chip(0, 0, 'No card needed', B.gold)); },
    S03: (t) => { const w = Wd('every', 2); withPop(540, 590, popIn(t, w, 0.3), 0, () => { [B.green, B.green, B.red, B.gold].forEach((c, i) => { const x = -195 + i * 130; card(x - 52, -36, 104, 72, '#F5F2EA', 10); ctx.fillStyle = B.gold; ctx.fillRect(x - 38, -16, 26, 18); badge(c === B.green ? 'ok' : c === B.red ? 'no' : 'maybe', x + 30, 22, 22); }); }); },
    S04: (t) => { const w = Wd('banks', 3); const n = Math.round(8 * clamp((t - w) / 0.8)); if (t > w) withPop(540, 560, popIn(t, w, 0.3), 0, () => chip(0, 0, `${n} checked for you`, B.teal, B.ink, 38)); ring(540, 360, w - 0.1, t, B.gold); },
    S13: (t) => { const ws = [Wd('wallet', 12), Wd('plus', 12), Wd('scan', 12)]; ctx.save(); ctx.strokeStyle = B.teal; ctx.lineWidth = 6; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 60;
      for (let i = 0; i < 2; i++) { const k = clamp((t - ws[i + 1] + 0.3) / 0.3); if (k > 0) { ctx.beginPath(); ctx.moveTo(278, 298 + i * 150); ctx.lineTo(278, 298 + i * 150 + 34 * k); ctx.stroke(); } } ctx.restore();
      ws.forEach((w) => ring(278, 240 + ws.indexOf(w) * 150, w - 0.1, t, B.teal)); },
    S14: (t) => { const w = Wd('tap', 13); sparks(540, 560, w, t, 16, [B.green, B.gold, B.white]); ring(540, 650, w, t, B.green); },
    S15: (t) => { const w = Wd('comment', 14); sparks(540, 340, w, t); const b = popIn(t, w + 0.9, 0.35);
      withPop(860, 560, b, 0.4, () => { ctx.rotate(Math.sin(t * 18) * 0.25 * clamp(1 - (t - w - 0.9) / 1.2)); ctx.fillStyle = B.gold; ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-40, -50, 0, -50); ctx.quadraticCurveTo(40, -50, 40, 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 40, 12, 0, TAU); ctx.fill(); ctx.stroke(); }); },
  };
  const LIST = ['S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12'];
  LIST.forEach((id, i) => { EXTRA[id] = (t) => { const b = BANKS[i], st = L(b.line);
      const ok = BANKS.slice(0, i + 1).filter((q) => q.k === 'ok').length, mb = BANKS.slice(0, i + 1).filter((q) => q.k === 'maybe').length, no = BANKS.slice(0, i + 1).filter((q) => q.k === 'no').length;
      const y = 52; card(70, y, 940, 96, 'rgba(20,26,46,0.92)', 30); badge('ok', 140, y + 48, 26); txt(String(ok), 200, y + 50, 48, B.white, 900, 'left');
      badge('maybe', 330, y + 48, 26); txt(String(mb), 390, y + 50, 48, B.white, 900, 'left'); badge('no', 520, y + 48, 26); txt(String(no), 580, y + 50, 48, B.white, 900, 'left');
      txt(`${i + 1} / 8`, 980, y + 50, 44, B.gold, 900, 'right');
      const k = clamp((t - st) / 0.6); if (k < 1) { const ry = 300 + i * 112; ctx.save(); ctx.beginPath(); ctx.roundRect(64, ry, 952, 100, 22); ctx.clip(); const gx = lerp(-200, 1200, eio(k)); const g = ctx.createLinearGradient(gx - 120, 0, gx + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, ry, 1080, 100); ctx.restore(); }
      ring(120, 300 + i * 112 + 50, st - 0.05, t, b.k === 'ok' ? B.green : b.k === 'maybe' ? B.gold : B.red); }; });
  const dots = (t) => { for (let i = 0; i < 14; i++) { const x = (i * 173 + t * (18 + (i % 4) * 9)) % 1140 - 30, y = 1880 - ((t * (40 + (i % 5) * 14) + i * 137) % 1900); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = [B.teal, B.gold, B.white][i % 3]; ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); } };
  const hud = (t) => { dots(t);
    const pk = clamp(t / TOTAL); ctx.fillStyle = 'rgba(11,16,32,0.35)'; ctx.fillRect(0, 0, 1080, 12); ctx.fillStyle = B.teal; ctx.fillRect(0, 0, 1080 * pk, 12); ctx.fillStyle = B.gold; ctx.fillRect(1080 * pk - 14, 0, 14, 12);
    ctx.save(); ctx.globalAlpha = 0.85; chip(540, 1800, '@psychobytesdaily', 'rgba(11,16,32,0.75)', B.white, 26); ctx.restore();
    const c = cuts.filter((x) => x <= t).pop() ?? 0, k = (t - c) / 0.14; if (c > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); } };
  S.forEach((o) => { const f = o.draw; o.draw = function (lt, d, t, blit) { f.call(this, lt, d, t, blit); if (EXTRA[o.id]) EXTRA[o.id](t); hud(t); }; });

  return { shots: S, cues: CUES };
}
