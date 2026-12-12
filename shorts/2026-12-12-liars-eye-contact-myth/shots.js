// LIARS DON'T LOOK AWAY — the eye-contact myth. PsychoBytes STYLE v4: Dr. Byte in his clinic, Tall Tale 3D engine.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const talk = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
const B = { card: '#141A2E', teal: '#19D3C5', orange: '#FF8A3D', gold: '#FFC94A', white: '#F5F2EA', red: '#FF4D5E', green: '#2BD47D', ink: '#10131F', blue: '#4E8BD8' };
const INK = '#14110F';
const LOOK = {
  byte: { body: '#F7F7F5', pattern: 'labcoat', patCol: '#2B3A66', hat: 'hair', hairCol: '#22170F', neck: 'tie', neckCol: '#19D3C5', extra: ['glasses'] },
  client: { body: '#E4572E', pattern: 'plain', hat: 'cap', hatCol: '#2B2B2B', neck: 'none', extra: ['freckles'] },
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
function vignette(a = 0.3) { const g = ctx.createRadialGradient(540, 900, 420, 540, 960, 1250); g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, `rgba(5,8,20,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
function badge(kind, x, y, r = 30) { ctx.save(); ctx.fillStyle = kind === 'ok' ? B.green : kind === 'maybe' ? B.gold : B.red; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = B.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
  if (kind === 'ok') { ctx.moveTo(x - 13, y + 1); ctx.lineTo(x - 3, y + 11); ctx.lineTo(x + 14, y - 10); ctx.stroke(); }
  else if (kind === 'no') { ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11); ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11); ctx.stroke(); }
  else { ctx.restore(); txt('?', x, y + 2, 40, B.ink); return; } ctx.restore(); }
const sparks = (x, y, t0, t, n = 18, cols = [B.gold, B.teal, B.orange, B.white]) => { const k = (t - t0) / 0.9; if (k < 0 || k > 1) return;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + i * 0.37, sp = 260 + (i % 5) * 70, r = sp * eo(k); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = cols[i % cols.length];
    ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r + 180 * k * k); ctx.rotate(a + k * 6); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); } };
const ring = (x, y, t0, t, col = B.teal) => { const k = (t - t0) / 0.55; if (k < 0 || k > 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 60 + 260 * eo(k), 0, TAU); ctx.stroke(); ctx.restore(); };
const chip = (x, y, s, col, fg = B.ink, size = 34) => { ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width + 50; card(x - w / 2, y - size * 0.85, w, size * 1.7, col, size * 0.85); txt(s, x, y + 1, size, fg); };
// eye icon: dx,dy = where the pupil looks (-1..1)
function eye(x, y, s, dx = 0, dy = 0, lid = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * lid);
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 60, 38, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A2618'; ctx.beginPath(); ctx.arc(dx * 24, dy * 12, 22, 0, TAU); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(dx * 24, dy * 12, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(dx * 24 - 7, dy * 12 - 8, 5, 0, TAU); ctx.fill(); ctx.restore(); }
function manIcon(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -12, 8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.roundRect(-9, -2, 18, 22, 6); ctx.fill(); ctx.restore(); }
function glass(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = B.gold; ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(36, 36); ctx.lineTo(92, 92); ctx.stroke(); ctx.restore(); }
function ringChart(x, y, r, frac, col, label, sub) { ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 46; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * frac); ctx.stroke(); ctx.restore(); txt(label, x, y - 8, 96, B.white); if (sub) txt(sub, x, y + 70, 30, '#AEB6CC', 800); }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { bloom: 0.06, exposure: 1.4, aperture: 0.0014, maxblur: 0.01 };

  const SH = WD.interior(E, { w: 7, depth: 6, h: 4.0, wall: '#C9D8CF', motif: '#BFD0C6', floor: '#9C7A5A', ceiling: '#F2EEE6', signText: 'PSYCHOLOGY CLINIC', counterOn: false, litter: false, picture: true, bulbs: false });
  SH.scene.add(new THREE.HemisphereLight('#FFFFFF', '#C9A57A', 2.6)); { const k = new THREE.DirectionalLight('#FFF1DC', 2.4); k.position.set(2, 5, 3); k.castShadow = true; SH.scene.add(k); }
  if (SH.sun && SH.sun.key) { SH.sun.key.color.set('#FFF1DC'); }
  { const mm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
    const bx = (w, h, d, c, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm(c)); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; SH.scene.add(q); return q; };
    bx(2.0, 0.45, 0.8, '#4E6E8E', -2.0, 0.32, -5.4); bx(2.0, 0.6, 0.22, '#46647F', -2.0, 0.75, -5.75); bx(0.22, 0.55, 0.8, '#46647F', -3.0, 0.5, -5.4); bx(0.22, 0.55, 0.8, '#46647F', -1.0, 0.5, -5.4);
    bx(0.55, 0.35, 0.18, '#F2C14E', -2.5, 0.72, -5.55); bx(0.5, 0.33, 0.18, '#19D3C5', -1.55, 0.72, -5.55);
    bx(1.3, 2.6, 0.4, '#6B4A34', 2.6, 1.3, -5.7);
    const cols = ['#C0392B', '#2E86AB', '#F4D35E', '#3D9970', '#8E6C8A', '#EE964B', '#1B998B'];
    for (let r = 0; r < 4; r++) { bx(1.24, 0.04, 0.36, '#4A3020', 2.6, 0.35 + r * 0.6, -5.66); for (let i = 0; i < 9; i++) bx(0.1, 0.38 + (i % 3) * 0.05, 0.28, cols[(i + r * 2) % 7], 2.05 + i * 0.13, 0.57 + r * 0.6 + (i % 3) * 0.025, -5.66); }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 24), mm('#E9E2D4')); pot.position.set(1.4, 0.2, -5.3); SH.scene.add(pot);
    for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mm('#4F8A5B')); l.scale.set(0.5, 1.4, 0.35); l.position.set(1.4 + Math.sin(i * 2.1) * 0.22, 0.65 + (i % 4) * 0.16, -5.3 + Math.cos(i * 2.1) * 0.15); l.rotation.z = Math.sin(i * 2.1) * 0.7; SH.scene.add(l); }
    bx(0.5, 0.55, 0.45, '#8B6B4E', -0.55, 0.28, -5.4); const lampS = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#FFF2D6', emissive: '#FFD9A0', emissiveIntensity: 0.6, side: THREE.DoubleSide })); lampS.position.set(-0.55, 0.95, -5.4); SH.scene.add(lampS); bx(0.03, 0.3, 0.03, '#333', -0.55, 0.7, -5.4);
    [[-2.9, 2.3], [-2.2, 2.3]].forEach(([x, y]) => { bx(0.5, 0.38, 0.04, '#3B2A1E', x, y, -5.93); bx(0.42, 0.3, 0.02, '#FFFDF4', x, y, -5.9); bx(0.08, 0.08, 0.01, '#D4A017', x + 0.12, y - 0.08, -5.885); });
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), mm('#D9C7A7')); rug.rotation.x = -Math.PI / 2; rug.position.set(0.9, 0.01, -3.0); SH.scene.add(rug); }

  const byte = person('byte'), client = person('client'); SH.scene.add(byte.group); SH.scene.add(client.group);
  const place = () => { byte.at(0.45, 0, -2.4); client.at(1.4, 0, -2.6); };
  const P = [byte, client];
  const AT = V3(0.9, 1.55, -2.5);
  const shoot = (from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = from.clone().lerp(to, k); p.z += 1.3; p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;
    cam.position.copy(p); const tgt = at2 ? at.clone().lerp(at2, k) : at; cam.lookAt(tgt); P.forEach((q) => q.face(cam));
    E.render(SH.scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const EXTRA = {};
  // shot factory: line index, id, note, people states fn, camera path, main graphic fn
  const shot = (line, id, note, o) => {
    const st = cut(line);
    add({ id, at: st, note, draw(lt, d, t, blit) {
      place(); byte.set({ blink: blink(t), ...o.byte(t, lt) }); client.set({ blink: blink(t, 1), ...o.client(t, lt) });
      const c = o.cam; shoot(c[0], c[1], c[2], c[3] || null, eio(clamp(lt / d)), { ...LK, fov: c[4] || 36 }, c[5] ?? 0.014, t);
      blit(); vignette(0.28); o.gfx(t, lt, d);
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.45 }); (o.cues || []).forEach(([tt, ty, g]) => cue(tt, ty, { gain: g ?? 0.6 }));
  };
  const stare = (t) => ({ mood: 'sly', look: [0, 0], talk: 0 });
  const calm = (t) => ({ mood: 'neutral', look: [0.3, 0] });

  // 0 hook
  { const wl = Wd('liars', 0), we = Wd('eye', 0);
    shot(0, 'S01', 'hook: LIARS LOOK AWAY? with two big eyes', {
      byte: (t) => ({ mood: 'smug', look: [0.5, 0], armR: [60, -50], talk: talk(t) * 0.7 }), client: (t) => ({ mood: 'sly', look: [0, 0] }),
      cam: [V3(0.1, 2.1, 1.2), V3(0.7, 1.95, 0.3), AT, null, 36, 0.016],
      gfx: (t) => {
        withPop(540, 330, popIn(t, wl - 0.1, 0.4), -0.2, () => { card(-380, -120, 760, 240, B.card, 40, B.gold); txt('LIARS LOOK AWAY?', 0, -16, 64, B.white); txt('everyone "knows" this', 0, 62, 40, B.gold, 800); });
        withPop(300, 640, popIn(t, we - 0.1, 0.35), 0.4, () => eye(0, 0, 1.3, Math.sin(t * 2) * 0.9, 0));
        withPop(780, 640, popIn(t, we - 0.05, 0.35), -0.4, () => eye(0, 0, 1.3, Math.sin(t * 2) * 0.9, 0));
        sparks(540, 330, wl, t); ring(540, 640, we - 0.1, t, B.gold);
      }, cues: [[wl - 0.1, 'ding', 0.7], [we, 'pop', 0.5]] });
    EXTRA.S01 = (t) => { const k = clamp((t - 0.05) / 0.25), o = clamp((t - 0.6) / 0.25); if (t < 0.9) { ctx.save(); ctx.globalAlpha = (1 - o) * k; ctx.translate(0, 300 * o);
        card(60, 1420, 960, 250, 'rgba(11,16,32,0.9)', 36); txt('LIARS CAN LOOK', 540, 1500, 84, B.white, 900, 'center', 0); txt('YOU IN THE EYE', 540, 1595, 84, B.gold, 900); ctx.restore(); } }; }

  // 1 fifty eight countries
  { const ws = Wd('study', 1), wc = Wd('countries', 1), wf = Wd('fifty', 1);
    shot(1, 'S02', 'study card + 58 dots counter', {
      byte: (t) => ({ mood: 'happy', look: [0.3, 0.2], armL: [150, -40], talk: talk(t) * 0.6 }), client: calm,
      cam: [V3(-0.6, 2.0, 1.4), V3(0.3, 2.1, 0.6), AT, null, 38, 0.012],
      gfx: (t) => {
        withPop(540, 300, popIn(t, ws - 0.1, 0.35), 0.15, () => { card(-300, -80, 600, 160, B.blue, 36); txt('GLOBAL STUDY', 0, -14, 62, B.white); txt('Study 1 · open question', 0, 48, 30, '#E8F0FF', 800); });
        const n = Math.round(58 * clamp((t - wf) / 1.1)); const k = popIn(t, wf - 0.1, 0.3);
        withPop(540, 560, k, 0, () => { card(-410, -170, 820, 340, 'rgba(20,26,46,0.92)', 34);
          for (let i = 0; i < 58; i++) { const cx = -370 + (i % 15) * 52, cy = -128 + Math.floor(i / 15) * 52; ctx.fillStyle = i < n ? B.teal : 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(cx + 30, cy + 30, 16, 0, TAU); ctx.fill(); }
          txt(String(n), -240, 150, 70, B.gold, 900, 'right'); txt('countries', -225, 156, 40, B.white, 800, 'left'); });
        ring(540, 560, wc - 0.1, t, B.teal);
      }, cues: [[ws - 0.1, 'pop', 0.5], [wf, 'plop', 0.5], [wc, 'ding', 0.6]] });
    EXTRA.S02 = (t) => { withPop(900, 800, popIn(t, wc + 0.1, 0.35), 0.4, () => chip(0, 0, 'J. Cross-Cultural Psych. 2006', B.gold, B.ink, 26)); }; }

  // 2 nearly two thirds
  { const w2 = Wd('two', 2), wt = Wd('top', 2), wl = Wd('lying', 2);
    shot(2, 'S03', 'ring chart 63.7% name gaze aversion #1 sign', {
      byte: (t) => ({ mood: 'smug', look: [0.4, 0], armR: [70, -60], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'neutral', look: [0.6, 0.3] }),
      cam: [V3(1.5, 2.0, 1.3), V3(0.5, 2.1, 0.7), AT, null, 38, 0.012],
      gfx: (t) => {
        const fr = 0.6366 * eo(clamp((t - w2 + 0.2) / 1.0)); withPop(540, 430, popIn(t, w2 - 0.25, 0.35), 0, () => { card(-300, -270, 600, 540, 'rgba(20,26,46,0.92)', 40);
          ringChart(0, -10, 150, fr, B.orange, Math.round(fr * 100) + '%', 'of people'); });
        withPop(540, 770, popIn(t, wt - 0.1, 0.35), -0.15, () => { card(-400, -52, 800, 104, B.orange, 52); eye(-330, 0, 0.5, 1, 0); txt('#1 sign: "LOOKING AWAY"', 40, 2, 42, B.ink, 900); });
        sparks(540, 520, wl - 0.1, t, 14);
      }, cues: [[w2, 'pop', 0.5], [wt, 'boing', 0.5], [wl, 'ding', 0.6]] }); }

  // 3 the catch
  { const wc = Wd('catch', 3);
    shot(3, 'S04', 'THE CATCH — MYTH stamp', {
      byte: (t) => ({ mood: 'sly', look: [0, 0], armL: [150, -150], talk: talk(t) * 0.5 }), client: (t) => ({ mood: 'smug', look: [0, 0] }),
      cam: [V3(-1.2, 2.2, 1.0), V3(0.2, 2.0, 0.4), AT, null, 40, 0.014],
      gfx: (t) => {
        withPop(540, 380, popIn(t, wc - 0.15, 0.35), -0.3, () => { const sh = Math.sin(t * 40) * 6 * clamp(1 - (t - wc) / 0.6); ctx.translate(sh, 0); card(-300, -100, 600, 200, B.gold, 40); txt('THE CATCH…', 0, 4, 80, B.ink); });
        withPop(540, 680, popIn(t, wc + 0.35, 0.3), 0.5, () => { ctx.rotate(-0.12); ctx.strokeStyle = B.red; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-190, -70, 380, 140, 16); ctx.stroke(); txt('MYTH?', 0, 4, 110, B.red, 900); });
        sparks(540, 680, wc + 0.35, t, 16, [B.red, B.gold, B.white]);
      }, cues: [[wc - 0.1, 'boing', 0.5], [wc + 0.35, 'stamp', 0.7]] }); }

  // 4 eighty one liars
  { const wr = Wd('researchers', 4), w8 = Wd('eighty', 4), wl = Wd('liars', 4);
    shot(4, 'S05', '81 liars person grid', {
      byte: (t) => ({ mood: 'happy', look: [0.3, 0.2], armR: [80, -40], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'sly', look: [0, 0] }),
      cam: [V3(0.2, 1.9, 1.5), V3(1.2, 2.0, 0.8), AT, null, 38, 0.012],
      gfx: (t) => {
        withPop(540, 280, popIn(t, wr - 0.1, 0.35), 0.1, () => { card(-300, -70, 600, 140, B.blue, 36); txt('THE EXPERIMENT', 0, -8, 56, B.white); txt('Mann et al. 2013', 0, 44, 28, '#E8F0FF', 800); });
        const n = Math.round(81 * clamp((t - w8 + 0.1) / 0.9)); withPop(540, 560, popIn(t, w8 - 0.15, 0.3), 0, () => { card(-410, -150, 820, 300, 'rgba(20,26,46,0.92)', 34, B.red);
          for (let i = 0; i < 81; i++) { manIcon(-360 + (i % 18) * 40, -90 + Math.floor(i / 18) * 46, 1.2, i < n ? B.red : 'rgba(255,255,255,0.15)'); }
          txt(String(n), -90, 118, 64, B.red, 900, 'right', 8); txt('LIARS', -70, 122, 48, B.white, 900, 'left'); });
        ring(540, 560, wl - 0.1, t, B.red);
      }, cues: [[wr - 0.1, 'pop', 0.5], [w8, 'plop', 0.5], [wl, 'ding', 0.5]] }); }

  // 5 seventy six truth tellers
  { const w7 = Wd('seventy', 5), wt = Wd('truth', 5);
    shot(5, 'S06', 'VS: 81 liars vs 76 truth-tellers', {
      byte: (t) => ({ mood: 'smug', look: [0.4, 0], armL: [150, -30], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'neutral', look: [0.2, 0] }),
      cam: [V3(1.2, 2.0, 1.2), V3(0.4, 2.0, 1.6), AT, null, 38, 0.012],
      gfx: (t) => {
        card(70, 330, 400, 280, 'rgba(20,26,46,0.92)', 34, B.red); txt('81', 270, 440, 120, B.red, 900, 'center', 8); txt('LIARS', 270, 550, 46, B.white);
        withPop(810, 470, popIn(t, w7 - 0.1, 0.35), 0.2, () => { card(-200, -140, 400, 280, 'rgba(20,26,46,0.92)', 34, B.green); txt('76', 0, -30, 120, B.green, 900, 'center', 8); txt('TRUTH-TELLERS', 0, 80, 38, B.white); });
        withPop(540, 470, popIn(t, w7 - 0.2, 0.3), 0, () => { ctx.fillStyle = B.gold; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill(); txt('VS', 0, 3, 48, B.ink); });
        ring(810, 470, wt - 0.1, t, B.green); withPop(540, 760, popIn(t, wt + 0.2, 0.35), 0, () => chip(0, 0, 'each faces an interviewer', B.teal, B.ink, 32));
      }, cues: [[w7 - 0.1, 'pop', 0.6], [wt, 'ding', 0.5]] }); }

  // 6 liars made more eye contact
  { const wl = Wd('liars', 6), wm = Wd('more', 6), wc = Wd('contact', 6);
    shot(6, 'S07', 'bar chart: liars show MORE eye contact', {
      byte: (t) => ({ mood: 'shock', look: [0.3, 0], armR: [100, -20], talk: talk(t) * 0.5 }), client: (t) => ({ mood: 'sly', look: [0, 0] }),
      cam: [V3(0.0, 2.0, 1.0), V3(0.9, 2.15, 0.5), AT, null, 40, 0.012],
      gfx: (t) => {
        withPop(540, 440, popIn(t, wl - 0.2, 0.3), 0, () => { card(-390, -190, 780, 440, 'rgba(20,26,46,0.92)', 36);
          const h1 = 130 * eo(clamp((t - wl) / 0.6)), h2 = 270 * eo(clamp((t - wm + 0.2) / 0.7)); ctx.fillStyle = B.green; ctx.beginPath(); ctx.roundRect(-250, 200 - h1 - 40, 200, h1, 14); ctx.fill();
          ctx.fillStyle = B.red; ctx.beginPath(); ctx.roundRect(50, 200 - h2 - 40, 200, h2, 14); ctx.fill();
          txt('TRUTH', -150, 214, 30, B.white, 800); txt('LIARS', 150, 214, 30, B.white, 800); eye(150, 200 - h2 - 100, 0.6, 0, 0); });
        withPop(540, 765, popIn(t, wm, 0.35), -0.1, () => { card(-340, -50, 680, 100, B.red, 50); txt('MORE EYE CONTACT', 0, 2, 56, B.white); });
        sparks(540, 800, wc - 0.2, t, 16, [B.red, B.gold, B.white]);
      }, cues: [[wl, 'pop', 0.5], [wm, 'boing', 0.6], [wc, 'ding', 0.6]] }); }

  // 7 on purpose
  { const wp = Wd('purpose', 7), wb = Wd('believable', 7);
    shot(7, 'S08', 'ON PURPOSE checklist', {
      byte: (t) => ({ mood: 'smug', look: [0.4, 0], armL: [60, -50], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'sly', look: [0, 0], armR: [70, -60] }),
      cam: [V3(1.9, 2.0, 1.0), V3(1.0, 2.0, 0.6), AT, null, 38, 0.012],
      gfx: (t) => {
        withPop(540, 290, popIn(t, wp - 0.1, 0.35), -0.2, () => { card(-300, -80, 600, 160, B.orange, 40); txt('ON PURPOSE', 0, 2, 84, B.ink); });
        [['look believable', wb - 0.1], ['check you bought it', wb + 0.7]].forEach((a, i) => withPop(540, 560 + i * 130, popIn(t, a[1], 0.35), 0, () => { card(-380, -52, 760, 104, B.card, 52, B.teal); badge('ok', -320, 0, 32); txt(a[0], 30, 2, 50, B.white); }));
        sparks(540, 290, wp, t, 14);
      }, cues: [[wp, 'stamp', 0.6], [wb - 0.1, 'plop', 0.5], [wb + 0.7, 'plop', 0.5]] }); }

  // 8 people trying to spot lies
  { const wp = Wd('people', 8), ws = Wd('spot', 8), wl = Wd('lies', 8);
    shot(8, 'S09', 'magnifier scans a crowd of faces', {
      byte: (t) => ({ mood: 'sly', look: [0.5, 0.2], armR: [110, -80], talk: talk(t) * 0.5 }), client: (t) => ({ mood: 'worried', look: [0.6, 0.5], sweat: 1 }),
      cam: [V3(0.8, 2.0, 1.6), V3(0.8, 2.1, 0.7), AT, null, 38, 0.012],
      gfx: (t) => {
        withPop(540, 520, popIn(t, wp - 0.1, 0.35), 0, () => { card(-380, -170, 760, 340, 'rgba(20,26,46,0.92)', 36);
          for (let i = 0; i < 12; i++) { const cx = -300 + (i % 6) * 120, cy = -70 + Math.floor(i / 6) * 130, liar = i === 7; ctx.fillStyle = liar && t > wl - 0.1 ? B.red : '#CFE3FF'; ctx.beginPath(); ctx.arc(cx, cy, 36, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx - 11, cy - 4, 5, 0, TAU); ctx.arc(cx + 11, cy - 4, 5, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy + 10, 10, 0.2, Math.PI - 0.2); ctx.stroke(); } });
        const k = clamp((t - ws) / 1.2); glass(lerp(300, 740, eio(k)) + 540 - 540, 520 + Math.sin(k * 5) * 40, 1.1, -0.3);
        withPop(540, 800, popIn(t, wl - 0.1, 0.35), 0.2, () => { card(-300, -60, 600, 120, B.gold, 60); txt('SPOT THE LIE?', 0, 2, 58, B.ink); });
      }, cues: [[wp, 'pop', 0.5], [ws, 'whoosh', 0.4], [wl, 'boing', 0.5]] }); }

  // 9 fifty four percent
  { const wf = Wd('fifty', 9), wp = Wd('percent', 9);
    shot(9, 'S10', 'accuracy meter 54% vs 50% chance', {
      byte: (t) => ({ mood: 'smug', look: [0.3, 0], armL: [150, -30], talk: talk(t) * 0.6 }), client: calm,
      cam: [V3(-0.3, 2.0, 1.4), V3(0.6, 2.1, 0.7), AT, null, 38, 0.012],
      gfx: (t) => {
        const n = Math.round(54 * eo(clamp((t - wf + 0.1) / 0.9))); withPop(540, 480, popIn(t, wf - 0.2, 0.3), 0, () => { card(-410, -240, 820, 480, 'rgba(20,26,46,0.92)', 40);
          txt(n + '%', 0, -100, 170, B.gold, 900, 'center', 10); txt('correct lie / truth calls', 0, 10, 38, B.white, 800);
          ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(-340, 80, 680, 46, 23); ctx.fill(); ctx.fillStyle = B.orange; ctx.beginPath(); ctx.roundRect(-340, 80, 680 * n / 100, 46, 23); ctx.fill();
          ctx.fillStyle = B.white; ctx.fillRect(-340 + 340 - 3, 70, 6, 66); txt('50% = pure chance', 0, 172, 32, '#AEB6CC', 800); });
        withPop(540, 840, popIn(t, wp, 0.35), 0, () => chip(0, 0, '206 studies · Bond & DePaulo 2006', B.teal, B.ink, 28));
        ring(540, 400, wp - 0.1, t, B.gold);
      }, cues: [[wf, 'pop', 0.5], [wp, 'ding', 0.6]] }); }

  // 10 coin flip
  { const wb = Wd('barely', 10), wc = Wd('coin', 10), wf = Wd('flip', 10);
    shot(10, 'S11', 'spinning coin: ~ coin flip', {
      byte: (t) => ({ mood: 'laugh', look: [0.3, 0], armR: [100, -30], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'happy', look: [0.2, 0] }),
      cam: [V3(0.9, 2.2, 1.2), V3(0.3, 1.95, 0.9), AT, null, 40, 0.014],
      gfx: (t) => {
        withPop(540, 300, popIn(t, wb - 0.1, 0.35), -0.1, () => { card(-340, -70, 680, 140, B.red, 40); txt('BARELY BETTER', 0, 2, 64, B.white); });
        withPop(540, 620, popIn(t, wc - 0.2, 0.3), 0, () => { const sp = t - wc, cy = -Math.abs(Math.sin(sp * 4)) * 130 * clamp(1 - sp / 1.6 + 0.4), sx = Math.cos(sp * 14 * clamp(1 - sp / 1.8)); ctx.translate(0, cy);
          ctx.save(); ctx.scale(Math.max(0.12, Math.abs(sx)), 1); ctx.fillStyle = B.gold; ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#B8860B'; ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sx > 0 ? 'H' : 'T', 0, 6); ctx.restore(); });
        withPop(540, 880, popIn(t, wf, 0.35), 0.2, () => { card(-290, -55, 580, 110, B.card, 55, B.gold); txt('54%  ≈  50%', 0, 2, 56, B.gold); });
      }, cues: [[wb - 0.1, 'boing', 0.5], [wc, 'tock', 0.7], [wf, 'ding', 0.6]] }); }

  // 11 steady stare proves nothing
  { const ws = Wd('steady', 11), wp = Wd('proves', 11), wn = Wd('nothing', 11);
    shot(11, 'S12', 'staring eyes + PROVES NOTHING stamp', {
      byte: (t) => ({ mood: 'proud', look: [0.4, 0], armL: [150, -60], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'sly', look: [0, 0] }),
      cam: [V3(1.7, 2.0, 1.1), V3(0.9, 2.05, 0.5), AT, null, 40, 0.014],
      gfx: (t) => {
        withPop(300, 330, popIn(t, ws - 0.1, 0.35), 0.3, () => eye(0, 0, 1.5, 0, 0)); withPop(780, 330, popIn(t, ws - 0.05, 0.35), -0.3, () => eye(0, 0, 1.5, 0, 0));
        withPop(540, 560, popIn(t, wp - 0.1, 0.35), 0, () => { card(-330, -60, 660, 120, B.card, 60, B.teal); txt('= HONEST?', 0, 2, 70, B.white); });
        withPop(540, 760, popIn(t, wn - 0.1, 0.3), 0.5, () => { ctx.rotate(-0.1); card(-340, -80, 680, 160, B.red, 24); txt('PROVES NOTHING', 0, 4, 74, B.white); });
        sparks(540, 760, wn - 0.05, t, 16, [B.red, B.gold, B.white]);
      }, cues: [[ws, 'pop', 0.5], [wp, 'boing', 0.5], [wn - 0.05, 'stamp', 0.8]] }); }

  // 12 poll
  { const wh = Wd('honest', 12), wa = Wd('away', 12), wsr = Wd('stare', 12);
    shot(12, 'S13', 'A or B poll: look away / stare', {
      byte: (t) => ({ mood: 'sly', look: [0.4, 0.2], armR: [100, -60], talk: talk(t) * 0.7 }), client: (t) => ({ mood: 'neutral', look: [(Math.sin(t * 2) > 0 ? 0.9 : 0), 0.2] }),
      cam: [V3(0.0, 2.0, 1.5), V3(0.8, 2.1, 0.7), AT, null, 38, 0.014],
      gfx: (t) => {
        withPop(540, 290, popIn(t, wh - 0.1, 0.35), 0, () => { card(-300, -70, 600, 140, B.gold, 40); txt('BE HONEST…', 0, 2, 70, B.ink); });
        withPop(300, 560, popIn(t, wa - 0.2, 0.35), 0.3, () => { card(-210, -170, 420, 340, B.card, 36, B.blue); txt('A', 0, -90, 80, B.blue); eye(0, -10, 1.2, 1, 0.3); txt('LOOK AWAY', 0, 100, 40, B.white); });
        withPop(780, 560, popIn(t, wsr - 0.2, 0.35), -0.3, () => { card(-210, -170, 420, 340, B.card, 36, B.orange); txt('B', 0, -90, 80, B.orange); eye(0, -10, 1.2, 0, 0); txt('STARE', 0, 100, 40, B.white); });
        ring(300, 560, wa - 0.1, t, B.blue); ring(780, 560, wsr - 0.1, t, B.orange);
      }, cues: [[wh - 0.1, 'boing', 0.5], [wa - 0.1, 'pop', 0.5], [wsr - 0.1, 'pop', 0.5]] }); }

  // 13 comment which
  { const wc = Wd('comment', 13), ww = Wd('which', 13);
    shot(13, 'S14', 'comment bubble A or B', {
      byte: (t) => ({ mood: 'happy', look: [0, 0], armL: [150, -20 + Math.sin(t * 10) * 20], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'laugh', look: [0, 0] }),
      cam: [V3(0.6, 2.0, 0.6), V3(0.9, 2.0, 1.4), AT, null, 40, 0.014],
      gfx: (t) => {
        withPop(540, 380, popIn(t, wc - 0.1, 0.4), -0.2, () => { card(-340, -110, 680, 220, B.orange, 100); txt('COMMENT', 0, -26, 80, B.ink); txt('A  or  B', 0, 52, 56, B.ink, 800); });
        withPop(540, 650, popIn(t, ww - 0.1, 0.35), 0, () => { card(-300, -60, 600, 120, 'rgba(14,20,40,0.92)', 60, B.teal); for (let i = 0; i < 3; i++) { ctx.fillStyle = B.teal; ctx.globalAlpha = 0.4 + 0.6 * (Math.sin(t * 8 - i) * 0.5 + 0.5); ctx.beginPath(); ctx.arc(-60 + i * 60, 0, 14, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; });
        sparks(540, 380, wc, t);
      }, cues: [[wc - 0.1, 'pop', 0.6], [ww, 'plop', 0.4]] }); }

  // 14 loop ending
  { const wy = Wd('yes', 14), wl = Wd('liars', 14), we = Wd('eye', 14);
    shot(14, 'S15', 'pull back: liars CAN look you in the eye (loops to hook) + FOLLOW', {
      byte: (t) => ({ mood: 'smug', look: [0, 0], armR: [60, -50], talk: talk(t) * 0.6 }), client: (t) => ({ mood: 'sly', look: [0, 0] }),
      cam: [V3(0.9, 2.0, 0.7), V3(0.5, 2.6, 3.6), AT, null, 40, 0.012],
      gfx: (t) => {
        withPop(540, 320, popIn(t, wy - 0.1, 0.4), 0.2, () => { card(-380, -100, 760, 200, B.card, 40, B.gold); txt('YES, LIARS CAN', 0, -26, 70, B.white); txt('LOOK YOU IN THE EYE', 0, 46, 56, B.gold); });
        withPop(300, 600, popIn(t, we - 0.1, 0.35), 0.4, () => eye(0, 0, 1.2, 0, 0)); withPop(780, 600, popIn(t, we - 0.05, 0.35), -0.4, () => eye(0, 0, 1.2, 0, 0));
        withPop(540, 780, popIn(t, we + 0.5, 0.4), 0, () => { card(-240, -55, 480, 110, 'rgba(14,20,40,0.92)', 55, B.teal); txt('FOLLOW for part 2', 0, 2, 44, B.teal); });
        sparks(540, 320, wy, t);
      }, cues: [[wy - 0.1, 'ding', 0.7], [we + 0.5, 'pop', 0.5]] }); }

  // ---------- shared motion layer ----------
  const cuts = S.map((o) => o.at), TOTAL = L(14) + 3;
  const dots = (t) => { for (let i = 0; i < 14; i++) { const x = (i * 173 + t * (18 + (i % 4) * 9)) % 1140 - 30, y = 1880 - ((t * (40 + (i % 5) * 14) + i * 137) % 1900); ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = [B.teal, B.gold, B.white][i % 3]; ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 3, 0, TAU); ctx.fill(); ctx.restore(); } };
  const hud = (t) => { dots(t);
    const pk = clamp(t / TOTAL); ctx.fillStyle = 'rgba(11,16,32,0.35)'; ctx.fillRect(0, 0, 1080, 12); ctx.fillStyle = B.teal; ctx.fillRect(0, 0, 1080 * pk, 12); ctx.fillStyle = B.gold; ctx.fillRect(1080 * pk - 14, 0, 14, 12);
    ctx.save(); ctx.globalAlpha = 0.85; chip(540, 1800, '@psychobytesdaily', 'rgba(11,16,32,0.75)', B.white, 26); ctx.restore();
    const c = cuts.filter((x) => x <= t).pop() ?? 0, k = (t - c) / 0.14; if (c > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); } };
  S.forEach((o) => { const f = o.draw; o.draw = function (lt, d, t, blit) { f.call(this, lt, d, t, blit); if (EXTRA[o.id]) EXTRA[o.id](t); hud(t); }; });
  return { shots: S, cues: CUES };
}
