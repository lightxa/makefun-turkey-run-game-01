// game/hud.js — everything the player reads: the HUD (score, distance, lives,
// corn, zone, farmer alert), the title screen, the end screens, and the
// banner that flashes when the turkey is spotted, hit, or changes zone.
// All text is drawn in canvas so the screenshots carry it.
export function drawHud(ctx, w, state, zone) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.82)';
  ctx.fillRect(0, 0, w, 64);
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 18, 40);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(state.distance)}m / 2000m`, 250, 38);
  ctx.fillStyle = '#e8b13a';
  ctx.fillText(`ZONE ${zone.name}`, 560, 38);
  // Lives as little hearts.
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.lives ? '#d92b2b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    const hx = 830 + i * 34;
    ctx.arc(hx, 30, 9, 0, Math.PI * 2);
    ctx.arc(hx + 12, 30, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 7, 34);
    ctx.lineTo(hx + 19, 34);
    ctx.lineTo(hx + 6, 48);
    ctx.closePath();
    ctx.fill();
  }
  // Corn purse and tools.
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`CORN ${state.corn}`, 950, 38);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('1: decoy (3)   2: burst (2)', 1060, 38);
  // Distance progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(18, 52, 300, 6);
  ctx.fillStyle = '#7a9b3f';
  ctx.fillRect(18, 52, 300 * Math.min(1, state.distance / 2000), 6);
  // Farmer alert meter.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FARMER ALERT', w - 210, 84);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(w - 200, 72, 180, 12);
  ctx.fillStyle = state.farmerAlert > 0.6 ? '#d92b2b' : '#e8a13a';
  ctx.fillRect(w - 200, 72, 180 * state.farmerAlert, 12);
  // Banner flash.
  if (state.banner && state.bannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerTimer);
    ctx.fillStyle = state.bannerColor || '#d92b2b';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, w / 2, 150);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawTitle(ctx, w, h, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('GOBBLE RUN', w / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('The Great Turkey Escape', w / 2, 245);
  ctx.fillStyle = '#ffd23a';
  ctx.font = '24px sans-serif';
  ctx.fillText('Thanksgiving is coming. Pip the turkey is NOT on the menu.', w / 2, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Outrun Farmer Bram through the farmyard, the barn and the kitchen.', w / 2, 340);
  ctx.fillText('Dodge the oven and the falling carving knives. Hide in haystacks.', w / 2, 370);
  ctx.fillText('Grab corn, spend it on decoys and feather bursts, reach the back door.', w / 2, 400);
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7a9b3f';
  ctx.fillRect(w / 2 - 240, 440, 480, 62);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO PLAY', w / 2, 480);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e8e0c8';
  ctx.font = '18px sans-serif';
  ctx.fillText('Move: WASD or arrow keys, or click a spot  •  1: corn decoy (3 corn)  •  2: feather burst (2 corn)', w / 2, 540);
  ctx.fillText('M: mute  •  R: restart after the run ends', w / 2, 568);
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('3 zones  •  a farmer who hunts, searches and corners  •  ovens, knives, haystacks', w / 2, 620);
  ctx.restore();
}

export function drawEnd(ctx, w, h, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 5, 0.72)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  if (state.phase === 'caught') {
    ctx.fillStyle = '#d92b2b';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText('CAUGHT!', w / 2, 240);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('Farmer Bram got Pip... this time. The oven will have to wait.', w / 2, 300);
  } else {
    ctx.fillStyle = '#7a9b3f';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText('ESCAPED!', w / 2, 240);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('Pip slipped out the back door and into the woods. No turkey dinner tonight!', w / 2, 300);
  }
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${state.score}    DISTANCE ${Math.floor(state.distance)}m    BEST ${state.best}`, w / 2, 370);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Zones reached: ${state.zonesReached} of 3  •  Corn gathered: ${state.cornGathered}  •  Decoys thrown: ${state.decoysThrown}`, w / 2, 415);
  const pulse = 0.7 + Math.sin(Date.now() / 300) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7a9b3f';
  ctx.fillRect(w / 2 - 170, 460, 340, 60);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', w / 2, 498);
  ctx.globalAlpha = 1;
  ctx.restore();
}
