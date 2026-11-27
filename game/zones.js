// game/zones.js — the escape runs through three places that grow harder.
// Farmyard: open ground, slow farmer, few knives. Barn: haystacks to hide in,
// faster farmer, more knives. Kitchen: ovens everywhere, knives rain, the
// farmer corners. Distance is measured in metres of escape, not pixels.
export const ZONES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    tagline: 'Open ground. The farmer is still half asleep.',
    ground: '#c98f3d',
    groundDark: '#a96f2a',
    sky: '#f7c873',
    accent: '#7a9b3f',
    farmerSpeed: 118,
    knifeEvery: 2.6,
    ovenCount: 0,
    hayCount: 3,
    cornEvery: 3.2,
  },
  {
    id: 'barn',
    name: 'BARN',
    tagline: 'Haystacks to hide in. The farmer knows the shortcuts.',
    ground: '#8a5a2e',
    groundDark: '#6e4522',
    sky: '#e8a34c',
    accent: '#d8a13a',
    farmerSpeed: 148,
    knifeEvery: 1.9,
    ovenCount: 1,
    hayCount: 4,
    cornEvery: 2.8,
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    tagline: 'The oven is hot and the knives are falling. Run for the back door!',
    ground: '#7c4a34',
    groundDark: '#5f3826',
    sky: '#e07b3f',
    accent: '#e8b13a',
    farmerSpeed: 172,
    knifeEvery: 1.3,
    ovenCount: 3,
    hayCount: 2,
    cornEvery: 2.4,
  },
];

export const ZONE_ENDS = [500, 1300, 2000]; // metres: farmyard, barn, kitchen, then escape
export const ESCAPE_DISTANCE = 2000;

export function zoneForDistance(distance) {
  if (distance < ZONE_ENDS[0]) return ZONES[0];
  if (distance < ZONE_ENDS[1]) return ZONES[1];
  return ZONES[2];
}

export function zoneIndexForDistance(distance) {
  if (distance < ZONE_ENDS[0]) return 0;
  if (distance < ZONE_ENDS[1]) return 1;
  return 2;
}

export function drawZoneBackdrop(ctx, w, h, zone, time) {
  // Warm autumn sky band, sun, drifting leaves, and a plank floor.
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.42);
  sky.addColorStop(0, zone.sky);
  sky.addColorStop(1, zone.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.42);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(w - 150, 84, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(w - 150, 84, 58, 0, Math.PI * 2);
  ctx.fill();
  // Drifting autumn leaves.
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 173 + time * 22) % (w + 60)) - 30;
    const ly = 30 + ((i * 97) % 220) + Math.sin(time * 1.4 + i) * 8;
    ctx.fillStyle = ['#d94f2b', '#e8a13a', '#7a9b3f'][i % 3];
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7, 4, Math.sin(time + i) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Ground with plank seams and tufts.
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, h * 0.42, w, h * 0.58);
  ctx.fillStyle = zone.groundDark;
  for (let y = h * 0.48; y < h; y += 64) ctx.fillRect(0, y, w, 3);
  ctx.fillStyle = zone.accent;
  for (let i = 0; i < 26; i++) {
    const gx = (i * 211) % w;
    const gy = h * 0.46 + ((i * 131) % (h * 0.5));
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 5, gy - 12);
    ctx.lineTo(gx + 10, gy);
    ctx.fill();
  }
}
