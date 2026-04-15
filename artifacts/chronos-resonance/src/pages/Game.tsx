
import { useEffect, useRef, useState, useCallback } from 'react';
import { initGameLoop } from '../game/engine';
import { renderMenu as doRenderMenu, renderGameOver as doRenderGameOver, renderVictory as doRenderVictory } from '../game/renderer';
import { getAudioContext, onBeat, startBeatClock } from '../game/audio';

type Screen = 'menu' | 'game' | 'gameover' | 'victory';

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [screen, setScreen] = useState<Screen>('menu');
  const screenRef = useRef<Screen>('menu');
  const gameRef = useRef<ReturnType<typeof initGameLoop> | null>(null);
  const menuRafRef = useRef<number>(0);
  const menuFrameRef = useRef(0);
  const menuBeatRef = useRef(0);
  const menuBeatPulseRef = useRef(0);
  const finalScoreRef = useRef(0);
  const finalPerfectHitsRef = useRef(0);
  const beatClockStopRef = useRef<(() => void) | null>(null);

  function setScreenBoth(s: Screen) {
    screenRef.current = s;
    setScreen(s);
  }

  const startGame = useCallback((level = 1, score = 0, perfectHits = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    getAudioContext().resume();

    if (gameRef.current) {
      gameRef.current.stop();
      gameRef.current = null;
    }

    cancelAnimationFrame(menuRafRef.current);
    if (beatClockStopRef.current) {
      beatClockStopRef.current();
      beatClockStopRef.current = null;
    }

    setScreenBoth('game');

    const loop = initGameLoop(
      canvas,
      () => {
        if (gameRef.current) {
          finalScoreRef.current = gameRef.current.state.player.score;
          finalPerfectHitsRef.current = gameRef.current.state.player.perfectHits;
        }
        if (gameRef.current) {
          gameRef.current.stop();
          gameRef.current = null;
        }
        setScreenBoth('gameover');
      },
      () => {
        if (gameRef.current) {
          finalScoreRef.current = gameRef.current.state.player.score;
          finalPerfectHitsRef.current = gameRef.current.state.player.perfectHits;
        }
        if (gameRef.current) {
          gameRef.current.stop();
          gameRef.current = null;
        }
        setScreenBoth('victory');
      },
      (nextLevel, nextScore, nextPerfectHits) => {
        if (gameRef.current) {
          gameRef.current.stop();
          gameRef.current = null;
        }
        startGame(nextLevel, nextScore, nextPerfectHits);
      },
      level,
      score,
      perfectHits
    );
    gameRef.current = loop;
  }, []);

  const goToMenu = useCallback(() => {
    if (gameRef.current) {
      gameRef.current.stop();
      gameRef.current = null;
    }
    setScreenBoth('menu');
  }, []);

  const restartFromBeginning = useCallback(() => {
    startGame(1, 0, 0);
  }, [startGame]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const s = screenRef.current;

      if (s === 'menu') {
        if (e.key === 'Enter') startGame(1, 0, 0);
        return;
      }
      if (s === 'gameover') {
        if (e.key === 'Enter' || e.key === 'r' || e.key === 'R') restartFromBeginning();
        return;
      }
      if (s === 'victory') {
        if (e.key === 'Enter' || e.key === 'r' || e.key === 'R') restartFromBeginning();
        if (e.key === 'm' || e.key === 'M') goToMenu();
        return;
      }

      if (s === 'game' && gameRef.current) {
        const k = gameRef.current.keys;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') k.left = true;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') k.right = true;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
          k.up = true;
          k.jumpPressed = true;
        }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') k.down = true;
        if (e.key === 'f' || e.key === 'F') {
          k.attack = true;
          k.attackPressed = true;
        }
        if (e.key === 'e' || e.key === 'E') {
          k.grapple = true;
          k.grapplePressed = true;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (screenRef.current !== 'game' || !gameRef.current) return;
      const k = gameRef.current.keys;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') k.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') k.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') k.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') k.down = false;
      if (e.key === 'f' || e.key === 'F') k.attack = false;
      if (e.key === 'e' || e.key === 'E') k.grapple = false;
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startGame, goToMenu, restartFromBeginning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function resizeCanvas() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (screen === 'game') {
      cancelAnimationFrame(menuRafRef.current);
      return;
    }

    const stopBeat = startBeatClock();
    beatClockStopRef.current = stopBeat;

    const removeBeat = onBeat((_beat) => {
      menuBeatRef.current = _beat;
      menuBeatPulseRef.current = 1.0;
    });

    function menuLoop() {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      menuFrameRef.current++;
      menuBeatPulseRef.current = Math.max(0, menuBeatPulseRef.current - 0.04);

      const s = screenRef.current;
      if (s === 'menu') {
        doRenderMenu(ctx, menuFrameRef.current, menuBeatRef.current, menuBeatPulseRef.current);
      } else if (s === 'gameover') {
        doRenderGameOver(ctx, finalScoreRef.current, menuFrameRef.current);
      } else if (s === 'victory') {
        doRenderVictory(ctx, finalScoreRef.current, finalPerfectHitsRef.current, menuFrameRef.current);
      }

      menuRafRef.current = requestAnimationFrame(menuLoop);
    }

    menuRafRef.current = requestAnimationFrame(menuLoop);
    return () => {
      cancelAnimationFrame(menuRafRef.current);
      removeBeat();
      stopBeat();
      beatClockStopRef.current = null;
    };
  }, [screen]);

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#050510',
        position: 'relative',
        userSelect: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
        onClick={() => {
          getAudioContext().resume();
          const s = screenRef.current;
          if (s === 'menu') startGame(1, 0, 0);
          else if (s === 'gameover') restartFromBeginning();
          else if (s === 'victory') restartFromBeginning();
        }}
      />

      {screen === 'menu' && (
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'rgba(0, 200, 255, 0.4)',
            fontFamily: '"Share Tech Mono", monospace',
            fontSize: '12px',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          Clique ou pressione ENTER para iniciar
        </div>
      )}
    </div>
  );
}
