
import { Platform } from './level';
import { damagePlayer, Player } from './player';

export interface Enemy {
  id: number;
  type: 'drone' | 'blade' | 'boss';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  attackCooldown: number;
  attackFrame: number;
  beatPhase: number;
  facingRight: boolean;
  patrolLeft: number;
  patrolRight: number;
  hitFlash: number;
  onGround: boolean;
  lunging: boolean;
  lungeTimer: number;
  frame: number;
}

let enemyIdCounter = 0;
const GRAVITY = 0.5;
const MAX_FALL = 14;

export function createEnemy(type: Enemy['type'], x: number, y: number, diffMult = 1): Enemy {
  const base = {
    id: enemyIdCounter++,
    type,
    x, y,
    vx: 0, vy: 0,
    alive: true,
    attackCooldown: 0,
    attackFrame: 0,
    beatPhase: Math.floor(Math.random() * 4) * 4,
    facingRight: false,
    patrolLeft: x - 100,
    patrolRight: x + 100,
    hitFlash: 0,
    onGround: false,
    lunging: false,
    lungeTimer: 0,
    frame: 0,
  };

  if (type === 'drone') {
    return { ...base, width: 28, height: 22, hp: 30, maxHp: 30 };
  } else if (type === 'blade') {
    return { ...base, width: 24, height: 36, hp: 50, maxHp: 50 };
  } else {
    return { ...base, width: 60, height: 80, hp: 300, maxHp: 300, patrolLeft: x - 60, patrolRight: x + 60 };
  }
}

export function updateEnemies(
  enemies: Enemy[],
  player: Player,
  platforms: Platform[],
  beat: number,
  diffMult: number
) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    enemy.frame++;

    if (enemy.hitFlash > 0) enemy.hitFlash--;
    if (enemy.attackFrame > 0) enemy.attackFrame--;
    if (enemy.attackCooldown > 0) enemy.attackCooldown--;

    const speed = 1.5 * diffMult;

    if (enemy.type === 'drone') {
      const hover = Math.sin(enemy.frame * 0.05) * 8;
      const baseY = enemy.y - hover * 0.1;

      if (!enemy.lunging) {
        if (enemy.facingRight) {
          enemy.vx = speed;
          if (enemy.x + enemy.width >= enemy.patrolRight) enemy.facingRight = false;
        } else {
          enemy.vx = -speed;
          if (enemy.x <= enemy.patrolLeft) enemy.facingRight = true;
        }
      }

      enemy.x += enemy.vx;

      if (enemy.attackCooldown === 0 && beat % 4 === enemy.beatPhase % 4) {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 300) {
          enemy.attackCooldown = 64;
          enemy.attackFrame = 20;
          if (dist < 60) damagePlayer(player, 15);
        }
      }

    } else if (enemy.type === 'blade') {
      if (!enemy.lunging) {
        if (enemy.facingRight) {
          enemy.vx = speed;
          if (enemy.x + enemy.width >= enemy.patrolRight) enemy.facingRight = false;
        } else {
          enemy.vx = -speed;
          if (enemy.x <= enemy.patrolLeft) enemy.facingRight = true;
        }
      } else {
        enemy.lungeTimer--;
        if (enemy.lungeTimer <= 0) {
          enemy.lunging = false;
          enemy.vx = 0;
        }
      }

      enemy.vy += GRAVITY;
      if (enemy.vy > MAX_FALL) enemy.vy = MAX_FALL;
      enemy.x += enemy.vx;
      enemy.y += enemy.vy;
      enemy.onGround = false;

      for (const plat of platforms) {
        if (collideAABB(enemy, plat)) {
          const overlapTop = (enemy.y + enemy.height) - plat.y;
          const overlapBottom = (plat.y + plat.height) - enemy.y;
          const overlapLeft = (enemy.x + enemy.width) - plat.x;
          const overlapRight = (plat.x + plat.width) - enemy.x;
          const minO = Math.min(overlapTop, overlapBottom, overlapLeft, overlapRight);
          if (minO === overlapTop && enemy.vy >= 0) {
            enemy.y = plat.y - enemy.height;
            enemy.vy = 0;
            enemy.onGround = true;
          }
        }
      }

      if (enemy.attackCooldown === 0 && beat % 8 === enemy.beatPhase % 8) {
        const dx = player.x - enemy.x;
        const dist = Math.abs(dx);
        if (dist < 350) {
          enemy.attackCooldown = 128;
          enemy.lunging = true;
          enemy.lungeTimer = 20;
          enemy.vx = (dx > 0 ? 1 : -1) * speed * 5;
          enemy.facingRight = dx > 0;
        }
      }

      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      if (Math.sqrt(dx * dx + dy * dy) < 40 && enemy.lunging && enemy.attackCooldown > 100) {
        damagePlayer(player, 20);
      }

    } else {
      const dx = player.x - enemy.x;
      if (Math.abs(dx) < 250) {
        enemy.vx = (dx > 0 ? 1 : -1) * speed * 0.5;
        enemy.facingRight = dx > 0;
      } else {
        enemy.vx = 0;
      }

      enemy.vy += GRAVITY;
      if (enemy.vy > MAX_FALL) enemy.vy = MAX_FALL;
      enemy.x += enemy.vx;
      enemy.y += enemy.vy;
      enemy.onGround = false;

      for (const plat of platforms) {
        if (collideAABB(enemy, plat)) {
          const overlapTop = (enemy.y + enemy.height) - plat.y;
          if ((enemy.y + enemy.height) - enemy.vy <= plat.y + 2 && enemy.vy >= 0) {
            enemy.y = plat.y - enemy.height;
            enemy.vy = 0;
            enemy.onGround = true;
          }
        }
      }

      if (enemy.attackCooldown === 0) {
        const dist = Math.sqrt(dx * dx + (player.y - enemy.y) ** 2);
        const pattern = beat % 16;
        if (dist < 400 && (pattern === 0 || pattern === 4 || pattern === 8 || pattern === 12)) {
          enemy.attackCooldown = 30;
          enemy.attackFrame = 25;
          if (dist < 80) damagePlayer(player, 25);
        }
      }
    }
  }
}

export function damageEnemy(enemy: Enemy, amount: number, isOnBeat: boolean): boolean {
  if (!enemy.alive) return false;
  const dmg = isOnBeat ? amount * 2 : amount;
  enemy.hp -= dmg;
  enemy.hitFlash = 10;
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    return true;
  }
  return false;
}

function collideAABB(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function getEnemyAttackBox(enemy: Enemy): { x: number; y: number; width: number; height: number } | null {
  if (enemy.attackFrame <= 0) return null;
  return {
    x: enemy.facingRight ? enemy.x + enemy.width : enemy.x - 30,
    y: enemy.y,
    width: 30,
    height: enemy.height,
  };
}
