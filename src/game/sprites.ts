import type { BiomeId, SkinId } from './types';
import { getSkinById } from './storage';

const TILE_SIZE = 16;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function drawMatrix(
  matrix: string[],
  palette: Record<string, string>,
  outlineColor?: string
): HTMLCanvasElement {
  const h = matrix.length;
  const w = matrix[0].length;
  const [canvas, ctx] = createCanvas(w, h);

  if (outlineColor) {
    ctx.fillStyle = outlineColor;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (matrix[y][x] === '.') continue;
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
        for (const [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && matrix[ny][nx] === '.') {
            ctx.fillRect(nx, ny, 1, 1);
          }
        }
      }
    }
  }

  for (let y = 0; y < h; y++) {
    const row = matrix[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || !palette[ch]) continue;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

// 18x20 Cryo-Ranger hero matrices (walk frames)
const HERO_FRAME_0 = [
  '..................',
  '......######......',
  '.....#MMLLMM#.....',
  '....#MLLWWLLM#....',
  '....#M#VVVV#M#....',
  '....#M#VKKV#M#....',
  '.....#MM##MM#.....',
  '....#DDMMMMDD#....',
  '...#DMMLLLLMMD#...',
  '...#DMLVCCVLMD#...',
  '...#DM#MMMM#MD#...',
  '...#DD#DMMB#DD#...',
  '....#.#DDDD#.#....',
  '......#DMMB#......',
  '......#D..D#......',
  '......#M..M#......',
  '......#D..D#......',
  '.....##D..D##.....',
  '..................',
  '..................',
];

const HERO_FRAME_1 = [
  '..................',
  '..................',
  '......######......',
  '.....#MMLLMM#.....',
  '....#MLLWWLLM#....',
  '....#M#VVVV#M#....',
  '....#M#VKKV#M#....',
  '.....#MM##MM#.....',
  '....#DDMMMMDD#....',
  '...#DMMLLLLMMD#...',
  '...#DMLVCCVLMD#...',
  '...#DM#MMMM#MD#...',
  '...#DD#DMMB#DD#...',
  '....#.#DDDD#.#....',
  '.....#DMM..D#.....',
  '.....#M#...#M#....',
  '....#D#.....#D#...',
  '....###.....###...',
  '..................',
  '..................',
];

// 16x14 Frost Slime
const SLIME_FRAME_0 = [
  '................',
  '................',
  '......####......',
  '....##LLLL##....',
  '...#LLWWWWLL#...',
  '..#LMMLMMMMML#..',
  '..#LMM#MMMM#L#..',
  '.#BMM#E#MM#E#B#.',
  '.#BMM###MM###B#.',
  '.#BBMMMMMMMMBB#.',
  '.#BBBDMMMMDBBB#.',
  '..##DDDDDDDD##..',
  '....########....',
  '................',
];

const SLIME_FRAME_1 = [
  '................',
  '.....######.....',
  '...##LLLLLL##...',
  '..#LLWWLLLLLL#..',
  '.#LMMLMMMMMML#..',
  '.#LMM#MMMMMM#L#.',
  '.#BMM#E#MM#E#B#.',
  '.#BMM###MM###B#.',
  '.#BBMMMMMMMMBB#.',
  '.#BBMMMMMMMMBB#.',
  '..#BBDMMMMDBB#..',
  '...##DDDDDD##...',
  '.....######.....',
  '................',
];

// 16x18 Void Phantom
const PHANTOM_FRAME_0 = [
  '................',
  '......####......',
  '....##PPPP##....',
  '...#PPLLLLPP#...',
  '..#PDDDDDDDDP#..',
  '..#DD#EEEE#DD#..',
  '..#D#EWWWW#DD#..',
  '..#DD#EEEE#DD#..',
  '..#PDDDDDDDDP#..',
  '...#PPMPPMMP#...',
  '..#PDDMMMMDDP#..',
  '.#PPDMMLLMMDDP#.',
  '.#P#DDMMMMDD#P#.',
  '..##.DD..DD.##..',
  '.....#D..D#.....',
  '....#P#..#P#....',
  '.....#....#.....',
  '................',
];

const PHANTOM_FRAME_1 = [
  '................',
  '......####......',
  '....##PPPP##....',
  '...#PPLLLLPP#...',
  '..#PDDDDDDDDP#..',
  '..#DD#EEEE#DD#..',
  '..#D#EWWWW#DD#..',
  '..#DD#EEEE#DD#..',
  '..#PDDDDDDDDP#..',
  '...#PPMPPMMP#...',
  '..#PDDMMMMDDP#..',
  '.#PPDMMLLMMDDP#.',
  '..#PDDMMMMDDP#..',
  '...#.D#..#D.#...',
  '....#D#..#D#....',
  '.....#....#.....',
  '................',
  '................',
];

// 18x18 Solar Sentinel
const SENTINEL_FRAME_0 = [
  '..................',
  '......##GG##......',
  '....##GWWWWG##....',
  '...#GBBGGGGGBG#...',
  '..#GBDDDDDDDDBG#..',
  '..#GD#GCCCCG#DG#..',
  '.#GB#GCOOOOCG#BG#.',
  '.#GG#GCOYYOCG#GG#.',
  '.#GB#GCOOOOCG#BG#.',
  '..#GD#GCCCCG#DG#..',
  '..#GBBBBBBBBBBG#..',
  '..#G#BBDGGDBB#G#..',
  '...#.#BDDDDD#.#...',
  '....#GBB..BBG#....',
  '....#GDD..DDG#....',
  '....###....###....',
  '..................',
  '..................',
];

const SENTINEL_FRAME_1 = [
  '..................',
  '......##GG##......',
  '....##GOOOOG##....',
  '...#GBBGGGGGBG#...',
  '..#GBDDDDDDDDBG#..',
  '..#GD#GYYYYG#DG#..',
  '.#GB#GCWWWWCG#BG#.',
  '.#GG#GCWWWWCG#GG#.',
  '.#GB#GCWWWWCG#BG#.',
  '..#GD#GYYYYG#DG#..',
  '..#GBBBBBBBBBBG#..',
  '..#G#BBDGGDBB#G#..',
  '...#.#BDDDDD#.#...',
  '.....#GB..BG#.....',
  '....#GDD..DDG#....',
  '....###....###....',
  '..................',
  '..................',
];

// 18x18 Cosmic Astral Drone
const DRONE_FRAME_0 = [
  '........##........',
  '.......#CC#.......',
  '...#..#CMMC#..#...',
  '..#M##CWWWWC##M#..',
  '.#MM#CDDDDDDC#MM#.',
  '..##CD#PPPP#DC##..',
  '...#CD#PWWP#DC#...',
  '.#M#CD#PWWP#DC#M#.',
  '#CM#CD#PPPP#DC#MC#',
  '.#M#CDDDDDDDDC#M#.',
  '...#CC#CCCC#CC#...',
  '..##.C#M##M#C.##..',
  '.#M#..##CC##..#M#.',
  '..#....#MM#....#..',
  '.......#CC#.......',
  '........##........',
  '..................',
  '..................',
];

const DRONE_FRAME_1 = [
  '........##........',
  '.......#PP#.......',
  '......#PWWP#......',
  '...###CMMMMC###...',
  '..#MMC#DDDD#CMM#..',
  '.#CM#D#CCCC#D#MC#.',
  '#CM#CD#CWWC#DC#MC#',
  '.#CM#D#CWWC#D#MC#.',
  '..#MMC#CCCC#CMM#..',
  '...###CDDDDC###...',
  '......#PMMP#......',
  '...#..#PPPP#..#...',
  '..#M#..####..#M#..',
  '...#...#CC#...#...',
  '.......#PP#.......',
  '........##........',
  '..................',
  '..................',
];

// 10x12 Cryogon crystal
const CRYOGON_FRAME = [
  '....##....',
  '...#WW#...',
  '..#WLLW#..',
  '.#WCCCCW#.',
  '.#LCCCCB#.',
  '.#LCCCCB#.',
  '.#LBBBBM#.',
  '..#BBBM#..',
  '...#BM#...',
  '....##....',
  '..........',
  '..........',
];

// 10x10 Med crystal (heart cell)
const MED_FRAME = [
  '..........',
  '..##..##..',
  '.#GG##GG#.',
  '#GWGGWGGW#',
  '#GGGGGGMG#',
  '.#GGMMMG#.',
  '..#GMMD#..',
  '...#DD#...',
  '....##....',
  '..........',
];

// Procedural 16x16 biome floor tiles (4 variants per biome)
function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildFloorTiles(biomeId: BiomeId): HTMLCanvasElement[] {
  const tiles: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    const [canvas, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
    const rand = seededRand(1000 + v * 317 + biomeId.charCodeAt(0) * 97);

    if (biomeId === 'glacier') {
      // Snowy ice tiles
      ctx.fillStyle = v % 2 === 0 ? '#183852' : '#1b3f5c';
      ctx.fillRect(0, 0, 16, 16);
      // Tile bevel highlights
      ctx.fillStyle = '#255378';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillStyle = '#122a3f';
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(15, 0, 1, 16);

      // Snow patches & ice glint
      for (let i = 0; i < 14; i++) {
        const px = 1 + Math.floor(rand() * 14);
        const py = 1 + Math.floor(rand() * 14);
        ctx.fillStyle = rand() > 0.45 ? '#2f6b94' : '#65a9d4';
        ctx.fillRect(px, py, rand() > 0.7 ? 2 : 1, 1);
      }
      if (v === 1) {
        // Subtle ice crack
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(3, 5, 3, 1);
        ctx.fillRect(6, 6, 2, 1);
        ctx.fillRect(8, 7, 1, 2);
      } else if (v === 2) {
        // Snow drift patch
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(4, 9, 4, 1);
        ctx.fillRect(5, 10, 2, 1);
      }
    } else if (biomeId === 'obsidian') {
      // Dark stone tiles with subtle rune engravings
      ctx.fillStyle = v % 2 === 0 ? '#1b1426' : '#1f172c';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#2d2240';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillStyle = '#110c19';
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(15, 0, 1, 16);

      for (let i = 0; i < 12; i++) {
        const px = 1 + Math.floor(rand() * 14);
        const py = 1 + Math.floor(rand() * 14);
        ctx.fillStyle = rand() > 0.5 ? '#281e38' : '#3a2a54';
        ctx.fillRect(px, py, 1, 1);
      }
      if (v === 1) {
        // Purple rune sigil
        ctx.fillStyle = '#7e22ce';
        ctx.fillRect(6, 4, 4, 1);
        ctx.fillRect(5, 5, 1, 4);
        ctx.fillRect(10, 5, 1, 4);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(7, 6, 2, 2);
      } else if (v === 3) {
        // Cracked obsidian seam
        ctx.fillStyle = '#581c87';
        ctx.fillRect(2, 10, 5, 1);
        ctx.fillRect(7, 11, 3, 1);
      }
    } else if (biomeId === 'solar') {
      // Volcanic gold/ember tiles
      ctx.fillStyle = v % 2 === 0 ? '#2b1610' : '#321912';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#4a2417';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillStyle = '#1b0d09';
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(15, 0, 1, 16);

      for (let i = 0; i < 14; i++) {
        const px = 1 + Math.floor(rand() * 14);
        const py = 1 + Math.floor(rand() * 14);
        ctx.fillStyle = rand() > 0.6 ? '#7c3419' : '#4a2013';
        ctx.fillRect(px, py, rand() > 0.75 ? 2 : 1, 1);
      }
      if (v === 2) {
        // Glowing ember crack
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(3, 6, 4, 1);
        ctx.fillRect(7, 7, 3, 1);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(5, 6, 2, 1);
      } else if (v === 1) {
        // Golden trim corner
        ctx.fillStyle = '#b45309';
        ctx.fillRect(2, 2, 3, 1);
        ctx.fillRect(2, 2, 1, 3);
      }
    } else {
      // Infinity Space starfield tiles
      ctx.fillStyle = v % 2 === 0 ? '#0d0c24' : '#100e2b';
      ctx.fillRect(0, 0, 16, 16);
      // Subtle astral grid border
      ctx.fillStyle = '#201b4d';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillStyle = '#08071a';
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(15, 0, 1, 16);

      // Tiny star specks
      for (let i = 0; i < 8; i++) {
        const px = 1 + Math.floor(rand() * 14);
        const py = 1 + Math.floor(rand() * 14);
        const roll = rand();
        ctx.fillStyle =
          roll > 0.85 ? '#f0abfc' : roll > 0.6 ? '#67e8f9' : '#4f46e5';
        ctx.fillRect(px, py, 1, 1);
      }
      if (v === 3) {
        // Cosmic cross glint
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(8, 6, 1, 3);
        ctx.fillRect(7, 7, 3, 1);
      }
    }

    tiles.push(canvas);
  }
  return tiles;
}

// Biome obstacles / props
function buildObstacleSprite(biomeId: BiomeId): HTMLCanvasElement {
  if (biomeId === 'glacier') {
    // Glowing frost crystal cluster
    const mat = [
      '.......##.......',
      '......#WW#......',
      '.....#WLLW#.....',
      '....#WLCCLW#....',
      '..##WLCWWCLW##..',
      '.#WWLCCCCCCLW#..',
      '.#LCLCCCCBCLW#..',
      '.#LCBBCCBBCCW#..',
      '.#LBBBCBBBCBW#..',
      '..#DBBBBBBBD#...',
      '.##DDBBBBDDD##..',
      '#WWDDMMMMMDDWW#.',
      '#LLLDDDDDDDDLL#.',
      '.###DDDDDDDD###.',
      '....########....',
      '................',
    ];
    return drawMatrix(mat, {
      '#': '#0c4a6e',
      W: '#f0f9ff',
      L: '#bae6fd',
      C: '#38bdf8',
      B: '#0284c7',
      D: '#075985',
      M: '#1e3a5f',
    });
  }

  if (biomeId === 'obsidian') {
    // Purple energy pillar
    const mat = [
      '.....######.....',
      '....#PPPPPP#....',
      '...#PPLLLLPP#...',
      '...#PDDDDDDP#...',
      '....#DMMMMD#....',
      '....#DMGGMD#....',
      '....#DGWWGD#....',
      '....#DMGGMD#....',
      '....#DMMMMD#....',
      '....#DGPPGD#....',
      '....#DMGGMD#....',
      '...#PDDDDDDP#...',
      '..#PPDDDDDDPP#..',
      '..#DDDDDDDDDD#..',
      '..############..',
      '................',
    ];
    return drawMatrix(mat, {
      '#': '#0f071c',
      P: '#6b21a8',
      L: '#a855f7',
      D: '#241838',
      M: '#3b2459',
      G: '#d8b4fe',
      W: '#faf5ff',
    });
  }

  if (biomeId === 'solar') {
    // Volcanic basalt vent with molten core
    const mat = [
      '....########....',
      '..##DDDDDDDD##..',
      '.#DDBBBBBBBBDD#.',
      '.#DBOOOOOOOOBD#.',
      '#DBOYYYYYYYYOBD#',
      '#DBOYWWWWWWYOBD#',
      '#DBOYWYYYYWYOBD#',
      '#DBOYYYYYYYYOBD#',
      '.#DBOOOOOOOOOB#.',
      '.#DDBBMMMMBBDD#.',
      '.#DDMMDDDDMMDD#.',
      '..#DDDDDDDDDD#..',
      '..#DDMMOOMMDD#..',
      '...##DDDDDD##...',
      '.....######.....',
      '................',
    ];
    return drawMatrix(mat, {
      '#': '#1c0a05',
      D: '#3b180e',
      B: '#5c2414',
      M: '#8a3418',
      O: '#ea580c',
      Y: '#facc15',
      W: '#fef9c3',
    });
  }

  // Infinity Space floating asteroid platform
  const mat = [
    '.....######.....',
    '...##MMMMMM##...',
    '..#MMLLLLLLMM#..',
    '.#MLDDDDDDDDLM#.',
    '.#MDDDCCCLLDDM#.',
    '#MDDCWWWWCCDDDM#',
    '#MDDDCCCCPDDM#..',
    '#MMDDDDPPDDDM#..',
    '.#MMDDPPPPDDM#..',
    '.#MMDDBBBBDDM#..',
    '..#MMBBBBBBM#...',
    '...#DD#CC#D#....',
    '....##.PP.##....',
    '.......CC.......',
    '................',
    '................',
  ];
  return drawMatrix(mat, {
    '#': '#09061a',
    M: '#312e81',
    L: '#6366f1',
    D: '#1e1b4b',
    B: '#151236',
    C: '#38bdf8',
    P: '#d946ef',
    W: '#f0abfc',
  });
}

export interface SpriteBank {
  heroBySkin: Record<SkinId, HTMLCanvasElement[]>;
  enemies: Record<BiomeId, HTMLCanvasElement[]>;
  enemiesElite: Record<BiomeId, HTMLCanvasElement[]>;
  floors: Record<BiomeId, HTMLCanvasElement[]>;
  obstacles: Record<BiomeId, HTMLCanvasElement>;
  cryogon: HTMLCanvasElement;
  medCell: HTMLCanvasElement;
}

let cachedBank: SpriteBank | null = null;

export function getSpriteBank(): SpriteBank {
  if (cachedBank) return cachedBank;

  const heroBySkin = {} as Record<SkinId, HTMLCanvasElement[]>;
  (
    ['cryo', 'glacier_paladin', 'void_phantom', 'solar_core', 'cosmic_infinity'] as SkinId[]
  ).forEach((skinId) => {
    const skin = getSkinById(skinId);
    const pal: Record<string, string> = {
      '#': '#050a14',
      D: skin.armorDark,
      M: skin.armorMid,
      L: skin.armorLight,
      B: skin.armorDark,
      V: skin.visor,
      K: '#ffffff',
      C: skin.bladeEdge,
      W: skin.bladeCore,
    };
    heroBySkin[skinId] = [drawMatrix(HERO_FRAME_0, pal), drawMatrix(HERO_FRAME_1, pal)];
  });

  const makeSlime = (elite: boolean) => {
    const pal = elite
      ? {
          '#': '#0f172a',
          L: '#e0f2fe',
          W: '#ffffff',
          M: '#0284c7',
          B: '#0369a1',
          D: '#082f49',
          E: '#facc15',
        }
      : {
          '#': '#082f49',
          L: '#7dd3fc',
          W: '#e0f2fe',
          M: '#0ea5e9',
          B: '#0284c7',
          D: '#0369a1',
          E: '#f0f9ff',
        };
    return [drawMatrix(SLIME_FRAME_0, pal), drawMatrix(SLIME_FRAME_1, pal)];
  };

  const makePhantom = (elite: boolean) => {
    const pal = elite
      ? {
          '#': '#090312',
          P: '#f43f5e',
          L: '#fda4af',
          D: '#1e1033',
          M: '#581c87',
          E: '#fde047',
          W: '#ffffff',
        }
      : {
          '#': '#0a0414',
          P: '#9333ea',
          L: '#d8b4fe',
          D: '#1c102e',
          M: '#4c1d95',
          E: '#f0abfc',
          W: '#ffffff',
        };
    return [drawMatrix(PHANTOM_FRAME_0, pal), drawMatrix(PHANTOM_FRAME_1, pal)];
  };

  const makeSentinel = (elite: boolean) => {
    const pal = elite
      ? {
          '#': '#120504',
          G: '#fde047',
          B: '#b91c1c',
          D: '#450a0a',
          C: '#fb923c',
          O: '#ef4444',
          Y: '#fef08a',
          W: '#ffffff',
        }
      : {
          '#': '#170a05',
          G: '#f59e0b',
          B: '#9a3412',
          D: '#431407',
          C: '#fb923c',
          O: '#ea580c',
          Y: '#fde047',
          W: '#fef9c3',
        };
    return [drawMatrix(SENTINEL_FRAME_0, pal), drawMatrix(SENTINEL_FRAME_1, pal)];
  };

  const makeDrone = (elite: boolean) => {
    const pal = elite
      ? {
          '#': '#04030f',
          C: '#f472b6',
          M: '#fb7185',
          D: '#1e1b4b',
          P: '#38bdf8',
          W: '#ffffff',
        }
      : {
          '#': '#050412',
          C: '#38bdf8',
          M: '#a855f7',
          D: '#1e1b4b',
          P: '#e879f9',
          W: '#f0f9ff',
        };
    return [drawMatrix(DRONE_FRAME_0, pal), drawMatrix(DRONE_FRAME_1, pal)];
  };

  cachedBank = {
    heroBySkin,
    enemies: {
      glacier: makeSlime(false),
      obsidian: makePhantom(false),
      solar: makeSentinel(false),
      infinity: makeDrone(false),
    },
    enemiesElite: {
      glacier: makeSlime(true),
      obsidian: makePhantom(true),
      solar: makeSentinel(true),
      infinity: makeDrone(true),
    },
    floors: {
      glacier: buildFloorTiles('glacier'),
      obsidian: buildFloorTiles('obsidian'),
      solar: buildFloorTiles('solar'),
      infinity: buildFloorTiles('infinity'),
    },
    obstacles: {
      glacier: buildObstacleSprite('glacier'),
      obsidian: buildObstacleSprite('obsidian'),
      solar: buildObstacleSprite('solar'),
      infinity: buildObstacleSprite('infinity'),
    },
    cryogon: drawMatrix(CRYOGON_FRAME, {
      '#': '#083344',
      W: '#f0f9ff',
      L: '#a5f3fc',
      C: '#22d3ee',
      B: '#06b6d4',
      M: '#0891b2',
    }),
    medCell: drawMatrix(MED_FRAME, {
      '#': '#052e16',
      W: '#f0fdf4',
      G: '#4ade80',
      M: '#16a34a',
      D: '#14532d',
    }),
  };

  return cachedBank;
}
