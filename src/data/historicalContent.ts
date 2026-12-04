import type {
  ActDefinition,
  ActNumber,
  ArchiveSource,
  DecisionsRecord,
  DialogueLine,
  DiegeticItem,
} from '../types/game';

export const RESEARCH_QUESTION =
  'Perché un ricco aristocratico romano desiderava una carica annuale non retribuita, costosa e priva di comando militare come l’edilità curule, e in che modo i vincoli istituzionali, giuridici e sociali ne condizionavano l’operato?';

export const IUS_HONORUM_CONTENT = {
  title: 'Accesso negato: lo ius honorum nella Roma repubblicana',
  subtitle: 'Piano storico-giuridico (fuori dalla simulazione del 63 a.C.)',
  explanation:
    'Nella Roma repubblicana il diritto di candidarsi alle magistrature (ius honorum) e di votare nei comizi (ius suffragii) era riservato esclusivamente ai cittadini maschi adulti di nascita libera. Le donne romane — anche quelle appartenenti alle grandi famiglie patrizie o plebee dell’aristocrazia senatoria — erano escluse per legge da ogni carica pubblica e giudiziaria.',
  nuance:
    'Questa esclusione istituzionale non significava assenza dalla vita politica: molte matrone delle gentes aristocratiche esercitavano un’influenza indiretta rilevante attraverso le alleanze matrimoniali, la gestione di ingenti patrimoni familiari e le reti di relazioni sociali. Tuttavia, nel 63 a.C., nessuna donna avrebbe potuto rivestire la toga praetexta da edile curule né sedere sul Tribunal.',
  source: {
    id: 'ulpiano-ius-honorum',
    act: 'ius_honorum' as const,
    author: 'Ulpiano',
    workAndRef: 'Digesta, 50, 17, 2',
    compositionPeriod: 'Inizio III sec. d.C. (giurista di età severiana, raccolto nel Digesto di Giustiniano del 533 d.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA' as const,
    title: 'Esclusione delle donne dagli uffici civili e pubblici',
    sourcingNote:
      'Ulpiano formula in età imperiale una regola giuridica risalente alla tradizione repubblicana: il passo documenta un limite strutturale della cittadinanza romana antica.',
    latinText:
      '«Feminae ab omnibus officiis civilibus vel publicis remotae sunt et ideo nec iudices esse possunt nec magistratum gerere...»',
    italianText:
      '«Le donne sono escluse da tutti gli uffici civili o pubblici e perciò non possono né essere giudici né ricoprire magistrature...»',
    conceptFocus: 'Prospettiva storica e diritti di cittadinanza',
  },
};

/**
 * DOCUMENTI DIEGETICI (DENTRO ROMA, 63 a.C.)
 * Rigore cronologico assoluto: nessun autore o testo posteriore al 63 a.C. appare in questa lista.
 */
export const DIEGETIC_ITEMS: Record<string, DiegeticItem> = {
  editto_album: {
    id: 'editto_album',
    act: 1,
    title: 'Editto degli Edili Curuli (affisso sull’album)',
    subtitle: 'Bacheca imbiancata nel Foro Romano · 63 a.C.',
    tag: 'EDITTO VIGENTE · 63 a.C.',
    locationLabel: 'Foro Romano — Bacheca dell’Album',
    summary:
      'Disposizioni in vigore per l’anno di carica sulla polizia dei mercati, la vendita degli schiavi e lo sgombero delle vie pubbliche.',
    content:
      '«I venditori di schiavi (mancipia) al mercato dichiarino apertamente ai compratori ogni malattia o difetto fisico, se lo schiavo sia incline alla fuga o al vagabondaggio e se su di lui penda una responsabilità per danni commessi. Nessun bottegaio o mercante lasci merci, banchi o letti sulla via pubblica: l’edile curule ha potestà di sgomberare la strada, multare i trasgressori o far spezzare gli ingombri.»',
    historicalNote:
      'All’inizio dell’anno gli edili curuli pubblicavano il proprio editto su tavole imbiancate (album) nel Foro. Nel gioco vedi la norma così come era letta dai Romani del 63 a.C.; nell’Archivio dello Storico scoprirai attraverso quali giuristi posteriori conosciamo oggi queste clausole.',
    unlocksArchiveIds: ['gaio-1-6', 'ulpiano-21-1-1-1', 'paolo-18-6-13'],
  },
  denuncia_sestio: {
    id: 'denuncia_sestio',
    act: 1,
    title: 'Denuncia del liberto Marco Sestio',
    subtitle: 'Esposto orale trascritto dallo scriba nel Foro',
    tag: 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE',
    locationLabel: 'Foro Romano — Via Sacra',
    summary:
      'Marco Sestio accusa il mercante Damone di avergli venduto uno schiavo con febbri taciute e di bloccare il passaggio con i suoi letti.',
    content:
      '«Onorevole edile, io sono Marco Sestio, liberto e artigiano del quartiere. Tre giorni fa ho comprato presso la bottega di Damone uno schiavo garzone per la mia officina: Damone giurò che era sano, ma il servo ha febbri ricorrenti che gli impediscono di lavorare. Inoltre i letti che Damone ammassa sulla Via Sacra bloccano i carri e i passanti. Chiedo giustizia secondo il tuo editto!»',
    historicalNote:
      'Ricostruzione didattica plausibile costruita sul contenuto giuridico dell’editto edilizio sulle vendite e sugli ingombri stradali.',
    unlocksArchiveIds: ['ulpiano-21-1-1-1'],
  },
  tavoletta_petilio: {
    id: 'tavoletta_petilio',
    act: 1,
    title: 'Tavoletta cerata del collega Gneo Petilio',
    subtitle: 'Biglietto riservato lasciato presso la Basilica',
    tag: 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE',
    locationLabel: 'Foro Romano — Portico della Basilica',
    summary:
      'Il tuo collega edile curule ti avverte che Damone è protetto da un influente senatore e minaccia il veto (intercessio).',
    content:
      '«Collega, un consiglio da amico: non infierire sulla bottega di Damone. Il mercante versa tributi e favori alla domus del senatore Quinto Marcio, nostro sostenitore nel Senato. Se farai spezzare i suoi letti sulla strada, potrei oppormi con la mia intercessio o dissociarmi apertamente. Ricorda chi vota nelle centurie dei cittadini più ricchi per la futura pretura!»',
    historicalNote:
      'Ogni magistratura repubblicana era collegiale: due colleghi di pari potere potevano paralizzare l’uno gli atti dell’altro tramite l’intercessio. Le reti di clientela legavano mercanti e grandi famiglie senatorie.',
    unlocksArchiveIds: ['paolo-18-6-13'],
  },
  dichiarazione_egnazio: {
    id: 'dichiarazione_egnazio',
    act: 2,
    title: 'Dichiarazione del mercante Tito Egnazio',
    subtitle: 'Petizione consegnata davanti agli horrea del Tevere',
    tag: 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE',
    locationLabel: 'Emporio sul Tevere — Magazzini Orientali',
    summary:
      'Il mercante sostiene che le tempeste marittime hanno bloccato le navi dalla Sicilia e che i suoi magazzini sono quasi vuoti.',
    content:
      '«Edile, la plebe grida contro di noi senza ragione! Le tempeste di primavera nel Tirreno hanno trattenuto a Ostia i convogli granari dalla Sicilia. Nei miei horrea restano appena pochi sacchi già promessi ai forni dei quartieri alti. Se mi imponi un prezzo basso o perquisisci i magazzini, rovinerai i rifornimenti di tutta l’estate: i miei patroni in Senato conoscono bene la situazione.»',
    historicalNote:
      'Documento ricostruito per esercitare il confronto tra fonti interessate (sourcing e corroboration): va verificato incrociandolo con il registro portuale.',
    unlocksArchiveIds: ['cicerone-de-legibus-3-7', 'varrone-5-81'],
  },
  registro_vibio: {
    id: 'registro_vibio',
    act: 2,
    title: 'Registro portuale dello scriba Gaio Vibio',
    subtitle: 'Tavoletta d’ufficio rinvenuta sulla banchina del Tevere',
    tag: 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE',
    locationLabel: 'Emporio sul Tevere — Molo fluviale',
    summary:
      'Annotazioni doganali che smentiscono Egnazio: sei carichi di grano sono stati scaricati di notte nei suoi horrea.',
    content:
      '«Annotazione del quinto giorno prima delle Idi: arrivate controcorrente sei chiatte onerarie con frumento siciliano. Scarico completato prima dell’alba presso gli horrea orientali di Tito Egnazio. Porte subito sbarrate con catene. Prezzo sul mercato urbano salito oggi di un terzo.»',
    historicalNote:
      'Contraddice apertamente la dichiarazione di Egnazio: è un tipico caso di accaparramento speculativo in periodo di scarsità, che mette alla prova la cura annonae dell’edile.',
    unlocksArchiveIds: ['cicerone-de-legibus-3-7', 'livio-7-1-1-2'],
  },
  verrine_rotolo: {
    id: 'verrine_rotolo',
    act: 2,
    title: 'Rotolo delle Verrine di Marco Tullio Cicerone (70 a.C.)',
    subtitle: 'Copia manoscritta dell’orazione contro Verre, composta 7 anni fa',
    tag: 'FONTE PRIMARIA COEVA · 70 a.C.',
    locationLabel: 'Emporio sul Tevere — Gradinata del Portico',
    sourceRef: 'Cicerone, In Verrem, II, 5, 36 (70 a.C.)',
    summary:
      'Discorso autentico realmente in circolazione nel 63 a.C.: Cicerone elenca solennemente i compiti sacri e civili dell’edile verso il popolo romano.',
    content:
      '«Ora sono stato eletto edile; mi rendo ben conto di ciò che ho ricevuto dal popolo romano: devo celebrare con la massima solennità i giochi sacratissimi in onore di Cerere, Libero e Libera; devo propiziare la madre Flora al popolo e alla plebe romana con la celebrazione dei giochi; devo allestire con somma dignità e scrupolo religioso i giochi antichissimi, chiamati per primi Romani, in onore di Giove, Giunone e Minerva; mi è stata affidata la cura degli edifici sacri e la tutela dell’intera città...»',
    latinText:
      '«Nunc sum designatus aedilis; habeo rationem quid a populo Romano acceperim; mihi ludos sanctissimos maxima cum caerimonia Cereri, Libero, Liberaeque faciundos, mihi Floram matrem populo plebique Romanae ludorum celebritate placandam, mihi ludos antiquissimos, qui primi Romani appellati sunt, cum dignitate maxima et religione Iovi, Iunoni, Minervaeque esse faciundos, mihi sacrarum aedium procurationem, mihi totam urbem tuendam esse commissam...»',
    historicalNote:
      'Unica fonte letteraria autentica presente dentro la mappa del 63 a.C., perché Cicerone la compose nel 70 a.C. (quando era edile designato) ed era già nota a Roma nell’anno del suo consolato (63 a.C.).',
    unlocksArchiveIds: ['cicerone-verrem-5-36'],
  },
  lettera_aufidio: {
    id: 'lettera_aufidio',
    act: 3,
    title: 'Lettera del banchiere (argentarius) Lucio Aufidio',
    subtitle: 'Estratto dei crediti e avvertimento sul rischio di rovina',
    tag: 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE',
    locationLabel: 'Campidoglio — Banco di Lucio Aufidio',
    summary:
      'Il banchiere ti offre un forte prestito per i Ludi Romani, ma avverte: senza l’elezione alla pretura i creditori pignoreranno le tue terre.',
    content:
      '«Illustre edile, il fondo pubblico assegnato dal Senato copre appena le cerimonie essenziali dei Ludi Romani. Se vuoi splendidi spettacoli e fiere nel Circo posso anticiparti una somma ingente a interesse elevato. Ma rifletti: i miei soci si aspettano che tu conquisti la pretura e poi il governo di una provincia per saldare il debito. Se fallisci le elezioni, il tuo patrimonium sarà perduto.»',
    historicalNote:
      'Documento ricostruito sulla pratica reale dell’evergetismo tardorepubblicano: molti edili si indebitavano enormemente contando sulla carriera futura per recuperare le spese.',
    unlocksArchiveIds: ['cicerone-de-officiis-2-57'],
  },
  avviso_cliente: {
    id: 'avviso_cliente',
    act: 3,
    title: 'Avviso riservato del tuo cliente fidato',
    subtitle: 'Segnalazione sui preparativi separati di Gneo Petilio',
    tag: 'DOCUMENTO RICOSTRUITO SU BASE CONTESTUALE',
    locationLabel: 'Campidoglio — Impalcature dei Ludi',
    summary:
      'Il tuo cliente ti informa che il collega Petilio sta allestendo portici provvisori e spettacoli a proprie spese (separatim) per oscurarti.',
    content:
      '«Patrono, guarda quelle impalcature! Gli operai lavorano giorno e notte per il tuo collega Gneo Petilio. Ha preso l’esempio di Gaio Giulio Cesare di due anni fa (65 a.C.): vuole allestire cacce e spettacoli separatim, a proprio nome esclusivo, per prendersi tutti gli applausi della plebe nei giorni dei Ludi Romani. Se resterai sobrio e nell’ombra, il popolo ricorderà soltanto il suo nome alle elezioni!»',
    historicalNote:
      'Nel 65 a.C. (due anni prima della nostra simulazione!) Gaio Giulio Cesare fu davvero edile curule e stupì Roma con portici temporanei sul Campidoglio e giochi fastosi organizzati anche separatamente dal collega Bibulo.',
    unlocksArchiveIds: ['svetonio-iulius-10-1'],
  },
};

/**
 * ARCHIVIO DELLO STORICO — "Come lo sappiamo oggi?"
 * Piano storiografico collocato nel PRESENTE dello studente.
 * Riporta esclusivamente fonti primarie autentiche con traduzione italiana fedele e testo latino originale.
 */
export const ARCHIVE_SOURCES: ArchiveSource[] = [
  {
    id: 'gaio-1-6',
    act: 1,
    author: 'Gaio',
    workAndRef: 'Institutiones, 1, 6',
    compositionPeriod: 'Metà II sec. d.C. (~220 anni dopo il 63 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'Lo ius edicendi degli edili curuli',
    sourcingNote:
      'Gaio scrive un manuale di diritto privato nel II secolo d.C., ma descrive un potere normativo nato in età repubblicana: gli edili curuli emanavano un proprio editto valido nei mercati di Roma.',
    italianText:
      '«I magistrati del popolo romano hanno il diritto di emanare editti. Ma il diritto più ampio risiede negli editti dei due pretori, urbano e peregrino [...] e parimenti negli editti degli edili curuli, la cui giurisdizione nelle province del popolo romano è esercitata dai questori.»',
    latinText:
      '«Ius autem edicendi habent magistratus populi Romani. Sed amplissimum ius est in edictis duorum praetorum, urbani et peregrini [...] item in edictis aedilium curulium, quorum iurisdictionem in provinciis populi Romani quaestores habent.»',
    conceptFocus: 'Evidenza e durata delle istituzioni (sourcing)',
  },
  {
    id: 'ulpiano-21-1-1-1',
    act: 1,
    author: 'Ulpiano',
    workAndRef: 'Ad edictum aedilium curulium, in Digesta, 21, 1, 1, 1',
    compositionPeriod: 'Inizio III sec. d.C. (~280 anni dopo il 63 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'L’editto edilizio sulla vendita degli schiavi (mancipia)',
    sourcingNote:
      'Ulpiano commenta in età imperiale il testo dell’editto degli edili curuli tramandato per secoli. Per questo dentro il 63 a.C. hai letto la norma sull’album, ma non puoi incontrare Ulpiano!',
    italianText:
      '«Dicono gli edili: "Coloro che vendono schiavi rendano consapevoli i compratori di quale malattia o difetto abbia ciascuno, se sia fuggitivo o incline a vagabondare o se non sia libero da responsabilità per un danno commesso..."»',
    latinText:
      '«Aiunt aediles: "Qui mancipia vendunt certiores faciant emptores, quid morbi vitiive cuique sit, quis fugitivus errove sit noxave solutus non sit..."»',
    conceptFocus: 'Distanza cronologica della fonte e schiavitù romana',
  },
  {
    id: 'paolo-18-6-13',
    act: 1,
    author: 'Paolo',
    workAndRef: 'Epitome Alfeni digestorum, in Digesta, 18, 6, 13',
    compositionPeriod: 'Inizio III sec. d.C. (riassume Alfeno Varo, giurista del I sec. a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'L’edile che distrugge i letti lasciati sulla via pubblica',
    sourcingNote:
      'Il giurista Paolo (III sec. d.C.) riassume i casi raccolti da Alfeno Varo (console nel 39 a.C.): è un esempio prezioso di trasmissione indiretta di un episodio tardorepubblicano.',
    italianText:
      '«Un edile fece a pezzi dei letti già venduti poiché erano stati lasciati sulla via pubblica: se erano già stati consegnati al compratore, o se la mancata consegna era dipesa dal compratore stesso, si stabilisce che il rischio ricada sul compratore.»',
    latinText:
      '«Lectos emptos aedilis, cum in via publica positi essent, concidit: si traditi essent emptori aut per eum stetisset quo minus traderentur, emptoris periculum esse placet.»',
    conceptFocus: 'Cura urbis e poteri concreti di polizia urbana',
  },
  {
    id: 'cicerone-verrem-5-36',
    act: 2,
    author: 'Marco Tullio Cicerone',
    workAndRef: 'In Verrem, II, 5, 36',
    compositionPeriod: '70 a.C. (fonte coeva: 7 anni prima della nostra simulazione)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'La responsabilità religiosa e civile dell’edile verso il popolo',
    sourcingNote:
      'A differenza delle fonti di età imperiale, questa orazione è contemporanea agli eventi del gioco: Cicerone parla da edile designato per il 69 a.C., rivolgendosi ai giudici e al pubblico romano.',
    italianText:
      '«Ora sono stato eletto edile; mi rendo ben conto di ciò che ho ricevuto dal popolo romano: devo celebrare con la massima solennità i giochi sacratissimi in onore di Cerere, Libero e Libera; devo propiziare la madre Flora al popolo e alla plebe romana con la celebrazione dei giochi; devo allestire con somma dignità e scrupolo religioso i giochi antichissimi, chiamati per primi Romani, in onore di Giove, Giunone e Minerva; mi è stata affidata la cura degli edifici sacri e la tutela dell’intera città...»',
    latinText:
      '«Nunc sum designatus aedilis; habeo rationem quid a populo Romano acceperim; mihi ludos sanctissimos maxima cum caerimonia Cereri, Libero, Liberaeque faciundos, mihi Floram matrem populo plebique Romanae ludorum celebritate placandam, mihi ludos antiquissimos, qui primi Romani appellati sunt, cum dignitate maxima et religione Iovi, Iunoni, Minervaeque esse faciundos, mihi sacrarum aedium procurationem, mihi totam urbem tuendam esse commissam...»',
    conceptFocus: 'Fonte coeva e dimensione religiosa della politica romana',
  },
  {
    id: 'cicerone-de-legibus-3-7',
    act: 2,
    author: 'Marco Tullio Cicerone',
    workAndRef: 'De legibus, 3, 7',
    compositionPeriod: 'Ca. 52–51 a.C. (~11 anni dopo il 63 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'Le tre cure dell’edilità e il primo gradino del cursus honorum',
    sourcingNote:
      'Scritto negli ultimi anni della Repubblica come trattato filosofico-giuridico sulle leggi ideali di Roma, sintetizza le tre funzioni degli edili e il loro ruolo strategico verso le cariche superiori.',
    italianText:
      '«E gli edili siano curatori della città, dell’annona e dei giochi solenni, e questa carica sia per loro il primo gradino di ascesa verso un onore più elevato.»',
    latinText:
      '«Suntoque aediles curatores urbis, annonae ludorumque sollemnium, ollisque ad honoris amplioris gradum is primus ascensus esto.»',
    conceptFocus: 'Sintesi istituzionale del cursus honorum',
  },
  {
    id: 'varrone-5-81',
    act: 2,
    author: 'Marco Terenzio Varrone',
    workAndRef: 'De lingua Latina, 5, 81',
    compositionPeriod: 'Ca. 47–45 a.C. (~17 anni dopo il 63 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'L’etimologia antica della parola aedilis',
    sourcingNote:
      'Varrone, erudito contemporaneo di Cesare e Cicerone, spiega il nome della magistratura legandolo alla parola aedes (tempio, edificio), ricordando l’originaria custodia degli edifici sacri e pubblici.',
    italianText: '«Edile, colui che si prendeva cura degli edifici sacri e privati.»',
    latinText: '«Aedilis, qui aedis sacras et privatas procuraret.»',
    conceptFocus: 'Lessico istituzionale romano',
  },
  {
    id: 'livio-7-1-1-2',
    act: 2,
    author: 'Tito Livio',
    workAndRef: 'Ab Urbe condita, 7, 1, 1–2',
    compositionPeriod: 'Età augustea, fine I sec. a.C. (riferito all’anno 366 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'L’origine politica dell’edilità curule (366 a.C.)',
    sourcingNote:
      'Livio racconta un compromesso di tre secoli prima del 63 a.C.: quando i plebei ottennero l’accesso al consolato (leggi Licinie-Sestie), i patrizi crearono la pretura e l’edilità curule per bilanciare il potere.',
    italianText:
      '«Quest’anno sarà memorabile per il consolato di un uomo nuovo e per due nuove magistrature, la pretura e l’edilità curule; i patrizi ottennero per sé queste cariche in cambio del secondo consolato concesso alla plebe.»',
    latinText:
      '«Annus hic erit insignis novi hominis consulatu, insignis novis duobus magistratibus, praetura et curuli aedilitate; hos sibi patricii quaesivere honores pro concesso plebi altero consulatu.»',
    conceptFocus: 'Origine storica del conflitto patrizi-plebei',
  },
  {
    id: 'cicerone-de-officiis-2-57',
    act: 3,
    author: 'Marco Tullio Cicerone',
    workAndRef: 'De officiis, 2, 57',
    compositionPeriod: '44 a.C. (~19 anni dopo il 63 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'L’aspettativa sociale dello splendore edilizio',
    sourcingNote:
      'Scritto da Cicerone per il figlio Marco nel 44 a.C.: pur criticando gli sprechi eccessivi, Cicerone ammette che la società romana si aspettava dagli aristocratici generosità e magnificenza durante l’edilità.',
    italianText:
      '«Sebbene io comprenda che nella nostra città si è radicata già dai tempi migliori la consuetudine che dai cittadini migliori si pretenda lo splendore delle edilità.»',
    latinText:
      '«Quamquam intellego in nostra civitate inveterasse iam bonis temporibus, ut splendor aedilitatum ab optimis viris postuletur.»',
    conceptFocus: 'Evergetismo e contrasto al presentismo',
  },
  {
    id: 'svetonio-iulius-10-1',
    act: 3,
    author: 'Gaio Svetonio Tranquillo',
    workAndRef: 'Divus Iulius, 10, 1',
    compositionPeriod: 'Inizio II sec. d.C. (~180 anni dopo l’edilità di Cesare del 65 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'La fastosa edilità di Giulio Cesare (65 a.C.)',
    sourcingNote:
      'Svetonio scrive in età imperiale la biografia di Cesare, raccontando come nel 65 a.C. (appena due anni prima del nostro gioco) Cesare sfruttò l’edilità e i giochi separati dal collega per conquistare enorme popolarità.',
    italianText:
      '«Da edile, oltre al Comizio, al Foro e alle basiliche, ornò anche il Campidoglio con portici provvisori costruiti per l’occasione, nei quali esporre una parte degli arredi data l’abbondanza di materiale. Organizzò poi cacce di fiere e giochi sia insieme al collega sia separatamente.»',
    latinText:
      '«Aedilis praeter comitium ac forum basilicasque etiam Capitolium ornavit porticibus ad tempus extructis, in quibus abundante rerum copia pars apparatus exponeretur. Venationes autem ludosque et cum collega et separatim edidit.»',
    conceptFocus: 'Competizione politica e uso spettacolare dei Ludi',
  },
];

export const DIACHRONIC_SOURCES: ArchiveSource[] = [
  {
    id: 'pomponio-1-2-2-32',
    act: 'diacronia',
    author: 'Pomponio',
    workAndRef: 'Enchiridion, in Digesta, 1, 2, 2, 32',
    compositionPeriod: 'II sec. d.C. (riferito alla riforma di Giulio Cesare del 44 a.C.)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'L’istituzione degli aediles Ceriales',
    sourcingNote:
      'Con la crisi della Repubblica e la dittatura di Cesare, la gestione del grano divenne troppo delicata per restare affidata alla competizione personale degli edili tradizionali: furono creati due nuovi edili specializzati.',
    italianText:
      '«Poi Gaio Giulio Cesare istituì due pretori e due edili che sovrintendessero al grano e che, dal nome di Cerere, furono chiamati Cereali.»',
    latinText:
      '«Deinde Gaius Iulius Caesar duos praetores et duos aediles qui frumento praeessent et a Cerere Ceriales constituit.»',
    conceptFocus: 'Continuità e cambiamento — specializzazione annonaria',
  },
  {
    id: 'tacito-annales-13-28-4',
    act: 'diacronia',
    author: 'Publio Cornelio Tacito',
    workAndRef: 'Annales, 13, 28, 4',
    compositionPeriod: 'Inizio II sec. d.C. (riferito all’anno 56 d.C., sotto Nerone)',
    tag: 'FONTE PRIMARIA AUTENTICA',
    title: 'La limitazione imperiale della potestas degli edili',
    sourcingNote:
      'Nel Principato gli edili continuarono formalmente a esistere, ma persero gran parte dell’autonomia politica e finanziaria: l’imperatore e i suoi prefetti (prefetto urbano, prefetto dell’annona) assorbirono le funzioni decisive.',
    italianText:
      '«Fu inoltre limitato il potere degli edili e venne stabilito fino a quale misura gli edili curuli e quelli plebei potessero sequestrare pegni o infliggere multe.»',
    latinText:
      '«Et cohibita aedilium potestas statutumque quantum curules, quantum plebei pignoris caperent vel poenae inrogarent.»',
    conceptFocus: 'Continuità e cambiamento — ridimensionamento sotto il Principato',
  },
];

export const ACTS: Record<ActNumber, ActDefinition> = {
  1: {
    act: 1,
    seasonLabel: 'Primavera, 63 a.C.',
    title: 'Atto I — Cura urbis',
    latinDuty: 'Cura urbis · Polizia dei mercati e vie pubbliche',
    zone: 'foro',
    zoneName: 'Foro Romano e Tribunal',
    requiredClues: ['album', 'sestio', 'damone', 'petilio_tablet'],
    deliberationTitle: 'Delibera al Tribunal — Il caso della bottega di Damone',
    deliberationPrompt:
      'Hai esaminato l’editto sull’album, ascoltato il liberto Marco Sestio e il bottegaio Damone, e letto la tavoletta del tuo collega Petilio. Come deliberi sul Tribunal?',
    unlocksArchiveIdsOnComplete: ['gaio-1-6', 'ulpiano-21-1-1-1', 'paolo-18-6-13'],
    diaryReflectionPrompt:
      'Nel Foro hai sperimentato l’attrito tra la lettera dell’editto e i vincoli della collegialità e della clientela: in che modo questi poteri informali limitavano un magistrato romano?',
    options: [
      {
        id: 'A',
        title: 'A) Applicazione rigorosa dell’editto e distruzione dei letti',
        shortLabel: 'Distruzione dei letti',
        description:
          'Ordini ai tuoi inservienti di spezzare immediatamente i letti lasciati sulla Via Sacra e costringi Damone a risarcire Marco Sestio per lo schiavo malato, ignorando gli avvertimenti di Petilio.',
        delta: { patrimonium: 0, gratia: 15, auctoritas: -15 },
        outcomeTitle: 'I letti vengono spezzati sulla Via Sacra',
        outcomeNarrative:
          'Gli artigiani e i passanti applaudono la tua fermezza: la strada torna libera. Tuttavia Gneo Petilio protesta contro la tua azione unilaterale e il patrono senatorio di Damone prende nota del tuo gesto.',
        historicalConcept: 'Collegialità, clientela e attrito con il presentismo',
        antiPresentismNote:
          'Agire come un giudice moderno perfettamente imparziale ti fa guadagnare il favore della plebe, ma nel sistema romano dell’aristocrazia senatoria colpire senza mediazione un protetto di una grande domus incrina la tua auctoritas tra i senatori.',
        mapEffectDescription: 'I letti ingombranti sono spariti dalla Via Sacra davanti alla bottega di Damone.',
      },
      {
        id: 'B',
        title: 'B) Mediazione collegiale con Petilio e multa moderata',
        shortLabel: 'Mediazione collegiale',
        description:
          'Incontri Gneo Petilio prima della sentenza: concordate di far ritirare i letti entro sera, imporre una multa moderata a Damone e garantire un rimborso parziale a Marco Sestio.',
        delta: { patrimonium: 0, gratia: 5, auctoritas: 10 },
        outcomeTitle: 'Compromesso collegiale nel Foro',
        outcomeNarrative:
          'Damone sposta i letti dentro la bottega senza subire l’umiliazione pubblica della distruzione. Sestio ottiene solo metà di quanto sperava, ma i senatori apprezzano il rispetto della concordia tra colleghi.',
        historicalConcept: 'Concordia tra colleghi e compromesso istituzionale',
        antiPresentismNote:
          'Nella Repubblica romana la collegialità serviva a impedire che un solo magistrato decidesse da solo: negoziare evita l’intercessio e rafforza la reputazione senatoria, pur riducendo l’entusiasmo popolare.',
        mapEffectDescription: 'I letti sono stati spostati ordinatamente a ridosso della bottega, liberando il passaggio.',
      },
      {
        id: 'C',
        title: 'C) Accomodamento clientelare e somma privata a Sestio',
        shortLabel: 'Accomodamento clientelare',
        description:
          'Per non irritare il patrono senatorio di Damone, lasci i letti dove sono con un semplice richiamo formale e metti a tacere Marco Sestio pagandogli di tasca tua una piccola compensazione.',
        delta: { patrimonium: -5, gratia: -15, auctoritas: 10 },
        outcomeTitle: 'I letti restano in strada, mormorii nel Foro',
        outcomeNarrative:
          'Il senatore Quinto Marcio ti ringrazia con un cenno d’intesa, ma la voce si sparge subito tra le botteghe: i cittadini accusano l’edile di piegare l’editto davanti ai potenti.',
        historicalConcept: 'Clientela aristocratica e costi reputazionali',
        antiPresentismNote:
          'Proteggere le reti di patronato garantisce appoggi nell’ordine senatorio, ma erode gravemente la gratia presso la plebe urbana — e l’edile ha bisogno di entrambi per salire nel cursus honorum.',
        mapEffectDescription: 'I letti continuano a ingombrare la Via Sacra; i passanti mormorano irritati.',
      },
    ],
  },
  2: {
    act: 2,
    seasonLabel: 'Estate, 63 a.C.',
    title: 'Atto II — Cura annonae',
    latinDuty: 'Cura annonae · Approvvigionamento granario e tensioni al porto',
    zone: 'emporio',
    zoneName: 'Emporio sul Tevere',
    requiredClues: ['egnazio', 'registro_vibio', 'verrine'],
    deliberationTitle: 'Delibera all’Emporio — La crisi del grano sul Tevere',
    deliberationPrompt:
      'Il registro dello scriba Gaio Vibio smentisce Tito Egnazio: sei carichi di grano sono nascosti nei suoi horrea mentre il prezzo sale e la folla rumoreggia. Quale misura adotti?',
    unlocksArchiveIdsOnComplete: [
      'cicerone-verrem-5-36',
      'cicerone-de-legibus-3-7',
      'varrone-5-81',
      'livio-7-1-1-2',
    ],
    diaryReflectionPrompt:
      'Confrontando la petizione di Egnazio con il registro portuale hai smascherato una speculazione: perché a Roma una crisi alimentare coinvolgeva direttamente la tasca privata dell’edile?',
    options: [
      {
        id: 'A',
        title: 'A) Ispezione, multe e acquisto privato di grano a prezzo politico',
        shortLabel: 'Grano a prezzo politico',
        description:
          'Fai forzare i sigilli degli horrea, multi Egnazio per accaparramento e integri di tasca tua l’acquisto di grano per venderlo alla plebe a un prezzo calmierato.',
        delta: { patrimonium: -20, gratia: 20, auctoritas: -10 },
        outcomeTitle: 'I magazzini si aprono: la folla acclama l’edile',
        outcomeNarrative:
          'Sacchi di frumento vengono distribuiti sulla banchina e la protesta si trasforma in ovazione. Il tuo patrimonium subisce un colpo severo, e alcuni senatori legati ai mercanti ti accusano di demagogia (popularis).',
        historicalConcept: 'Evergetismo annonario e tensione tra populares e optimates',
        antiPresentismNote:
          'A Roma non esisteva ancora un moderno ministero dell’economia: spesso gli edili sopperivano alle crisi intervenendo col proprio patrimonio personale, trasformando la beneficenza pubblica in capitale elettorale.',
        mapEffectDescription: 'Gli horrea sul Tevere sono aperti, sacchi di grano sono esposti sul molo e la folla è rasserenata.',
      },
      {
        id: 'B',
        title: 'B) Verifica collegiale e pressione tramite decreto del Senato',
        shortLabel: 'Verifica e decreto senatorio',
        description:
          'Presenti il registro di Vibio insieme al collega davanti ai senatori: ottieni un senatus consultum che obbliga Egnazio a immettere gradualmente metà delle scorte, versando una quota simbolica.',
        delta: { patrimonium: -5, gratia: 5, auctoritas: 15 },
        outcomeTitle: 'Controllo istituzionale sui magazzini',
        outcomeNarrative:
          'Il grano torna sul mercato a prezzi leggermente più bassi senza rompere gli equilibri del Senato. La folla è sollevata ma non entusiasta; i patres lodano il tuo rispetto della procedura senatoria.',
        historicalConcept: 'Centralità del Senato nella Repubblica',
        antiPresentismNote:
          'Coinvolgere il Senato tutela la tua auctoritas e limita la spesa privata, ma tempi più lunghi e soluzioni moderate producono un ritorno di popolarità molto inferiore rispetto ai gesti clamorosi.',
        mapEffectDescription: 'Gli horrea sono presidiati e parzialmente aperti; la folla si calma in attesa delle consegne.',
      },
      {
        id: 'C',
        title: 'C) Credito ai mercanti e sole cerimonie religiose a Cerere',
        shortLabel: 'Cerimonie a Cerere',
        description:
          'Accetti le giustificazioni di Tito Egnazio per non turbare i commerci marittimi e ti limiti a finanziare un sacrificio solenne a Cerere per propiziare nuovi convogli.',
        delta: { patrimonium: -5, gratia: -20, auctoritas: 5 },
        outcomeTitle: 'Fumo d’incenso davanti ai magazzini sbarrati',
        outcomeNarrative:
          'La cerimonia religiosa rispetta la tradizione, ma davanti agli horrea chiusi la plebe urbana rumoreggia con rabbia: le voci sulle sei chiatte scaricate di notte circolano già nei vicoli.',
        historicalConcept: 'Legame tra religione civica e legittimità politica',
        antiPresentismNote:
          'I riti a Cerere erano parte integrante dei doveri dell’edile (come ricorda Cicerone nelle Verrine), ma senza provvedimenti concreti sulla fame il consenso popolare crolla.',
        mapEffectDescription: 'Un altare acceso fuma davanti ai magazzini ancora sbarrati; la folla protesta con maggiore durezza.',
      },
    ],
  },
  3: {
    act: 3,
    seasonLabel: 'Settembre, 63 a.C.',
    title: 'Atto III — Cura ludorum',
    latinDuty: 'Cura ludorum · I Ludi Romani e la competizione per la pretura',
    zone: 'campidoglio',
    zoneName: 'Campidoglio e Circo',
    requiredClues: ['aufidio', 'cliente'],
    deliberationTitle: 'Delibera sul Campidoglio — L’allestimento dei Ludi Romani',
    deliberationPrompt:
      'Settembre porta i solenni Ludi Romani in onore di Giove. Il banchiere Lucio Aufidio ti avverte del rischio di rovina, mentre il tuo cliente segnala che Petilio prepara giochi separati. Come agisci?',
    unlocksArchiveIdsOnComplete: ['cicerone-de-officiis-2-57', 'svetonio-iulius-10-1'],
    diaryReflectionPrompt:
      'Nei Ludi Romani emerge il paradosso dell’edilità: perché limitarsi al solo bilancio pubblico poteva rovinare una carriera politica anziché premiarla?',
    options: [
      {
        id: 'A',
        title: 'A) Sfarzo eccezionale a debito e giochi separatim',
        shortLabel: 'Sfarzo a debito',
        description:
          'Accetti il prestito di Lucio Aufidio, fai erigere portici temporanei ornati sul Campidoglio e organizzi cacce e spettacoli a tuo nome esclusivo (separatim), sul modello di Cesare nel 65 a.C.',
        delta: { patrimonium: -30, gratia: 25, auctoritas: -15 },
        outcomeTitle: 'Trionfo di porpora e applausi sul Campidoglio',
        outcomeNarrative:
          'Tutta Roma parla dei tuoi Ludi Romani! Il tuo nome risuona nei crocicchi come il favorito della plebe, ma i debiti con Aufidio pesano come un macigno e i senatori più tradizionalisti temono la tua ambizione.',
        historicalConcept: 'Competizione aristocratica, debiti e modello cesariano',
        antiPresentismNote:
          'L’indebitamento personale per i giochi non era follia, bensì una scommessa politica strutturale nella tarda Repubblica: lo splendore garantiva visibilità elettorale, ma esponeva al tracollo se si mancava la pretura.',
        mapEffectDescription: 'Portici provvisori dorati, stendardi porpora e spettatori esultanti trasformano il Campidoglio.',
      },
      {
        id: 'B',
        title: 'B) Splendore dignitoso in concordia con il collega',
        shortLabel: 'Splendore dignitoso',
        description:
          'Raggiungi un accordo con Gneo Petilio per unire parte degli apparati e contribuisci con una somma consistente ma sostenibile, offrendo giochi decorosi senza spezzare l’equilibrio finanziario.',
        delta: { patrimonium: -15, gratia: 10, auctoritas: 15 },
        outcomeTitle: 'Solennità e misura ai Ludi Romani',
        outcomeNarrative:
          'Le cerimonie in onore di Giove, Giunone e Minerva colpiscono per decoro e concordia. Non raggiungi il clamore leggendario di Cesare, ma conservi solidità economica e stima presso entrambi gli ordini.',
        historicalConcept: 'Dignitas, liberalitas misurata e concordia',
        antiPresentismNote:
          'Come scriverà Cicerone nel De officiis, l’ideale dell’aristocrazia moderata cercava uno splendore dignitoso capace di onorare gli dèi e il popolo senza scivolare nella rovina patrimoniale.',
        mapEffectDescription: 'Stendardi congiunti dei due edili e decorazioni ordinate abbelliscono l’area dei Ludi.',
      },
      {
        id: 'C',
        title: 'C) Austerità sul solo bilancio pubblico',
        shortLabel: 'Austerità pubblica',
        description:
          'Rifiuti ogni prestito e ogni spesa personale: organizzi i Ludi Romani usando esclusivamente i fondi stanziati dall’erario pubblico, evitando debiti e favoritismi.',
        delta: { patrimonium: 0, gratia: -25, auctoritas: -5 },
        outcomeTitle: 'Giochi spogli e delusione sugli spalti',
        outcomeNarrative:
          'Il tuo patrimonio resta intatto, ma sugli spalti si levano fischi e confronti impietosi con gli apparati fastosi di Petilio. Perfino molti senatori giudicano la tua parsimonia indegna del rango di un edile curule.',
        historicalConcept: 'Attrito massimo contro il presentismo',
        antiPresentismNote:
          'Oggi amministrare solo con il bilancio pubblico appare virtuoso; nella Roma del 63 a.C., dove l’evergetismo era un dovere sociale atteso dagli optimi viri, l’austerità veniva letta come avarizia e debolezza politica.',
        mapEffectDescription: 'Lo spazio dei Ludi rimane sobrio e privo di drappi; i cittadini mormorano delusi.',
      },
    ],
  },
};

export function getIntroDialogue(playerName: string): DialogueLine[] {
  return [
    {
      speaker: 'Scriba Publio',
      role: 'Segretario dell’Edilità Curule · Primavera, 63 a.C.',
      avatarColor: '#7C6248',
      avatarTrim: '#D9C5A0',
      text: `Salve, ${playerName}! A 36 anni, dopo la questura, indossi oggi la toga praetexta orlata di porpora: sei stato eletto edile curule di Roma nell’anno del consolato di Cicerone (63 a.C.).`,
    },
    {
      speaker: 'Scriba Publio',
      role: 'Domanda di ricerca',
      avatarColor: '#7C6248',
      avatarTrim: '#D9C5A0',
      text: 'Prima di muoverti nel Foro, tieni a mente il nodo storico di questa carica: perché un ricco aristocratico desiderava una magistratura annuale non retribuita, costosa e priva di comando militare come l’edilità curule?',
    },
    {
      speaker: 'Scriba Publio',
      role: 'I tuoi primi compiti · Atto I',
      avatarColor: '#7C6248',
      avatarTrim: '#D9C5A0',
      text: 'Esplora il Foro Romano: consulta l’album bianco dell’editto, parla con il liberto Marco Sestio e il mercante Damone vicino ai letti sulla strada, raccogli la tavoletta di Gneo Petilio e poi sali al Tribunal per deliberare!',
    },
  ];
}

export function getNpcDialogue(
  npcId: string,
  playerName: string,
  currentAct: ActNumber,
  decisions: DecisionsRecord,
  discoveredClues: string[],
): DialogueLine[] {
  const act1Decision = decisions[1];
  const act2Decision = decisions[2];
  const act3Decision = decisions[3];

  switch (npcId) {
    case 'marco_sestio':
      if (!act1Decision) {
        return [
          {
            speaker: 'Marco Sestio',
            role: 'Liberto e artigiano · Foro Romano',
            avatarColor: '#8B6D43',
            avatarTrim: '#E2D2B5',
            text: `Edile ${playerName}, finalmente! Tre giorni fa ho comprato uno schiavo garzone da Damone, lì davanti: mi ha nascosto che soffre di febbri continue, violando il vostro editto!`,
          },
          {
            speaker: 'Marco Sestio',
            role: 'Liberto e artigiano · Foro Romano',
            avatarColor: '#8B6D43',
            avatarTrim: '#E2D2B5',
            text: 'E guarda la Via Sacra: i suoi letti di legno invadono mezza carreggiata! Ti consegno il mio esposto scritto [aggiunto nella Borsa]. Spero che la legge valga anche contro chi ha amici in Senato.',
          },
        ];
      }
      if (act1Decision === 'A') {
        return [
          {
            speaker: 'Marco Sestio',
            role: 'Liberto e artigiano · Foro Romano',
            avatarColor: '#8B6D43',
            avatarTrim: '#E2D2B5',
            text: `Hai mantenuto la parola dell’editto, ${playerName}! I letti sono spariti e Damone ha dovuto risarcirmi. Nei vicoli tutti parlano della tua giustizia.`,
          },
        ];
      }
      if (act1Decision === 'B') {
        return [
          {
            speaker: 'Marco Sestio',
            role: 'Liberto e artigiano · Foro Romano',
            avatarColor: '#8B6D43',
            avatarTrim: '#E2D2B5',
            text: 'La strada è libera e ho riavuto almeno una parte del denaro. Avrei voluto una pena più dura per Damone, ma so bene come funziona la politica tra colleghi.',
          },
        ];
      }
      return [
        {
          speaker: 'Marco Sestio',
          role: 'Liberto e artigiano · Foro Romano',
          avatarColor: '#8B6D43',
          avatarTrim: '#E2D2B5',
          text: 'Ho preso i tuoi denari per non restare in rovina, edile, ma guarda: i letti di Damone sono ancora in mezzo alla via. Qui comanda chi ha il patrono più potente.',
        },
      ];

    case 'damone':
      if (!act1Decision) {
        return [
          {
            speaker: 'Damone',
            role: 'Mercante di mobili e schiavi · Bottega del Foro',
            avatarColor: '#A64B35',
            avatarTrim: '#E4C29B',
            text: 'Piano con le accuse, edile! Quel liberto vuole solo un rimborso. Quando gli ho ceduto il servo sembrava sano, e quei letti sulla strada sono già stati venduti: il cliente deve ancora ritirarli!',
          },
          {
            speaker: 'Damone',
            role: 'Mercante di mobili e schiavi · Bottega del Foro',
            avatarColor: '#A64B35',
            avatarTrim: '#E4C29B',
            text: 'Prima di fare gesti avventati, chiedi al tuo collega Gneo Petilio cosa ne pensa il senatore Quinto Marcio. A Roma nessuno comanda da solo.',
          },
        ];
      }
      if (act1Decision === 'A') {
        return [
          {
            speaker: 'Damone',
            role: 'Mercante di mobili e schiavi · Bottega del Foro',
            avatarColor: '#A64B35',
            avatarTrim: '#E4C29B',
            text: 'Hai fatto spezzare letti di gran pregio davanti a tutto il Foro! Il mio patrono in Senato non dimenticherà questo affronto quando chiederai i voti per la pretura.',
          },
        ];
      }
      if (act1Decision === 'B') {
        return [
          {
            speaker: 'Damone',
            role: 'Mercante di mobili e schiavi · Bottega del Foro',
            avatarColor: '#A64B35',
            avatarTrim: '#E4C29B',
            text: 'Ho ritirato i letti e pagato la multa concordata con Petilio. Un danno sopportabile, almeno non mi hai umiliato davanti alla folla.',
          },
        ];
      }
      return [
        {
          speaker: 'Damone',
          role: 'Mercante di mobili e schiavi · Bottega del Foro',
          avatarColor: '#A64B35',
          avatarTrim: '#E4C29B',
          text: 'Saggia decisione, edile! Un magistrato accorto sa sempre con chi conviene restare in buoni rapporti.',
        },
      ];

    case 'gneo_petilio_foro':
      if (!act1Decision) {
        return [
          {
            speaker: 'Gneo Petilio',
            role: 'Tuo collega Edile Curule · Foro Romano',
            avatarColor: '#F3EAD8',
            avatarTrim: '#6E213C',
            text: `Salve collega ${playerName}. Ho lasciato una tavoletta cerata qui accanto con qualche dettaglio riservato sul caso di Damone: leggila prima di salire sul Tribunal.`,
          },
          {
            speaker: 'Gneo Petilio',
            role: 'Tuo collega Edile Curule · Foro Romano',
            avatarColor: '#F3EAD8',
            avatarTrim: '#6E213C',
            text: 'Ricorda la nostra collegialità: se agisci contro il parere dei nostri sostenitori in Senato, posso sempre ricorrere alla mia intercessio.',
          },
        ];
      }
      return [
        {
          speaker: 'Gneo Petilio',
          role: 'Tuo collega Edile Curule · Foro Romano',
          avatarColor: '#F3EAD8',
          avatarTrim: '#6E213C',
          text:
            act1Decision === 'A'
              ? 'Hai preferito l’applauso della strada alla concordia senatoria. Vedremo chi riderà per ultimo quando arriveranno i Ludi Romani.'
              : 'La nostra collaborazione nel Foro ha rassicurato i senatori. Ora però l’estate porta guai ben più seri all’Emporio sul Tevere.',
        },
      ];

    case 'tito_egnazio':
      if (currentAct < 2) {
        return [
          {
            speaker: 'Tito Egnazio',
            role: 'Mercante di grano · Emporio sul Tevere',
            avatarColor: '#5B6E41',
            avatarTrim: '#D7B26A',
            text: 'Salve, edile. Per ora il porto lavora con calma, ma se le tempeste ritardano le navi dalla Sicilia avremo presto molto di cui discutere. Prima risolvi le beghe del Foro!',
          },
        ];
      }
      if (!act2Decision) {
        return [
          {
            speaker: 'Tito Egnazio',
            role: 'Mercante di grano · Emporio sul Tevere',
            avatarColor: '#5B6E41',
            avatarTrim: '#D7B26A',
            text: `Edile ${playerName}, fai sgomberare questa folla! Le tempeste nel Tirreno hanno bloccato i convogli dalla Sicilia: i miei magazzini sono quasi vuoti!`,
          },
          {
            speaker: 'Tito Egnazio',
            role: 'Mercante di grano · Emporio sul Tevere',
            avatarColor: '#5B6E41',
            avatarTrim: '#D7B26A',
            text: 'Ecco la mia dichiarazione formale [aggiunta nella Borsa]. Non toccare i miei horrea: i miei patroni in Senato conoscono le leggi del commercio.',
          },
        ];
      }
      return [
        {
          speaker: 'Tito Egnazio',
          role: 'Mercante di grano · Emporio sul Tevere',
          avatarColor: '#5B6E41',
          avatarTrim: '#D7B26A',
          text:
            act2Decision === 'A'
              ? 'Mi hai multato e costretto a svendere il grano come un nemico pubblico! I miei amici in Senato ne sentiranno parlare.'
              : act2Decision === 'B'
                ? 'Un decreto del Senato non si discute: consegnerò la quota stabilita, ma avrei preferito maggiore libertà sui prezzi.'
                : 'Ottimo, edile: gli dèi gradiranno i sacrifici a Cerere, e il mercato troverà da solo il suo equilibrio.',
        },
      ];

    case 'folla_porto':
      if (currentAct < 2) {
        return [
          {
            speaker: 'Cittadino del porto',
            role: 'Plebe urbana · Emporio sul Tevere',
            avatarColor: '#7D6A58',
            avatarTrim: '#C7B49B',
            text: 'Si dice che i prezzi del pane stiano per salire quest’estate. Speriamo che gli edili tengano d’occhio gli horrea!',
          },
        ];
      }
      if (!act2Decision) {
        return [
          {
            speaker: 'Cittadina della plebe',
            role: 'Folla in protesta · Emporio sul Tevere',
            avatarColor: '#7D6A58',
            avatarTrim: '#C7B49B',
            text: 'Il pane costa un terzo in più e Egnazio giura di non avere grano! Eppure stanotte i facchini hanno visto chiatte scaricare al buio! Controlla i registri dello scriba sul molo!',
          },
        ];
      }
      if (act2Decision === 'A') {
        return [
          {
            speaker: 'Cittadina della plebe',
            role: 'Plebe urbana · Emporio sul Tevere',
            avatarColor: '#7D6A58',
            avatarTrim: '#C7B49B',
            text: `Evviva ${playerName}! Hai aperto gli horrea e abbassato il prezzo del grano col tuo denaro: la plebe non dimentica chi sfama Roma!`,
          },
        ];
      }
      if (act2Decision === 'B') {
        return [
          {
            speaker: 'Cittadina della plebe',
            role: 'Plebe urbana · Emporio sul Tevere',
            avatarColor: '#7D6A58',
            avatarTrim: '#C7B49B',
            text: 'Un po’ di grano è tornato in vendita grazie al Senato. Meglio di niente, ma il pane resta ancora caro.',
          },
        ];
      }
      return [
        {
          speaker: 'Cittadina della plebe',
          role: 'Plebe urbana · Emporio sul Tevere',
          avatarColor: '#7D6A58',
          avatarTrim: '#C7B49B',
          text: 'Con il fumo dei sacrifici non si sfamano i figli! Egnazio tiene i magazzini pieni e tu hai chiuso gli occhi!',
        },
      ];

    case 'lucio_aufidio':
      if (currentAct < 3) {
        return [
          {
            speaker: 'Lucio Aufidio',
            role: 'Banchiere (argentarius) · Campidoglio',
            avatarColor: '#4E3C2F',
            avatarTrim: '#C2B8A3',
            text: 'Salve, edile. Quando arriverà settembre e dovrai finanziare i Ludi Romani, passa pure al mio banco: i fondi pubblici non bastano mai.',
          },
        ];
      }
      if (!act3Decision) {
        return [
          {
            speaker: 'Lucio Aufidio',
            role: 'Banchiere (argentarius) · Campidoglio',
            avatarColor: '#4E3C2F',
            avatarTrim: '#C2B8A3',
            text: `Settembre è arrivato, ${playerName}. I Ludi Romani decidono la fama di un edile. Posso anticiparti una somma capace di rivaleggiare con i giochi di Cesare del 65 a.C., ma a interesse alto.`,
          },
          {
            speaker: 'Lucio Aufidio',
            role: 'Banchiere (argentarius) · Campidoglio',
            avatarColor: '#4E3C2F',
            avatarTrim: '#C2B8A3',
            text: 'Leggi bene il mio prospetto [aggiunto nella Borsa]: se poi conquisti la pretura salderai il debito; se manchi l’elezione, rischierai la rovina del tuo patrimonium.',
          },
        ];
      }
      return [
        {
          speaker: 'Lucio Aufidio',
          role: 'Banchiere (argentarius) · Campidoglio',
          avatarColor: '#4E3C2F',
          avatarTrim: '#C2B8A3',
          text:
            act3Decision === 'A'
              ? 'Il contratto è firmato! Hai scommesso forte sul favore del popolo: ora vinci la pretura, per il bene di entrambi.'
              : act3Decision === 'B'
                ? 'Spesa misurata e credito solido: dormiremo sonni più tranquilli entrambi.'
                : 'Non hai chiesto un solo sesterzio. Il tuo patrimonio è salvo, ma temo che gli elettori si ricorderanno più di Petilio che di te.',
        },
      ];

    case 'cliente_fido':
      if (currentAct < 3) {
        return [
          {
            speaker: 'Sesto, tuo cliente',
            role: 'Cliente della domus · Campidoglio',
            avatarColor: '#5B6B46',
            avatarTrim: '#DCD0B6',
            text: 'Qui sul Campidoglio si preparano le feste d’autunno. Quando sarà il momento dei Ludi Romani ti terrò informato sulle mosse del tuo collega.',
          },
        ];
      }
      if (!act3Decision) {
        return [
          {
            speaker: 'Sesto, tuo cliente',
            role: 'Cliente della domus · Campidoglio',
            avatarColor: '#5B6B46',
            avatarTrim: '#DCD0B6',
            text: `Patrono ${playerName}, guarda quelle impalcature! Gneo Petilio sta preparando spettacoli e cacce separatim, a proprio nome, proprio come fece Giulio Cesare due anni fa!`,
          },
          {
            speaker: 'Sesto, tuo cliente',
            role: 'Cliente della domus · Campidoglio',
            avatarColor: '#5B6B46',
            avatarTrim: '#DCD0B6',
            text: 'Ti ho scritto tutto nell’avviso riservato [aggiunto nella Borsa]. Se ti limiti ai soli fondi pubblici, la plebe ti giudicherà avaro e dimenticherà il tuo nome nei comizi!',
          },
        ];
      }
      return [
        {
          speaker: 'Sesto, tuo cliente',
          role: 'Cliente della domus · Campidoglio',
          avatarColor: '#5B6B46',
          avatarTrim: '#DCD0B6',
          text:
            act3Decision === 'A'
              ? 'Che spettacolo memorabile, patrono! Gli applausi hanno coperto completamente gli araldi di Petilio!'
              : act3Decision === 'B'
                ? 'I giochi congiunti hanno dato lustro alla tua famiglia senza rovinare le casse.'
                : 'Patrono, gli spalti sono rimasti delusi... Molti clienti mormorano che la parsimonia non porta voti.',
        },
      ];

    case 'tribunal_foro': {
      const act1 = ACTS[1];
      if (decisions[1]) {
        return [
          {
            speaker: 'Tribunal del Foro',
            role: 'Sede della giurisdizione edilizia',
            avatarColor: '#D8CEBC',
            avatarTrim: '#6E213C',
            text:
              currentAct === 2
                ? 'La delibera di primavera è già stata incisa negli atti. Scendi a sud lungo il Vicus Tuscus verso l’Emporio sul Tevere per affrontare la crisi del grano!'
                : 'Gli atti della primavera sono stati archiviati.',
          },
        ];
      }
      const missing = act1.requiredClues.filter((c) => !discoveredClues.includes(c));
      if (missing.length > 0) {
        return [
          {
            speaker: 'Tribunal del Foro',
            role: 'Prima di deliberare',
            avatarColor: '#D8CEBC',
            avatarTrim: '#6E213C',
            text: `Non puoi ancora emettere una delibera senza aver raccolto tutte le evidenze del Foro (${act1.requiredClues.length - missing.length}/${act1.requiredClues.length}). Leggi l’album dell’editto, parla con Marco Sestio e Damone, e raccogli la tavoletta cerata di Gneo Petilio.`,
          },
        ];
      }
      return [
        {
          speaker: 'Tribunal del Foro',
          role: 'Sella curulis · Delibera dell’Atto I',
          avatarColor: '#D8CEBC',
          avatarTrim: '#6E213C',
          text: 'Hai raccolto tutte le evidenze del caso di Damone e Marco Sestio. Siedi sulla sella curulis ed emetti la tua delibera politica.',
        },
      ];
    }

    case 'banco_annona': {
      if (currentAct < 2) {
        return [
          {
            speaker: 'Postazione dell’Annona',
            role: 'Emporio sul Tevere',
            avatarColor: '#5B6E41',
            avatarTrim: '#D7B26A',
            text: 'Il controllo straordinario dell’annona inizierà in estate, dopo che avrai risolto il caso del Foro Romano.',
          },
        ];
      }
      if (decisions[2]) {
        return [
          {
            speaker: 'Postazione dell’Annona',
            role: 'Emporio sul Tevere',
            avatarColor: '#5B6E41',
            avatarTrim: '#D7B26A',
            text: 'Hai già deliberato sull’emergenza granaria. Sali ora a est verso il Campidoglio e il Circo per i Ludi Romani di settembre!',
          },
        ];
      }
      const act2 = ACTS[2];
      const missing = act2.requiredClues.filter((c) => !discoveredClues.includes(c));
      if (missing.length > 0) {
        return [
          {
            speaker: 'Gneo Petilio · Banco dell’Annona',
            role: 'Verifica delle prove',
            avatarColor: '#F3EAD8',
            avatarTrim: '#6E213C',
            text: `Collega, prima di decidere sugli horrea raccogli tutte le carte (${act2.requiredClues.length - missing.length}/${act2.requiredClues.length}): ascolta Tito Egnazio, recupera il registro dello scriba sul molo e leggi il rotolo delle Verrine vicino alla gradinata.`,
          },
        ];
      }
      return [
        {
          speaker: 'Gneo Petilio · Banco dell’Annona',
          role: 'Delibera dell’Atto II',
          avatarColor: '#F3EAD8',
          avatarTrim: '#6E213C',
          text: 'La folla attende una risposta e il registro di Vibio parla chiaro. Come procediamo con i magazzini del Tevere?',
        },
      ];
    }

    case 'podio_ludi': {
      if (currentAct < 3) {
        return [
          {
            speaker: 'Podio dei Ludi Romani',
            role: 'Campidoglio e Circo',
            avatarColor: '#B8862D',
            avatarTrim: '#6E213C',
            text: 'I grandi Ludi Romani si celebrano a settembre. Completa prima i compiti nel Foro e all’Emporio sul Tevere.',
          },
        ];
      }
      if (decisions[3]) {
        return [
          {
            speaker: 'Podio dei Ludi Romani',
            role: 'Fine dell’anno di carica · 63 a.C.',
            avatarColor: '#B8862D',
            avatarTrim: '#6E213C',
            text: 'I Ludi Romani si sono conclusi e il tuo anno da edile curule volge al termine. Raggiungi il bilancio finale per scoprire l’esito elettorale e le cronache storiografiche!',
          },
        ];
      }
      const act3 = ACTS[3];
      const missing = act3.requiredClues.filter((c) => !discoveredClues.includes(c));
      if (missing.length > 0) {
        return [
          {
            speaker: 'Gneo Petilio · Podio dei Ludi',
            role: 'Preparativi di settembre',
            avatarColor: '#F3EAD8',
            avatarTrim: '#6E213C',
            text: `Prima di decidere l’allestimento dei Ludi (${act3.requiredClues.length - missing.length}/${act3.requiredClues.length}), consulta il banchiere Lucio Aufidio e ascolta il tuo cliente vicino alle impalcature.`,
          },
        ];
      }
      return [
        {
          speaker: 'Gneo Petilio · Podio dei Ludi',
          role: 'Delibera dell’Atto III',
          avatarColor: '#F3EAD8',
          avatarTrim: '#6E213C',
          text: 'Gli araldi attendono il programma dei Ludi Romani in onore di Giove Ottimo Massimo. Quale linea finanziaria e politica scegli?',
        },
      ];
    }

    case 'guard_emporio':
      return [
        {
          speaker: 'Capo pattuglia consolare',
          role: 'Scorta urbana · Posto di blocco sul Vicus Tuscus',
          avatarColor: '#9E2A2B',
          avatarTrim: '#D4A53B',
          text: `Alt, edile ${playerName}! Le nostre truppe di guardia presidiano il Vicus Tuscus su ordine dei consoli per i lavori di primavera e il passaggio dei carri verso gli horrea del Tevere.`,
        },
        {
          speaker: 'Capo pattuglia consolare',
          role: 'Scorta urbana · Posto di blocco sul Vicus Tuscus',
          avatarColor: '#9E2A2B',
          avatarTrim: '#D4A53B',
          text: 'La strada per l’Emporio sul Tevere verrà liberata appena avrai concluso i tuoi incarichi di cura urbis e la delibera sul Tribunal del Foro!',
        },
      ];

    case 'guard_campidoglio':
      return [
        {
          speaker: 'Capo pattuglia consolare',
          role: 'Scorta urbana · Accesso al Campidoglio e al Circo',
          avatarColor: '#9E2A2B',
          avatarTrim: '#D4A53B',
          text: `Fermo, edile ${playerName}! Una pattuglia armata e i lictores bloccano il Clivus Capitolinus e gli accessi al Campidoglio per motivi di sicurezza durante i preparativi dei Ludi Romani.`,
        },
        {
          speaker: 'Capo pattuglia consolare',
          role: 'Scorta urbana · Accesso al Campidoglio e al Circo',
          avatarColor: '#9E2A2B',
          avatarTrim: '#D4A53B',
          text:
            currentAct === 1
              ? 'Potrai salire al Campidoglio soltanto a settembre: completa prima l’Atto I nel Foro Romano e poi l’emergenza della cura annonae all’Emporio sul Tevere!'
              : 'La strada si aprirà appena avrai risolto la crisi del grano (cura annonae) negli horrea dell’Emporio sul Tevere!',
        },
      ];

    default:
      return [
        {
          speaker: 'Cittadino di Roma',
          role: '63 a.C.',
          avatarColor: '#8B7963',
          avatarTrim: '#D7C7AE',
          text: `Salve, edile ${playerName}! Tutta la città osserva come gestirai il tuo anno di carica.`,
        },
      ];
  }
}
