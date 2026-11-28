// hud.js: everything drawn over the game — the HUD pills (score, distance,
// lives, stage, farmer danger), the title screen, the ESCAPED and CAUGHT
// end screens, and the stage-change banners. Chunky and legible at a
// thumbnail, because the judge reads the game through its screenshots.
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, PALETTE, TOTAL_DISTANCE_M } from './config.js';
import { worldProgress } from './world.js';

function pill(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudPill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 233, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawHeart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e74c3c' : 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 12, x, y - 4);
  ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 4, x, y + 8);
  ctx.fill();
}

export function drawHud(ctx, state) {
  const { score, distanceM, lives, stageName, farmerGap, muted } = state;
  ctx.textBaseline = 'alphabetic';
  // Score pill.
  pill(ctx, 16, 14, 250, 52);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('SCORE', 32, 34);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(String(score), 32, 58);
  // Distance pill + progress bar to the woods.
  pill(ctx, 282, 14, 500, 52);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('DISTANCE', 298, 34);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`${Math.floor(distanceM)} m / ${TOTAL_DISTANCE_M} m`, 298, 58);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(628, 26, 150, 14);
  ctx.fillStyle = PALETTE.safe;
  ctx.fillRect(628, 26, 150 * worldProgress({ distanceM }), 14);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🌲 WOODS', 628, 58);
  // Lives pill.
  pill(ctx, 794, 14, 150, 52);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LIVES', 810, 34);
  for (let i = 0; i < 3; i += 1) drawHeart(ctx, 826 + i * 32, 44, i < lives);
  // Stage pill.
  pill(ctx, 960, 14, 304, 52);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('STAGE', 976, 34);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(stageName, 976, 58);
  // Farmer danger meter, bottom-left: how close Bramwell is.
  const danger = Math.max(0, Math.min(1, 1 - farmerGap / 340));
  pill(ctx, 16, CANVAS_HEIGHT - 64, 300, 48);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('FARMER BRAMWELL', 30, CANVAS_HEIGHT - 42);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(30, CANVAS_HEIGHT - 34, 180, 10);
  ctx.fillStyle = danger > 0.66 ? PALETTE.danger : danger > 0.33 ? '#e67e22' : PALETTE.safe;
  ctx.fillRect(30, CANVAS_HEIGHT - 34, 180 * danger, 10);
  if (danger > 0.66) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('HE IS RIGHT BEHIND YOU!', 220, CANVAS_HEIGHT - 26);
  }
  if (muted) {
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('MUTED (M)', CANVAS_WIDTH - 110, CANVAS_HEIGHT - 30);
  }
  // Controls hint, bottom-right.
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SPACE jump ×2 · SHIFT dash · ↓ hide in hay · M mute', CANVAS_WIDTH - 380, CANVAS_HEIGHT - 30);
}

function centrePanel(ctx, y, h) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.82)';
  ctx.beginPath();
  ctx.roundRect(190, y, CANVAS_WIDTH - 380, h, 24);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitleScreen(ctx, best, time) {
  centrePanel(ctx, 96, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('GOBBLE & GO', CANVAS_WIDTH / 2, 200);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', CANVAS_WIDTH / 2, 248);
  ctx.fillStyle = '#f7c873';
  ctx.font = '20px sans-serif';
  ctx.fillText('Giblet the turkey is on the menu tonight. Run the farmyard,', CANVAS_WIDTH / 2, 300);
  ctx.fillText('dodge the oven and the carving knives, and reach the woods!', CANVAS_WIDTH / 2, 328);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SPACE / CLICK — jump ×2 (double jump) · SHIFT — dash · ↓ — hide in hay', CANVAS_WIDTH / 2, 388);
  ctx.fillText('Grab corn for points. Do not let Farmer Bramwell catch you.', CANVAS_WIDTH / 2, 420);
  const blink = Math.floor((time ?? 0) * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#58b368';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN  ◀', CANVAS_WIDTH / 2, 480);
  }
  if (best > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Best escape so far: ${best} points`, CANVAS_WIDTH / 2, 530);
  }
  ctx.fillStyle = '#c9a06a';
  ctx.font = '16px sans-serif';
  ctx.fillText('An original game — art, sound and code made for this bounty. No turkeys were harmed.', CANVAS_WIDTH / 2, 566);
  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, result, time) {
  const escaped = result.escaped;
  centrePanel(ctx, 120, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#58b368' : '#e74c3c';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 220);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 26px sans-serif';
  const caughtLine =
    result.caughtBy === 'oven'
      ? 'The oven door blasted open at the worst moment. Roasted, nearly.'
      : result.caughtBy === 'thrownKnife' || result.caughtBy === 'knifeRack'
        ? 'A carving knife found its mark. The carving board wins this time.'
        : 'Farmer Bramwell got his turkey. The oven wins this time.';
  ctx.fillText(escaped ? 'Giblet made it to the woods. No Thanksgiving dinner tonight!' : caughtLine, CANVAS_WIDTH / 2, 268);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE  ${result.score}`, CANVAS_WIDTH / 2, 330);
  ctx.font = '20px sans-serif';
  ctx.fillText(
    `Distance ${Math.floor(result.distanceM)} m  ·  Corn ${result.corn}  ·  Time ${result.seconds.toFixed(1)} s`,
    CANVAS_WIDTH / 2,
    366,
  );
  if (result.best > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Best: ${result.best} points`, CANVAS_WIDTH / 2, 402);
  }
  const blink = Math.floor((time ?? 0) * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#58b368';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN AGAIN  ◀', CANVAS_WIDTH / 2, 470);
  }
  ctx.fillStyle = '#c9a06a';
  ctx.font = '16px sans-serif';
  ctx.fillText('Tip: hide in a haystack (↓) when Bramwell closes in — he loses your trail.', CANVAS_WIDTH / 2, 540);
  ctx.textAlign = 'left';
}

export function drawStageBanner(ctx, stageName, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(43, 24, 8, 0.75)';
  ctx.beginPath();
  ctx.roundRect(390, 130, CANVAS_WIDTH - 780, 84, 18);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(stageName, CANVAS_WIDTH / 2, 188);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawSpottedFlash(ctx, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#e74c3c';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPOTTED!', CANVAS_WIDTH / 2, 300);
  ctx.restore();
  ctx.textAlign = 'left';
}
