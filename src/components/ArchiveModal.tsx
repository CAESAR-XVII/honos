import { useState } from 'react';
import { Archive, BookOpen, Lock, X } from 'lucide-react';
import { ARCHIVE_SOURCES } from '../data/historicalContent';
import { LatinText } from './LatinText';

interface ArchiveModalProps {
  unlockedIds: string[];
  onClose: () => void;
}

export function ArchiveModal({ unlockedIds, onClose }: ArchiveModalProps) {
  const [expandedLatin, setExpandedLatin] = useState<Record<string, boolean>>({});
  const [filterAct, setFilterAct] = useState<'all' | 1 | 2 | 3>('all');

  const toggleLatin = (id: string) => {
    setExpandedLatin((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filtered = ARCHIVE_SOURCES.filter((src) => filterAct === 'all' || src.act === filterAct);
  const unlockedCount = ARCHIVE_SOURCES.filter((s) => unlockedIds.includes(s.id)).length;

  return (
    <div className="fixed inset-0 z-50 bg-[#140E0A]/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-title"
        className="rpg-frame w-full max-w-4xl max-h-[88vh] flex flex-col text-[#231A14]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#CBB99B] px-5 py-4 bg-[#EFE6D5]">
          <div className="flex items-start gap-2.5">
            <Archive className="h-5 w-5 text-[#6E213C] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="archive-title" className="font-display text-lg sm:text-xl font-bold text-[#231A14]">
                Archivio dello Storico — Come lo sappiamo oggi?
              </h2>
              <p className="text-xs text-[#4A392C] mt-0.5">
                Piano storiografico (nel tuo presente): fonti primarie autentiche, anche posteriori al 63 a.C., da cui
                gli storici ricavano le regole e i fatti della simulazione ({unlockedCount}/{ARCHIVE_SOURCES.length}{' '}
                sbloccate).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Archivio dello Storico"
            className="p-2 border border-[#8C755A] bg-[#FAF6ED] hover:bg-[#E5D7BF] text-[#3B2B20]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#D6C5A7] px-5 py-2.5 bg-[#F6EFE2]">
          <span className="text-xs font-semibold text-[#5B4837] mr-1">Filtra per atto:</span>
          {(['all', 1, 2, 3] as const).map((tab) => (
            <button
              key={String(tab)}
              type="button"
              onClick={() => setFilterAct(tab)}
              className={`px-3 py-1 text-xs font-semibold border transition-colors whitespace-nowrap ${
                filterAct === tab
                  ? 'bg-[#6E213C] text-[#FAF3E3] border-[#3B1220]'
                  : 'bg-[#FAF6ED] text-[#3B2B20] border-[#BFA98B] hover:bg-[#EFE6D5]'
              }`}
            >
              {tab === 'all' ? 'Tutte le fonti' : `Atto ${tab}`}
            </button>
          ))}
        </div>

        {/* Sources List */}
        <div className="overflow-y-auto p-5 space-y-4 flex-1">
          {filtered.map((source) => {
            const isUnlocked = unlockedIds.includes(source.id);
            const showLatin = Boolean(expandedLatin[source.id]);

            if (!isUnlocked) {
              return (
                <div
                  key={source.id}
                  className="bg-[#EFE6D5]/70 border border-dashed border-[#A89476] p-4 flex items-center gap-3 text-[#6B5440]"
                >
                  <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="text-xs sm:text-sm">
                    <span className="font-semibold text-[#4A392C]">Fonte dell’Atto {source.act} ancora sigillata</span>
                    <span aria-hidden="true"> · </span>
                    <span>Esplora la mappa, raccogli i documenti e delibera per sbloccarla.</span>
                  </div>
                </div>
              );
            }

            return (
              <article
                key={source.id}
                className="bg-[#FAF6ED] border border-[#BFA98B] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2D5BE] pb-2.5">
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono-num font-semibold text-[#6E213C]">
                      [{source.tag}] · Atto {source.act} · <LatinText text={source.conceptFocus} />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#231A14]">
                      {source.author}, <strong className="italic font-bold text-[#5C1A31]">{source.workAndRef}</strong>{' '}
                      — <LatinText text={source.title} />
                    </h3>
                    <p className="text-xs text-[#6B5440]">Datazione della fonte: {source.compositionPeriod}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLatin(source.id)}
                    className="inline-flex items-center gap-1.5 border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] px-3 py-1.5 text-xs font-semibold text-[#3B2B20] whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {showLatin ? 'Nascondi latino' : 'Testo latino originale'}
                  </button>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#231A14]">
                  <LatinText text={source.italianText} />
                </p>

                {showLatin && (
                  <p className="text-xs sm:text-sm italic font-bold leading-relaxed text-[#5C1A31] bg-[#F2E9D8] border border-[#D4C3A6] p-3">
                    {source.latinText}
                  </p>
                )}

                <p className="text-xs leading-relaxed text-[#4F3D2E] bg-[#EFE6D5]/75 p-3 border border-[#DDD0B8]">
                  <strong className="text-[#231A14]">Distanza cronologica e sourcing:</strong>{' '}
                  <LatinText text={source.sourcingNote} />
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
