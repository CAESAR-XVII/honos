import { useState } from 'react';
import { BookA, Search, X } from 'lucide-react';
import {
  GLOSSARY_CATEGORY_LABELS,
  LATIN_GLOSSARY,
  type GlossaryCategory,
} from '../data/latinGlossary';
import { LatinText } from './LatinText';

interface GlossaryModalProps {
  onClose: () => void;
}

export function GlossaryModal({ onClose }: GlossaryModalProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | GlossaryCategory>('all');

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = LATIN_GLOSSARY.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      entry.term,
      ...(entry.variants ?? []),
      entry.meaning,
      entry.contextNote,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const categories: Array<'all' | GlossaryCategory> = [
    'all',
    'magistrature',
    'diritto',
    'societa',
    'luoghi',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#140E0A]/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="glossary-title"
        className="rpg-frame w-full max-w-4xl max-h-[88vh] flex flex-col text-[#231A14]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#CBB99B] px-5 py-4 bg-[#EFE6D5]">
          <div className="flex items-start gap-2.5">
            <BookA className="h-5 w-5 text-[#6E213C] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="glossary-title" className="font-display text-lg sm:text-xl font-bold text-[#231A14]">
                Glossario dei termini latini
              </h2>
              <p className="text-xs text-[#4A392C] mt-0.5">
                Tutti i termini in latino presenti nella simulazione (evidenziati in{' '}
                <strong className="italic font-bold text-[#5C1A31]">corsivo e grassetto</strong> nei testi), spiegati
                in contesto.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Glossario latino"
            className="p-2 border border-[#8C755A] bg-[#FAF6ED] hover:bg-[#E5D7BF] text-[#3B2B20]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Category Controls */}
        <div className="border-b border-[#D6C5A7] px-5 py-3 bg-[#F6EFE2] space-y-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none h-4 w-4 text-[#7A634A] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="glossary-search" className="sr-only">
              Cerca un termine latino o il suo significato
            </label>
            <input
              id="glossary-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca un termine latino o una parola chiave (es. intercessio, grano, veto)..."
              className="w-full bg-[#FAF6ED] border border-[#A89476] pl-9 pr-3 py-2 text-sm text-[#231A14] placeholder:text-[#8E7B64] focus:outline-none focus:border-[#6E213C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 text-xs font-semibold border transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#6E213C] text-[#FAF3E3] border-[#3B1220]'
                    : 'bg-[#FAF6ED] text-[#3B2B20] border-[#BFA98B] hover:bg-[#EFE6D5]'
                }`}
              >
                {GLOSSARY_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Entries List */}
        <div className="overflow-y-auto p-5 flex-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#5B4837]">
              Nessun termine corrisponde alla ricerca «{query}».
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filtered.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-[#FAF6ED] border border-[#CBB99B] p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E3D6BF] pb-1.5">
                    <h3 className="text-base italic font-bold text-[#5C1A31]">
                      {entry.term}
                      {entry.variants && entry.variants.length > 0 && (
                        <span className="text-xs font-semibold text-[#7A5B44] ml-1.5">
                          ({entry.variants.join(', ')})
                        </span>
                      )}
                    </h3>
                    <span className="text-[11px] font-mono-num text-[#6B5440]">
                      {GLOSSARY_CATEGORY_LABELS[entry.category]}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#231A14] leading-snug">
                    <LatinText text={entry.meaning} />
                  </p>
                  <p className="text-xs text-[#4F3D2E] leading-relaxed">
                    <LatinText text={entry.contextNote} />
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
