import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVE_SOURCES, DIACHRONIC_SOURCES, DIEGETIC_ITEMS } from '../data/historicalContent';
import { LATIN_GLOSSARY, segmentLatinTerms } from '../data/latinGlossary';
import {
  INITIAL_STATS,
  applyDecision,
  clampStat,
  evaluatePraetorshipProfile,
  generateContrastingChronicles,
  getActClueProgress,
} from './rules';
import {
  BED_TILES,
  ROADBLOCK_BARRICADES,
  ROADBLOCK_GUARDS,
  areBedsBlockingRoad,
  createRomaTilemap,
  isRoadblockActive,
  isTileWalkable,
} from './worldMap';

test('initial stats match specification (P=70, G=45, A=50)', () => {
  assert.deepEqual(INITIAL_STATS, { patrimonium: 70, gratia: 45, auctoritas: 50 });
});

test('clampStat clamps strictly between 0 and 100', () => {
  assert.equal(clampStat(-20), 0);
  assert.equal(clampStat(135), 100);
  assert.equal(clampStat(42.6), 43);
});

test('Act 1 Option A updates stats accurately and clears Damone beds from map', () => {
  const grid = createRomaTilemap();
  assert.equal(areBedsBlockingRoad({}), true);
  assert.equal(isTileWalkable(BED_TILES[0].x, BED_TILES[0].y, grid, {}), false);

  const res = applyDecision(INITIAL_STATS, {}, 1, 'A');
  assert.deepEqual(res.nextStats, { patrimonium: 70, gratia: 60, auctoritas: 35 });
  assert.equal(res.nextAct, 2);
  assert.equal(res.yearFinished, false);
  assert.equal(areBedsBlockingRoad(res.nextDecisions), false);
  assert.equal(isTileWalkable(BED_TILES[0].x, BED_TILES[0].y, grid, res.nextDecisions), true);
});

test('Act 1 Option C leaves beds blocking road and penalizes P/G while raising A', () => {
  const grid = createRomaTilemap();
  const res = applyDecision(INITIAL_STATS, {}, 1, 'C');
  assert.deepEqual(res.nextStats, { patrimonium: 65, gratia: 30, auctoritas: 60 });
  assert.equal(areBedsBlockingRoad(res.nextDecisions), true);
  assert.equal(isTileWalkable(BED_TILES[0].x, BED_TILES[0].y, grid, res.nextDecisions), false);
});

test('full 3-act sequence A -> A -> A yields popularis debt profile', () => {
  const r1 = applyDecision(INITIAL_STATS, {}, 1, 'A');
  const r2 = applyDecision(r1.nextStats, r1.nextDecisions, 2, 'A');
  const r3 = applyDecision(r2.nextStats, r2.nextDecisions, 3, 'A');

  assert.equal(r3.yearFinished, true);
  assert.deepEqual(r3.nextStats, { patrimonium: 20, gratia: 100, auctoritas: 10 });
  const profile = evaluatePraetorshipProfile(r3.nextStats);
  assert.equal(profile.id, 'astro_popularis');
});

test('full 3-act sequence B -> B -> B yields balanced praetorship favorite profile', () => {
  const r1 = applyDecision(INITIAL_STATS, {}, 1, 'B');
  const r2 = applyDecision(r1.nextStats, r1.nextDecisions, 2, 'B');
  const r3 = applyDecision(r2.nextStats, r2.nextDecisions, 3, 'B');

  assert.deepEqual(r3.nextStats, { patrimonium: 50, gratia: 65, auctoritas: 90 });
  const profile = evaluatePraetorshipProfile(r3.nextStats);
  assert.equal(profile.id, 'candidato_favorito');
});

test('full 3-act austerity C -> C -> C triggers anti-presentism career block or senatorial profile', () => {
  const r1 = applyDecision(INITIAL_STATS, {}, 1, 'C');
  const r2 = applyDecision(r1.nextStats, r1.nextDecisions, 2, 'C');
  const r3 = applyDecision(r2.nextStats, r2.nextDecisions, 3, 'C');

  assert.deepEqual(r3.nextStats, { patrimonium: 60, gratia: 0, auctoritas: 60 });
  const profile = evaluatePraetorshipProfile(r3.nextStats);
  assert.equal(profile.id, 'patrizio_senatorio');

  const blocked = evaluatePraetorshipProfile({ patrimonium: 70, gratia: 20, auctoritas: 45 });
  assert.equal(blocked.id, 'carriera_bloccata');
});

test('act clue progress unlocks deliberation only when all required clues are collected', () => {
  assert.equal(getActClueProgress(1, ['album', 'sestio']).ready, false);
  assert.equal(getActClueProgress(1, ['album', 'sestio', 'damone', 'petilio_tablet']).ready, true);
  assert.equal(getActClueProgress(2, ['egnazio', 'registro_vibio', 'verrine']).ready, true);
  assert.equal(getActClueProgress(3, ['aufidio', 'cliente']).ready, true);
});

test('contrasting chronicles reflect exact player decisions and player name', () => {
  const chronicles = generateContrastingChronicles(
    'Marco Claudio',
    { 1: 'A', 2: 'B', 3: 'C' },
    { patrimonium: 65, gratia: 40, auctoritas: 45 },
  );
  assert.equal(chronicles.senatorial.paragraphs.length, 3);
  assert.equal(chronicles.plebeian.paragraphs.length, 3);
  assert.ok(chronicles.senatorial.paragraphs[0].includes('Marco Claudio'));
  assert.ok(chronicles.plebeian.paragraphs[0].includes('spezzando i letti'));
  assert.ok(chronicles.plebeian.paragraphs[2].includes('giochi poveri'));
});

test('chronological rigor: no post-63 a.C. author appears inside diegetic 63 a.C. item texts', () => {
  const forbiddenPost63Authors = [
    'Ulpiano',
    'Gaio,',
    'Paolo',
    'Svetonio',
    'Tacito',
    'Pomponio',
    'Tito Livio',
    'De officiis',
    'De legibus',
    'Varrone',
  ];

  for (const item of Object.values(DIEGETIC_ITEMS)) {
    const diegeticCorpus = `${item.title} ${item.subtitle} ${item.content}`;
    for (const forbidden of forbiddenPost63Authors) {
      assert.equal(
        diegeticCorpus.includes(forbidden),
        false,
        `Anachronism found in diegetic item ${item.id}: ${forbidden}`,
      );
    }
  }

  // Ensure all authentic historical sources exist in Archive + Diachronic collections
  assert.equal(ARCHIVE_SOURCES.length, 9);
  assert.equal(DIACHRONIC_SOURCES.length, 2);
});

test('troop roadblocks completely seal Act 2 and Act 3 roads until prerequisite acts are completed', () => {
  const grid = createRomaTilemap();

  // Initially (Act 1): both Act 2 (Vicus Tuscus) and Act 3 (Campidoglio) roadblocks are active
  assert.equal(isRoadblockActive(2, {}), true);
  assert.equal(isRoadblockActive(3, {}), true);

  // Every tile across y=18 (x=1..32) must be non-walkable during Act 1
  for (let x = 1; x <= 32; x++) {
    assert.equal(isTileWalkable(x, 18, grid, {}), false, `Tile (${x},18) leaked past Act 2 roadblock`);
  }

  // Every tile along x=32 (y=1..34) must be non-walkable during Act 1
  for (let y = 1; y <= 34; y++) {
    assert.equal(isTileWalkable(32, y, grid, {}), false, `Tile (32,${y}) leaked past Act 3 roadblock`);
  }

  // After Act 1 completes: Vicus Tuscus (x=14..18, y=18) becomes walkable, Campidoglio stays locked
  const afterAct1 = { 1: 'B' as const };
  assert.equal(isRoadblockActive(2, afterAct1), false);
  assert.equal(isRoadblockActive(3, afterAct1), true);
  for (let x = 14; x <= 18; x++) {
    assert.equal(isTileWalkable(x, 18, grid, afterAct1), true, `Vicus Tuscus (${x},18) should be open after Act 1`);
  }
  assert.equal(isTileWalkable(32, 12, grid, afterAct1), false);
  assert.equal(isTileWalkable(32, 25, grid, afterAct1), false);

  // After Act 2 completes: Campidoglio upper (y=12..13) and lower (y=24..26) roads open completely
  const afterAct2 = { 1: 'B' as const, 2: 'A' as const };
  assert.equal(isRoadblockActive(3, afterAct2), false);
  assert.equal(isTileWalkable(32, 12, grid, afterAct2), true);
  assert.equal(isTileWalkable(32, 13, grid, afterAct2), true);
  assert.equal(isTileWalkable(32, 24, grid, afterAct2), true);
  assert.equal(isTileWalkable(32, 25, grid, afterAct2), true);
  assert.equal(isTileWalkable(32, 26, grid, afterAct2), true);

  assert.ok(ROADBLOCK_GUARDS.length >= 5);
  assert.ok(ROADBLOCK_BARRICADES.length >= 2);
});

test('Latin glossary and bold-italic segmentation accurately detect Latin terms without breaking Italian text', () => {
  assert.ok(LATIN_GLOSSARY.length >= 25);

  const sample = 'Indossi la toga praetexta sul Tribunal e temi la intercessio nei Ludi Romani.';
  const segments = segmentLatinTerms(sample);
  const latinMatches = segments.filter((s) => s.isLatin).map((s) => s.text);

  assert.deepEqual(latinMatches, ['toga praetexta', 'Tribunal', 'intercessio', 'Ludi Romani']);
  assert.equal(segments.map((s) => s.text).join(''), sample);
});
