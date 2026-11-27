// game/knife.js — carving knives that fall from above. Each one telegraphs
// itself first: a dark shadow and a dotted line grow on the floor, a whistle
// sounds, then the knife drops and sticks in the ground for a moment. A fair
// dodge is always possible if the turkey moves off the shadow in time.
export function createKnife(x, y, vy) {
  return { x, y, vy, state: 'falling', stuckTimer: 0, warn: 0, rot: (Math.random() - 0.5) * 0.3 };
}

export function spawnKnife(w, zone) {
  const knife = createKnife(80 + Math.random() * (w - 160), -70, 520 + Math.random() * 160);
  knife.warn = 0.7;
  knife.state = 'warning';
  knife.warnX = knife.x;
  return knife;
}

export function updateKnives(knives, dt, h, sounds) {
  for (const knife of knives) {
    if (knife.state === 'warning') {
      knife.warn -= dt;
      if (knife.warn <= 0) {
        knife.state = 'falling';
        if (sounds) sounds.knifeWhistle();
      }
    } else if (knife.state === 'falling') {
      knife.y += knife.vy * dt;
      if (knife.y >= h - 96) {
        knife.y = h - 96;
        knife.state = 'stuck';
        knife.stuckTimer = 1.1;
      }
    } else if (knife.state === 'stuck') {
      knife.stuckTimer -= dt;
      if (knife.stuckTimer <= 0) knife.state = 'gone';
    }
  }
  return knives.filter((k) => k.state !== 'gone');
}

export function drawKnife(ctx, knife, h) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  if (knife.state === 'warning') {
    // Telegraph: shadow ellipse and a dotted danger line on the floor.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, h - 96 - knife.y + 30, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 43, 43, 0.8)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(0, -knife.y + 40);
    ctx.lineTo(0, h - 96 - knife.y + 20);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d92b2b';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -knife.y + 60);
  } else {
    ctx.rotate(knife.rot + (knife.state === 'stuck' ? 0.5 : 0));
    // Blade.
    ctx.fillStyle = '#d8dce2';
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(9, -8);
    ctx.lineTo(9, 22);
    ctx.lineTo(-9, 22);
    ctx.lineTo(-9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#aab0ba';
    ctx.fillRect(-9, 18, 18, 4);
    // Handle.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-7, 22, 14, 22);
    ctx.fillStyle = '#d8a13a';
    ctx.fillRect(-7, 22, 14, 4);
    if (knife.state === 'stuck') {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 46, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
