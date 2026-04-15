
export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  oneWay?: boolean;
}

export interface EnemySpawn {
  type: 'drone' | 'blade' | 'boss';
  x: number;
  y: number;
}

export interface Shard {
  x: number;
  y: number;
  collected: boolean;
}

export interface Level {
  width: number;
  height: number;
  platforms: Platform[];
  enemySpawns: EnemySpawn[];
  shards: Shard[];
  spawnX: number;
  spawnY: number;
}

export function createLevel(): Level {
  const W = 3840;
  const H = 720;

  const platforms: Platform[] = [
    { x: 0, y: 680, width: 3840, height: 40 },

    { x: 0, y: 480, width: 300, height: 20 },
    { x: 360, y: 420, width: 200, height: 20 },
    { x: 620, y: 360, width: 180, height: 20, oneWay: true },
    { x: 860, y: 300, width: 200, height: 20 },
    { x: 1100, y: 420, width: 240, height: 20 },
    { x: 1400, y: 480, width: 200, height: 20 },
    { x: 1650, y: 360, width: 220, height: 20 },
    { x: 1920, y: 300, width: 180, height: 20, oneWay: true },
    { x: 2140, y: 420, width: 200, height: 20 },
    { x: 2380, y: 480, width: 240, height: 20 },
    { x: 2660, y: 360, width: 200, height: 20 },
    { x: 2900, y: 280, width: 220, height: 20 },
    { x: 3140, y: 400, width: 200, height: 20 },
    { x: 3380, y: 480, width: 280, height: 20 },
    { x: 3680, y: 340, width: 160, height: 20 },

    { x: 500, y: 200, width: 200, height: 20, oneWay: true },
    { x: 900, y: 150, width: 200, height: 20, oneWay: true },
    { x: 1600, y: 180, width: 220, height: 20, oneWay: true },
    { x: 2200, y: 160, width: 200, height: 20, oneWay: true },
    { x: 2800, y: 140, width: 240, height: 20, oneWay: true },

    { x: 3400, y: 200, width: 400, height: 20 },
    { x: 3600, y: 520, width: 240, height: 20 },
  ];

  const enemySpawns: EnemySpawn[] = [
    { type: 'drone', x: 450, y: 390 },
    { type: 'drone', x: 700, y: 320 },
    { type: 'blade', x: 1200, y: 390 },
    { type: 'drone', x: 1500, y: 450 },
    { type: 'blade', x: 1750, y: 330 },
    { type: 'drone', x: 2050, y: 270 },
    { type: 'blade', x: 2250, y: 390 },
    { type: 'drone', x: 2500, y: 450 },
    { type: 'blade', x: 2750, y: 330 },
    { type: 'drone', x: 3000, y: 250 },
    { type: 'blade', x: 3200, y: 370 },
    { type: 'drone', x: 3450, y: 450 },
    { type: 'boss', x: 3700, y: 280 },
  ];

  const shards: Shard[] = [
    { x: 390, y: 390, collected: false },
    { x: 640, y: 330, collected: false },
    { x: 880, y: 270, collected: false },
    { x: 1120, y: 390, collected: false },
    { x: 520, y: 170, collected: false },
    { x: 920, y: 120, collected: false },
    { x: 1420, y: 450, collected: false },
    { x: 1680, y: 330, collected: false },
    { x: 1620, y: 150, collected: false },
    { x: 1940, y: 270, collected: false },
    { x: 2160, y: 390, collected: false },
    { x: 2220, y: 130, collected: false },
    { x: 2400, y: 450, collected: false },
    { x: 2680, y: 330, collected: false },
    { x: 2820, y: 110, collected: false },
    { x: 2920, y: 250, collected: false },
    { x: 3160, y: 370, collected: false },
    { x: 3400, y: 450, collected: false },
    { x: 3420, y: 170, collected: false },
    { x: 3700, y: 310, collected: false },
  ];

  return {
    width: W,
    height: H,
    platforms,
    enemySpawns,
    shards,
    spawnX: 60,
    spawnY: 620,
  };
}
