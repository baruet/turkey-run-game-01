// farmer.js: Farmer Bramwell, the chaser. He runs behind the turkey and
// gains ground whenever it stumbles; when the turkey hides in a haystack he
// loses the trail and switches to SEARCH, peering around and losing ground;
// when the turkey is slow he CORNERS it, closing in fast. Every few seconds
// he winds up and throws a carving knife in an arc at the turkey.
import { FARMER, TURKEY } from './config.js';
import { playAlarm, playKnifeWhoosh } from './audio.js';

export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_CORNER = 'corner';

export function createFarmer() {
  return {
    gap: FARMER.startGap, // px behind the turkey; 0 means caught
    mode: FARMER_CHASE,
    searchTime: 0,
    throwTimer: FARMER.throwEverySeconds,
    windup: 0,
    runPhase: 0,
    alarmed: false,
  };
}

/** The turkey hid: the farmer loses the trail and starts searching. */
export function farmerLoseTrail(farmer) {
  farmer.mode = FARMER_SEARCH;
  farmer.searchTime = FARMER.searchSeconds;
  farmer.gap = Math.min(340, farmer.gap + 90);
}

export function updateFarmer(farmer, dt, stumbledNow, turkeyHidden, turkeySpeed, canThrow) {
  farmer.runPhase += dt * 9;
  if (farmer.throwTimer > 0) farmer.throwTimer -= dt;

  if (farmer.mode === FARMER_SEARCH) {
    farmer.searchTime -= dt;
    farmer.gap = Math.min(340, farmer.gap + 26 * dt);
    if (farmer.searchTime <= 0) farmer.mode = FARMER_CHASE;
    return null;
  }

  // Cornering: the turkey is dawdling (slow after a stumble) so the
  // farmer sprints the gap closed.
  if (turkeySpeed < TURKEY.runSpeed - 1 && farmer.mode !== FARMER_CORNER) {
    farmer.mode = FARMER_CORNER;
  }
  if (farmer.mode === FARMER_CORNER) {
    farmer.gap -= FARMER.cornerGainPerSecond * dt;
    if (turkeySpeed >= TURKEY.runSpeed) farmer.mode = FARMER_CHASE;
  }

  // Clean running at full speed slowly pulls away from the farmer, so a
  // run is winnable: stumbles cost ground, clean running wins it back.
  if (farmer.mode === FARMER_CHASE && turkeySpeed >= TURKEY.runSpeed) {
    farmer.gap = Math.min(340, farmer.gap + 10 * dt);
  }

  if (stumbledNow) farmer.gap -= TURKEY.stumbleFarmerGain;
  if (turkeyHidden) farmer.gap += 30 * dt;

  // A close farmer is dangerous: warn the player once per approach.
  const close = farmer.gap < 110;
  if (close && !farmer.alarmed) {
    farmer.alarmed = true;
    playAlarm();
  }
  if (!close) farmer.alarmed = false;

  if (farmer.gap <= FARMER.catchGap) return 'caught';

  // Throw a carving knife: wind up first so the player can see it coming.
  // Bramwell is a fair opponent: he never throws while the turkey is busy
  // with a hazard just ahead, so the player is never asked to dodge two
  // things at once.
  if (farmer.throwTimer <= 0 && farmer.windup <= 0 && farmer.mode === FARMER_CHASE && canThrow) {
    farmer.windup = FARMER.throwWindupSeconds;
  }
  if (farmer.windup > 0) {
    farmer.windup -= dt;
    if (farmer.windup <= 0) {
      farmer.throwTimer = FARMER.throwEverySeconds;
      playKnifeWhoosh();
      return 'throw';
    }
  }
  return null;
}
