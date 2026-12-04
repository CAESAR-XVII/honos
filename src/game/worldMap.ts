import type { ActNumber, DecisionsRecord, WorldNpc, WorldPickup, ZoneId } from '../types/game';

export const MAP_WIDTH = 56;
export const MAP_HEIGHT = 36;
export const TILE_SIZE = 16;

export const enum TileType {
  Grass = 0,
  Travertine = 1,
  Road = 2,
  Water = 3,
  Quay = 4,
  Wall = 5,
  Roof = 6,
  Column = 7,
  Tree = 8,
  TribunalFloor = 9,
  ArenaSand = 10,
  GranaryDoor = 11,
  ShopWall = 12,
  Steps = 13,
  Fountain = 14,
  Scaffold = 15,
  TempleFloor = 16,
  BargeDeck = 17,
}

export const PLAYER_SPAWN = { x: 16, y: 11 };

export const BED_TILES: Array<{ x: number; y: number }> = [
  { x: 23, y: 12 },
  { x: 24, y: 12 },
  { x: 25, y: 12 },
];

export const ZONE_LABELS: Record<ZoneId, { name: string; latin: string }> = {
  foro: { name: 'Foro Romano e Tribunal', latin: 'Forum Romanum' },
  emporio: { name: 'Emporio sul Tevere', latin: 'Emporium ad Tiberim' },
  campidoglio: { name: 'Campidoglio e Circo', latin: 'Capitolium et Circus' },
};

export function getZoneForTile(x: number, y: number): ZoneId {
  if (x >= 33) return 'campidoglio';
  if (y >= 19) return 'emporio';
  return 'foro';
}

export function createRomaTilemap(): TileType[][] {
  const grid: TileType[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array.from({ length: MAP_WIDTH }, () => TileType.Grass),
  );

  const fillRect = (x0: number, y0: number, x1: number, y1: number, t: TileType) => {
    for (let y = Math.max(0, y0); y <= Math.min(MAP_HEIGHT - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(MAP_WIDTH - 1, x1); x++) {
        grid[y][x] = t;
      }
    }
  };

  // Perimeter stone walls / cypress borders
  fillRect(0, 0, MAP_WIDTH - 1, 0, TileType.Wall);
  fillRect(0, MAP_HEIGHT - 1, MAP_WIDTH - 1, MAP_HEIGHT - 1, TileType.Wall);
  fillRect(0, 0, 0, MAP_HEIGHT - 1, TileType.Wall);
  fillRect(MAP_WIDTH - 1, 0, MAP_WIDTH - 1, MAP_HEIGHT - 1, TileType.Wall);

  // ========================================================
  // 1. FORO ROMANO E TRIBUNAL (NW: x 2..31, y 2..17)
  // ========================================================
  fillRect(3, 3, 30, 16, TileType.Travertine);

  // Basilica colonnade (West side of Forum)
  fillRect(3, 3, 6, 14, TileType.Roof);
  fillRect(3, 14, 6, 14, TileType.Wall);
  for (let y = 4; y <= 13; y += 2) {
    grid[y][7] = TileType.Column;
  }

  // Tribunal dais (North-center of Forum)
  fillRect(13, 3, 19, 6, TileType.TribunalFloor);
  grid[3][13] = TileType.Column;
  grid[3][19] = TileType.Column;
  grid[4][13] = TileType.Wall;
  grid[4][19] = TileType.Wall;
  fillRect(14, 6, 18, 6, TileType.Steps);

  // Fountain in West-center Forum
  grid[9][11] = TileType.Fountain;

  // Via Sacra horizontal road through Forum & East toward Campidoglio
  fillRect(8, 12, 34, 13, TileType.Road);

  // Bottega di Damone (East side of Forum, north of Via Sacra)
  fillRect(22, 6, 28, 9, TileType.Roof);
  fillRect(22, 10, 28, 10, TileType.ShopWall);
  grid[10][24] = TileType.Steps; // shop doorway

  // Cypress & olive trees framing Forum
  const forumTrees = [
    [2, 2], [2, 6], [2, 11], [2, 16],
    [9, 2], [11, 2], [21, 2], [24, 2], [29, 2],
    [31, 4], [31, 7], [31, 16],
  ];
  for (const [tx, ty] of forumTrees) grid[ty][tx] = TileType.Tree;

  // Dividing garden hedge between Forum and Emporio with wide Vicus Tuscus gap (sealed at x=1 too)
  fillRect(1, 18, 13, 18, TileType.Tree);
  fillRect(19, 18, 32, 18, TileType.Tree);

  // Vicus Tuscus connecting Forum to Emporio (wide 5-tile road!)
  fillRect(14, 14, 18, 28, TileType.Road);

  // ========================================================
  // 2. EMPORIO SUL TEVERE (SW: x 2..31, y 19..34)
  // ========================================================
  fillRect(2, 19, 31, 27, TileType.Travertine);
  fillRect(2, 28, 31, 30, TileType.Quay);

  // River Tiber (bottom edge of SW)
  fillRect(1, 31, 32, 34, TileType.Water);

  // Two Roman cargo barges (naves onerariae) docked on the Tiber
  fillRect(6, 31, 11, 32, TileType.BargeDeck);
  fillRect(21, 31, 26, 32, TileType.BargeDeck);

  // Horrea (West & East Grain Warehouses)
  fillRect(4, 20, 12, 22, TileType.Roof);
  fillRect(4, 23, 12, 23, TileType.Wall);
  grid[23][8] = TileType.GranaryDoor;

  fillRect(20, 20, 28, 22, TileType.Roof);
  fillRect(20, 23, 28, 23, TileType.Wall);
  grid[23][24] = TileType.GranaryDoor;

  // East portico steps near Emporio where Verrine scroll lies
  fillRect(29, 25, 30, 27, TileType.Steps);

  // Lower connector road from Emporio to Campidoglio/Circo
  fillRect(29, 24, 36, 26, TileType.Road);

  // Trees completely separating Foro/Emporio from Campidoglio except the two gated roads (y=12..13 and y=24..26)
  for (let y = 1; y <= 11; y++) {
    grid[y][32] = TileType.Tree;
  }
  for (let y = 14; y <= 23; y++) {
    grid[y][32] = TileType.Tree;
  }
  for (let y = 27; y <= 34; y++) {
    grid[y][32] = TileType.Tree;
    grid[y][33] = TileType.Tree;
  }

  // ========================================================
  // 3. CAMPIDOGLIO E CIRCO (East: x 34..54, y 2..34)
  // ========================================================
  fillRect(34, 3, 53, 16, TileType.Travertine);

  // Clivus Capitolinus approach road
  fillRect(32, 12, 44, 13, TileType.Road);
  grid[12][34] = TileType.Steps;
  grid[13][34] = TileType.Steps;

  // Temple of Jupiter Optimus Maximus (NE)
  fillRect(38, 3, 49, 6, TileType.Roof);
  fillRect(38, 7, 49, 8, TileType.TempleFloor);
  for (let x = 39; x <= 48; x += 2) {
    grid[8][x] = TileType.Column;
  }
  fillRect(40, 9, 47, 9, TileType.Steps);

  // Area dei Ludi Romani & Circo (SE: x 35..53, y 18..33)
  fillRect(35, 18, 52, 32, TileType.ArenaSand);
  // Stone border around Circus / Ludi plaza
  fillRect(35, 17, 52, 17, TileType.Travertine);
  fillRect(35, 33, 52, 33, TileType.Travertine);
  // Wide entryways into Ludi plaza
  fillRect(42, 16, 45, 19, TileType.Steps);

  // Colleague Petilio's temporary wooden scaffolding in the Ludi area
  fillRect(48, 19, 50, 21, TileType.Scaffold);
  fillRect(37, 27, 40, 28, TileType.Scaffold);

  // Decorative olive/cypress trees around Campidoglio
  const capTrees = [
    [35, 3], [36, 3], [52, 3], [53, 3],
    [53, 8], [53, 14], [53, 20], [53, 28], [53, 33],
    [35, 34], [43, 34], [50, 34],
  ];
  for (const [tx, ty] of capTrees) grid[ty][tx] = TileType.Tree;

  return grid;
}

export const WORLD_NPCS: WorldNpc[] = [
  // ACT 1 — FORO ROMANO
  {
    id: 'tribunal_foro',
    name: 'Tribunal (Sella Curulis)',
    role: 'Sede della delibera · Atto I',
    zone: 'foro',
    x: 16,
    y: 5,
    facing: 'down',
    tunicColor: '#D8CEBC',
    trimColor: '#6E213C',
    hairColor: '#5A4A3A',
    skinColor: '#E5B994',
    actRelevance: 1,
    isDeliberationTrigger: 1,
  },
  {
    id: 'marco_sestio',
    name: 'Marco Sestio',
    role: 'Liberto e artigiano',
    zone: 'foro',
    x: 21,
    y: 13,
    facing: 'right',
    tunicColor: '#9C7B4C',
    trimColor: '#E5D3B3',
    hairColor: '#4A382B',
    skinColor: '#DFB08A',
    actRelevance: 1,
    grantsItemId: 'denuncia_sestio',
    clueId: 'sestio',
  },
  {
    id: 'damone',
    name: 'Damone',
    role: 'Mercante di mobili e schiavi',
    zone: 'foro',
    x: 24,
    y: 11,
    facing: 'down',
    tunicColor: '#A64B35',
    trimColor: '#E8C59B',
    hairColor: '#2B221D',
    skinColor: '#DCA880',
    actRelevance: 1,
    clueId: 'damone',
  },
  {
    id: 'gneo_petilio_foro',
    name: 'Gneo Petilio',
    role: 'Collega Edile Curule',
    zone: 'foro',
    x: 9,
    y: 11,
    facing: 'right',
    tunicColor: '#F5EEE0',
    trimColor: '#6E213C',
    hairColor: '#3E2F26',
    skinColor: '#E6BC98',
    actRelevance: 1,
  },
  // ACT 2 — EMPORIO SUL TEVERE
  {
    id: 'tito_egnazio',
    name: 'Tito Egnazio',
    role: 'Mercante di grano',
    zone: 'emporio',
    x: 24,
    y: 24,
    facing: 'down',
    tunicColor: '#5B6E41',
    trimColor: '#D9B66B',
    hairColor: '#6E665F',
    skinColor: '#DFB38D',
    actRelevance: 2,
    grantsItemId: 'dichiarazione_egnazio',
    clueId: 'egnazio',
  },
  {
    id: 'banco_annona',
    name: 'Gneo Petilio (Annona)',
    role: 'Postazione delibera · Atto II',
    zone: 'emporio',
    x: 16,
    y: 25,
    facing: 'down',
    tunicColor: '#F5EEE0',
    trimColor: '#6E213C',
    hairColor: '#3E2F26',
    skinColor: '#E6BC98',
    actRelevance: 2,
    isDeliberationTrigger: 2,
  },
  {
    id: 'folla_porto',
    name: 'Folla della plebe',
    role: 'Cittadini in protesta',
    zone: 'emporio',
    x: 9,
    y: 25,
    facing: 'up',
    tunicColor: '#7D6A58',
    trimColor: '#CBB89E',
    hairColor: '#3B2D24',
    skinColor: '#DAA782',
    actRelevance: 2,
    isCrowd: true,
  },
  {
    id: 'folla_porto_2',
    name: 'Folla della plebe',
    role: 'Cittadini in protesta',
    zone: 'emporio',
    x: 11,
    y: 25,
    facing: 'up',
    tunicColor: '#8B5D46',
    trimColor: '#D2C2A8',
    hairColor: '#513D2E',
    skinColor: '#E1B590',
    isCrowd: true,
  },
  {
    id: 'folla_porto_3',
    name: 'Folla della plebe',
    role: 'Cittadini in protesta',
    zone: 'emporio',
    x: 7,
    y: 26,
    facing: 'up',
    tunicColor: '#6F6355',
    trimColor: '#BFA98E',
    hairColor: '#2E231D',
    skinColor: '#D6A47E',
    isCrowd: true,
  },
  // ACT 3 — CAMPIDOGLIO E CIRCO
  {
    id: 'lucio_aufidio',
    name: 'Lucio Aufidio',
    role: 'Banchiere (argentarius)',
    zone: 'campidoglio',
    x: 38,
    y: 14,
    facing: 'right',
    tunicColor: '#4E3C2F',
    trimColor: '#C8B99D',
    hairColor: '#7A746E',
    skinColor: '#E4BA94',
    actRelevance: 3,
    grantsItemId: 'lettera_aufidio',
    clueId: 'aufidio',
  },
  {
    id: 'cliente_fido',
    name: 'Sesto (tuo cliente)',
    role: 'Cliente della domus',
    zone: 'campidoglio',
    x: 47,
    y: 21,
    facing: 'left',
    tunicColor: '#5C6C46',
    trimColor: '#DCD0B6',
    hairColor: '#403025',
    skinColor: '#DFB18A',
    actRelevance: 3,
    grantsItemId: 'avviso_cliente',
    clueId: 'cliente',
  },
  {
    id: 'podio_ludi',
    name: 'Gneo Petilio (Ludi)',
    role: 'Podio dei Ludi · Atto III',
    zone: 'campidoglio',
    x: 43,
    y: 11,
    facing: 'down',
    tunicColor: '#F5EEE0',
    trimColor: '#6E213C',
    hairColor: '#3E2F26',
    skinColor: '#E6BC98',
    actRelevance: 3,
    isDeliberationTrigger: 3,
  },
];

export const WORLD_PICKUPS: WorldPickup[] = [
  {
    id: 'pickup_album',
    itemId: 'editto_album',
    clueId: 'album',
    label: 'Bacheca dell’Album (Editto)',
    zone: 'foro',
    x: 11,
    y: 6,
    act: 1,
    kind: 'album',
  },
  {
    id: 'pickup_tavoletta_petilio',
    itemId: 'tavoletta_petilio',
    clueId: 'petilio_tablet',
    label: 'Tavoletta cerata di Petilio',
    zone: 'foro',
    x: 9,
    y: 14,
    act: 1,
    kind: 'tablet',
  },
  {
    id: 'pickup_registro_vibio',
    itemId: 'registro_vibio',
    clueId: 'registro_vibio',
    label: 'Registro portuale di Gaio Vibio',
    zone: 'emporio',
    x: 10,
    y: 29,
    act: 2,
    kind: 'tablet',
  },
  {
    id: 'pickup_verrine',
    itemId: 'verrine_rotolo',
    clueId: 'verrine',
    label: 'Rotolo delle Verrine (70 a.C.)',
    zone: 'emporio',
    x: 28,
    y: 27,
    act: 2,
    kind: 'scroll',
  },
];

export const SOLID_TILES = new Set<TileType>([
  TileType.Wall,
  TileType.Roof,
  TileType.Column,
  TileType.Tree,
  TileType.Water,
  TileType.GranaryDoor,
  TileType.ShopWall,
  TileType.Fountain,
  TileType.Scaffold,
  TileType.BargeDeck,
]);

export interface RoadblockBarricade {
  x: number;
  y: number;
  forAct: 2 | 3;
  orientation: 'horizontal' | 'vertical';
}

export const ROADBLOCK_GUARDS: WorldNpc[] = [
  // Guard patrol blocking Vicus Tuscus (road to Emporio — Act 2) until Act 1 is completed
  {
    id: 'guard_emporio_1',
    name: 'Guardia consolare (Vicus Tuscus)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'foro',
    x: 14,
    y: 18,
    facing: 'up',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#3A281E',
    skinColor: '#DFB18A',
    roadblockForAct: 2,
    isGuard: true,
  },
  {
    id: 'guard_emporio_2',
    name: 'Capo pattuglia (Vicus Tuscus)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'foro',
    x: 16,
    y: 18,
    facing: 'up',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#2E2018',
    skinColor: '#E3B690',
    roadblockForAct: 2,
    isGuard: true,
  },
  {
    id: 'guard_emporio_3',
    name: 'Guardia consolare (Vicus Tuscus)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'foro',
    x: 18,
    y: 18,
    facing: 'up',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#453224',
    skinColor: '#DBA982',
    roadblockForAct: 2,
    isGuard: true,
  },
  // Guard patrol blocking Clivus Capitolinus & lower Circus road (Campidoglio — Act 3) until Act 2 is completed
  {
    id: 'guard_campidoglio_1',
    name: 'Guardia consolare (Clivus Capitolinus)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'foro',
    x: 32,
    y: 12,
    facing: 'left',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#3A281E',
    skinColor: '#DFB18A',
    roadblockForAct: 3,
    isGuard: true,
  },
  {
    id: 'guard_campidoglio_2',
    name: 'Capo pattuglia (Clivus Capitolinus)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'foro',
    x: 32,
    y: 13,
    facing: 'left',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#2E2018',
    skinColor: '#E3B690',
    roadblockForAct: 3,
    isGuard: true,
  },
  {
    id: 'guard_campidoglio_3',
    name: 'Guardia consolare (Accesso Circo)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'emporio',
    x: 32,
    y: 24,
    facing: 'left',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#3A281E',
    skinColor: '#DFB18A',
    roadblockForAct: 3,
    isGuard: true,
  },
  {
    id: 'guard_campidoglio_4',
    name: 'Guardia consolare (Accesso Circo)',
    role: 'Scorta urbana · Posto di blocco',
    zone: 'emporio',
    x: 32,
    y: 26,
    facing: 'left',
    tunicColor: '#9E2A2B',
    trimColor: '#D4A53B',
    hairColor: '#453224',
    skinColor: '#DBA982',
    roadblockForAct: 3,
    isGuard: true,
  },
];

export const ROADBLOCK_BARRICADES: RoadblockBarricade[] = [
  { x: 15, y: 18, forAct: 2, orientation: 'horizontal' },
  { x: 17, y: 18, forAct: 2, orientation: 'horizontal' },
  { x: 32, y: 25, forAct: 3, orientation: 'vertical' },
];

export function isRoadblockActive(forAct: 2 | 3, decisions: DecisionsRecord): boolean {
  if (forAct === 2) return !decisions[1];
  return !decisions[2];
}

export function getActiveRoadblockGuards(decisions: DecisionsRecord): WorldNpc[] {
  return ROADBLOCK_GUARDS.filter(
    (g) => g.roadblockForAct !== undefined && isRoadblockActive(g.roadblockForAct, decisions),
  );
}

export function areBedsBlockingRoad(decisions: DecisionsRecord): boolean {
  // Option A destroys the beds; Option B moves them neatly off the road; Option C leaves them blocking the road
  return decisions[1] !== 'A' && decisions[1] !== 'B';
}

export function isTileWalkable(
  x: number,
  y: number,
  grid: TileType[][],
  decisions: DecisionsRecord,
): boolean {
  if (x < 0 || y < 0 || x >= MAP_WIDTH || y >= MAP_HEIGHT) return false;
  const tile = grid[y][x];
  if (SOLID_TILES.has(tile)) return false;

  if (areBedsBlockingRoad(decisions)) {
    if (BED_TILES.some((b) => b.x === x && b.y === y)) {
      return false;
    }
  }

  // Dynamic troop roadblocks sealing future acts until the current act is completed
  for (const guard of ROADBLOCK_GUARDS) {
    if (
      guard.roadblockForAct &&
      isRoadblockActive(guard.roadblockForAct, decisions) &&
      guard.x === x &&
      guard.y === y
    ) {
      return false;
    }
  }

  for (const bar of ROADBLOCK_BARRICADES) {
    if (isRoadblockActive(bar.forAct, decisions) && bar.x === x && bar.y === y) {
      return false;
    }
  }

  for (const npc of WORLD_NPCS) {
    if (npc.x === x && npc.y === y) return false;
  }

  // Album board is a solid physical stand you interact with from adjacent tile
  if (x === 11 && y === 6) return false;

  return true;
}

export function getActGuideTarget(
  currentAct: ActNumber,
  discoveredClues: string[],
  decisions: DecisionsRecord,
): { x: number; y: number; label: string } {
  if (currentAct === 1 && !decisions[1]) {
    if (!discoveredClues.includes('album')) return { x: 11, y: 6, label: 'Leggi l’Album nel Foro' };
    if (!discoveredClues.includes('sestio')) return { x: 21, y: 13, label: 'Parla con Marco Sestio' };
    if (!discoveredClues.includes('damone')) return { x: 24, y: 11, label: 'Parla con Damone' };
    if (!discoveredClues.includes('petilio_tablet')) return { x: 9, y: 14, label: 'Raccogli la tavoletta di Petilio' };
    return { x: 16, y: 5, label: 'Delibera al Tribunal del Foro' };
  }
  if (currentAct === 2 && !decisions[2]) {
    if (!discoveredClues.includes('egnazio')) return { x: 24, y: 24, label: 'Parla con Tito Egnazio all’Emporio' };
    if (!discoveredClues.includes('registro_vibio')) return { x: 10, y: 29, label: 'Raccogli il registro sul molo' };
    if (!discoveredClues.includes('verrine')) return { x: 28, y: 27, label: 'Raccogli il rotolo delle Verrine' };
    return { x: 16, y: 25, label: 'Delibera con Petilio all’Emporio' };
  }
  if (currentAct === 3 && !decisions[3]) {
    if (!discoveredClues.includes('aufidio')) return { x: 38, y: 14, label: 'Parla con il banchiere Lucio Aufidio' };
    if (!discoveredClues.includes('cliente')) return { x: 47, y: 21, label: 'Parla con il tuo cliente al Circo' };
    return { x: 43, y: 11, label: 'Delibera al Podio dei Ludi' };
  }
  return { x: 43, y: 11, label: 'Concludi l’anno di carica' };
}
