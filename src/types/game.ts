export type GameScreen = 'title' | 'ius_honorum' | 'playing' | 'paused' | 'epilogue';

export type GenderChoice = 'uomo' | 'donna';

export type ActNumber = 1 | 2 | 3;

export type DecisionOptionId = 'A' | 'B' | 'C';

export type ZoneId = 'foro' | 'emporio' | 'campidoglio';

export type Direction = 'down' | 'up' | 'left' | 'right';

export interface PlayerStats {
  patrimonium: number;
  gratia: number;
  auctoritas: number;
}

export interface StatDelta {
  patrimonium: number;
  gratia: number;
  auctoritas: number;
}

export type EpistemologicalTag =
  | 'EDITTO VIGENTE · 63 a.C.'
  | 'FONTE PRIMARIA COEVA · 70 a.C.'
  | 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE'
  | 'FONTE PRIMARIA AUTENTICA';

export interface DiegeticItem {
  id: string;
  act: ActNumber;
  title: string;
  subtitle: string;
  tag: EpistemologicalTag;
  locationLabel: string;
  summary: string;
  content: string;
  latinText?: string;
  sourceRef?: string;
  historicalNote: string;
  unlocksArchiveIds: string[];
}

export interface ArchiveSource {
  id: string;
  act: ActNumber | 'diacronia' | 'ius_honorum';
  author: string;
  workAndRef: string;
  compositionPeriod: string;
  tag: 'FONTE PRIMARIA AUTENTICA';
  title: string;
  sourcingNote: string;
  italianText: string;
  latinText: string;
  conceptFocus: string;
}

export interface DeliberationOption {
  id: DecisionOptionId;
  title: string;
  shortLabel: string;
  description: string;
  delta: StatDelta;
  outcomeTitle: string;
  outcomeNarrative: string;
  historicalConcept: string;
  antiPresentismNote: string;
  mapEffectDescription: string;
}

export interface ActDefinition {
  act: ActNumber;
  seasonLabel: string;
  title: string;
  latinDuty: string;
  zone: ZoneId;
  zoneName: string;
  requiredClues: string[];
  deliberationTitle: string;
  deliberationPrompt: string;
  options: DeliberationOption[];
  unlocksArchiveIdsOnComplete: string[];
  diaryReflectionPrompt: string;
}

export interface DialogueLine {
  speaker: string;
  role: string;
  avatarColor: string;
  avatarTrim: string;
  text: string;
}

export interface ActiveDialogue {
  id: string;
  lines: DialogueLine[];
  currentIndex: number;
  onCompleteAction?:
    | { type: 'none' }
    | { type: 'open_deliberation'; act: ActNumber }
    | { type: 'finish_year' };
}

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  zone: ZoneId;
  x: number;
  y: number;
  facing: Direction;
  tunicColor: string;
  trimColor: string;
  hairColor: string;
  skinColor: string;
  actRelevance?: ActNumber;
  grantsItemId?: string;
  isDeliberationTrigger?: ActNumber;
  clueId?: string;
  isCrowd?: boolean;
  roadblockForAct?: 2 | 3;
  isGuard?: boolean;
}

export interface WorldPickup {
  id: string;
  itemId: string;
  clueId: string;
  label: string;
  zone: ZoneId;
  x: number;
  y: number;
  act: ActNumber;
  kind: 'scroll' | 'tablet' | 'album';
}

export interface DecisionsRecord {
  1?: DecisionOptionId;
  2?: DecisionOptionId;
  3?: DecisionOptionId;
}

export interface PraetorshipProfile {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  historicalAnalysis: string;
}

export interface ContrastingChronicles {
  senatorial: {
    title: string;
    authorPersona: string;
    paragraphs: string[];
  };
  plebeian: {
    title: string;
    authorPersona: string;
    paragraphs: string[];
  };
}

export interface GameStateSnapshot {
  screen: GameScreen;
  playerName: string;
  currentAct: ActNumber;
  yearFinished: boolean;
  stats: PlayerStats;
  lastDelta: StatDelta | null;
  collectedItemIds: string[];
  discoveredClues: string[];
  decisions: DecisionsRecord;
  unlockedArchiveIds: string[];
  diaryNotes: Record<number, string>;
}
