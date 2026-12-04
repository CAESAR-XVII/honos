import { useState } from 'react';
import { Backpack, BookOpen, ScrollText, X } from 'lucide-react';
import { DIEGETIC_ITEMS } from '../data/historicalContent';
import { LatinText } from './LatinText';

interface InventoryModalProps {
  collectedItemIds: string[];
  onClose: () => void;
  onOpenArchive: () => void;
}

export function InventoryModal({
  collectedItemIds,
  onClose,
  onOpenArchive,
}: InventoryModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(collectedItemIds[0] ?? null);
  const [showLatin, setShowLatin] = useState(false);

  const items = collectedItemIds
    .map((id) => DIEGETIC_ITEMS[id])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const activeItem = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  return (
    <div className="fixed inset-0 z-50 bg-[#140E0A]/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-title"
        className="rpg-frame w-full max-w-4xl max-h-[88vh] flex flex-col text-[#231A14]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#CBB99B] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Backpack className="h-5 w-5 text-[#6E213C]" aria-hidden="true" />
            <div>
              <h2 id="inventory-title" className="font-display text-lg font-bold text-[#231A14]">
                Borsa dell’Edile — Atti e documenti del 63 a.C.
              </h2>
              <p className="text-xs text-[#6B5440]">
                Piano diegetico: qui trovi solo documenti realisticamente esistenti a Roma nel 63 a.C.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Borsa"
            className="p-2 border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] text-[#3B2B20]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <ScrollText className="h-8 w-8 text-[#8C755A] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#3B2B20]">La borsa è ancora vuota.</p>
            <p className="text-xs text-[#6B5440] max-w-md mx-auto">
              Esplora il Foro Romano: leggi l’album bianco dell’editto, parla con Marco Sestio e raccogli le
              tavolette cerate o i rotoli scintillanti a terra.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-0 flex-1 overflow-hidden">
            {/* Left List */}
            <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#CBB99B] overflow-y-auto p-3 space-y-2 bg-[#EFE6D5]/60">
              {items.map((item) => {
                const isSelected = activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setShowLatin(false);
                    }}
                    className={`w-full text-left p-3 border transition-colors ${
                      isSelected
                        ? 'bg-[#FAF6ED] border-[#6E213C] text-[#231A14]'
                        : 'bg-[#F6EFE2] border-[#CBB99B] hover:bg-[#FAF6ED] text-[#3B2B20]'
                    }`}
                  >
                    <div className="text-[11px] font-mono-num font-semibold text-[#6E213C]">
                      Atto {item.act} · [{item.tag}]
                    </div>
                    <div className="mt-0.5 text-sm font-semibold leading-snug">
                      <LatinText text={item.title} />
                    </div>
                    <div className="mt-0.5 text-xs text-[#6B5440]">
                      <LatinText text={item.locationLabel} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Document Reader */}
            <div className="md:col-span-7 overflow-y-auto p-5 space-y-4">
              {activeItem && (
                <>
                  <div className="space-y-1.5 border-b border-[#D6C5A7] pb-3">
                    <div className="text-xs font-mono-num font-semibold text-[#6E213C]">
                      [{activeItem.tag}]
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#231A14]">
                      <LatinText text={activeItem.title} />
                    </h3>
                    <p className="text-xs text-[#6B5440]">
                      <LatinText text={activeItem.subtitle} />
                      {activeItem.sourceRef ? (
                        <>
                          {' · '}
                          <LatinText text={activeItem.sourceRef} />
                        </>
                      ) : null}
                    </p>
                  </div>

                  <blockquote className="bg-[#FAF6ED] border border-[#CBB99B] p-4 text-sm sm:text-[15px] leading-relaxed text-[#231A14]">
                    <LatinText text={activeItem.content} />
                  </blockquote>

                  {activeItem.latinText && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setShowLatin((v) => !v)}
                        className="inline-flex items-center gap-1.5 border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] px-3 py-1.5 text-xs font-semibold text-[#3B2B20]"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        {showLatin ? 'Nascondi testo latino originale' : 'Leggi testo latino originale (70 a.C.)'}
                      </button>
                      {showLatin && (
                        <p className="text-xs sm:text-sm italic font-bold leading-relaxed text-[#5C1A31] bg-[#FAF6ED] border border-[#D4C3A6] p-3">
                          {activeItem.latinText}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="bg-[#EFE6D5] border border-[#CBB99B] p-3.5 text-xs leading-relaxed text-[#4A392C] space-y-2">
                    <p>
                      <strong className="text-[#231A14]">Nota di metodo:</strong>{' '}
                      <LatinText text={activeItem.historicalNote} />
                    </p>
                    <button
                      type="button"
                      onClick={onOpenArchive}
                      className="text-xs font-bold text-[#6E213C] underline underline-offset-2 hover:text-[#4B1427]"
                    >
                      Apri l’Archivio dello Storico per vedere le fonti antiche autentiche collegate
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
