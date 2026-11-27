// game/farmer.js — Farmer Bram, who chases, searches and corners.
// States: patrol (walks a learnable route between fence posts), chase (seen
// the turkey and runs at it), search (lost it, sniffs around the last spot),
// corner (in the kitchen, cuts off the exit). A "!" pops over his head and
// the alert meter fills while he is chasing.
export function createFarmer(x, y) {
  return {
    x, y, r: 30, dir: -1,
    state: 'patrol',
    patrolIndex: 0,
    waypoints: [
      { x: 180, y: 480 }, { x: 640, y: 560 }, { x: 1080, y: 470 }, { x: 640, y: 660 },
    ],
    searchTimer: 0,
    lastSeen: { x, y },
    alert: 0,
    walkPhase: 0,
    cornerBias: 0,
  };
}

export function farmerSeesTurkey(farmer, turkey, haystacks) {
  if (turkey.hidden) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 340) return false;
  // Haystacks block his line of sight when the turkey hides behind one.
  for (const hay of haystacks) {
    const mx = (farmer.x + turkey.x) / 2;
    const my = (farmer.y + turkey.y) / 2;
    if (Math.hypot(mx - hay.x, my - hay.y) < hay.r * 0.8 && dist > 150) return false;
  }
  return true;
}

export function updateFarmer(farmer, turkey, dt, zone, haystacks, exit) {
  const speed = zone.farmerSpeed * (farmer.state === 'chase' ? 1.18 : 1);
  const seen = farmerSeesTurkey(farmer, turkey, haystacks);
  if (seen) {
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    farmer.alert = Math.min(1, farmer.alert + dt * 2.2);
    if (farmer.state !== 'chase') farmer.state = 'chase';
  } else if (farmer.state === 'chase') {
    farmer.alert = Math.max(0, farmer.alert - dt * 0.5);
    if (farmer.alert <= 0.25) { farmer.state = 'search'; farmer.searchTimer = 3.2; }
  }

  let tx = farmer.x, ty = farmer.y;
  if (farmer.state === 'patrol') {
    const wp = farmer.waypoints[farmer.patrolIndex];
    tx = wp.x; ty = wp.y;
    if (Math.hypot(wp.x - farmer.x, wp.y - farmer.y) < 14) {
      farmer.patrolIndex = (farmer.patrolIndex + 1) % farmer.waypoints.length;
    }
  } else if (farmer.state === 'chase') {
    // Kitchen cornering: drift toward the exit so the turkey cannot slip past.
    const bias = zone.id === 'kitchen' ? 0.35 : 0;
    tx = turkey.x * (1 - bias) + exit.x * bias;
    ty = turkey.y * (1 - bias) + exit.y * bias;
  } else if (farmer.state === 'search') {
    farmer.searchTimer -= dt;
    tx = farmer.lastSeen.x + Math.sin(farmer.searchTimer * 2.4) * 60;
    ty = farmer.lastSeen.y + Math.cos(farmer.searchTimer * 1.7) * 40;
    if (farmer.searchTimer <= 0) farmer.state = 'patrol';
  }
  const dx = tx - farmer.x, dy = ty - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    farmer.x += (dx / dist) * speed * dt;
    farmer.y += (dy / dist) * speed * dt;
    farmer.dir = dx >= 0 ? 1 : -1;
    farmer.walkPhase += dt * 9;
  }
  farmer.x = Math.max(40, Math.min(1240, farmer.x));
  farmer.y = Math.max(360, Math.min(750, farmer.y));
}

export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  const swing = Math.sin(farmer.walkPhase) * 6;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs in blue overalls.
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 8); ctx.lineTo(-8 + swing, 34);
  ctx.moveTo(8, 8); ctx.lineTo(8 - swing, 34);
  ctx.stroke();
  // Body: checked shirt and overalls.
  ctx.fillStyle = '#b83232';
  ctx.fillRect(-20, -16, 40, 28);
  ctx.fillStyle = '#e8e0c8';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ctx.fillRect(-20 + i * 14 + 2, -16 + j * 14 + 2, 8, 8);
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-16, -2, 32, 16);
  // Arms reaching forward, one holding a net.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(farmer.dir * 14, -8);
  ctx.lineTo(farmer.dir * 34, 2 + swing * 0.4);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(farmer.dir * 42, -6, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(farmer.dir * 42 - 8, -6); ctx.lineTo(farmer.dir * 42 + 8, -6);
  ctx.moveTo(farmer.dir * 42, -14); ctx.lineTo(farmer.dir * 42, 2);
  ctx.stroke();
  // Head, moustache and straw hat.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(0, -28, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-10, -20, 20, 4);
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.ellipse(0, -38, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.arc(0, -40, 11, Math.PI, 0);
  ctx.fill();
  // Eyes: narrow when chasing.
  ctx.fillStyle = '#1c1c1c';
  const eyeH = farmer.state === 'chase' ? 1.5 : 3;
  ctx.fillRect(-7, -30, 4, eyeH);
  ctx.fillRect(3, -30, 4, eyeH);
  // Alert mark.
  if (farmer.state === 'chase' || farmer.state === 'search') {
    ctx.fillStyle = farmer.state === 'chase' ? '#d92b2b' : '#e8a13a';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.state === 'chase' ? '!' : '?', 0, -62);
  }
  ctx.restore();
}
