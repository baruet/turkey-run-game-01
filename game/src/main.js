// main.js: the game loop and state machine of GOBBLE & GO.
// States: title → play → escaped | caught → (restart) → play.
// Owns the score, lives, collisions, particles, screen shake and the
// ?shot= staging hook that screenshots use (see shots.js).
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GROUND_Y,
  SCORE,
  TOTAL_DISTANCE_M,
  TURKEY,
  LIVES_START,
  stageAt,
} from './config.js';
import { createInput } from './input.js';
import {
  createTurkey,
  turkeyDash,
  turkeyHide,
  turkeyJump,
  turkeyScore,
  turkeySpeed,
  turkeyStumble,
  updateTurkey,
} from './turkey.js';
import { createFarmer, farmerLoseTrail, updateFarmer } from './farmer.js';
import {
  hazardRect,
  makeThrownKnife,
  rectsOverlap,
  turkeyRect,
  updateOven,
  updateThrownKnife,
  KIND_OVEN,
} from './hazards.js';
import { createWorld, haystackNear, updateWorld } from './world.js';
import { drawBackground, drawCorn, drawFarmer, drawHazard, drawHaystack, drawParticles, drawTurkey } from './render.js';
import { drawEndScreen, drawHud, drawSpottedFlash, drawStageBanner, drawTitleScreen } from './hud.js';
import { stageShot } from './shots.js';
import {
  playCornPickup,
  playCaught,
  playEscaped,
  playGobble,
  setMuted,
  unlockAudio,
} from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_CAUGHT = 'caught';

const BEST_KEY = 'gobble-go-best-score';

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Storage unavailable (private mode, hosted page): best score just resets.
  }
}

export function createGame() {
  return {
    screen: SCREEN_TITLE,
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(20261127),
    knives: [],
    particles: [],
    lives: LIVES_START,
    cornScore: 0,
    cornCount: 0,
    elapsed: 0,
    best: loadBest(),
    stageName: 'THE FARMYARD',
    bannerAlpha: 0,
    flashAlpha: 0,
    shake: 0,
    muted: false,
    endResult: null,
    time: 0,
  };
}

export function resetRun(game, seed) {
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.world = createWorld(seed ?? Math.floor(Math.random() * 1e9));
  game.knives = [];
  game.particles = [];
  game.lives = LIVES_START;
  game.cornScore = 0;
  game.cornCount = 0;
  game.elapsed = 0;
  game.stageName = 'THE FARMYARD';
  game.bannerAlpha = 0;
  game.flashAlpha = 0;
  game.shake = 0;
  game.endResult = null;
  game.screen = SCREEN_PLAY;
}

function burstFeathers(game, x, y) {
  for (let i = 0; i < 16; i += 1) {
    game.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 320,
      vy: -Math.random() * 260,
      rot: Math.random() * Math.PI,
      size: 7 + Math.random() * 8,
      color: ['#8a5a2b', '#a06a35', '#e8b64c'][i % 3],
      life: 0.9, maxLife: 0.9,
    });
  }
}

function kickDust(game) {
  if (game.turkey.onGround && Math.random() < 0.35) {
    game.particles.push({
      x: game.turkey.x + 8, y: GROUND_Y - 4,
      vx: -60 - Math.random() * 60, vy: -20 - Math.random() * 30,
      rot: 0, size: 6 + Math.random() * 6, color: '#d9c1a0',
      life: 0.5, maxLife: 0.5,
    });
  }
}

function endRun(game, escaped, caughtBy) {
  const score = turkeyScore(game.turkey, game.cornScore) + (escaped ? SCORE.escapeBonus : 0);
  game.endResult = {
    escaped,
    score,
    distanceM: game.world.distanceM,
    corn: game.cornCount,
    seconds: game.elapsed,
    best: Math.max(game.best, score),
    caughtBy: caughtBy ?? 'farmer',
  };
  if (score > game.best) {
    game.best = score;
    saveBest(score);
  }
  game.screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  if (escaped) playEscaped();
  else playCaught();
}

function onStumble(game, reason) {
  game.lives -= 1;
  game.shake = 14;
  burstFeathers(game, game.turkey.x + 32, game.turkey.y + 20);
  if (game.lives <= 0) endRun(game, false, reason);
}

/** One fixed step of the run. `acts` is { jump, dash, hide } for this step. */
export function stepGame(game, dt, acts) {
  const turkey = game.turkey;
  const farmer = game.farmer;
  const world = game.world;
  game.elapsed += dt;
  game.time += dt;

  if (acts.jump) turkeyJump(turkey);
  if (acts.dash) {
    if (turkeyDash(turkey)) farmer.gap = Math.min(340, farmer.gap + 30);
  }
  if (acts.hide) {
    const stack = haystackNear(world, turkey.x);
    if (stack && turkeyHide(turkey, stack)) {
      stack.used = true;
      farmerLoseTrail(farmer);
      game.cornScore += SCORE.hideBonus;
    }
  }

  const speed = turkeySpeed(turkey, world.distanceM);
  updateTurkey(turkey, dt, world.distanceM);
  updateWorld(world, dt, speed);
  turkey.distanceM = world.distanceM;

  const stage = stageAt(world.distanceM);
  if (stage.name !== game.stageName) {
    game.stageName = stage.name;
    game.bannerAlpha = 1;
  }
  if (game.bannerAlpha > 0) game.bannerAlpha = Math.max(0, game.bannerAlpha - dt * 0.4);

  // Hazards: ovens cycle, knives fly, everything scrolls into the turkey.
  for (const hazard of world.hazards) {
    if (hazard.kind === KIND_OVEN) updateOven(hazard, dt);
  }
  for (const knife of game.knives) updateThrownKnife(knife, dt);
  game.knives = game.knives.filter((k) => k.alive);

  // Collisions: a stumble costs a life and lets the farmer gain ground —
  // recorded once for this step, so the farmer is told about it exactly once.
  let stumbledThisStep = false;
  const body = turkeyRect(turkey);
  for (const hazard of world.hazards) {
    const rect = hazardRect(hazard);
    if (!rect) continue;
    if (rectsOverlap(body, rect) && !hazard.passed) {
      hazard.passed = true;
      if (turkeyStumble(turkey, () => onStumble(game, hazard.kind))) {
        stumbledThisStep = true;
        if (game.screen !== SCREEN_PLAY) return;
      }
    }
    if (hazard.x + hazard.width < turkey.x) hazard.passed = true;
  }
  for (const knife of game.knives) {
    if (knife.alive && rectsOverlap(body, { x: knife.x, y: knife.y, width: knife.width, height: knife.height })) {
      knife.alive = false;
      if (turkeyStumble(turkey, () => onStumble(game, 'thrownKnife'))) {
        stumbledThisStep = true;
        if (game.screen !== SCREEN_PLAY) return;
      }
    }
  }

  // Farmer: chase, search, corner, throw. Told about this step's stumble
  // once, so one stumble costs one chunk of ground — never a frame's worth.
  // He only throws when the road ahead is clear of hazards (fair opponent).
  const turkeyRight = turkey.x + turkey.width;
  const hazardAhead = world.hazards.some((h) => {
    const d = h.x - turkeyRight;
    return d > -20 && d < 420;
  });
  const event = updateFarmer(farmer, dt, stumbledThisStep, turkey.hideTime > 0, speed, !hazardAhead);
  if (event === 'caught') {
    endRun(game, false, 'farmer');
    return;
  }
  if (event === 'throw') {
    game.knives.push(makeThrownKnife(turkey.x - farmer.gap + 40, GROUND_Y - 110, turkey.x + 30));
  }
  if (farmer.gap < 60 && game.flashAlpha <= 0) game.flashAlpha = 1;
  if (game.flashAlpha > 0) game.flashAlpha = Math.max(0, game.flashAlpha - dt * 0.7);

  // Corn: grab it for points.
  for (const corn of world.corns) {
    if (!corn.taken && rectsOverlap(body, { x: corn.x - 14, y: corn.y - 20, width: 28, height: 40 })) {
      corn.taken = true;
      game.cornCount += 1;
      game.cornScore += corn.golden ? SCORE.goldenCorn : SCORE.corn;
      playCornPickup(corn.golden);
    }
  }

  // The freedom gate: the end of the woods.
  if (world.distanceM >= TOTAL_DISTANCE_M) {
    endRun(game, true);
    return;
  }

  kickDust(game);
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 40);
}

export function renderGame(ctx, game) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawBackground(ctx, game.world, game.time);
  for (const stack of game.world.haystacks) {
    drawHaystack(ctx, stack, game.turkey.hideTime > 0);
  }
  for (const corn of game.world.corns) drawCorn(ctx, corn);
  for (const hazard of game.world.hazards) drawHazard(ctx, hazard, game.time);
  for (const knife of game.knives) drawHazard(ctx, knife, game.time);
  drawFarmer(ctx, game.farmer, game.turkey.x, game.farmer.runPhase);
  const flashing = game.turkey.invulnerableTime > 0;
  drawTurkey(ctx, game.turkey, game.turkey.runPhase, game.turkey.hideTime > 0, flashing);
  drawParticles(ctx, game.particles);
  ctx.restore();

  if (game.screen === SCREEN_PLAY) {
    drawHud(ctx, {
      score: turkeyScore(game.turkey, game.cornScore),
      distanceM: game.world.distanceM,
      lives: game.lives,
      stageName: game.stageName,
      farmerGap: game.farmer.gap,
      muted: game.muted,
    });
    drawStageBanner(ctx, game.stageName, game.bannerAlpha);
    drawSpottedFlash(ctx, game.flashAlpha);
  } else if (game.screen === SCREEN_TITLE) {
    drawTitleScreen(ctx, game.best, game.time);
  } else if (game.screen === SCREEN_ESCAPED || game.screen === SCREEN_CAUGHT) {
    drawEndScreen(ctx, game.endResult, game.time);
  }
}

function startRun(game, input) {
  unlockAudio();
  playGobble();
  resetRun(game);
  input.clearQueue();
}

export function bootGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const game = createGame();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');

  if (shot) {
    // Screenshot staging: play the real rules forward, then freeze the frame.
    stageShot(shot, game, stepGame);
    renderGame(ctx, game);
    return { game, input };
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.time += dt;

    if (input.consume('mute')) {
      game.muted = !game.muted;
      setMuted(game.muted);
    }
    const click = input.takeClick();
    if (click) unlockAudio();

    if (game.screen === SCREEN_TITLE) {
      if (input.consume('jump') || input.consume('confirm') || click) startRun(game, input);
    } else if (game.screen === SCREEN_PLAY) {
      stepGame(game, dt, {
        jump: input.consume('jump'),
        dash: input.consume('dash'),
        hide: input.consume('hide'),
      });
    } else if (input.consume('jump') || input.consume('confirm') || click) {
      startRun(game, input);
    }
    renderGame(ctx, game);
    requestAnimationFrame(frame);
  }
  renderGame(ctx, game);
  requestAnimationFrame(frame);
  // A read-only handle for live verification (play-tests, screenshots).
  window.__gobbleGo = { game, input };
  return { game, input };
}
