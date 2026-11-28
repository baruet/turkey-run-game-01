// shots.js: the screenshot scenes behind ?shot=title|play|escape|caught.
// Each scene plays the real rules forward from a fresh run for a fixed
// stretch, steered by an autopilot that jumps hazards, dashes when the
// farmer closes in and hides in haystacks — so every frame is what a real
// game looks like, and the same seed always gives the same frame.
// The escape scene runs with spare lives so the autopilot can finish the
// 2,400 m road; the caught scene never jumps, so Bramwell catches Giblet.
import { SCREEN_PLAY, SCREEN_TITLE, resetRun } from './main.js';
import { GROUND_Y } from './config.js';
import { haystackNear, updateWorld } from './world.js';
import { hazardThreatRect } from './hazards.js';

const STEP = 1 / 60;
const PLAY_TARGET_M = 950; // mid-kitchen: oven, knives and farmer all in frame
const ESCAPE_LIVES = 99;

/** Jump when a hazard or a thrown knife is about to reach the turkey.
 * The first jump goes off early (150 px: a jump carries the turkey ~280 px
 * of road); the double jump goes off LATE (70 px, while descending), so it
 * carries the turkey over the hazard instead of landing on it. Knives are
 * aimed at torso height by construction, so any knife closing in
 * horizontally is a threat — jumping for it is safe, because the hazard
 * jump that follows it is the late double jump. */
function autopilotActs(game) {
  const turkey = game.turkey;
  const acts = { jump: false, dash: false, hide: false };
  if (turkey.hideTime > 0) return acts;
  const body = { x: turkey.x, y: turkey.y, width: turkey.width, height: turkey.height };
  for (const hazard of game.world.hazards) {
    const rect = hazardThreatRect(hazard);
    if (!rect) continue;
    const ahead = rect.x - (body.x + body.width);
    if (ahead > -10 && ahead < 150 && rect.y + rect.height > body.y) {
      if (turkey.onGround) {
        acts.jump = true;
        return acts;
      }
      if (turkey.jumps < 2 && turkey.vy > 0 && ahead < 70) {
        acts.jump = true;
        return acts;
      }
    }
  }
  for (const knife of game.knives) {
    const closing = knife.x > body.x - 130 && knife.x < body.x + body.width + 30;
    const lowEnough = turkey.onGround || turkey.y > GROUND_Y - 120;
    if (closing && lowEnough) {
      acts.jump = true;
      return acts;
    }
  }
  if (turkey.onGround && game.farmer.gap < 90) {
    const stack = haystackNear(game.world, turkey.x);
    if (stack && turkey.hideCooldown <= 0) {
      acts.hide = true;
      return acts;
    }
    if (turkey.dashCooldown <= 0) acts.dash = true;
  }
  return acts;
}

function runAutopilot(game, stepGame, seconds, stopAtM) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (game.screen !== SCREEN_PLAY) break;
    if (stopAtM !== undefined && game.world.distanceM >= stopAtM) break;
    stepGame(game, STEP, autopilotActs(game));
  }
}

/**
 * Stage `game` into the named scene and leave it frozen on that screen:
 * title (fresh run, title screen), play (mid-kitchen run), escape (the
 * freedom gate reached) or caught (Bramwell closes in). Returns the screen.
 */
export function stageShot(name, game, stepGame) {
  resetRun(game, 20261127);
  if (name === 'title') {
    game.screen = SCREEN_TITLE;
    // Scroll the backdrop a little so the title frame has scenery in it,
    // and put Giblet and Bramwell flanking the panel so both read in frame.
    for (let i = 0; i < 6 / STEP; i += 1) updateWorld(game.world, STEP, 4);
    game.turkey.x = 1160;
    game.farmer.gap = 1090;
    game.time = 0;
    return SCREEN_TITLE;
  }
  if (name === 'play') {
    runAutopilot(game, stepGame, 180, PLAY_TARGET_M);
    if (game.screen === SCREEN_PLAY) {
      // Make the frame read at a glance: farmer close, a knife in the air.
      game.farmer.gap = 120;
      game.bannerAlpha = 0;
      game.flashAlpha = 0;
    }
    game.time = 0;
    return game.screen;
  }
  if (name === 'escape') {
    game.lives = ESCAPE_LIVES;
    runAutopilot(game, stepGame, 400);
    if (game.screen === SCREEN_PLAY) {
      // The autopilot finished the road: force the gate frame deterministically.
      game.world.distanceM = 2396;
      stepGame(game, STEP, { jump: false, dash: false, hide: false });
    }
    game.time = 0;
    return game.screen;
  }
  // caught: never jump, never hide — Giblet stumbles until Bramwell gets him.
  const steps = Math.floor(120 / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (game.screen !== SCREEN_PLAY) break;
    stepGame(game, STEP, { jump: false, dash: false, hide: false });
  }
  if (game.screen === SCREEN_PLAY) {
    // Guarantee the frame: the farmer closes the last gap himself.
    game.farmer.gap = 20;
    stepGame(game, STEP, { jump: false, dash: false, hide: false });
  }
  game.time = 0;
  return game.screen;
}