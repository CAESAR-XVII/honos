import { useState } from 'react';
import { BookOpen, Printer, RotateCcw } from 'lucide-react';
import { DIACHRONIC_SOURCES, RESEARCH_QUESTION } from '../data/historicalContent';
import { evaluatePraetorshipProfile, generateContrastingChronicles } from '../game/rules';
import type { DecisionsRecord, PlayerStats } from '../types/game';
import { LatinText } from './LatinText';

interface EpilogueScreenProps {
  playerName: string;
  stats: PlayerStats;
  decisions: DecisionsRecord;
  diaryNotes: Record<number, string>;
  onRestart: () => void;
}

export function EpilogueScreen({
  playerName,
  stats,
  decisions,
  diaryNotes,
  onRestart,
}: EpilogueScreenProps) {
  const [showLatinMap, setShowLatinMap] = useState<Record<string, boolean>>({});
  const [finalAnswer, setFinalAnswer] = useState(
    () =>
      Object.values(diaryNotes)
        .filter((v) => v.trim().length > 0)
        .join('\n\n'),
  );
  const [silencedVoicesNote, setSilencedVoicesNote] = useState('');
  const [simVsRealityNote, setSimVsRealityNote] = useState('');

  const profile = evaluatePraetorshipProfile(stats);
  const chronicles = generateContrastingChronicles(playerName, decisions, stats);

  const toggleLatin = (id: string) => {
    setShowLatinMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="min-h-screen w-full bg-[#241B15] text-[#231A14] py-6 sm:py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rpg-frame-dark px-5 py-3.5 text-[#FAF3E3]">
          <div>
            <div className="font-display text-base font-bold text-[#FAF3E3]">
              HONOS ET ONUS — Conclusione dell’anno di carica (63 a.C.)
            </div>
            <div className="text-xs text-[#DFC48F]">
              Piano storiografico e metacognitivo · Edile curule: {playerName}
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-[#3A2B20] hover:bg-[#4D3A2B] border border-[#DFC48F] px-3.5 py-2 text-xs font-semibold text-[#FAF3E3] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5 text-[#DFC48F]" aria-hidden="true" />
              Stampa / Salva PDF
            </button>
            <button
              type="button"
              onClick={onRestart}
              data-start="true"
              className="inline-flex items-center gap-1.5 bg-[#6E213C] hover:bg-[#822848] border border-[#DFC48F] px-4 py-2 text-xs font-bold text-[#FAF3E3] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Nuova partita
            </button>
          </div>
        </div>

        {/* 1. ESITO ELETTORALE PER LA PRETURA */}
        <section className="rpg-frame p-6 sm:p-8 space-y-5 print-break-inside-avoid">
          <div className="border-b border-[#CBB99B] pb-4 space-y-1">
            <div className="text-xs font-mono-num font-semibold text-[#6E213C]">
              1. ESITO ELETTORALE PER LA PRETURA · PROFILO POLITICO
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#231A14] text-balance">
              <LatinText text={profile.title} />
            </h1>
            <p className="text-sm font-medium text-[#5B4837]">
              <LatinText text={profile.subtitle} />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#FAF6ED] border border-[#CBB99B] p-4">
              <div className="text-xs font-semibold text-[#6B5440]">
                <strong className="italic font-bold text-[#5C1A31]">Patrimonium</strong> finale
              </div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[#8E6414]">{stats.patrimonium}/100</div>
              <div className="mt-2 h-2 bg-[#E5DAC6]">
                <div className="h-full bg-[#D4A53B]" style={{ width: `${stats.patrimonium}%` }} />
              </div>
            </div>
            <div className="bg-[#FAF6ED] border border-[#CBB99B] p-4">
              <div className="text-xs font-semibold text-[#6B5440]">
                <strong className="italic font-bold text-[#5C1A31]">Gratia</strong> della plebe
              </div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[#3D6B34]">{stats.gratia}/100</div>
              <div className="mt-2 h-2 bg-[#E5DAC6]">
                <div className="h-full bg-[#5F9A52]" style={{ width: `${stats.gratia}%` }} />
              </div>
            </div>
            <div className="bg-[#FAF6ED] border border-[#CBB99B] p-4">
              <div className="text-xs font-semibold text-[#6B5440]">
                <strong className="italic font-bold text-[#5C1A31]">Auctoritas</strong> senatoria
              </div>
              <div className="mt-1 font-mono-num text-2xl font-bold text-[#6E213C]">{stats.auctoritas}/100</div>
              <div className="mt-2 h-2 bg-[#E5DAC6]">
                <div className="h-full bg-[#A93C5D]" style={{ width: `${stats.auctoritas}%` }} />
              </div>
            </div>
          </div>

          <div className="space-y-3 text-[15px] leading-relaxed text-[#2F231A]">
            <p>
              <LatinText text={profile.summary} />
            </p>
            <p className="bg-[#EFE6D5] border border-[#CBB99B] p-4 text-sm text-[#3B2B20]">
              <strong>Lettura storica:</strong> <LatinText text={profile.historicalAnalysis} />
            </p>
          </div>
        </section>

        {/* 2. DUE CRONACHE STORIOGRAFICHE CONTRAPPOSTE */}
        <section className="rpg-frame p-6 sm:p-8 space-y-5 print-break-inside-avoid">
          <div className="border-b border-[#CBB99B] pb-4 space-y-1">
            <div className="text-xs font-mono-num font-semibold text-[#6E213C]">
              2. NARRAZIONI CONTRAPPOSTE · PROSPETTIVA STORICA E INTERPRETAZIONE
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#231A14]">
              Gli stessi eventi, due memorie opposte
            </h2>
            <p className="text-sm text-[#5B4837]">
              Osserva come le tue esatte decisioni del 63 a.C. vengano selezionate e giudicate in modo opposto a
              seconda del punto di vista sociale e politico di chi racconta.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Senatorial Chronicle */}
            <article className="bg-[#FAF6ED] border border-[#BFA98B] p-5 space-y-3">
              <div className="border-b border-[#DED0B7] pb-2.5">
                <div className="text-[11px] font-mono-num font-semibold text-[#6E213C]">
                  [RICOSTRUZIONE STORIOGRAFICA SIMULATA]
                </div>
                <h3 className="font-display text-lg font-bold text-[#231A14] mt-0.5">
                  {chronicles.senatorial.title}
                </h3>
                <p className="text-xs text-[#6B5440]">
                  <LatinText text={chronicles.senatorial.authorPersona} />
                </p>
              </div>
              <div className="space-y-3 text-sm leading-relaxed text-[#2F231A]">
                {chronicles.senatorial.paragraphs.map((p, idx) => (
                  <p key={idx}>
                    <LatinText text={p} />
                  </p>
                ))}
              </div>
            </article>

            {/* Plebeian Chronicle */}
            <article className="bg-[#FAF6ED] border border-[#BFA98B] p-5 space-y-3">
              <div className="border-b border-[#DED0B7] pb-2.5">
                <div className="text-[11px] font-mono-num font-semibold text-[#3D6B34]">
                  [RICOSTRUZIONE STORIOGRAFICA SIMULATA]
                </div>
                <h3 className="font-display text-lg font-bold text-[#231A14] mt-0.5">
                  {chronicles.plebeian.title}
                </h3>
                <p className="text-xs text-[#6B5440]">
                  <LatinText text={chronicles.plebeian.authorPersona} />
                </p>
              </div>
              <div className="space-y-3 text-sm leading-relaxed text-[#2F231A]">
                {chronicles.plebeian.paragraphs.map((p, idx) => (
                  <p key={idx}>
                    <LatinText text={p} />
                  </p>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* 3. DALLA REPUBBLICA AL PRINCIPATO (CONTINUITÀ E CAMBIAMENTO) */}
        <section className="rpg-frame p-6 sm:p-8 space-y-5 print-break-inside-avoid">
          <div className="border-b border-[#CBB99B] pb-4 space-y-1">
            <div className="text-xs font-mono-num font-semibold text-[#6E213C]">
              3. PROSPETTIVA DIACRONICA · CONTINUITÀ E CAMBIAMENTO
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#231A14]">
              Dalla Repubblica al Principato: che cosa cambia per gli edili?
            </h2>
            <p className="text-sm text-[#5B4837]">
              Queste due fonti primarie autentiche sono rigorosamente posteriori al 63 a.C.: mostrano come l’edilità
              non sia scomparsa con la fine della Repubblica, ma abbia cambiato profondamente peso e autonomia.
            </p>
          </div>

          <div className="space-y-4">
            {DIACHRONIC_SOURCES.map((src) => {
              const showLatin = Boolean(showLatinMap[src.id]);
              return (
                <article key={src.id} className="bg-[#FAF6ED] border border-[#BFA98B] p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-mono-num font-semibold text-[#6E213C]">
                        [{src.tag}] · {src.compositionPeriod}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#231A14] mt-0.5">
                        {src.author}, <strong className="italic font-bold text-[#5C1A31]">{src.workAndRef}</strong> —{' '}
                        <LatinText text={src.title} />
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleLatin(src.id)}
                      className="no-print inline-flex items-center gap-1.5 border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] px-3 py-1.5 text-xs font-semibold text-[#3B2B20] whitespace-nowrap"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {showLatin ? 'Nascondi latino' : 'Testo latino originale'}
                    </button>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#231A14]">
                    <LatinText text={src.italianText} />
                  </p>

                  {showLatin && (
                    <p className="text-xs sm:text-sm italic font-bold leading-relaxed text-[#5C1A31] bg-[#EFE6D5] border border-[#D4C3A6] p-3">
                      {src.latinText}
                    </p>
                  )}

                  <p className="text-xs leading-relaxed text-[#4F3D2E]">
                    <LatinText text={src.sourcingNote} />
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. SCHEDA FINALE DI DE-COSTRUZIONE */}
        <section className="rpg-frame p-6 sm:p-8 space-y-5 print-break-inside-avoid">
          <div className="border-b border-[#CBB99B] pb-4 space-y-1">
            <div className="text-xs font-mono-num font-semibold text-[#6E213C]">
              4. DE-COSTRUZIONE DELLA SIMULAZIONE E METACOGNIZIONE
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#231A14]">
              Rifletti da storico sul gioco che hai appena concluso
            </h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="final-research-answer" className="block text-sm font-semibold text-[#231A14]">
                A) Risposta alla domanda di ricerca iniziale:
              </label>
              <p className="text-xs text-[#5B4837]">
                <LatinText text={RESEARCH_QUESTION} />
              </p>
              <textarea
                id="final-research-answer"
                rows={3}
                value={finalAnswer}
                onChange={(e) => setFinalAnswer(e.target.value)}
                placeholder="Scrivi in poche righe la tua risposta ragionata basandoti sui casi affrontati e sulle fonti lette..."
                className="w-full bg-[#FAF6ED] border border-[#A89476] p-3 text-sm text-[#231A14] placeholder:text-[#8E7B64] focus:outline-none focus:border-[#6E213C]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="silenced-voices" className="block text-sm font-semibold text-[#231A14]">
                B) Chi è rimasto senza voce nella simulazione?
              </label>
              <p className="text-xs text-[#5B4837]">
                Nella mappa del 63 a.C. hai agito da nobile maschio: rifletti su come vivevano questi stessi eventi
                gli <strong>schiavi</strong> (oggetto dell’editto di Damone e Marco Sestio), le <strong>donne</strong>{' '}
                (escluse dallo <strong className="italic font-bold text-[#5C1A31]">ius honorum</strong>) e gli abitanti delle <strong>province</strong> (da cui arrivava il
                grano per Roma).
              </p>
              <textarea
                id="silenced-voices"
                rows={3}
                value={silencedVoicesNote}
                onChange={(e) => setSilencedVoicesNote(e.target.value)}
                placeholder="Quali prospettive sociali mancano nella mappa o restano sullo sfondo?"
                className="w-full bg-[#FAF6ED] border border-[#A89476] p-3 text-sm text-[#231A14] placeholder:text-[#8E7B64] focus:outline-none focus:border-[#6E213C]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sim-vs-reality" className="block text-sm font-semibold text-[#231A14]">
                C) Gioco storico e realtà del passato:
              </label>
              <p className="text-xs text-[#5B4837]">
                In che modo un videogioco semplifica necessariamente la storia (per esempio riducendo la politica romana
                a tre barre 0–100 o a tre atti)? Quale parte del gioco è invece storicamente fondata sulle fonti?
              </p>
              <textarea
                id="sim-vs-reality"
                rows={3}
                value={simVsRealityNote}
                onChange={(e) => setSimVsRealityNote(e.target.value)}
                placeholder="Distingui le scelte modellistiche del gioco dagli elementi documentati dalle fonti antiche..."
                className="w-full bg-[#FAF6ED] border border-[#A89476] p-3 text-sm text-[#231A14] placeholder:text-[#8E7B64] focus:outline-none focus:border-[#6E213C]"
              />
            </div>
          </div>

          <div className="no-print pt-3 border-t border-[#D6C5A7] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#5B4837]">
              Puoi stampare o salvare in PDF l’intero fascicolo con le tue risposte per la discussione in classe.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 border border-[#8C755A] bg-[#EFE6D5] hover:bg-[#E5D7BF] px-4 py-2 text-xs font-semibold text-[#3B2B20] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Stampa / PDF
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-1.5 bg-[#6E213C] hover:bg-[#58192F] text-[#FAF3E3] border-2 border-[#2B0C17] px-4 py-2 text-xs font-bold whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Rigioca con altre scelte
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
