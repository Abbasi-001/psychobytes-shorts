// APPLE PAY IN PAKISTAN — which banks work (as of 8 Dec 2026). PsychoBytes "Style v3": Deep Dive 3D sculpted people in a
// warm sunlit set (clean, realistic-toy look like the owner's reference reels), motion-graphics overlays, US narrator.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const B = { card: 'rgba(14,18,30,0.86)', teal: '#19D3C5', orange: '#FF8A3D', gold: '#FFD43B', white: '#FFFFFF', red: '#FF4D5E', green: '#2BD47D', ink: '#10131F' };

function card(x, y, w, h, fill = B.card, r = 26, stroke = null) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8; ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); }
}
function txt(s, x, y, size, col = B.white, weight = 900, align = 'center') { ctx.font = `${weight} ${size}px Inter`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); }
const popIn = (t, t0, dur = 0.32) => (t < t0 ? 0 : eob(clamp((t - t0) / dur)));
function withPop(x, y, k, rot, fn) { if (k <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot * (1 - Math.min(1, k))); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, k * 1.6); fn(); ctx.restore(); }
function badge(kind, x, y, r = 30) { ctx.save(); ctx.fillStyle = kind === 'ok' ? B.green : kind === 'maybe' ? B.gold : B.red; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = B.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
  if (kind === 'ok') { ctx.moveTo(x - 13, y + 1); ctx.lineTo(x - 3, y + 11); ctx.lineTo(x + 14, y - 10); ctx.stroke(); }
  else if (kind === 'no') { ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11); ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11); ctx.stroke(); }
  else { ctx.restore(); txt('?', x, y + 2, 40, B.ink); return; } ctx.restore(); }
function waves(x, y, t, col = B.teal) { for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, 26 + k * 100, -0.7, 0.7); ctx.stroke(); ctx.restore(); } }
function dim(a) { ctx.fillStyle = `rgba(11,16,32,${a})`; ctx.fillRect(0, 0, W, H); }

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
function bankList(t, upto) {
  const x0 = 80, y0 = 250, rowH = 112, w = 920;
  card(x0 - 24, y0 - 112, w + 48, 104 + rowH * (upto + 1), B.card, 30, 'rgba(255,255,255,0.08)');
  txt('APPLE PAY · PAKISTAN', x0 + 10, y0 - 62, 40, B.gold, 900, 'left'); txt('as of 8 Dec 2026', x0 + w - 10, y0 - 62, 28, '#AEB6CC', 700, 'right');
  for (let i = 0; i <= upto && i < BANKS.length; i++) {
    const b = BANKS[i], k = i < upto ? 1 : popIn(t, L(b.line) - 0.05, 0.35), y = y0 + i * rowH;
    if (k <= 0) continue; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.translate(lerp(-80, 0, Math.min(1, k)), 0);
    if (i === upto) { ctx.fillStyle = 'rgba(255,138,61,0.16)'; ctx.beginPath(); ctx.roundRect(x0 - 8, y, w + 16, rowH - 12, 22); ctx.fill(); ctx.strokeStyle = B.orange; ctx.lineWidth = 4; ctx.stroke(); }
    badge(b.k, x0 + 50, y + rowH / 2 - 6, 32); txt(b.n, x0 + 105, y + 36, 46, B.white, 900, 'left'); txt(b.c, x0 + 105, y + 78, 30, b.k === 'ok' ? '#9FE8DF' : b.k === 'maybe' ? B.gold : '#FF9AA4', 700, 'left'); ctx.restore();
  }
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.15 };

  const K = SETS.kitchen(E);
  const hero = new Human({ shirt: '#2B3A66', pants: '#3A3F4A', shoes: '#F2F2F2', hair: '#1E1510', skin: '#C98E6B', iris: '#3A2618' });
  hero.group.position.set(0.0, 0, -0.75); K.scene.add(hero.group);
  // phone in the right hand
  const phone = new THREE.Group(); phone.position.set(0, -0.36, 0.045); phone.rotation.set(-1.2, 0, 0); hero.arm.R.el.add(phone);
  const ph = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.15, 0.009), new THREE.MeshPhysicalMaterial({ color: '#1A1C22', roughness: 0.25, clearcoat: 1 })); phone.add(ph);
  const scrMat = new THREE.MeshStandardMaterial({ color: '#0E1A22', emissive: '#7FD8FF', emissiveIntensity: 0.25 }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.138), scrMat); scr.position.z = 0.0052; phone.add(scr);
  // card terminal on the worktop
  const term = new THREE.Group(); term.position.set(0.75, 0.955, -1.55); term.rotation.y = -0.5; K.scene.add(term);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.17), new THREE.MeshPhysicalMaterial({ color: '#2A2D34', roughness: 0.35, clearcoat: 0.6 })); tb.position.y = 0.015; tb.castShadow = true; term.add(tb);
  const tsM = new THREE.MeshStandardMaterial({ color: '#0E1A1A', emissive: '#19D3C5', emissiveIntensity: 0.6 }); const ts = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.06), tsM); ts.rotation.x = -Math.PI / 2; ts.position.set(0, 0.031, -0.035); term.add(ts);
  const TERM = V3(0.75, 0.99, -1.55), FACE = V3(0, 1.66, -0.75), CHEST = V3(0, 1.3, -0.75);
  const termCol = (c, i) => { tsM.emissive.set(c); tsM.emissiveIntensity = i; };
  const scrOn = (on) => { scrMat.emissiveIntensity = on ? 1.4 : 0.25; };
  const HOLD = { shR: [48, -8, 12], elR: 78 };                     // phone in front of the chest
  const reset = () => { hero.group.rotation.y = 0; hero.pose({ ...HOLD, head: [8, 0, 0], look: [0, 6] }); termCol('#19D3C5', 0.6); scrOn(false); };
  const R = (focus, extra = {}) => E.render(K.scene, cam, { ...LOOK, focus, ...extra });

  // S01 hook — medium push-in, looking at phone; NOW LIVE pill
  { const st = cut(0), wl = Wd('live', 0);
    add({ id: 'S01', at: st, note: 'medium push-in on him looking at his phone, smiling; NOW LIVE IN PAKISTAN badge', draw(lt, d, t, blit) {
      reset(); scrOn(true); hero.pose({ ...HOLD, head: [14, 0, 0], look: [0, 10], lid: 0.05 });
      cam.position.copy(lerpV(V3(0.55, 1.55, 1.9), V3(0.3, 1.58, 0.9), eio(lt / d))); cam.lookAt(V3(0.05, 1.45, -0.75)); R(cam.position.distanceTo(FACE)); blit();
      withPop(540, 300, popIn(t, wl - 0.15, 0.4), -0.15, () => { card(-320, -95, 640, 190, B.card, 95, B.green); const p = 0.6 + 0.4 * Math.sin(t * 8);
        ctx.fillStyle = B.green; ctx.globalAlpha = p; ctx.beginPath(); ctx.arc(-240, -18, 18, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; txt('NOW LIVE', 30, -20, 78, B.white); txt('in Pakistan · 8 Dec 2026', 30, 48, 34, B.gold, 800); });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.5 }); cue(wl - 0.1, 'ding', { gain: 0.8 }); }

  // S02 — he holds the phone out to pay; contactless waves from the phone, PAID pill
  const phoneW = () => { const v = new THREE.Vector3(); phone.getWorldPosition(v); return v; };
  { const st = cut(1), wi = Wd('iphone', 1);
    add({ id: 'S02', at: st, note: 'three-quarter shot, he holds the phone out to pay; contactless waves, green PAID pill', draw(lt, d, t, blit) {
      reset(); const reach = eio(seg(t, st + 0.1, wi - 0.2)), done = t > wi;
      hero.group.rotation.y = lerp(0, 0.5, reach); hero.pose({ shR: [lerp(48, 75, reach), -8, lerp(12, 20, reach)], elR: lerp(78, 25, reach), head: [10, 18 * reach, 0], look: [10 * reach, 8] });
      scrOn(true); cam.position.copy(lerpV(V3(1.5, 1.6, 2.5), V3(1.15, 1.55, 1.9), eio(lt / d))); cam.lookAt(V3(0.25, 1.35, -0.7)); R(cam.position.distanceTo(V3(0.2, 1.4, -0.7))); blit();
      const [px, py] = screen(phoneW(), cam); if (reach > 0.6) waves(px + 60, py, t, done ? B.green : B.teal);
      withPop(540, 1200, popIn(t, wi - 0.05, 0.35), 0.25, () => { card(-190, -75, 380, 150, B.green, 75); badge('ok', -115, 2, 38); txt('PAID', 35, 4, 78, B.ink); });
    } });
    cue(st, 'whoosh'); cue(wi - 0.05, 'ding', { gain: 0.9 }); }

  // S03 — the catch: close-up, worried; red pill
  { const st = cut(2), wc = Wd('catch', 2);
    add({ id: 'S03', at: st, note: 'face close-up, eyebrows up, a red NOT EVERY CARD WORKS pill', draw(lt, d, t, blit) {
      reset(); scrOn(true); hero.pose({ ...HOLD, head: [-4, -10 + Math.sin(lt * 2) * 3, 4], look: [-6, -2], lid: -0.25 });
      cam.position.copy(lerpV(V3(-0.45, 1.66, 0.85), V3(-0.3, 1.64, 0.5), eio(lt / d))); cam.lookAt(V3(0, 1.58, -0.75)); R(cam.position.distanceTo(FACE)); blit();
      withPop(540, 1180, popIn(t, wc - 0.1, 0.35), -0.2, () => { const sh = Math.sin(t * 40) * 6 * clamp(1 - (t - wc) / 0.6); ctx.translate(sh, 0); card(-330, -70, 660, 140, B.red, 70); txt('NOT EVERY CARD WORKS', 0, 3, 50, B.white); });
    } });
    cue(st, 'whoosh'); cue(wc - 0.05, 'pop', { gain: 0.6 }); }

  // S04 — which banks? orbit; gold title
  { const st = cut(3), wb = Wd('banks', 3);
    add({ id: 'S04', at: st, note: 'slow orbit, he scratches his head; WHICH BANKS? pill', draw(lt, d, t, blit) {
      reset(); hero.pose({ shL: [150, 0, 30], elL: 120, ...HOLD, head: [-6, 12, 0], look: [10, -8] });
      const a = lerp(-0.5, -0.15, eio(lt / d)); cam.position.set(Math.sin(a) * 2.2, 1.5, -0.75 + Math.cos(a) * 2.2); cam.lookAt(V3(0, 1.4, -0.75)); R(2.2); blit();
      withPop(540, 300, popIn(t, wb - 0.15, 0.4), 0.15, () => { card(-300, -85, 600, 170, B.gold, 85); txt('WHICH BANKS?', 0, 4, 70, B.ink); });
    } });
    cue(st, 'whoosh'); cue(wb - 0.1, 'pop', { gain: 0.5 }); }

  // S05–S12 — bank list builds row by row over a slow, soft-focus drift
  const listShot = (line, id) => {
    const idx = BANKS.findIndex((b) => b.line === line), st = cut(line);
    add({ id, at: st, note: `bank list adds ${BANKS[idx].n}`, draw(lt, d, t, blit) {
      reset(); const k = BANKS[idx].k; scrOn(k === 'ok'); termCol(k === 'ok' ? '#2BD47D' : k === 'maybe' ? '#FFD43B' : '#FF4D5E', 1.6);
      hero.pose({ ...HOLD, head: [k === 'ok' ? 10 : -4, k === 'no' ? -14 : 0, 0], look: [0, 8], lid: k === 'no' ? 0.2 : 0 });
      const g = clamp((t - cut(4)) / (L(12) - cut(4))); cam.position.set(lerp(0.9, -0.7, g), lerp(1.55, 1.45, g), lerp(1.4, 1.0, g)); cam.lookAt(V3(0, 1.35, -0.75));
      R(cam.position.distanceTo(CHEST), { aperture: 0.006, maxblur: 0.016 }); blit(); dim(0.32); bankList(t, idx);
    } });
    cue(st + 0.02, BANKS[idx].k === 'ok' ? 'pop' : 'whoosh', { gain: 0.5 });
  };
  [[4, 'S05'], [5, 'S06'], [6, 'S07'], [7, 'S08'], [8, 'S09'], [9, 'S10'], [10, 'S11'], [11, 'S12']].forEach((a) => listShot(...a));

  // S13 — setup steps
  { const st = cut(12), ws = [Wd('wallet', 12), Wd('plus', 12), Wd('scan', 12)];
    add({ id: 'S13', at: st, note: 'over-the-shoulder on the phone; step cards 1 Wallet, 2 +, 3 Scan', draw(lt, d, t, blit) {
      reset(); scrOn(true); hero.pose({ ...HOLD, head: [18, 0, 0], look: [0, 12] });
      cam.position.copy(lerpV(V3(0.4, 1.6, 1.1), V3(0.25, 1.58, 0.7), eio(lt / d))); cam.lookAt(V3(0.02, 1.48, -0.75)); R(cam.position.distanceTo(CHEST)); blit();
      ['Open Wallet', 'Tap  +', 'Scan your card'].forEach((s, i) => withPop(540, 230 + i * 150, popIn(t, ws[i] - 0.12, 0.35), 0, () => {
        card(-320, -58, 640, 116, i === 2 ? B.orange : B.card, 58, i === 2 ? null : B.teal); ctx.fillStyle = B.teal; ctx.beginPath(); ctx.arc(-252, 0, 36, 0, TAU); ctx.fill();
        txt(String(i + 1), -252, 2, 44, B.ink); txt(s, 30, 2, 54, i === 2 ? B.ink : B.white); }));
    } });
    cue(st, 'whoosh'); ws.forEach((w) => cue(w - 0.1, 'pop', { gain: 0.4 })); }

  // S14 — double-click + tap, phone graphic
  { const st = cut(13), wd = Wd('double-click', 13), wt = Wd('tap', 13);
    add({ id: 'S14', at: st, note: 'phone graphic: side button pulses twice, then tap at the terminal, green check', draw(lt, d, t, blit) {
      reset(); const done = t > wt; hero.group.rotation.y = 0.5; hero.pose({ shR: [75, -8, 20], elR: 25, head: [10, 18, 0], look: [10, 8] }); scrOn(true); termCol(done ? '#2BD47D' : '#19D3C5', done ? 2.4 : 0.8);
      cam.position.copy(lerpV(V3(1.5, 1.6, 2.5), V3(1.2, 1.55, 2.0), eio(lt / d))); cam.lookAt(V3(0.25, 1.35, -0.7)); R(cam.position.distanceTo(V3(0.2, 1.4, -0.7))); blit(); dim(0.25);
      withPop(830, 560, popIn(t, st + 0.05, 0.35) * 0.8, 0, () => { card(-140, -280, 280, 560, '#1B1D22', 46, '#3A3F4A'); ctx.fillStyle = '#EAF8F6'; ctx.beginPath(); ctx.roundRect(-120, -260, 240, 520, 34); ctx.fill();
        ctx.fillStyle = B.ink; ctx.beginPath(); ctx.roundRect(-95, -140, 190, 118, 16); ctx.fill(); txt('Pay', 0, -80, 52, B.white); if (done) badge('ok', 0, 90, 54); else txt('Hold near reader', 0, 90, 24, '#20304F', 800);
        const pulse = [0, 0.28].some((o) => t > wd + o && t < wd + o + 0.18); ctx.fillStyle = pulse ? B.orange : '#3A3F4A'; ctx.beginPath(); ctx.roundRect(140, -160, 16, 100, 8); ctx.fill();
        if (t > wd && t < wd + 1.2) txt('x2', 215, -110, 54, B.orange); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wd, 'tick', { gain: 0.7 }); cue(wd + 0.28, 'tick', { gain: 0.7 }); cue(wt, 'ding', { gain: 0.9 }); }

  // S15 — pull back; comment CTA
  { const st = cut(14), wc = Wd('comments', 14);
    add({ id: 'S15', at: st, note: 'camera pulls back wide, he waves; COMMENT YOUR BANK + FOLLOW', draw(lt, d, t, blit) {
      reset(); scrOn(true); hero.pose({ shL: [160, 0, 20 + Math.sin(t * 9) * 10], elL: 20, ...HOLD, head: [0, 0, 0], look: [0, 0] });
      cam.position.copy(lerpV(V3(0.3, 1.55, 1.0), V3(0.6, 1.6, 2.8), eio(lt / d))); cam.lookAt(V3(0.05, 1.3, -0.8)); R(cam.position.distanceTo(CHEST)); blit();
      withPop(540, 300, popIn(t, Wd('bank', 14) - 0.1, 0.4), -0.15, () => { card(-330, -95, 660, 190, B.orange, 95); txt('COMMENT', 0, -24, 72, B.ink); txt('your bank', 0, 44, 42, B.ink, 800); });
      withPop(540, 500, popIn(t, wc, 0.4), 0, () => { card(-220, -52, 440, 104, B.card, 52, B.teal); txt('FOLLOW for more', 0, 2, 42, B.teal); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('bank', 14) - 0.1, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
