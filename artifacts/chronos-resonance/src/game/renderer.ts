
import { Player, getAttackBox } from './player';
import { Enemy } from './enemies';
import { Level, Shard } from './level';

export interface Camera {
  x: number;
  y: number;
}

export function updateCamera(camera: Camera, player: Player, canvasW: number, canvasH: number, levelW: number) {
  const targetX = player.x + player.width / 2 - canvasW / 2;
  camera.x += (targetX - camera.x) * 0.12;
  camera.y = 0;
  camera.x = Math.max(0, Math.min(camera.x, levelW - canvasW));
}

const PIXEL = 4;

function px(v: number) { return Math.floor(v) * PIXEL; }
function pxr(v: number, p: number) { return Math.floor(v / p) * p; }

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

function pixelLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, thick = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = thick;
  ctx.beginPath();
  ctx.moveTo(Math.floor(x1), Math.floor(y1));
  ctx.lineTo(Math.floor(x2), Math.floor(y2));
  ctx.stroke();
}

function drawPixelSprite(ctx: CanvasRenderingContext2D, sprite: number[][], x: number, y: number, colors: string[], scale = 4) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const c = sprite[row][col];
      if (c === 0) continue;
      ctx.fillStyle = colors[c - 1];
      ctx.fillRect(Math.floor(x + col * scale), Math.floor(y + row * scale), scale, scale);
    }
  }
}

const PLAYER_SPRITE_RIGHT = [
  [0,1,1,1,1,0],
  [1,2,2,2,2,1],
  [1,2,3,2,3,1],
  [0,1,2,2,1,0],
  [0,1,1,1,1,0],
  [1,1,0,0,1,1],
  [1,0,0,0,0,1],
];
const PLAYER_SPRITE_LEFT = [
  [0,1,1,1,1,0],
  [1,2,2,2,2,1],
  [1,3,2,3,2,1],
  [0,1,2,2,1,0],
  [0,1,1,1,1,0],
  [1,1,0,0,1,1],
  [1,0,0,0,0,1],
];
const PLAYER_COLORS = ['#00ffff', '#005588', '#ffffff'];
const PLAYER_FLOW_COLORS = ['#ffff00', '#aa6600', '#ffffff'];

const DRONE_SPRITE = [
  [0,1,1,1,0],
  [1,2,1,2,1],
  [1,1,3,1,1],
  [0,1,1,1,0],
  [0,0,1,0,0],
];
const DRONE_COLORS = ['#ff00cc', '#880066', '#ffaaff'];
const DRONE_HIT_COLORS = ['#ffffff', '#aaaaaa', '#ffffff'];

const BLADE_SPRITE = [
  [0,1,1,1,0],
  [1,2,2,2,1],
  [1,2,3,2,1],
  [1,2,2,2,1],
  [0,1,1,0,0],
  [0,1,0,0,0],
];
const BLADE_COLORS = ['#0088ff', '#003366', '#ff3333'];
const BLADE_HIT_COLORS = ['#ffffff', '#aaaaaa', '#ffffff'];

const BOSS_SPRITE = [
  [0,1,1,1,1,1,0],
  [1,2,2,2,2,2,1],
  [1,2,3,2,3,2,1],
  [1,2,2,2,2,2,1],
  [1,2,2,2,2,2,1],
  [1,2,3,3,3,2,1],
  [0,1,2,2,2,1,0],
  [0,1,1,1,1,1,0],
  [0,1,0,0,0,1,0],
];
const BOSS_COLORS = ['#ff6600', '#882200', '#ffff00'];
const BOSS_HIT_COLORS = ['#ffffff', '#aaaaaa', '#ffffff'];

const SHARD_SPRITE = [
  [0,1,0],
  [1,2,1],
  [0,1,0],
];
const SHARD_COLORS = ['#00ffff', '#ffffff'];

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

  fillPixelRect(ctx, 0, 0, W, H, '#0a0a1a');

  renderPixelBackground(ctx, W, H, camera, frame);

  ctx.save();
  ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));
  ctx.imageSmoothingEnabled = false;

  renderPlatformsPixel(ctx, level, frame);
  renderShardsPixel(ctx, shards, frame);
  renderEnemiesPixel(ctx, enemies, frame, beat);
  renderPlayerPixel(ctx, player, frame, flowState);

  ctx.restore();
}

function renderPixelBackground(ctx: CanvasRenderingContext2D, W: number, H: number, camera: Camera, frame: number) {
  const parallax = Math.floor(camera.x * 0.2);
  const buildingDefs = [
    { w: 40, h: 120 }, { w: 28, h: 80 }, { w: 56, h: 160 }, { w: 24, h: 60 },
    { w: 48, h: 180 }, { w: 32, h: 100 }, { w: 60, h: 200 }, { w: 36, h: 90 },
    { w: 44, h: 140 }, { w: 52, h: 170 }, { w: 28, h: 75 }, { w: 64, h: 190 },
    { w: 40, h: 110 }, { w: 36, h: 130 }, { w: 48, h: 155 },
  ];

  let bx = 0;
  for (let i = 0; i < buildingDefs.length; i++) {
    const b = buildingDefs[i];
    const x = ((bx - parallax) % (W + 200) + W + 200) % (W + 200) - 60;
    const by = H - b.h;
    fillPixelRect(ctx, Math.floor(x / 4) * 4, Math.floor(by / 4) * 4, Math.ceil(b.w / 4) * 4, Math.ceil(b.h / 4) * 4, '#0f0f28');

    for (let wy = by + 8; wy < by + b.h - 8; wy += 16) {
      for (let wx = x + 4; wx < x + b.w - 4; wx += 12) {
        const lit = Math.floor(Math.sin(wx * 0.5 + wy * 1.2 + frame * 0.008) * 1.5) > 0;
        if (lit) {
          fillPixelRect(ctx, Math.floor(wx / 4) * 4, Math.floor(wy / 4) * 4, 4, 8, 'rgba(255,210,80,0.35)');
        }
      }
    }

    fillPixelRect(ctx, Math.floor(x / 4) * 4, Math.floor(by / 4) * 4, Math.ceil(b.w / 4) * 4, 2, '#1a1a4a');

    bx += b.w + 4;
    if (bx > W + 400) break;
  }

  for (let i = 0; i < 40; i++) {
    const seed = i * 97.3;
    const rx = Math.floor(((seed * 1.9 + frame * 1.2) % (W + 20)) / 4) * 4;
    const ry = Math.floor(((seed * 3.1 + frame * 2.4) % H) / 4) * 4;
    if ((i + frame) % 3 === 0) {
      fillPixelRect(ctx, rx, ry, 2, 8, 'rgba(0,200,255,0.12)');
    }
  }

  ctx.strokeStyle = 'rgba(0,80,120,0.08)';
  ctx.lineWidth = 1;
  const gSize = 32;
  const offX = Math.floor(camera.x * 0.05 / gSize) * gSize;
  for (let gx = -offX % gSize; gx < W; gx += gSize) {
    ctx.beginPath(); ctx.moveTo(Math.floor(gx), 0); ctx.lineTo(Math.floor(gx), H); ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += gSize) {
    ctx.beginPath(); ctx.moveTo(0, Math.floor(gy)); ctx.lineTo(W, Math.floor(gy)); ctx.stroke();
  }
}

function renderPlatformsPixel(ctx: CanvasRenderingContext2D, level: Level, frame: number) {
  for (const plat of level.platforms) {
    const color = plat.oneWay ? '#2a0a4a' : (plat.height > 30 ? '#111130' : '#141440');
    fillPixelRect(ctx, plat.x, plat.y, plat.width, plat.height, color);

    if (plat.oneWay) {
      const edgeColor = '#aa44ff';
      fillPixelRect(ctx, plat.x, plat.y, plat.width, 2, edgeColor);
      for (let px = plat.x; px < plat.x + plat.width; px += 8) {
        const lit = ((px / 8 + frame / 4) | 0) % 3 === 0;
        if (lit) fillPixelRect(ctx, Math.floor(px / 4) * 4, plat.y, 4, 2, '#cc88ff');
      }
    } else if (plat.height <= 30) {
      fillPixelRect(ctx, plat.x, plat.y, plat.width, 2, '#00ffff');
      for (let px = plat.x; px < plat.x + plat.width; px += 8) {
        fillPixelRect(ctx, Math.floor(px / 4) * 4 + 2, plat.y, 2, 2, '#005566');
      }

      fillPixelRect(ctx, plat.x, plat.y + 2, 2, plat.height - 2, '#00aaaa');
      fillPixelRect(ctx, plat.x + plat.width - 2, plat.y + 2, 2, plat.height - 2, '#00aaaa');
      fillPixelRect(ctx, plat.x, plat.y + plat.height - 2, plat.width, 2, '#003333');
    } else {
      fillPixelRect(ctx, plat.x, plat.y, plat.width, 2, '#003344');
      fillPixelRect(ctx, plat.x, plat.y, 2, plat.height, '#003344');
      fillPixelRect(ctx, plat.x + plat.width - 2, plat.y, 2, plat.height, '#001122');
    }
  }
}

function renderShardsPixel(ctx: CanvasRenderingContext2D, shards: Shard[], frame: number) {
  for (const shard of shards) {
    if (shard.collected) continue;
    const anim = Math.floor(frame / 8) % 2;
    const scale = anim === 0 ? 4 : 3;
    const ox = anim === 0 ? 0 : 2;
    const oy = anim === 0 ? 0 : 2;
    drawPixelSprite(ctx, SHARD_SPRITE, shard.x - 6 + ox, shard.y - 6 + oy, SHARD_COLORS, scale);
  }
}

function renderEnemiesPixel(ctx: CanvasRenderingContext2D, enemies: Enemy[], frame: number, beat: number) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const flash = enemy.hitFlash > 0 && enemy.hitFlash % 2 === 0;

    if (enemy.type === 'drone') {
      const hover = Math.sin(frame * 0.06 + enemy.id * 1.3) > 0 ? 0 : 4;
      const colors = flash ? DRONE_HIT_COLORS : DRONE_COLORS;
      drawPixelSprite(ctx, DRONE_SPRITE, enemy.x, enemy.y + hover, colors, 4);

      if (enemy.attackFrame > 0) {
        fillPixelRect(ctx, enemy.x - 4, enemy.y + hover - 4, DRONE_SPRITE[0].length * 4 + 8, DRONE_SPRITE.length * 4 + 8, 'transparent');
        ctx.strokeStyle = '#ff00cc';
        ctx.lineWidth = 2;
        ctx.strokeRect(enemy.x - 4, enemy.y + hover - 4, DRONE_SPRITE[0].length * 4 + 8, DRONE_SPRITE.length * 4 + 8);
      }
    } else if (enemy.type === 'blade') {
      const colors = flash ? BLADE_HIT_COLORS : BLADE_COLORS;
      const flipX = !enemy.facingRight;
      if (flipX) {
        ctx.save();
        ctx.translate(enemy.x + BLADE_SPRITE[0].length * 4, 0);
        ctx.scale(-1, 1);
        drawPixelSprite(ctx, BLADE_SPRITE, 0, enemy.y, colors, 4);
        ctx.restore();
      } else {
        drawPixelSprite(ctx, BLADE_SPRITE, enemy.x, enemy.y, colors, 4);
      }

      if (enemy.lunging) {
        const lDir = enemy.facingRight ? 1 : -1;
        for (let t = 0; t < 3; t++) {
          fillPixelRect(ctx, enemy.x + lDir * (16 + t * 8), enemy.y + 4 + t * 6, 8, 4, '#00ccff');
        }
      }
    } else {
      const beatAnim = beat % 4 === 0 ? 4 : 0;
      const colors = flash ? BOSS_HIT_COLORS : BOSS_COLORS;
      drawPixelSprite(ctx, BOSS_SPRITE, enemy.x - beatAnim / 2, enemy.y - beatAnim / 2, colors, 5 + Math.floor(beatAnim / 4));

      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 2;
      ctx.strokeRect(enemy.x - 4, enemy.y - 20, enemy.width + 8, 8);
      const hpRatio = enemy.hp / enemy.maxHp;
      fillPixelRect(ctx, enemy.x - 4, enemy.y - 20, (enemy.width + 8) * hpRatio, 8, hpRatio > 0.5 ? '#ff6600' : '#ff0000');

      ctx.font = 'bold 10px "Share Tech Mono", monospace';
      ctx.fillStyle = '#ff6600';
      ctx.textAlign = 'center';
      ctx.fillText('BOSS', enemy.x + enemy.width / 2, enemy.y - 24);
    }

    if (enemy.type !== 'boss') {
      const hpRatio = enemy.hp / enemy.maxHp;
      fillPixelRect(ctx, enemy.x, enemy.y - 8, enemy.width, 4, '#220000');
      fillPixelRect(ctx, enemy.x, enemy.y - 8, enemy.width * hpRatio, 4, hpRatio > 0.5 ? '#00ff44' : '#ff4400');
    }
  }
}

function renderPlayerPixel(ctx: CanvasRenderingContext2D, player: Player, frame: number, flowState: boolean) {
  if (player.invincibilityFrames > 0 && player.invincibilityFrames % 4 < 2) return;

  const colors = flowState ? PLAYER_FLOW_COLORS : PLAYER_COLORS;
  const sprite = player.facingRight ? PLAYER_SPRITE_RIGHT : PLAYER_SPRITE_LEFT;

  const walkFrame = player.onGround && Math.abs(player.vx) > 0.5 ? Math.floor(frame / 6) % 2 : 0;
  const bobY = walkFrame * 2;

  drawPixelSprite(ctx, sprite, player.x, player.y + bobY, colors, 4);

  if (player.attackFrame > 0) {
    const abox = getAttackBox(player);
    if (abox) {
      const alpha = player.attackFrame / 12;
      const slashColor = player.onBeatMultiplier === 2 ? '#ffff00' : '#00ffff';
      ctx.globalAlpha = alpha;
      fillPixelRect(ctx, abox.x, abox.y, abox.width, 4, slashColor);
      fillPixelRect(ctx, abox.x, abox.y + 8, abox.width, 4, slashColor);
      fillPixelRect(ctx, abox.x, abox.y + 16, abox.width, 4, slashColor);
      ctx.globalAlpha = 1;
    }
  }

  if (player.grappleActive) {
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(Math.floor(player.x + player.width / 2), Math.floor(player.y + player.height / 2));
    ctx.lineTo(Math.floor(player.grappleX), Math.floor(player.grappleY));
    ctx.stroke();
    ctx.setLineDash([]);
    fillPixelRect(ctx, player.grappleX - 4, player.grappleY - 4, 8, 8, '#00ffcc');
  }
}

export function renderLevelComplete(ctx: CanvasRenderingContext2D, level: number, score: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.imageSmoothingEnabled = false;

  const alpha = Math.min(1, (180 - Math.max(0, frame % 180)) / 30);
  ctx.globalAlpha = alpha * 0.85;
  fillPixelRect(ctx, 0, 0, W, H, '#000020');
  ctx.globalAlpha = 1;

  fillPixelRect(ctx, W / 2 - 240, H * 0.3, 480, 4, '#00ffcc');
  fillPixelRect(ctx, W / 2 - 240, H * 0.3 + 64, 480, 4, '#00ffcc');
  pixelText(ctx, `FASE ${level} COMPLETA!`, W / 2, H * 0.3 + 52, 38, '#00ffcc', 'center');

  pixelText(ctx, `SCORE: ${score}`, W / 2, H * 0.52, 20, '#aaaaaa', 'center');

  const blinkOn = Math.floor(frame / 15) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 140, H * 0.64 - 2, 280, 28, '#001122');
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 140, H * 0.64 - 2, 280, 28);
    pixelText(ctx, `PREPARANDO FASE ${level + 1}...`, W / 2, H * 0.64 + 18, 14, '#00ffcc', 'center');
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

  fillPixelRect(ctx, 8, 8, 180, 64, '#000014');
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 180, 64);

  pixelText(ctx, 'VIDA', 14, 28, 11, '#00aaaa');
  const heartSize = 20;
  const heartGap = 6;
  for (let i = 0; i < player.maxHp; i++) {
    const hx = 52 + i * (heartSize + heartGap);
    const hy = 14;
    const blink = player.invincibilityFrames > 0 && frame % 6 < 3;
    if (i < player.hp) {
      if (!blink) {
        fillPixelRect(ctx, hx + 4, hy, heartSize - 8, 4, '#ff2244');
        fillPixelRect(ctx, hx, hy + 4, heartSize, heartSize - 8, '#ff2244');
        fillPixelRect(ctx, hx + 4, hy + heartSize - 4, heartSize - 8, 4, '#ff2244');
        fillPixelRect(ctx, hx + 2, hy + 2, 4, 4, '#ff6688');
      }
    } else {
      fillPixelRect(ctx, hx + 4, hy, heartSize - 8, 4, '#330011');
      fillPixelRect(ctx, hx, hy + 4, heartSize, heartSize - 8, '#330011');
      fillPixelRect(ctx, hx + 4, hy + heartSize - 4, heartSize - 8, 4, '#330011');
    }
  }

  pixelText(ctx, 'RES', 14, 58, 11, '#00aaaa');
  fillPixelRect(ctx, 44, 46, 136, 10, '#001133');
  const resRatio = player.resonanceMeter / 100;
  fillPixelRect(ctx, 44, 46, 136 * resRatio, 10, player.flowState ? '#ffff00' : '#00ffff');
  ctx.strokeStyle = '#003344';
  ctx.lineWidth = 1;
  ctx.strokeRect(44, 46, 136, 10);

  fillPixelRect(ctx, W - 180, 8, 172, 64, '#000014');
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(W - 180, 8, 172, 64);
  pixelText(ctx, `FASE ${currentLevel}/7`, W - 94, 28, 13, '#ff88ff', 'center');
  pixelText(ctx, String(player.score).padStart(8, '0'), W - 94, 46, 15, '#00ffff', 'center');
  pixelText(ctx, `HITS:${perfectHits}`, W - 94, 62, 10, '#446666', 'center');

  const bcx = W / 2;
  const bcy = 36;
  const br = 20;

  fillPixelRect(ctx, bcx - br - 4, bcy - br - 4, (br + 4) * 2, (br + 4) * 2, '#000014');
  ctx.strokeStyle = '#003344';
  ctx.lineWidth = 2;
  ctx.strokeRect(bcx - br - 4, bcy - br - 4, (br + 4) * 2, (br + 4) * 2);

  ctx.strokeStyle = isOnBeat ? '#ffff00' : '#00ffff';
  ctx.lineWidth = 2;
  const beatFrac = beatPulse;
  ctx.beginPath();
  ctx.arc(bcx, bcy, br, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * beatFrac);
  ctx.stroke();

  const dotSize = isOnBeat ? 8 : 4;
  fillPixelRect(ctx, bcx - dotSize / 2, bcy - dotSize / 2, dotSize, dotSize, isOnBeat ? '#ffff00' : '#00aaff');

  pixelText(ctx, 'BEAT', bcx, bcy + br + 14, 10, '#446666', 'center');

  if (player.flowState) {
    const flowBlink = Math.floor(frame / 8) % 2 === 0;
    if (flowBlink) {
      fillPixelRect(ctx, W / 2 - 80, H - 36, 160, 20, '#221100');
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 80, H - 36, 160, 20);
      pixelText(ctx, 'FLOW STATE', W / 2, H - 22, 12, '#ffff00', 'center');
    }
  }

  if (isOnBeat) {
    fillPixelRect(ctx, W / 2 - 64, H - 70, 128, 20, '#222200');
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 64, H - 70, 128, 20);
    pixelText(ctx, 'ON BEAT!', W / 2, H - 56, 14, '#ffff00', 'center');
  }
}

export function renderMenu(ctx: CanvasRenderingContext2D, frame: number, beat: number, beatPulse: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 0, 0, W, H, '#050510');

  const buildingDefs = [
    { x: 0, w: 80, h: 220 }, { x: 100, w: 60, h: 160 }, { x: 180, w: 96, h: 280 },
    { x: 300, w: 52, h: 130 }, { x: 380, w: 88, h: 320 }, { x: 500, w: 64, h: 200 },
    { x: 600, w: 96, h: 260 }, { x: 730, w: 56, h: 170 }, { x: 820, w: 100, h: 300 },
    { x: 960, w: 68, h: 190 }, { x: 1060, w: 88, h: 270 }, { x: 1200, w: 80, h: 230 },
  ];
  for (const b of buildingDefs) {
    fillPixelRect(ctx, Math.floor(b.x / 4) * 4, H - b.h, Math.ceil(b.w / 4) * 4, b.h, '#0d0d25');
    fillPixelRect(ctx, Math.floor(b.x / 4) * 4, H - b.h, Math.ceil(b.w / 4) * 4, 2, '#1a1a44');
    for (let wy = H - b.h + 16; wy < H - 16; wy += 20) {
      for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 16) {
        const lit = Math.floor(Math.sin(wx * 0.5 + wy + frame * 0.007) * 2) > 0;
        if (lit) fillPixelRect(ctx, Math.floor(wx / 4) * 4, Math.floor(wy / 4) * 4, 8, 12, 'rgba(255,200,80,0.3)');
      }
    }
  }

  for (let i = 0; i < 50; i++) {
    const seed = i * 113.7;
    const rx = Math.floor(((seed * 1.7 + frame * 1.8) % W) / 4) * 4;
    const ry = Math.floor(((seed * 2.3 + frame * 2.8) % H) / 4) * 4;
    if ((i + Math.floor(frame / 3)) % 2 === 0) {
      fillPixelRect(ctx, rx, ry, 2, 12, 'rgba(0,200,255,0.15)');
    }
  }

  const titleY = H * 0.32;
  const beatScale = 1 + beatPulse * 0.02;

  ctx.save();
  ctx.translate(W / 2, titleY);
  ctx.scale(beatScale, beatScale);

  fillPixelRect(ctx, -200, -50, 400, 8, '#00ffff');
  fillPixelRect(ctx, -200, 100, 400, 8, '#00ffff');

  pixelText(ctx, 'CHRONOS', 0, 0, 56, '#00ffff', 'center');
  pixelText(ctx, 'RESONANCE', 0, 64, 56, '#00ffff', 'center');

  pixelText(ctx, 'CHRONOS', 2, 2, 56, '#005566', 'center');
  pixelText(ctx, 'RESONANCE', 2, 66, 56, '#005566', 'center');
  pixelText(ctx, 'CHRONOS', 0, 0, 56, '#00ffff', 'center');
  pixelText(ctx, 'RESONANCE', 0, 64, 56, '#00ffff', 'center');

  ctx.restore();

  const blinkOn = Math.floor(frame / 20) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 120, H * 0.6 - 2, 240, 24, '#001122');
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 120, H * 0.6 - 2, 240, 24);
    pixelText(ctx, 'PRESS ENTER TO BEGIN', W / 2, H * 0.6 + 15, 14, '#00ffff', 'center');
  }

  pixelText(ctx, 'W/A/S/D = MOVER    E = GANCHO    F = ATACAR', W / 2, H * 0.73, 12, '#446688', 'center');
  pixelText(ctx, 'ATAQUE NO RITMO PARA BONUS DE DANO', W / 2, H * 0.78, 12, '#336655', 'center');

  const br = 10 + beatPulse * 6;
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(W / 2 - br, H * 0.88 - br, br * 2, br * 2);
  fillPixelRect(ctx, W / 2 - 4, H * 0.88 - 4, 8, 8, '#00ffff');
}

export function renderGameOver(ctx: CanvasRenderingContext2D, score: number, frame: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 0, 0, W, H, 'rgba(5,0,15,0.97)');

  for (let i = 0; i < 16; i++) {
    const seed = i * 73.1;
    const rx = Math.floor(((seed * 1.9 + frame * 1.5) % W) / 4) * 4;
    const ry = Math.floor(((seed * 2.7 + frame * 2.1) % H) / 4) * 4;
    if ((i + Math.floor(frame / 4)) % 2 === 0) {
      fillPixelRect(ctx, rx, ry, 2, 10, 'rgba(255,0,60,0.1)');
    }
  }

  fillPixelRect(ctx, W / 2 - 220, H * 0.32, 440, 4, '#ff0050');
  fillPixelRect(ctx, W / 2 - 220, H * 0.32 + 68, 440, 4, '#ff0050');
  pixelText(ctx, 'RESONANCE LOST', W / 2 + 2, H * 0.32 + 56, 44, '#880022', 'center');
  pixelText(ctx, 'RESONANCE LOST', W / 2, H * 0.32 + 54, 44, '#ff0050', 'center');

  pixelText(ctx, `SCORE FINAL: ${score}`, W / 2, H * 0.54, 22, '#888888', 'center');

  const blinkOn = Math.floor(frame / 18) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 160, H * 0.66 - 2, 320, 28, '#110000');
    ctx.strokeStyle = '#ff0050';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 160, H * 0.66 - 2, 320, 28);
    pixelText(ctx, 'ENTER / CLICK = RECOMECAR', W / 2, H * 0.66 + 18, 14, '#ff0050', 'center');
  }

  fillPixelRect(ctx, W / 2 - 80, H * 0.78 - 2, 160, 24, '#0a0010');
  ctx.strokeStyle = '#554455';
  ctx.lineWidth = 1;
  ctx.strokeRect(W / 2 - 80, H * 0.78 - 2, 160, 24);
  pixelText(ctx, '3 CORACOES = 3 CHANCES', W / 2, H * 0.78 + 15, 10, '#553344', 'center');
}

export function renderVictory(ctx: CanvasRenderingContext2D, score: number, perfectHits: number, frame: number) {
  ctx.imageSmoothingEnabled = false;
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  fillPixelRect(ctx, 0, 0, W, H, 'rgba(0,5,20,0.95)');

  for (let i = 0; i < 20; i++) {
    const seed = i * 41.3;
    const rx = Math.floor(((seed * 2.1 + frame * 2) % W) / 4) * 4;
    const ry = Math.floor(((seed * 3.7 + frame) % H) / 4) * 4;
    fillPixelRect(ctx, rx, ry, 4, 4, 'rgba(0,255,200,0.2)');
  }

  fillPixelRect(ctx, W / 2 - 220, H * 0.32, 440, 4, '#00ffcc');
  fillPixelRect(ctx, W / 2 - 220, H * 0.32 + 64, 440, 4, '#00ffcc');
  pixelText(ctx, 'CHRONOS MASTERED', W / 2, H * 0.32 + 52, 40, '#00ffcc', 'center');
  pixelText(ctx, 'CHRONOS MASTERED', W / 2 + 2, H * 0.32 + 54, 40, '#006644', 'center');
  pixelText(ctx, 'CHRONOS MASTERED', W / 2, H * 0.32 + 52, 40, '#00ffcc', 'center');

  pixelText(ctx, `SCORE: ${score}`, W / 2, H * 0.52, 22, '#aaaaaa', 'center');

  const rating = perfectHits > 80 ? 'S' : perfectHits > 50 ? 'A' : perfectHits > 25 ? 'B' : 'C';
  const rColor = rating === 'S' ? '#ffff00' : rating === 'A' ? '#00ff88' : rating === 'B' ? '#00aaff' : '#888888';
  pixelText(ctx, rating, W / 2, H * 0.68, 64, rColor, 'center');
  pixelText(ctx, `ACERTOS NO RITMO: ${perfectHits}`, W / 2, H * 0.76, 14, '#446655', 'center');

  const blinkOn = Math.floor(frame / 20) % 2 === 0;
  if (blinkOn) {
    fillPixelRect(ctx, W / 2 - 180, H * 0.84 - 2, 360, 28, '#001122');
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 180, H * 0.84 - 2, 360, 28);
    pixelText(ctx, 'ENTER / CLICK = JOGAR NOVAMENTE', W / 2, H * 0.84 + 18, 13, '#00ffcc', 'center');
  }
}
