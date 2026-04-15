
import { Platform } from './level';

export interface InputBuffer {
  jump: boolean;
  attack: boolean;
  grapple: boolean;
  frame: number;
}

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
  grappling: boolean;
  grappleX: number;
  grappleY: number;
  grappleActive: boolean;
  resonanceMeter: number;
  flowState: boolean;
  flowTimer: number;
  perfectHits: number;
  failCount: number;
  score: number;
  onBeatMultiplier: number;
  dead: boolean;
  inputBuffer: InputBuffer[];
  frame: number;
}

export const GRAVITY = 0.5;
export const JUMP_FORCE = -12;
export const MOVE_SPEED = 4;
export const MAX_FALL_SPEED = 14;
export const COYOTE_MAX = 5;
export const JUMP_BUFFER_MAX = 8;
export const GRAPPLE_SPEED = 8;
export const FLOW_DURATION = 300;
export const ATTACK_DURATION = 12;
export const ATTACK_COOLDOWN = 20;
export const INVINCIBILITY_MAX = 90;

export function createPlayer(x: number, y: number, score = 0, perfectHits = 0): Player {
  return {
    x, y,
    vx: 0, vy: 0,
    width: 20, height: 30,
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
    grappling: false,
    grappleX: 0, grappleY: 0,
    grappleActive: false,
    resonanceMeter: 0,
    flowState: false,
    flowTimer: 0,
    perfectHits,
    failCount: 0,
    score,
    onBeatMultiplier: 1,
    dead: false,
    inputBuffer: [],
    frame: 0,
  };
}

export interface Keys {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  attack: boolean;
  grapple: boolean;
  jumpPressed: boolean;
  attackPressed: boolean;
  grapplePressed: boolean;
}

export function updatePlayer(
  player: Player,
  keys: Keys,
  platforms: Platform[],
  dt: number,
  beatOngoing: boolean,
  isOnBeat: boolean
) {
  player.frame++;

  const speed = player.flowState ? MOVE_SPEED * 1.3 : MOVE_SPEED;

  if (keys.left) {
    player.vx = -speed;
    player.facingRight = false;
  } else if (keys.right) {
    player.vx = speed;
    player.facingRight = true;
  } else {
    player.vx *= 0.7;
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
  }

  if (player.grappleActive) {
    const dx = player.grappleX - (player.x + player.width / 2);
    const dy = player.grappleY - (player.y + player.height / 2);
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 10) {
      player.grappleActive = false;
      player.grappling = false;
    } else {
      player.vx += (dx / dist) * GRAPPLE_SPEED * 0.1;
      player.vy += (dy / dist) * GRAPPLE_SPEED * 0.1;
    }
  }

  const wasOnGround = player.onGround;
  if (wasOnGround) {
    player.coyoteFrames = COYOTE_MAX;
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
    } else if (player.hasDoubleJump && !player.doubleJumpUsed && keys.jumpPressed) {
      player.vy = JUMP_FORCE * 0.85;
      player.doubleJumpUsed = true;
      player.jumpBufferFrames = 0;
    }
  }
  if (player.jumpBufferFrames > 0) player.jumpBufferFrames--;

  if (keys.grapplePressed && !player.grappleActive && !player.grappling) {
    player.grappleActive = true;
    player.grappling = true;
    const grappleDX = player.facingRight ? 200 : -200;
    player.grappleX = player.x + player.width / 2 + grappleDX;
    player.grappleY = player.y - 150;
  }

  if (!player.grappleActive) {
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
      const playerTop = player.y;
      const platTop = plat.y;

      if (plat.oneWay) {
        if (!keys.down && player.vy >= 0 && playerBottom - player.vy <= platTop + 2) {
          player.y = platTop - player.height;
          player.vy = 0;
          player.onGround = true;
          player.doubleJumpUsed = false;
          player.grappleActive = false;
          player.grappling = false;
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
          player.grappleActive = false;
          player.grappling = false;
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

  if (player.y > 800) {
    player.hp = 0;
    player.dead = true;
  }

  if (player.attackCooldown > 0) player.attackCooldown--;
  if (player.attackFrame > 0) player.attackFrame--;

  if (keys.attackPressed && player.attackCooldown === 0) {
    player.attackFrame = ATTACK_DURATION;
    player.attackCooldown = ATTACK_COOLDOWN;
    if (isOnBeat || player.flowState) {
      player.onBeatMultiplier = 2;
      player.score += 10;
      player.perfectHits++;
    } else {
      player.onBeatMultiplier = 1;
      player.failCount++;
    }
  }

  if (player.flowState) {
    player.flowTimer--;
    if (player.flowTimer <= 0) {
      player.flowState = false;
    }
  }

  if (player.resonanceMeter >= 100 && !player.flowState) {
    player.flowState = true;
    player.flowTimer = FLOW_DURATION;
    player.resonanceMeter = 0;
  }

  if (player.invincibilityFrames > 0) player.invincibilityFrames--;
}

export function getAttackBox(player: Player): { x: number; y: number; width: number; height: number } | null {
  if (player.attackFrame <= 0) return null;
  const reach = 40;
  return {
    x: player.facingRight ? player.x + player.width : player.x - reach,
    y: player.y + 5,
    width: reach,
    height: player.height - 10,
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
  if (player.hp <= 0) {
    player.dead = true;
  }
}
