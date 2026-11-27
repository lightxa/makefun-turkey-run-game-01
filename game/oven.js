// game/oven.js — the Thanksgiving oven. It sits hot on the kitchen floor,
// glowing in pulses, and every few seconds its door bursts open with a wave
// of heat. Touching the hot glow costs a life, so the turkey gives it room.
export function createOven(x, y) {
  return { x, y, w: 110, h: 84, pulse: Math.random() * Math.PI * 2, burst: 0, burstTimer: 2.5 + Math.random() * 2 };
}

export function updateOvens(ovens, dt, sounds) {
  for (const oven of ovens) {
    oven.pulse += dt * 2.2;
    oven.burstTimer -= dt;
    if (oven.burstTimer <= 0) {
      oven.burst = 1;
      oven.burstTimer = 3.4 + Math.random() * 1.6;
      if (sounds) sounds.sizzle();
    }
    if (oven.burst > 0) oven.burst -= dt * 1.4;
  }
}

export function ovenHotRadius(oven) {
  return 78 + oven.burst * 46;
}

export function drawOven(ctx, oven, time) {
  const glow = 0.5 + Math.sin(oven.pulse) * 0.25 + oven.burst * 0.4;
  ctx.save();
  ctx.translate(oven.x, oven.y);
  // Heat glow on the floor.
  ctx.fillStyle = `rgba(230, 90, 30, ${0.18 * glow + 0.08})`;
  ctx.beginPath();
  ctx.ellipse(0, 46, ovenHotRadius(oven), 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oven body with a hot window and knobs.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(-55, -40, 110, 84);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(-55, -40, 110, 10);
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 90)}, 40, ${0.65 + glow * 0.3})`;
  ctx.fillRect(-38, -22, 76, 42);
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(-38, -22, 76, 6);
  ctx.fillStyle = '#e8e0c8';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-40 + i * 26, -33, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door handle and a warning flame.
  ctx.strokeStyle = '#c8c0a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-40, 26);
  ctx.lineTo(40, 26);
  ctx.stroke();
  ctx.fillStyle = '#ff8c2b';
  ctx.beginPath();
  ctx.moveTo(62, 34);
  ctx.quadraticCurveTo(52, 14, 62, 2);
  ctx.quadraticCurveTo(72, 14, 62, 34);
  ctx.fill();
  ctx.fillStyle = '#ffd23a';
  ctx.beginPath();
  ctx.moveTo(62, 34);
  ctx.quadraticCurveTo(57, 22, 62, 14);
  ctx.quadraticCurveTo(67, 22, 62, 34);
  ctx.fill();
  ctx.restore();
}
