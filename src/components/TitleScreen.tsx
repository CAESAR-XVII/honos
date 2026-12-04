import { useState } from 'react';
import { ArrowLeft, BookOpen, Scale } from 'lucide-react';
import { IUS_HONORUM_CONTENT } from '../data/historicalContent';
import type { GenderChoice } from '../types/game';
import { LatinText } from './LatinText';

interface TitleScreenProps {
  initialName: string;
  onStartMale: (name: string) => void;
  onSelectFemale: (name: string) => void;
}

export function TitleScreen({ initialName, onStartMale, onSelectFemale }: TitleScreenProps) {
  const [name, setName] = useState(initialName);
  const [gender, setGender] = useState<GenderChoice>('uomo');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Inserisci un nome di almeno 2 caratteri prima di entrare nel Foro.');
      return;
    }
    setError(null);
    if (gender === 'donna') {
      onSelectFemale(trimmed);
    } else {
      onStartMale(trimmed);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-8">
      {/* Left-weighted scrim so the sunlit pixel-art Roma shines brightly on the right */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(28, 22, 18, 0.72) 0%, rgba(28, 22, 18, 0.34) 48%, rgba(28, 22, 18, 0.12) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 my-auto flex w-full max-w-6xl mx-auto items-center justify-center lg:justify-start">
        <div className="pointer-events-auto rpg-frame w-full max-w-lg p-6 sm:p-8 text-[#231A14]">
          {/* Bespoke inline Roman SVG Crest & Title Lockup */}
          <div className="flex flex-col items-start gap-3">
            <svg
              viewBox="0 0 360 76"
              className="h-16 w-auto max-w-full"
              role="img"
              aria-label="HONOS ET ONUS — Roma, 63 a.C."
            >
              {/* Roman marble plaque with subtle carved border & curule emblem */}
              <rect x="2" y="2" width="356" height="72" fill="#241B15" stroke="#8C6D46" strokeWidth="3" />
              <rect x="8" y="8" width="344" height="60" fill="none" stroke="#6E213C" strokeWidth="2" />
              {/* Mini sella curulis icon left */}
              <g transform="translate(22, 20)">
                <rect x="2" y="4" width="24" height="5" fill="#D4A53B" />
                <path d="M5 9 L23 31 M23 9 L5 31" stroke="#EFE6D5" strokeWidth="3" strokeLinecap="square" />
                <rect x="0" y="31" width="28" height="3" fill="#B8862D" />
              </g>
              <text
                x="66"
                y="38"
                fill="#FAF3E3"
                fontFamily="Cinzel, Georgia, serif"
                fontSize="24"
                fontWeight="700"
                letterSpacing="2.5"
              >
                HONOS ET ONUS
              </text>
              <text
                x="68"
                y="58"
                fill="#DFC48F"
                fontFamily="JetBrains Mono, monospace"
                fontSize="11.5"
                letterSpacing="1.6"
              >
                ROMA · 63 a.C. · EDILITÀ CURULE
              </text>
            </svg>

            <p className="text-sm leading-relaxed text-[#4A392C]">
              <LatinText text="Simulazione storica RPG sul cursus honorum nella tarda Repubblica. Esplora il Foro, l’Emporio sul Tevere e il Campidoglio e raccogli le fonti sul campo." />
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="player-name" className="block text-xs font-semibold text-[#3B2B20] mb-1.5">
                Nome del protagonista
              </label>
              <input
                id="player-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                maxLength={32}
                placeholder="Es. Marco Licinio o Giulia"
                className="w-full bg-[#FAF6ED] border-2 border-[#7A634A] px-3.5 py-2.5 text-sm font-medium text-[#231A14] placeholder:text-[#8E7B64] focus:outline-none focus:border-[#6E213C]"
              />
              {error && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9E2A2B]">
                  {error}
                </p>
              )}
            </div>

            <fieldset>
              <legend className="block text-xs font-semibold text-[#3B2B20] mb-1.5">
                <LatinText text="Sesso del personaggio (verifica dello ius honorum)" />
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('uomo')}
                  aria-pressed={gender === 'uomo'}
                  className={`px-4 py-2.5 text-sm font-semibold border-2 transition-colors whitespace-nowrap ${
                    gender === 'uomo'
                      ? 'bg-[#6E213C] text-[#FAF3E3] border-[#3B1220]'
                      : 'bg-[#EFE6D5] text-[#3B2B20] border-[#8C755A] hover:bg-[#E7DAC1]'
                  }`}
                >
                  Uomo (Cittadino)
                </button>
                <button
                  type="button"
                  onClick={() => setGender('donna')}
                  aria-pressed={gender === 'donna'}
                  className={`px-4 py-2.5 text-sm font-semibold border-2 transition-colors whitespace-nowrap ${
                    gender === 'donna'
                      ? 'bg-[#6E213C] text-[#FAF3E3] border-[#3B1220]'
                      : 'bg-[#EFE6D5] text-[#3B2B20] border-[#8C755A] hover:bg-[#E7DAC1]'
                  }`}
                >
                  Donna (Cittadina)
                </button>
              </div>
            </fieldset>

            <button
              type="submit"
              data-start="true"
              className="w-full bg-[#6E213C] hover:bg-[#58192F] active:translate-y-[1px] text-[#FAF3E3] border-2 border-[#2B0C17] px-5 py-3 text-sm font-bold tracking-wide transition-colors whitespace-nowrap"
            >
              {gender === 'donna' ? 'Verifica accesso alle magistrature' : 'Entra nel Foro Romano (63 a.C.)'}
            </button>
          </form>
        </div>
      </div>

      {/* Flat borderless control hint in bottom safe margin */}
      <div className="relative z-10 text-center text-xs font-medium text-[#E8DCC4]">
        WASD / Frecce: Muovi · Spazio / Invio / E: Interagisci · I: Borsa · H: Archivio · G: Glossario · Esc: Pausa
      </div>
    </div>
  );
}

interface IusHonorumScreenProps {
  playerName: string;
  onBack: () => void;
}

export function IusHonorumScreen({ playerName, onBack }: IusHonorumScreenProps) {
  const [showLatin, setShowLatin] = useState(true);
  const { source } = IUS_HONORUM_CONTENT;

  return (
    <main className="min-h-screen w-full bg-[#241B15] text-[#231A14] px-4 py-8 sm:py-12 flex items-center justify-center">
      <article className="rpg-frame w-full max-w-3xl p-6 sm:p-10 space-y-6">
        <div className="space-y-2 border-b border-[#CBB99B] pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num text-[#6E213C] font-semibold">
            <span>{IUS_HONORUM_CONTENT.subtitle}</span>
            <span aria-hidden="true">·</span>
            <span>Candidatura tentata: {playerName}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#231A14] leading-tight text-balance">
            <LatinText text={IUS_HONORUM_CONTENT.title} />
          </h1>
        </div>

        <div className="space-y-4 text-[15px] leading-relaxed text-[#36281E]">
          <p>
            <LatinText text={IUS_HONORUM_CONTENT.explanation} />
          </p>
          <p>
            <LatinText text={IUS_HONORUM_CONTENT.nuance} />
          </p>
        </div>

        {/* Authentic Primary Source Box */}
        <section className="bg-[#EFE6D5] border border-[#BFA98B] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono-num font-semibold text-[#6E213C]">
              <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>[{source.tag}]</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#4A392C]">
                {source.author}, <strong className="italic font-bold text-[#5C1A31]">{source.workAndRef}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowLatin((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[#8C755A] bg-[#FAF6ED] px-3 py-1.5 text-xs font-semibold text-[#3B2B20] hover:bg-[#E7DAC1] whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {showLatin ? 'Nascondi latino' : 'Mostra testo latino'}
            </button>
          </div>

          <p className="text-base font-medium text-[#231A14] leading-relaxed">{source.italianText}</p>

          {showLatin && (
            <p className="text-sm italic font-bold text-[#5C1A31] bg-[#FAF6ED] border border-[#D4C3A6] p-3 leading-relaxed">
              {source.latinText}
            </p>
          )}

          <p className="text-xs text-[#5B4837] leading-relaxed">
            <strong>Nota di sourcing:</strong> {source.compositionPeriod}. {source.sourcingNote}
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-[#5B4837] max-w-md">
            Per accedere alla mappa di Roma nel 63 a.C. e svolgere l’anno di carica da edile curule, torna alla
            schermata iniziale e seleziona un cittadino maschio.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 bg-[#6E213C] hover:bg-[#58192F] text-[#FAF3E3] border-2 border-[#2B0C17] px-5 py-2.5 text-sm font-bold whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Torna indietro e seleziona Uomo
          </button>
        </div>
      </article>
    </main>
  );
}
