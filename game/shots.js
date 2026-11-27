// game/shots.js — deterministic staging for screenshots, driven by ?shot=.
// The same query always stages the same scene, so the four screenshots are
// real renders of the game in the state they claim to show.
export function applyShot(state, shot) {
  const s = state;
  if (shot === 'title') {
    s.phase = 'title';
    return;
  }
  if (shot === 'play') {
    s.phase = 'play';
    s.score = 480;
    s.distance = 320;
    s.lives = 3;
    s.corn = 6;
    s.turkey.x = 430;
    s.turkey.y = 580;
    s.farmer.x = 760;
    s.farmer.y = 520;
    s.farmer.state = 'chase';
    s.farmer.alert = 0.85;
    s.knives = [Object.assign({}, s.knives[0] || {})];
    s.knives[0] = { x: 620, y: 260, vy: 560, state: 'falling', stuckTimer: 0, warn: 0, rot: 0.1 };
    s.ovens = [{ x: 1060, y: 640, w: 110, h: 84, pulse: 1, burst: 0.6, burstTimer: 2 }];
    s.banner = 'SPOTTED! RUN!';
    s.bannerColor = '#d92b2b';
    s.bannerTimer = 99;
    return;
  }
  if (shot === 'kitchen') {
    s.phase = 'play';
    s.score = 1420;
    s.distance = 1560;
    s.lives = 2;
    s.corn = 4;
    s.turkey.x = 380;
    s.turkey.y = 600;
    s.farmer.x = 660;
    s.farmer.y = 500;
    s.farmer.state = 'chase';
    s.farmer.alert = 0.95;
    s.zonesReached = 3;
    s.wasSeen = true;
    s.knives = [
      { x: 560, y: 200, vy: 600, state: 'falling', stuckTimer: 0, warn: 0, rot: -0.1 },
      { x: 900, y: -40, vy: 600, state: 'warning', stuckTimer: 0, warn: 0.5, rot: 0 },
    ];
    s.ovens = [
      { x: 180, y: 660, w: 110, h: 84, pulse: 0.5, burst: 0.8, burstTimer: 2 },
      { x: 1080, y: 660, w: 110, h: 84, pulse: 2, burst: 0.3, burstTimer: 3 },
      { x: 880, y: 420, w: 110, h: 84, pulse: 1, burst: 0, burstTimer: 1 },
    ];
    s.banner = 'KITCHEN! THE OVEN IS HOT!';
    s.bannerColor = '#ff8c2b';
    s.bannerTimer = 99;
    return;
  }
  if (shot === 'caught') {
    s.phase = 'caught';
    s.score = 860;
    s.distance = 940;
    s.lives = 0;
    s.best = 1420;
    s.zonesReached = 2;
    s.cornGathered = 11;
    s.decoysThrown = 2;
    return;
  }
  if (shot === 'escaped') {
    s.phase = 'escaped';
    s.score = 2310;
    s.distance = 2000;
    s.lives = 2;
    s.best = 2310;
    s.zonesReached = 3;
    s.cornGathered = 18;
    s.decoysThrown = 3;
  }
}
