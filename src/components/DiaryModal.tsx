import { BookMarked, X } from 'lucide-react';
import { ACTS, RESEARCH_QUESTION } from '../data/historicalContent';
import type { ActNumber, DecisionsRecord } from '../types/game';
import { LatinText } from './LatinText';

interface DiaryModalProps {
  decisions: DecisionsRecord;
  diaryNotes: Record<number, string>;
  onUpdateNote: (act: number, value: string) => void;
  onClose: () => void;
}

export function DiaryModal({ decisions, diaryNotes, onUpdateNote, onClose }: DiaryModalProps) {
  const acts: ActNumber[] = [1, 2, 3];

  return (
    <div className="fixed inset-0 z-50 bg-[#140E0A]/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="diary-title"
        className="rpg-frame w-full max-w-3xl max-h-[86vh] flex flex-col text-[#231A14]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#CBB99B] px-5 py-4 bg-[#EFE6D5]">
          <div className="flex items-start gap-2.5">
            <BookMarked className="h-5 w-5 text-[#6E213C] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="diary-title" className="font-display text-lg font-bold text-[#231A14]">
                Diario della ricerca
              </h2>
              <p className="text-xs text-[#4A392C]">
                Ripercorri la domanda storica iniziale e annota come cambiano le tue ipotesi dopo ogni atto.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Diario della ricerca"
            className="p-2 border border-[#8C755A] bg-[#FAF6ED] hover:bg-[#E5D7BF] text-[#3B2B20]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5 flex-1">
          <section className="bg-[#FAF6ED] border border-[#BFA98B] p-4 space-y-1.5">
            <div className="text-xs font-mono-num font-semibold text-[#6E213C]">
              DOMANDA DI RICERCA INIZIALE
            </div>
            <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-[#231A14]">
              <LatinText text={RESEARCH_QUESTION} />
            </p>
          </section>

          <div className="space-y-4">
            {acts.map((actNum) => {
              const actDef = ACTS[actNum];
              const choiceId = decisions[actNum];
              const chosenOption = actDef.options.find((o) => o.id === choiceId);

              return (
                <section key={actNum} className="bg-[#FAF6ED] border border-[#CBB99B] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#231A14]">
                      <LatinText text={actDef.title} /> · {actDef.seasonLabel}
                    </h3>
                    <span className="text-xs font-mono-num text-[#6B5440]">
                      {chosenOption ? `Scelta: ${chosenOption.shortLabel}` : 'In corso'}
                    </span>
                  </div>

                  {chosenOption && (
                    <p className="text-xs leading-relaxed text-[#4A392C] bg-[#EFE6D5] p-2.5 border border-[#D8C9AE]">
                      <strong className="text-[#231A14]">
                        Concetto storico emerso (<LatinText text={chosenOption.historicalConcept} />):
                      </strong>{' '}
                      <LatinText text={chosenOption.antiPresentismNote} />
                    </p>
                  )}

                  <label htmlFor={`diary-act-${actNum}`} className="block text-xs font-medium text-[#3B2B20]">
                    <LatinText text={actDef.diaryReflectionPrompt} />
                  </label>
                  <textarea
                    id={`diary-act-${actNum}`}
                    rows={2}
                    value={diaryNotes[actNum] ?? ''}
                    onChange={(e) => onUpdateNote(actNum, e.target.value)}
                    placeholder="Annota qui le tue osservazioni storiche (facoltativo, ripreso nella scheda finale)..."
                    className="w-full bg-[#F6EFE2] border border-[#A89476] p-2.5 text-xs sm:text-sm text-[#231A14] placeholder:text-[#8E7B64] focus:outline-none focus:border-[#6E213C]"
                  />
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
