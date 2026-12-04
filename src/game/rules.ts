import { ACTS } from '../data/historicalContent';
import type {
  ActNumber,
  ContrastingChronicles,
  DecisionOptionId,
  DecisionsRecord,
  PlayerStats,
  PraetorshipProfile,
  StatDelta,
} from '../types/game';

export const INITIAL_STATS: PlayerStats = {
  patrimonium: 70,
  gratia: 45,
  auctoritas: 50,
};

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function applyStatDelta(stats: PlayerStats, delta: StatDelta): PlayerStats {
  return {
    patrimonium: clampStat(stats.patrimonium + delta.patrimonium),
    gratia: clampStat(stats.gratia + delta.gratia),
    auctoritas: clampStat(stats.auctoritas + delta.auctoritas),
  };
}

export function getActClueProgress(
  act: ActNumber,
  discoveredClues: string[],
): { found: number; total: number; ready: boolean } {
  const required = ACTS[act].requiredClues;
  const found = required.filter((id) => discoveredClues.includes(id)).length;
  return {
    found,
    total: required.length,
    ready: found >= required.length,
  };
}

export function applyDecision(
  stats: PlayerStats,
  decisions: DecisionsRecord,
  act: ActNumber,
  optionId: DecisionOptionId,
): {
  nextStats: PlayerStats;
  nextDecisions: DecisionsRecord;
  delta: StatDelta;
  unlockedArchiveIds: string[];
  nextAct: ActNumber;
  yearFinished: boolean;
} {
  const actDef = ACTS[act];
  const option = actDef.options.find((opt) => opt.id === optionId);
  if (!option) {
    throw new Error(`Invalid decision option ${optionId} for act ${act}`);
  }

  const nextStats = applyStatDelta(stats, option.delta);
  const nextDecisions: DecisionsRecord = { ...decisions, [act]: optionId };
  const yearFinished = act === 3;
  const nextAct: ActNumber = act === 1 ? 2 : act === 2 ? 3 : 3;

  return {
    nextStats,
    nextDecisions,
    delta: option.delta,
    unlockedArchiveIds: actDef.unlocksArchiveIdsOnComplete,
    nextAct,
    yearFinished,
  };
}

/**
 * 4 profili politici non moralistici per l'esito elettorale alla Pretura
 * basati sui valori finali di Patrimonium (P), Gratia (G) e Auctoritas (A).
 */
export function evaluatePraetorshipProfile(stats: PlayerStats): PraetorshipProfile {
  const { patrimonium: p, gratia: g, auctoritas: a } = stats;

  // 1. Equilibrio solido: accesso favorito alla pretura
  if (g >= 55 && a >= 55 && p >= 35) {
    return {
      id: 'candidato_favorito',
      title: 'Candidato favorito alla Pretura',
      subtitle: 'Equilibrio tra consenso popolare, credito senatorio e solidità patrimoniale',
      summary:
        'Concludi il tuo anno da edile curule con una rara combinazione di risorse: il tuo nome è ben accolto nei comizi, rispettato in Senato e protetto dal dissesto finanziario.',
      historicalAnalysis:
        'Nella competizione della tarda Repubblica, la via più stabile verso la pretura univa una liberalità visibile ma calibrata, il rispetto della collegialità e la cura delle reti senatorie.',
    };
  }

  // 2. Popolarità elevata ma esposizione finanziaria o attrito con il Senato
  if (g >= 65 && (p < 35 || a < 45)) {
    return {
      id: 'astro_popularis',
      title: 'Astro acclamato dalla plebe, esposto ai creditori e agli ottimati',
      subtitle: 'Forte gratia urbana, ma debito elevato o frizione con l’ordine senatorio',
      summary:
        'Il tuo nome risuona nei crocicchi e nei mercati come benefattore del popolo, ma l’indebitamento contratto con i banchieri e la diffidenza di molti senatori rendono la corsa alla pretura una scommessa ad altissimo rischio.',
      historicalAnalysis:
        'È il percorso tipico dei politici più audaci della tarda Repubblica (come Cesare dopo l’edilità del 65 a.C.): puntare tutto sull’entusiasmo elettorale, sapendo che soltanto una futura carica e un comando provinciale permetteranno di ripagare i debiti.',
    };
  }

  // 3. Forte credito senatorio, debole consenso popolare
  if (a >= 60 && g < 55) {
    return {
      id: 'patrizio_senatorio',
      title: 'Magistrato gradito al Senato, ma distante dalla plebe',
      subtitle: 'Solida auctoritas tra i patres, scarsa presa nei comizi popolari',
      summary:
        'Le grandi famiglie senatorie apprezzano la tua prudenza e il rispetto delle gerarchie tradizionali, ma tra gli artigiani e la plebe urbana il tuo operato ha lasciato poche tracce o aperto malcontenti.',
      historicalAnalysis:
        'L’appoggio delle centurie più ricche e dei patroni aristocratici poteva ancora sostenere una candidatura alla pretura, ma l’assenza di gratia rendeva la competizione vulnerabile contro avversari più generosi e popolari.',
    };
  }

  // 4. Patrimonio integro ma marginalità politica (tipico esito dell'austerità "moderna")
  return {
    id: 'carriera_bloccata',
    title: 'Carriera frenata: conti salvi, ma scarsa forza elettorale',
    subtitle: 'Basso impatto politico in una competizione dominata dall’evergetismo',
    summary:
      'Hai evitato i grandi rischi finanziari o gli scontri aperti, ma alla fine del 63 a.C. né la plebe né una coalizione senatoria compatta spingono con convinzione la tua candidatura alla pretura.',
    historicalAnalysis:
      'Questo esito mostra con forza la distanza tra le categorie moderne e la politica romana: a Roma l’edilità non premiava la sola parsimonia amministrativa, bensì la capacità di trasformare ricchezza, relazioni e visibilità pubblica in consenso.',
  };
}

/**
 * Genera dinamicamente due cronache storiografiche contrapposte
 * (filosenatoria vs vicina alla plebe urbana) partendo dalle scelte esatte del giocatore.
 */
export function generateContrastingChronicles(
  playerName: string,
  decisions: DecisionsRecord,
  stats: PlayerStats,
): ContrastingChronicles {
  const d1 = decisions[1] ?? 'B';
  const d2 = decisions[2] ?? 'B';
  const d3 = decisions[3] ?? 'B';

  const senAct1: Record<DecisionOptionId, string> = {
    A: `In primavera, nel Foro, ${playerName} scelse la strada dello scontro aperto: ignorando gli avvertimenti del collega Gneo Petilio, fece spezzare in pubblico i letti del mercante Damone, umiliando un protetto di autorevoli senatori pur di strappare gli applausi della strada.`,
    B: `Nel primo banco di prova del Foro, ${playerName} mostrò senso delle istituzioni: anziché rompere con il collega Gneo Petilio, ricorse a una mediazione collegiale e a una multa misurata contro Damone, salvaguardando la concordia tra magistrati.`,
    C: `Di fronte alla lite sulla Via Sacra, ${playerName} seppe riconoscere il peso delle relazioni senatorie, evitando misure spettacolari contro la bottega di Damone e chiudendo discretamente la controversia con il liberto Marco Sestio.`,
  };

  const plebAct1: Record<DecisionOptionId, string> = {
    A: `Appena salito sul Tribunal, ${playerName} dimostrò che l’editto non è lettera morta: fece sgomberare la Via Sacra spezzando i letti abusivi di Damone e rese giustizia al liberto Marco Sestio contro le pressioni dei potenti.`,
    B: `Nel caso della bottega di Damone, ${playerName} scelse una via di mezzo: la strada fu liberata, ma il mercante se la cavò con una multa moderata e il povero Marco Sestio dovette accontentarsi di un compromesso dettato dagli equilibri di palazzo.`,
    C: `Nel Foro si capì subito da che parte pendeva la bilancia: pur di non dispiacere ai protettori di Damone in Senato, ${playerName} lasciò i letti a bloccare la Via Sacra, zittendo Marco Sestio con pochi spiccioli privati.`,
  };

  const senAct2: Record<DecisionOptionId, string> = {
    A: `In estate, all’Emporio sul Tevere, adottò metodi da demagogo: fece forzare i magazzini di Tito Egnazio e vendette grano sottocosto attingendo alle proprie sostanze, minando la fiducia dei mercanti pur di eccitare la folla.`,
    B: `Durante le tensioni estive al porto fluviale, ${playerName} agì con lodevole rispetto dell’autorità del Senato, presentando il registro dello scriba ai patres per ottenere un decreto ordinato sugli horrea.`,
    C: `Quando la plebe tumultuava sul Tevere, ${playerName} rifiutò misure demagogiche contro i mercanti di grano e si attenne ai riti tradizionali in onore di Cerere, evitando di sconvolgere gli scambi commerciali.`,
  };

  const plebAct2: Record<DecisionOptionId, string> = {
    A: `Quando il prezzo del pane salì alle stelle, ${playerName} non si fece ingannare dalle bugie di Tito Egnazio: con il registro del molo alla mano aprì gli horrea pieni di grano nascosto e sfamò i quartieri popolari anche a proprie spese.`,
    B: `All’Emporio sul Tevere, ${playerName} smascherò l’inganno di Egnazio ma affidò la risposta ai tempi lenti di un decreto del Senato: arrivò un po’ di sollievo sul mercato, senza però punire davvero gli speculatori.`,
    C: `Mentre le famiglie soffrivano la fame davanti ai magazzini colmi di frumento scaricato di notte, ${playerName} diede credito al mercante Egnazio e offrì alla plebe soltanto il fumo dei sacrifici a Cerere.`,
  };

  const senAct3: Record<DecisionOptionId, string> = {
    A: `A settembre, nei Ludi Romani, superò ogni misura indebitandosi pesantemente con il banchiere Lucio Aufidio per allestire spettacoli separati dal collega: un lusso smodato che minaccia la sobrietà repubblicana e la stabilità del suo patrimonium (sceso a ${stats.patrimonium}/100).`,
    B: `Nei solenni Ludi Romani di settembre seppe unire dignità religiosa e misura finanziaria, collaborando con Gneo Petilio senza cadere né nella rovina dei debiti né nell’avarizia.`,
    C: `A settembre, tuttavia, deluse anche parte della nobiltà: rinunciando a ogni contributo personale per i Ludi Romani, offrì celebrazioni spoglie e inferiori alla dignitas richiesta a un edile curule.`,
  };

  const plebAct3: Record<DecisionOptionId, string> = {
    A: `Ma fu nei Ludi Romani di settembre che ${playerName} conquistò il cuore di Roma: portici adorni sul Campidoglio e spettacoli indimenticabili fecero impallidire il collega Petilio, portando la sua gratia a ${stats.gratia}/100.`,
    B: `Nei Ludi Romani in onore di Giove offrì giochi dignitosi insieme al collega Petilio: una festa onorevole, anche se meno memorabile delle grandi giornate di due anni fa.`,
    C: `Il colpo definitivo arrivò ai Ludi Romani: tenendosi stretto il proprio denaro, ${playerName} allestì giochi poveri e freddi che lasciarono amareggiati gli spalti mentre Petilio raccoglieva tutti gli applausi.`,
  };

  return {
    senatorial: {
      title: 'Cronaca filosenatoria',
      authorPersona: 'Memoria di un annalista vicino all’ordine senatorio (optimates)',
      paragraphs: [senAct1[d1], senAct2[d2], senAct3[d3]],
    },
    plebeian: {
      title: 'Cronaca vicina alla plebe urbana',
      authorPersona: 'Voce raccolta tra le botteghe del Foro e i facchini dell’Emporio',
      paragraphs: [plebAct1[d1], plebAct2[d2], plebAct3[d3]],
    },
  };
}
