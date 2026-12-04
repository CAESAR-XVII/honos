export type GlossaryCategory =
  | 'magistrature'
  | 'diritto'
  | 'societa'
  | 'luoghi';

export interface LatinTermEntry {
  id: string;
  term: string;
  /** Additional inflected or variant forms to highlight in text */
  variants?: string[];
  category: GlossaryCategory;
  meaning: string;
  contextNote: string;
}

export const GLOSSARY_CATEGORY_LABELS: Record<'all' | GlossaryCategory, string> = {
  all: 'Tutti i termini',
  magistrature: 'Magistrature e politica',
  diritto: 'Diritto e mercato',
  societa: 'Società, economia e riti',
  luoghi: 'Luoghi di Roma',
};

export const LATIN_GLOSSARY: LatinTermEntry[] = [
  // Magistrature e politica
  {
    id: 'cursus-honorum',
    term: 'cursus honorum',
    category: 'magistrature',
    meaning: 'Percorso delle cariche pubbliche (letteralmente «corsa agli onori»).',
    contextNote:
      'Era la sequenza gerarchica delle magistrature romane (questura, edilità, pretura, consolato). L’edilità non era obbligatoria, ma offriva grande visibilità elettorale.',
  },
  {
    id: 'ius-honorum',
    term: 'ius honorum',
    category: 'magistrature',
    meaning: 'Diritto di candidarsi e ricoprire le magistrature pubbliche.',
    contextNote:
      'Nella Repubblica romana spettava solo ai cittadini maschi adulti di nascita libera; le donne ne erano escluse per legge.',
  },
  {
    id: 'ius-suffragii',
    term: 'ius suffragii',
    category: 'magistrature',
    meaning: 'Diritto di voto nelle assemblee popolari (comizi).',
    contextNote:
      'Insieme allo ius honorum definiva i pieni diritti politici del cittadino romano maschio.',
  },
  {
    id: 'toga-praetexta',
    term: 'toga praetexta',
    category: 'magistrature',
    meaning: 'Toga bianca bordata da una striscia di porpora.',
    contextNote:
      'Era il segno visibile delle magistrature curuli (come edili curuli, pretori e consoli) e dei sacerdoti.',
  },
  {
    id: 'sella-curulis',
    term: 'sella curulis',
    category: 'magistrature',
    meaning: 'Seggio pieghevole in avorio e bronzo riservato ai magistrati curuli.',
    contextNote:
      'Da questo seggio prende il nome l’edilità curule; veniva collocata sul Tribunal durante le sedute giudiziarie e le delibere.',
  },
  {
    id: 'intercessio',
    term: 'intercessio',
    category: 'magistrature',
    meaning: 'Diritto di veto esercitato da un collega di pari grado o da un tribuno della plebe.',
    contextNote:
      'Garantiva il principio della collegialità: Gneo Petilio può usarla per bloccare un tuo provvedimento unilaterale.',
  },
  {
    id: 'cura-urbis',
    term: 'cura urbis',
    category: 'magistrature',
    meaning: 'Cura della città: decoro urbano, strade, edifici pubblici e polizia dei mercati.',
    contextNote:
      'Prima delle tre competenze fondamentali dell’edile (Atto I nel Foro Romano).',
  },
  {
    id: 'cura-annonae',
    term: 'cura annonae',
    category: 'magistrature',
    meaning: 'Cura dell’approvvigionamento alimentare e del mercato del grano.',
    contextNote:
      'Seconda competenza dell’edile: vigilava sugli horrea e sui prezzi per prevenire carestie e rivolte (Atto II sul Tevere).',
  },
  {
    id: 'cura-ludorum',
    term: 'cura ludorum',
    category: 'magistrature',
    meaning: 'Organizzazione dei giochi pubblici e delle feste religiose solenni.',
    contextNote:
      'Terza competenza dell’edile (Atto III): decisiva per conquistare popolarità in vista della pretura.',
  },
  {
    id: 'senatus-consultum',
    term: 'senatus consultum',
    category: 'magistrature',
    meaning: 'Delibera o parere autorevole emesso dal Senato.',
    contextNote:
      'Pur non essendo formalmente una legge votata dai comizi, aveva grandissimo peso politico nell’indirizzare i magistrati.',
  },
  {
    id: 'potestas',
    term: 'potestas',
    category: 'magistrature',
    meaning: 'Potere civile e amministrativo attribuito a un magistrato.',
    contextNote:
      'Gli edili possedevano potestas (multe, sequestri, editti di mercato), ma non il comando militare (imperium).',
  },
  {
    id: 'aediles-ceriales',
    term: 'aediles Ceriales',
    category: 'magistrature',
    meaning: 'Edili Cereali, due nuovi edili incaricati specificamente del grano.',
    contextNote:
      'Istituiti da Giulio Cesare nel 44 a.C. (ricordati da Pomponio nella sezione diacronica finale).',
  },
  {
    id: 'aedilis',
    term: 'aedilis',
    variants: ['aediles', 'aedes'],
    category: 'magistrature',
    meaning: 'Edile (da aedes, tempio/edificio): magistrato custode degli edifici sacri e della città.',
    contextNote:
      'L’etimologia antica è tramandata da Varrone nel De lingua Latina.',
  },
  {
    id: 'auctoritas',
    term: 'auctoritas',
    category: 'magistrature',
    meaning: 'Prestigio morale, autorevolezza e credito politico presso il Senato.',
    contextNote:
      'Uno dei tre indicatori del gioco: non deriva solo dalle leggi, ma dal rispetto guadagnato tra i senatori.',
  },
  {
    id: 'gratia',
    term: 'gratia',
    category: 'magistrature',
    meaning: 'Favore, riconoscenza e consenso popolare nei confronti di un uomo politico.',
    contextNote:
      'Uno dei tre indicatori del gioco: fondamentale per ottenere voti nei comizi, soprattutto presso la plebe urbana.',
  },
  {
    id: 'patrimonium',
    term: 'patrimonium',
    category: 'societa',
    meaning: 'Patrimonio familiare e risorse finanziarie personali del magistrato.',
    contextNote:
      'Le magistrature romane non erano retribuite: gli edili spendevano spesso grandi somme personali per grano e giochi.',
  },
  {
    id: 'honos-et-onus',
    term: 'honos',
    variants: ['onus'],
    category: 'magistrature',
    meaning: 'Honos = carica pubblica e onore; onus = peso, spesa e responsabilità.',
    contextNote:
      'Il titolo del gioco richiama il doppio volto dell’edilità: grande prestigio sociale, ma anche oneri finanziari gravosi.',
  },
  // Diritto e mercato
  {
    id: 'ius-edicendi',
    term: 'ius edicendi',
    category: 'diritto',
    meaning: 'Diritto dei magistrati di emanare editti validi per il proprio anno di carica.',
    contextNote:
      'Gli edili curuli pubblicavano il loro editto sui mercati e sulle vendite di schiavi e animali.',
  },
  {
    id: 'album',
    term: 'album',
    category: 'diritto',
    meaning: 'Tavola di legno imbiancata su cui venivano scritti ed esposti gli editti nel Foro.',
    contextNote:
      'Permetteva a tutti i cittadini di conoscere le norme vigenti nell’anno in corso.',
  },
  {
    id: 'mancipia',
    term: 'mancipia',
    category: 'diritto',
    meaning: 'Schiavi considerati giuridicamente come beni trasferibili tramite compravendita.',
    contextNote:
      'L’editto edilizio obbligava i mercanti a dichiararne malattie, difetti o tendenza alla fuga (Atto I).',
  },
  {
    id: 'lecti',
    term: 'lecti',
    category: 'diritto',
    meaning: 'Letti (mobili di legno e tessuto usati per dormire o banchettare).',
    contextNote:
      'Nel celebre caso giuridico tramandato da Paolo (Digesta 18, 6, 13), un edile fece spezzare dei letti lasciati sulla via pubblica.',
  },
  // Società, economia e riti
  {
    id: 'ludi-romani',
    term: 'Ludi Romani',
    category: 'societa',
    meaning: 'Giochi solenni di settembre in onore di Giove Ottimo Massimo, Giunone e Minerva.',
    contextNote:
      'Allestiti dagli edili curuli (Atto III): univano cerimonie religiose, processioni e spettacoli nel Circo.',
  },
  {
    id: 'venationes',
    term: 'venationes',
    category: 'societa',
    meaning: 'Spettacoli di caccia con animali esotici e fiere allestiti durante i giochi.',
    contextNote:
      'Molto costosi ma amatissimi dal pubblico: Giulio Cesare li usò nel 65 a.C. per conquistare enorme popolarità.',
  },
  {
    id: 'separatim',
    term: 'separatim',
    category: 'societa',
    meaning: 'Separatamente, a proprio nome esclusivo (senza condividere il merito col collega).',
    contextNote:
      'Nel 65 a.C. Cesare offrì spettacoli anche separatim rispetto al collega Bibulo, accendendo la rivalità politica.',
  },
  {
    id: 'argentarius',
    term: 'argentarius',
    category: 'societa',
    meaning: 'Banchiere e cambiamonete che concedeva prestiti a interesse.',
    contextNote:
      'Nel gioco è rappresentato da Lucio Aufidio (Atto III), pronto a finanziare i Ludi a rischio di rovina per il debitore.',
  },
  {
    id: 'domus',
    term: 'domus',
    category: 'societa',
    meaning: 'Casa signorile e, in senso lato, casata aristocratica con i suoi clienti.',
    contextNote:
      'Centro delle relazioni di clientela e degli accordi politici tra famiglie senatorie.',
  },
  {
    id: 'gentes',
    term: 'gentes',
    category: 'societa',
    meaning: 'Grandi stirpi familiari romane unite da un antenato e da un nome comune (nomen).',
    contextNote:
      'Le matrone delle gentes aristocratiche esercitavano influenza indiretta attraverso matrimoni e patrimoni.',
  },
  {
    id: 'patres',
    term: 'patres',
    category: 'societa',
    meaning: 'I senatori (letteralmente «padri»), membri dell’ordine senatorio.',
    contextNote:
      'Titolo solenne che indicava il Senato come custode della tradizione repubblicana.',
  },
  {
    id: 'optimates-populares',
    term: 'optimates',
    variants: ['optimi viri', 'populares', 'popularis'],
    category: 'societa',
    meaning: 'Optimates = sostenitori della centralità del Senato; populares = politici che cercavano consenso diretto nella plebe.',
    contextNote:
      'Non erano partiti moderni, ma due stili politici contrapposti nella tarda Repubblica.',
  },
  {
    id: 'dignitas',
    term: 'dignitas',
    variants: ['liberalitas', 'concordia'],
    category: 'societa',
    meaning: 'Dignitas = prestigio adeguato al rango; liberalitas = generosità verso i cittadini; concordia = armonia tra colleghi e ordini.',
    contextNote:
      'Valori cardine dell’etica aristocratica romana, lontani dall’idea moderna di semplice burocrazia imparziale.',
  },
  {
    id: 'lictores',
    term: 'lictores',
    variants: ['viatores', 'fasces'],
    category: 'magistrature',
    meaning: 'Littori (guardie d’onore con i fasci) e viatores (inservienti e messi al servizio dei magistrati).',
    contextNote:
      'Accompagnavano i magistrati o presidiavano gli accessi urbani durante lavori pubblici e cerimonie.',
  },
  // Luoghi di Roma
  {
    id: 'tribunal',
    term: 'Tribunal',
    category: 'luoghi',
    meaning: 'Tribuna sopraelevata in pietra o legno da cui il magistrato amministrava la giustizia.',
    contextNote:
      'Nel Foro Romano è il luogo dove emetti la tua delibera nell’Atto I.',
  },
  {
    id: 'horrea',
    term: 'horrea',
    category: 'luoghi',
    meaning: 'Grandi magazzini pubblici o privati destinati allo stoccaggio del grano e delle merci.',
    contextNote:
      'Sorgevano lungo le banchine del Tevere nell’Emporio (Atto II).',
  },
  {
    id: 'via-sacra',
    term: 'Via Sacra',
    variants: ['Vicus Tuscus', 'Clivus Capitolinus'],
    category: 'luoghi',
    meaning: 'Le vie principali del centro di Roma: Via Sacra (Foro), Vicus Tuscus (verso il Tevere), Clivus Capitolinus (salita al Campidoglio).',
    contextNote:
      'Collegano le tre aree esplorabili sulla mappa del 63 a.C.',
  },
];

// Additional classical Latin work titles to highlight in bold italic wherever cited in prose
const EXTRA_LATIN_WORK_TITLES = [
  'In Verrem',
  'De legibus',
  'De officiis',
  'De lingua Latina',
  'Ab Urbe condita',
  'Divus Iulius',
  'Institutiones',
  'Digesta',
  'Annales',
  'Enchiridion',
  'naves onerariae',
  'tabula cerata',
  'pomerium',
  'Ludi',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALL_LATIN_PATTERNS: string[] = Array.from(
  new Set([
    ...LATIN_GLOSSARY.flatMap((entry) => [entry.term, ...(entry.variants ?? [])]),
    ...EXTRA_LATIN_WORK_TITLES,
  ]),
).sort((a, b) => b.length - a.length);

// Unicode-aware word boundary matcher so accented Italian letters are never split incorrectly
export const LATIN_TERM_REGEX = new RegExp(
  `(?<![\\p{L}\\p{N}])(${ALL_LATIN_PATTERNS.map(escapeRegex).join('|')})(?![\\p{L}\\p{N}])`,
  'giu',
);

export interface TextSegment {
  text: string;
  isLatin: boolean;
}

export function segmentLatinTerms(input: string): TextSegment[] {
  if (!input) return [];
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  LATIN_TERM_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = LATIN_TERM_REGEX.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), isLatin: false });
    }
    segments.push({ text: match[0], isLatin: true });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), isLatin: false });
  }

  return segments;
}
