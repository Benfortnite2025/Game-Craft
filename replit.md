# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Chronos Resonance (`artifacts/chronos-resonance`)
- **Type**: React + Vite web app (game)
- **Preview path**: `/`
- **Description**: Cyber-Noir rhythmic action-platformer browser game
- **Tech**: HTML Canvas 2D, Web Audio API, React hooks, TypeScript

#### Game Architecture
- `src/game/audio.ts` — Web Audio API synthesizer, dynamic beat clock (140 BPM), stem layers
- `src/game/level.ts` — Level data: platforms, enemy spawns, shard positions
- `src/game/player.ts` — Player state, AABB physics, coyote time, 3-frame input buffer, grapple hook
- `src/game/enemies.ts` — Beat Drone and Tempo Blade enemy types, boss, beat-synced AI
- `src/game/renderer.ts` — Canvas rendering: city background, platforms, enemies, player, HUD, all screens
- `src/game/engine.ts` — Game loop, collision detection, state management, victory/gameover logic
- `src/pages/Game.tsx` — Main React component mounting canvas, screen management

#### Game Features
- Beat-synced combat at 140 BPM (on-beat attacks do 2x damage)
- Dynamic difficulty: faster enemies at 10+ perfect hits
- Input buffer: 3-frame jump/attack buffering
- AABB deterministic collision (no physics engine)
- Resonance meter → Flow State (5 sec power-up)
- Grapple hook (E key)
- Adaptive audio: hi-hat layer unlocks at 10+ perfect hits
- Full screens: Menu, Game, Game Over, Victory

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
