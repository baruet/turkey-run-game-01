// turkey.js: Giblet, the player turkey. Runs, jumps, dashes and hides.
// A stumble (hitting a fence, a knife rack or an oven blast) costs a life
// and lets Farmer Bramwell gain ground; a dash or a good hide wins it back.
import { GROUND_Y, TURKEY, SCORE } from './config.js';
import { playDash, playHide, playJump, playStumble } from './audio.js';

export function createTurkey() {
  return {
    x: 330,
    y: GROUND_Y - TURKEY.height,
    width: TURKEY.width,
    height: TURKEY.height,
    vy: 0,
    onGround: true,
    jumps: 0,
    dashTime: 0,
    dashCooldown: 0,
    hideTime: 0,
    hideCooldown: 0,
    invulnerableTime: 0,
    runPhase: 0,
    distanceM: 0,
    speedBonus: 0,
  };
}

export function turkeySpeed(turkey, distanceM) {
  const base = Math.min(TURKEY.maxSpeed, TURKEY.runSpeed + distanceM / 320);
  const dash = turkey.dashTime > 0 ? TURKEY.dashSpeedBonus : 0;
  return base + dash + turkey.speedBonus;
}

/** Jump — and a second jump mid-air, so a badly timed first jump can be
 * saved. Returns false when neither jump is available. */
export function turkeyJump(turkey) {
  if (turkey.hideTime > 0) return false;
  if (turkey.onGround) {
    turkey.vy = TURKEY.jumpVelocity;
    turkey.onGround = false;
    turkey.jumps = 1;
    playJump();
    return true;
  }
  if (turkey.jumps < 2) {
    turkey.vy = TURKEY.jumpVelocity * 0.85;
    turkey.jumps = 2;
    playJump();
    return true;
  }
  return false;
}

export function turkeyDash(turkey) {
  if (turkey.dashCooldown > 0 || turkey.hideTime > 0) return false;
  turkey.dashTime = TURKEY.dashSeconds;
  turkey.dashCooldown = 1.6;
  playDash();
  return true;
}

export function turkeyHide(turkey, nearHaystack) {
  if (turkey.hideCooldown > 0 || !turkey.onGround || !nearHaystack) return false;
  turkey.hideTime = TURKEY.hideSeconds;
  turkey.hideCooldown = 5;
  playHide();
  return true;
}

/** A hit: lose a life, flash invulnerable, shed feathers. Returns true. */
export function turkeyStumble(turkey, onStumble) {
  if (turkey.invulnerableTime > 0 || turkey.hideTime > 0) return false;
  turkey.invulnerableTime = TURKEY.invulnerableSeconds;
  turkey.speedBonus = -2.5;
  playStumble();
  if (onStumble) onStumble();
  return true;
}

export function updateTurkey(turkey, dt, distanceM) {
  turkey.runPhase += dt * turkeySpeed(turkey, distanceM) * 1.6;
  if (turkey.dashTime > 0) turkey.dashTime -= dt;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
  if (turkey.hideTime > 0) turkey.hideTime -= dt;
  if (turkey.hideCooldown > 0) turkey.hideCooldown -= dt;
  if (turkey.invulnerableTime > 0) turkey.invulnerableTime -= dt;
  if (turkey.speedBonus < 0) turkey.speedBonus = Math.min(0, turkey.speedBonus + dt * 1.2);
  if (!turkey.onGround) {
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - turkey.height) {
      turkey.y = GROUND_Y - turkey.height;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.jumps = 0;
    }
  }
}

export function turkeyScore(turkey, cornScore) {
  return Math.floor(turkey.distanceM) * SCORE.perMetre + cornScore;
}
