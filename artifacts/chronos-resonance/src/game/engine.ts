
import { Player, Keys, updatePlayer, getAttackBox, damagePlayer, createPlayer } from './player';
import { Enemy, createEnemy, updateEnemies, damageEnemy, getEnemyAttackBox } from './enemies';
import { Level, Shard, createLevel } from './level';
import { Camera, updateCamera, renderGame, renderHUD, renderLevelComplete } from './renderer';
import {
  startBeatClock,
  playAttack,
  playHit,
  playEnemyDeath,
  playShardCollect,
  playFlowStart,
  updatePerformance,
  setHihatActive,
  onBeat,
} from './audio';

export interface GameState {
  player: Player;
  enemies: Enemy[];
  level: Level;
  shards: Shard[];
  camera: Camera;
  beat: number;
  beatPulse: number;
  isOnBeat: boolean;
  onBeatWindow: number;
  diffMult: number;
  frame: number;
  gameOver: boolean;
  victory: boolean;
  currentLevel: number;
  levelComplete: boolean;
  levelCompleteTimer: number;
}

export function createGameState(levelNum: number, score = 0, perfectHits = 0): GameState {
  const level = createLevel(levelNum);
  const player = createPlayer(level.spawnX, level.spawnY, score, perfectHits);
  const enemies = level.enemySpawns.map((s) =>
    createEnemy(s.type, s.x, s.y, 1, s.bossVariant ?? 1)
  );
  const shards: Shard[] = level.shards.map((s) => ({ ...s }));

  return {
    player,
    enemies,
    level,
    shards,
    camera: { x: 0, y: 0 },
    beat: 0,
    beatPulse: 0,
    isOnBeat: false,
    onBeatWindow: 0,
    diffMult: 1 + (levelNum - 1) * 0.1,
    frame: 0,
    gameOver: false,
    victory: false,
    currentLevel: levelNum,
    levelComplete: false,
    levelCompleteTimer: 0,
  };
}

export function initGameLoop(
  canvas: HTMLCanvasElement,
  onGameOver: () => void,
  onVictory: () => void,
  onLevelComplete: (nextLevel: number, score: number, perfectHits: number) => void,
  startLevel = 1,
  inheritScore = 0,
  inheritPerfectHits = 0
): {
  state: GameState;
  keys: Keys;
  stop: () => void;
} {
  const ctx = canvas.getContext('2d')!;
  const state = createGameState(startLevel, inheritScore, inheritPerfectHits);
  const keys: Keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    attack: false,
    grapple: false,
    jumpPressed: false,
    attackPressed: false,
    grapplePressed: false,
  };

  let rafId: number;
  let lastTime = performance.now();
  let stopBeat: (() => void) | null = null;

  stopBeat = startBeatClock();

  const removeBeatCb = onBeat((beatNum) => {
    state.beat = beatNum;
    state.beatPulse = 1.0;
    state.isOnBeat = true;
    state.onBeatWindow = 6;
  });

  function gameLoop(now: number) {
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    state.frame++;

    if (state.onBeatWindow > 0) {
      state.onBeatWindow--;
      state.isOnBeat = state.onBeatWindow > 0;
    }
    state.beatPulse = Math.max(0, state.beatPulse - 0.05);

    if (state.levelComplete) {
      state.levelCompleteTimer--;

      updateCamera(state.camera, state.player, canvas.width, canvas.height, state.level.width);
      renderGame(
        ctx,
        state.player,
        state.enemies,
        state.level,
        state.shards,
        state.camera,
        state.beat,
        state.beatPulse,
        state.frame,
        state.player.flowState
      );
      renderHUD(
        ctx,
        state.player,
        state.beat,
        state.beatPulse,
        state.frame,
        state.isOnBeat,
        state.player.perfectHits,
        state.diffMult,
        state.currentLevel
      );
      renderLevelComplete(ctx, state.currentLevel, state.player.score, state.frame);

      if (state.levelCompleteTimer <= 0) {
        const nextLevel = state.currentLevel + 1;
        onLevelComplete(nextLevel, state.player.score, state.player.perfectHits);
        return;
      }

      rafId = requestAnimationFrame(gameLoop);
      return;
    }

    const prevFlowState = state.player.flowState;
    const prevPerfectHits = state.player.perfectHits;

    updatePlayer(state.player, keys, state.level.platforms, dt, state.beatPulse > 0.5, state.isOnBeat);
    keys.jumpPressed = false;
    keys.attackPressed = false;
    keys.grapplePressed = false;

    if (!prevFlowState && state.player.flowState) {
      playFlowStart();
    }

    updatePerformance(state.player.perfectHits);
    setHihatActive(state.player.perfectHits > 10);

    const newPerfectHits = state.player.perfectHits - prevPerfectHits;
    if (newPerfectHits > 0) {
      if (state.player.perfectHits % 10 === 0) {
        state.diffMult = Math.min(2.0, state.diffMult + 0.1);
      }
    }
    if (state.player.failCount > 0 && state.player.failCount % 5 === 0) {
      state.diffMult = Math.max(0.7, state.diffMult - 0.05);
    }

    updateEnemies(state.enemies, state.player, state.level.platforms, state.beat, state.diffMult);

    const attackBox = getAttackBox(state.player);
    if (attackBox) {
      let justAttacked = false;
      for (const enemy of state.enemies) {
        if (!enemy.alive) continue;
        if (collideAABB(attackBox, enemy)) {
          const killed = damageEnemy(enemy, 25, state.isOnBeat || state.player.flowState);
          if (killed) {
            playEnemyDeath();
            state.player.score += enemy.type === 'boss' ? 500 : enemy.type === 'blade' ? 200 : 100;
            state.player.resonanceMeter = Math.min(100, state.player.resonanceMeter + 20);
          }
          justAttacked = true;
        }
      }
      if (justAttacked) playAttack(state.isOnBeat || state.player.flowState);
    }

    for (const enemy of state.enemies) {
      if (!enemy.alive) continue;
      const eatk = getEnemyAttackBox(enemy);
      if (eatk && collideAABB(eatk, state.player)) {
        damagePlayer(state.player, 1);
        if (state.player.invincibilityFrames === 90) playHit();
      }
    }

    for (const shard of state.shards) {
      if (shard.collected) continue;
      if (
        state.player.x < shard.x + 10 &&
        state.player.x + state.player.width > shard.x - 10 &&
        state.player.y < shard.y + 10 &&
        state.player.y + state.player.height > shard.y - 10
      ) {
        shard.collected = true;
        playShardCollect();
        state.player.resonanceMeter = Math.min(100, state.player.resonanceMeter + 8);
        state.player.score += 50;
      }
    }

    const bossEnemy = state.enemies.find((e) => e.type === 'boss');
    if (bossEnemy && !bossEnemy.alive && !state.levelComplete) {
      if (state.currentLevel >= 7) {
        state.victory = true;
        onVictory();
      } else {
        state.levelComplete = true;
        state.levelCompleteTimer = 180;
      }
    }

    if (state.player.dead && !state.levelComplete) {
      state.gameOver = true;
      onGameOver();
    }

    updateCamera(state.camera, state.player, canvas.width, canvas.height, state.level.width);

    renderGame(
      ctx,
      state.player,
      state.enemies,
      state.level,
      state.shards,
      state.camera,
      state.beat,
      state.beatPulse,
      state.frame,
      state.player.flowState
    );

    renderHUD(
      ctx,
      state.player,
      state.beat,
      state.beatPulse,
      state.frame,
      state.isOnBeat,
      state.player.perfectHits,
      state.diffMult,
      state.currentLevel
    );

    rafId = requestAnimationFrame(gameLoop);
  }

  rafId = requestAnimationFrame(gameLoop);

  return {
    state,
    keys,
    stop: () => {
      cancelAnimationFrame(rafId);
      if (stopBeat) stopBeat();
      removeBeatCb();
    },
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
