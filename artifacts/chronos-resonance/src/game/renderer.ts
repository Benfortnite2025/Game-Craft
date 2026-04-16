
import { Player } from './player';
import { Enemy } from './enemies';
import { Level, Shard } from './level';
import { getHighScore } from './save';

export interface Camera {
  x: number;
  y: number;
}

export function updateCamera(camera: Camera, player: Player, canvasW: number, canvasH: number, levelW: number) {
  const targetX = player.x + player.width / 2 - canvasW / 2;
  camera.x += (targetX - camera.x) * 0.1;
  camera.y = 0;
  camera.x = Math.max(0, Math.min(camera.x, levelW - canvasW));
}

function fillPixelRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}

function pixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left') {
  ctx.imageSmoothingEnabled = false;
  ctx.font = `bold ${size}px "Share Tech Mono", monospace`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, Math.floor(x), Math.floor(y));
}

function drawPixelSprite(ctx: CanvasRenderingContext2D, sprite: number[][], x: number, y: number, colors: string[], scale = 3) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const c = sprite[row][col];
      if (c === 0) continue;
      ctx.fillStyle = colors[c - 1];
      ctx.fillRect(Math.floor(x + col * scale), Math.floor(y + row * scale), scale, scale);
    }
  }
}

const PS = 3;

const PLAYER_IDLE = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [4,4,4,4,4,4,4],
  [4,5,5,5,5,5,4],
  [0,4,4,4,4,4,0],
  [0,1,0,0,1,0,0],
  [0,1,0,0,1,0,0],
  [1,1,0,0,1,1,0],
];
const PLAYER_RUN_A = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [4,4,4,4,4,4,4],
  [4,5,5,5,5,5,4],
  [0,4,4,4,4,4,0],
  [0,0,1,0,1,0,0],
  [0,1,0,0,0,1,0],
  [1,0,0,0,0,1,1],
];
const PLAYER_RUN_B = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [4,4,4,4,4,4,4],
  [4,5,5,5,5,5,4],
  [0,4,4,4,4,4,0],
  [0,1,0,0,0,1,0],
  [0,0,1,0,1,0,0],
  [0,0,1,1,0,0,1],
];
const PLAYER_JUMP = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [4,4,4,4,4,4,4],
  [4,5,5,5,5,5,4],
  [0,4,4,4,4,4,0],
  [1,0,0,4,0,0,1],
  [1,1,0,0,0,1,1],
  [0,0,0,0,0,0,0],
];
const PLAYER_FALL = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [4,4,4,4,4,4,4],
  [4,5,5,5,5,5,4],
  [0,4,4,4,4,4,0],
  [0,0,1,4,1,0,0],
  [0,1,0,0,0,1,0],
  [1,0,0,0,0,0,1],
];
const PLAYER_KICK_R = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [4,4,4,4,4,4,0],
  [4,5,5,5,5,0,0],
  [0,4,4,4,0,0,0],
  [0,1,0,0,0,0,0],
  [0,0,0,0,1,1,1],
  [0,0,0,0,0,0,1],
];
const PLAYER_KICK_L = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,3,3,3,3,3,1],
  [1,2,2,2,2,2,1],
  [0,1,1,1,1,1,0],
  [0,4,4,4,4,4,4],
  [0,0,5,5,5,5,4],
  [0,0,0,4,4,4,0],
  [0,0,0,0,0,1,0],
  [1,1,1,0,0,0,0],
  [1,0,0,0,0,0,0],
];
const PLAYER_DASH_R = [
  [0,0,1,1,1,1,0],
  [0,1,2,2,2,2,1],
  [0,1,3,3,3,3,1],
  [0,1,2,2,2,2,1],
  [0,0,1,1,1,1,0],
  [0,4,4,4,4,4,4],
  [0,4,5,5,5,5,4],
  [0,0,4,4,4,4,4],
  [0,0,1,0,0,1,0],
  [0,1,0,0,0,0,1],
  [1,0,0,0,0,0,0],
];
const PLAYER_DASH_L = [
  [0,1,1,1,1,0,0],
  [1,2,2,2,2,1,0],
  [1,3,3,3,3,1,0],
  [1,2,2,2,2,1,0],
  [0,1,1,1,1,0,0],
  [4,4,4,4,4,4,0],
  [4,5,5,5,5,4,0],
  [4,4,4,4,4,0,0],
  [0,1,0,0,1,0,0],
  [1,0,0,0,0,1,0],
  [0,0,0,0,0,0,1],
];

const PLAYER_COLORS = ['#00ccff', '#005580', '#ffee00', '#1a3a8a', '#00ffff'];
const PLAYER_FLOW_COLORS = ['#ffcc00', '#aa6600', '#ffffff', '#ff6600', '#ffff88'];
const PLAYER_DASH_COLORS = ['#88eeff', '#003344', '#ffff44', '#0022aa', '#00ddff'];

const SHARD_SPRITE = [[0,1,0],[1,2,1],[0,1,0]];
const SHARD_COLORS = ['#00ffff', '#ffffff'];

const VIRUS_SPRITES: number[][][] = [
  [[0,1,1,1,0],[1,2,3,2,1],[1,3,2,3,1],[1,2,3,2,1],[0,1,1,1,0]],
  [[0,0,1,0,0],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[0,0,1,0,0],[0,0,1,0,0]],
  [[1,1,0,1,1],[1,2,1,2,1],[0,2,3,2,0],[1,2,1,2,1],[1,1,0,1,1]],
  [[0,1,1,1,0],[1,2,1,2,1],[1,1,3,1,1],[1,2,1,2,1],[0,1,1,1,0]],
  [[0,0,1,0,0],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[0,0,1,0,0]],
  [[1,0,1,0,1],[0,2,1,2,0],[1,1,3,1,1],[0,2,1,2,0],[1,0,1,0,1]],
  [[1,1,1,1,1],[1,2,3,2,1],[1,3,2,3,1],[1,2,3,2,1],[1,1,1,1,1]],
];
const VIRUS_COLORS: string[][] = [
  ['#ff00aa', '#880044', '#ffaadd'],
  ['#00ff88', '#006633', '#aaffcc'],
  ['#ff8800', '#884400', '#ffcc88'],
  ['#8800ff', '#440088', '#cc88ff'],
  ['#00ccff', '#005566', '#88eeff'],
  ['#ff4444', '#880000', '#ff9999'],
  ['#ffff00', '#888800', '#ffffaa'],
];
const VIRUS_HIT_COLORS = ['#ffffff', '#888888', '#ffffff'];

const SPIKE_VIRUS_SPRITES: number[][][] = [
  [[0,0,1,0,0],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[0,0,1,0,0],[0,1,0,1,0]],
  [[0,1,0,1,0],[1,2,1,2,1],[1,1,3,1,1],[1,2,1,2,1],[0,1,0,1,0],[0,0,1,0,0]],
  [[0,1,1,1,0],[1,2,2,2,1],[1,2,3,2,1],[1,2,2,2,1],[0,1,1,1,0],[1,0,0,0,1]],
  [[1,0,1,0,1],[0,1,2,1,0],[1,2,3,2,1],[0,1,2,1,0],[1,0,1,0,1],[0,0,0,0,0]],
  [[0,0,1,0,0],[1,1,2,1,1],[1,2,3,2,1],[1,1,2,1,1],[0,0,1,0,0],[0,1,0,1,0]],
  [[0,1,1,1,0],[1,1,2,1,1],[1,2,3,2,1],[1,1,2,1,1],[0,1,1,1,0],[0,0,1,0,0]],
  [[1,1,1,1,1],[1,2,2,2,1],[1,2,3,2,1],[1,2,2,2,1],[1,1,1,1,1],[0,1,1,1,0]],
];
const SPIKE_HIT_COLORS = ['#ffffff', '#aaaaaa', '#ffffff'];

const BOSS_SPRITES: number[][][] = [
  [
    [0,1,1,1,1,1,0],[1,2,3,3,3,2,1],[1,3,2,3,2,3,1],[1,2,3,2,3,2,1],
    [1,3,2,3,2,3,1],[1,2,3,3,3,2,1],[0,1,2,2,2,1,0],[0,1,1,1,1,1,0],[0,1,0,0,0,1,0],
  ],
  [
    [0,0,1,1,1,0,0],[0,1,2,2,2,1,0],[1,2,3,3,3,2,1],[1,2,3,2,3,2,1],
    [1,2,3,3,3,2,1],[0,1,2,2,2,1,0],[0,0,1,2,1,0,0],[0,0,1,0,1,0,0],[0,0,1,0,1,0,0],
  ],
  [
    [1,0,1,1,1,0,1],[0,1,2,2,2,1,0],[1,2,3,3,3,2,1],[0,2,3,2,3,2,0],
    [1,2,3,3,3,2,1],[0,1,2,2,2,1,0],[1,0,1,1,1,0,1],[0,0,1,0,1,0,0],[0,0,1,0,1,0,0],
  ],
  [
    [0,1,1,1,1,1,0],[1,1,2,2,2,1,1],[1,2,3,3,3,2,1],[1,2,3,2,3,2,1],
    [1,2,3,3,3,2,1],[1,1,2,2,2,1,1],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0],[0,0,1,0,1,0,0],
  ],
  [
    [0,0,1,1,1,0,0],[1,1,2,2,2,1,1],[1,2,3,3,3,2,1],[1,2,3,2,3,2,1],
    [1,2,3,3,3,2,1],[1,1,2,2,2,1,1],[0,1,1,1,1,1,0],[0,0,1,0,1,0,0],[0,0,1,0,1,0,0],
  ],
  [
    [0,1,0,1,0,1,0],[1,2,1,2,1,2,1],[0,2,3,3,3,2,0],[1,2,3,2,3,2,1],
    [0,2,3,3,3,2,0],[1,2,1,2,1,2,1],[0,1,0,1,0,1,0],[0,0,0,1,0,0,0],[0,0,0,1,0,0,0],
  ],
  [
    [1,1,1,1,1,1,1],[1,2,3,3,3,2,1],[1,3,2,3,2,3,1],[1,3,3,2,3,3,1],
    [1,3,2,3,2,3,1],[1,2,3,3,3,2,1],[1,1,1,1,1,1,1],[0,0,1,1,1,0,0],[0,0,1,0,1,0,0],
  ],
];
const BOSS_COLORS_LIST: string[][] = [
  ['#ff6600','#882200','#ffff00'],
  ['#00ff88','#006633','#ffffff'],
  ['#ff8800','#884400','#ff2200'],
  ['#8800ff','#440088','#ffffff'],
  ['#00ccff','#004466','#ff00aa'],
  ['#ff0044','#880022','#ffaa00'],
  ['#ffffff','#666688','#ffff00'],
];
const BOSS_HIT_COLORS = ['#ffffff','#aaaaaa','#ffffff'];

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

  fillPixelRect(ctx, 0, 0, W, H, level.bgColor ?? '#0a0a1a');
  renderBackground(ctx, W, H, camera, frame, level);

  ctx.save();
  ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));
  ctx.imageSmoothingEnabled = false;

  renderPlatforms(ctx, level, frame);
  renderShards(ctx, shards, frame);
  renderEnemies(ctx, enemies, frame, beat);
  renderPlayer(ctx, player, frame, flowState);

  ctx.restore();
}

function renderBackground(ctx: CanvasRenderingContext2D, W: number, H: number, camera: Camera, frame: number, level: Level) {
  const parallax = Math.floor(camera.x * 0.18);

  const buildingDefs = [
    { w: 44, h: 130 }, { w: 30, h: 90 }, { w: 60, h: 170 }, { w: 26, h: 70 },
    { w: 50, h: 190 }, { w: 34, h: 110 }, { w: 64, h: 210 }, { w: 38, h: 95 },
    { w: 48, h: 150 }, { w: 56, h: 180 }, { w: 30, h: 80 }, { w: 68, h: 200 },
    { w: 42, h: 120 }, { w: 38, h: 140 }, { w: 52, h: 165 },
  ];
  const platColor = level.platColor ?? '#0f0f28';

  let bx = 0;
  for (let i = 0; i < buildingDefs.length; i++) {
    const b = buildingDefs[i];
    const x = ((bx - parallax) % (W + 200) + W + 200) % (W + 200) - 60;
    const by = H - b.h;
    fillPixelRect(ctx, Math.floor(x / 4) * 4, Math.floor(by / 4) * 4, Math.ceil(b.w / 4) * 4, Math.ceil(b.h / 4) * 4, platColor);
    for (let wy = by + 10; wy < by + b.h - 10; wy += 18) {
      for (let wx = x + 5; wx < x + b.w - 5; wx += 14) {
        const lit = Math.floor(Math.sin(wx * 0.5 + wy * 1.2 + frame * 0.007) * 1.5) > 0;
        if (lit) fillPixelRect(ctx, Math.floor(wx / 4) * 4, Math.floor(wy / 4) * 4, 4, 8, 'rgba(255,210,80,0.3)');
      }
    }
    fillPixelRect(ctx, Math.floor(x / 4) * 4, Math.floor(by / 4) * 4, Math.ceil(b.w / 4) * 4, 2, '#1a1a4a');
    bx += b.w + 6;
    if (bx > W + 500) break;
  }

  for (let i = 0; i < 36; i++) {
    const seed = i * 97.3;
    const rx = Math.floor(((seed * 1.9 + frame * 1.1) % (W + 20)) / 4) * 4;
    const ry = Math.floor(((seed * 3.1 + frame * 2.2) % H) / 4) * 4;
    if ((i + frame) % 3 === 0) fillPixelRect(ctx, rx, ry, 2, 8, 'rgba(0,200,255,0.1)');
  }

  ctx.strokeStyle = 'rgba(0,80,120,0.06)';
  ctx.lineWidth = 1;
  const gSize = 32;
  const offX = Math.floor(camera.x * 0.04 / gSize) * gSize;
  for (let gx = -offX % gSize; gx < W; gx += gSize) {
    ctx.beginPath(); ctx.moveTo(Math.floor(gx), 0); ctx.lineTo(Math.floor(gx), H); ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += gSize) {
    ctx.beginPath(); ctx.moveTo(0, Math.floor(gy)); ctx.lineTo(W, Math.floor(gy)); ctx.stroke();
  }
}

function renderPlatforms(ctx: CanvasRenderingContext2D, level: Level, frame: number) {
  for (const plat of level.platforms) {
    const color = plat.oneWay ? '#1a0830' : (plat.height > 30 ? '#0d0d22' : '#121238');
    fillPixelRect(ctx, plat.x, plat.y, plat.width, plat.height, color);

    if (plat.oneWay) {
      fillPixelRect(ctx, plat.x, plat.y, plat.width, 2, '#aa44ff');
      for (let px = plat.x; px < plat.x + plat.width; px += 8) {
        const lit = ((px / 8 + frame / 4) | 0) % 3 === 0;
        if (lit) fillPixelRect(ctx, Math.floor(px / 4) * 4, plat.y, 4, 2, '#dd88ff');
      }
    } else if (plat.height <= 30) {
      fillPixelRect(ctx, plat.x, plat.y, plat.width, 2, '#00eeff');
      for (let px = plat.x; px < plat.x + plat.width; px += 8) {
        fillPixelRect(ctx, Math.floor(px / 4) * 4 + 2, plat.y, 2, 2, '#004455');
      }
      fillPixelRect(ctx, plat.x, plat.y + 2, 2, plat.height - 2, '#009999');
      fillPixelRect(ctx, plat.x + plat.width - 2, plat.y + 2, 2, plat.height - 2, '#009999');
    } else {
      fillPixelRect(ctx, plat.x, plat.y, plat.width, 2, '#002233');
    }
  }
}

function renderShards(ctx: CanvasRenderingContext2D, shards: Shard[], frame: number) {
  for (const shard of shards) {
    if (shard.collected) continue;
    const anim = Math.floor(frame / 8) % 2;
    const scale = anim === 0 ? 4 : 3;
    const ox = anim === 0 ? 0 : 2;
    const oy = anim === 0 ? 0 : 2;
    drawPixelSprite(ctx, SHARD_SPRITE, shard.x - 6 + ox, shard.y - 6 + oy, SHARD_COLORS, scale);
  }
}

function renderEnemies(ctx: CanvasRenderingContext2D, enemies: Enemy[], frame: number, beat: number) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    const flash = enemy.hitFlash > 0 && enemy.hitFlash % 2 === 0;
    const variant = Math.min(enemy.variant, 6);

    if (enemy.type === 'drone') {
      const hover = Math.sin(frame * 0.07 + enemy.id * 1.5) > 0 ? 0 : 4;
      const sprite = VIRUS_SPRITES[variant] ?? VIRUS_SPRITES[0];
      const colors = flash ? VIRUS_HIT_COLORS : (VIRUS_COLORS[variant] ?? VIRUS_COLORS[0]);
      drawPixelSprite(ctx, sprite, enemy.x, enemy.y + hover, colors, 4);

      if (enemy.attackFrame > 0) {
        ctx.strokeStyle = VIRUS_COLORS[variant]?.[0] ?? '#ff00aa';
        ctx.lineWidth = 2;
        ctx.strokeRect(enemy.x - 4, enemy.y + hover - 4, sprite[0].length * 4 + 8, sprite.length * 4 + 8);
      }

    } else if (enemy.type === 'blade') {
      const sprite = SPIKE_VIRUS_SPRITES[variant] ?? SPIKE_VIRUS_SPRITES[0];
      const colors = flash ? SPIKE_HIT_COLORS : (VIRUS_COLORS[variant] ?? VIRUS_COLORS[0]);
      const flipX = !enemy.facingRight;
      if (flipX) {
        ctx.save();
        ctx.translate(enemy.x + sprite[0].length * 4, 0);
        ctx.scale(-1, 1);
        drawPixelSprite(ctx, sprite, 0, enemy.y, colors, 4);
        ctx.restore();
      } else {
        drawPixelSprite(ctx, sprite, enemy.x, enemy.y, colors, 4);
      }
      if (enemy.lunging) {
        const lDir = enemy.facingRight ? 1 : -1;
        for (let t = 0; t < 3; t++) {
          fillPixelRect(ctx, enemy.x + lDir * (12 + t * 8), enemy.y + 6 + t * 4, 8, 4, VIRUS_COLORS[variant]?.[0] ?? '#00ff88');
        }
      }

    } else {
      const bIdx = Math.max(0, Math.min(enemy.variant - 1, 6));
      const bSprite = BOSS_SPRITES[bIdx] ?? BOSS_SPRITES[0];
      const bColors = flash ? BOSS_HIT_COLORS : (BOSS_COLORS_LIST[bIdx] ?? BOSS_COLORS_LIST[0]);
      const beatAnim = beat % 4 === 0 ? 4 : 0;
      const enrageFlicker = enemy.enraged && frame % 4 < 2;
      const scale = 5 + (beatAnim > 0 ? 1 : 0) + (enrageFlicker ? 1 : 0);
      drawPixelSprite(ctx, bSprite, enemy.x - (scale - 5) * 2, enemy.y - (scale - 5) * 2, bColors, scale);

      ctx.strokeStyle = bColors[0];
      ctx.lineWidth = 2;
      ctx.strokeRect(enemy.x - 4, enemy.y - 22, enemy.width + 8, 8);
      const hpRatio = enemy.hp / enemy.maxHp;
      fillPixelRect(ctx, enemy.x - 4, enemy.y - 22, (enemy.width + 8) * hpRatio, 8, hpRatio > 0.5 ? bColors[0] : '#ff0000');

      ctx.font = 'bold 9px "Share Tech Mono"';
      ctx.fillStyle = bColors[0];
      ctx.textAlign = 'center';
      const bossNames = ['COMANDANTE','ACELERADOR','SALTADOR','COLOSSO','FANTASMA','BESERK','CHRONOS'];
      ctx.fillText(bossNames[bIdx] ?? 'BOSS', enemy.x + enemy.width / 2, enemy.y - 26);

      if (enemy.enraged) {
        ctx.font = 'bold 8px "Share Tech Mono"';
        ctx.fillStyle = '#ff0000';
        if (frame % 20 < 10) ctx.fillText('ENRAIVECIDO!', enemy.x + enemy.width / 2, enemy.y - 36);
      }
    }

    if (enemy.type !== 'boss') {
      const hpRatio = enemy.hp / enemy.maxHp;
      fillPixelRect(ctx, enemy.x, enemy.y - 7, enemy.width, 4, '#220000');
      fillPixelRect(ctx, enemy.x, enemy.y - 7, enemy.width * hpRatio, 4, hpRatio > 0.5 ? '#00ff44' : '#ff4400');
    }
  }
}

function renderPlayer(ctx: CanvasRenderingContext2D, player: Player, frame: number, flowState: boolean) {
  if (player.invincibilityFrames > 0 && player.dashFrames <= 0 && player.invincibilityFrames % 5 < 2) return;

  const colors = flowState ? PLAYER_FLOW_COLORS : (player.dashFrames > 0 ? PLAYER_DASH_COLORS : PLAYER_COLORS);

  let sprite: number[][];
  if (player.attackFrame > 0) {
    sprite = player.facingRight ? PLAYER_KICK_R : PLAYER_KICK_L;
  } else if (player.dashFrames > 0) {
    sprite = player.facingRight ? PLAYER_DASH_R : PLAYER_DASH_L;
    for (let t = 1; t <= 3; t++) {
      const trailX = player.x + (player.facingRight ? -t * 6 : t * 6);
      ctx.globalAlpha = 0.15 * (4 - t) / 4;
      drawPixelSprite(ctx, sprite, trailX, player.y, colors, PS);
      ctx.globalAlpha = 1;
    }
  } else if (player.animState === 'jump') {
    sprite = PLAYER_JUMP;
  } else if (player.animState === 'fall') {
    sprite = PLAYER_FALL;
  } else if (player.animState === 'run') {
    sprite = Math.floor(frame / 6) % 2 === 0 ? PLAYER_RUN_A : PLAYER_RUN_B;
  } else {
    const idleBob = Math.floor(frame / 30) % 2;
    sprite = PLAYER_IDLE;
    if (idleBob === 1) {
      drawPixelSprite(ctx, sprite, player.x, player.y + 1, colors, PS);
      goto_attack_anim();
      return;
    }
  }

  function goto_attack_anim() {}

  drawPixelSprite(ctx, sprite, player.x, player.y, colors, PS);

  if (player.attackFrame > 0) {
    const reach = 44;
    const sx = player.x - reach + (player.facingRight ? 0 : 0);
    const sw = player.width + reach * 2;
    const a = player.attackFrame / 14;
    const kickColor = player.onBeatMultiplier === 2 ? '#ffff00' : '#00ffff';
    ctx.globalAlpha = a * 0.7;
    fillPixelRect(ctx, sx, player.y + 14, sw, 3, kickColor);
    fillPixelRect(ctx, sx, player.y + 20, sw, 3, kickColor);
    ctx.globalAlpha = 1;
  }

  if (flowState) {
    const glow = Math.sin(frame * 0.15) * 2;
    ctx.strokeStyle = 'rgba(255,200,0,0.4)';
    ctx.lineWidth = 2 + glow;
    ctx.strokeRect(player.x - 2, player.y - 2, player.width + 4, player.height + 4);
  }
}

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  player: Player,
  beat: number,
  beatPulse: number,
  frame: number,
  isOnBeat: boolean,
  perfectHits: number,
  diffMult: number,
  currentLevel: number
) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 8, 8, 200, 68, 'rgba(0,0,20,0.85)');
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 200, 68);

  pixelText(ctx, 'VIDA', 14, 28, 11, '#00aaaa');
  const heartSize = 18;
  const heartGap = 5;
  for (let i = 0; i < player.maxHp; i++) {
    const hx = 52 + i * (heartSize + heartGap);
    const hy = 13;
    const blink = player.invincibilityFrames > 0 && player.dashFrames <= 0 && frame % 6 < 3;
    if (i < player.hp && !blink) {
      fillPixelRect(ctx, hx + 4, hy, heartSize - 8, 4, '#ff2244');
      fillPixelRect(ctx, hx, hy + 4, heartSize, heartSize - 8, '#ff2244');
      fillPixelRect(ctx, hx + 4, hy + heartSize - 4, heartSize - 8, 4, '#ff2244');
      fillPixelRect(ctx, hx + 2, hy + 2, 4, 4, '#ff6688');
    } else {
      fillPixelRect(ctx, hx + 4, hy, heartSize - 8, 4, '#330011');
      fillPixelRect(ctx, hx, hy + 4, heartSize, heartSize - 8, '#330011');
      fillPixelRect(ctx, hx + 4, hy + heartSize - 4, heartSize - 8, 4, '#330011');
    }
  }

  pixelText(ctx, 'RES', 14, 56, 11, '#00aaaa');
  fillPixelRect(ctx, 44, 44, 156, 8, '#001133');
  const resRatio = player.resonanceMeter / 100;
  fillPixelRect(ctx, 44, 44, 156 * resRatio, 8, player.flowState ? '#ffff00' : '#00ccff');
  ctx.strokeStyle = '#002244';
  ctx.lineWidth = 1;
  ctx.strokeRect(44, 44, 156, 8);

  pixelText(ctx, 'E=DASH', 14, 70, 9, '#336644');

  const dashRatio = player.dashCooldown > 0 ? 1 - player.dashCooldown / 40 : 1;
  fillPixelRect(ctx, 56, 62, 80 * dashRatio, 6, dashRatio >= 1 ? '#00ff88' : '#aa4400');
  ctx.strokeStyle = '#002211';
  ctx.lineWidth = 1;
  ctx.strokeRect(56, 62, 80, 6);

  fillPixelRect(ctx, W - 200, 8, 192, 68, 'rgba(0,0,20,0.85)');
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 2;
  ctx.strokeRect(W - 200, 8, 192, 68);
  pixelText(ctx, `FASE ${currentLevel}/7`, W - 104, 26, 12, '#ff88ff', 'center');
  pixelText(ctx, String(player.score).padStart(8, '0'), W - 104, 44, 15, '#00ccff', 'center');
  pixelText(ctx, `REC:${String(getHighScore()).padStart(6, '0')}`, W - 104, 60, 10, '#446666', 'center');
  pixelText(ctx, `HITS:${perfectHits}`, W - 104, 72, 9, '#335544', 'center');

  const bcx = W / 2;
  const bcy = 38;
  const br = 22 + beatPulse * 5;

  fillPixelRect(ctx, bcx - br - 6, bcy - br - 6, (br + 6) * 2, (br + 6) * 2, 'rgba(0,0,20,0.8)');
  ctx.strokeStyle = '#001122';
  ctx.lineWidth = 2;
  ctx.strokeRect(bcx - br - 6, bcy - br - 6, (br + 6) * 2, (br + 6) * 2);

  ctx.strokeStyle = isOnBeat ? '#ffff00' : '#00ccff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bcx, bcy, br, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * beatPulse);
  ctx.stroke();

  const dotSize = isOnBeat ? 8 : 4;
  fillPixelRect(ctx, bcx - dotSize / 2, bcy - dotSize / 2, dotSize, dotSize, isOnBeat ? '#ffff00' : '#00ccff');
  pixelText(ctx, 'RITMO', bcx, bcy + br + 16, 9, '#335566', 'center');

  if (player.flowState) {
    const flowBlink = Math.floor(frame / 8) % 2 === 0;
    if (flowBlink) {
      fillPixelRect(ctx, W / 2 - 90, H - 38, 180, 22, '#221100');
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 90, H - 38, 180, 22);
      pixelText(ctx, 'MODO FLOW!', W / 2, H - 22, 13, '#ffff00', 'center');
    }
  }

  if (isOnBeat) {
    fillPixelRect(ctx, W / 2 - 72, H - 66, 144, 22, '#222200');
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 72, H - 66, 144, 22);
    pixelText(ctx, 'NO RITMO!', W / 2, H - 50, 14, '#ffff00', 'center');
  }
}

export function renderPauseScreen(ctx: CanvasRenderingContext2D) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;

  ctx.globalAlpha = 0.6;
  fillPixelRect(ctx, 0, 0, W, H, '#000020');
  ctx.globalAlpha = 1;

  fillPixelRect(ctx, W / 2 - 200, H / 2 - 80, 400, 160, 'rgba(0,5,30,0.95)');
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 3;
  ctx.strokeRect(W / 2 - 200, H / 2 - 80, 400, 160);

  pixelText(ctx, 'PAUSADO', W / 2, H / 2 - 40, 36, '#00ccff', 'center');
  pixelText(ctx, 'ESC = CONTINUAR', W / 2, H / 2 + 10, 16, '#aaddff', 'center');
  pixelText(ctx, 'R = RECOMECAR DO INICIO', W / 2, H / 2 + 36, 13, '#557788', 'center');
  pixelText(ctx, 'M = MENU PRINCIPAL', W / 2, H / 2 + 58, 13, '#557788', 'center');
}

export function renderLevelComplete(ctx: CanvasRenderingContext2D, level: number, score: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;

  ctx.globalAlpha = 0.8;
  fillPixelRect(ctx, 0, 0, W, H, '#000020');
  ctx.globalAlpha = 1;

  fillPixelRect(ctx, W / 2 - 260, H * 0.3, 520, 4, '#00ffcc');
  fillPixelRect(ctx, W / 2 - 260, H * 0.3 + 68, 520, 4, '#00ffcc');
  pixelText(ctx, `FASE ${level} COMPLETA!`, W / 2, H * 0.3 + 54, 40, '#00ffcc', 'center');
  pixelText(ctx, `SCORE: ${score}`, W / 2, H * 0.53, 22, '#aaaaaa', 'center');

  const blinkOn = Math.floor(frame / 15) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 150, H * 0.65 - 2, 300, 30, '#001122');
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 150, H * 0.65 - 2, 300, 30);
    pixelText(ctx, `CARREGANDO FASE ${level + 1}...`, W / 2, H * 0.65 + 20, 14, '#00ffcc', 'center');
  }

  for (let i = 0; i < 18; i++) {
    const seed = i * 43.7;
    const px = Math.floor(((seed * 2.3 + frame * 3) % W) / 4) * 4;
    const py = Math.floor(((seed * 4.1 + frame * 1.5) % H) / 4) * 4;
    fillPixelRect(ctx, px, py, 4, 4, 'rgba(0,255,200,0.25)');
  }
}

export function renderMenu(ctx: CanvasRenderingContext2D, frame: number, beat: number, beatPulse: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 0, 0, W, H, '#040410');

  const buildingDefs = [
    { x: 0, w: 80, h: 220 }, { x: 100, w: 60, h: 160 }, { x: 180, w: 96, h: 280 },
    { x: 300, w: 52, h: 130 }, { x: 380, w: 88, h: 320 }, { x: 500, w: 64, h: 200 },
    { x: 600, w: 96, h: 260 }, { x: 730, w: 56, h: 170 }, { x: 820, w: 100, h: 300 },
    { x: 960, w: 68, h: 190 }, { x: 1060, w: 88, h: 270 }, { x: 1200, w: 80, h: 230 },
  ];
  for (const b of buildingDefs) {
    fillPixelRect(ctx, Math.floor(b.x / 4) * 4, H - b.h, Math.ceil(b.w / 4) * 4, b.h, '#0b0b20');
    fillPixelRect(ctx, Math.floor(b.x / 4) * 4, H - b.h, Math.ceil(b.w / 4) * 4, 2, '#181848');
    for (let wy = H - b.h + 16; wy < H - 16; wy += 20) {
      for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 16) {
        const lit = Math.floor(Math.sin(wx * 0.5 + wy + frame * 0.007) * 2) > 0;
        if (lit) fillPixelRect(ctx, Math.floor(wx / 4) * 4, Math.floor(wy / 4) * 4, 8, 12, 'rgba(255,200,80,0.28)');
      }
    }
  }

  for (let i = 0; i < 50; i++) {
    const seed = i * 113.7;
    const rx = Math.floor(((seed * 1.7 + frame * 1.6) % W) / 4) * 4;
    const ry = Math.floor(((seed * 2.3 + frame * 2.6) % H) / 4) * 4;
    if ((i + Math.floor(frame / 3)) % 2 === 0) fillPixelRect(ctx, rx, ry, 2, 10, 'rgba(0,200,255,0.12)');
  }

  const titleY = H * 0.3;
  const beatScale = 1 + beatPulse * 0.025;
  ctx.save();
  ctx.translate(W / 2, titleY);
  ctx.scale(beatScale, beatScale);
  fillPixelRect(ctx, -210, -54, 420, 6, '#00ccff');
  fillPixelRect(ctx, -210, 110, 420, 6, '#00ccff');
  pixelText(ctx, 'CHRONOS', 2, 2, 58, '#005566', 'center');
  pixelText(ctx, 'RESONANCE', 2, 70, 58, '#005566', 'center');
  pixelText(ctx, 'CHRONOS', 0, 0, 58, '#00ccff', 'center');
  pixelText(ctx, 'RESONANCE', 0, 68, 58, '#00ccff', 'center');
  ctx.restore();

  const hs = getHighScore();
  if (hs > 0) pixelText(ctx, `RECORDE: ${hs}`, W / 2, H * 0.6, 14, '#446655', 'center');

  const blinkOn = Math.floor(frame / 18) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 130, H * 0.66 - 2, 260, 28, '#001122');
    ctx.strokeStyle = '#00ccff';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 130, H * 0.66 - 2, 260, 28);
    pixelText(ctx, 'PRESSIONE ENTER', W / 2, H * 0.66 + 18, 16, '#00ccff', 'center');
  }

  pixelText(ctx, 'W/A/S/D = MOVER    E = DASH    F = CHUTE', W / 2, H * 0.78, 12, '#335566', 'center');
  pixelText(ctx, 'ESC = PAUSAR    CHUTE NO RITMO = BONUS', W / 2, H * 0.83, 11, '#224433', 'center');

  const br = 10 + beatPulse * 6;
  ctx.strokeStyle = '#00ccff';
  ctx.lineWidth = 2;
  ctx.strokeRect(W / 2 - br, H * 0.9 - br, br * 2, br * 2);
  fillPixelRect(ctx, W / 2 - 4, H * 0.9 - 4, 8, 8, '#00ccff');
}

export function renderGameOver(ctx: CanvasRenderingContext2D, score: number, frame: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 0, 0, W, H, 'rgba(5,0,15,0.97)');

  for (let i = 0; i < 20; i++) {
    const seed = i * 73.1;
    const rx = Math.floor(((seed * 1.9 + frame * 1.8) % W) / 4) * 4;
    const ry = Math.floor(((seed * 2.7 + frame * 2.3) % H) / 4) * 4;
    if ((i + Math.floor(frame / 4)) % 2 === 0) fillPixelRect(ctx, rx, ry, 2, 10, 'rgba(255,0,60,0.12)');
  }

  const shake = frame < 30 ? Math.floor(Math.random() * 8 - 4) : 0;

  fillPixelRect(ctx, W / 2 - 240 + shake, H * 0.28, 480, 4, '#ff0050');
  fillPixelRect(ctx, W / 2 - 240 + shake, H * 0.28 + 72, 480, 4, '#ff0050');
  pixelText(ctx, 'DERROTA!', W / 2 + shake + 2, H * 0.28 + 60, 52, '#880022', 'center');
  pixelText(ctx, 'DERROTA!', W / 2 + shake, H * 0.28 + 58, 52, '#ff0050', 'center');

  pixelText(ctx, `SCORE: ${score}`, W / 2, H * 0.52, 22, '#888888', 'center');
  pixelText(ctx, `RECORDE: ${getHighScore()}`, W / 2, H * 0.6, 16, '#446644', 'center');

  const blinkOn = Math.floor(frame / 16) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 180, H * 0.7 - 2, 360, 32, '#110000');
    ctx.strokeStyle = '#ff0050';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 180, H * 0.7 - 2, 360, 32);
    pixelText(ctx, 'ENTER / CLICK = RECOMECAR', W / 2, H * 0.7 + 20, 15, '#ff0050', 'center');
  }

  fillPixelRect(ctx, W / 2 - 100, H * 0.82 - 2, 200, 26, '#0a0010');
  ctx.strokeStyle = '#553355';
  ctx.lineWidth = 1;
  ctx.strokeRect(W / 2 - 100, H * 0.82 - 2, 200, 26);
  pixelText(ctx, '3 CORACOES = 3 CHANCES', W / 2, H * 0.82 + 16, 10, '#553344', 'center');
}

export function renderVictory(ctx: CanvasRenderingContext2D, score: number, perfectHits: number, frame: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 0, 0, W, H, 'rgba(0,4,18,0.97)');

  for (let i = 0; i < 24; i++) {
    const seed = i * 41.3;
    const px = Math.floor(((seed * 2.1 + frame * 2) % W) / 4) * 4;
    const py = Math.floor(((seed * 3.7 + frame) % H) / 4) * 4;
    fillPixelRect(ctx, px, py, 4, 4, 'rgba(0,255,200,0.22)');
  }

  fillPixelRect(ctx, W / 2 - 240, H * 0.28, 480, 4, '#00ffcc');
  fillPixelRect(ctx, W / 2 - 240, H * 0.28 + 68, 480, 4, '#00ffcc');
  pixelText(ctx, 'VIRUS ERRADICADO!', W / 2 + 2, H * 0.28 + 56, 42, '#006644', 'center');
  pixelText(ctx, 'VIRUS ERRADICADO!', W / 2, H * 0.28 + 54, 42, '#00ffcc', 'center');

  pixelText(ctx, `SCORE FINAL: ${score}`, W / 2, H * 0.52, 22, '#aaaaaa', 'center');
  pixelText(ctx, `RECORDE: ${getHighScore()}`, W / 2, H * 0.6, 16, '#446655', 'center');

  const rating = perfectHits > 80 ? 'S' : perfectHits > 50 ? 'A' : perfectHits > 25 ? 'B' : 'C';
  const rColor = rating === 'S' ? '#ffff00' : rating === 'A' ? '#00ff88' : rating === 'B' ? '#00aaff' : '#888888';
  pixelText(ctx, rating, W / 2, H * 0.7, 66, rColor, 'center');
  pixelText(ctx, `ACERTOS NO RITMO: ${perfectHits}`, W / 2, H * 0.78, 14, '#446655', 'center');

  const blinkOn = Math.floor(frame / 18) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 200, H * 0.86 - 2, 400, 30, '#001122');
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 200, H * 0.86 - 2, 400, 30);
    pixelText(ctx, 'ENTER / CLICK = JOGAR NOVAMENTE', W / 2, H * 0.86 + 20, 14, '#00ffcc', 'center');
  }
}
