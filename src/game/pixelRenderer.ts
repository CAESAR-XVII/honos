import type { ActNumber, DecisionsRecord, Direction, WorldNpc, WorldPickup } from '../types/game';
import {
  BED_TILES,
  MAP_HEIGHT,
  MAP_WIDTH,
  ROADBLOCK_BARRICADES,
  TILE_SIZE,
  TileType,
  WORLD_NPCS,
  WORLD_PICKUPS,
  areBedsBlockingRoad,
  getActGuideTarget,
  getActiveRoadblockGuards,
  isRoadblockActive,
} from './worldMap';

export interface RenderState {
  grid: TileType[][];
  playerX: number; // in tile units (float for smooth walk)
  playerY: number;
  playerFacing: Direction;
  walkPhase: number;
  cameraX: number; // in world pixel units (16px per tile)
  cameraY: number;
  time: number;
  currentAct: ActNumber;
  decisions: DecisionsRecord;
  collectedItemIds: string[];
  discoveredClues: string[];
  isTitleMode: boolean;
  nearbyInteractLabel: string | null;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

// Pre-allocated pooled ring buffer for ambient & dust particles (zero GC inside rAF)
const PARTICLE_POOL_SIZE = 32;
export class ParticlePool {
  private pool: DustParticle[];
  private cursor = 0;

  constructor() {
    this.pool = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      color: '#EADCC2',
    }));
  }

  public spawn(x: number, y: number, vx: number, vy: number, maxLife: number, color: string): void {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % PARTICLE_POOL_SIZE;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.color = color;
  }

  public update(dt: number): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.pool[i];
      if (p.life > 0) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, camX: number, camY: number, scale: number): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.pool[i];
      if (p.life <= 0) continue;
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.color;
      const sx = Math.round((p.x - camX) * scale);
      const sy = Math.round((p.y - camY) * scale);
      ctx.fillRect(sx, sy, Math.max(2, Math.round(scale * 1.4)), Math.max(2, Math.round(scale * 1.4)));
    }
    ctx.globalAlpha = 1;
  }
}

function px(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  x: number,
  y: number,
  w: number,
  h: number,
  s: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(ox + x * s, oy + y * s, w * s, h * s);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  tx: number,
  ty: number,
  ox: number,
  oy: number,
  s: number,
  time: number,
  decisions: DecisionsRecord,
): void {
  const hash = (tx * 37 + ty * 17) & 7;

  switch (tile) {
    case TileType.Grass: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#7E8F52');
      if (hash % 2 === 0) {
        px(ctx, ox, oy, 3, 4, 2, 1, s, '#6C7D44');
        px(ctx, ox, oy, 11, 11, 2, 1, s, '#8FA260');
      } else {
        px(ctx, ox, oy, 9, 3, 1, 2, s, '#6C7D44');
        px(ctx, ox, oy, 4, 12, 2, 1, s, '#94A664');
      }
      break;
    }

    case TileType.Travertine: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#E4D8BE');
      // Subtle stone slab lines
      px(ctx, ox, oy, 0, 0, 16, 1, s, '#CFC0A1');
      px(ctx, ox, oy, 0, 8, 16, 1, s, '#CFC0A1');
      px(ctx, ox, oy, (ty % 2) * 8, 0, 1, 8, s, '#CFC0A1');
      px(ctx, ox, oy, ((ty + 1) % 2) * 8, 8, 1, 8, s, '#CFC0A1');
      // Warm sunlit highlight
      if (hash === 1 || hash === 5) {
        px(ctx, ox, oy, 2, 2, 4, 2, s, '#EFE5CE');
      }
      break;
    }

    case TileType.Road: {
      // Basalt Roman paving (Via Sacra / Vicus Tuscus)
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#8C8478');
      px(ctx, ox, oy, 1, 1, 6, 6, s, '#9D9589');
      px(ctx, ox, oy, 9, 1, 6, 5, s, '#968E82');
      px(ctx, ox, oy, 1, 9, 7, 6, s, '#958D81');
      px(ctx, ox, oy, 10, 8, 5, 7, s, '#A1998C');
      px(ctx, ox, oy, 0, 7, 16, 1, s, '#6D665C');
      px(ctx, ox, oy, 8, 0, 1, 16, s, '#6D665C');
      break;
    }

    case TileType.Quay: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#C8B99D');
      px(ctx, ox, oy, 0, 0, 16, 1, s, '#A9987B');
      px(ctx, ox, oy, 0, 13, 16, 3, s, '#968469');
      if (tx % 4 === 0 && ty === 30) {
        // Stone mooring bollard
        px(ctx, ox, oy, 6, 7, 4, 5, s, '#6F6353');
        px(ctx, ox, oy, 6, 6, 4, 2, s, '#8C7E6B');
      }
      break;
    }

    case TileType.Water: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#3B78A6');
      const waveShift = Math.floor(time * 2.4 + tx * 0.7 + ty * 1.1) % 8;
      px(ctx, ox, oy, (waveShift * 2) % 12, 3, 5, 1, s, '#64A4CF');
      px(ctx, ox, oy, ((waveShift * 2 + 6) % 11), 10, 4, 1, s, '#7BB7DF');
      px(ctx, ox, oy, 2, 13, 4, 1, s, '#2E628B');
      if (ty === 31) {
        // Shoreline foam
        px(ctx, ox, oy, 0, 0, 16, 2, s, '#8CC4E3');
      }
      break;
    }

    case TileType.BargeDeck: {
      // Water underneath
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#3B78A6');
      const bob = Math.round(Math.sin(time * 2.5 + tx * 0.4) * 0.7);
      // Timber barge hull
      px(ctx, ox, oy, 0, 2 + bob, 16, 12, s, '#7E5434');
      px(ctx, ox, oy, 1, 3 + bob, 14, 10, s, '#9B6B44');
      px(ctx, ox, oy, 0, 6 + bob, 16, 1, s, '#6B4529');
      px(ctx, ox, oy, 0, 10 + bob, 16, 1, s, '#6B4529');
      // Cargo sacks / amphorae on deck
      if (tx % 2 === 0 && ty === 31) {
        px(ctx, ox, oy, 4, 4 + bob, 7, 6, s, '#D8C299');
        px(ctx, ox, oy, 5, 5 + bob, 5, 4, s, '#E7D5B1');
      }
      break;
    }

    case TileType.Wall: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#BFA98B');
      px(ctx, ox, oy, 0, 0, 16, 3, s, '#D8C7AE');
      px(ctx, ox, oy, 0, 13, 16, 3, s, '#8D7A62');
      px(ctx, ox, oy, 0, 7, 16, 1, s, '#9F8B70');
      px(ctx, ox, oy, 8, 3, 1, 4, s, '#9F8B70');
      px(ctx, ox, oy, 4, 8, 1, 5, s, '#9F8B70');
      break;
    }

    case TileType.ShopWall: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#CEB593');
      px(ctx, ox, oy, 0, 0, 16, 3, s, '#9B412D'); // terracotta awning trim
      px(ctx, ox, oy, 2, 5, 12, 7, s, '#5C3B26'); // dark wooden shop window
      px(ctx, ox, oy, 3, 6, 10, 5, s, '#7A4E32');
      px(ctx, ox, oy, 0, 13, 16, 3, s, '#A28C6E');
      break;
    }

    case TileType.Roof: {
      // Roman terracotta roof tiles (tegulae & imbrices)
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#B44E36');
      for (let rx = 0; rx < 16; rx += 4) {
        px(ctx, ox, oy, rx, 0, 2, 16, s, '#C86248');
        px(ctx, ox, oy, rx + 3, 0, 1, 16, s, '#8D3824');
      }
      px(ctx, ox, oy, 0, 7, 16, 1, s, '#8D3824');
      px(ctx, ox, oy, 0, 15, 16, 1, s, '#732B1B');
      break;
    }

    case TileType.Column: {
      // Base travertine under column
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#E4D8BE');
      // Ground cast shadow
      px(ctx, ox, oy, 4, 12, 11, 4, s, '#B9AA8F');
      // Fluted marble column
      px(ctx, ox, oy, 3, 1, 10, 3, s, '#F7F2E8'); // Ionic capital
      px(ctx, ox, oy, 2, 1, 2, 3, s, '#DDD2BE');
      px(ctx, ox, oy, 12, 1, 2, 3, s, '#DDD2BE');
      px(ctx, ox, oy, 4, 4, 8, 9, s, '#EFE8D8');
      px(ctx, ox, oy, 6, 4, 1, 9, s, '#CFC4AE');
      px(ctx, ox, oy, 9, 4, 1, 9, s, '#CFC4AE');
      px(ctx, ox, oy, 3, 13, 10, 2, s, '#D8CCB6'); // base plinth
      break;
    }

    case TileType.Tree: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#7E8F52');
      // Shadow
      px(ctx, ox, oy, 3, 12, 11, 3, s, '#5B6A3A');
      // Trunk
      px(ctx, ox, oy, 6, 9, 4, 6, s, '#6A4B34');
      // Olive / Mediterranean canopy with gentle wind sway
      const sway = Math.round(Math.sin(time * 1.8 + tx) * 0.5);
      px(ctx, ox, oy, 2 + sway, 2, 12, 9, s, '#496336');
      px(ctx, ox, oy, 3 + sway, 1, 10, 7, s, '#5E7C45');
      px(ctx, ox, oy, 4 + sway, 2, 5, 3, s, '#78965A');
      break;
    }

    case TileType.TribunalFloor: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#EFE7D6');
      px(ctx, ox, oy, 1, 1, 14, 14, s, '#F7F1E4');
      // Imperial purple inlay trim
      if (tx === 16 && ty === 4) {
        // Sella curulis (folding ivory curule chair)
        px(ctx, ox, oy, 4, 3, 8, 2, s, '#6E213C');
        px(ctx, ox, oy, 5, 5, 6, 5, s, '#D7C49E');
        px(ctx, ox, oy, 4, 10, 2, 3, s, '#B8862D');
        px(ctx, ox, oy, 10, 10, 2, 3, s, '#B8862D');
      } else {
        px(ctx, ox, oy, 0, 0, 16, 1, s, '#D7CBB4');
        px(ctx, ox, oy, 0, 0, 1, 16, s, '#D7CBB4');
      }
      break;
    }

    case TileType.TempleFloor: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#EFE8D8');
      px(ctx, ox, oy, 0, 0, 16, 2, s, '#B8862D'); // gilded frieze
      px(ctx, ox, oy, 2, 4, 12, 10, s, '#E2D6BE');
      break;
    }

    case TileType.Steps: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#DCD0B8');
      px(ctx, ox, oy, 0, 3, 16, 2, s, '#C3B498');
      px(ctx, ox, oy, 0, 8, 16, 2, s, '#C3B498');
      px(ctx, ox, oy, 0, 13, 16, 2, s, '#B3A286');
      break;
    }

    case TileType.ArenaSand: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#DFC48F');
      if (hash % 3 === 0) {
        px(ctx, ox, oy, 4, 5, 3, 1, s, '#CFAF74');
        px(ctx, ox, oy, 10, 12, 2, 1, s, '#E9D2A2');
      }
      break;
    }

    case TileType.GranaryDoor: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#BFA98B');
      if (decisions[2] === 'A') {
        // Open horrea with visible grain sacks!
        px(ctx, ox, oy, 2, 2, 12, 14, s, '#3E2A1C');
        px(ctx, ox, oy, 4, 8, 4, 6, s, '#E6CE93');
        px(ctx, ox, oy, 9, 9, 4, 5, s, '#D6BA7A');
      } else if (decisions[2] === 'B') {
        // Half-open under senatorial seal
        px(ctx, ox, oy, 2, 2, 6, 14, s, '#6F492C');
        px(ctx, ox, oy, 8, 2, 6, 14, s, '#3B281B');
        px(ctx, ox, oy, 9, 9, 4, 5, s, '#E3CA8E');
      } else {
        // Tightly barred timber door
        px(ctx, ox, oy, 2, 2, 12, 14, s, '#6E472B');
        px(ctx, ox, oy, 2, 6, 12, 2, s, '#3B2B20'); // iron lock bar
        px(ctx, ox, oy, 2, 11, 12, 2, s, '#3B2B20');
      }
      break;
    }

    case TileType.Fountain: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#E4D8BE');
      px(ctx, ox, oy, 1, 2, 14, 12, s, '#C8BCA4');
      px(ctx, ox, oy, 3, 4, 10, 8, s, '#4F92C4');
      const ripple = Math.floor(time * 4) % 2;
      px(ctx, ox, oy, 6, 6, 4, 4, s, ripple === 0 ? '#9CD1EE' : '#74B2DB');
      break;
    }

    case TileType.Scaffold: {
      px(ctx, ox, oy, 0, 0, 16, 16, s, '#DFC48F');
      if (decisions[3] === 'A') {
        // Transformed into lavish purple & gold temporary portico!
        px(ctx, ox, oy, 1, 1, 14, 5, s, '#6E213C');
        px(ctx, ox, oy, 1, 6, 14, 2, s, '#D4A53B');
        px(ctx, ox, oy, 2, 8, 3, 7, s, '#F4ECDC');
        px(ctx, ox, oy, 11, 8, 3, 7, s, '#F4ECDC');
      } else if (decisions[3] === 'B') {
        // Balanced twin banners portico
        px(ctx, ox, oy, 1, 2, 14, 4, s, '#B55239');
        px(ctx, ox, oy, 2, 6, 3, 9, s, '#EFE6D5');
        px(ctx, ox, oy, 11, 6, 3, 9, s, '#EFE6D5');
      } else {
        // Timber scaffolding under construction
        px(ctx, ox, oy, 2, 2, 2, 13, s, '#8B5E36');
        px(ctx, ox, oy, 12, 2, 2, 13, s, '#8B5E36');
        px(ctx, ox, oy, 1, 4, 14, 2, s, '#A87547');
        px(ctx, ox, oy, 1, 10, 14, 2, s, '#A87547');
      }
      break;
    }
  }
}

function drawWorldProps(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  s: number,
  time: number,
  decisions: DecisionsRecord,
): void {
  const toScreen = (tx: number, ty: number) => ({
    ox: Math.round((tx * TILE_SIZE - camX) * s),
    oy: Math.round((ty * TILE_SIZE - camY) * s),
  });

  // 1. Whitewashed Forum Album (Noticeboard at 11, 6)
  {
    const { ox, oy } = toScreen(11, 6);
    px(ctx, ox, oy, 3, 12, 10, 3, s, '#B9AA8F'); // shadow
    px(ctx, ox, oy, 3, 9, 2, 6, s, '#6D4A2E');
    px(ctx, ox, oy, 11, 9, 2, 6, s, '#6D4A2E');
    px(ctx, ox, oy, 1, 2, 14, 9, s, '#5C3D24'); // wooden frame
    px(ctx, ox, oy, 2, 3, 12, 7, s, '#FAF6EC'); // whitewashed album tablet
    px(ctx, ox, oy, 4, 5, 8, 1, s, '#9F342A'); // red rubricated edict line
    px(ctx, ox, oy, 4, 7, 7, 1, s, '#3B2B20');
    px(ctx, ox, oy, 4, 8, 5, 1, s, '#3B2B20');
  }

  // 2. Damone's obstructive beds (lecti) on Via Sacra
  if (areBedsBlockingRoad(decisions)) {
    for (const bed of BED_TILES) {
      const { ox, oy } = toScreen(bed.x, bed.y);
      px(ctx, ox, oy, 1, 11, 14, 4, s, '#6B645B'); // road shadow
      px(ctx, ox, oy, 2, 4, 12, 8, s, '#7E4D2B'); // wooden frame
      px(ctx, ox, oy, 3, 5, 10, 5, s, '#C65D43'); // terracotta blanket
      px(ctx, ox, oy, 3, 5, 3, 5, s, '#EFE5D0'); // cushion
      px(ctx, ox, oy, 2, 12, 2, 2, s, '#57331B'); // legs
      px(ctx, ox, oy, 12, 12, 2, 2, s, '#57331B');
    }
  } else if (decisions[1] === 'B') {
    // Neatly stacked right against Damone's shop wall (non-blocking visual cue)
    const { ox, oy } = toScreen(26, 11);
    px(ctx, ox, oy, 2, 1, 12, 5, s, '#7E4D2B');
    px(ctx, ox, oy, 3, 2, 10, 3, s, '#C65D43');
  }

  // 3. Act 2 Emporio dynamic props based on deliberation
  if (decisions[2] === 'A') {
    // Grain sacks displayed on quay for distribution!
    const sackSpots = [
      [8, 24], [10, 24], [22, 24], [23, 25],
    ];
    for (const [sx, sy] of sackSpots) {
      const { ox, oy } = toScreen(sx, sy);
      px(ctx, ox, oy, 2, 6, 6, 7, s, '#D9BC7E');
      px(ctx, ox, oy, 3, 7, 4, 4, s, '#ECD5A0');
      px(ctx, ox, oy, 8, 7, 6, 6, s, '#C9AA6B');
    }
  } else if (decisions[2] === 'C') {
    // Votive bronze altar to Ceres smoking in front of locked granaries
    const { ox, oy } = toScreen(16, 23);
    px(ctx, ox, oy, 4, 8, 8, 7, s, '#CFC4AE');
    px(ctx, ox, oy, 5, 6, 6, 2, s, '#8B6834');
    const flicker = Math.floor(time * 8) % 2;
    px(ctx, ox, oy, 6, 2 + flicker, 4, 4 - flicker, s, '#E87A2E');
    px(ctx, ox, oy, 7, 3, 2, 2, s, '#F9D65C');
  }

  // 4. Act 3 Campidoglio Ludi dynamic banners
  if (decisions[3] === 'A' || decisions[3] === 'B') {
    const isLavish = decisions[3] === 'A';
    const bannerSpots = isLavish
      ? [[40, 18], [47, 18], [40, 25], [47, 25], [43, 21]]
      : [[41, 18], [46, 18]];
    const primaryBanner = isLavish ? '#6E213C' : '#B55239';
    const trimBanner = isLavish ? '#E0B243' : '#EFE6D5';
    for (const [bx, by] of bannerSpots) {
      const { ox, oy } = toScreen(bx, by);
      const flutter = Math.round(Math.sin(time * 4 + bx) * 0.6);
      px(ctx, ox, oy, 7, 2, 2, 13, s, '#6F4A2D');
      px(ctx, ox, oy, 9, 3, 5 + flutter, 6, s, primaryBanner);
      px(ctx, ox, oy, 9, 4, 4 + flutter, 1, s, trimBanner);
    }
  }

  // 5. District directional stone signposts
  const signposts = [
    { x: 13, y: 17 }, // Vicus Tuscus south to Emporio
    { x: 31, y: 11 }, // Clivus Capitolinus east to Campidoglio
  ];
  for (const sp of signposts) {
    const { ox, oy } = toScreen(sp.x, sp.y);
    px(ctx, ox, oy, 6, 8, 4, 7, s, '#7E5434');
    px(ctx, ox, oy, 2, 3, 12, 6, s, '#E9DEC7');
    px(ctx, ox, oy, 3, 5, 10, 1, s, '#6E213C');
    px(ctx, ox, oy, 4, 7, 7, 1, s, '#4E3B2C');
  }

  // 6. Wooden roadblock barricades between Roman guards on locked district roads
  for (const bar of ROADBLOCK_BARRICADES) {
    if (!isRoadblockActive(bar.forAct, decisions)) continue;
    const { ox, oy } = toScreen(bar.x, bar.y);
    if (bar.orientation === 'horizontal') {
      px(ctx, ox, oy, 1, 11, 14, 3, s, 'rgba(30, 20, 12, 0.35)');
      px(ctx, ox, oy, 2, 4, 2, 9, s, '#6B4426');
      px(ctx, ox, oy, 12, 4, 2, 9, s, '#6B4426');
      px(ctx, ox, oy, 0, 5, 16, 3, s, '#9B683E');
      px(ctx, ox, oy, 0, 9, 16, 2, s, '#855630');
      // Crimson warning cloth ribbon
      px(ctx, ox, oy, 6, 5, 4, 5, s, '#9E2A2B');
      px(ctx, ox, oy, 7, 6, 2, 2, s, '#E0B243');
    } else {
      px(ctx, ox, oy, 3, 12, 10, 3, s, 'rgba(30, 20, 12, 0.35)');
      px(ctx, ox, oy, 5, 1, 6, 14, s, '#855630');
      px(ctx, ox, oy, 6, 2, 4, 12, s, '#A47145');
      px(ctx, ox, oy, 5, 6, 6, 4, s, '#9E2A2B');
      px(ctx, ox, oy, 7, 7, 2, 2, s, '#E0B243');
    }
  }
}

function drawPickups(
  ctx: CanvasRenderingContext2D,
  pickups: WorldPickup[],
  collectedItemIds: string[],
  currentAct: ActNumber,
  camX: number,
  camY: number,
  s: number,
  time: number,
): void {
  for (const p of pickups) {
    const isCollected = collectedItemIds.includes(p.itemId);
    const ox = Math.round((p.x * TILE_SIZE - camX) * s);
    const oy = Math.round((p.y * TILE_SIZE - camY) * s);

    // Album stays physically on the Forum; show sparkle only until read
    if (p.kind === 'album') {
      if (!isCollected && currentAct === p.act) {
        const pulse = Math.sin(time * 5) > 0;
        px(ctx, ox, oy, 7, -4 + (pulse ? -1 : 0), 2, 5, s, '#E7B93F');
        px(ctx, ox, oy, 7, 2 + (pulse ? -1 : 0), 2, 2, s, '#E7B93F');
      }
      continue;
    }

    if (isCollected) continue;

    // Ground scroll or waxed tablet with gentle float & golden glint
    const bob = Math.round(Math.sin(time * 3.8 + p.x) * 1.2);
    px(ctx, ox, oy, 4, 12, 8, 2, s, 'rgba(30,20,10,0.3)');

    if (p.kind === 'scroll') {
      px(ctx, ox, oy, 3, 5 + bob, 10, 6, s, '#F5E8C8');
      px(ctx, ox, oy, 2, 4 + bob, 2, 8, s, '#B8862D');
      px(ctx, ox, oy, 12, 4 + bob, 2, 8, s, '#B8862D');
      px(ctx, ox, oy, 6, 7 + bob, 4, 2, s, '#6E213C'); // purple ribbon tie
    } else {
      // Wax tablet (tabula cerata)
      px(ctx, ox, oy, 3, 4 + bob, 10, 8, s, '#7E4D2B');
      px(ctx, ox, oy, 4, 5 + bob, 8, 6, s, '#4E3724');
      px(ctx, ox, oy, 5, 6 + bob, 6, 1, s, '#E8D6B5');
      px(ctx, ox, oy, 5, 8 + bob, 5, 1, s, '#E8D6B5');
    }

    // Golden sparkle pixel
    if (Math.floor(time * 4 + p.x) % 2 === 0) {
      px(ctx, ox, oy, 11, 2 + bob, 2, 2, s, '#FFE27A');
    }
  }
}

function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  s: number,
  options: {
    tunicColor: string;
    trimColor: string;
    hairColor: string;
    skinColor: string;
    facing: Direction;
    walkPhase: number;
    isTogaPraetexta?: boolean;
  },
): void {
  const { tunicColor, trimColor, hairColor, skinColor, facing, walkPhase, isTogaPraetexta } = options;
  const stepOffset = Math.sin(walkPhase) * 1.2;
  const bob = Math.abs(Math.sin(walkPhase)) > 0.5 ? -1 : 0;

  // Ground oval shadow
  px(ctx, screenX, screenY, 3, 13, 10, 3, s, 'rgba(30, 20, 12, 0.35)');

  // Sandals / Feet
  const leftFootY = 12 + (stepOffset > 0.3 ? -1 : 0);
  const rightFootY = 12 + (stepOffset < -0.3 ? -1 : 0);
  px(ctx, screenX, screenY, 4, leftFootY, 3, 3, s, '#5C3B24');
  px(ctx, screenX, screenY, 9, rightFootY, 3, 3, s, '#5C3B24');

  // Tunic / Toga body (pixels 5..12)
  px(ctx, screenX, screenY, 3, 5 + bob, 10, 8, s, '#2A1E17'); // crisp pixel outline
  px(ctx, screenX, screenY, 4, 6 + bob, 8, 6, s, tunicColor);

  if (isTogaPraetexta) {
    // Signature purple diagonal praetexta stripe across white toga!
    px(ctx, screenX, screenY, 4, 6 + bob, 3, 2, s, trimColor);
    px(ctx, screenX, screenY, 6, 8 + bob, 3, 2, s, trimColor);
    px(ctx, screenX, screenY, 8, 10 + bob, 4, 2, s, trimColor);
  } else {
    // Belt / tunic trim
    px(ctx, screenX, screenY, 4, 9 + bob, 8, 1, s, trimColor);
    px(ctx, screenX, screenY, 4, 11 + bob, 8, 1, s, trimColor);
  }

  // Arms
  px(ctx, screenX, screenY, 2, 7 + bob, 2, 4, s, skinColor);
  px(ctx, screenX, screenY, 12, 7 + bob, 2, 4, s, skinColor);

  // Head
  px(ctx, screenX, screenY, 4, 0 + bob, 8, 6, s, '#2A1E17'); // dark outline
  px(ctx, screenX, screenY, 5, 1 + bob, 6, 4, s, skinColor);
  // Roman hair
  px(ctx, screenX, screenY, 4, 0 + bob, 8, 2, s, hairColor);

  if (facing === 'up') {
    px(ctx, screenX, screenY, 5, 1 + bob, 6, 3, s, hairColor);
  } else if (facing === 'left') {
    px(ctx, screenX, screenY, 6, 2 + bob, 1, 1, s, '#1C140F');
  } else if (facing === 'right') {
    px(ctx, screenX, screenY, 9, 2 + bob, 1, 1, s, '#1C140F');
  } else {
    // Facing down: two crisp pixel eyes
    px(ctx, screenX, screenY, 6, 3 + bob, 1, 1, s, '#1C140F');
    px(ctx, screenX, screenY, 9, 3 + bob, 1, 1, s, '#1C140F');
  }
}

function drawRomanGuardSprite(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  s: number,
  facing: Direction,
): void {
  // Ground oval shadow
  px(ctx, screenX, screenY, 2, 13, 12, 3, s, 'rgba(30, 20, 12, 0.38)');

  // Vertical Roman spear (pilum / hasta)
  const spearX = facing === 'left' ? 13 : 1;
  px(ctx, screenX, screenY, spearX, 0, 1, 14, s, '#6B4426');
  px(ctx, screenX, screenY, spearX, -1, 1, 3, s, '#D8DCE0');

  // Sandals
  px(ctx, screenX, screenY, 4, 12, 3, 3, s, '#4E2F1B');
  px(ctx, screenX, screenY, 9, 12, 3, 3, s, '#4E2F1B');

  // Tunic & bronze-iron armor (lorica)
  px(ctx, screenX, screenY, 3, 5, 10, 8, s, '#2A1E17');
  px(ctx, screenX, screenY, 4, 6, 8, 6, s, '#9E2A2B'); // military crimson tunic
  px(ctx, screenX, screenY, 4, 6, 8, 4, s, '#B7B0A4'); // iron chainmail / breastplate
  px(ctx, screenX, screenY, 4, 9, 8, 1, s, '#D4A53B'); // bronze belt

  // Head & Roman bronze helmet (galea) with crimson plume
  px(ctx, screenX, screenY, 4, 0, 8, 6, s, '#2A1E17');
  px(ctx, screenX, screenY, 5, 2, 6, 3, s, '#DFB18A');
  px(ctx, screenX, screenY, 4, 0, 8, 3, s, '#C59A45'); // bronze helmet dome
  px(ctx, screenX, screenY, 6, -2, 4, 2, s, '#B8292F'); // red crest plume
  if (facing === 'left') {
    px(ctx, screenX, screenY, 6, 3, 1, 1, s, '#1C140F');
  } else if (facing === 'right') {
    px(ctx, screenX, screenY, 9, 3, 1, 1, s, '#1C140F');
  } else if (facing === 'down') {
    px(ctx, screenX, screenY, 6, 3, 1, 1, s, '#1C140F');
    px(ctx, screenX, screenY, 9, 3, 1, 1, s, '#1C140F');
  }

  // Oval Roman scutum shield held across front/side
  const shieldX = facing === 'left' ? 2 : 9;
  px(ctx, screenX, screenY, shieldX, 6, 5, 7, s, '#3B1214');
  px(ctx, screenX, screenY, shieldX + 1, 7, 3, 5, s, '#9E2A2B');
  px(ctx, screenX, screenY, shieldX + 2, 9, 1, 1, s, '#E6BE52'); // gold boss (umbo)
}

function drawNpcMarker(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  s: number,
  time: number,
  style: 'quest' | 'ready' | 'angry',
): void {
  const floatY = Math.round(Math.sin(time * 5.2) * 1.4);
  const bx = ox + 4 * s;
  const by = oy - 9 * s + floatY * s;

  // Little RPG speech/alert bubble above head
  ctx.fillStyle = '#2A1E17';
  ctx.fillRect(bx - s, by - s, 10 * s, 9 * s);
  ctx.fillStyle = style === 'ready' ? '#6E213C' : style === 'angry' ? '#B55239' : '#F8E39A';
  ctx.fillRect(bx, by, 8 * s, 7 * s);

  // Exclamation or star glyph
  ctx.fillStyle = style === 'quest' ? '#2A1E17' : '#FAF4E8';
  ctx.fillRect(bx + 3 * s, by + 1 * s, 2 * s, 3 * s);
  ctx.fillRect(bx + 3 * s, by + 5 * s, 2 * s, 1 * s);
}

function getNpcMarkerStyle(
  npc: WorldNpc,
  currentAct: ActNumber,
  decisions: DecisionsRecord,
  discoveredClues: string[],
): 'quest' | 'ready' | 'angry' | null {
  if (npc.isCrowd && currentAct === 2 && !decisions[2]) {
    return 'angry';
  }
  if (npc.isCrowd && decisions[2] === 'C') {
    return 'angry';
  }
  if (npc.isDeliberationTrigger === currentAct && !decisions[currentAct]) {
    // Check if ready to deliberate
    const reqMap: Record<ActNumber, string[]> = {
      1: ['album', 'sestio', 'damone', 'petilio_tablet'],
      2: ['egnazio', 'registro_vibio', 'verrine'],
      3: ['aufidio', 'cliente'],
    };
    const ready = reqMap[currentAct].every((c) => discoveredClues.includes(c));
    return ready ? 'ready' : null;
  }
  if (npc.actRelevance === currentAct && npc.clueId && !discoveredClues.includes(npc.clueId)) {
    return 'quest';
  }
  return null;
}

let cachedMapCanvas: HTMLCanvasElement | null = null;

const DYNAMIC_TILE_TYPES = new Set<TileType>([
  TileType.Water,
  TileType.BargeDeck,
  TileType.Fountain,
  TileType.GranaryDoor,
  TileType.Scaffold,
]);

function getStaticMapCanvas(grid: TileType[][]): HTMLCanvasElement {
  if (cachedMapCanvas) return cachedMapCanvas;
  const off = document.createElement('canvas');
  off.width = MAP_WIDTH * TILE_SIZE;
  off.height = MAP_HEIGHT * TILE_SIZE;
  const octx = off.getContext('2d');
  if (octx) {
    octx.imageSmoothingEnabled = false;
    for (let ty = 0; ty < MAP_HEIGHT; ty++) {
      for (let tx = 0; tx < MAP_WIDTH; tx++) {
        drawTile(octx, grid[ty][tx], tx, ty, tx * TILE_SIZE, ty * TILE_SIZE, 1, 0, {});
      }
    }
  }
  cachedMapCanvas = off;
  return off;
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RenderState,
  particles: ParticlePool,
): void {
  ctx.imageSmoothingEnabled = false;

  // Responsive crisp integer pixel scale (3x on desktop, 2x on small viewports)
  const scale = width < 640 ? 2 : 3;
  const tilePx = TILE_SIZE * scale;

  // Clear canvas with warm deep earth tone
  ctx.fillStyle = '#2A211A';
  ctx.fillRect(0, 0, width, height);

  // Fast single-blit of cached static Roma tilemap
  const staticCanvas = getStaticMapCanvas(state.grid);
  const srcX = Math.max(0, state.cameraX);
  const srcY = Math.max(0, state.cameraY);
  const srcW = Math.min(staticCanvas.width - srcX, width / scale);
  const srcH = Math.min(staticCanvas.height - srcY, height / scale);
  if (srcW > 0 && srcH > 0) {
    ctx.drawImage(
      staticCanvas,
      srcX,
      srcY,
      srcW,
      srcH,
      Math.round((srcX - state.cameraX) * scale),
      Math.round((srcY - state.cameraY) * scale),
      Math.round(srcW * scale),
      Math.round(srcH * scale),
    );
  }

  // Redraw only visible animated or decision-reactive tiles
  const startCol = Math.max(0, Math.floor(state.cameraX / TILE_SIZE) - 1);
  const endCol = Math.min(MAP_WIDTH - 1, Math.ceil((state.cameraX + width / scale) / TILE_SIZE) + 1);
  const startRow = Math.max(0, Math.floor(state.cameraY / TILE_SIZE) - 1);
  const endRow = Math.min(MAP_HEIGHT - 1, Math.ceil((state.cameraY + height / scale) / TILE_SIZE) + 1);

  for (let ty = startRow; ty <= endRow; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      const tile = state.grid[ty][tx];
      if (!DYNAMIC_TILE_TYPES.has(tile)) continue;
      const ox = Math.round((tx * TILE_SIZE - state.cameraX) * scale);
      const oy = Math.round((ty * TILE_SIZE - state.cameraY) * scale);
      drawTile(ctx, tile, tx, ty, ox, oy, scale, state.time, state.decisions);
    }
  }

  // World interactive & reactive props
  drawWorldProps(ctx, state.cameraX, state.cameraY, scale, state.time, state.decisions);

  // Carved Roman landmark plaques & road signs directly in world space
  {
    const landmarks = [
      { tx: 16.5, ty: 2.8, text: 'TRIBUNAL' },
      { tx: 11.5, ty: 5.2, text: 'ALBUM' },
      { tx: 25.5, ty: 9.7, text: 'BOTTEGA DI DAMONE' },
      { tx: 16.5, ty: 17.5, text: '↓ EMPORIO · TEVERE' },
      { tx: 31.8, ty: 11.2, text: '→ CAMPIDOGLIO' },
      { tx: 8.5, ty: 19.8, text: 'HORREA OVEST' },
      { tx: 24.5, ty: 19.8, text: 'HORREA EST' },
      { tx: 44.0, ty: 2.8, text: 'TEMPLUM IOVIS' },
      { tx: 44.0, ty: 17.4, text: 'AREA LUDI ROMANI' },
    ];
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const lm of landmarks) {
      const lx = Math.round((lm.tx * TILE_SIZE - state.cameraX) * scale);
      const ly = Math.round((lm.ty * TILE_SIZE - state.cameraY) * scale);
      if (lx < -120 || lx > width + 120 || ly < -40 || ly > height + 40) continue;
      const tw = ctx.measureText(lm.text).width;
      const bw = Math.ceil(tw + 10);
      const bh = 16;
      ctx.fillStyle = 'rgba(36, 27, 21, 0.86)';
      ctx.fillRect(lx - bw / 2, ly - bh / 2, bw, bh);
      ctx.strokeStyle = '#BFA377';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - bw / 2 + 0.5, ly - bh / 2 + 0.5, bw - 1, bh - 1);
      ctx.fillStyle = '#F7EEDB';
      ctx.fillText(lm.text, lx, ly + 0.5);
    }
    ctx.textAlign = 'left';
  }

  // Collectible scrolls, tablets, album indicator
  drawPickups(
    ctx,
    WORLD_PICKUPS,
    state.collectedItemIds,
    state.currentAct,
    state.cameraX,
    state.cameraY,
    scale,
    state.time,
  );

  // Depth-sorted actors (NPCs + Player sorted by Y)
  type DrawActor = { y: number; draw: () => void };
  const actors: DrawActor[] = [];

  for (const npc of WORLD_NPCS) {
    // Hide the Tribunal stand sprite (it's a marble podium with sella curulis, not a person; show a scribe beside it)
    const ox = Math.round((npc.x * TILE_SIZE - state.cameraX) * scale);
    const oy = Math.round((npc.y * TILE_SIZE - state.cameraY) * scale);
    if (ox < -tilePx * 2 || ox > width + tilePx * 2 || oy < -tilePx * 2 || oy > height + tilePx * 2) {
      continue;
    }

    const marker = !state.isTitleMode
      ? getNpcMarkerStyle(npc, state.currentAct, state.decisions, state.discoveredClues)
      : null;

    actors.push({
      y: npc.y,
      draw: () => {
        if (npc.id === 'tribunal_foro') {
          // Carved marble lectern at Tribunal
          px(ctx, ox, oy, 3, 5, 10, 9, scale, '#EFE7D6');
          px(ctx, ox, oy, 4, 6, 8, 7, scale, '#D7CBB4');
          px(ctx, ox, oy, 5, 7, 6, 2, scale, '#6E213C');
        } else {
          drawCharacterSprite(ctx, ox, oy, scale, {
            tunicColor: npc.tunicColor,
            trimColor: npc.trimColor,
            hairColor: npc.hairColor,
            skinColor: npc.skinColor,
            facing: npc.facing,
            walkPhase: npc.isCrowd && !state.decisions[2] ? state.time * 4 + npc.x : 0,
            isTogaPraetexta: npc.trimColor === '#6E213C',
          });
        }
        if (marker) {
          drawNpcMarker(ctx, ox, oy, scale, state.time, marker);
        }
      },
    });
  }

  // Active roadblock guards blocking roads to future acts
  for (const guard of getActiveRoadblockGuards(state.decisions)) {
    const ox = Math.round((guard.x * TILE_SIZE - state.cameraX) * scale);
    const oy = Math.round((guard.y * TILE_SIZE - state.cameraY) * scale);
    if (ox < -tilePx * 2 || ox > width + tilePx * 2 || oy < -tilePx * 2 || oy > height + tilePx * 2) {
      continue;
    }
    actors.push({
      y: guard.y,
      draw: () => {
        drawRomanGuardSprite(ctx, ox, oy, scale, guard.facing);
      },
    });
  }

  // Player sprite (in white toga praetexta with purple stripe!)
  const playerScreenX = Math.round((state.playerX * TILE_SIZE - state.cameraX) * scale);
  const playerScreenY = Math.round((state.playerY * TILE_SIZE - state.cameraY) * scale);
  actors.push({
    y: state.playerY,
    draw: () => {
      drawCharacterSprite(ctx, playerScreenX, playerScreenY, scale, {
        tunicColor: '#FAF5EA',
        trimColor: '#6E213C',
        hairColor: '#3A281E',
        skinColor: '#E5B891',
        facing: state.playerFacing,
        walkPhase: state.walkPhase,
        isTogaPraetexta: true,
      });
    },
  });

  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();

  // Ambient dust / sparkle particles
  particles.render(ctx, state.cameraX, state.cameraY, scale);

  // Subtle golden warmth tint in Summer (Act 2) or Autumn dusk (Act 3)
  if (!state.isTitleMode) {
    if (state.currentAct === 2) {
      ctx.fillStyle = 'rgba(255, 196, 86, 0.06)';
      ctx.fillRect(0, 0, width, height);
    } else if (state.currentAct === 3) {
      ctx.fillStyle = 'rgba(184, 96, 52, 0.08)';
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Diegetic floating interact cue near player when facing an interactive NPC/scroll
  if (!state.isTitleMode && state.nearbyInteractLabel) {
    const label = `[E / Spazio] ${state.nearbyInteractLabel}`;
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    const textW = ctx.measureText(label).width;
    const boxW = Math.ceil(textW + 18);
    const boxH = 26;
    const bx = Math.max(12, Math.min(width - boxW - 12, Math.round(playerScreenX + tilePx / 2 - boxW / 2)));
    const by = Math.max(76, Math.round(playerScreenY - 34));

    ctx.fillStyle = '#241B15';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = '#D4B47A';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, boxW - 2, boxH - 2);
    ctx.fillStyle = '#FAF3E3';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + 9, by + boxH / 2 + 0.5);
  }

  // Subtle off-screen directional compass indicator toward current Act target
  if (!state.isTitleMode) {
    const target = getActGuideTarget(state.currentAct, state.discoveredClues, state.decisions);
    const txScreen = (target.x * TILE_SIZE - state.cameraX) * scale + tilePx / 2;
    const tyScreen = (target.y * TILE_SIZE - state.cameraY) * scale + tilePx / 2;

    const margin = 76;
    const isOffscreen =
      txScreen < margin || txScreen > width - margin || tyScreen < 90 || tyScreen > height - 90;

    if (isOffscreen) {
      const angle = Math.atan2(tyScreen - height / 2, txScreen - width / 2);
      const edgeX = Math.max(46, Math.min(width - 46, width / 2 + Math.cos(angle) * (width / 2 - 54)));
      const edgeY = Math.max(106, Math.min(height - 96, height / 2 + Math.sin(angle) * (height / 2 - 96)));

      ctx.save();
      ctx.translate(edgeX, edgeY);
      ctx.rotate(angle);
      ctx.fillStyle = '#6E213C';
      ctx.strokeStyle = '#F6EFE2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-8, -8);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
