// game/tools.js — the turkey's kit. Corn cobs are picked up around the yard
// and spent: 3 corn buys a corn decoy that lures the farmer away, 2 corn buys
// a feather burst, a short dash that shakes the farmer off. Haystacks are
// free hiding spots: stand still inside one and the farmer loses the trail.
export const DECOY_COST = 3;
export const BURST_COST = 2;

export function createCorn(x, y) {
  return { x, y, r: 16, bob: Math.random() * Math.PI * 2, taken: false };
}

export function createHaystack(x, y) {
  return { x, y, r: 52 };
}

export function createDecoy(x, y) {
  return { x, y, r: 18, life: 5, wobble: 0 };
}

export function updateCorn(corn, dt) {
  for (const cob of corn) cob.bob += dt * 3;
}

export function updateDecoys(decoys, dt) {
  for (const d of decoys) { d.life -= dt; d.wobble += dt * 6; }
  return decoys.filter((d) => d.life > 0);
}

export function turkeyInHaystack(turkey, haystacks) {
  for (const hay of haystacks) {
    if (Math.hypot(turkey.x - hay.x, turkey.y - hay.y) < hay.r * 0.75) return hay;
  }
  return null;
}

export function drawCorn(ctx, cob) {
  ctx.save();
  ctx.translate(cob.x, cob.y + Math.sin(cob.bob) * 3);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f7a2f';
  ctx.beginPath();
  ctx.moveTo(-8, -12); ctx.lineTo(-16, 6); ctx.lineTo(-4, 2);
  ctx.moveTo(8, -12); ctx.lineTo(16, 6); ctx.lineTo(4, 2);
  ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8a13a';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -11);
    ctx.lineTo(i * 5, 11);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHaystack(ctx, hay, hidden) {
  ctx.save();
  ctx.translate(hay.x, hay.y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 30, hay.r, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hidden ? '#e8c25a' : '#d8a13a';
  ctx.beginPath();
  ctx.moveTo(-hay.r, 28);
  ctx.quadraticCurveTo(-hay.r * 0.7, -hay.r, 0, -hay.r - 6);
  ctx.quadraticCurveTo(hay.r * 0.7, -hay.r, hay.r, 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b07f22';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, 26);
    ctx.quadraticCurveTo(i * 18, -10, i * 10, -hay.r + 8);
    ctx.stroke();
  }
  if (hidden) {
    ctx.fillStyle = '#2f7a2f';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', 0, -hay.r - 14);
  }
  ctx.restore();
}

export function drawDecoy(ctx, decoy) {
  ctx.save();
  ctx.translate(decoy.x + Math.sin(decoy.wobble) * 3, decoy.y);
  ctx.globalAlpha = Math.min(1, decoy.life);
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.arc(12, -6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.arc(14, 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
