import {
  Archive,
  Backpack,
  BookA,
  BookMarked,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Hand,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ACTS } from '../data/historicalContent';
import { LATIN_GLOSSARY } from '../data/latinGlossary';
import { getActClueProgress } from '../game/rules';
import { ZONE_LABELS, getActGuideTarget } from '../game/worldMap';
import type { ActNumber, DecisionsRecord, PlayerStats, StatDelta, ZoneId } from '../types/game';
import type { VirtualInputRef } from './GameCanvas';
import { LatinText } from './LatinText';

interface HudBarProps {
  playerName: string;
  currentAct: ActNumber;
  currentZone: ZoneId;
  stats: PlayerStats;
  lastDelta: StatDelta | null;
  collectedCount: number;
  unlockedArchiveCount: number;
  discoveredClues: string[];
  decisions: DecisionsRecord;
  yearFinished: boolean;
  muted: boolean;
  virtualInputRef: React.MutableRefObject<VirtualInputRef>;
  onOpenInventory: () => void;
  onOpenArchive: () => void;
  onOpenDiary: () => void;
  onOpenGlossary: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onFinishYear: () => void;
}

function StatMeter({
  label,
  value,
  delta,
  barColor,
}: {
  label: string;
  value: number;
  delta?: number;
  barColor: string;
}) {
  return (
    <div className="min-w-[104px] sm:min-w-[124px]">
      <div className="flex items-baseline justify-between gap-1 text-[11px] font-semibold text-[#F4E9D4]">
        <span className="italic font-bold text-[#F5D68E]">{label}</span>
        <span className="font-mono-num text-[#FAF3E3]">
          {value}
          {delta !== undefined && delta !== 0 && (
            <span className={delta > 0 ? 'ml-1 text-[#9BE09B]' : 'ml-1 text-[#F49A8E]'}>
              {delta > 0 ? `+${delta}` : delta}
            </span>
          )}
        </span>
      </div>
      <div className="mt-1 h-2.5 w-full bg-[#150F0B] border border-[#6E563B] overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${value}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export function HudBar({
  playerName,
  currentAct,
  currentZone,
  stats,
  lastDelta,
  collectedCount,
  unlockedArchiveCount,
  discoveredClues,
  decisions,
  yearFinished,
  muted,
  virtualInputRef,
  onOpenInventory,
  onOpenArchive,
  onOpenDiary,
  onOpenGlossary,
  onToggleMute,
  onPause,
  onFinishYear,
}: HudBarProps) {
  const actDef = ACTS[currentAct];
  const progress = getActClueProgress(currentAct, discoveredClues);
  const guide = getActGuideTarget(currentAct, discoveredClues, decisions);

  const setDir = (dir: 'up' | 'down' | 'left' | 'right', active: boolean) => {
    virtualInputRef.current[dir] = active;
  };

  const triggerAction = () => {
    virtualInputRef.current.interactQueued = true;
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top Compact RPG HUD */}
      <div className="flex flex-col gap-2">
        <div className="pointer-events-auto rpg-frame-dark flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3.5 py-2.5 text-[#FAF3E3]">
          {/* Identity & Calendar */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[#FAF3E3] truncate max-w-[160px] sm:max-w-[220px]">
                {playerName}
              </div>
              <div className="text-[11px] font-mono-num text-[#DFC48F] whitespace-nowrap">
                {actDef.seasonLabel} · {ZONE_LABELS[currentZone].name}
              </div>
            </div>
          </div>

          {/* 3 Interdependent Roman Meters */}
          <div className="flex items-center gap-3 sm:gap-4" aria-label="Indicatori della magistratura">
            <StatMeter
              label="Patrimonium"
              value={stats.patrimonium}
              delta={lastDelta?.patrimonium}
              barColor="#D4A53B"
            />
            <StatMeter
              label="Gratia"
              value={stats.gratia}
              delta={lastDelta?.gratia}
              barColor="#5F9A52"
            />
            <StatMeter
              label="Auctoritas"
              value={stats.auctoritas}
              delta={lastDelta?.auctoritas}
              barColor="#A93C5D"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenInventory();
              }}
              className="inline-flex items-center gap-1.5 bg-[#3A2B20] hover:bg-[#4D3A2B] border border-[#8C6D46] px-2.5 py-1.5 text-xs font-semibold text-[#FAF3E3] whitespace-nowrap"
            >
              <Backpack className="h-3.5 w-3.5 text-[#DFC48F]" aria-hidden="true" />
              <span>Borsa ({collectedCount})</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenArchive();
              }}
              className="inline-flex items-center gap-1.5 bg-[#6E213C] hover:bg-[#822848] border border-[#C2869A] px-2.5 py-1.5 text-xs font-semibold text-[#FAF3E3] whitespace-nowrap"
            >
              <Archive className="h-3.5 w-3.5 text-[#F7DFB0]" aria-hidden="true" />
              <span>Archivio ({unlockedArchiveCount})</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenDiary();
              }}
              className="inline-flex items-center gap-1.5 bg-[#3A2B20] hover:bg-[#4D3A2B] border border-[#8C6D46] px-2.5 py-1.5 text-xs font-semibold text-[#FAF3E3] whitespace-nowrap"
            >
              <BookMarked className="h-3.5 w-3.5 text-[#DFC48F]" aria-hidden="true" />
              <span className="hidden md:inline">Diario</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenGlossary();
              }}
              className="inline-flex items-center gap-1.5 bg-[#3A2B20] hover:bg-[#4D3A2B] border border-[#8C6D46] px-2.5 py-1.5 text-xs font-semibold text-[#FAF3E3] whitespace-nowrap"
            >
              <BookA className="h-3.5 w-3.5 text-[#DFC48F]" aria-hidden="true" />
              <span>Glossario ({LATIN_GLOSSARY.length})</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Attiva audio' : 'Disattiva audio'}
              className="p-1.5 bg-[#3A2B20] hover:bg-[#4D3A2B] border border-[#8C6D46] text-[#FAF3E3]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pausa"
              className="p-1.5 bg-[#3A2B20] hover:bg-[#4D3A2B] border border-[#8C6D46] text-[#FAF3E3]"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact Unobtrusive Act Objective Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto bg-[#241B15]/95 border border-[#8C6D46] px-3 py-1.5 text-xs text-[#F4E9D4] flex items-center gap-2">
            <span className="font-semibold text-[#DFC48F]">
              <LatinText text={actDef.title} tone="dark" />:
            </span>
            <span>
              <LatinText text={guide.label} tone="dark" />
            </span>
            {!yearFinished && (
              <span className="font-mono-num text-[#C9B699]">
                ({progress.found}/{progress.total} prove)
              </span>
            )}
          </div>

          {yearFinished && (
            <button
              type="button"
              onClick={onFinishYear}
              className="pointer-events-auto bg-[#6E213C] hover:bg-[#58192F] text-[#FAF3E3] border-2 border-[#DFC48F] px-4 py-1.5 text-xs font-bold whitespace-nowrap shadow-md"
            >
              Concludi l’anno di carica (Esito e Cronache)
            </button>
          )}
        </div>
      </div>

      {/* Bottom Corner On-Screen D-Pad & Action Button for Mouse / Touch Players */}
      <div className="flex items-end justify-between gap-4 pb-1">
        {/* D-Pad */}
        <div
          className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1 w-28 h-28 select-none"
          aria-label="Controlli direzionali su schermo"
        >
          <div />
          <button
            type="button"
            aria-label="Muovi su"
            onPointerDown={() => setDir('up', true)}
            onPointerUp={() => setDir('up', false)}
            onPointerLeave={() => setDir('up', false)}
            onPointerCancel={() => setDir('up', false)}
            className="flex items-center justify-center bg-[#241B15]/90 active:bg-[#6E213C] border border-[#8C6D46] text-[#FAF3E3]"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <div />

          <button
            type="button"
            aria-label="Muovi sinistra"
            onPointerDown={() => setDir('left', true)}
            onPointerUp={() => setDir('left', false)}
            onPointerLeave={() => setDir('left', false)}
            onPointerCancel={() => setDir('left', false)}
            className="flex items-center justify-center bg-[#241B15]/90 active:bg-[#6E213C] border border-[#8C6D46] text-[#FAF3E3]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="bg-[#241B15]/70 border border-[#6E563B]" />
          <button
            type="button"
            aria-label="Muovi destra"
            onPointerDown={() => setDir('right', true)}
            onPointerUp={() => setDir('right', false)}
            onPointerLeave={() => setDir('right', false)}
            onPointerCancel={() => setDir('right', false)}
            className="flex items-center justify-center bg-[#241B15]/90 active:bg-[#6E213C] border border-[#8C6D46] text-[#FAF3E3]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div />
          <button
            type="button"
            aria-label="Muovi giù"
            onPointerDown={() => setDir('down', true)}
            onPointerUp={() => setDir('down', false)}
            onPointerLeave={() => setDir('down', false)}
            onPointerCancel={() => setDir('down', false)}
            className="flex items-center justify-center bg-[#241B15]/90 active:bg-[#6E213C] border border-[#8C6D46] text-[#FAF3E3]"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <div />
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            triggerAction();
          }}
          className="pointer-events-auto inline-flex items-center gap-2 bg-[#6E213C] hover:bg-[#58192F] active:translate-y-[1px] text-[#FAF3E3] border-2 border-[#DFC48F] px-5 py-3 text-sm font-bold shadow-lg whitespace-nowrap"
        >
          <Hand className="h-4 w-4 text-[#DFC48F]" aria-hidden="true" />
          Azione (E)
        </button>
      </div>
    </div>
  );
}
