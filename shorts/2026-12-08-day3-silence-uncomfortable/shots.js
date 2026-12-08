// WHY SILENCE MAKES PEOPLE UNCOMFORTABLE — PsychoBytes Day 3 (Style v2 + Reference 2 look).
// Sets: a warm dusk café (hero set), a dark "brain space" with a glowing orange grid + bokeh, a bare white test room,
// and a sunset meadow for the ending. Mascot "Byte": navy body, orange beanie, teal scarf.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const talk = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
const B = { navy: '#0B1020', card: '#141A2E', teal: '#19D3C5', orange: '#FF8A3D', gold: '#FFC94A', white: '#F5F2EA', red: '#FF4D5E', ink: '#10131F' };

const LOOK = {
  byte: { body: '#2B3A66', pattern: 'plain', hat: 'beanie', hatCol: '#FF8A3D', neck: 'scarf', neckCol: '#19D3C5' },
  mia: { body: '#E9A23B', pattern: 'plain', hat: 'bun', hatCol: '#3A2418', neck: 'collar', neckCol: '#F5F2EA', extra: ['blush'] },
  sam: { body: '#3F7F6E', pattern: 'stripes', patCol: '#2F6153', hat: 'cap', hatCol: '#C9603F', neck: 'none', extra: ['glasses'] },
};
const person = (k, o) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, o);

// ── 2D motion-graphics helpers (Reference 2: glossy cards, pills with a dot, eased pop-ins) ──
function card(x, y, w, h, fill = B.card, r = 26, stroke = null) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h * 0.6);
  g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h * 0.6); ctx.restore();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); }
}
function txt(s, x, y, size, col = B.white, weight = 900, align = 'center', outline = 0) {
  ctx.font = `${weight} ${size}px Inter`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineJoin = 'round'; ctx.strokeStyle = B.ink; ctx.lineWidth = outline; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function serif(s, x, y, size, col = B.orange, align = 'center') { ctx.font = `italic 700 ${size}px Caladea`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); }
const popIn = (t, t0, dur = 0.32) => (t < t0 ? 0 : eob(clamp((t - t0) / dur)));
function withPop(x, y, k, rot, fn) { if (k <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot * (1 - Math.min(1, k))); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, k * 1.6); fn(); ctx.restore(); }
function vignette(a = 0.5) { const g = ctx.createRadialGradient(540, 900, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, `rgba(5,8,20,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
function grade(col, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
function warmLeak(a = 0.35) { const g = ctx.createRadialGradient(1080, 300, 50, 1080, 300, 900); g.addColorStop(0, `rgba(255,138,61,${a})`); g.addColorStop(1, 'rgba(255,138,61,0)'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
function dim(a = 0.55) { ctx.fillStyle = `rgba(11,16,32,${a})`; ctx.fillRect(0, 0, 1080, 1920); }
function pill(label, w, col = B.card, fg = B.white, dot = B.white, size = 44) {
  card(-w / 2, -42, w, 84, col, 42); ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 9, 0, TAU); ctx.fill(); txt(label, 18, 2, size, fg, 900);
}
function sweep(x, y, w, h, k, r = 30) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
  const sx = x - 200 + (w + 400) * k, g = ctx.createLinearGradient(sx - 90, 0, sx + 90, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore(); }
function lowerThird(title, sub, t, t0, col = B.gold) {
  const k = eo(clamp((t - t0) / 0.35)); if (k <= 0) return; ctx.save(); ctx.translate(lerp(-760, 0, k), 0);
  card(60, 1030, 700, 150, 'rgba(20,26,46,0.94)', 22); ctx.fillStyle = col; ctx.fillRect(60, 1030, 14, 150);
  txt(title, 110, 1080, 48, B.white, 900, 'left'); txt(sub, 110, 1138, 36, col, 800, 'left'); ctx.restore(); sweep(60, 1030, 700, 150, seg(t, t0 + 0.35, t0 + 1.0), 22);
}
function ring(x, y, r, k, col, w = 26, back = 'rgba(255,255,255,0.14)') {
  ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = back; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  if (k > 0) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); } ctx.lineCap = 'butt';
}
function bubble(w, h, col, tail = 'l') {
  card(-w / 2, -h / 2, w, h, col, 40); ctx.fillStyle = col; ctx.beginPath(); const tx = tail === 'l' ? -w / 2 + 60 : w / 2 - 60;
  ctx.moveTo(tx - 22, h / 2 - 4); ctx.lineTo(tx + (tail === 'l' ? -30 : 30), h / 2 + 40); ctx.lineTo(tx + 22, h / 2 - 4); ctx.fill();
}
function warnSign(s, col = B.red) { ctx.fillStyle = col; ctx.strokeStyle = B.ink; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, -120 * s); ctx.lineTo(130 * s, 100 * s); ctx.lineTo(-130 * s, 100 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); txt('!', 0, 20 * s, 150 * s, B.white, 900); }
function bolt(x, y, s, col = B.gold) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = B.ink; ctx.lineWidth = 8; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(20, -100); ctx.lineTo(-50, 10); ctx.lineTo(0, 10); ctx.lineTo(-20, 100); ctx.lineTo(55, -20); ctx.lineTo(5, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function brain(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = B.ink; ctx.lineWidth = 8;
  ctx.beginPath(); [[-40, -10, 52], [10, -30, 56], [50, 0, 50], [20, 34, 46], [-30, 30, 44]].forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(-14, 0, 6, 70); ctx.stroke(); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { cafe: { bloom: 0.55, aperture: 0.0016, maxblur: 0.011, warm: 0.05 }, grid: { bloom: 0.55, bloomThreshold: 0.92, aperture: 0.002, maxblur: 0.014 }, white: { bloom: 0.2, aperture: 0.0012, maxblur: 0.008 }, field: { bloom: 0.35, aperture: 0.0014, maxblur: 0.01, warm: 0.06 } };
  const mix = (a, b, k) => a.clone().lerp(b, k);
  const shoot = (scene, people, from, to, at, at2, k, look, shake = 0, t = 0) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const p = mix(from, to, k); p.x += Math.sin(t * 1.7) * shake; p.y += Math.sin(t * 2.3 + 1) * shake * 0.7;
    const tgt = (at2 ? mix(at, at2, k) : at).clone();
    cam.position.copy(p); cam.lookAt(tgt);
    people.forEach((q) => q.face(cam));
    E.render(scene, cam, { ...look, t, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const m = (c, o = {}) => WD.mat({ color: c, ...o });
  const bx = (w, h, d, mt, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
  const cy = (r1, r2, h, mt, x, y, z, parent, sg = 28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sg), mt); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; };
  const glow = (c, i = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, toneMapped: false });

  // ── CAFÉ at dusk (hero set) ──
  const DS = WD.mainStreet(E, { dusk: true });
  const dCam = new THREE.PerspectiveCamera(48, 4 / 3, 0.1, 400); dCam.position.set(0, 2.2, 10); dCam.lookAt(0, 2.5, -10);
  const dusk = WD.snapshot(E, DS.scene, dCam);
  const CF = WD.interior(E, { w: 7, depth: 6, h: 3.6, wall: '#24363C', motif: '#2D454C', floor: '#7A5236', ceiling: '#1B272B', view: dusk, bulbs: true, signText: 'COFFEE · OPEN LATE', counterOn: true, litter: false, picture: true });
  CF.sun.key.color.set('#FFB27A'); CF.sun.key.intensity = 1.6;
  const cafe = CF.scene;
  const tbl = new THREE.Group(); tbl.position.set(-0.6, 0, -3.1); cafe.add(tbl);
  cy(0.5, 0.5, 0.05, m('#3A2418', { roughness: 0.35 }), 0, 1.05, 0, tbl); cy(0.05, 0.05, 1.0, m('#1E1E24', { metalness: 0.6, roughness: 0.4 }), 0, 0.52, 0, tbl); cy(0.28, 0.3, 0.04, m('#1E1E24'), 0, 0.02, 0, tbl);
  [[-0.22, 0.1, '#F5F2EA'], [0.2, -0.05, '#19D3C5']].forEach(([x, z, c]) => { cy(0.06, 0.05, 0.11, m(c, { roughness: 0.3 }), x, 1.13, z, tbl, 16); });
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glow(i % 3 ? '#FFC94A' : '#FF8A3D', 3)); b.position.set(-3.2 + i * 0.49, 3.0 - Math.sin((i / 13) * Math.PI) * 0.35, -5.75); cafe.add(b); }
  const rim = new THREE.PointLight('#FF8A3D', 7, 6, 1.5); rim.position.set(1.4, 2.0, -4.4); cafe.add(rim);
  const byte = person('byte'), mia = person('mia'), sam = person('sam');
  [byte, mia, sam].forEach((p) => cafe.add(p.group));
  const duo = () => { byte.at(-1.35, 0, -3.05); mia.at(0.15, 0, -3.05); sam.group.visible = false; };
  const trio = () => { byte.at(-1.45, 0, -2.85); mia.at(0.25, 0, -2.85); sam.at(-0.6, 0, -3.85); sam.group.visible = true; };

  // ── BRAIN SPACE: dark, glowing orange grid floor, bokeh ──
  const GS = new THREE.Scene(); GS.background = new THREE.Color('#080C1A'); GS.environment = E.envMap; GS.environmentIntensity = 0.25;
  GS.fog = new THREE.Fog('#080C1A', 8, 30);
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), m('#0C1226', { roughness: 0.35, metalness: 0.3 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; GS.add(fl);
    const grid = new THREE.GridHelper(80, 64, '#FF8A3D', '#FF8A3D'); grid.position.y = 0.01; grid.material.transparent = true; grid.material.opacity = 0.55; grid.material.toneMapped = false; GS.add(grid);
    for (let i = 0; i < 60; i++) { const a = (i * 2.399) % TAU, r = 5 + ((i * 37) % 17); const b = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 4) * 0.05, 10, 8), glow([B.teal, B.orange, B.gold][i % 3], 2.2));
      b.position.set(Math.cos(a) * r, 0.6 + ((i * 53) % 40) / 10, -Math.abs(Math.sin(a) * r) - 3); GS.add(b); }
    GS.add(new THREE.HemisphereLight('#6F86C8', '#140E1E', 0.7));
    const key = new THREE.DirectionalLight('#FFF1DE', 1.3); key.position.set(3, 6, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); GS.add(key, key.target);
    const or = new THREE.PointLight('#FF8A3D', 6, 8, 1.4); or.position.set(-1.6, 2.2, -1.4); GS.add(or);
    const tl = new THREE.PointLight('#19D3C5', 4, 8, 1.4); tl.position.set(1.8, 1.6, -1.2); GS.add(tl); }
  const gByte = person('byte'); GS.add(gByte.group); gByte.at(0, 0, 0);
  const alarmL = new THREE.PointLight('#FF2A3A', 0, 10, 1.2); alarmL.position.set(0, 3, 1); GS.add(alarmL);

  // ── WHITE TEST ROOM (Virginia "just think" study) ──
  const WR = WD.interior(E, { w: 6, depth: 5, h: 3.4, wall: '#D9DEE3', motif: '#D0D6DC', floor: '#B4B9BF', ceiling: '#E9EDF0', bulbs: false, signText: null, counterOn: false, litter: false, picture: false });
  WR.sun.key.color.set('#F4F7FF'); WR.sun.key.intensity = 1.4;
  const wroom = WR.scene;
  bx(0.5, 0.46, 0.45, m('#5B6470'), 0, 0.23, -2.85, wroom);
  const side = new THREE.Group(); side.position.set(0.85, 0, -2.6); wroom.add(side);
  bx(0.45, 0.72, 0.4, m('#8A939E'), 0, 0.36, 0, side); bx(0.22, 0.06, 0.22, m('#2A2A33'), 0, 0.75, 0, side);
  const btn = cy(0.07, 0.08, 0.06, glow('#FF3B4E', 1.2), 0, 0.81, 0, side, 20);
  const wByte = person('byte'); wroom.add(wByte.group); wByte.at(0, 0.0, -2.4);
  const zapL = new THREE.PointLight('#BFE8FF', 0, 6, 1.3); zapL.position.set(0.4, 1.6, -2.0); wroom.add(zapL);

  // ── SUNSET MEADOW (ending) ──
  const MD = WD.meadow(E, { sunset: true, fenceOn: true });
  const mByte = person('byte'), mMia = person('mia'); [mByte, mMia].forEach((p) => MD.scene.add(p.group));
  mByte.at(-0.5, 0, 0); mMia.at(0.7, 0, -0.3);

  // S01 · "Four seconds of silence."  (frame 0 = the cover design, held 0.3 s)
  { const st = cut(0), w4 = Wd('four', 0), d0 = L(1);
    add({ id: 'S01', at: st, note: 'café: Byte and Mia frozen at a table, a gold 4-second ring counts down; cover card on frame 0', draw(lt, d, t, blit) {
      duo(); byte.set({ mood: 'worried', look: [0.6, 0], blink: blink(t), sweat: t > 1 ? 1 : 0 }); mia.set({ mood: 'neutral', look: [-0.6, -0.4], blink: blink(t, 1.3) });
      shoot(cafe, [byte, mia, sam], V3(-0.6, 1.8, 1.8), V3(-0.6, 1.7, 0.6), V3(-0.6, 1.55, -3.1), null, eio(clamp(lt / d)), { ...LK.cafe, fov: 40 }, 0.015, t);
      blit(); warmLeak(0.3); vignette(0.45);
      if (t < 0.3) { dim(0.55); txt('WHY SILENCE', 540, 560, 118, B.white, 900, 'center', 18); txt('FEELS SO', 540, 700, 130, B.gold, 900, 'center', 18); txt('AWKWARD?', 540, 850, 150, B.orange, 900, 'center', 20); return; }
      const k = clamp((t - w4) / (d0 - w4 + 0.6)), sec = Math.max(1, Math.min(4, 4 - Math.floor(k * 4)));
      withPop(540, 470, popIn(t, w4 - 0.1, 0.4), -0.3, () => { ctx.fillStyle = 'rgba(14,20,40,0.88)'; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.fill(); ring(0, 0, 150, 1 - k, B.gold, 24); txt(`${sec}`, 0, -6, 150, B.white); txt('SEC', 0, 92, 36, B.gold, 800); });
    } });
    cue(st + 0.3, 'whoosh', { gain: 0.5 }); [0, 1, 2, 3].forEach((i) => cue(w4 + i * 0.7, 'tock', { gain: 0.8 })); }

  // S02 · "That's all it takes for a conversation to feel awkward."
  { const st = cut(1), wa = Wd('awkward', 1);
    add({ id: 'S02', at: st, note: 'punch-in on Byte sweating, Mia looks away; AWKWARD meter fills to max', draw(lt, d, t, blit) {
      duo(); byte.set({ mood: t > wa ? 'shock' : 'worried', look: [0.7, 0], blink: blink(t), sweat: 1, armL: [30, -40] }); mia.set({ mood: 'neutral', look: [-0.8, 0.3], blink: blink(t, 0.4) });
      const punch = t < wa - 0.05 ? 0 : eob(clamp((t - wa + 0.05) / 0.25));
      shoot(cafe, [byte, mia, sam], V3(-1.9, 1.75, 0.3), V3(-1.7, 1.7, -0.5 - punch * 0.5), V3(-1.25, 1.5, -3.05), null, eio(clamp(lt / d)), { ...LK.cafe, fov: 36 }, 0.02, t);
      blit(); warmLeak(0.3); vignette(0.45);
      const lv = eo(seg(t, st + 0.3, wa + 0.2));
      withPop(540, 330, popIn(t, st + 0.15), 0, () => { card(-330, -75, 660, 150, 'rgba(14,20,40,0.92)', 75); txt('AWKWARD', -170, 2, 44, B.white, 900);
        for (let i = 0; i < 10; i++) { ctx.fillStyle = i / 10 < lv ? (i < 5 ? B.gold : i < 8 ? B.orange : B.red) : 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(-40 + i * 34, -32, 24, 64, 8); ctx.fill(); } });
    } });
    cue(st, 'whoosh'); cue(wa - 0.05, 'boing', { gain: 0.6 }); }

  // S03 · "When people talk, the gap between turns is about a fifth of a second."
  { const st = cut(2), wg = Wd('gap', 2), wf = Wd('fifth', 2);
    add({ id: 'S03', at: st, note: 'brain space: Byte on the glowing grid; chat bubbles ping-pong, a 0.2 s timer pill', draw(lt, d, t, blit) {
      gByte.set({ mood: 'happy', look: [Math.sin(t * 4) * 0.8, 0], blink: blink(t), talk: 0 }); alarmL.intensity = 0;
      shoot(GS, [gByte], V3(2.4, 1.6, 5.4), V3(0.9, 1.7, 4.4), V3(0, 1.15, 0), V3(0, 1.25, 0), eio(clamp(lt / d)), { ...LK.grid, fov: 40 }, 0.01, t);
      blit(); vignette(0.4);
      const ph = Math.max(0, t - st - 0.2), n = Math.min(5, Math.floor(ph / 0.6));
      for (let i = 0; i <= n; i++) { const left = i % 2 === 0, k = popIn(t, st + 0.2 + i * 0.6, 0.28), age = n - i; if (age > 2) continue;
        withPop(left ? 280 : 800, 640 - age * 150, k, left ? -0.2 : 0.2, () => { ctx.globalAlpha *= age ? 0.55 : 1; bubble(380, 120, left ? B.teal : '#F5F2EA', left ? 'l' : 'r'); txt(['hey!', 'hiii', 'how was it?', 'SO good', 'no way', 'yes way'][i], 0, 2, 46, B.ink, 900); }); }
      withPop(540, 190, popIn(t, wg - 0.1, 0.4), 0, () => { pill(t > wf ? '0.2 s' : 'GAP', 330, B.orange, B.ink, B.ink, 64); });
      sweep(375, 148, 330, 84, seg(t, wf, wf + 0.6), 42);
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3, 4, 5].forEach((i) => cue(st + 0.2 + i * 0.6, 'pop', { gain: 0.3 })); cue(wf, 'ding', { gain: 0.6 }); }

  // S04 · "Across ten languages, from Japanese to Danish."
  { const st = cut(3), w10 = Wd('ten', 3), wj = Wd('japanese', 3), wdn = Wd('danish', 3);
    add({ id: 'S04', at: st, note: 'orbit around Byte; 10 language dots pop in an arc, then JAPANESE 0.007 s vs DANISH 0.47 s cards', draw(lt, d, t, blit) {
      gByte.set({ mood: 'smug', look: [0, -0.3], blink: blink(t, 0.6) });
      const a = lerp(-0.5, 0.5, eio(clamp(lt / d)));
      shoot(GS, [gByte], V3(Math.sin(a) * 4.2, 1.9, Math.cos(a) * 4.2), V3(Math.sin(a) * 3.8, 1.8, Math.cos(a) * 3.8), V3(0, 1.25, 0), null, 1, { ...LK.grid, fov: 42 }, 0, t);
      blit(); vignette(0.45); dim(0.15);
      for (let i = 0; i < 10; i++) { const k = popIn(t, w10 - 0.2 + i * 0.07, 0.3), ang = Math.PI + 0.25 + i * (Math.PI - 0.5) / 9;
        withPop(540 + Math.cos(ang) * 420, 640 + Math.sin(ang) * 330, k, 0, () => { ctx.fillStyle = [B.teal, B.orange, B.gold][i % 3]; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 6; ctx.stroke(); }); }
      withPop(540, 250, popIn(t, w10 - 0.1), 0, () => { pill('10 LANGUAGES', 520, B.card, B.white, B.teal, 52); });
      withPop(290, 980, popIn(t, wj - 0.1), -0.2, () => { card(-230, -95, 460, 190, '#F5F2EA', 28); txt('JAPANESE', 0, -42, 44, B.ink, 900); serif('0.007 s', 0, 32, 74, B.orange); });
      withPop(790, 1000, popIn(t, wdn - 0.1), 0.2, () => { card(-230, -95, 460, 190, B.card, 28, B.teal); txt('DANISH', 0, -42, 44, B.white, 900); serif('0.47 s', 0, 32, 74, B.teal); });
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 10; i++) cue(w10 - 0.2 + i * 0.07, 'pop', { gain: 0.18 }); cue(wj - 0.05, 'plop', { gain: 0.5 }); cue(wdn - 0.05, 'plop', { gain: 0.5 }); }

  // S05 · "So your brain expects a reply almost instantly."
  { const st = cut(4), wb = Wd('brain', 4), wi = Wd('instantly', 4);
    add({ id: 'S05', at: st, note: 'dolly-in on Byte; a glowing brain with a "typing..." pill', draw(lt, d, t, blit) {
      gByte.set({ mood: 'happy', look: [0, -0.5], blink: blink(t, 1.1), armR: [110, -40] });
      shoot(GS, [gByte], V3(-1.4, 1.7, 4.4), V3(-0.6, 1.7, 3.4), V3(0, 1.2, 0), null, eio(clamp(lt / d)), { ...LK.grid, fov: 38 }, 0.01, t);
      blit(); vignette(0.4);
      withPop(540, 330, popIn(t, wb - 0.15, 0.4), 0, () => { ctx.save(); ctx.shadowColor = B.teal; ctx.shadowBlur = 60; brain(0, 0, 1.7, '#F2A7B8'); ctx.restore(); });
      withPop(800, 620, popIn(t, st + 0.9, 0.35), 0, () => { card(-200, -60, 400, 120, '#F5F2EA', 60); for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(t * 9 - i * 0.9)); ctx.fillStyle = B.ink; ctx.beginPath(); ctx.arc(-60 + i * 60, -b * 14, 18, 0, TAU); ctx.fill(); } });
      withPop(540, 1120, popIn(t, wi - 0.1), 0.2, () => { pill('EXPECTS: NOW', 470, B.teal, B.ink, B.ink, 50); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wb - 0.1, 'sparkle', { gain: 0.4 }); cue(wi, 'ding', { gain: 0.5 }); }

  // S06 · "When it doesn't come, it reads the gap as a warning."
  { const st = cut(5), ww = Wd('warning', 5);
    add({ id: 'S06', at: st, note: 'typing stops; the grid flushes red, a warning sign slams in, Byte shocked; low angle', draw(lt, d, t, blit) {
      const on = t > ww - 0.1; alarmL.intensity = on ? 10 + 6 * Math.sin(t * 16) : 0;
      gByte.set({ mood: on ? 'shock' : 'worried', blink: blink(t), sweat: on ? 1 : 0, armL: on ? [150, -40] : [10, 0], armR: on ? [150, -40] : [10, 0] });
      shoot(GS, [gByte], V3(0.6, 0.7, 4.2), V3(0.3, 0.9, 3.6), V3(0, 1.3, 0), null, eio(clamp(lt / d)), { ...LK.grid, fov: 42 }, on ? 0.04 : 0.01, t);
      alarmL.intensity = 0; blit(); vignette(0.5); if (on) grade('#FF2A3A', 0.35 + 0.15 * Math.sin(t * 16));
      withPop(800, 620, on ? 0 : 1, 0, () => { card(-200, -60, 400, 120, 'rgba(245,242,234,0.6)', 60); txt('...', 0, -10, 80, B.ink, 900); });
      withPop(540, 340, popIn(t, ww - 0.1, 0.35), 0.4, () => { warnSign(1.25); });
      withPop(540, 1120, popIn(t, ww + 0.05, 0.35), 0, () => { pill('NO REPLY = DANGER?', 640, B.red, B.white, B.white, 48); });
    } });
    cue(st, 'whoosh'); cue(ww - 0.1, 'alarm', { gain: 0.5, dur: 1.0 }); cue(ww - 0.1, 'slam', { gain: 0.6 }); }

  // S07 · "Researchers in Groningen showed people a group conversation"
  { const st = cut(6), wg = Wd('groningen', 6);
    add({ id: 'S07', at: st, note: 'wide café crane-down: three friends chatting; UNIVERSITY OF GRONINGEN lower third', draw(lt, d, t, blit) {
      trio(); byte.set({ mood: 'laugh', blink: blink(t), talk: talk(t) * 0.5 }); mia.set({ mood: 'happy', blink: blink(t, 1), talk: talk(t + 1) }); sam.set({ mood: 'happy', blink: blink(t, 2), armR: [70, -60] });
      shoot(cafe, [byte, mia, sam], V3(1.6, 3.0, 1.6), V3(0.6, 2.1, 0.6), V3(-0.6, 1.0, -3.3), V3(-0.6, 1.3, -3.3), eio(clamp(lt / d)), { ...LK.cafe, fov: 44 }, 0.01, t);
      blit(); warmLeak(0.3); vignette(0.4);
      [['lol', B.gold, 260, 420], ['wait what', '#F5F2EA', 780, 360], ['haha', B.teal, 560, 560]].forEach(([s, c, x, y], i) => withPop(x, y + Math.sin(t * 3 + i) * 8, popIn(t, st + 0.2 + i * 0.35), 0.3, () => { bubble(260, 96, c, i % 2 ? 'r' : 'l'); txt(s, 0, 2, 40, B.ink, 900); }));
      lowerThird('UNIVERSITY OF GRONINGEN', 'Koudenburg et al. · 2011', t, wg - 0.1);
    } });
    cue(st, 'whoosh'); [0, 1, 2].forEach((i) => cue(st + 0.2 + i * 0.35, 'pop', { gain: 0.3 })); cue(wg, 'ding', { gain: 0.4 }); }

  // S08 · "where one comment got four seconds of silence."
  { const st = cut(7), wc = Wd('comment', 7), w4 = Wd('four', 7);
    add({ id: 'S08', at: st, note: 'Mia makes a comment, the others freeze and look away; 1-2-3-4 tick circles', draw(lt, d, t, blit) {
      trio(); const frz = t > wc + 0.3; mia.set({ mood: frz ? 'worried' : 'happy', blink: blink(t), talk: frz ? 0 : talk(t) }); byte.set({ mood: frz ? 'neutral' : 'happy', look: frz ? [-0.9, 0.3] : [0.5, 0], blink: 0 }); sam.set({ mood: 'neutral', look: frz ? [0.9, -0.6] : [0.4, 0], blink: 0 });
      shoot(cafe, [byte, mia, sam], V3(0.9, 1.75, -0.6), V3(0.5, 1.7, -1.0), V3(-0.3, 1.45, -3.1), null, eio(clamp(lt / d)), { ...LK.cafe, fov: 38 }, 0.01, t);
      blit(); warmLeak(0.25); vignette(0.45); if (frz) grade('#1B2A55', 0.3);
      withPop(720, 420, popIn(t, wc - 0.2, 0.35), 0.2, () => { bubble(420, 130, '#F5F2EA', 'r'); txt('so... I think', 0, -18, 40, B.ink, 800); txt('that\'s fair?', 0, 28, 40, B.ink, 800); });
      for (let i = 0; i < 4; i++) withPop(240 + i * 200, 760, popIn(t, w4 - 0.1 + i * 0.32, 0.3), 0, () => { ctx.fillStyle = i < 3 ? 'rgba(14,20,40,0.9)' : B.orange; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill(); txt(`${i + 1}`, 0, 2, 76, i < 3 ? B.gold : B.ink, 900); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(w4 - 0.1 + i * 0.32, 'tock', { gain: 0.9 }); }

  // S09 · "People who imagined being her felt more anxious,"
  { const st = cut(8), wa = Wd('anxious', 8);
    add({ id: 'S09', at: st, note: 'close-up on Mia, sweating; ANXIOUS ↑ card', draw(lt, d, t, blit) {
      trio(); mia.set({ mood: 'worried', look: [-0.3, 0.4], blink: blink(t), sweat: 1, armL: [40, -90], armR: [40, -90] }); byte.set({ mood: 'neutral', look: [-0.9, 0.3] }); sam.set({ mood: 'neutral', look: [0.9, -0.6] });
      shoot(cafe, [byte, mia, sam], V3(1.0, 1.7, -0.2), V3(0.7, 1.65, -0.8), V3(0.25, 1.5, -2.85), null, eio(clamp(lt / d)), { ...LK.cafe, fov: 34, aperture: 0.0024, maxblur: 0.014 }, 0.015, t);
      blit(); grade('#1B2A55', 0.25); vignette(0.5);
      withPop(540, 330, popIn(t, wa - 0.15, 0.35), -0.2, () => { card(-260, -70, 520, 140, B.card, 70, B.orange); txt('ANXIOUS', -40, 2, 60, B.white); ctx.fillStyle = B.orange; ctx.beginPath(); ctx.moveTo(170, 30); ctx.lineTo(210, -35); ctx.lineTo(250, 30); ctx.fill(); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wa - 0.1, 'boing', { gain: 0.5 }); }

  // S10 · "more rejected, and like they fitted in less."
  { const st = cut(9), wr = Wd('rejected', 9), wf = Wd('fitted', 9);
    add({ id: 'S10', at: st, note: 'camera pulls far back, Mia small and alone; REJECTED ↑ and BELONGING ↓ cards', draw(lt, d, t, blit) {
      trio(); mia.set({ mood: 'sad', look: [-0.5, 0.5], blink: blink(t) }); byte.set({ mood: 'neutral', look: [-0.9, 0.3] }); sam.set({ mood: 'neutral', look: [0.9, -0.6] });
      shoot(cafe, [byte, mia, sam], V3(0.8, 1.7, -0.6), V3(1.4, 2.6, 1.6), V3(0.25, 1.4, -2.85), V3(-0.3, 1.2, -3.0), eio(clamp(lt / d)), { ...LK.cafe, fov: 38 }, 0.01, t);
      blit(); grade('#1B2A55', 0.3); vignette(0.55);
      withPop(330, 330, popIn(t, wr - 0.15, 0.35), -0.2, () => { card(-250, -65, 500, 130, B.red, 65); txt('REJECTED ↑', 0, 3, 54, B.white); });
      withPop(740, 520, popIn(t, wf - 0.15, 0.35), 0.2, () => { card(-260, -65, 520, 130, '#F5F2EA', 65); txt('BELONGING ↓', 0, 3, 52, B.ink); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wr - 0.1, 'thud', { gain: 0.6 }); cue(wf - 0.1, 'plop', { gain: 0.5 }); }

  // S11 · "Honestly, I used to fill every pause with facts about my cat."
  { const st = cut(10), wp = Wd('pause', 10), wc = Wd('cat', 10);
    add({ id: 'S11', at: st, note: 'Byte talks to camera, rapid speech bubbles pile up; a cat doodle on "cat", Mia deadpan', draw(lt, d, t, blit) {
      duo(); byte.set({ mood: t > wc ? 'laugh' : 'smug', look: [0, 0], blink: blink(t, 0.3), talk: talk(t), armR: [130, -50] }); mia.set({ mood: 'tired', look: [-0.6, 0], blink: blink(t, 2) });
      shoot(cafe, [byte, mia, sam], V3(-1.2, 1.7, -0.1), V3(-1.4, 1.7, -0.6), V3(-1.25, 1.5, -3.05), null, eio(clamp(lt / d)), { ...LK.cafe, fov: 40 }, 0.015, t);
      blit(); warmLeak(0.35); vignette(0.4);
      ['ANYWAY', 'fun fact', 'also...', 'so my cat'].forEach((s, i) => withPop(260 + (i % 2) * 520, 300 + i * 120, popIn(t, wp - 0.3 + i * 0.32, 0.28), i % 2 ? 0.3 : -0.3, () => { bubble(330, 96, [B.gold, '#F5F2EA', B.teal, B.orange][i], i % 2 ? 'r' : 'l'); txt(s, 0, 2, 42, B.ink, 900); }));
      withPop(820, 900, popIn(t, wc - 0.1, 0.4), 0.5, () => { ctx.fillStyle = '#F5F2EA'; ctx.strokeStyle = B.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-70, -30); ctx.lineTo(-55, -110); ctx.lineTo(-15, -75); ctx.moveTo(70, -30); ctx.lineTo(55, -110); ctx.lineTo(15, -75); ctx.fill(); ctx.stroke();
        ctx.fillStyle = B.ink; ctx.beginPath(); ctx.arc(-28, -8, 9, 0, TAU); ctx.arc(28, -8, 9, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, 22); ctx.quadraticCurveTo(0, 34, 14, 22); ctx.stroke(); });
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(wp - 0.3 + i * 0.32, 'pop', { gain: 0.3 })); cue(wc - 0.05, 'boing', { gain: 0.6 }); }

  // S12 · "But it gets weirder."
  { const st = cut(11), ww = Wd('weirder', 11);
    add({ id: 'S12', at: st, note: 'swoop into the bare white room, Byte alone; WEIRDER pill with a light sweep', draw(lt, d, t, blit) {
      wByte.set({ mood: 'sly', look: [0, 0], blink: blink(t), legs: 'sit' }); zapL.intensity = 0; btn.material.emissiveIntensity = 1.2;
      shoot(wroom, [wByte], V3(-1.8, 2.4, 2.2), V3(-0.4, 1.6, 0.4), V3(0, 1.0, -2.6), null, eo(clamp(lt / d)), { ...LK.white, fov: 40 }, 0.01, t);
      blit(); vignette(0.35);
      withPop(540, 330, popIn(t, ww - 0.15, 0.35), -0.25, () => { pill('WEIRDER', 400, B.gold, B.ink, B.ink, 62); }); sweep(340, 288, 400, 84, seg(t, ww + 0.2, ww + 0.8), 42);
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(ww - 0.1, 'zip', { gain: 0.5 }); }

  // S13 · "In another study, people sat alone with their thoughts for fifteen minutes,"
  { const st = cut(12), wa = Wd('alone', 12), w15 = Wd('fifteen', 12);
    add({ id: 'S13', at: st, note: 'slow push on Byte sitting alone; UNIVERSITY OF VIRGINIA lower third; 15:00 timer', draw(lt, d, t, blit) {
      wByte.set({ mood: t > w15 ? 'tired' : 'neutral', look: [Math.sin(t * 0.9) * 0.7, -0.2], blink: blink(t, 0.8), legs: 'sit' }); zapL.intensity = 0;
      shoot(wroom, [wByte], V3(-0.4, 1.6, 0.4), V3(-0.15, 1.4, -0.6), V3(0.1, 1.0, -2.6), null, eio(clamp(lt / d)), { ...LK.white, fov: 38 }, 0.005, t);
      blit(); vignette(0.35);
      lowerThird('UNIVERSITY OF VIRGINIA', 'Wilson et al. · Science 2014', t, st + 0.25, B.teal);
      const secs = Math.max(0, 900 - Math.floor(Math.max(0, t - w15) * 37)); const mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
      withPop(540, 330, popIn(t, w15 - 0.1, 0.35), 0, () => { card(-230, -85, 460, 170, 'rgba(14,20,40,0.92)', 30, B.gold); txt(`${mm}:${ss}`, 0, 4, 110, B.gold); });
      withPop(800, 640, popIn(t, wa - 0.1, 0.35), 0.2, () => { pill('just you', 300, '#F5F2EA', B.ink, B.orange, 42); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wa - 0.1, 'pop', { gain: 0.4 }); for (let i = 0; i < 6; i++) cue(w15 + i * 0.5, 'tock', { gain: 0.5 }); }

  // S14 · "and lots of them chose to shock themselves instead."
  { const st = cut(13), ws = Wd('shock', 13);
    add({ id: 'S14', at: st, note: 'Byte eyes the red button, presses it on "shock": zap flash, bolts, dizzy face', draw(lt, d, t, blit) {
      const z = t > ws - 0.05, zk = z ? clamp((t - ws + 0.05) / 0.5) : 0;
      wByte.set({ mood: z ? 'dizzy' : 'sly', look: z ? [0, 0] : [0.9, 0.6], blink: z ? 0 : blink(t), legs: 'sit', armR: z ? [60, -10] : [20, 0] });
      zapL.intensity = z ? 30 * (1 - zk) + 4 * Math.max(0, Math.sin(t * 40)) : 0; btn.material.emissiveIntensity = z ? 4 : 1.2 + Math.sin(t * 8);
      shoot(wroom, [wByte], V3(1.0, 1.5, 0.1), V3(0.8, 1.4, -0.4), V3(0.2, 1.0, -2.5), null, eio(clamp(lt / d)), { ...LK.white, fov: 38 }, z ? 0.05 * (1 - zk) : 0.005, t);
      blit(); vignette(0.35);
      if (z && zk < 0.3) { ctx.fillStyle = `rgba(220,245,255,${0.7 * (1 - zk / 0.3)})`; ctx.fillRect(0, 0, 1080, 1920); }
      if (z) [[300, 520, 1.2, -0.3], [800, 460, 1.0, 0.3], [560, 300, 0.8, 0]].forEach(([x, y, s, r], i) => { const k = popIn(t, ws + i * 0.08, 0.25); withPop(x, y, k, r, () => bolt(0, 0, s, i % 2 ? B.teal : B.gold)); });
      withPop(300, 1130, popIn(t, st + 0.3, 0.35), 0, () => { pill(z ? 'ZAP!' : 'button?', 320, z ? B.gold : B.red, z ? B.ink : B.white, z ? B.ink : B.white, 52); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ws - 0.05, 'sizzle', { gain: 0.7, dur: 0.6 }); cue(ws - 0.05, 'slam', { gain: 0.5 }); }

  // S15 · "Sixty seven percent of men. Twenty five percent of women."
  { const st = cut(14), w67 = Wd('sixty', 14), w25 = Wd('twenty', 14);
    add({ id: 'S15', at: st, note: 'blurred white room; two ring gauges fill to 67% (men) and 25% (women)', draw(lt, d, t, blit) {
      wByte.set({ mood: 'dizzy', blink: 0, legs: 'sit' }); zapL.intensity = 0; btn.material.emissiveIntensity = 1.2;
      shoot(wroom, [wByte], V3(0.8, 1.5, -0.2), V3(-0.4, 1.5, -0.6), V3(0.2, 1.0, -2.6), null, eio(clamp(lt / d)), { ...LK.white, fov: 40, aperture: 0.005, maxblur: 0.02 }, 0, t);
      blit(); dim(0.6);
      [[w67, 67, 'MEN', B.teal, 300], [w25, 25, 'WOMEN', B.orange, 780]].forEach(([w0, v, lab, col, x]) => {
        const g = eo(seg(t, w0 - 0.1, w0 + 0.8));
        withPop(x, 640, popIn(t, w0 - 0.2, 0.4), 0, () => { ctx.fillStyle = 'rgba(20,26,46,0.92)'; ctx.beginPath(); ctx.arc(0, 0, 210, 0, TAU); ctx.fill(); ring(0, 0, 175, (v / 100) * g, col, 34); txt(`${Math.round(v * g)}%`, 0, -10, 104, B.white); txt(lab, 0, 76, 40, col, 900); }); });
      withPop(540, 300, popIn(t, st + 0.2, 0.35), 0, () => { pill('shocked themselves', 560, B.card, B.white, B.gold, 44); });
      withPop(540, 1000, popIn(t, w25 + 0.6, 0.35), 0, () => { txt('rather than just sit and think', 0, 0, 40, B.white, 800, 'center', 8); });
    } });
    cue(st, 'whoosh'); cue(w67, 'boing', { gain: 0.6 }); cue(w25, 'boing', { gain: 0.6 }); }

  // S16 · "So it's not the silence. It's what your brain does with it."
  { const st = cut(15), wsil = Wd('silence', 15), wbr = Wd('brain', 15);
    add({ id: 'S16', at: st, note: 'golden-hour meadow, crane down to Byte and Mia; a tangled scribble in a thought card untangles', draw(lt, d, t, blit) {
      mByte.set({ mood: t > wbr ? 'happy' : 'neutral', look: [0.3, -0.4], blink: blink(t) }); mMia.set({ mood: 'happy', look: [-0.4, 0], blink: blink(t, 1.4) });
      shoot(MD.scene, [mByte, mMia], V3(-2.4, 3.2, 5.0), V3(-1.0, 1.7, 3.4), V3(0, 1.0, 0), V3(0, 1.3, 0), eio(clamp(lt / d)), { ...LK.field, fov: 40 }, 0.01, t);
      blit(); warmLeak(0.35); vignette(0.35);
      withPop(540, 330, popIn(t, wsil - 0.15, 0.35), 0, () => { card(-300, -75, 600, 150, 'rgba(14,20,40,0.9)', 75); txt('not the', -110, 2, 48, B.white, 800); serif('silence', 110, 0, 78, B.orange); });
      const un = eio(seg(t, wbr, wbr + 1.2));
      withPop(560, 700, popIn(t, wbr - 0.15, 0.4), 0, () => { card(-240, -130, 480, 260, '#F5F2EA', 130); ctx.strokeStyle = un > 0.6 ? B.teal : B.red; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const x = -170 + i * 340 / 60, y = Math.sin(i * 1.7) * 70 * (1 - un) + Math.sin(i * 0.25) * 18 * un; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); ctx.lineCap = 'butt'; });
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wsil - 0.1, 'pop', { gain: 0.4 }); cue(wbr + 0.8, 'sparkle', { gain: 0.5 }); }

  // S17 · "Comment PART two, and I'll show you how to handle it."
  { const st = cut(16), wp = Wd('part', 16), wh = Wd('handle', 16);
    add({ id: 'S17', at: st, note: 'Byte waves in the sunset; glossy COMMENT "PART 2" pill; ends on the 4-sec ring (loop)', draw(lt, d, t, blit) {
      mByte.set({ mood: 'happy', look: [0, 0], blink: blink(t), talk: talk(t) * 0.5, armR: [150 + Math.sin(t * 10) * 15, -30] }); mMia.set({ mood: 'laugh', blink: blink(t, 0.5) });
      shoot(MD.scene, [mByte, mMia], V3(-1.2, 1.7, 3.2), V3(-0.6, 1.6, 2.3), V3(0, 1.3, 0), null, eio(clamp(lt / d)), { ...LK.field, fov: 38 }, 0.01, t);
      blit(); warmLeak(0.4); vignette(0.35);
      withPop(540, 330, popIn(t, wp - 0.15, 0.45), -0.2, () => { card(-370, -95, 740, 190, B.orange, 95); txt('COMMENT', -175, 2, 60, B.ink); serif('"PART 2"', 165, 0, 84, B.white); });
      sweep(170, 235, 740, 190, seg(t, wp + 0.4, wp + 1.0), 95);
      withPop(800, 600, popIn(t, wh - 0.1, 0.35), 0.3, () => { bubble(300, 110, B.teal, 'r'); txt('PART 2', 0, 2, 48, B.ink, 900); });
      withPop(540, 820, popIn(t, wh + 0.6, 0.4), 0, () => { ctx.fillStyle = 'rgba(14,20,40,0.88)'; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill(); ring(0, 0, 92, 1, B.gold, 18); txt('4', 0, -4, 100, B.white); });
    } });
    cue(st, 'whoosh'); cue(wp - 0.1, 'sparkle', { gain: 0.6 }); cue(wh - 0.05, 'pop', { gain: 0.5 }); cue(wh + 0.6, 'tock', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
