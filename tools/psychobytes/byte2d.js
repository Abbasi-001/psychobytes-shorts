// 2D Dr. Byte for B-roll scenes (same look as the 3D toon: round white head, dark side-part hair,
// round glasses, white lab coat, navy shirt, teal tie). Paste into shots.js and call
// byte2d(x, y, scale, {mood:'happy'|'sad'|'worried', look:[dx,dy], arm:-1..1, alpha}).
const byte2d = (x, y, s = 1, o = {}) => { const ink = '#141826'; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = o.alpha ?? 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // legs
  ctx.strokeStyle = ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-22, 60); ctx.lineTo(-30, 190); ctx.moveTo(22, 60); ctx.lineTo(30, 190); ctx.stroke();
  // coat
  ctx.fillStyle = '#F7F7F5'; ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-55, -40); ctx.quadraticCurveTo(-62, 40, -50, 80); ctx.lineTo(50, 80); ctx.quadraticCurveTo(62, 40, 55, -40); ctx.quadraticCurveTo(0, -62, -55, -40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2B3A66'; ctx.beginPath(); ctx.moveTo(-18, -46); ctx.lineTo(0, 10); ctx.lineTo(18, -46); ctx.fill();
  ctx.fillStyle = '#19D3C5'; ctx.beginPath(); ctx.moveTo(-7, -40); ctx.lineTo(7, -40); ctx.lineTo(10, 18); ctx.lineTo(0, 30); ctx.lineTo(-10, 18); ctx.fill();
  // arms
  const a = o.arm ?? 0; ctx.strokeStyle = ink; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-52, -25); ctx.lineTo(-95, 30); ctx.moveTo(52, -25); ctx.lineTo(95 + a * 10, 30 - a * 110); ctx.stroke();
  // head
  ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -140, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#22170F'; ctx.beginPath(); ctx.moveTo(-88, -150); ctx.quadraticCurveTo(-90, -236, 0, -232); ctx.quadraticCurveTo(92, -232, 88, -150); ctx.quadraticCurveTo(30, -200, -88, -150); ctx.fill();
  // glasses + eyes
  const [lx, ly] = o.look || [0, 0]; ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-34, -132, 26, 0, Math.PI * 2); ctx.moveTo(60, -132); ctx.arc(34, -132, 26, 0, Math.PI * 2); ctx.moveTo(-8, -134); ctx.lineTo(8, -134); ctx.stroke();
  ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(-34 + lx * 8, -132 + ly * 6, 8, 0, Math.PI * 2); ctx.arc(34 + lx * 8, -132 + ly * 6, 8, 0, Math.PI * 2); ctx.fill();
  // mouth
  ctx.lineWidth = 6; ctx.beginPath(); const m = o.mood || 'happy';
  if (m === 'happy') ctx.arc(0, -98, 18, 0.15 * Math.PI, 0.85 * Math.PI); else if (m === 'sad') ctx.arc(0, -72, 18, 1.15 * Math.PI, 1.85 * Math.PI); else { ctx.moveTo(-14, -84); ctx.lineTo(14, -88); }
  ctx.stroke(); ctx.restore(); };
