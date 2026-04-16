
import { Platform } from './level';
import { damagePlayer, Player } from './player';

export interface Enemy {
  id: number;
  type: 'drone' | 'blade' | 'boss';
  variant: number;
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
  enraged: boolean;
  teleportTimer: number;
  spawnX: number;
  spawnY: number;
}

let enemyIdCounter = 0;
const GRAVITY = 0.5;
const MAX_FALL = 14;

const BOSS_HP: Record<number, number> = {
  1: 200,
  2: 250,
  3: 300,
  4: 400,
  5: 350,
  6: 320,
  7: 500,
};

export function createEnemy(type: Enemy['type'], x: number, y: number, diffMult = 1, bossVariant = 1, levelNum = 1): Enemy {
  const base: Enemy = {
    id: enemyIdCounter++,
    type,
    variant: type === 'boss' ? bossVariant : Math.min(levelNum - 1, 6),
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
    enraged: false,
    teleportTimer: 0,
    spawnX: x,
    spawnY: y,
    width: 20, height: 30, hp: 30, maxHp: 30,
  };

  if (type === 'drone') {
    const hp = Math.round(30 * diffMult);
    return { ...base, width: 28, height: 22, hp, maxHp: hp };
  } else if (type === 'blade') {
    const hp = Math.round(50 * diffMult);
    return { ...base, width: 24, height: 36, hp, maxHp: hp };
  } else {
    const baseHp = (BOSS_HP[bossVariant] ?? 300) * diffMult;
    const hp = Math.round(baseHp);
    return { ...base, width: 60, height: 80, hp, maxHp: hp, patrolLeft: x - 80, patrolRight: x + 80 };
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
      updateDrone(enemy, player, beat, speed);
    } else if (enemy.type === 'blade') {
      updateBlade(enemy, player, platforms, beat, speed);
    } else {
      updateBoss(enemy, player, platforms, beat, speed);
    }
  }
}

function updateDrone(enemy: Enemy, player: Player, beat: number, speed: number) {
  const hover = Math.sin(enemy.frame * 0.05) * 8;
  enemy.y += hover * 0.03;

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
      if (dist < 60) damagePlayer(player, 1);
    }
  }
}

function updateBlade(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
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
    damagePlayer(player, 1);
  }
}

function updateBoss(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  const v = enemy.variant;
  const hpRatio = enemy.hp / enemy.maxHp;

  if (hpRatio < 0.4 && !enemy.enraged) {
    enemy.enraged = true;
  }

  const enrageMulti = enemy.enraged ? 1.6 : 1.0;

  if (v === 1) {
    updateBossV1(enemy, player, platforms, beat, speed * enrageMulti);
  } else if (v === 2) {
    updateBossV2(enemy, player, platforms, beat, speed * enrageMulti);
  } else if (v === 3) {
    updateBossV3(enemy, player, platforms, beat, speed * enrageMulti);
  } else if (v === 4) {
    updateBossV4(enemy, player, platforms, beat, speed * enrageMulti);
  } else if (v === 5) {
    updateBossV5(enemy, player, platforms, beat, speed * enrageMulti);
  } else if (v === 6) {
    updateBossV6(enemy, player, platforms, beat, speed * enrageMulti);
  } else {
    updateBossV7(enemy, player, platforms, beat, speed * enrageMulti);
  }
}

function applyBossGravity(enemy: Enemy, platforms: Platform[]) {
  enemy.vy += GRAVITY;
  if (enemy.vy > MAX_FALL) enemy.vy = MAX_FALL;
  enemy.x += enemy.vx;
  enemy.y += enemy.vy;
  enemy.onGround = false;

  for (const plat of platforms) {
    if (collideAABB(enemy, plat)) {
      if ((enemy.y + enemy.height) - enemy.vy <= plat.y + 4 && enemy.vy >= 0) {
        enemy.y = plat.y - enemy.height;
        enemy.vy = 0;
        enemy.onGround = true;
      }
    }
  }
}

function bossChasePlayer(enemy: Enemy, player: Player, speed: number) {
  const dx = player.x - enemy.x;
  if (Math.abs(dx) < 260) {
    enemy.vx = (dx > 0 ? 1 : -1) * speed * 0.6;
    enemy.facingRight = dx > 0;
  } else {
    enemy.vx = 0;
  }
}

function updateBossV1(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  bossChasePlayer(enemy, player, speed);
  applyBossGravity(enemy, platforms);

  if (enemy.attackCooldown === 0) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const pattern = beat % 16;
    if (dist < 400 && (pattern === 0 || pattern === 4 || pattern === 8 || pattern === 12)) {
      enemy.attackCooldown = 30;
      enemy.attackFrame = 25;
      if (dist < 90) damagePlayer(player, 1);
    }
  }
}

function updateBossV2(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  bossChasePlayer(enemy, player, speed * 1.8);
  applyBossGravity(enemy, platforms);

  if (enemy.onGround && enemy.attackCooldown === 0) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 500 && beat % 8 === enemy.beatPhase % 8) {
      enemy.attackCooldown = 24;
      enemy.attackFrame = 20;
      enemy.lunging = true;
      enemy.lungeTimer = 15;
      enemy.vx = (dx > 0 ? 1 : -1) * speed * 4;
      if (dist < 100) damagePlayer(player, 1);
    }
  }
  if (enemy.lunging) {
    enemy.lungeTimer--;
    if (enemy.lungeTimer <= 0) { enemy.lunging = false; }
  }
}

function updateBossV3(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  bossChasePlayer(enemy, player, speed);
  applyBossGravity(enemy, platforms);

  if (enemy.onGround && enemy.attackCooldown === 0 && beat % 4 === 0) {
    const dy = player.y - enemy.y;
    if (dy < -40 || Math.abs(player.x - enemy.x) < 120) {
      enemy.vy = -13;
      enemy.attackCooldown = 60;
    }
  }

  const dx = player.x - enemy.x;
  const dist = Math.sqrt(dx * dx + (player.y - enemy.y) ** 2);
  if (dist < 80 && enemy.attackCooldown > 30) {
    enemy.attackFrame = 10;
    if (enemy.attackCooldown === 58) damagePlayer(player, 1);
  }
}

function updateBossV4(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  bossChasePlayer(enemy, player, speed * 0.4);
  applyBossGravity(enemy, platforms);

  if (enemy.attackCooldown === 0) {
    const dx = player.x - enemy.x;
    const dist = Math.sqrt(dx * dx + (player.y - enemy.y) ** 2);
    if (dist < 120) {
      enemy.attackCooldown = 20;
      enemy.attackFrame = 35;
      damagePlayer(player, 1);
    }
  }
}

function updateBossV5(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  if (enemy.teleportTimer > 0) {
    enemy.teleportTimer--;
    if (enemy.teleportTimer === 0) {
      enemy.x = player.x + (player.facingRight ? -120 : 120);
      enemy.y = player.y - 20;
      enemy.hitFlash = 15;
    }
  }

  bossChasePlayer(enemy, player, speed);
  applyBossGravity(enemy, platforms);

  if (enemy.attackCooldown === 0) {
    const dx = player.x - enemy.x;
    const dist = Math.sqrt(dx * dx + (player.y - enemy.y) ** 2);
    if (dist < 100) {
      enemy.attackCooldown = 30;
      enemy.attackFrame = 20;
      damagePlayer(player, 1);
    } else if (beat % 16 === 0 && dist < 500) {
      enemy.teleportTimer = 20;
      enemy.attackCooldown = 80;
    }
  }
}

function updateBossV6(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  bossChasePlayer(enemy, player, speed * 0.7);
  applyBossGravity(enemy, platforms);

  if (enemy.attackCooldown === 0) {
    const dx = player.x - enemy.x;
    const dist = Math.abs(dx);
    if (dist < 350 && beat % 8 === enemy.beatPhase % 8) {
      enemy.attackCooldown = 40;
      enemy.attackFrame = 30;
      if (dist < 80) damagePlayer(player, 1);
      else if (dist < 200 && Math.abs(player.y - enemy.y) < 60) damagePlayer(player, 1);
    }
  }
}

function updateBossV7(enemy: Enemy, player: Player, platforms: Platform[], beat: number, speed: number) {
  const phase = Math.floor(enemy.frame / 180) % 4;

  if (phase === 0) {
    bossChasePlayer(enemy, player, speed * 2.0);
    applyBossGravity(enemy, platforms);
  } else if (phase === 1) {
    if (enemy.teleportTimer > 0) {
      enemy.teleportTimer--;
      if (enemy.teleportTimer === 0) {
        enemy.x = player.x + (enemy.facingRight ? -120 : 120);
        enemy.y = player.y - 20;
        enemy.hitFlash = 15;
      }
    } else if (beat % 12 === 0) {
      enemy.teleportTimer = 15;
    }
    bossChasePlayer(enemy, player, speed);
    applyBossGravity(enemy, platforms);
  } else if (phase === 2) {
    bossChasePlayer(enemy, player, speed * 0.5);
    applyBossGravity(enemy, platforms);
    if (enemy.onGround && beat % 4 === 0 && enemy.attackCooldown === 0) {
      enemy.vy = -14;
      enemy.attackCooldown = 40;
    }
  } else {
    bossChasePlayer(enemy, player, speed);
    applyBossGravity(enemy, platforms);
  }

  if (enemy.attackCooldown === 0) {
    const dx = player.x - enemy.x;
    const dist = Math.sqrt(dx * dx + (player.y - enemy.y) ** 2);
    if (dist < 110 && beat % 4 === 0) {
      enemy.attackCooldown = 20;
      enemy.attackFrame = 30;
      damagePlayer(player, 1);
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
  const reach = enemy.type === 'boss' ? 50 : 30;
  return {
    x: enemy.facingRight ? enemy.x + enemy.width : enemy.x - reach,
    y: enemy.y,
    width: reach,
    height: enemy.height,
  };
}
