
import { Platform } from './level';

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  onGround: boolean;
  coyoteFrames: number;
  jumpBufferFrames: number;
  hasDoubleJump: boolean;
  doubleJumpUsed: boolean;
  facingRight: boolean;
  attackCooldown: number;
  attackFrame: number;
  invincibilityFrames: number;
  dashFrames: number;
  dashCooldown: number;
  dashDirection: number;
  resonanceMeter: number;
  flowState: boolean;
  flowTimer: number;
  perfectHits: number;
  failCount: number;
  score: number;
  onBeatMultiplier: number;
  dead: boolean;
  frame: number;
  animState: 'idle' | 'run' | 'jump' | 'fall' | 'attack' | 'dash';
  footstepTimer: number;
  jumpSoundPlayed: boolean;
}

export interface Keys {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  attack: boolean;
  dash: boolean;
  jumpPressed: boolean;
  attackPressed: boolean;
  dashPressed: boolean;
}

export const GRAVITY = 0.45;
export const JUMP_FORCE = -13;
export const MOVE_SPEED = 5;
export const MAX_FALL_SPEED = 15;
export const COYOTE_MAX = 6;
export const JUMP_BUFFER_MAX = 10;
export const FLOW_DURATION = 300;
export const ATTACK_DURATION = 14;
export const ATTACK_COOLDOWN = 22;
export const INVINCIBILITY_MAX = 90;
export const DASH_DURATION = 10;
export const DASH_SPEED = 12;
export const DASH_COOLDOWN = 40;

export function createPlayer(x: number, y: number, score = 0, perfectHits = 0): Player {
  return {
    x, y,
    vx: 0, vy: 0,
    width: 20, height: 32,
    hp: 3, maxHp: 3,
    onGround: false,
    coyoteFrames: 0,
    jumpBufferFrames: 0,
    hasDoubleJump: true,
    doubleJumpUsed: false,
    facingRight: true,
    attackCooldown: 0,
    attackFrame: 0,
    invincibilityFrames: 0,
    dashFrames: 0,
    dashCooldown: 0,
    dashDirection: 1,
    resonanceMeter: 0,
    flowState: false,
    flowTimer: 0,
    perfectHits,
    failCount: 0,
    score,
    onBeatMultiplier: 1,
    dead: false,
    frame: 0,
    animState: 'idle',
    footstepTimer: 0,
    jumpSoundPlayed: false,
  };
}

export function updatePlayer(
  player: Player,
  keys: Keys,
  platforms: Platform[],
  dt: number,
  beatOngoing: boolean,
  isOnBeat: boolean,
  onFootstep: () => void,
  onJumpSound: () => void,
  onDashSound: () => void,
) {
  player.frame++;

  const isDashing = player.dashFrames > 0;

  if (player.attackCooldown > 0) player.attackCooldown--;
  if (player.attackFrame > 0) player.attackFrame--;
  if (player.dashCooldown > 0) player.dashCooldown--;

  if (player.dashFrames > 0) {
    player.dashFrames--;
    player.vx = player.dashDirection * DASH_SPEED * (player.flowState ? 1.3 : 1);
    player.vy *= 0.5;
    player.animState = 'dash';
  } else if (!isDashing) {
    const accel = player.onGround ? 0.85 : 0.5;
    const targetSpeed = (player.flowState ? MOVE_SPEED * 1.3 : MOVE_SPEED);

    if (keys.left) {
      player.vx += (-targetSpeed - player.vx) * accel;
      player.facingRight = false;
    } else if (keys.right) {
      player.vx += (targetSpeed - player.vx) * accel;
      player.facingRight = true;
    } else {
      const friction = player.onGround ? 0.75 : 0.92;
      player.vx *= friction;
      if (Math.abs(player.vx) < 0.2) player.vx = 0;
    }

    if (keys.attackPressed && player.attackCooldown === 0) {
      player.attackFrame = ATTACK_DURATION;
      player.attackCooldown = ATTACK_COOLDOWN;
      player.onBeatMultiplier = isOnBeat ? 2 : 1;
      if (isOnBeat) player.perfectHits++;
      else player.failCount++;
      player.animState = 'attack';
    }

    if (keys.dashPressed && player.dashCooldown === 0) {
      player.dashFrames = DASH_DURATION;
      player.dashCooldown = DASH_COOLDOWN;
      player.dashDirection = player.facingRight ? 1 : -1;
      player.invincibilityFrames = Math.max(player.invincibilityFrames, DASH_DURATION + 4);
      onDashSound();
    }
  }

  const wasOnGround = player.onGround;
  if (wasOnGround) {
    player.coyoteFrames = COYOTE_MAX;
    player.jumpSoundPlayed = false;
  } else if (player.coyoteFrames > 0) {
    player.coyoteFrames--;
  }

  if (keys.jumpPressed || player.jumpBufferFrames > 0) {
    if (keys.jumpPressed) player.jumpBufferFrames = JUMP_BUFFER_MAX;
    if (player.coyoteFrames > 0) {
      player.vy = JUMP_FORCE;
      player.coyoteFrames = 0;
      player.jumpBufferFrames = 0;
      player.doubleJumpUsed = false;
      if (!player.jumpSoundPlayed) { onJumpSound(); player.jumpSoundPlayed = true; }
    } else if (player.hasDoubleJump && !player.doubleJumpUsed && keys.jumpPressed) {
      player.vy = JUMP_FORCE * 0.9;
      player.doubleJumpUsed = true;
      player.jumpBufferFrames = 0;
      onJumpSound();
    }
  }
  if (player.jumpBufferFrames > 0) player.jumpBufferFrames--;

  if (!isDashing) {
    player.vy += GRAVITY;
    if (player.vy > MAX_FALL_SPEED) player.vy = MAX_FALL_SPEED;
  }

  player.x += player.vx;
  player.x = Math.max(0, player.x);
  player.y += player.vy;

  player.onGround = false;
  for (const plat of platforms) {
    if (collideAABB(player, plat)) {
      const playerBottom = player.y + player.height;
      const platTop = plat.y;

      if (plat.oneWay) {
        if (!keys.down && player.vy >= 0 && playerBottom - player.vy <= platTop + 4) {
          player.y = platTop - player.height;
          player.vy = 0;
          player.onGround = true;
          player.doubleJumpUsed = false;
        }
      } else {
        const overlapLeft = (player.x + player.width) - plat.x;
        const overlapRight = (plat.x + plat.width) - player.x;
        const overlapTop = (player.y + player.height) - plat.y;
        const overlapBottom = (plat.y + plat.height) - player.y;
        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

        if (minOverlap === overlapTop && player.vy >= 0) {
          player.y = plat.y - player.height;
          player.vy = 0;
          player.onGround = true;
          player.doubleJumpUsed = false;
        } else if (minOverlap === overlapBottom && player.vy < 0) {
          player.y = plat.y + plat.height;
          player.vy = 0;
        } else if (minOverlap === overlapLeft) {
          player.x = plat.x - player.width;
          player.vx = 0;
        } else if (minOverlap === overlapRight) {
          player.x = plat.x + plat.width;
          player.vx = 0;
        }
      }
    }
  }

  if (player.invincibilityFrames > 0) player.invincibilityFrames--;

  if (player.flowState) {
    player.flowTimer--;
    if (player.flowTimer <= 0) player.flowState = false;
  }
  if (player.resonanceMeter >= 100 && !player.flowState) {
    player.flowState = true;
    player.flowTimer = FLOW_DURATION;
    player.resonanceMeter = 0;
  }

  const moving = Math.abs(player.vx) > 0.5;

  if (player.attackFrame > 0) {
    player.animState = 'attack';
  } else if (player.dashFrames > 0) {
    player.animState = 'dash';
  } else if (!player.onGround) {
    player.animState = player.vy < 0 ? 'jump' : 'fall';
  } else if (moving) {
    player.animState = 'run';
  } else {
    player.animState = 'idle';
  }

  if (player.onGround && moving) {
    player.footstepTimer++;
    if (player.footstepTimer % 16 === 0) onFootstep();
  } else {
    player.footstepTimer = 0;
  }
}

export function getAttackBox(player: Player): { x: number; y: number; width: number; height: number } | null {
  if (player.attackFrame <= 0) return null;
  const reach = 44;
  return {
    x: player.x - reach,
    y: player.y + 6,
    width: player.width + reach * 2,
    height: player.height - 12,
  };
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

export function damagePlayer(player: Player, _amount: number) {
  if (player.invincibilityFrames > 0) return;
  player.hp = Math.max(0, player.hp - 1);
  player.invincibilityFrames = INVINCIBILITY_MAX;
  if (player.hp <= 0) player.dead = true;
}
