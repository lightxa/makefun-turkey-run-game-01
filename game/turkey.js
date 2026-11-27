// game/turkey.js — Pip the turkey, the player. Drawn entirely in canvas:
// a plump brown body, a fanned tail, a red wattle and a worried beak.
// Moves with WASD / arrows, or by clicking a spot to waddle towards it.
export function createTurkey(x, y) {
  return {
    x, y, vx: 0, vy: 0, r: 26,
    dir: 1, walkPhase: 0, moving: false,
    invulnerable: 0, hidden: false, burstTimer: 0,
    target: null,
  };
}

export function updateTurkey(turkey, input, dt, bounds) {
  const speed = turkey.burstTimer > 0 ? 430 : 265;
  let ax = 0, ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (ax !== 0 || ay !== 0) {
    turkey.target = null;
  } else if (turkey.target) {
    const dx = turkey.target.x - turkey.x;
    const dy = turkey.target.y - turkey.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) turkey.target = null;
    else { ax = dx / dist; ay = dy / dist; }
  }
  const len = Math.hypot(ax, ay) || 1;
  turkey.vx = (ax / len) * speed;
  turkey.vy = (ay / len) * speed;
  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;
  turkey.x = Math.max(40, Math.min(bounds.w - 40, turkey.x));
  turkey.y = Math.max(bounds.h * 0.46, Math.min(bounds.h - 50, turkey.y));
  turkey.moving = ax !== 0 || ay !== 0;
  if (turkey.vx !== 0) turkey.dir = turkey.vx > 0 ? 1 : -1;
  if (turkey.moving) turkey.walkPhase += dt * 11;
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.burstTimer > 0) turkey.burstTimer -= dt;
}

export function drawTurkey(ctx, turkey, time) {
  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  if (turkey.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = turkey.moving ? Math.sin(turkey.walkPhase) * 3 : Math.sin(time * 2) * 1.5;
  const legSwing = turkey.moving ? Math.sin(turkey.walkPhase) * 7 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 30, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail fan, five feathers fanning behind.
  for (let i = -2; i <= 2; i++) {
    const ang = (-Math.PI / 2 + i * 0.42) * turkey.dir;
    ctx.save();
    ctx.rotate(turkey.dir === 1 ? -i * 0.3 : i * 0.3);
    ctx.fillStyle = i === 0 ? '#8a5a2b' : '#6e4522';
    ctx.beginPath();
    ctx.ellipse(-turkey.dir * 18, -14 + i * 4, 9, 22, -turkey.dir * i * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8a13a';
    ctx.beginPath();
    ctx.ellipse(-turkey.dir * 18, -14 + i * 4, 4, 12, -turkey.dir * i * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.lineTo(-6 + legSwing, 30);
  ctx.moveTo(6, 18);
  ctx.lineTo(6 - legSwing, 30);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, bob * 0.4, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6a35';
  ctx.beginPath();
  ctx.ellipse(0, bob * 0.4 + 4, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5f3826';
  ctx.beginPath();
  ctx.ellipse(-4, bob * 0.4 + 2, 13, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  const hx = turkey.dir * 16;
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(hx - 5, -22 + bob * 0.4, 10, 18);
  ctx.fillStyle = '#c96a3a';
  ctx.beginPath();
  ctx.arc(hx, -26 + bob * 0.4, 11, 0, Math.PI * 2);
  ctx.fill();
  // Wattle and beak.
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.ellipse(hx + turkey.dir * 4, -18 + bob * 0.4, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.moveTo(hx + turkey.dir * 8, -27 + bob * 0.4);
  ctx.lineTo(hx + turkey.dir * 20, -23 + bob * 0.4);
  ctx.lineTo(hx + turkey.dir * 8, -21 + bob * 0.4);
  ctx.closePath();
  ctx.fill();
  // Worried eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(hx + turkey.dir * 3, -29 + bob * 0.4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(hx + turkey.dir * 4, -29 + bob * 0.4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
