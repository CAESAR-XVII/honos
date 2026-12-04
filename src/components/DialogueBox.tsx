import { useEffect } from 'react';
import { ChevronRight, Gavel, HelpCircle } from 'lucide-react';
import { ACTS } from '../data/historicalContent';
import type { ActNumber, ActiveDialogue, DecisionOptionId } from '../types/game';
import { LatinText } from './LatinText';

interface DialogueBoxProps {
  dialogue: ActiveDialogue;
  onAdvance: () => void;
}

export function DialogueBox({ dialogue, onAdvance }: DialogueBoxProps) {
  const line = dialogue.lines[dialogue.currentIndex];
  const isLast = dialogue.currentIndex >= dialogue.lines.length - 1;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        onAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onAdvance]);

  if (!line) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 p-3 sm:p-5 flex justify-center">
      <div
        role="dialog"
        aria-label={`Dialogo con ${line.speaker}`}
        className="pointer-events-auto rpg-frame w-full max-w-3xl p-4 sm:p-5 text-[#231A14]"
      >
        <div className="flex items-start gap-4">
          {/* Pixel-styled Portrait Badge */}
          <div
            className="hidden sm:flex h-14 w-14 shrink-0 flex-col items-center justify-center border-2 border-[#3B2B20] relative"
            style={{ backgroundColor: line.avatarColor }}
            aria-hidden="true"
          >
            <div className="h-4 w-5 bg-[#E5B891] border border-[#2A1E17]" />
            <div
              className="mt-1 h-4 w-8 border border-[#2A1E17]"
              style={{ backgroundColor: line.avatarTrim }}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-base font-bold text-[#231A14]">
                  <LatinText text={line.speaker} />
                </span>
                <span className="text-xs text-[#6B5440]">
                  <LatinText text={line.role} />
                </span>
              </div>
              <span className="font-mono-num text-[11px] text-[#7A634A]">
                {dialogue.currentIndex + 1}/{dialogue.lines.length}
              </span>
            </div>

            <p className="text-[15px] leading-relaxed text-[#2D2118]">
              <LatinText text={line.text} />
            </p>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onAdvance}
                className="inline-flex items-center gap-1 bg-[#6E213C] hover:bg-[#58192F] text-[#FAF3E3] border border-[#2B0C17] px-4 py-1.5 text-xs font-bold whitespace-nowrap"
              >
                <span>{isLast ? 'Continua' : 'Avanti'}</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DeliberationModalProps {
  act: ActNumber;
  onChoose: (optionId: DecisionOptionId) => void;
  onClose: () => void;
  onOpenInventory: () => void;
}

export function DeliberationModal({
  act,
  onChoose,
  onClose,
  onOpenInventory,
}: DeliberationModalProps) {
  const actDef = ACTS[act];

  return (
    <div className="fixed inset-0 z-40 bg-[#140E0A]/75 flex items-center justify-center p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deliberation-heading"
        className="rpg-frame w-full max-w-3xl p-5 sm:p-7 text-[#231A14] my-auto space-y-5"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#CBB99B] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono-num font-semibold text-[#6E213C]">
              <Gavel className="h-4 w-4" aria-hidden="true" />
              <span>{actDef.seasonLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                <LatinText text={actDef.latinDuty} />
              </span>
            </div>
            <h2 id="deliberation-heading" className="font-display text-xl sm:text-2xl font-bold text-[#231A14]">
              <LatinText text={actDef.deliberationTitle} />
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenInventory}
            className="inline-flex items-center gap-1.5 border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] px-3 py-1.5 text-xs font-semibold text-[#3B2B20] whitespace-nowrap shrink-0"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Rileggi documenti
          </button>
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-[#36281E]">
          <LatinText text={actDef.deliberationPrompt} />
        </p>

        <div className="space-y-3">
          {actDef.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChoose(opt.id)}
              className="w-full text-left bg-[#FAF6ED] hover:bg-[#EFE6D5] border-2 border-[#9B8568] hover:border-[#6E213C] p-4 transition-colors group"
            >
              <div className="font-semibold text-sm sm:text-base text-[#231A14] group-hover:text-[#6E213C]">
                <LatinText text={opt.title} />
              </div>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#4A392C]">
                <LatinText text={opt.description} />
              </p>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-[#6B5440]">
            Ogni scelta modifica i tre indicatori e cambia concretamente la mappa di Roma.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] px-4 py-1.5 text-xs font-semibold text-[#3B2B20] whitespace-nowrap"
          >
            Rimanda la delibera
          </button>
        </div>
      </div>
    </div>
  );
}
