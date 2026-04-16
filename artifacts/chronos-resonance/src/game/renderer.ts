
import { Player } from './player';
import { Enemy } from './enemies';
import { Level, Shard } from './level';
import { getHighScore } from './save';

export interface Camera { x: number; y: number; }

export function updateCamera(camera: Camera, player: Player, canvasW: number, canvasH: number, levelW: number) {
  const targetX = player.x + player.width / 2 - canvasW / 2;
  camera.x += (targetX - camera.x) * 0.1;
  camera.y = 0;
  camera.x = Math.max(0, Math.min(camera.x, levelW - canvasW));
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}

function pxt(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left') {
  ctx.imageSmoothingEnabled = false;
  ctx.font = `bold ${size}px "Share Tech Mono", monospace`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, Math.floor(x), Math.floor(y));
}

function spr(ctx: CanvasRenderingContext2D, grid: number[][], x: number, y: number, pal: string[], sc = 3) {
  ctx.imageSmoothingEnabled = false;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const v = grid[r][c];
      if (!v) continue;
      ctx.fillStyle = pal[v - 1];
      ctx.fillRect(Math.floor(x + c * sc), Math.floor(y + r * sc), sc, sc);
    }
  }
}

const PS = 3;

// ─── PLAYER SPRITES 9×14 ──────────────────────────────────────────────────
// Colors: 1=#00ccff(armor)  2=#003e66(shadow)  3=#ffee00(visor)  4=#132466(suit)  5=#00ffcc(accent)

const P_IDLE: number[][] = [
  [0,0,0,0,2,0,0,0,0],  // antenna pip
  [0,0,0,1,1,1,0,0,0],  // helmet top
  [0,0,1,2,2,2,1,0,0],  // helmet mid-dark
  [0,0,1,3,3,3,1,0,0],  // VISOR yellow
  [0,0,1,3,2,3,1,0,0],  // visor lower
  [0,0,1,1,1,1,1,0,0],  // chin
  [0,5,4,4,4,4,4,5,0],  // shoulder pads
  [0,5,4,1,5,1,4,5,0],  // chest armor rivets
  [0,0,4,4,5,4,4,0,0],  // torso core
  [0,0,0,4,4,4,0,0,0],  // waist
  [0,0,1,0,0,0,1,0,0],  // upper legs
  [0,0,1,0,0,0,1,0,0],  // mid legs
  [0,1,1,0,0,0,1,1,0],  // boots
  [0,1,0,0,0,0,0,1,0],  // boot soles
];
const P_RUN_A: number[][] = [
  [0,0,0,0,2,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,2,2,2,1,0,0],
  [0,0,1,3,3,3,1,0,0],
  [0,0,1,3,2,3,1,0,0],
  [0,0,1,1,1,1,1,0,0],
  [0,5,4,4,4,4,4,5,0],
  [0,5,4,1,5,1,4,5,0],
  [0,0,4,4,5,4,4,0,0],
  [0,0,0,4,4,4,0,0,0],
  [0,0,0,1,0,1,0,0,0],  // legs close
  [0,0,1,0,0,0,1,0,0],
  [0,1,0,0,0,0,0,1,0],  // stride open
  [1,1,0,0,0,0,0,1,1],  // feet
];
const P_RUN_B: number[][] = [
  [0,0,0,0,2,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,2,2,2,1,0,0],
  [0,0,1,3,3,3,1,0,0],
  [0,0,1,3,2,3,1,0,0],
  [0,0,1,1,1,1,1,0,0],
  [0,5,4,4,4,4,4,5,0],
  [0,5,4,1,5,1,4,5,0],
  [0,0,4,4,5,4,4,0,0],
  [0,0,0,4,4,4,0,0,0],
  [0,0,1,0,0,0,1,0,0],
  [0,1,0,0,0,0,0,1,0],  // stride
  [0,0,0,0,0,0,0,0,0],
  [1,1,0,0,0,0,0,1,1],
];
const P_JUMP: number[][] = [
  [0,0,0,0,2,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,2,2,2,1,0,0],
  [0,0,1,3,3,3,1,0,0],
  [0,0,1,3,2,3,1,0,0],
  [0,0,1,1,1,1,1,0,0],
  [0,5,4,4,4,4,4,5,0],
  [0,5,4,1,5,1,4,5,0],
  [0,0,4,4,5,4,4,0,0],
  [0,0,0,4,4,4,0,0,0],
  [1,0,0,0,0,0,0,0,1],  // legs spread wide
  [0,1,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0],
];
const P_FALL: number[][] = [
  [0,0,0,0,2,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,2,2,2,1,0,0],
  [0,0,1,3,3,3,1,0,0],
  [0,0,1,3,2,3,1,0,0],
  [0,0,1,1,1,1,1,0,0],
  [0,5,4,4,4,4,4,5,0],
  [0,5,4,1,5,1,4,5,0],
  [0,0,4,4,5,4,4,0,0],
  [0,0,0,4,4,4,0,0,0],
  [0,0,0,1,1,1,0,0,0],  // legs pulled in
  [0,1,0,0,0,0,0,1,0],
  [1,0,0,0,0,0,0,0,1],
  [0,0,0,0,0,0,0,0,0],
];
const P_KICK_R: number[][] = [
  [0,0,0,0,2,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,2,2,2,1,0,0],
  [0,0,1,3,3,3,1,0,0],
  [0,0,1,3,2,3,1,0,0],
  [0,0,1,1,1,1,1,0,0],
  [5,4,4,4,4,4,5,0,0],  // body lean back
  [5,4,1,5,1,4,5,0,0],
  [0,4,4,5,4,4,0,0,0],
  [0,0,4,4,4,0,0,0,0],
  [0,1,0,0,0,0,0,0,0],  // plant leg
  [0,1,0,0,0,0,0,0,0],
  [1,1,0,0,0,0,0,0,0],
  [0,0,0,0,1,1,1,1,1],  // kick leg extended RIGHT
];
const P_KICK_L: number[][] = [
  [0,0,0,0,2,0,0,0,0],
  [0,0,0,1,1,1,0,0,0],
  [0,0,1,2,2,2,1,0,0],
  [0,0,1,3,3,3,1,0,0],
  [0,0,1,3,2,3,1,0,0],
  [0,0,1,1,1,1,1,0,0],
  [0,0,5,4,4,4,4,4,5],  // body lean
  [0,0,5,4,1,5,1,4,5],
  [0,0,0,4,4,5,4,4,0],
  [0,0,0,0,4,4,4,0,0],
  [0,0,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,1,1,0],
  [1,1,1,1,1,0,0,0,0],  // kick leg extended LEFT
];
const P_DASH_R: number[][] = [
  [0,0,0,0,0,2,0,0,0],  // antenna swept back
  [0,0,0,0,1,1,1,0,0],
  [0,0,0,1,2,2,2,1,0],
  [0,0,0,1,3,3,3,1,0],
  [0,0,0,1,3,2,3,1,0],
  [0,0,0,0,1,1,1,1,0],
  [0,0,5,4,4,4,4,4,5],  // crouched lean forward
  [0,0,5,4,1,5,5,4,5],
  [0,0,0,4,5,5,4,4,0],
  [0,0,0,0,4,4,4,0,0],
  [0,0,1,0,0,0,0,0,0],
  [0,1,0,0,0,0,0,1,0],
  [1,0,0,0,0,0,0,1,0],
  [0,0,0,0,0,0,0,1,0],
];
const P_DASH_L: number[][] = [
  [0,0,0,2,0,0,0,0,0],
  [0,0,1,1,1,0,0,0,0],
  [0,1,2,2,2,1,0,0,0],
  [0,1,3,3,3,1,0,0,0],
  [0,1,3,2,3,1,0,0,0],
  [0,1,1,1,1,0,0,0,0],
  [5,4,4,4,4,4,5,0,0],
  [5,4,5,5,1,4,5,0,0],
  [0,4,4,5,5,4,0,0,0],
  [0,0,4,4,4,0,0,0,0],
  [0,0,0,0,0,0,0,1,0],
  [0,1,0,0,0,0,0,1,0],
  [0,1,0,0,0,0,0,0,1],
  [0,1,0,0,0,0,0,0,0],
];

const P_PAL   = ['#00ccff','#003e66','#ffee00','#132466','#00ffcc'];
const P_FLOW  = ['#ffcc00','#885500','#ffffff','#ff5500','#ffff88'];
const P_DASH_PAL = ['#88eeff','#002244','#ffff44','#0a1a5a','#44ffee'];

// ─── VIRUS SPRITES 5×5 ────────────────────────────────────────────────────
const VIRUS_SPR: number[][][][] = [
  // 0 – spherical with membrane rings
  [[[0,1,1,1,0],[1,2,3,2,1],[1,3,2,3,1],[1,2,3,2,1],[0,1,1,1,0]]],
  // 1 – elongated oval
  [[[0,0,1,0,0],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[0,0,1,0,0],[0,0,1,0,0]]],
  // 2 – hexagonal armored
  [[[1,1,0,1,1],[1,2,1,2,1],[0,2,3,2,0],[1,2,1,2,1],[1,1,0,1,1]]],
  // 3 – diamond body
  [[[0,0,1,0,0],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[0,0,1,0,0]]],
  // 4 – star burst
  [[[1,0,1,0,1],[0,2,1,2,0],[1,1,3,1,1],[0,2,1,2,0],[1,0,1,0,1]]],
  // 5 – lattice pattern
  [[[0,1,1,1,0],[1,2,3,2,1],[1,3,1,3,1],[1,2,3,2,1],[0,1,1,1,0]]],
  // 6 – final evolved
  [[[1,1,1,1,1],[1,2,3,2,1],[1,3,2,3,1],[1,2,3,2,1],[1,1,1,1,1]]],
];
const VIRUS_PAL: string[][] = [
  ['#ff00aa','#880044','#ffaadd'],
  ['#00ff88','#006633','#aaffcc'],
  ['#ff8800','#884400','#ffcc88'],
  ['#8800ff','#440088','#cc88ff'],
  ['#00ccff','#005566','#88eeff'],
  ['#ff4444','#880000','#ff9999'],
  ['#ffff00','#888800','#ffffaa'],
];
const SPIKE_SPR: number[][][][] = [
  [[[0,0,1,0,0],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[0,0,1,0,0],[0,1,0,1,0]]],
  [[[0,1,0,1,0],[1,2,1,2,1],[1,1,3,1,1],[1,2,1,2,1],[0,1,0,1,0],[0,0,1,0,0]]],
  [[[0,1,1,1,0],[1,2,2,2,1],[1,2,3,2,1],[1,2,2,2,1],[0,1,1,1,0],[1,0,0,0,1]]],
  [[[1,0,1,0,1],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[1,0,1,0,1],[0,0,0,0,0]]],
  [[[0,0,1,0,0],[1,1,2,1,1],[1,2,3,2,1],[1,1,2,1,1],[0,0,1,0,0],[0,1,0,1,0]]],
  [[[0,1,1,1,0],[1,1,2,1,1],[1,2,3,2,1],[1,1,2,1,1],[0,1,1,1,0],[0,0,1,0,0]]],
  [[[1,1,1,1,1],[1,2,2,2,1],[1,2,3,2,1],[1,2,2,2,1],[1,1,1,1,1],[0,1,1,1,0]]],
];
const HIT_PAL = ['#ffffff','#aaaaaa','#ffffff'];

// ─── BOSS SPRITES 7×9 ─────────────────────────────────────────────────────
const BOSS_SPR: number[][][] = [
  [[0,1,1,1,1,1,0],[1,2,3,3,3,2,1],[1,3,2,3,2,3,1],[1,2,3,2,3,2,1],[1,3,2,3,2,3,1],[1,2,3,3,3,2,1],[0,1,2,2,2,1,0],[0,1,1,1,1,1,0],[0,1,0,0,0,1,0]],
  [[0,0,1,1,1,0,0],[0,1,2,2,2,1,0],[1,2,3,3,3,2,1],[1,2,3,2,3,2,1],[1,2,3,3,3,2,1],[0,1,2,2,2,1,0],[0,0,1,2,1,0,0],[0,0,1,0,1,0,0],[0,0,1,0,1,0,0]],
  [[1,0,1,1,1,0,1],[0,1,2,2,2,1,0],[1,2,3,3,3,2,1],[0,2,3,2,3,2,0],[1,2,3,3,3,2,1],[0,1,2,2,2,1,0],[1,0,1,1,1,0,1],[0,0,1,0,1,0,0],[0,0,1,0,1,0,0]],
  [[0,1,1,1,1,1,0],[1,1,2,2,2,1,1],[1,2,3,3,3,2,1],[1,2,3,2,3,2,1],[1,2,3,3,3,2,1],[1,1,2,2,2,1,1],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0],[0,0,1,0,1,0,0]],
  [[0,0,1,1,1,0,0],[1,1,2,2,2,1,1],[1,2,3,3,3,2,1],[1,2,3,2,3,2,1],[1,2,3,3,3,2,1],[1,1,2,2,2,1,1],[0,1,1,1,1,1,0],[0,0,1,0,1,0,0],[0,0,1,0,1,0,0]],
  [[0,1,0,1,0,1,0],[1,2,1,2,1,2,1],[0,2,3,3,3,2,0],[1,2,3,2,3,2,1],[0,2,3,3,3,2,0],[1,2,1,2,1,2,1],[0,1,0,1,0,1,0],[0,0,0,1,0,0,0],[0,0,0,1,0,0,0]],
  [[1,1,1,1,1,1,1],[1,2,3,3,3,2,1],[1,3,2,3,2,3,1],[1,3,3,2,3,3,1],[1,3,2,3,2,3,1],[1,2,3,3,3,2,1],[1,1,1,1,1,1,1],[0,0,1,1,1,0,0],[0,0,1,0,1,0,0]],
];
const BOSS_PAL: string[][] = [
  ['#ff6600','#882200','#ffff00'],
  ['#00ff88','#006633','#ffffff'],
  ['#ff8800','#884400','#ff2200'],
  ['#8800ff','#440088','#ffffff'],
  ['#00ccff','#004466','#ff00aa'],
  ['#ff0044','#880022','#ffaa00'],
  ['#ffffff','#666688','#ffff00'],
];
const BOSS_HIT_PAL = ['#ffffff','#aaaaaa','#ffffff'];

const SHARD_SPR = [[0,1,0],[1,2,1],[0,1,0]];
const SHARD_PAL = ['#00ffff','#ffffff'];

const BOSS_NAMES = ['COMANDANTE','ACELERADOR','SALTADOR','COLOSSO','FANTASMA','BESERK','CHRONOS'];

// ─── EXPORTS ──────────────────────────────────────────────────────────────

export function renderGame(
  ctx: CanvasRenderingContext2D,
  player: Player,
  enemies: Enemy[],
  level: Level,
  shards: Shard[],
  camera: Camera,
  beat: number,
  beatPulse: number,
  frame: number,
  flowState: boolean
) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  px(ctx, 0, 0, W, H, level.bgColor ?? '#0a0a1a');
  drawBackground(ctx, W, H, camera, frame, level);

  ctx.save();
  ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));
  ctx.imageSmoothingEnabled = false;

  drawPlatforms(ctx, level, frame);
  drawShards(ctx, shards, frame);
  drawEnemies(ctx, enemies, frame, beat);
  drawPlayer(ctx, player, frame, flowState);

  ctx.restore();
}

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  player: Player,
  _beat: number,
  beatPulse: number,
  frame: number,
  isOnBeat: boolean,
  perfectHits: number,
  _diffMult: number,
  currentLevel: number,
  killsThisLevel: number
) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  // ── LEFT: only 3 hearts ─────────────────────────────────────────────────
  const heartSize = 24;
  const heartGap  = 8;
  const heartAreaW = player.maxHp * (heartSize + heartGap) + 12;

  px(ctx, 8, 8, heartAreaW, heartSize + 14, 'rgba(0,0,20,0.82)');
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, heartAreaW, heartSize + 14);

  const blink = player.invincibilityFrames > 0 && player.dashFrames <= 0 && frame % 6 < 3;
  for (let i = 0; i < player.maxHp; i++) {
    drawHeart(ctx, 16 + i * (heartSize + heartGap), 14, heartSize, i < player.hp && !blink);
  }

  // ── RIGHT: level + kills this phase ──────────────────────────────────────
  const rightW = 180;
  const rightX = W - rightW - 8;
  px(ctx, rightX, 8, rightW, 70, 'rgba(0,0,20,0.82)');
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 2;
  ctx.strokeRect(rightX, 8, rightW, 70);

  pxt(ctx, `FASE  ${currentLevel} / 7`, rightX + rightW / 2, 30, 13, '#aaddff', 'center');

  const killColor = killsThisLevel >= 10 ? '#ff6600' : killsThisLevel >= 5 ? '#ffcc00' : '#00ff88';
  pxt(ctx, `${killsThisLevel}`, rightX + rightW / 2, 57, 30, killColor, 'center');
  pxt(ctx, 'vírus eliminados', rightX + rightW / 2, 70, 9, '#335566', 'center');
  ctx.strokeStyle = killColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(rightX + 8, 40, (rightW - 16) * Math.min(killsThisLevel / 20, 1), 4);
  ctx.strokeStyle = '#113344';
  ctx.strokeRect(rightX + 8, 40, rightW - 16, 4);

  // ── CENTER beat ring ──────────────────────────────────────────────────────
  const bcx = W / 2;
  const bcy = 28;
  const br  = 16 + beatPulse * 7;
  px(ctx, bcx - 28, bcy - 24, 56, 48, 'rgba(0,0,20,0.75)');
  ctx.strokeStyle = '#001122';
  ctx.lineWidth = 2;
  ctx.strokeRect(bcx - 28, bcy - 24, 56, 48);
  ctx.strokeStyle = isOnBeat ? '#ffff00' : '#00aacc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bcx, bcy, br, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * beatPulse);
  ctx.stroke();
  const ds = isOnBeat ? 8 : 4;
  px(ctx, bcx - ds / 2, bcy - ds / 2, ds, ds, isOnBeat ? '#ffff00' : '#00ccff');

  // ── ON BEAT flash ─────────────────────────────────────────────────────────
  if (isOnBeat) {
    px(ctx, W / 2 - 60, H - 60, 120, 22, '#222200');
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 60, H - 60, 120, 22);
    pxt(ctx, 'NO RITMO!', W / 2, H - 44, 13, '#ffff00', 'center');
  }

  // ── FLOW mode banner ─────────────────────────────────────────────────────
  if (player.flowState && Math.floor(frame / 8) % 2 === 0) {
    px(ctx, W / 2 - 80, H - 90, 160, 22, '#221100');
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 80, H - 90, 160, 22);
    pxt(ctx, 'MODO FLOW!', W / 2, H - 74, 13, '#ffff00', 'center');
  }

  // ── DASH cooldown bar (small, bottom-left) ───────────────────────────────
  const dashRatio = player.dashCooldown > 0 ? 1 - player.dashCooldown / 40 : 1;
  const dcW = 80;
  const dcX = 12;
  const dcY = H - 28;
  px(ctx, dcX, dcY, dcW, 6, '#001122');
  px(ctx, dcX, dcY, dcW * dashRatio, 6, dashRatio >= 1 ? '#00ffcc' : '#336644');
  ctx.strokeStyle = '#002233';
  ctx.lineWidth = 1;
  ctx.strokeRect(dcX, dcY, dcW, 6);
  pxt(ctx, 'DASH', dcX, dcY - 4, 9, '#335544');

  // ── High score bottom-right ───────────────────────────────────────────────
  pxt(ctx, `REC: ${getHighScore()}`, W - 12, H - 10, 11, '#224433', 'right');
  pxt(ctx, `Acertos: ${perfectHits}`, W - 12, H - 22, 10, '#1a3322', 'right');
}

export function renderPauseScreen(ctx: CanvasRenderingContext2D) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.65;
  px(ctx, 0, 0, W, H, '#000020');
  ctx.globalAlpha = 1;
  px(ctx, W / 2 - 210, H / 2 - 90, 420, 180, 'rgba(0,5,28,0.96)');
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 3;
  ctx.strokeRect(W / 2 - 210, H / 2 - 90, 420, 180);
  pxt(ctx, 'PAUSADO', W / 2, H / 2 - 44, 38, '#00ccff', 'center');
  pxt(ctx, 'ESC = CONTINUAR', W / 2, H / 2 + 8, 16, '#aaddff', 'center');
  pxt(ctx, 'R = RECOMEÇAR DO INÍCIO', W / 2, H / 2 + 36, 13, '#557788', 'center');
  pxt(ctx, 'M = MENU PRINCIPAL', W / 2, H / 2 + 58, 13, '#557788', 'center');
}

export function renderLevelComplete(ctx: CanvasRenderingContext2D, level: number, score: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.82;
  px(ctx, 0, 0, W, H, '#000020');
  ctx.globalAlpha = 1;
  for (let i = 0; i < 18; i++) {
    const s = i * 43.7;
    px(ctx, Math.floor(((s * 2.3 + frame * 3) % W) / 4) * 4, Math.floor(((s * 4.1 + frame * 1.5) % H) / 4) * 4, 4, 4, 'rgba(0,255,200,0.25)');
  }
  px(ctx, W / 2 - 260, H * 0.3, 520, 4, '#00ffcc');
  px(ctx, W / 2 - 260, H * 0.3 + 64, 520, 4, '#00ffcc');
  pxt(ctx, `FASE ${level} COMPLETA!`, W / 2, H * 0.3 + 52, 40, '#00ffcc', 'center');
  pxt(ctx, `SCORE: ${score}`, W / 2, H * 0.52, 22, '#888888', 'center');
  if (Math.floor(frame / 15) % 2 === 0) {
    px(ctx, W / 2 - 160, H * 0.65 - 2, 320, 28, '#001122');
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 160, H * 0.65 - 2, 320, 28);
    pxt(ctx, `CARREGANDO FASE ${level + 1}...`, W / 2, H * 0.65 + 18, 14, '#00ffcc', 'center');
  }
}

export function renderMenu(ctx: CanvasRenderingContext2D, frame: number, _beat: number, beatPulse: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  px(ctx, 0, 0, W, H, '#040410');
  const bdefs = [
    {x:0,w:80,h:220},{x:100,w:60,h:160},{x:180,w:96,h:280},{x:300,w:52,h:130},
    {x:380,w:88,h:320},{x:500,w:64,h:200},{x:600,w:96,h:260},{x:730,w:56,h:170},
    {x:820,w:100,h:300},{x:960,w:68,h:190},{x:1060,w:88,h:270},{x:1200,w:80,h:230},
  ];
  for (const b of bdefs) {
    px(ctx, Math.floor(b.x/4)*4, H-b.h, Math.ceil(b.w/4)*4, b.h, '#0b0b20');
    px(ctx, Math.floor(b.x/4)*4, H-b.h, Math.ceil(b.w/4)*4, 2, '#181848');
    for (let wy = H-b.h+16; wy < H-16; wy+=20)
      for (let wx = b.x+8; wx < b.x+b.w-8; wx+=16)
        if (Math.floor(Math.sin(wx*.5+wy+frame*.007)*2)>0)
          px(ctx,Math.floor(wx/4)*4,Math.floor(wy/4)*4,8,12,'rgba(255,200,80,0.28)');
  }
  for (let i=0;i<50;i++){const s=i*113.7;if((i+Math.floor(frame/3))%2===0)px(ctx,Math.floor(((s*1.7+frame*1.6)%W)/4)*4,Math.floor(((s*2.3+frame*2.6)%H)/4)*4,2,10,'rgba(0,200,255,0.12)');}
  const sc=1+beatPulse*.025;
  ctx.save();ctx.translate(W/2,H*.3);ctx.scale(sc,sc);
  px(ctx,-210,-54,420,6,'#00ccff');px(ctx,-210,110,420,6,'#00ccff');
  pxt(ctx,'CHRONOS',2,2,58,'#005566','center');
  pxt(ctx,'RESONANCE',2,70,58,'#005566','center');
  pxt(ctx,'CHRONOS',0,0,58,'#00ccff','center');
  pxt(ctx,'RESONANCE',0,68,58,'#00ccff','center');
  ctx.restore();
  const hs=getHighScore();
  if(hs>0)pxt(ctx,`RECORDE: ${hs}`,W/2,H*.6,14,'#446655','center');
  if(Math.floor(frame/18)%2===0){
    px(ctx,W/2-130,H*.66-2,260,28,'#001122');
    ctx.strokeStyle='#00ccff';ctx.lineWidth=2;
    ctx.strokeRect(W/2-130,H*.66-2,260,28);
    pxt(ctx,'PRESSIONE ENTER',W/2,H*.66+18,16,'#00ccff','center');
  }
  pxt(ctx,'W/A/S/D = MOVER    E = DASH    F = CHUTE',W/2,H*.78,12,'#335566','center');
  pxt(ctx,'ESC = PAUSAR    CHUTE NO RITMO = BÔNUS',W/2,H*.83,11,'#224433','center');
  const br=10+beatPulse*6;
  ctx.strokeStyle='#00ccff';ctx.lineWidth=2;
  ctx.strokeRect(W/2-br,H*.9-br,br*2,br*2);
  px(ctx,W/2-4,H*.9-4,8,8,'#00ccff');
}

export function renderGameOver(ctx: CanvasRenderingContext2D, score: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;
  px(ctx, 0, 0, W, H, 'rgba(5,0,15,0.97)');
  for(let i=0;i<20;i++){const s=i*73.1;if((i+Math.floor(frame/4))%2===0)px(ctx,Math.floor(((s*1.9+frame*1.8)%W)/4)*4,Math.floor(((s*2.7+frame*2.3)%H)/4)*4,2,10,'rgba(255,0,60,0.12)');}
  const shake = frame < 30 ? Math.floor(Math.random()*8-4) : 0;
  px(ctx,W/2-240+shake,H*.28,480,4,'#ff0050');
  px(ctx,W/2-240+shake,H*.28+72,480,4,'#ff0050');
  pxt(ctx,'DERROTA!',W/2+shake+2,H*.28+60,52,'#880022','center');
  pxt(ctx,'DERROTA!',W/2+shake,H*.28+58,52,'#ff0050','center');
  pxt(ctx,`SCORE: ${score}`,W/2,H*.52,22,'#888888','center');
  pxt(ctx,`RECORDE: ${getHighScore()}`,W/2,H*.6,16,'#446655','center');
  if(Math.floor(frame/16)%2===0){
    px(ctx,W/2-180,H*.7-2,360,32,'#110000');
    ctx.strokeStyle='#ff0050';ctx.lineWidth=2;
    ctx.strokeRect(W/2-180,H*.7-2,360,32);
    pxt(ctx,'ENTER / CLICK = RECOMEÇAR',W/2,H*.7+20,15,'#ff0050','center');
  }
}

export function renderVictory(ctx: CanvasRenderingContext2D, score: number, perfectHits: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;
  px(ctx,0,0,W,H,'rgba(0,4,18,0.97)');
  for(let i=0;i<24;i++){const s=i*41.3;px(ctx,Math.floor(((s*2.1+frame*2)%W)/4)*4,Math.floor(((s*3.7+frame)%H)/4)*4,4,4,'rgba(0,255,200,0.22)');}
  px(ctx,W/2-240,H*.28,480,4,'#00ffcc');
  px(ctx,W/2-240,H*.28+68,480,4,'#00ffcc');
  pxt(ctx,'VIRUS ERRADICADO!',W/2+2,H*.28+56,42,'#006644','center');
  pxt(ctx,'VIRUS ERRADICADO!',W/2,H*.28+54,42,'#00ffcc','center');
  pxt(ctx,`SCORE FINAL: ${score}`,W/2,H*.52,22,'#aaaaaa','center');
  pxt(ctx,`RECORDE: ${getHighScore()}`,W/2,H*.6,16,'#446655','center');
  const rating = perfectHits>80?'S':perfectHits>50?'A':perfectHits>25?'B':'C';
  const rc = rating==='S'?'#ffff00':rating==='A'?'#00ff88':rating==='B'?'#00aaff':'#888888';
  pxt(ctx,rating,W/2,H*.7,66,rc,'center');
  pxt(ctx,`Acertos no ritmo: ${perfectHits}`,W/2,H*.78,14,'#446655','center');
  if(Math.floor(frame/18)%2===0){
    px(ctx,W/2-200,H*.86-2,400,30,'#001122');
    ctx.strokeStyle='#00ffcc';ctx.lineWidth=2;
    ctx.strokeRect(W/2-200,H*.86-2,400,30);
    pxt(ctx,'ENTER / CLICK = JOGAR NOVAMENTE',W/2,H*.86+20,14,'#00ffcc','center');
  }
}

// ─── INTERNAL HELPERS ─────────────────────────────────────────────────────

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, filled: boolean) {
  const c = filled ? '#ff2244' : '#2a0011';
  const hl = filled ? '#ff6688' : '#1a0008';
  const s4 = Math.floor(size / 4);
  px(ctx, x + s4,     y,          size - s4*2, s4,     c);
  px(ctx, x,          y + s4,     size,        size - s4*2, c);
  px(ctx, x + s4,     y + size - s4, size - s4*2, s4,  c);
  if (filled) {
    px(ctx, x + s4,   y + s4,     s4,          s4,     hl);
    px(ctx, x + s4*2, y + s4,     s4,          s4,     hl);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number, camera: Camera, frame: number, level: Level) {
  const par = Math.floor(camera.x * 0.18);
  const bdefs = [{w:44,h:130},{w:30,h:90},{w:60,h:170},{w:26,h:70},{w:50,h:190},{w:34,h:110},
                 {w:64,h:210},{w:38,h:95},{w:48,h:150},{w:56,h:180},{w:30,h:80},{w:68,h:200},
                 {w:42,h:120},{w:38,h:140},{w:52,h:165}];
  const pc = level.platColor ?? '#0f0f28';
  let bx = 0;
  for (let i = 0; i < bdefs.length; i++) {
    const b = bdefs[i];
    const x = ((bx - par) % (W+200) + W+200) % (W+200) - 60;
    const by = H - b.h;
    px(ctx,Math.floor(x/4)*4,Math.floor(by/4)*4,Math.ceil(b.w/4)*4,Math.ceil(b.h/4)*4,pc);
    for(let wy=by+10;wy<by+b.h-10;wy+=18)for(let wx=x+5;wx<x+b.w-5;wx+=14)if(Math.floor(Math.sin(wx*.5+wy*1.2+frame*.007)*1.5)>0)px(ctx,Math.floor(wx/4)*4,Math.floor(wy/4)*4,4,8,'rgba(255,210,80,0.3)');
    px(ctx,Math.floor(x/4)*4,Math.floor(by/4)*4,Math.ceil(b.w/4)*4,2,'#1a1a4a');
    bx+=b.w+6;
    if(bx>W+500)break;
  }
  for(let i=0;i<36;i++){const s=i*97.3;const rx=Math.floor(((s*1.9+frame*1.1)%(W+20))/4)*4;const ry=Math.floor(((s*3.1+frame*2.2)%H)/4)*4;if((i+frame)%3===0)px(ctx,rx,ry,2,8,'rgba(0,200,255,0.1)');}
  ctx.strokeStyle='rgba(0,80,120,0.06)';ctx.lineWidth=1;
  const gS=32,off=Math.floor(camera.x*.04/gS)*gS;
  for(let gx=-off%gS;gx<W;gx+=gS){ctx.beginPath();ctx.moveTo(Math.floor(gx),0);ctx.lineTo(Math.floor(gx),H);ctx.stroke();}
  for(let gy=0;gy<H;gy+=gS){ctx.beginPath();ctx.moveTo(0,Math.floor(gy));ctx.lineTo(W,Math.floor(gy));ctx.stroke();}
}

function drawPlatforms(ctx: CanvasRenderingContext2D, level: Level, frame: number) {
  for (const p of level.platforms) {
    const c = p.oneWay ? '#1a0830' : (p.height > 30 ? '#0d0d22' : '#121238');
    px(ctx, p.x, p.y, p.width, p.height, c);
    if (p.oneWay) {
      px(ctx, p.x, p.y, p.width, 2, '#aa44ff');
      for(let x=p.x;x<p.x+p.width;x+=8)if(((x/8+frame/4)|0)%3===0)px(ctx,Math.floor(x/4)*4,p.y,4,2,'#dd88ff');
    } else if (p.height <= 30) {
      px(ctx, p.x, p.y, p.width, 2, '#00eeff');
      for(let x=p.x;x<p.x+p.width;x+=8)px(ctx,Math.floor(x/4)*4+2,p.y,2,2,'#004455');
      px(ctx, p.x, p.y+2, 2, p.height-2, '#009999');
      px(ctx, p.x+p.width-2, p.y+2, 2, p.height-2, '#009999');
    } else {
      px(ctx, p.x, p.y, p.width, 2, '#002233');
    }
  }
}

function drawShards(ctx: CanvasRenderingContext2D, shards: Shard[], frame: number) {
  for (const s of shards) {
    if (s.collected) continue;
    const a = Math.floor(frame / 8) % 2;
    spr(ctx, SHARD_SPR, s.x - 6 + a*2, s.y - 6 + a*2, SHARD_PAL, a === 0 ? 4 : 3);
  }
}

function drawEnemies(ctx: CanvasRenderingContext2D, enemies: Enemy[], frame: number, beat: number) {
  for (const e of enemies) {
    if (!e.alive) continue;
    const flash = e.hitFlash > 0 && e.hitFlash % 2 === 0;
    const v = Math.min(e.variant, 6);

    if (e.type === 'drone') {
      const hover = Math.sin(frame * .07 + e.id * 1.5) > 0 ? 0 : 4;
      const sp = VIRUS_SPR[v][0] ?? VIRUS_SPR[0][0];
      const pal = flash ? HIT_PAL : (VIRUS_PAL[v] ?? VIRUS_PAL[0]);
      // pulse ring
      const ringR = sp[0].length * 2 + 3 + Math.sin(frame * .1 + e.id) * 2;
      ctx.strokeStyle = pal[0];
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(e.x + sp[0].length * 2, e.y + hover + sp.length * 2, ringR, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      spr(ctx, sp, e.x, e.y + hover, pal, 4);
      if (e.attackFrame > 0) {
        ctx.strokeStyle = pal[0];
        ctx.lineWidth = 2;
        ctx.strokeRect(e.x-4, e.y+hover-4, sp[0].length*4+8, sp.length*4+8);
      }

    } else if (e.type === 'blade') {
      const sp = SPIKE_SPR[v][0] ?? SPIKE_SPR[0][0];
      const pal = flash ? HIT_PAL : (VIRUS_PAL[v] ?? VIRUS_PAL[0]);
      if (!e.facingRight) {
        ctx.save();
        ctx.translate(e.x + sp[0].length*4, 0);
        ctx.scale(-1,1);
        spr(ctx, sp, 0, e.y, pal, 4);
        ctx.restore();
      } else {
        spr(ctx, sp, e.x, e.y, pal, 4);
      }
      if (e.lunging) {
        const d = e.facingRight ? 1 : -1;
        for(let t=0;t<3;t++) px(ctx, e.x+d*(14+t*8), e.y+6+t*4, 8, 4, pal[0]);
      }

    } else {
      const bi = Math.max(0, Math.min(e.variant-1, 6));
      const sp = BOSS_SPR[bi];
      const pal = flash ? BOSS_HIT_PAL : (BOSS_PAL[bi] ?? BOSS_PAL[0]);
      const ba = beat % 4 === 0 ? 1 : 0;
      const sc = 5 + ba + (e.enraged && frame%4<2?1:0);
      spr(ctx, sp, e.x-(sc-5)*2, e.y-(sc-5)*2, pal, sc);
      // HP bar
      ctx.strokeStyle = pal[0]; ctx.lineWidth=2;
      ctx.strokeRect(e.x-4, e.y-22, e.width+8, 8);
      const hr = e.hp/e.maxHp;
      px(ctx, e.x-4, e.y-22, (e.width+8)*hr, 8, hr>.5?pal[0]:'#ff0000');
      ctx.font='bold 9px "Share Tech Mono"';
      ctx.fillStyle=pal[0]; ctx.textAlign='center';
      ctx.fillText(BOSS_NAMES[bi]??'BOSS', e.x+e.width/2, e.y-26);
      if(e.enraged && frame%20<10){ctx.fillStyle='#ff0000';ctx.fillText('ENRAIVECIDO!',e.x+e.width/2,e.y-38);}
    }

    if (e.type !== 'boss') {
      const hr = e.hp/e.maxHp;
      px(ctx, e.x, e.y-7, e.width, 4, '#220000');
      px(ctx, e.x, e.y-7, e.width*hr, 4, hr>.5?'#00ff44':'#ff4400');
    }
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, frame: number, flowState: boolean) {
  if (player.invincibilityFrames > 0 && player.dashFrames <= 0 && player.invincibilityFrames % 5 < 2) return;

  const pal = flowState ? P_FLOW : (player.dashFrames > 0 ? P_DASH_PAL : P_PAL);
  const drawY = player.y - 9; // sprite is taller than hitbox; shift up slightly

  // ── DASH TRAIL ─────────────────────────────────────────────────────────
  if (player.dashFrames > 0) {
    const sp = player.facingRight ? P_DASH_R : P_DASH_L;
    // draw trailing ghost copies
    for (let t = 4; t >= 1; t--) {
      const tx = player.x + (player.facingRight ? -t * 9 : t * 9);
      ctx.globalAlpha = 0.08 * (5 - t);
      spr(ctx, sp, tx, drawY, P_DASH_PAL, PS);
      ctx.globalAlpha = 1;
    }
    // energy burst particles
    const burstDir = player.facingRight ? -1 : 1;
    for (let i = 0; i < 5; i++) {
      const bx = player.x + burstDir * (i * 12) + player.width / 2;
      const by = drawY + 18 + (Math.sin(frame * .5 + i) * 8);
      const bs = (5 - i) * 1.5;
      ctx.globalAlpha = 0.6 - i * 0.1;
      px(ctx, bx, by, bs, bs, P_DASH_PAL[4]);
      ctx.globalAlpha = 1;
    }
    // electric lines
    ctx.strokeStyle = '#00ffee';
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const lx1 = player.x + (player.facingRight ? -20-i*8 : player.width+20+i*8);
      const ly1 = drawY + 10 + i * 8;
      const lx2 = lx1 + (player.facingRight ? -12 : 12);
      const ly2 = ly1 + (Math.random() > .5 ? 4 : -4);
      ctx.beginPath(); ctx.moveTo(lx1,ly1); ctx.lineTo(lx2,ly2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    spr(ctx, sp, player.x, drawY, pal, PS);
    return;
  }

  // ── SELECT SPRITE ──────────────────────────────────────────────────────
  let sp: number[][];
  if (player.attackFrame > 0) {
    sp = player.facingRight ? P_KICK_R : P_KICK_L;
  } else if (player.animState === 'jump') {
    sp = P_JUMP;
  } else if (player.animState === 'fall') {
    sp = P_FALL;
  } else if (player.animState === 'run') {
    sp = Math.floor(frame / 7) % 2 === 0 ? P_RUN_A : P_RUN_B;
  } else {
    // idle: subtle breath bob
    sp = P_IDLE;
  }

  // idle breath
  const idleOff = player.animState === 'idle' ? Math.floor(Math.sin(frame * .06) * 1) : 0;

  spr(ctx, sp, player.x, drawY + idleOff, pal, PS);

  // ── ATTACK VISUAL EFFECT ───────────────────────────────────────────────
  if (player.attackFrame > 0) {
    const t  = player.attackFrame / 14;
    const cx = player.x + player.width / 2;
    const cy = drawY + 28;
    const onBeat = player.onBeatMultiplier === 2;
    const baseColor  = onBeat ? '#ffff00' : '#00ccff';
    const glowColor  = onBeat ? 'rgba(255,255,0,0.15)' : 'rgba(0,200,255,0.12)';
    const sparkColor = onBeat ? '#ffaa00' : '#00ffee';

    // sweep arc
    ctx.save();
    ctx.globalAlpha = t * 0.85;
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 3;
    const arcDir = player.facingRight ? 1 : -1;
    const startA = player.facingRight ? -Math.PI * .1 : -Math.PI * .9;
    const endA   = player.facingRight ?  Math.PI * .5 : Math.PI * .1;
    for (let r = 28; r <= 52; r += 8) {
      ctx.globalAlpha = t * 0.6 * (1 - (r - 28) / 40);
      ctx.strokeStyle = r === 28 ? baseColor : glowColor.replace('0.12', String(0.05));
      ctx.lineWidth = r === 28 ? 3 : 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startA, endA);
      ctx.stroke();
    }
    // impact sparks
    ctx.globalAlpha = t;
    for (let i = 0; i < 6; i++) {
      const angle = startA + (endA - startA) * (i / 5);
      const sx = cx + Math.cos(angle) * 50 * arcDir;
      const sy = cy + Math.sin(angle) * 50;
      const sparkLen = 8 * t;
      ctx.strokeStyle = sparkColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(angle)*sparkLen*arcDir, sy + Math.sin(angle)*sparkLen);
      ctx.stroke();
    }
    // center flash on-beat
    if (onBeat && t > .7) {
      ctx.globalAlpha = (t - .7) / .3 * .9;
      ctx.fillStyle = '#ffff88';
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ── FLOW GLOW ─────────────────────────────────────────────────────────
  if (flowState) {
    const g = Math.sin(frame * .15) * 2;
    ctx.strokeStyle = 'rgba(255,200,0,0.45)';
    ctx.lineWidth = 2 + g;
    ctx.strokeRect(player.x - 2, drawY - 2, player.width + 4, 42 + 4);
  }
}
