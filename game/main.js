// game/main.js — Gobble Run: the game loop, input, collisions and the run itself.
// Pip the turkey escapes Farmer Bram across three zones (farmyard, barn,
// kitchen), dodging ovens and falling carving knives, hiding in haystacks,
// spending corn on decoys and feather bursts, and reaching the back door.
import { SoundBank } from './audio.js';
import { ZONES, zoneForDistance, zoneIndexForDistance, drawZoneBackdrop, ESCAPE_DISTANCE } from './zones.js';
import { createTurkey, updateTurkey, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, farmerSeesTurkey } from './farmer.js';
import { createOven, updateOvens, ovenHotRadius, drawOven } from './oven.js';
import { spawnKnife, updateKnives, drawKnife } from './knife.js';
import { createCorn, createHaystack, createDecoy, updateCorn, updateDecoys, turkeyInHaystack, drawCorn, drawHaystack, drawDecoy, DECOY_COST, BURST_COST } from './tools.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { applyShot } from './shots.js';

const W = 1280;
const H = 800;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;
const statusEl = document.getElementById('status');

const sounds = new SoundBank();

function randomSpot() {
  return { x: 90 + Math.random() * (W - 180), y: H * 0.48 + Math.random() * (H * 0.44) };
}

function freshState() {
  return {
    phase: 'title',
    score: 0,
    distance: 0,
    lives: 3,
    corn: 0,
    cornGathered: 0,
    decoysThrown: 0,
    zonesReached: 1,
    best: 0,
    time: 0,
    knifeTimer: 2,
    cornTimer: 1,
    banner: '',
    bannerColor: '#d92b2b',
    bannerTimer: 0,
    farmerAlert: 0,
    turkey: createTurkey(220, 620),
    farmer: createFarmer(980, 500),
    ovens: [],
    knives: [],
    cornPiles: [createCorn(420, 560), createCorn(700, 680), createCorn(980, 580)],
    haystacks: [createHaystack(180, 640), createHaystack(640, 700), createHaystack(1120, 620)],
    decoys: [],
    exit: { x: 1230, y: 620 },
    wasSeen: false,
  };
}

const state = freshState();
try { state.best = Number(window.localStorage.getItem('gobble-run-best') || 0) || 0; } catch { state.best = 0; }

function currentZone() {
  return zoneForDistance(state.distance);
}

function rebuildZoneBits(zone) {
  state.ovens = [];
  for (let i = 0; i < zone.ovenCount; i++) {
    const spot = randomSpot();
    state.ovens.push(createOven(200 + i * 420 + Math.random() * 120, 620 + Math.random() * 60));
  }
  state.haystacks = [];
  for (let i = 0; i < zone.hayCount; i++) {
    const spot = randomSpot();
    state.haystacks.push(createHaystack(140 + i * 300 + Math.random() * 80, 600 + Math.random() * 90));
  }
}

function setBanner(text, color) {
  state.banner = text;
  state.bannerColor = color || '#d92b2b';
  state.bannerTimer = 2.2;
}

function startRun() {
  const best = state.best;
  Object.assign(state, freshState());
  state.best = best;
  state.phase = 'play';
  sounds.ensure();
  sounds.gobble();
  setBanner('RUN, PIP! THANKSGIVING IS COMING!', '#7a9b3f');
  announce('The run begins. Escape the farmer and reach the back door.');
}

function endRun(escaped) {
  state.phase = escaped ? 'escaped' : 'caught';
  state.score = Math.floor(state.score);
  if (state.score > state.best) {
    state.best = state.score;
    try { window.localStorage.setItem('gobble-run-best', String(state.best)); } catch { /* offline play, no storage */ }
  }
  if (escaped) sounds.escaped(); else sounds.caught();
  announce(escaped ? 'Escaped! Pip is safe.' : 'Caught! Farmer Bram got Pip.');
}

function hurtTurkey(reason) {
  if (state.turkey.invulnerable > 0 || state.phase !== 'play') return;
  state.lives -= 1;
  state.turkey.invulnerable = 2;
  sounds.hit();
  setBanner(reason, '#d92b2b');
  state.turkey.x = Math.max(60, state.turkey.x - 90);
  if (state.lives <= 0) endRun(false);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

const input = { left: false, right: false, up: false, down: false };

function keyOf(e) {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') return 'left';
  if (k === 'arrowright' || k === 'd') return 'right';
  if (k === 'arrowup' || k === 'w') return 'up';
  if (k === 'arrowdown' || k === 's') return 'down';
  return k;
}

window.addEventListener('keydown', (e) => {
  const k = keyOf(e);
  if (['left', 'right', 'up', 'down'].includes(k)) {
    input[k] = true;
    e.preventDefault();
  }
  sounds.ensure();
  if (e.key === 'Enter' || e.key === ' ') {
    if (state.phase === 'title') startRun();
    else if (state.phase === 'caught' || state.phase === 'escaped') startRun();
    e.preventDefault();
  }
  if (k === 'r' && (state.phase === 'caught' || state.phase === 'escaped')) startRun();
  if (k === 'm') { sounds.muted = !sounds.muted; setBanner(sounds.muted ? 'SOUND OFF' : 'SOUND ON', '#fff'); }
  if (state.phase === 'play' && k === '1') throwDecoy();
  if (state.phase === 'play' && k === '2') featherBurst();
});

window.addEventListener('keyup', (e) => {
  const k = keyOf(e);
  if (['left', 'right', 'up', 'down'].includes(k)) input[k] = false;
});

canvas.addEventListener('pointerdown', (e) => {
  sounds.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * W;
  const y = ((e.clientY - rect.top) / rect.height) * H;
  if (state.phase === 'title' || state.phase === 'caught' || state.phase === 'escaped') {
    startRun();
    return;
  }
  if (state.phase !== 'play') return;
  state.turkey.target = { x, y };
  sounds.click();
});

function throwDecoy() {
  if (state.corn < DECOY_COST) { setBanner(`NEED ${DECOY_COST} CORN FOR A DECOY`, '#e8a13a'); return; }
  state.corn -= DECOY_COST;
  state.decoysThrown += 1;
  state.decoys.push(createDecoy(state.turkey.x - state.turkey.dir * 60, state.turkey.y));
  state.farmer.state = 'chase';
  state.farmer.lastSeen = { x: state.turkey.x - state.turkey.dir * 60, y: state.turkey.y };
  sounds.decoy();
  setBanner('DECOY! THE FARMER TOOK THE BAIT!', '#7a9b3f');
}

function featherBurst() {
  if (state.corn < BURST_COST) { setBanner(`NEED ${BURST_COST} CORN FOR A FEATHER BURST`, '#e8a13a'); return; }
  if (state.turkey.burstTimer > 0) return;
  state.corn -= BURST_COST;
  state.turkey.burstTimer = 0.7;
  state.turkey.invulnerable = Math.max(state.turkey.invulnerable, 0.7);
  sounds.burst();
}

function update(dt) {
  if (state.phase !== 'play') return;
  state.time += dt;
  const zone = currentZone();
  const zoneIndex = zoneIndexForDistance(state.distance);
  if (zoneIndex + 1 > state.zonesReached) {
    state.zonesReached = zoneIndex + 1;
    rebuildZoneBits(zone);
    setBanner(`${zone.name}! ${zone.tagline}`, '#ffd23a');
    sounds.gobble();
  }

  updateTurkey(state.turkey, input, dt, { w: W, h: H });
  const moving = state.turkey.moving;
  if (moving) {
    state.distance += dt * 14;
    state.score += dt * 6;
  }

  // Haystack hiding: stand still inside one and the farmer loses the trail.
  const hay = turkeyInHaystack(state.turkey, state.haystacks);
  state.turkey.hidden = !!hay && !moving;
  if (state.turkey.hidden) state.score += dt * 2;

  // Farmer: chased by a decoy first, otherwise by the turkey.
  const decoy = state.decoys[0];
  if (decoy) {
    const dx = decoy.x - state.farmer.x;
    const dy = decoy.y - state.farmer.y;
    const d = Math.hypot(dx, dy);
    if (d < 40) { state.decoys.shift(); state.farmer.state = 'search'; state.farmer.searchTimer = 2.5; }
    else {
      state.farmer.x += (dx / d) * zone.farmerSpeed * 1.1 * dt;
      state.farmer.y += (dy / d) * zone.farmerSpeed * 1.1 * dt;
      state.farmer.walkPhase += dt * 9;
    }
  } else {
    updateFarmer(state.farmer, state.turkey, dt, zone, state.haystacks, state.exit);
  }
  state.farmerAlert = state.farmer.alert;
  const seen = farmerSeesTurkey(state.farmer, state.turkey, state.haystacks);
  if (seen && !state.wasSeen) {
    setBanner('SPOTTED! RUN!', '#d92b2b');
    sounds.spotted();
    announce('Spotted! The farmer is chasing you.');
  }
  state.wasSeen = seen;

  // Knives fall on the zone's rhythm.
  state.knifeTimer -= dt;
  if (state.knifeTimer <= 0) {
    state.knives.push(spawnKnife(W, zone));
    state.knifeTimer = zone.knifeEvery * (0.8 + Math.random() * 0.5);
  }
  state.knives = updateKnives(state.knives, dt, H, sounds);

  // Ovens pulse and burst.
  updateOvens(state.ovens, dt, sounds);

  // Corn pickups.
  state.cornTimer -= dt;
  if (state.cornTimer <= 0) {
    const spot = randomSpot();
    state.cornPiles.push(createCorn(spot.x, spot.y));
    state.cornTimer = zone.cornEvery;
  }
  updateCorn(state.cornPiles, dt);
  state.cornPiles = state.cornPiles.filter((cob) => {
    if (!cob.taken && Math.hypot(cob.x - state.turkey.x, cob.y - state.turkey.y) < 34) {
      cob.taken = true;
      state.corn += 1;
      state.cornGathered += 1;
      state.score += 25;
      state.distance += 5;
      sounds.corn();
      return false;
    }
    return !cob.taken;
  });
  state.decoys = updateDecoys(state.decoys, dt);

  // Collisions: farmer catch, oven heat, knife strike.
  if (state.turkey.invulnerable <= 0) {
    if (Math.hypot(state.farmer.x - state.turkey.x, state.farmer.y - state.turkey.y) < 46) {
      hurtTurkey('CAUGHT BY THE FARMER!');
    }
    for (const oven of state.ovens) {
      if (Math.hypot(oven.x - state.turkey.x, oven.y - state.turkey.y) < ovenHotRadius(oven) * 0.8) {
        hurtTurkey('TOO HOT! THE OVEN BITES!');
        break;
      }
    }
    for (const knife of state.knives) {
      if (knife.state === 'falling' && Math.hypot(knife.x - state.turkey.x, knife.y - state.turkey.y) < 34) {
        hurtTurkey('OUCH! A CARVING KNIFE!');
        break;
      }
    }
  }

  // The back door: visible in the kitchen, open once the turkey has run far enough.
  if (state.distance >= ESCAPE_DISTANCE) {
    if (Math.hypot(state.exit.x - state.turkey.x, state.exit.y - state.turkey.y) < 70) endRun(true);
  }

  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  sounds.musicTick(dt, true);
}

function drawExitDoor(ctx, time) {
  const zone = currentZone();
  if (zone.id !== 'kitchen') return;
  const open = state.distance >= ESCAPE_DISTANCE;
  ctx.save();
  ctx.translate(state.exit.x, state.exit.y);
  if (open) {
    ctx.globalAlpha = 0.6 + Math.sin(time * 5) * 0.25;
    ctx.fillStyle = '#7a9b3f';
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#5f3826';
  ctx.fillRect(-34, -52, 68, 104);
  ctx.fillStyle = open ? '#ffe9a8' : '#3a2a18';
  ctx.fillRect(-24, -42, 48, 84);
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.arc(16, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(open ? 'BACK DOOR' : `${Math.floor(ESCAPE_DISTANCE - state.distance)}m TO GO`, 1270, -64);
  ctx.restore();
}

function draw(state, time) {
  const zone = currentZone();
  drawZoneBackdrop(ctx, W, H, zone, time);
  drawExitDoor(ctx, time);
  for (const hay of state.haystacks) drawHaystack(ctx, hay, false);
  for (const cob of state.cornPiles) drawCorn(ctx, cob);
  for (const decoy of state.decoys) drawDecoy(ctx, decoy);
  for (const oven of state.ovens) drawOven(ctx, oven, time);
  for (const knife of state.knives) drawKnife(ctx, knife, H);
  drawFarmer(ctx, state.farmer, time);
  drawTurkey(ctx, state.turkey, time);
  const hay = turkeyInHaystack(state.turkey, state.haystacks);
  if (hay && state.turkey.hidden) drawHaystack(ctx, hay, true);
  if (state.phase === 'play' || state.phase === 'caught' || state.phase === 'escaped') {
    drawHud(ctx, W, state, zone);
  }
  if (state.phase === 'title') drawTitle(ctx, W, H, time);
  if (state.phase === 'caught' || state.phase === 'escaped') drawEnd(ctx, W, H, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(state, now / 1000);
  requestAnimationFrame(frame);
}

// Staging for screenshots: ?shot=title|play|kitchen|caught|escaped
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  state.time = 0;
} else {
  // A lively title backdrop: the turkey waits in the yard, the farmer patrols.
  state.turkey.x = 320;
  state.turkey.y = 640;
}

requestAnimationFrame(frame);
