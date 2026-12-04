import { useCallback, useEffect, useRef, useState } from 'react';
import { ArchiveModal } from './components/ArchiveModal';
import { DeliberationModal, DialogueBox } from './components/DialogueBox';
import { DiaryModal } from './components/DiaryModal';
import { EpilogueScreen } from './components/EpilogueScreen';
import { GameCanvas, type VirtualInputRef } from './components/GameCanvas';
import { GlossaryModal } from './components/GlossaryModal';
import { HudBar } from './components/HudBar';
import { InventoryModal } from './components/InventoryModal';
import { IusHonorumScreen, TitleScreen } from './components/TitleScreen';
import { ACTS, DIEGETIC_ITEMS, getIntroDialogue, getNpcDialogue } from './data/historicalContent';
import { retroAudio } from './game/audio';
import { INITIAL_STATS, applyDecision, getActClueProgress } from './game/rules';
import type {
  ActNumber,
  ActiveDialogue,
  DecisionOptionId,
  DecisionsRecord,
  GameScreen,
  PlayerStats,
  StatDelta,
  WorldNpc,
  WorldPickup,
  ZoneId,
} from './types/game';

type ActiveModal = 'none' | 'inventory' | 'archive' | 'diary' | 'glossary' | 'deliberation';

function getInitialAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const autostart = getInitialAutostart();

  const [screen, setScreen] = useState<GameScreen>(autostart ? 'playing' : 'title');
  const [playerName, setPlayerName] = useState<string>(autostart ? 'Marco Licinio' : '');
  const [currentAct, setCurrentAct] = useState<ActNumber>(1);
  const [currentZone, setCurrentZone] = useState<ZoneId>('foro');
  const [yearFinished, setYearFinished] = useState(false);

  const [stats, setStats] = useState<PlayerStats>(INITIAL_STATS);
  const [lastDelta, setLastDelta] = useState<StatDelta | null>(null);
  const [collectedItemIds, setCollectedItemIds] = useState<string[]>([]);
  const [discoveredClues, setDiscoveredClues] = useState<string[]>([]);
  const [decisions, setDecisions] = useState<DecisionsRecord>({});
  const [unlockedArchiveIds, setUnlockedArchiveIds] = useState<string[]>([]);
  const [diaryNotes, setDiaryNotes] = useState<Record<number, string>>({});

  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogue | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [deliberationAct, setDeliberationAct] = useState<ActNumber>(1);
  const [muted, setMuted] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const virtualInputRef = useRef<VirtualInputRef>({
    up: false,
    down: false,
    left: false,
    right: false,
    interactQueued: false,
  });

  // Sync game state machine to document.body.dataset.state
  useEffect(() => {
    const mapped =
      screen === 'epilogue'
        ? 'gameover'
        : screen === 'ius_honorum'
          ? 'ius_honorum'
          : screen;
    document.body.dataset.state = mapped;
  }, [screen]);

  // Brief banner notice auto-clear
  useEffect(() => {
    if (!bannerNotice) return;
    const t = window.setTimeout(() => setBannerNotice(null), 4200);
    return () => window.clearTimeout(t);
  }, [bannerNotice]);

  const showNotice = useCallback((msg: string) => {
    setBannerNotice(msg);
  }, []);

  const unlockArchiveIds = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setUnlockedArchiveIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) next.add(id);
      return Array.from(next);
    });
  }, []);

  const addItemAndClue = useCallback(
    (itemId?: string, clueId?: string) => {
      if (clueId) {
        setDiscoveredClues((prev) => (prev.includes(clueId) ? prev : [...prev, clueId]));
      }
      if (itemId && DIEGETIC_ITEMS[itemId]) {
        const item = DIEGETIC_ITEMS[itemId];
        setCollectedItemIds((prev) => {
          if (prev.includes(itemId)) return prev;
          showNotice(`Raccolto nella Borsa: ${item.title}`);
          return [...prev, itemId];
        });
        unlockArchiveIds(item.unlocksArchiveIds);
      }
    },
    [showNotice, unlockArchiveIds],
  );

  const startFreshRun = useCallback((name: string) => {
    retroAudio.playUiClick();
    setPlayerName(name);
    setCurrentAct(1);
    setCurrentZone('foro');
    setYearFinished(false);
    setStats(INITIAL_STATS);
    setLastDelta(null);
    setCollectedItemIds([]);
    setDiscoveredClues([]);
    setDecisions({});
    setUnlockedArchiveIds([]);
    setDiaryNotes({});
    setActiveModal('none');
    setResetToken((n) => n + 1);
    setScreen('playing');
    setActiveDialogue({
      id: 'intro',
      lines: getIntroDialogue(name),
      currentIndex: 0,
      onCompleteAction: { type: 'none' },
    });
  }, []);

  const handleSelectFemale = useCallback((name: string) => {
    retroAudio.playUiClick();
    setPlayerName(name);
    setScreen('ius_honorum');
  }, []);

  const handleInteractPickup = useCallback(
    (pickup: WorldPickup) => {
      const item = DIEGETIC_ITEMS[pickup.itemId];
      if (!item) return;

      addItemAndClue(pickup.itemId, pickup.clueId);

      setActiveDialogue({
        id: `pickup_${pickup.id}`,
        lines: [
          {
            speaker: item.title,
            role: `[${item.tag}] · ${item.locationLabel}`,
            avatarColor: '#D4A53B',
            avatarTrim: '#6E213C',
            text: item.summary,
          },
          {
            speaker: 'Nota dell’Edile',
            role: 'Aggiunto nella Borsa (I) · Fonti sbloccate nell’Archivio (H)',
            avatarColor: '#F5EFE2',
            avatarTrim: '#6E213C',
            text: `${item.content} — Puoi rileggere il testo completo nella Borsa e confrontare le fonti autentiche nell’Archivio dello Storico.`,
          },
        ],
        currentIndex: 0,
        onCompleteAction: { type: 'none' },
      });
    },
    [addItemAndClue],
  );

  const handleInteractNpc = useCallback(
    (npc: WorldNpc) => {
      // Map crowd clones and roadblock patrols to shared dialogue keys
      const dialogueKey = npc.isCrowd
        ? 'folla_porto'
        : npc.roadblockForAct === 2
          ? 'guard_emporio'
          : npc.roadblockForAct === 3
            ? 'guard_campidoglio'
            : npc.id;

      // Grant item/clue if relevant to current or prior act
      if (!npc.actRelevance || npc.actRelevance <= currentAct) {
        addItemAndClue(npc.grantsItemId, npc.clueId);
      }

      const lines = getNpcDialogue(dialogueKey, playerName || 'Edile', currentAct, decisions, discoveredClues);

      let onCompleteAction: ActiveDialogue['onCompleteAction'] = { type: 'none' };

      if (npc.isDeliberationTrigger === currentAct && !decisions[currentAct]) {
        const progress = getActClueProgress(currentAct, discoveredClues);
        if (progress.ready) {
          onCompleteAction = { type: 'open_deliberation', act: currentAct };
        }
      } else if (npc.isDeliberationTrigger === 3 && decisions[3]) {
        onCompleteAction = { type: 'finish_year' };
      }

      setActiveDialogue({
        id: `npc_${npc.id}`,
        lines,
        currentIndex: 0,
        onCompleteAction,
      });
    },
    [addItemAndClue, currentAct, decisions, discoveredClues, playerName],
  );

  const handleAdvanceDialogue = useCallback(() => {
    retroAudio.playBlip();
    setActiveDialogue((prev) => {
      if (!prev) return null;
      if (prev.currentIndex + 1 < prev.lines.length) {
        return { ...prev, currentIndex: prev.currentIndex + 1 };
      }
      const action = prev.onCompleteAction;
      if (action?.type === 'open_deliberation') {
        setDeliberationAct(action.act);
        setActiveModal('deliberation');
      } else if (action?.type === 'finish_year') {
        setScreen('epilogue');
      }
      return null;
    });
  }, []);

  const handleChooseDeliberation = useCallback(
    (optionId: DecisionOptionId) => {
      retroAudio.playDecree();
      const actDef = ACTS[deliberationAct];
      const option = actDef.options.find((o) => o.id === optionId);
      if (!option) return;

      const result = applyDecision(stats, decisions, deliberationAct, optionId);
      setStats(result.nextStats);
      setLastDelta(result.delta);
      setDecisions(result.nextDecisions);
      unlockArchiveIds(result.unlockedArchiveIds);
      setActiveModal('none');

      if (result.yearFinished) {
        setYearFinished(true);
      } else {
        setCurrentAct(result.nextAct);
      }

      const deltaText = `Patrimonium ${result.delta.patrimonium >= 0 ? '+' : ''}${result.delta.patrimonium} · Gratia ${result.delta.gratia >= 0 ? '+' : ''}${result.delta.gratia} · Auctoritas ${result.delta.auctoritas >= 0 ? '+' : ''}${result.delta.auctoritas}`;

      const nextGuidance =
        deliberationAct === 1
          ? 'Estate, 63 a.C.: le guardie hanno rimosso il posto di blocco sul Vicus Tuscus! Scendi a sud verso l’Emporio sul Tevere, dove la folla protesta davanti agli horrea!'
          : deliberationAct === 2
            ? 'Settembre, 63 a.C.: le pattuglie hanno liberato il Clivus Capitolinus e gli accessi al Circo! Sali a est verso il Campidoglio per preparare i grandi Ludi Romani!'
            : 'Il tuo anno da edile curule si è concluso! Osserva i cambiamenti sul Campidoglio e premi «Concludi l’anno di carica» per leggere l’esito elettorale e le cronache contrapposte.';

      setActiveDialogue({
        id: `outcome_${deliberationAct}_${optionId}`,
        lines: [
          {
            speaker: option.outcomeTitle,
            role: `${deltaText} · ${option.historicalConcept}`,
            avatarColor: '#6E213C',
            avatarTrim: '#DFC48F',
            text: `${option.outcomeNarrative} (${option.mapEffectDescription})`,
          },
          {
            speaker: 'Riflessione storica (no presentismo)',
            role: 'Nuove fonti autentiche sbloccate nell’Archivio dello Storico',
            avatarColor: '#3B2B20',
            avatarTrim: '#D4A53B',
            text: `${option.antiPresentismNote} — ${nextGuidance}`,
          },
        ],
        currentIndex: 0,
        onCompleteAction: { type: 'none' },
      });
    },
    [decisions, deliberationAct, stats, unlockArchiveIds],
  );

  // Global keyboard shortcuts while playing/paused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (key === 'm') {
        setMuted((prev) => {
          retroAudio.setMuted(!prev);
          return !prev;
        });
        return;
      }

      if (screen === 'playing') {
        if (key === 'escape') {
          if (activeModal !== 'none') {
            setActiveModal('none');
          } else if (!activeDialogue) {
            setScreen('paused');
          }
        } else if (key === 'p' && activeModal === 'none' && !activeDialogue) {
          setScreen('paused');
        } else if (key === 'i' && !activeDialogue) {
          setActiveModal((m) => (m === 'inventory' ? 'none' : 'inventory'));
        } else if (key === 'h' && !activeDialogue) {
          setActiveModal((m) => (m === 'archive' ? 'none' : 'archive'));
        } else if (key === 'g' && !activeDialogue) {
          setActiveModal((m) => (m === 'glossary' ? 'none' : 'glossary'));
        }
      } else if (screen === 'paused' && (key === 'escape' || key === 'p')) {
        setScreen('playing');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDialogue, activeModal, screen]);

  const handleToggleMute = () => {
    setMuted((prev) => {
      retroAudio.setMuted(!prev);
      return !prev;
    });
  };

  if (screen === 'ius_honorum') {
    return <IusHonorumScreen playerName={playerName} onBack={() => setScreen('title')} />;
  }

  if (screen === 'epilogue') {
    return (
      <EpilogueScreen
        playerName={playerName || 'Edile Curule'}
        stats={stats}
        decisions={decisions}
        diaryNotes={diaryNotes}
        onRestart={() => setScreen('title')}
      />
    );
  }

  const isInputLocked = screen !== 'playing' || activeDialogue !== null || activeModal !== 'none';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1C1612]">
      {/* Live 2D Pixel-Art Roma 63 a.C. Canvas (always mounted in title/playing/paused) */}
      <GameCanvas
        isTitleMode={screen === 'title'}
        isInputLocked={isInputLocked}
        currentAct={currentAct}
        decisions={decisions}
        collectedItemIds={collectedItemIds}
        discoveredClues={discoveredClues}
        resetToken={resetToken}
        virtualInputRef={virtualInputRef}
        onZoneChange={setCurrentZone}
        onInteractNpc={handleInteractNpc}
        onInteractPickup={handleInteractPickup}
      />

      {/* Title Screen Overlay */}
      {screen === 'title' && (
        <TitleScreen
          initialName={playerName}
          onStartMale={startFreshRun}
          onSelectFemale={handleSelectFemale}
        />
      )}

      {/* Playing HUD */}
      {(screen === 'playing' || screen === 'paused') && (
        <HudBar
          playerName={playerName || 'Marco Licinio'}
          currentAct={currentAct}
          currentZone={currentZone}
          stats={stats}
          lastDelta={lastDelta}
          collectedCount={collectedItemIds.length}
          unlockedArchiveCount={unlockedArchiveIds.length}
          discoveredClues={discoveredClues}
          decisions={decisions}
          yearFinished={yearFinished}
          muted={muted}
          virtualInputRef={virtualInputRef}
          onOpenInventory={() => {
            retroAudio.playUiClick();
            setActiveModal('inventory');
          }}
          onOpenArchive={() => {
            retroAudio.playUiClick();
            setActiveModal('archive');
          }}
          onOpenDiary={() => {
            retroAudio.playUiClick();
            setActiveModal('diary');
          }}
          onOpenGlossary={() => {
            retroAudio.playUiClick();
            setActiveModal('glossary');
          }}
          onToggleMute={handleToggleMute}
          onPause={() => setScreen('paused')}
          onFinishYear={() => setScreen('epilogue')}
        />
      )}

      {/* Brief Pickup / Status Toast */}
      {bannerNotice && screen === 'playing' && !activeDialogue && (
        <div
          role="status"
          className="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-30 bg-[#241B15] border-2 border-[#DFC48F] px-4 py-2 text-xs font-semibold text-[#FAF3E3] shadow-lg"
        >
          {bannerNotice}
        </div>
      )}

      {/* Classic Bottom RPG Dialogue Box */}
      {screen === 'playing' && activeDialogue && (
        <DialogueBox dialogue={activeDialogue} onAdvance={handleAdvanceDialogue} />
      )}

      {/* Deliberation Modal */}
      {screen === 'playing' && activeModal === 'deliberation' && (
        <DeliberationModal
          act={deliberationAct}
          onChoose={handleChooseDeliberation}
          onClose={() => setActiveModal('none')}
          onOpenInventory={() => setActiveModal('inventory')}
        />
      )}

      {/* Inventory Modal (Borsa del 63 a.C.) */}
      {screen === 'playing' && activeModal === 'inventory' && (
        <InventoryModal
          collectedItemIds={collectedItemIds}
          onClose={() => setActiveModal('none')}
          onOpenArchive={() => setActiveModal('archive')}
        />
      )}

      {/* Archive Modal (Archivio dello Storico — Presente) */}
      {screen === 'playing' && activeModal === 'archive' && (
        <ArchiveModal
          unlockedIds={unlockedArchiveIds}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Research Diary Modal */}
      {screen === 'playing' && activeModal === 'diary' && (
        <DiaryModal
          decisions={decisions}
          diaryNotes={diaryNotes}
          onUpdateNote={(act, value) => setDiaryNotes((prev) => ({ ...prev, [act]: value }))}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Latin Glossary Modal */}
      {screen === 'playing' && activeModal === 'glossary' && (
        <GlossaryModal onClose={() => setActiveModal('none')} />
      )}

      {/* Pause Modal */}
      {screen === 'paused' && (
        <div className="fixed inset-0 z-50 bg-[#140E0A]/75 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-title"
            className="rpg-frame w-full max-w-sm p-6 text-[#231A14] space-y-5"
          >
            <div className="border-b border-[#CBB99B] pb-3">
              <h2 id="pause-title" className="font-display text-xl font-bold text-[#231A14]">
                Gioco in pausa
              </h2>
              <p className="text-xs text-[#6B5440] mt-0.5">
                {playerName} · {ACTS[currentAct].seasonLabel}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#EFE6D5] border border-[#CBB99B] p-3">
              <div>
                <div className="text-[11px] text-[#5B4837]">Patrimonium</div>
                <div className="font-mono-num text-base font-bold text-[#231A14]">{stats.patrimonium}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#5B4837]">Gratia</div>
                <div className="font-mono-num text-base font-bold text-[#231A14]">{stats.gratia}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#5B4837]">Auctoritas</div>
                <div className="font-mono-num text-base font-bold text-[#231A14]">{stats.auctoritas}</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setScreen('playing')}
                className="w-full bg-[#6E213C] hover:bg-[#58192F] text-[#FAF3E3] border-2 border-[#2B0C17] py-2.5 text-sm font-bold"
              >
                Riprendi partita
              </button>
              <button
                type="button"
                onClick={() => startFreshRun(playerName || 'Marco Licinio')}
                className="w-full bg-[#EFE6D5] hover:bg-[#E5D7BF] text-[#3B2B20] border border-[#8C755A] py-2 text-sm font-semibold"
              >
                Ricomincia dal Foro (Atto I)
              </button>
              <button
                type="button"
                onClick={() => setScreen('title')}
                className="w-full bg-[#FAF6ED] hover:bg-[#EFE6D5] text-[#4A392C] border border-[#BFA98B] py-2 text-sm font-semibold"
              >
                Torna al titolo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
