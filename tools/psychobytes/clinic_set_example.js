import * as THREE from 'three';
import { ctx } from './core/lib.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon } from './core/toon.js';
export function buildShots(E) {
  const cam = camera(44);
  const R = WD.interior(E, { w: 7, depth: 6, h: 4.0, wall: '#C9D8CF', motif: '#BFD0C6', floor: '#9C7A5A', ceiling: '#F2EEE6', signText: 'PSYCHOLOGY CLINIC', counterOn: false, litter: false, picture: true, bulbs: false });
  R.scene.add(new THREE.HemisphereLight('#FFFFFF', '#C9A57A', 2.0)); const k = new THREE.DirectionalLight('#FFF1DC', 2.0); k.position.set(2, 5, 3); k.castShadow = true; R.scene.add(k);
  const m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const bx = (w, h, d, c, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m(c)); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; R.scene.add(b); return b; };
  // couch (left), bookshelf (right), plant, side table + lamp, rug
  bx(2.0, 0.45, 0.8, '#4E6E8E', -2.0, 0.32, -5.4); bx(2.0, 0.6, 0.22, '#46647F', -2.0, 0.75, -5.75); bx(0.22, 0.55, 0.8, '#46647F', -3.0, 0.5, -5.4); bx(0.22, 0.55, 0.8, '#46647F', -1.0, 0.5, -5.4);
  bx(0.55, 0.35, 0.18, '#F2C14E', -2.5, 0.72, -5.55); bx(0.5, 0.33, 0.18, '#19D3C5', -1.55, 0.72, -5.55);
  bx(1.3, 2.6, 0.4, '#6B4A34', 2.6, 1.3, -5.7);
  const cols = ['#C0392B', '#2E86AB', '#F4D35E', '#3D9970', '#8E6C8A', '#EE964B', '#1B998B'];
  for (let r = 0; r < 4; r++) { bx(1.24, 0.04, 0.36, '#4A3020', 2.6, 0.35 + r * 0.6, -5.66); for (let i = 0; i < 9; i++) bx(0.1, 0.38 + (i % 3) * 0.05, 0.28, cols[(i + r * 2) % 7], 2.05 + i * 0.13, 0.57 + r * 0.6 + (i % 3) * 0.025, -5.66); }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 24), m('#E9E2D4')); pot.position.set(1.4, 0.2, -5.3); R.scene.add(pot);
  for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), m('#4F8A5B')); l.scale.set(0.5, 1.4, 0.35); l.position.set(1.4 + Math.sin(i * 2.1) * 0.22, 0.65 + (i % 4) * 0.16, -5.3 + Math.cos(i * 2.1) * 0.15); l.rotation.z = Math.sin(i * 2.1) * 0.7; R.scene.add(l); }
  bx(0.5, 0.55, 0.45, '#8B6B4E', -0.55, 0.28, -5.4); const lampS = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#FFF2D6', emissive: '#FFD9A0', emissiveIntensity: 0.6, side: THREE.DoubleSide })); lampS.position.set(-0.55, 0.95, -5.4); R.scene.add(lampS); bx(0.03, 0.3, 0.03, '#333', -0.55, 0.7, -5.4);
  [[-2.9, 2.3], [-2.2, 2.3]].forEach(([x, y]) => { bx(0.5, 0.38, 0.04, '#3B2A1E', x, y, -5.93); bx(0.42, 0.3, 0.02, '#FFFDF4', x, y, -5.9); bx(0.08, 0.08, 0.01, '#D4A017', x + 0.12, y - 0.08, -5.885); });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), m('#D9C7A7')); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, -3.0); R.scene.add(rug);
  const byte = new Toon({ body: '#F7F7F5', pattern: 'labcoat', patCol: '#2B3A66', hat: 'hair', hairCol: '#22170F', neck: 'tie', neckCol: '#19D3C5', extra: ['glasses'] });
  R.scene.add(byte.group); byte.at(0, 0, -3.0);
  return { shots: [{ id: 'DR', at: 0, note: 'Dr. Byte in the clinic', draw(lt, d, t, blit) {
    byte.set({ mood: 'happy', blink: 0, armR: [60, -60], armL: [15, 10], holdR: (g, x, y) => { g.save(); g.translate(x, y - 40); g.fillStyle = '#8B5A2B'; g.strokeStyle = '#14110F'; g.lineWidth = 6; g.beginPath(); g.roundRect(-55, -75, 110, 150, 8); g.fill(); g.stroke(); g.fillStyle = '#FFFDF4'; g.fillRect(-45, -55, 90, 120); g.fillStyle = '#9AA4B2'; for (let i = 0; i < 5; i++) g.fillRect(-35, -40 + i * 20, 70, 6); g.fillStyle = '#C9CED6'; g.fillRect(-20, -82, 40, 16); g.restore(); } });
    cam.position.set(0.2, 1.7, 2.4); cam.lookAt(0, 1.45, -4.5); byte.face(cam);
    E.render(R.scene, cam, { bloom: 0.05, exposure: 1.2, aperture: 0.002, maxblur: 0.008, focus: cam.position.distanceTo(new THREE.Vector3(0, 1.0, -3.0)) }); blit();
  } }], cues: [] };
}
