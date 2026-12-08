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
  byte: { body: '#2B3A66', pattern: 'plain', hat: 'beanie', hatCol: '#FF8A3D', neck: 'scarf', neckCol: '#19D3C5' },
  clerk: { body: '#3E7C5A', hat: 'cap', hatCol: '#F2EEE6', neck: 'none' },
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
  const LK = { bloom: 0.4, aperture: 0.0014, maxblur: 0.01 };

  const nightScene = new THREE.Scene(); nightScene.background = new THREE.Color('#1A1F3A');
  for (let i = 0; i < 60; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.5 + (i % 4) * 0.35, 18), new THREE.MeshBasicMaterial({ color: ['#FFB866', '#FF8A3D', '#FFE2A8', '#7FB2FF'][i % 4], toneMapped: false, transparent: true, opacity: 0.85 })); b.position.set(((i * 37) % 60) - 30, ((i * 23) % 14) - 2, -30 - (i % 5)); nightScene.add(b); }
  const ncam = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 200); ncam.position.set(0, 2, 0); ncam.lookAt(0, 3, -30);
  const city = WD.snapshot(E, nightScene, ncam);
  const SH = WD.interior(E, { w: 7, depth: 7, wall: '#3A2B4A', motif: '#46345A', floor: '#5A3E2E', ceiling: '#1E1A2E', view: city, bulbs: true, signText: 'TAP TO PAY', counterOn: true, litter: false, picture: false });
  SH.sun.key.color.set('#FFB27A'); SH.sun.key.intensity = 1.6;
  const m = (c) => WD.mat({ color: c });
  const term = new THREE.Group(); term.position.set(1.75, 1.18, -2.6); SH.scene.add(term);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.4), m('#22252C')); tb.position.y = 0.05; tb.rotation.y = 0.3; term.add(tb);
  const tscr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: '#0E1A1A', emissive: '#19D3C5', emissiveIntensity: 0.6 })); tscr.position.set(0, 0.11, -0.06); tscr.rotation.y = 0.3; term.add(tscr);
  const warm = new THREE.PointLight('#FF9A4D', 7, 8, 1.5); warm.position.set(1.0, 2.4, -1.6); SH.scene.add(warm);
  const byte = person('byte'), clerk = person('clerk'); SH.scene.add(byte.group); SH.scene.add(clerk.group);
  const place = () => { byte.at(0.9, 0, -2.3); clerk.at(2.75, 0, -3.1); };
  const P = [byte, clerk];
  const shoot = (from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = from.clone().lerp(to, k); p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;
    cam.position.copy(p); const tgt = at2 ? at.clone().lerp(at2, k) : at; cam.lookAt(tgt); P.forEach((q) => q.face(cam));
    E.render(SH.scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const term_ = (col, i) => { tscr.material.emissive.set(col); tscr.material.emissiveIntensity = i; };

  { const st = cut(0), wl = Wd('live', 0);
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
      shoot(V3(-0.4, 1.85, 0.3), V3(0.0, 1.75, -0.4), V3(1.2, 1.35, -2.5), null, eo(clamp(lt / d)), { ...LK, fov: 36 }, 0.012, t);
      blit(); vignette(0.4); waves(620, 900, t);
      withPop(540, 340, popIn(t, wi - 0.1, 0.35), 0.3, () => { card(-200, -80, 400, 160, B.green, 80); txt('PAID', 30, 4, 84, B.ink); badge('ok', -125, 2, 40); });
    } });
    cue(st, 'whoosh'); cue(wi - 0.05, 'ding', { gain: 0.9 }); }

  { const st = cut(2), wc = Wd('catch', 2);
    add({ id: 'S03', at: st, note: 'Byte worried; red NOT EVERY CARD WORKS card shakes', draw(lt, d, t, blit) {
      place(); term_('#FF4D5E', 1.4); byte.set({ mood: 'worried', blink: blink(t), sweat: 1, holdR: PHONE(0), armR: [70, -60] }); clerk.set({ mood: 'worried' });
      shoot(V3(-0.5, 2.0, 0.6), V3(-0.2, 2.0, 0.1), V3(0.9, 1.7, -2.3), null, eio(clamp(lt / d)), { ...LK, fov: 36 }, 0.015, t);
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
      shoot(V3(-0.3, 1.9, 0.4), V3(0.0, 1.8, -0.2), V3(1.2, 1.35, -2.5), null, eio(clamp(lt / d)), { ...LK, fov: 36 }, 0.01, t);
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

  return { shots: S, cues: CUES };
}
