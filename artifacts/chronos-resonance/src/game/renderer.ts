
import { Player, getAttackBox } from './player';
import { Enemy } from './enemies';
import { Level, Shard } from './level';

export interface Camera {
  x: number;
  y: number;
}

export function updateCamera(camera: Camera, player: Player, canvasW: number, canvasH: number, levelW: number) {
  const targetX = player.x + player.width / 2 - canvasW / 2;
  const targetY = player.y + player.height / 2 - canvasH / 2;
  camera.x += (targetX - camera.x) * 0.1;
  camera.y += (targetY - camera.y) * 0.1;
  camera.x = Math.max(0, Math.min(camera.x, levelW - canvasW));
  camera.y = Math.max(0, Math.min(camera.y, 0));
}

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
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, W, H);

  renderCityBackground(ctx, W, H, camera, frame);
  renderGrid(ctx, W, H, camera, frame);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  renderPlatforms(ctx, level, frame);
  renderShards(ctx, shards, frame);
  renderEnemies(ctx, enemies, frame, beat);
  renderPlayer(ctx, player, frame, flowState, beat);
  renderGrapple(ctx, player, camera);

  ctx.restore();
}

function renderCityBackground(ctx: CanvasRenderingContext2D, W: number, H: number, camera: Camera, frame: number) {
  const parallax = camera.x * 0.15;
  const buildings = [
    { x: 0, h: 300, w: 80 },
    { x: 100, h: 220, w: 60 },
    { x: 180, h: 350, w: 100 },
    { x: 300, h: 180, w: 50 },
    { x: 370, h: 400, w: 90 },
    { x: 480, h: 260, w: 70 },
    { x: 580, h: 320, w: 80 },
    { x: 700, h: 200, w: 60 },
    { x: 780, h: 380, w: 110 },
    { x: 920, h: 240, w: 65 },
    { x: 1010, h: 340, w: 85 },
  ];

  ctx.save();
  for (const b of buildings) {
    const bx = ((b.x - parallax) % (W + 200) + W + 200) % (W + 200) - 100;
    const by = H - b.h;
    const grad = ctx.createLinearGradient(bx, by, bx + b.w, by + b.h);
    grad.addColorStop(0, '#0f0f2a');
    grad.addColorStop(1, '#080820');
    ctx.fillStyle = grad;
    ctx.fillRect(bx, by, b.w, b.h);
    ctx.strokeStyle = 'rgba(0, 200, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, b.w, b.h);

    for (let wy = by + 20; wy < by + b.h - 20; wy += 30) {
      for (let wx = bx + 10; wx < bx + b.w - 10; wx += 20) {
        if (Math.sin(wx * 0.3 + wy * 0.7 + frame * 0.01) > 0.5) {
          ctx.fillStyle = 'rgba(255, 220, 100, 0.3)';
          ctx.fillRect(wx, wy, 8, 12);
        }
      }
    }
  }
  ctx.restore();

  renderRain(ctx, W, H, frame, camera);
}

function renderRain(ctx: CanvasRenderingContext2D, W: number, H: number, frame: number, camera: Camera) {
  ctx.save();
  for (let i = 0; i < 60; i++) {
    const seed = i * 137.5;
    const x = ((seed * 1.7 + frame * 2 * 0.3 + camera.x * 0.05) % W);
    const y = ((seed * 2.3 + frame * 4) % H);
    const alpha = 0.1 + (Math.sin(seed) * 0.5 + 0.5) * 0.15;
    ctx.strokeStyle = `rgba(0, 200, 255, ${alpha})`;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y + 15);
    ctx.stroke();
  }
  ctx.restore();
}

function renderGrid(ctx: CanvasRenderingContext2D, W: number, H: number, camera: Camera, frame: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 100, 180, 0.04)';
  ctx.lineWidth = 1;
  const gs = 60;
  const offsetX = camera.x % gs;
  const offsetY = camera.y % gs;
  for (let x = -offsetX; x < W; x += gs) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = -offsetY; y < H; y += gs) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function renderPlatforms(ctx: CanvasRenderingContext2D, level: Level, frame: number) {
  for (const plat of level.platforms) {
    const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.height);
    if (plat.oneWay) {
      grad.addColorStop(0, 'rgba(150, 50, 255, 0.7)');
      grad.addColorStop(1, 'rgba(100, 0, 200, 0.3)');
    } else if (plat.height > 30) {
      grad.addColorStop(0, '#1a1a3a');
      grad.addColorStop(1, '#0d0d20');
    } else {
      grad.addColorStop(0, '#1e1e40');
      grad.addColorStop(1, '#14143a');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

    const edgeColor = plat.oneWay ? 'rgba(150, 50, 255, 0.9)' : 'rgba(0, 200, 255, 0.5)';
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);

    if (!plat.oneWay && plat.height <= 30) {
      const glowIntensity = (Math.sin(frame * 0.03) * 0.5 + 0.5) * 0.3 + 0.1;
      ctx.shadowColor = 'rgba(0, 200, 255, 0.8)';
      ctx.shadowBlur = 8 * glowIntensity;
      ctx.strokeStyle = `rgba(0, 200, 255, ${glowIntensity + 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plat.x, plat.y);
      ctx.lineTo(plat.x + plat.width, plat.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }
}

function renderShards(ctx: CanvasRenderingContext2D, shards: Shard[], frame: number) {
  for (const shard of shards) {
    if (shard.collected) continue;
    const pulse = Math.sin(frame * 0.08) * 0.4 + 0.6;
    const size = 8 * pulse;
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(frame * 0.04);
    ctx.shadowColor = 'rgba(0, 255, 255, 0.9)';
    ctx.shadowBlur = 15 * pulse;
    ctx.fillStyle = `rgba(0, 255, 255, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  }
}

function renderEnemies(ctx: CanvasRenderingContext2D, enemies: Enemy[], frame: number, beat: number) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    const flash = enemy.hitFlash > 0 && enemy.hitFlash % 2 === 0;
    ctx.save();

    if (enemy.type === 'drone') {
      const hover = Math.sin(frame * 0.06 + enemy.id) * 6;
      const attackPulse = enemy.attackFrame > 0 ? 1.3 : 1;
      const ex = enemy.x;
      const ey = enemy.y + hover;

      ctx.shadowColor = flash ? '#ffffff' : 'rgba(255, 50, 200, 0.9)';
      ctx.shadowBlur = 12 * attackPulse;

      const grad = ctx.createRadialGradient(ex + enemy.width / 2, ey + enemy.height / 2, 2, ex + enemy.width / 2, ey + enemy.height / 2, enemy.width / 2);
      grad.addColorStop(0, flash ? '#ffffff' : '#ff50cc');
      grad.addColorStop(1, flash ? '#ffaaff' : '#aa0088');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.ellipse(ex + enemy.width / 2, ey + enemy.height / 2, enemy.width / 2, enemy.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = flash ? '#ffffff' : 'rgba(255, 0, 200, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 0, 100, 0.8)';
      ctx.beginPath();
      ctx.ellipse(ex + enemy.width / 2, ey + enemy.height / 2, 5, 5, 0, 0, Math.PI * 2);
      ctx.fill();

    } else if (enemy.type === 'blade') {
      const attackPulse = enemy.attackFrame > 0 ? 1.5 : 1;
      ctx.shadowColor = flash ? '#ffffff' : 'rgba(0, 200, 255, 0.8)';
      ctx.shadowBlur = 10 * attackPulse;

      ctx.fillStyle = flash ? '#ffffff' : '#0088cc';
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

      ctx.fillStyle = flash ? '#ffaaaa' : 'rgba(255, 50, 50, 0.9)';
      ctx.fillRect(enemy.x + 6, enemy.y + 6, enemy.width - 12, enemy.height - 16);

      ctx.strokeStyle = flash ? '#ffffff' : 'rgba(0, 200, 255, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);

      if (enemy.lunging) {
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.7)';
        ctx.lineWidth = 2;
        const dirX = enemy.facingRight ? enemy.x + enemy.width : enemy.x;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(dirX, enemy.y + i * 10 + 5);
          ctx.lineTo(dirX + (enemy.facingRight ? 20 : -20), enemy.y + i * 10 + 5);
          ctx.stroke();
        }
      }

    } else {
      const beatPulseScale = 1 + (beat % 4 === 0 ? 0.05 : 0);
      const bw = enemy.width * beatPulseScale;
      const bh = enemy.height * beatPulseScale;
      const bx = enemy.x - (bw - enemy.width) / 2;
      const by = enemy.y - (bh - enemy.height) / 2;

      ctx.shadowColor = flash ? '#ffffff' : 'rgba(255, 100, 0, 0.9)';
      ctx.shadowBlur = 20;

      const grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      grad.addColorStop(0, flash ? '#ffffff' : '#ff6600');
      grad.addColorStop(0.5, flash ? '#ffcccc' : '#cc3300');
      grad.addColorStop(1, flash ? '#ffffff' : '#880000');
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, bw, bh);

      ctx.strokeStyle = 'rgba(255, 200, 0, 0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);

      for (let i = 0; i < 3; i++) {
        const eyeX = bx + bw * 0.25 + i * bw * 0.25;
        const eyeY = by + bh * 0.3;
        ctx.fillStyle = 'rgba(255, 255, 0, 0.9)';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      const hpRatio = enemy.hp / enemy.maxHp;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(bx, by - 15, bw, 8);
      ctx.fillStyle = `hsl(${hpRatio * 120}, 100%, 50%)`;
      ctx.fillRect(bx, by - 15, bw * hpRatio, 8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by - 15, bw, 8);

      ctx.font = 'bold 12px Share Tech Mono, monospace';
      ctx.fillStyle = '#ff6600';
      ctx.textAlign = 'center';
      ctx.fillText('BOSS', bx + bw / 2, by - 20);
    }

    ctx.shadowBlur = 0;

    if (enemy.type !== 'boss') {
      const hpRatio = enemy.hp / enemy.maxHp;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(enemy.x, enemy.y - 10, enemy.width, 5);
      ctx.fillStyle = `hsl(${hpRatio * 120}, 100%, 50%)`;
      ctx.fillRect(enemy.x, enemy.y - 10, enemy.width * hpRatio, 5);
    }

    ctx.restore();
  }
}

function renderPlayer(ctx: CanvasRenderingContext2D, player: Player, frame: number, flowState: boolean, beat: number) {
  if (player.invincibilityFrames > 0 && player.invincibilityFrames % 4 < 2) return;

  ctx.save();

  const px = player.x;
  const py = player.y;
  const pw = player.width;
  const ph = player.height;

  const glowColor = flowState ? 'rgba(255, 255, 0, 0.9)' : 'rgba(0, 255, 255, 0.8)';
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = flowState ? 20 : 12;

  const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  if (flowState) {
    grad.addColorStop(0, '#ffff00');
    grad.addColorStop(0.5, '#00ffff');
    grad.addColorStop(1, '#ff00ff');
  } else {
    grad.addColorStop(0, '#00ffff');
    grad.addColorStop(1, '#0088cc');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(px, py, pw, ph);

  ctx.strokeStyle = flowState ? '#ffff00' : 'rgba(0, 255, 255, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, pw, ph);

  const eyeX = player.facingRight ? px + pw - 7 : px + 4;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(eyeX, py + 6, 5, 5);
  ctx.fillStyle = flowState ? '#ff0000' : '#0000aa';
  ctx.fillRect(eyeX + (player.facingRight ? 1 : 0), py + 7, 3, 3);

  ctx.fillStyle = 'rgba(0, 200, 255, 0.4)';
  ctx.fillRect(px + 4, py + ph - 8, pw - 8, 5);

  if (player.attackFrame > 0) {
    const abox = getAttackBox(player);
    if (abox) {
      ctx.save();
      ctx.shadowColor = player.onBeatMultiplier === 2 ? 'rgba(255, 255, 0, 1)' : 'rgba(0, 255, 255, 0.9)';
      ctx.shadowBlur = 20;
      ctx.strokeStyle = player.onBeatMultiplier === 2 ? '#ffff00' : '#00ffff';
      ctx.lineWidth = 3;
      ctx.globalAlpha = player.attackFrame / 12;
      ctx.strokeRect(abox.x, abox.y, abox.width, abox.height);

      ctx.fillStyle = player.onBeatMultiplier === 2 ? 'rgba(255, 255, 0, 0.2)' : 'rgba(0, 255, 255, 0.15)';
      ctx.fillRect(abox.x, abox.y, abox.width, abox.height);
      ctx.restore();
    }
  }

  if (player.grappleActive) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 255, 200, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(px + pw / 2, py + ph / 2);
    ctx.lineTo(player.grappleX, player.grappleY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#00ffcc';
    ctx.beginPath();
    ctx.arc(player.grappleX, player.grappleY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.shadowBlur = 0;
  ctx.restore();
}

function renderGrapple(ctx: CanvasRenderingContext2D, player: Player, camera: Camera) {
}

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  player: Player,
  beat: number,
  beatPulse: number,
  frame: number,
  isOnBeat: boolean,
  perfectHits: number,
  diffMult: number
) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  ctx.font = '14px "Share Tech Mono", monospace';

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(10, 10, 160, 60);
  ctx.strokeStyle = 'rgba(0, 200, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(10, 10, 160, 60);

  ctx.fillStyle = '#888';
  ctx.fillText('HP', 20, 30);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(50, 18, 110, 14);
  const hpRatio = player.hp / player.maxHp;
  const hpColor = hpRatio > 0.5 ? '#00ff88' : hpRatio > 0.25 ? '#ffaa00' : '#ff3333';
  ctx.fillStyle = hpColor;
  ctx.fillRect(50, 18, 110 * hpRatio, 14);
  ctx.strokeStyle = 'rgba(0, 200, 255, 0.4)';
  ctx.strokeRect(50, 18, 110, 14);

  ctx.fillStyle = '#888';
  ctx.fillText('RES', 20, 58);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(50, 46, 110, 14);
  const resRatio = player.resonanceMeter / 100;
  const resColor = player.flowState ? '#ffff00' : '#00ffff';
  ctx.fillStyle = resColor;
  ctx.fillRect(50, 46, 110 * resRatio, 14);
  ctx.strokeStyle = 'rgba(0, 200, 255, 0.4)';
  ctx.strokeRect(50, 46, 110, 14);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  const scoreW = 160;
  ctx.fillRect(W - scoreW - 10, 10, scoreW, 60);
  ctx.strokeStyle = 'rgba(0, 200, 255, 0.4)';
  ctx.strokeRect(W - scoreW - 10, 10, scoreW, 60);

  ctx.fillStyle = '#00ffff';
  ctx.font = 'bold 18px "Orbitron", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(player.score).padStart(8, '0'), W - scoreW / 2 - 10, 35);
  ctx.font = '11px "Share Tech Mono", monospace';
  ctx.fillStyle = '#888';
  ctx.fillText(`HITS: ${perfectHits} | SPEED: x${diffMult.toFixed(1)}`, W - scoreW / 2 - 10, 58);
  ctx.textAlign = 'left';

  const beatCX = W / 2;
  const beatCY = 40;
  const beatR = 25;
  const pulse = beatPulse;

  ctx.save();
  ctx.shadowColor = isOnBeat ? 'rgba(255, 255, 0, 0.9)' : 'rgba(0, 200, 255, 0.6)';
  ctx.shadowBlur = pulse * 20;

  ctx.strokeStyle = 'rgba(0, 100, 150, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(beatCX, beatCY, beatR, 0, Math.PI * 2);
  ctx.stroke();

  const arcColor = isOnBeat ? '#ffff00' : '#00ffff';
  ctx.strokeStyle = arcColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(beatCX, beatCY, beatR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pulse);
  ctx.stroke();

  ctx.fillStyle = isOnBeat ? '#ffff00' : '#00ccff';
  ctx.beginPath();
  ctx.arc(beatCX, beatCY, 6 + pulse * 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '10px "Share Tech Mono", monospace';
  ctx.fillStyle = '#888';
  ctx.textAlign = 'center';
  ctx.fillText('BEAT', beatCX, beatCY + beatR + 15);
  ctx.restore();

  if (player.flowState) {
    const flowAlpha = (Math.sin(frame * 0.15) * 0.5 + 0.5) * 0.8 + 0.2;
    ctx.save();
    ctx.shadowColor = 'rgba(255, 255, 0, 0.9)';
    ctx.shadowBlur = 15;
    ctx.fillStyle = `rgba(255, 220, 0, ${flowAlpha})`;
    ctx.font = 'bold 14px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FLOW STATE ACTIVE', W / 2, H - 30);
    ctx.restore();
  }

  if (isOnBeat) {
    ctx.save();
    ctx.font = 'bold 22px "Orbitron", monospace';
    ctx.fillStyle = 'rgba(255, 255, 0, 0.85)';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255, 255, 0, 1)';
    ctx.shadowBlur = 20;
    ctx.fillText('ON BEAT!', W / 2, H - 70);
    ctx.restore();
  }
}

export function renderMenu(ctx: CanvasRenderingContext2D, frame: number, beat: number, beatPulse: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 80; i++) {
    const seed = i * 113.7;
    const x = ((seed * 1.618 + frame * 1.5 * 0.4) % W);
    const y = ((seed * 2.7 + frame * 3) % H);
    const alpha = 0.08 + (Math.sin(seed) * 0.5 + 0.5) * 0.12;
    ctx.strokeStyle = `rgba(0, 200, 255, ${alpha})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 20);
    ctx.stroke();
  }

  const buildings = [80, 150, 200, 120, 180, 100, 250, 160, 130, 220, 90, 170];
  let bx = 0;
  for (let i = 0; i < buildings.length; i++) {
    const bw = 60 + (i * 37) % 40;
    ctx.fillStyle = `rgba(10, 10, 35, 0.9)`;
    ctx.fillRect(bx, H - buildings[i], bw, buildings[i]);
    ctx.strokeStyle = 'rgba(0, 100, 200, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, H - buildings[i], bw, buildings[i]);
    bx += bw + 5;
    if (bx > W) break;
  }

  ctx.save();
  const titlePulse = 1 + beatPulse * 0.03;
  ctx.translate(W / 2, H * 0.35);
  ctx.scale(titlePulse, titlePulse);

  ctx.font = 'bold 64px "Orbitron", monospace';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#00ffff';
  ctx.shadowBlur = 30 + beatPulse * 20;
  ctx.fillStyle = '#00ffff';
  ctx.fillText('CHRONOS', 0, 0);
  ctx.fillText('RESONANCE', 0, 70);
  ctx.shadowBlur = 0;
  ctx.restore();

  ctx.font = '18px "Share Tech Mono", monospace';
  ctx.textAlign = 'center';
  const blinkAlpha = Math.sin(frame * 0.06) * 0.5 + 0.5;
  ctx.fillStyle = `rgba(200, 200, 200, ${blinkAlpha})`;
  ctx.fillText('PRESS ENTER TO BEGIN', W / 2, H * 0.65);

  ctx.font = '13px "Share Tech Mono", monospace';
  ctx.fillStyle = 'rgba(100, 200, 255, 0.6)';
  ctx.fillText('WASD / ARROWS = MOVE   J = ATTACK   E = GRAPPLE', W / 2, H * 0.75);
  ctx.fillText('ACT ON THE BEAT FOR BONUS DAMAGE AND RESONANCE', W / 2, H * 0.80);

  const beatRingR = 12 + beatPulse * 5;
  ctx.save();
  ctx.translate(W / 2, H * 0.90);
  ctx.shadowColor = 'rgba(0, 255, 255, 0.8)';
  ctx.shadowBlur = beatPulse * 15;
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, beatRingR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#00ffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
}

export function renderGameOver(ctx: CanvasRenderingContext2D, score: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  ctx.fillStyle = 'rgba(5, 0, 15, 0.92)';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.font = 'bold 52px "Orbitron", monospace';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff0050';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ff0050';
  ctx.fillText('RESONANCE LOST', W / 2, H * 0.4);
  ctx.shadowBlur = 0;

  ctx.font = '24px "Share Tech Mono", monospace';
  ctx.fillStyle = '#aaaaaa';
  ctx.fillText(`FINAL SCORE: ${score}`, W / 2, H * 0.55);

  const blinkAlpha = Math.sin(frame * 0.06) * 0.5 + 0.5;
  ctx.font = '18px "Share Tech Mono", monospace';
  ctx.fillStyle = `rgba(200, 200, 200, ${blinkAlpha})`;
  ctx.fillText('PRESS ENTER TO RETRY', W / 2, H * 0.70);
  ctx.restore();
}

export function renderVictory(ctx: CanvasRenderingContext2D, score: number, perfectHits: number, frame: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  ctx.fillStyle = 'rgba(0, 5, 20, 0.92)';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  const titlePulse = 1 + Math.sin(frame * 0.05) * 0.02;
  ctx.translate(W / 2, H * 0.35);
  ctx.scale(titlePulse, titlePulse);
  ctx.font = 'bold 52px "Orbitron", monospace';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#00ffcc';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#00ffcc';
  ctx.fillText('CHRONOS MASTERED', 0, 0);
  ctx.shadowBlur = 0;
  ctx.restore();

  const rating = perfectHits > 80 ? 'S' : perfectHits > 50 ? 'A' : perfectHits > 25 ? 'B' : 'C';
  const ratingColor = rating === 'S' ? '#ffff00' : rating === 'A' ? '#00ff88' : rating === 'B' ? '#00aaff' : '#888888';

  ctx.font = '28px "Share Tech Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#aaaaaa';
  ctx.fillText(`SCORE: ${score}`, W / 2, H * 0.52);

  ctx.font = 'bold 72px "Orbitron", monospace';
  ctx.fillStyle = ratingColor;
  ctx.shadowColor = ratingColor;
  ctx.shadowBlur = 25;
  ctx.fillText(rating, W / 2, H * 0.68);
  ctx.shadowBlur = 0;

  ctx.font = '14px "Share Tech Mono", monospace';
  ctx.fillStyle = '#666';
  ctx.fillText(`ON-BEAT HITS: ${perfectHits}`, W / 2, H * 0.76);

  const blinkAlpha = Math.sin(frame * 0.06) * 0.5 + 0.5;
  ctx.font = '18px "Share Tech Mono", monospace';
  ctx.fillStyle = `rgba(200, 200, 200, ${blinkAlpha})`;
  ctx.fillText('PRESS ENTER TO CONTINUE', W / 2, H * 0.86);
}
