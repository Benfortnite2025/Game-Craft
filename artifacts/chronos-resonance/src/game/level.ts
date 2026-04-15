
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
  bossVariant?: number;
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
  name: string;
  bgColor: string;
  platColor: string;
}

export function createLevel(levelNum: number): Level {
  const W = 3840;
  const H = 720;

  if (levelNum === 1) {
    return {
      width: W, height: H, name: 'DOWNTOWN', bgColor: '#050510', platColor: '#112244',
      spawnX: 60, spawnY: 620,
      platforms: [
        { x: 0, y: 680, width: W, height: 40 },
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
        { x: 3680, y: 300, width: 160, height: 20 },
        { x: 500, y: 200, width: 200, height: 20, oneWay: true },
        { x: 2800, y: 140, width: 240, height: 20, oneWay: true },
        { x: 3400, y: 200, width: 400, height: 20 },
      ],
      enemySpawns: [
        { type: 'drone', x: 450, y: 390 },
        { type: 'drone', x: 700, y: 320 },
        { type: 'blade', x: 1200, y: 390 },
        { type: 'drone', x: 1500, y: 450 },
        { type: 'blade', x: 1750, y: 330 },
        { type: 'drone', x: 2500, y: 450 },
        { type: 'blade', x: 2750, y: 330 },
        { type: 'boss', x: 3700, y: 240, bossVariant: 1 },
      ],
      shards: [
        { x: 390, y: 390, collected: false }, { x: 640, y: 330, collected: false },
        { x: 880, y: 270, collected: false }, { x: 1120, y: 390, collected: false },
        { x: 1420, y: 450, collected: false }, { x: 1680, y: 330, collected: false },
        { x: 1940, y: 270, collected: false }, { x: 2160, y: 390, collected: false },
        { x: 2400, y: 450, collected: false }, { x: 2680, y: 330, collected: false },
        { x: 2920, y: 250, collected: false }, { x: 3160, y: 370, collected: false },
        { x: 3400, y: 450, collected: false }, { x: 3700, y: 270, collected: false },
      ],
    };
  }

  if (levelNum === 2) {
    return {
      width: W, height: H, name: 'NEON DISTRICT', bgColor: '#080518', platColor: '#221133',
      spawnX: 60, spawnY: 620,
      platforms: [
        { x: 0, y: 680, width: W, height: 40 },
        { x: 0, y: 560, width: 200, height: 20 },
        { x: 260, y: 480, width: 160, height: 20, oneWay: true },
        { x: 480, y: 400, width: 140, height: 20 },
        { x: 680, y: 320, width: 160, height: 20, oneWay: true },
        { x: 900, y: 240, width: 160, height: 20 },
        { x: 1120, y: 320, width: 200, height: 20 },
        { x: 1380, y: 400, width: 180, height: 20, oneWay: true },
        { x: 1620, y: 320, width: 200, height: 20 },
        { x: 1880, y: 240, width: 200, height: 20 },
        { x: 2140, y: 340, width: 160, height: 20 },
        { x: 2360, y: 440, width: 180, height: 20, oneWay: true },
        { x: 2600, y: 360, width: 200, height: 20 },
        { x: 2860, y: 280, width: 200, height: 20 },
        { x: 3100, y: 200, width: 160, height: 20 },
        { x: 3320, y: 300, width: 200, height: 20 },
        { x: 3580, y: 200, width: 260, height: 20 },
        { x: 200, y: 180, width: 160, height: 20, oneWay: true },
        { x: 700, y: 120, width: 200, height: 20, oneWay: true },
        { x: 1900, y: 120, width: 200, height: 20, oneWay: true },
      ],
      enemySpawns: [
        { type: 'drone', x: 300, y: 440 },
        { type: 'drone', x: 500, y: 360 },
        { type: 'blade', x: 900, y: 200 },
        { type: 'drone', x: 1150, y: 280 },
        { type: 'blade', x: 1650, y: 280 },
        { type: 'drone', x: 1900, y: 200 },
        { type: 'blade', x: 2600, y: 320 },
        { type: 'drone', x: 2880, y: 240 },
        { type: 'blade', x: 3120, y: 160 },
        { type: 'boss', x: 3650, y: 140, bossVariant: 2 },
      ],
      shards: [
        { x: 280, y: 450, collected: false }, { x: 500, y: 370, collected: false },
        { x: 700, y: 90, collected: false }, { x: 920, y: 210, collected: false },
        { x: 1140, y: 290, collected: false }, { x: 1640, y: 290, collected: false },
        { x: 1900, y: 90, collected: false }, { x: 2160, y: 310, collected: false },
        { x: 2620, y: 330, collected: false }, { x: 2880, y: 250, collected: false },
        { x: 3120, y: 170, collected: false }, { x: 3340, y: 270, collected: false },
        { x: 3600, y: 170, collected: false },
      ],
    };
  }

  if (levelNum === 3) {
    return {
      width: W, height: H, name: 'INDUSTRIAL ZONE', bgColor: '#060508', platColor: '#1a1208',
      spawnX: 60, spawnY: 620,
      platforms: [
        { x: 0, y: 680, width: W, height: 40 },
        { x: 0, y: 540, width: 400, height: 20 },
        { x: 0, y: 400, width: 200, height: 20 },
        { x: 240, y: 320, width: 300, height: 20 },
        { x: 580, y: 540, width: 400, height: 20 },
        { x: 640, y: 400, width: 200, height: 20 },
        { x: 900, y: 300, width: 280, height: 20 },
        { x: 1240, y: 200, width: 200, height: 20 },
        { x: 1500, y: 340, width: 200, height: 20 },
        { x: 1760, y: 460, width: 240, height: 20 },
        { x: 2060, y: 340, width: 200, height: 20 },
        { x: 2320, y: 220, width: 200, height: 20 },
        { x: 2580, y: 360, width: 260, height: 20 },
        { x: 2900, y: 460, width: 200, height: 20 },
        { x: 3160, y: 340, width: 220, height: 20 },
        { x: 3440, y: 220, width: 200, height: 20 },
        { x: 3700, y: 360, width: 140, height: 20 },
        { x: 0, y: 240, width: 180, height: 20, oneWay: true },
        { x: 1240, y: 120, width: 200, height: 20, oneWay: true },
        { x: 2320, y: 120, width: 200, height: 20, oneWay: true },
        { x: 3440, y: 120, width: 200, height: 20, oneWay: true },
      ],
      enemySpawns: [
        { type: 'blade', x: 280, y: 280 },
        { type: 'drone', x: 660, y: 360 },
        { type: 'blade', x: 960, y: 260 },
        { type: 'drone', x: 1260, y: 160 },
        { type: 'blade', x: 1520, y: 300 },
        { type: 'drone', x: 1780, y: 420 },
        { type: 'blade', x: 2080, y: 300 },
        { type: 'drone', x: 2340, y: 180 },
        { type: 'blade', x: 2600, y: 320 },
        { type: 'drone', x: 2920, y: 420 },
        { type: 'boss', x: 3700, y: 300, bossVariant: 3 },
      ],
      shards: [
        { x: 260, y: 290, collected: false }, { x: 660, y: 370, collected: false },
        { x: 920, y: 270, collected: false }, { x: 1260, y: 90, collected: false },
        { x: 1520, y: 310, collected: false }, { x: 1780, y: 430, collected: false },
        { x: 2080, y: 310, collected: false }, { x: 2340, y: 90, collected: false },
        { x: 2600, y: 330, collected: false }, { x: 2920, y: 430, collected: false },
        { x: 3160, y: 310, collected: false }, { x: 3460, y: 90, collected: false },
      ],
    };
  }

  if (levelNum === 4) {
    return {
      width: W, height: H, name: 'UNDERGROUND', bgColor: '#040205', platColor: '#160a22',
      spawnX: 60, spawnY: 620,
      platforms: [
        { x: 0, y: 680, width: W, height: 40 },
        { x: 0, y: 600, width: 600, height: 20 },
        { x: 660, y: 520, width: 300, height: 20 },
        { x: 1020, y: 440, width: 300, height: 20 },
        { x: 1380, y: 560, width: 300, height: 20 },
        { x: 1740, y: 480, width: 300, height: 20 },
        { x: 2100, y: 400, width: 300, height: 20 },
        { x: 2460, y: 520, width: 300, height: 20 },
        { x: 2820, y: 440, width: 300, height: 20 },
        { x: 3180, y: 360, width: 300, height: 20 },
        { x: 3540, y: 280, width: 300, height: 20 },
        { x: 200, y: 460, width: 200, height: 20, oneWay: true },
        { x: 600, y: 360, width: 200, height: 20, oneWay: true },
        { x: 1000, y: 280, width: 200, height: 20, oneWay: true },
        { x: 1400, y: 380, width: 200, height: 20, oneWay: true },
        { x: 1800, y: 300, width: 200, height: 20, oneWay: true },
        { x: 2200, y: 240, width: 200, height: 20, oneWay: true },
        { x: 2600, y: 360, width: 200, height: 20, oneWay: true },
        { x: 2960, y: 280, width: 200, height: 20, oneWay: true },
        { x: 3300, y: 200, width: 200, height: 20, oneWay: true },
        { x: 3600, y: 200, width: 240, height: 20 },
      ],
      enemySpawns: [
        { type: 'drone', x: 200, y: 560 },
        { type: 'blade', x: 700, y: 480 },
        { type: 'drone', x: 660, y: 320 },
        { type: 'blade', x: 1060, y: 400 },
        { type: 'drone', x: 1420, y: 520 },
        { type: 'blade', x: 1780, y: 440 },
        { type: 'drone', x: 1820, y: 260 },
        { type: 'blade', x: 2140, y: 360 },
        { type: 'drone', x: 2240, y: 200 },
        { type: 'blade', x: 2500, y: 480 },
        { type: 'drone', x: 2860, y: 400 },
        { type: 'blade', x: 3220, y: 320 },
        { type: 'boss', x: 3650, y: 220, bossVariant: 4 },
      ],
      shards: [
        { x: 220, y: 570, collected: false }, { x: 680, y: 490, collected: false },
        { x: 620, y: 330, collected: false }, { x: 1040, y: 410, collected: false },
        { x: 1420, y: 530, collected: false }, { x: 1820, y: 270, collected: false },
        { x: 2240, y: 210, collected: false }, { x: 2520, y: 490, collected: false },
        { x: 2860, y: 410, collected: false }, { x: 3220, y: 330, collected: false },
        { x: 3320, y: 170, collected: false }, { x: 3620, y: 170, collected: false },
      ],
    };
  }

  if (levelNum === 5) {
    return {
      width: W, height: H, name: 'SKYLINE', bgColor: '#010816', platColor: '#0a1a2a',
      spawnX: 60, spawnY: 200,
      platforms: [
        { x: 0, y: 680, width: W, height: 40 },
        { x: 0, y: 200, width: 240, height: 20 },
        { x: 300, y: 160, width: 160, height: 20, oneWay: true },
        { x: 520, y: 220, width: 180, height: 20 },
        { x: 760, y: 180, width: 160, height: 20, oneWay: true },
        { x: 980, y: 140, width: 200, height: 20 },
        { x: 1240, y: 200, width: 160, height: 20 },
        { x: 1460, y: 260, width: 200, height: 20, oneWay: true },
        { x: 1720, y: 180, width: 200, height: 20 },
        { x: 1980, y: 140, width: 160, height: 20 },
        { x: 2200, y: 220, width: 200, height: 20 },
        { x: 2460, y: 160, width: 180, height: 20, oneWay: true },
        { x: 2700, y: 240, width: 200, height: 20 },
        { x: 2960, y: 180, width: 160, height: 20 },
        { x: 3180, y: 140, width: 200, height: 20 },
        { x: 3440, y: 200, width: 160, height: 20 },
        { x: 3660, y: 160, width: 180, height: 20 },
        { x: 100, y: 400, width: 300, height: 20 },
        { x: 800, y: 380, width: 280, height: 20 },
        { x: 1500, y: 420, width: 300, height: 20 },
        { x: 2200, y: 400, width: 280, height: 20 },
        { x: 2900, y: 380, width: 300, height: 20 },
        { x: 3580, y: 360, width: 260, height: 20 },
      ],
      enemySpawns: [
        { type: 'drone', x: 320, y: 120 },
        { type: 'drone', x: 780, y: 140 },
        { type: 'blade', x: 1000, y: 100 },
        { type: 'drone', x: 1260, y: 160 },
        { type: 'blade', x: 1740, y: 140 },
        { type: 'drone', x: 2000, y: 100 },
        { type: 'blade', x: 2220, y: 180 },
        { type: 'drone', x: 2720, y: 200 },
        { type: 'blade', x: 2980, y: 140 },
        { type: 'drone', x: 3200, y: 100 },
        { type: 'blade', x: 3460, y: 160 },
        { type: 'boss', x: 3700, y: 100, bossVariant: 5 },
      ],
      shards: [
        { x: 320, y: 130, collected: false }, { x: 540, y: 190, collected: false },
        { x: 780, y: 150, collected: false }, { x: 1000, y: 110, collected: false },
        { x: 1260, y: 170, collected: false }, { x: 1480, y: 230, collected: false },
        { x: 1740, y: 150, collected: false }, { x: 2000, y: 110, collected: false },
        { x: 2220, y: 190, collected: false }, { x: 2480, y: 130, collected: false },
        { x: 2720, y: 210, collected: false }, { x: 2980, y: 150, collected: false },
        { x: 3200, y: 110, collected: false }, { x: 3460, y: 170, collected: false },
      ],
    };
  }

  if (levelNum === 6) {
    return {
      width: W, height: H, name: 'DATA CENTER', bgColor: '#030810', platColor: '#083018',
      spawnX: 60, spawnY: 620,
      platforms: [
        { x: 0, y: 680, width: W, height: 40 },
        { x: 0, y: 540, width: 280, height: 20 },
        { x: 340, y: 460, width: 280, height: 20 },
        { x: 680, y: 380, width: 280, height: 20 },
        { x: 1020, y: 300, width: 280, height: 20 },
        { x: 1360, y: 380, width: 280, height: 20 },
        { x: 1700, y: 300, width: 280, height: 20 },
        { x: 2040, y: 220, width: 280, height: 20 },
        { x: 2380, y: 300, width: 280, height: 20 },
        { x: 2720, y: 220, width: 280, height: 20 },
        { x: 3060, y: 300, width: 280, height: 20 },
        { x: 3400, y: 220, width: 280, height: 20 },
        { x: 3740, y: 300, width: 100, height: 20 },
        { x: 0, y: 360, width: 200, height: 20, oneWay: true },
        { x: 340, y: 280, width: 200, height: 20, oneWay: true },
        { x: 680, y: 200, width: 200, height: 20, oneWay: true },
        { x: 1360, y: 200, width: 200, height: 20, oneWay: true },
        { x: 2380, y: 140, width: 200, height: 20, oneWay: true },
        { x: 3060, y: 140, width: 200, height: 20, oneWay: true },
        { x: 1700, y: 140, width: 200, height: 20, oneWay: true },
      ],
      enemySpawns: [
        { type: 'blade', x: 360, y: 420 },
        { type: 'drone', x: 700, y: 340 },
        { type: 'blade', x: 1040, y: 260 },
        { type: 'drone', x: 700, y: 160 },
        { type: 'blade', x: 1380, y: 340 },
        { type: 'drone', x: 1380, y: 160 },
        { type: 'blade', x: 1720, y: 260 },
        { type: 'drone', x: 2060, y: 180 },
        { type: 'blade', x: 2400, y: 260 },
        { type: 'drone', x: 2400, y: 100 },
        { type: 'blade', x: 2740, y: 180 },
        { type: 'drone', x: 3080, y: 100 },
        { type: 'blade', x: 3420, y: 180 },
        { type: 'boss', x: 3760, y: 240, bossVariant: 6 },
      ],
      shards: [
        { x: 360, y: 430, collected: false }, { x: 700, y: 350, collected: false },
        { x: 700, y: 170, collected: false }, { x: 1040, y: 270, collected: false },
        { x: 1380, y: 350, collected: false }, { x: 1380, y: 170, collected: false },
        { x: 1720, y: 270, collected: false }, { x: 1720, y: 110, collected: false },
        { x: 2060, y: 190, collected: false }, { x: 2400, y: 270, collected: false },
        { x: 2400, y: 110, collected: false }, { x: 2740, y: 190, collected: false },
        { x: 3080, y: 110, collected: false }, { x: 3420, y: 190, collected: false },
      ],
    };
  }

  return {
    width: W, height: H, name: 'CHRONOS VOID', bgColor: '#000005', platColor: '#220011',
    spawnX: 60, spawnY: 300,
    platforms: [
      { x: 0, y: 680, width: W, height: 40 },
      { x: 0, y: 340, width: 320, height: 20 },
      { x: 380, y: 260, width: 200, height: 20, oneWay: true },
      { x: 640, y: 340, width: 200, height: 20 },
      { x: 900, y: 260, width: 200, height: 20, oneWay: true },
      { x: 1160, y: 180, width: 200, height: 20 },
      { x: 1420, y: 260, width: 200, height: 20, oneWay: true },
      { x: 1680, y: 180, width: 200, height: 20 },
      { x: 1940, y: 260, width: 200, height: 20 },
      { x: 2200, y: 180, width: 200, height: 20, oneWay: true },
      { x: 2460, y: 260, width: 200, height: 20 },
      { x: 2720, y: 180, width: 200, height: 20 },
      { x: 2980, y: 260, width: 200, height: 20, oneWay: true },
      { x: 3240, y: 180, width: 200, height: 20 },
      { x: 3500, y: 260, width: 180, height: 20 },
      { x: 3720, y: 180, width: 120, height: 20 },
      { x: 200, y: 500, width: 300, height: 20 },
      { x: 700, y: 520, width: 300, height: 20 },
      { x: 1200, y: 500, width: 300, height: 20 },
      { x: 1700, y: 520, width: 300, height: 20 },
      { x: 2200, y: 500, width: 300, height: 20 },
      { x: 2700, y: 520, width: 300, height: 20 },
      { x: 3200, y: 500, width: 300, height: 20 },
    ],
    enemySpawns: [
      { type: 'blade', x: 400, y: 220 },
      { type: 'drone', x: 660, y: 300 },
      { type: 'blade', x: 920, y: 220 },
      { type: 'drone', x: 1180, y: 140 },
      { type: 'blade', x: 1440, y: 220 },
      { type: 'drone', x: 1700, y: 140 },
      { type: 'blade', x: 1960, y: 220 },
      { type: 'drone', x: 2220, y: 140 },
      { type: 'blade', x: 2480, y: 220 },
      { type: 'drone', x: 2740, y: 140 },
      { type: 'blade', x: 3000, y: 220 },
      { type: 'drone', x: 3260, y: 140 },
      { type: 'blade', x: 3520, y: 220 },
      { type: 'boss', x: 3740, y: 120, bossVariant: 7 },
    ],
    shards: [
      { x: 400, y: 230, collected: false }, { x: 660, y: 310, collected: false },
      { x: 920, y: 230, collected: false }, { x: 1180, y: 150, collected: false },
      { x: 1440, y: 230, collected: false }, { x: 1700, y: 150, collected: false },
      { x: 1960, y: 230, collected: false }, { x: 2220, y: 150, collected: false },
      { x: 2480, y: 230, collected: false }, { x: 2740, y: 150, collected: false },
      { x: 3000, y: 230, collected: false }, { x: 3260, y: 150, collected: false },
      { x: 3520, y: 230, collected: false }, { x: 3740, y: 150, collected: false },
    ],
  };
}
