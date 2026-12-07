// WHY YOU OVERTHINK AT NIGHT — PsychoBytes Day 2 (Tall Tale 3D look + PsychoBytes motion graphics).
// Sets: a moonlit bedroom (hero set), a sunny main street, a sleep lab. Mascot "Byte": navy hoodie, orange beanie.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const talk = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
const B = { navy: '#0B1020', card: '#141A2E', teal: '#19D3C5', orange: '#FF8A3D', gold: '#FFC94A', white: '#F5F2EA', red: '#FF4D5E', ink: '#10131F' };

const LOOK = {
  byte: { body: '#2B3A66', pattern: 'plain', hat: 'beanie', hatCol: '#FF8A3D', neck: 'scarf', neckCol: '#19D3C5' },
  sci: { body: '#F2F2F0', pattern: 'plain', hat: 'none', neck: 'tie', neckCol: '#2E4E8A', extra: ['glasses'] },
  guy: { body: '#C9603F', hat: 'cap', hatCol: '#2E4E8A', neck: 'none' },
};
const person = (k, o) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);

// ── 2D motion-graphics helpers ─────────────────────────────────────────
function card(x, y, w, h, fill = B.card, r = 26, stroke = null) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); }
}
function txt(s, x, y, size, col = B.white, weight = 900, align = 'center', outline = 0) {
  ctx.font = `${weight} ${size}px Inter`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineJoin = 'round'; ctx.strokeStyle = B.ink; ctx.lineWidth = outline; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
const popIn = (t, t0, dur = 0.32) => (t < t0 ? 0 : eob(clamp((t - t0) / dur)));
function withPop(x, y, k, rot, fn) { if (k <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot * (1 - Math.min(1, k))); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, k * 1.6); fn(); ctx.restore(); }
function vignette(a = 0.5) { const g = ctx.createRadialGradient(540, 900, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, `rgba(5,8,20,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
function grade(col, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
function tab(x, y, w, label, col) {
  card(x, y, w, 96, '#F5F2EA', 18); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, 30, [18, 18, 0, 0]); ctx.fill();
  [0, 1, 2].forEach((i) => { ctx.fillStyle = ['#FF5F57', '#FEBC2E', '#28C840'][i]; ctx.beginPath(); ctx.arc(x + 22 + i * 22, y + 15, 7, 0, TAU); ctx.fill(); });
  txt(label, x + w / 2, y + 63, 30, B.ink, 800);
}
function brain(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = B.ink; ctx.lineWidth = 8;
  ctx.beginPath(); [[-40, -10, 52], [10, -30, 56], [50, 0, 50], [20, 34, 46], [-30, 30, 44]].forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(-14, 0, 6, 70); ctx.stroke(); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { room: { bloom: 0.45, aperture: 0.0012, maxblur: 0.009 }, street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, lab: { bloom: 0.25, aperture: 0.001, maxblur: 0.008 } };
  const mix = (a, b, k) => a.clone().lerp(b, k);
  const shoot = (scene, people, from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = mix(from, to, k); p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;   // handheld drift
    const tgt = (at2 ? mix(at, at2, k) : at).clone(); if (scene === BR.scene) { p.y += 0.32; tgt.y += 0.32; }
    cam.position.copy(p); cam.lookAt(tgt);
    people.forEach((q) => q.face(cam));
    E.render(scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };

  // ── BEDROOM (night) ──
  const nightScene = new THREE.Scene(); nightScene.background = new THREE.Color('#0E1734');
  { const moon = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshBasicMaterial({ color: '#FFF3C9', toneMapped: false })); moon.position.set(6, 9, -40); nightScene.add(moon);
    for (let i = 0; i < 90; i++) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.12 + (i % 3) * 0.05, 6), new THREE.MeshBasicMaterial({ color: '#DDE6FF', toneMapped: false })); st.position.set(((i * 37) % 80) - 40, ((i * 53) % 30) + 2, -45); nightScene.add(st); }
    const hill = new THREE.Mesh(new THREE.PlaneGeometry(200, 14), new THREE.MeshBasicMaterial({ color: '#0A1026' })); hill.position.set(0, -4, -38); nightScene.add(hill); }
  const nightCam = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 200); nightCam.position.set(0, 2, 0); nightCam.lookAt(0, 4, -40);
  const night = WD.snapshot(E, nightScene, nightCam);
  const BR = WD.interior(E, { w: 7, depth: 7, h: 3.8, wall: '#2A3556', motif: '#33406A', floor: '#6B4A34', ceiling: '#1A2140', view: night, bulbs: false, signText: null, counterOn: false, litter: false, picture: true });
  BR.sun.key.color.set('#9FB8FF'); BR.sun.key.intensity = 1.1;
  BR.scene.children.filter((o) => o.isHemisphereLight).forEach((h) => { h.color.set('#7F95D6'); h.groundColor.set('#1A1530'); h.intensity = 0.55; });
  BR.scene.children.filter((o) => o.isPointLight).forEach((p) => { p.intensity = 0; });
  const m = (c, o = {}) => WD.mat({ color: c, ...o });
  const bx = (w, h, d, mt, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
  const bed = new THREE.Group(); BR.scene.add(bed);
  bx(2.3, 0.35, 2.6, m('#5A3A28'), 0, 0.2, -5.55, bed);
  bx(2.2, 0.22, 2.5, m('#E9E4F0'), 0, 0.48, -5.55, bed);
  bx(2.4, 1.45, 0.16, m('#4A2F22'), 0, 0.72, -6.88, bed);
  bx(0.9, 0.22, 0.5, m('#F4F1E8'), -0.55, 0.7, -6.5, bed); bx(0.9, 0.22, 0.5, m('#F4F1E8'), 0.55, 0.7, -6.5, bed);
  bx(2.34, 0.62, 1.75, m('#E0703A'), 0, 0.88, -5.0, bed);
  bx(2.36, 0.06, 1.77, m('#FFC94A'), 0, 1.19, -5.0, bed);
  const ns = new THREE.Group(); ns.position.set(1.75, 0, -6.3); BR.scene.add(ns);
  bx(0.7, 0.7, 0.55, m('#6B4A34'), 0, 0.35, 0, ns);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.3, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#FFE2A8', emissive: '#FFB65C', emissiveIntensity: 1.6, side: THREE.DoubleSide })); lampShade.position.set(-0.12, 1.12, 0); ns.add(lampShade);
  bx(0.04, 0.38, 0.04, m('#2A2A33'), -0.12, 0.88, 0, ns);
  const phone = bx(0.16, 0.02, 0.3, new THREE.MeshStandardMaterial({ color: '#111111', emissive: '#7FB2FF', emissiveIntensity: 0 }), 0.16, 0.71, 0.05, ns);
  const notepad = bx(0.3, 0.02, 0.38, m('#FFF7DF'), 0.16, 0.71, 0.05, ns); notepad.visible = false;
  const lampLight = new THREE.PointLight('#FFB866', 9, 7, 1.5); lampLight.position.set(1.6, 1.25, -6.1); BR.scene.add(lampLight);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), m('#19D3C5', { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, -3.2); BR.scene.add(rug);
  const byte = person('byte'); BR.scene.add(byte.group);
  const inBed = () => { byte.at(0, 0.42, -5.85); };
  const roomPeople = [byte];
  const lampOn = (on) => { lampLight.intensity = on ? 9 : 0; lampShade.material.emissiveIntensity = on ? 1.6 : 0.05; };

  // ── STREET (day) ──
  const ST = WD.mainStreet(E, {});
  ST.sun.key.target.position.set(-4, 0, 0); ST.sun.key.position.set(5, 13, 6);
  const stByte = person('byte'); ST.scene.add(stByte.group);

  // ── SLEEP LAB ──
  const LB = WD.interior(E, { w: 7, depth: 6, wall: '#DDE7EE', motif: '#CFDCE6', floor: '#9AA5B1', ceiling: '#E8EEF2', signText: 'SLEEP LAB', counterOn: true, litter: false, picture: false, bulbs: true, view: night });
  const sci = person('sci'), guy = person('guy'); [sci, guy].forEach((p) => LB.scene.add(p.group));
  const poster = PR.poster(['BRAIN SCAN', '!AMYGDALA', 'vs. PFC'], { w: 1.2, h: 1.5, bg: '#F4F8FB', fg: '#141A2E', accent: '#FF8A3D' }); poster.position.set(-1.6, 2.1, -5.87); LB.scene.add(poster);
  const lab = () => { sci.at(2.55, 0, -2.6); guy.at(0.6, 0, -2.2); };

  // S01 · "It's 2 AM. Your body is exhausted,"
  { const st = cut(0), w2 = Wd('two', 0);
    add({ id: 'S01', at: st, note: 'moonlit bedroom, Byte sits up in bed wide awake; 2:00 AM clock pops in', draw(lt, d, t, blit) {
      lampOn(true); inBed(); phone.visible = true; phone.material.emissiveIntensity = 0; notepad.visible = false;
      byte.set({ mood: 'tired', look: [0.2, -0.3], blink: blink(t), armL: [15, 10], armR: [15, 10] });
      shoot(BR.scene, roomPeople, V3(0.4, 2.6, 2.2), V3(0.2, 2.0, -1.2), V3(0, 1.4, -6.0), V3(0, 1.55, -5.9), eio(clamp(lt / d)), { ...LK.room, fov: 40 }, 0.02, t);
      blit(); grade('#2B3A88', 0.35); vignette(0.55);
      withPop(540, 420, popIn(t, w2 - 0.1), -0.3, () => { card(-250, -95, 500, 190, 'rgba(14,20,40,0.92)', 30, B.gold); txt('2:00', -30, 0, 120, B.gold); txt('AM', 175, 22, 54, B.white, 800); });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.5 }); cue(w2 - 0.05, 'ding', { gain: 0.7 }); }

  // S02 · "but your brain just opened forty tabs."
  { const st = cut(1), w40 = Wd('forty', 1);
    add({ id: 'S02', at: st, note: 'close on Byte; browser tabs burst out around the head, counter 1→40', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: t > w40 - 0.3 ? 'shock' : 'worried', blink: blink(t), sweat: 1, armL: [40, -40], armR: [40, -40] });
      shoot(BR.scene, roomPeople, V3(0.15, 1.75, -2.6), V3(0.05, 1.72, -3.4), V3(0, 1.55, -5.85), null, eo(clamp(lt / d)), { ...LK.room, fov: 34 }, 0.015, t);
      blit(); grade('#2B3A88', 0.3); vignette(0.45);
      const names = ['exam?', 'that text', 'cringe', 'bills', '2019', 'what if', 'my ex', 'tomorrow'], cols = [B.teal, B.orange, B.gold, B.red];
      names.forEach((n, i) => { const k = popIn(t, st + 0.25 + i * 0.16, 0.35); const a = -Math.PI + 0.12 + i * (Math.PI - 0.24) / 7, r = 410 + (i % 2) * 30;
        withPop(540 + Math.cos(a) * r, 860 + Math.sin(a) * r * 0.95, k, 0.6, () => tab(-115, -48, 230, n, cols[i % 4])); });
      const n = Math.round(lerp(1, 40, eo(seg(t, st + 0.2, w40 + 0.1))));
      withPop(540, 300, popIn(t, st + 0.15), 0, () => { card(-210, -80, 420, 160, B.orange, 80); txt(`${n} TABS`, 0, 4, 84, B.ink); });
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => cue(st + 0.25 + i * 0.16, 'pop', { gain: 0.35 })); cue(w40, 'boing', { gain: 0.6 }); }

  // S03 · "Yeah. Me too. So here's what's going on."
  { const st = cut(2), wgo = Wd('so', 2);
    add({ id: 'S03', at: st, note: 'Byte gives the camera a knowing look, then the camera pulls back', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: t < wgo ? 'sly' : 'smug', look: [0, 0], blink: blink(t, 0.7), talk: t > wgo ? talk(t) : 0, armR: t > wgo ? [120, -60] : [15, 10] });
      shoot(BR.scene, roomPeople, V3(0.1, 1.7, -3.3), V3(-0.6, 2.1, -0.6), V3(0, 1.55, -5.85), V3(0, 1.4, -5.6), eio(clamp(lt / d)), { ...LK.room, fov: 38 }, 0.015, t);
      blit(); grade('#2B3A88', 0.3); vignette(0.45);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('me', 2), 'plop', { gain: 0.5 }); }

  // S04 · "In the day, noise keeps your mind busy."
  { const st = cut(3), wn = Wd('noise', 3);
    add({ id: 'S04', at: st, note: 'sunny busy main street, Byte walks through; noise bubbles bounce around', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); stByte.at(-3.2, 0.18, -4 + k * 3); stByte.set({ legs: 'walk', phase: t * 8, mood: 'happy', blink: blink(t) });
      shoot(ST.scene, [...ST.people, stByte], V3(1.2, 2.4, 6), V3(0.2, 2.0, 2.5), V3(-3.2, 1.5, -2.5), V3(-3.2, 1.4, -1.2), k, { ...LK.street, fov: 42 }, 0.02, t);
      blit();
      [['BEEP', B.gold, 230, 520], ['PING!', B.teal, 820, 600], ['HONK', B.orange, 300, 880], ['ding', B.white, 810, 960]].forEach(([s, c, x, y], i) => {
        withPop(x, y + Math.sin(t * 6 + i) * 10, popIn(t, st + 0.2 + i * 0.2), 0.4, () => { card(-120, -55, 240, 110, c, 55); txt(s, 0, 2, 54, B.ink); }); });
      withPop(540, 300, popIn(t, wn - 0.1), 0, () => { card(-180, -60, 360, 120, B.card, 30, B.gold); txt('DAYTIME', 0, 2, 60, B.gold); });
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(st + 0.2 + i * 0.2, 'pop', { gain: 0.35 })); }

  // S05 · "But at night it's quiet, with nothing to distract you,"
  { const st = cut(4), wq = Wd('quiet', 4);
    add({ id: 'S05', at: st, note: 'wide moonlit bedroom crane-down; a volume meter drains to zero', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: 'neutral', look: [0.5, 0.2], blink: blink(t, 1.2) });
      shoot(BR.scene, roomPeople, V3(-2.2, 3.3, 0.6), V3(-1.2, 2.2, -0.8), V3(0, 1.0, -5.6), null, eio(clamp(lt / d)), { ...LK.room, fov: 44 }, 0.01, t);
      blit(); grade('#2B3A88', 0.4); vignette(0.6);
      const lv = 1 - eo(seg(t, wq - 0.2, wq + 0.9));
      withPop(540, 330, popIn(t, st + 0.1), 0, () => { card(-260, -70, 520, 140, 'rgba(14,20,40,0.9)', 70); txt('NOISE', -150, 2, 44, B.white, 900);
        for (let i = 0; i < 8; i++) { ctx.fillStyle = i / 8 < lv ? B.teal : 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(-40 + i * 34, 30 - (12 + i * 7), 22, 12 + i * 7, 6); ctx.fill(); } });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // S06 · "so your brain starts replaying every unfinished thing."
  { const st = cut(5), wr = Wd('replaying', 5);
    add({ id: 'S06', at: st, note: 'Byte worried; thought cards orbit the head like a replay loop', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: 'worried', look: [0.3, -0.6], blink: blink(t), armL: [70, -110], armR: [70, -110] });
      shoot(BR.scene, roomPeople, V3(-0.5, 1.8, -2.4), V3(0.4, 1.75, -2.9), V3(0, 1.55, -5.85), null, eio(clamp(lt / d)), { ...LK.room, fov: 36 }, 0.015, t);
      blit(); grade('#2B3A88', 0.3); vignette(0.45);
      const k = popIn(t, wr - 0.15, 0.4), items = ['unpaid fee', 'left on read', 'deadline', 'that face I made'];
      if (k > 0) items.forEach((s, i) => { const a = t * 1.6 + i * TAU / 4; const x = 540 + Math.cos(a) * 340, y = 700 + Math.sin(a) * 150, sc = k * (0.85 + 0.15 * Math.sin(a));
        ctx.save(); ctx.globalAlpha = Math.min(1, k) * (0.65 + 0.35 * Math.sin(a)); ctx.translate(x, y); ctx.scale(sc, sc); card(-150, -40, 300, 80, '#F5F2EA', 40); txt(s, 0, 2, 36, B.ink, 800); ctx.restore(); });
      withPop(540, 330, popIn(t, wr - 0.1), 0, () => { card(-150, -55, 300, 110, B.red, 55); txt('REPLAY', 0, 3, 58, B.white); });
    } });
    cue(st, 'whoosh'); cue(wr - 0.1, 'boing', { gain: 0.45 }); }

  // S07 · "That awkward text. Tomorrow's exam."
  { const st = cut(6), wt = Wd('text', 6), we = Wd('exam', 6);
    add({ id: 'S07', at: st, note: 'phone lights up on the nightstand; an awkward text card then an exam card slam in', draw(lt, d, t, blit) {
      lampOn(true); inBed(); phone.material.emissiveIntensity = 2.2;
      byte.set({ mood: t > we ? 'shock' : 'worried', look: [0.8, 0.3], blink: blink(t), sweat: 1 });
      shoot(BR.scene, roomPeople, V3(0.9, 1.75, -2.5), V3(0.45, 1.7, -3.0), V3(0.25, 1.5, -5.9), null, eio(clamp(lt / d)), { ...LK.room, fov: 38 }, 0.01, t);
      blit(); grade('#2B3A88', 0.3); vignette(0.45);
      withPop(330, 520, popIn(t, wt - 0.25), -0.25, () => { card(-230, -90, 460, 180, '#2F6BFF', 44); txt('"haha ok"', 0, -18, 56, B.white, 800); txt('sent 11:52 PM', 0, 46, 30, '#CFE0FF', 700); });
      withPop(770, 1060, popIn(t, we - 0.2), 0.25, () => { card(-220, -110, 440, 220, '#F5F2EA', 18); txt('EXAM', 0, -50, 70, B.red); txt('TOMORROW 9:00', 0, 30, 40, B.ink, 800); });
    } });
    cue(st, 'whoosh'); cue(wt - 0.2, 'ding', { gain: 0.6 }); cue(we - 0.15, 'stamp', { gain: 0.6 }); }

  // S08 · "Something you said in 2019."
  { const st = cut(7), wy = Wd('twenty', 7);
    add({ id: 'S08', at: st, note: 'punch-in on Byte cringing; a faded 2019 polaroid memory spins in', draw(lt, d, t, blit) {
      lampOn(true); inBed(); phone.material.emissiveIntensity = 0; byte.set({ mood: t > wy ? 'dizzy' : 'worried', blink: blink(t), sweat: 1, armL: [150, -150], armR: [150, -150] });
      const punch = t < wy - 0.05 ? 0 : eob(clamp((t - wy + 0.05) / 0.25));
      shoot(BR.scene, roomPeople, V3(0, 1.7, -3.2), V3(0, 1.65, -4.1), V3(0, 1.6, -5.85), null, clamp(0.2 + punch * 0.8), { ...LK.room, fov: 34 }, 0.02, t);
      blit(); grade('#6B4A2A', 0.25); vignette(0.5);
      withPop(540, 520, popIn(t, wy - 0.1, 0.4), -1.2, () => { ctx.rotate(-0.08); card(-200, -230, 400, 460, '#F4EEDB', 8); ctx.fillStyle = '#8C7A5E'; ctx.fillRect(-170, -200, 340, 300); txt('"you too!"', 0, -55, 50, '#F4EEDB', 900); txt('(to the waiter)', 0, 5, 30, '#F4EEDB', 700); txt('2019', 0, 170, 64, B.ink, 900); });
    } });
    cue(st, 'whoosh'); cue(wy - 0.05, 'boing', { gain: 0.7 }); }

  // S09 · "And being tired makes it worse."
  { const st = cut(8), ww = Wd('worse', 8);
    add({ id: 'S09', at: st, note: 'Byte slumps, tired; a battery icon drains from teal to red', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: 'tired', look: [0, 0.4], blink: blink(t), lean: -6 });
      shoot(BR.scene, roomPeople, V3(-1.0, 2.2, -2.8), V3(-0.6, 1.9, -3.4), V3(0, 1.4, -5.85), null, eio(clamp(lt / d)), { ...LK.room, fov: 38 }, 0.01, t);
      blit(); grade('#2B3A88', 0.35); vignette(0.5);
      const lv = 1 - eo(seg(t, st + 0.2, ww + 0.2)); const col = lv > 0.5 ? B.teal : lv > 0.2 ? B.gold : B.red;
      withPop(540, 360, popIn(t, st + 0.1), 0, () => { card(-200, -80, 380, 160, 'rgba(14,20,40,0.9)', 26, B.white); ctx.fillStyle = B.white; ctx.fillRect(185, -28, 22, 56);
        ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-180, -60, 340 * Math.max(0.04, lv), 120, 14); ctx.fill(); txt(`${Math.round(lv * 100)}%`, -10, 2, 60, B.white, 900, 'center', 10); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ww, 'plop', { gain: 0.5 }); }

  // S10 · "In a Berkeley study, after a night with no sleep,"
  { const st = cut(9), wb = Wd('berkeley', 9);
    add({ id: 'S10', at: st, note: 'sleep lab: scientist with notes, a yawning volunteer; UC BERKELEY lower-third', draw(lt, d, t, blit) {
      lab(); sci.set({ mood: 'smug', holdR: PROPS.paper('DATA'), armR: [60, -60], v: 'p', blink: blink(t) }); guy.set({ mood: 'tired', blink: blink(t, 1), armL: [150, -40], talk: 0.8 });
      shoot(LB.scene, [sci, guy], V3(-1.6, 2.0, 2.0), V3(-0.6, 1.8, 0.8), V3(1.5, 1.4, -2.4), null, eio(clamp(lt / d)), { ...LK.lab, fov: 40 }, 0.01, t);
      blit();
      const k = eo(clamp((t - wb + 0.1) / 0.35)); ctx.save(); ctx.translate(lerp(-700, 0, k), 0);
      card(60, 1000, 640, 150, B.card, 20); ctx.fillStyle = B.gold; ctx.fillRect(60, 1000, 16, 150); txt('UC BERKELEY', 110, 1048, 52, B.white, 900, 'left'); txt('Sleep study · 2007', 110, 1108, 38, B.gold, 800, 'left'); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(wb, 'ding', { gain: 0.5 }); }

  // S11 · "the brain's alarm center reacted over 60% more,"
  { const st = cut(10), w60 = Wd('sixty', 10);
    add({ id: 'S11', at: st, note: 'blurred lab; a big brain with a pulsing orange alarm, bars rise to +60%', draw(lt, d, t, blit) {
      lab(); sci.set({ mood: 'shock', blink: blink(t), holdR: null, v: 'n' }); guy.set({ mood: 'tired' });
      shoot(LB.scene, [sci, guy], V3(-0.2, 1.8, 0.6), V3(0.2, 1.8, 0.2), V3(1.5, 1.5, -2.4), null, eio(clamp(lt / d)), { ...LK.lab, fov: 40, aperture: 0.004, maxblur: 0.02 }, 0, t);
      blit(); ctx.fillStyle = 'rgba(11,16,32,0.55)'; ctx.fillRect(0, 0, 1080, 1920);
      const pulse = 0.5 + 0.5 * Math.sin(t * 14);
      withPop(540, 620, popIn(t, st + 0.05, 0.4), 0, () => { brain(0, 0, 2.2, '#F2A7B8'); ctx.save(); ctx.globalAlpha = 0.5 + pulse * 0.5; ctx.fillStyle = B.orange; ctx.beginPath(); ctx.arc(20, 40, 42, 0, TAU); ctx.fill(); ctx.restore(); txt('ALARM CENTER', 20, -215, 46, B.orange, 900, 'center', 10); });
      const g = eo(seg(t, w60 - 0.4, w60 + 0.5)), pct = Math.round(60 * g);
      withPop(540, 1040, popIn(t, st + 0.3), 0, () => { card(-360, -50, 720, 180, B.card, 24); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-130, -10, 300, 40); ctx.fillStyle = B.orange; ctx.fillRect(-130, 60, 300 * (1 + 0.6 * g), 40);
        txt('rested', -150, 10, 30, B.white, 800, 'right'); txt('no sleep', -150, 80, 30, B.white, 800, 'right'); });
      withPop(540, 280, popIn(t, w60 - 0.1), 0.2, () => { txt(`+${pct}%`, 0, 0, 170, B.gold, 900, 'center', 22); });
    } });
    cue(st, 'whoosh'); cue(w60, 'boing', { gain: 0.7 }); }

  // S12 · "while the part that calms it down barely checked in."
  { const st = cut(11), wc = Wd('calms', 11);
    add({ id: 'S12', at: st, note: 'the teal CALM-DOWN light flickers and dims; BRAKES OFF badge', draw(lt, d, t, blit) {
      lab(); sci.set({ mood: 'worried', blink: blink(t), sweat: 1, armL: [40, -60] }); guy.set({ mood: 'tired' });
      shoot(LB.scene, [sci, guy], V3(0.2, 1.8, 0.2), V3(0.9, 1.75, -0.2), V3(2.2, 1.5, -2.6), null, eio(clamp(lt / d)), { ...LK.lab, fov: 38, aperture: 0.004, maxblur: 0.02 }, 0, t);
      blit(); ctx.fillStyle = 'rgba(11,16,32,0.55)'; ctx.fillRect(0, 0, 1080, 1920);
      const dim = eo(seg(t, wc, wc + 1.2)), flick = dim > 0.2 && Math.sin(t * 40) > 0.6 ? 0.4 : 1;
      withPop(540, 600, popIn(t, st + 0.05, 0.3), 0, () => { brain(0, 0, 2.2, '#F2A7B8'); ctx.save(); ctx.globalAlpha = (1 - dim * 0.85) * flick; ctx.fillStyle = B.teal; ctx.beginPath(); ctx.arc(-80, -40, 48, 0, TAU); ctx.fill(); ctx.restore();
        txt('CALM-DOWN', -40, -240, 50, B.teal, 900, 'center', 10); txt('(prefrontal cortex)', -40, -185, 32, B.white, 700, 'center', 6); });
      withPop(540, 1060, popIn(t, wc + 0.5), 0, () => { card(-250, -60, 500, 120, B.red, 60); txt('BRAKES: OFF', 0, 3, 56, B.white); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wc + 0.5, 'stamp', { gain: 0.6 }); }

  // S13 · "So tiny worries start to feel huge."
  { const st = cut(12), wh = Wd('huge', 12);
    add({ id: 'S13', at: st, note: 'back in bed: a tiny worry bubble balloons into a giant red one', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: t > wh - 0.1 ? 'shock' : 'worried', blink: blink(t), sweat: 1, look: [-0.4, -0.7] });
      shoot(BR.scene, roomPeople, V3(0.6, 1.4, -2.3), V3(0.3, 1.3, -3.0), V3(0, 1.75, -5.85), null, eio(clamp(lt / d)), { ...LK.room, fov: 40 }, 0.015, t);
      blit(); grade('#2B3A88', 0.3); vignette(0.45);
      const g = lerp(0.25, 1.3, eob(seg(t, wh - 0.5, wh + 0.1)));
      ctx.save(); ctx.translate(560, 520); ctx.scale(g, g); ctx.fillStyle = B.red; ctx.strokeStyle = B.ink; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.ellipse(0, 0, 230, 170, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-120, 200, 30, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-170, 260, 16, 0, TAU); ctx.fill(); ctx.stroke();
      txt('WHAT IF...?', 0, 4, 72, B.white, 900); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(wh - 0.1, 'boing', { gain: 0.8 }); }

  // S14 · "Here's a trick that actually worked in a sleep lab."
  { const st = cut(13), wt = Wd('trick', 13);
    add({ id: 'S14', at: st, note: 'Byte perks up, finger raised; a gold LAB-TESTED TRICK card slides in with sparks', draw(lt, d, t, blit) {
      lampOn(true); inBed(); byte.set({ mood: 'smug', look: [0, 0], blink: blink(t), armR: [150, -20], talk: talk(t) * 0.6 });
      shoot(BR.scene, roomPeople, V3(-0.8, 1.7, -2.2), V3(-0.3, 1.75, -3.2), V3(0, 1.55, -5.85), null, eio(clamp(lt / d)), { ...LK.room, fov: 36 }, 0.015, t);
      blit(); grade('#3A2A10', 0.2); vignette(0.4);
      withPop(540, 360, popIn(t, wt - 0.15, 0.4), -0.2, () => { card(-300, -90, 600, 180, B.gold, 30); txt('LAB-TESTED TRICK', 0, 3, 62, B.ink); });
      for (let i = 0; i < 8; i++) { const k = seg(t, wt, wt + 0.6), a = i * TAU / 8; if (k > 0 && k < 1) { ctx.globalAlpha = 1 - k; ctx.fillStyle = B.gold; ctx.beginPath(); ctx.arc(540 + Math.cos(a) * (310 + k * 140), 360 + Math.sin(a) * (110 + k * 90), 12 * (1 - k) + 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }
    } });
    cue(st, 'whoosh'); cue(wt - 0.1, 'sparkle', { gain: 0.6 }); }

  // S15 · "Take five minutes and write tomorrow's to-do list."
  { const st = cut(14), w5 = Wd('five', 14), wl = Wd('list', 14);
    add({ id: 'S15', at: st, note: 'Byte holds a TO-DO page; a to-do list writes itself line by line, 5:00 timer', draw(lt, d, t, blit) {
      lampOn(true); inBed(); notepad.visible = true; phone.visible = false;
      byte.set({ mood: 'happy', look: [0.6, 0.5], blink: blink(t), armR: [60, -80], holdR: PROPS.paper('TO-DO'), v: 'todo' });
      shoot(BR.scene, roomPeople, V3(1.1, 1.9, -3.0), V3(0.8, 1.8, -3.6), V3(0.4, 1.3, -5.9), null, eio(clamp(lt / d)), { ...LK.room, fov: 38 }, 0.01, t);
      blit(); grade('#3A2A10', 0.15); vignette(0.4);
      withPop(250, 300, popIn(t, w5 - 0.1), 0, () => { card(-140, -60, 280, 120, B.teal, 60); txt('5:00', 0, 3, 64, B.ink); });
      withPop(720, 760, popIn(t, st + 0.3, 0.4), 0.15, () => { ctx.rotate(0.04); card(-230, -270, 460, 540, '#FFF7DF', 14); ctx.fillStyle = B.orange; ctx.fillRect(-230, -270, 460, 60);
        txt('TOMORROW', 0, -240, 40, B.ink, 900); ['email teacher', 'finish slides', 'call mom', 'gym 6pm'].forEach((r, i) => { const k = seg(t, st + 0.6 + i * 0.45, st + 1.0 + i * 0.45); if (k <= 0) return;
          ctx.save(); ctx.beginPath(); ctx.rect(-200, -170 + i * 100, 420 * k, 80); ctx.clip(); ctx.strokeStyle = B.ink; ctx.lineWidth = 5; ctx.strokeRect(-190, -150 + i * 100, 40, 40); txt(r, -130, -130 + i * 100, 40, '#22304F', 700, 'left'); ctx.restore(); }); });
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(st + 0.6 + i * 0.45, 'plop', { gain: 0.3 })); cue(wl, 'ding', { gain: 0.4 }); }

  // S16 · "People who did it fell asleep about nine minutes faster."
  { const st = cut(15), w9 = Wd('nine', 15);
    add({ id: 'S16', at: st, note: 'two bars: no list ~25 min vs to-do list ~16 min; -9 MIN badge', draw(lt, d, t, blit) {
      lampOn(true); inBed(); notepad.visible = true; byte.set({ mood: 'happy', blink: blink(t) });
      shoot(BR.scene, roomPeople, V3(-1.6, 2.6, -1.2), V3(-1.0, 2.4, -2.0), V3(0, 1.2, -5.7), null, eio(clamp(lt / d)), { ...LK.room, fov: 40, aperture: 0.003, maxblur: 0.016 }, 0, t);
      blit(); ctx.fillStyle = 'rgba(11,16,32,0.5)'; ctx.fillRect(0, 0, 1080, 1920);
      const k = eo(seg(t, st + 0.3, st + 1.6));
      withPop(540, 680, popIn(t, st + 0.1), 0, () => { card(-430, -200, 860, 400, B.card, 28); txt('MINUTES TO FALL ASLEEP', 0, -150, 38, B.white, 800);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-380, -80, 700, 70); ctx.fillRect(-380, 50, 700, 70);
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-380, -80, 700 * k, 70); ctx.fillStyle = B.teal; ctx.fillRect(-380, 50, 448 * k, 70);
        txt('no list', -365, -45, 30, B.ink, 900, 'left'); txt(`${Math.round(25 * k)}`, 335, -45, 44, B.white, 900, 'left'); txt('to-do list', -365, 85, 30, B.ink, 900, 'left'); txt(`${Math.round(16 * k)}`, 85, 85, 44, B.teal, 900, 'left'); });
      withPop(540, 300, popIn(t, w9 - 0.1, 0.4), -0.25, () => { card(-220, -90, 440, 180, B.gold, 90); txt('-9 MIN', 0, 4, 100, B.ink); });
    } });
    cue(st, 'whoosh'); cue(w9 - 0.05, 'boing', { gain: 0.7 }); }

  // S17 · "The paper holds the worries, so your brain doesn't have to."
  { const st = cut(16), wp = Wd('paper', 16);
    add({ id: 'S17', at: st, note: 'the worry cards fly out of Byte head and drop into the notepad; Byte relaxes', draw(lt, d, t, blit) {
      lampOn(true); inBed(); notepad.visible = true; const rel = t > wp + 1.0;
      byte.set({ mood: rel ? 'happy' : 'neutral', blink: blink(t), lean: rel ? 4 : 0 });
      shoot(BR.scene, roomPeople, V3(0.2, 1.9, -2.6), V3(0.0, 1.8, -3.1), V3(0, 1.45, -5.85), null, eio(clamp(lt / d)), { ...LK.room, fov: 40 }, 0.01, t);
      blit(); grade('#3A2A10', 0.15); vignette(0.4);
      const pad = [820, 1060];
      withPop(pad[0], pad[1], 1, 0, () => { card(-110, -130, 220, 260, '#FFF7DF', 10); ctx.fillStyle = B.orange; ctx.fillRect(-110, -130, 220, 36);
        for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(34,48,79,0.5)'; ctx.fillRect(-80, -70 + i * 48, 160 * seg(t, wp + i * 0.25 + 0.6, wp + i * 0.25 + 0.8), 10); } });
      ['deadline', 'that text', 'exam', 'what if'].forEach((s, i) => { const k = eio(seg(t, wp + i * 0.25, wp + 0.7 + i * 0.25)); if (k >= 1) return;
        const x = lerp(540 + (i - 1.5) * 170, pad[0], k), y = lerp(560 - (i % 2) * 90, pad[1], k) - Math.sin(k * Math.PI) * 160;
        ctx.save(); ctx.translate(x, y); ctx.scale(1 - k * 0.7, 1 - k * 0.7); ctx.rotate(k * 2); card(-110, -36, 220, 72, '#F5F2EA', 36); txt(s, 0, 2, 32, B.ink, 800); ctx.restore(); });
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(wp + 0.65 + i * 0.25, 'plop', { gain: 0.35 })); }

  // S18 · "So tonight, write it down, and let your brain clock out."
  { const st = cut(17), wc = Wd('clock', 17);
    add({ id: 'S18', at: st, note: 'Byte smiles, the lamp clicks off on "clock out", moonlight, Zzz floats up; FOLLOW card', draw(lt, d, t, blit) {
      inBed(); notepad.visible = true; const off = t > wc - 0.05; lampOn(!off);
      byte.set({ mood: off ? 'tired' : 'happy', blink: off ? 1 : blink(t), look: [0, 0], armR: off ? [15, 10] : [120, -40] });
      shoot(BR.scene, roomPeople, V3(-0.6, 2.0, -2.2), V3(0.6, 2.8, 0.4), V3(0, 1.4, -5.85), V3(0, 1.2, -5.6), eio(clamp(lt / d)), { ...LK.room, fov: 40 }, 0.01, t);
      blit(); grade('#2B3A88', off ? 0.5 : 0.3); vignette(off ? 0.7 : 0.45);
      if (off) ['z', 'Z', 'Z'].forEach((z, i) => { const k = clamp((t - wc - i * 0.35) / 1.4); if (k <= 0) return; ctx.globalAlpha = 1 - k * 0.6; txt(z, 700 + i * 55 + Math.sin(t * 3 + i) * 12, 700 - k * 260 - i * 40, 60 + i * 18, B.teal, 900, 'center', 10); ctx.globalAlpha = 1; });
      withPop(540, 330, popIn(t, wc + 0.6, 0.45), 0, () => { card(-330, -85, 660, 170, 'rgba(14,20,40,0.92)', 85, B.teal); txt('FOLLOW', -120, 2, 62, B.teal); txt('for part 2', 135, 4, 44, B.white, 800); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wc - 0.05, 'tock', { gain: 0.9 }); }

  return { shots: S, cues: CUES };
}
