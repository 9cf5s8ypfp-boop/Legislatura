/* I tipi del gioco: che forma hanno una legge, un partito, una vicenda e una partita.
   Se un contenuto non rispetta questa forma, il correttore lo segnala prima che si giochi. */

/** Cinque assi da -10 a +10: economia (Stato/mercato), Europa (sovranità/integrazione),
 *  società (diritti civili/ordine e tradizione), ambiente (industria/ecologia), difesa (disarmo/deterrenza). */
export type Asse = "e" | "u" | "s" | "a" | "d";
export type Assi = Partial<Record<Asse, number>>;
export type Posizione = Record<Asse, number>;

/** Le voci del Paese: da 0 a 100, più alto è sempre meglio. */
export type Voce =
  | "sanita" | "scuola" | "salari" | "casa" | "sicurezza" | "migranti" | "territorio" | "energia"
  | "industria" | "giovani" | "nascite" | "giustizia" | "uffici" | "sud" | "fiducia" | "dialogo"
  | "digitale" | "difesa";
/** Le tensioni del mondo: da 0 a 100, più alto è sempre peggio. */
export type Tensione = "est" | "golfo" | "dazi" | "asia" | "sahel" | "gas" | "bolla" | "tassi";
export type Gruppo = "gio" | "ope" | "imp" | "pub" | "aut" | "ipr" | "pre" | "pen";
export type Potere = "sindacati" | "imprese" | "quirinale" | "bruxelles" | "regioni" | "magistratura" | "stampa" | "piattaforme" | "patrimoni" | "chiesa" | "movimenti";
export type Corrente = "polar" | "conflitto" | "identita" | "pace" | "ecologia" | "diritti" | "rabbia" | "tecno";
export type NodoEconomia = "crescita" | "lavoro" | "prezzi" | "spread" | "deficit";
export type NodoFuori = "usa" | "vicini";
/** Ogni cosa che conta è un nodo della stessa rete. */
export type Nodo = Voce | Tensione | Potere | Corrente | NodoEconomia | NodoFuori | Gruppo;
export interface Legame { da: Nodo; a: Nodo; forza: number; ritardo: number; perche: string }
export type Area =
  | "conti" | "lavoro" | "sanita" | "scuola" | "casa" | "sicurezza" | "giustizia" | "migranti" | "ambiente"
  | "energia" | "imprese" | "famiglia" | "diritti" | "istituzioni" | "europa" | "difesa" | "digitale" | "sud";

export type VoceSpesa = "san" | "scu" | "pen" | "wel" | "inv" | "dif" | "sic" | "imp" | "alt";
export type VoceEntrata = "irpef" | "iva" | "societa" | "patrimoni";

/** Che cosa deve esserci prima perché una legge funzioni. */
export type Precondizione =
  | { t: "uffici"; v: number }
  | { t: "potere"; k: Potere; v: number }
  | { t: "voce"; k: Voce; v: number }
  | { t: "paese"; v: number }
  | { t: "spread"; v: number }
  | { t: "clima"; v: number }
  | { t: "legge"; k: string };

/** Le sei garanzie che tengono in piedi una democrazia, da 0 a 100. */
export type Garanzia = "voto" | "camere" | "giudici" | "parola" | "piazza" | "divise";
export type Livello = 0 | 1 | 2 | 3;

export interface Legge {
  id: string;
  area: Area;
  nome: string;
  /** Che cosa fa, in una o due frasi. */
  cosa: string;
  /** La spiegazione lunga: per imparare giocando. */
  spiega: string;
  /** Che cosa può andare storto. */
  rischio: string;
  taglia: 1 | 2 | 3;
  assi: Assi;
  /** Miliardi l'anno a regime: positivo costa, negativo fa incassare. */
  costo: number;
  /** Mesi prima che l'effetto sia pieno. */
  mesi: number;
  /** Effetti a regime sulle voci del Paese. */
  effetti: Partial<Record<Voce, number>>;
  /** Correnti della società che la legge accende o spegne. */
  correnti?: Partial<Record<Corrente, number>>;
  /** Fastidi immediati, che passano. */
  subito?: Partial<Record<Voce, number>>;
  crescita?: number;
  gruppi: Partial<Record<Gruppo, number>>;
  poteri?: Partial<Record<Potere, number>>;
  pre: Precondizione[];
  costituzionale?: boolean;
  /** Probabilità che la Corte costituzionale la bocci. */
  corte?: number;
  /** Cambia la legge elettorale. */
  sistema?: string;
  /** Regola speciale letta dal motore. */
  regola?: "referendum" | "sfiducia" | "monocamerale" | "premierato" | "sedicenni" | "acerbo" | "rinvio" | "listaunica";
  /** Effetti sulle garanzie democratiche, quando la legge è a regime. */
  ordine?: Partial<Record<Garanzia, number>>;
  /** Quanto sposta il peso dello Stato nell'economia. */
  pubblico?: number;
  /** Le leggi che possono cambiare la forma della Repubblica: 1 strappo, 2 svolta, 3 rottura. */
  svolta?: 1 | 2 | 3;
  /** Leggi che non possono convivere con questa. */
  contro?: string[];
}

export interface Condizione {
  /** voce, tensione, potere o numero dei conti */
  k: string;
  min?: number;
  max?: number;
}
export interface Effetto {
  voci?: Partial<Record<Voce, number>>;
  mondo?: Partial<Record<Tensione, number>>;
  gruppi?: Partial<Record<Gruppo, number>>;
  poteri?: Partial<Record<Potere, number>>;
  correnti?: Partial<Record<Corrente, number>>;
  assi?: Assi;
  /** miliardi una volta sola */
  una?: number;
  /** miliardi ogni anno */
  costo?: number;
  /** sotto zero lo paga l'alleato più lontano dalla scelta, sopra lo zero ringrazia il più vicino */
  rapporti?: number;
  crescita?: number;
  spread?: number;
  /** consenso generale */
  consenso?: number;
  /** punti nei sondaggi per la coalizione di chi gioca */
  voti?: number;
}
export interface Scelta {
  nome: string;
  esito: string;
  eff: Effetto;
  /** Se c'è, la scelta riesce solo quando la condizione è vera; altrimenti vale `male`. */
  prova?: Condizione;
  male?: { esito: string; eff: Effetto };
  /** Vicenda che ne nasce e dopo quanti mesi. */
  poi?: [string, number];
  /** Azione particolare eseguita dal motore. */
  speciale?: string;
}
export interface Vicenda {
  id: string;
  area: Area;
  titolo: string;
  testo: string;
  peso: number;
  /** Il nodo della rete da cui nasce. */
  nodo: Nodo;
  se?: Condizione[];
  /** Arriva solo come seguito di un'altra scelta. */
  seguito?: boolean;
  /** Mesi minimi prima che si ripeta; se manca, capita una volta sola. */
  ogni?: number;
  /** Per chi: di solito chi governa. */
  ruolo?: "governo" | "opposizione" | "tutti" | "campagna";
  dal?: number;
  /** Nasce da una di queste leggi, in vigore da almeno `eta` mesi. */
  legge?: string[];
  eta?: number;
  /** Storie a puntate: titolo della storia, numero e puntata d'origine. */
  storia?: string;
  puntata?: number;
  dopo?: string;
  scelte: Scelta[];
}

export interface PartitoBase {
  id: string;
  nome: string;
  sigla: string;
  idea: string;
  pos: Posizione;
  colore: string;
  sondaggio: number;
  polo: "cl" | "cd" | null;
  antisistema?: boolean;
  /** Priorità del partito: voci che guarda per prime. */
  temi: Voce[];
  /** Radicamento per area: Nord, Centro, Sud. */
  aree: [number, number, number];
}
export interface Partito {
  id: string;
  nome: string;
  sigla: string;
  colore: string;
  pos: Posizione;
  polo: string | null;
  antisistema: boolean;
  temi: Voce[];
  aree: [number, number, number];
  /** Le sue idee: corrente di pensiero, leggi volute, linee rosse, veti, ala interna, nodi che lo nutrono. */
  idea: { corrente: string; vuole: string[]; mai: string[]; maiCon: string[]; ala: [string, number, Assi]; vive: Partial<Record<Nodo, number>> };
  leader: string;
  /** Spinta del momento, in scala logaritmica: 0 è il punto di partenza. */
  spinta: number;
  /** Quanto il partito vota unito, 0-100. */
  unita: number;
  /** Rapporto con chi gioca, 0-100. */
  fiducia: number;
  camera: number;
  senato: number;
  /** Peso di partenza, in punti percentuali. */
  base: number;
  nato: number;
  /** Ultima richiesta rimasta aperta. */
  richiesta?: { voce: Voce; scade: number };
  ultimatum?: number;
  /** partito della storia d’Italia tornato in vita */
  storico?: string;
  /** quanto la legge elettorale ne ha spostato i toni: sopra zero più netti, sotto zero più larghi */
  deriva?: number;
}

export type Forza = "prudente" | "piena" | "radicale";
export type Via = "ordinaria" | "decreto" | "delega" | "costituzionale";
export type Copertura = "deficit" | "tagli" | "imposte" | "patrimoni" | "fondi";
export type Fase = "cantiere" | "commissione" | "camera" | "senato" | "camera2" | "senato2" | "referendum";

export interface Iter { /** già nel conto delle leggi presentate */ contata?: boolean;
  legge: string;
  forza: Forza;
  via: Via;
  copertura: Copertura;
  fase: Fase;
  /** mesi passati in questa fase */
  mesi: number;
  /** precondizioni preparate: chiave -> punti guadagnati */
  prep: Record<string, number>;
  /** concessioni ai partiti: id -> punti di favore */
  concessioni: Record<string, number>;
  /** quota della legge rimasta dopo gli emendamenti, da 0 a 1 */
  resto: number;
  fiducia: boolean;
  /** la segue il ministro competente */
  delega?: boolean;
  autore: "io" | "governo";
  presentata: number;
  emendamento?: Emendamento;
  /** gruppi esentati con un emendamento */
  esenti: Gruppo[];
  /** mesi persi per ostruzionismo */
  ostacoli: number;
  voti?: { camera?: Voto; senato?: Voto };
  abroga?: boolean;
  /** miliardi del margine dell'anno tenuti da parte da quando è in Parlamento */
  margine?: number;
}
export interface Emendamento {
  partito: string;
  tipo: "alza" | "attenua" | "copertura" | "esenta";
  testo: string;
  /** L'idea da cui nasce: senza un motivo di idee l'emendamento non esiste. */
  perche: string;
  copertura?: Copertura;
  gruppo?: Gruppo;
}
export interface Voto {
  ramo: "camera" | "senato";
  si: number;
  no: number;
  ast: number;
  serve: number;
  passa: boolean;
  gruppi: { id: string; si: number; no: number; ast: number }[];
  mese: number;
  legge: string;
  finale?: string;
}
/** La programmazione quinquennale mentre lavora. */
export interface Quinquennio { dal: number; chi: "tu" | "insieme" | "loro"; soldi: 0 | 1 | 2; dove: "sud" | "interne" | "periferie" | "distretti" | "tutti"; priorita: { k: Voce; /** com'era il Paese */ da: number; /** punti promessi */ punti: number; /** quanta parte è fatta */ fatto: number; dal: number }[]; /** anni già verificati */ verifiche: number; commissari?: boolean; /** ciò che resta di un piano precedente */ base?: { voci: Partial<Record<Voce, number>>; crescita?: number; mld?: number }; chiuso?: number; dopo?: "rinnova" | "consolida" | "chiudi" }
export interface InVigore {
  /** la scelta fatta quando la riforma è entrata nel vivo */
  scelta?: { i: number; mese: number; chi: "tu" | "insieme" | "loro" };
  quinq?: Quinquennio;
  /** ciò che le scelte aggiungono alla legge */
  extra?: { voci: Partial<Record<Voce, number>>; crescita?: number; mld?: number };
  legge: string;
  /** Com'era il Paese quando è arrivata, per le grandi riforme. */
  prima?: Partial<Record<Voce, number>>;
  /** Il governo in carica quando è entrata in vigore. */
  gov?: string;
  forza: Forza;
  /** 0-1: quanto è arrivata nella vita delle persone */
  attuata: number;
  /** 0-1.1: quanto funziona davvero */
  resa: number;
  dal: number;
  autore: "io" | "governo";
  copertura: Copertura;
  resto: number;
  mancanti: string[];
  /** mese in cui la Corte decide */
  corte?: number;
  /** quota pagata dal margine, da 0 a 1, e miliardi presi */
  quota?: number;
  daMargine?: number;
  /** quanto costa in più e quanto ci mette in più per gli uffici impreparati: 1 è il previsto */
  rincaro?: number;
  lentezza?: number;
  esenti: Gruppo[];
}
/** I miliardi nuovi di un anno, e chi li vuole. */
export interface Margine { anno: number; gov: string; tot: number; usati: number; chieste: { id: string; chi: string; partito?: string; voce: Voce; mld: number; esito?: "si" | "no" }[] }
export interface Memoria {
  /** effetto che svanisce nel tempo su un gruppo */
  g: Gruppo;
  v: number;
  perche: string;
}
export interface Conti {
  pil: number;
  crescita: number;
  /** media della crescita negli ultimi due anni circa */
  media?: number;
  inflazione: number;
  disoccupazione: number;
  debito: number;
  spread: number;
  /** costo medio del debito, % */
  costo: number;
  spese: Record<VoceSpesa, number>;
  entrate: Record<VoceEntrata, number>;
  altreEntrate: number;
  /** una tantum dell'anno, in % del Pil */
  una: number;
  /** spinta di bilancio ancora in corso */
  impulso: number;
  /** fase della procedura europea, 0-3 */
  procedura: number;
  correzione: number;
  ultimoDeficit: number;
}
export interface Fatto {
  tipo: string;
  peso: number;
  dati: Record<string, string | number>;
}
export interface Articolo {
  sezione: string;
  titolo: string;
  testo: string;
  /** Il nodo della rete da cui nasce la notizia: apre «Perché è successo?». */
  nodo?: Nodo;
  perche?: string;
  /** Materia della legge con cui si può rispondere. */
  area?: Area;
  grande?: boolean;
}
export interface Governo {
  /** nato senza maggioranza: lo tiene in piedi chi si astiene */
  minoranza?: boolean;
  nome: string;
  premier: string;
  partiti: string[];
  dal: number;
  tecnico: boolean;
  /** consenso all'insediamento, per le pagelle */
  avvio: number;
  /** le leggi che ha promesso di togliere; col segno meno quelle approvate durante la partita */
  toglie?: string[];
  /** la risposta alla crisi, se Pil o conti vanno male */
  piano?: Piano;
  programma?: Programma;
}
/** Un impegno di governo: chi lo ha voluto, e se scontenta qualcuno. */
export interface PuntoProgramma { id: string; tipo: "fai" | "togli"; /** toglie una legge approvata durante la partita */ abroga?: boolean; di: string; scomoda?: boolean; detta?: boolean; /** viene dal programma vero della coalizione */ vero?: "scritto" | "dichiarato" | "dedotto" }
export interface Programma { dal: number; conti: "rigore" | "equilibrio" | "spesa"; punti: PuntoProgramma[] }
/** Il piano di un governo in crisi: prima un decreto votato in Parlamento, poi le riforme. */
export interface Piano {
  tipo: "conti" | "crescita" | "entrambi";
  fase: "voto" | "riforme" | "chiuso";
  dal: number;
  fine?: number;
  leggi: string[];
  /** quanto sposta il decreto, in punti di Pil */
  mosse: { spese: Partial<Record<VoceSpesa, number>>; entrate: Partial<Record<VoceEntrata, number>>; evasione: number };
  /** la riforma per la crescita che scontenta anche i suoi */
  scomoda?: string; esito?: "proposta" | "passata" | "bocciata";
  /** com'erano Pil e spread quando è nato */
  crescita: number; spread: number;
  /** tentativi già falliti */
  prove: number;
  riprova?: boolean;
  /** come ha votato il partito di chi gioca */
  tua?: "appoggia" | "contratta" | "astieniti" | "attacca";
  voto?: { si: number; no: number; ast: number };
}
/** Gli uffici di un ministero: `v` quanto sanno fare, `pratica` l'esperienza accumulata, `rinforzo` le assunzioni, `cambi` i cambi recenti alla guida. */
export interface Ufficio { v: number; pratica: number; rinforzo: number; chi?: string; cambi?: number }
export interface Ministro { /** la linea politica, se gliel’ha data chi guida il governo */ linea?: string; /** posto tenuto da chi guida il governo: qui il partito che lo aveva */ interim?: string;
  nome: string;
  ruolo: string;
  partito: string;
  /** 1 adatto, 0 prestato da un'altra materia */
  adatto: boolean;
  dal: number;
}
export interface Obiettivo {
  voce: Voce | "debito" | "lavoro" | "crescita";
  da: number;
}
export interface Risultato {
  mese: number;
  voti: Record<string, number>;
  camera: Record<string, number>;
  senato: Record<string, number>;
  affluenza: number;
  sistema: string;
  prima: Record<string, number>;
  /** come ha votato ogni gruppo sociale, in percentuale per partito */
  gruppi?: Quote;
  /** il voto precedente, per capire che cosa è cambiato */
  scorso?: { voti: Record<string, number>; gruppi: Quote };
  /** i voti prima delle campagne nei collegi, le spinte locali e il dado: bastano a ricostruire ogni collegio */
  partenza?: Record<string, number>;
  spinte?: Record<string, Record<string, number>>;
  dado?: number;
  /** i collegi dove hai concentrato la campagna */
  luoghi?: string[];
}
/** Chi guida una Regione. */
export interface Presidente { nome: string; p: string; polo: string; mandati: number; dal: number }
export interface Candidato { nome: string; p: string; polo: string; uscente: boolean }
/** Una tornata di regionali: chi si candida e, dopo il voto, com'è finita. */
export interface Tornata { mese: number; regioni: string[]; candidati: Record<string, Candidato[]>; impegno?: string; voti?: Record<string, Record<string, number>>; vince?: Record<string, string>; prima?: Record<string, string>; affluenza?: number; dado?: number }
export interface Europee { mese: number; liste: { id: string; nome: string; partiti: string[]; voti: number; seggi: number; attesi: number }[]; circoscrizioni: Record<string, Record<string, number>>; affluenza: number; dado: number; esiti: string[] }
export type Quote = Partial<Record<Gruppo, Record<string, number>>>;
/** Un voto che si segue scheda per scheda: fiducia, congresso, Quirinale. Il risultato è già deciso, qui si racconta. */
/** Un voto in un altro Paese, già deciso: si conserva per poterlo rivedere. */
export interface TurnoEstero { titolo: string; voci: { s: string; nome: string; sotto?: string; colore: string; n: number }[] }
export interface EsitoEstero { id: string; mese: number; sistema: string; come: "libero" | "salita" | "finto"; anticipato: boolean; turni: TurnoEstero[]; seggi?: Record<string, number>; meta?: number; affluenza: number; vince: string; leader: string; or: number; prima: string; gov: string[]; motivi: string[]; cambia: boolean; rovescio?: boolean; minoranza?: boolean; stallo?: boolean; pieno?: boolean; presidente?: string; entra?: number }
/** Lo stato politico di un altro Paese: consensi v, livello di fondo b, guide dei partiti, governo, prossimo voto. */
export interface PaeseVivo { v: Record<string, number>; b: Record<string, number>; capi: Record<string, string>; gov: string[]; prossimo: number; mandati: number; /** ha una maggioranza in Parlamento */ pieno: boolean; /** rapporto personale con chi gioca, da −15 a 15 */ legame: number; cause: Record<string, Record<string, number>>; crisi?: boolean; /** un regime che ha riaperto le urne */ aperto?: boolean; /** chi ha vinto e non è ancora in carica */ eletto?: { s: string; gov: string[]; pieno: boolean; quando: number }; ultimo?: EsitoEstero }
export interface Conta { titolo: string; turno: string; soglia: number; voci: { nome: string; n: number; colore?: string }[]; esito: string }
/** Un impegno preso alla nascita del governo: una legge da fare o una da non toccare. */
export interface Patto { p: string; tipo: "fai" | "non"; legge: string; dal: number; entro: number; stato: "aperto" | "mantenuto" | "tradito" | "sciolto"; chiuso?: number; rinviato?: boolean; avvisato?: boolean }
/** Una corrente dentro il partito di chi gioca. */
export interface Fazione { nome: string; capo: string; peso: number; base: number; assi: Assi; cosa: string; umore: number; posti: number; promessa?: { legge: string; entro: number } }
/** Il ritratto del Paese all'inizio di una legislatura: serve a raccontare che cosa è cambiato. */
export interface Ritratto { m: number; voci: Record<Voce, number>; correnti: Record<Corrente, number>; debito: number; spread: number; lavoro: number; statistiche: Stato["statistiche"]; voti: Record<string, number>; partiti: string[]; regioni: number }
export interface Capitolo { n: number; titolo: string; dal: number; al: number; parti: { t: string; x: string }[] }

/** Il nome è libero; la linea comune e le regole hanno un prezzo e un effetto. */
export interface Coalizione { nome?: string; /** quando il nome è cambiato l'ultima volta e quante volte */ dal?: number; cambi?: number; /** com'era la coalizione quando ha preso questo nome */ equilibri?: { chi: string; leader: string; grande: string }; toni?: Assi; temi: Voce[]; livelli?: Partial<Record<Voce, number>>; temiDal?: number; stile: "libera" | "collegiale" | "disciplina"; stileDal?: number }

/** Dove si trova la Repubblica: garanzie, peso dello Stato, forma di governo, forza di chi resiste. */
export interface Ordine { g: Record<Garanzia, number>; spinte: Partial<Record<Garanzia, number>>; pubblico: number; livello: Livello; dal: number; resistenza: number; storia: { m: number; nome: string }[] }
/** La forma di governo di un altro Paese; `crisi` dice che si sta indebolendo. */
export interface RegimeEstero { l: Livello; tipo?: string; dal: number; crisi?: boolean }
export interface EsitoTavolo { passa: boolean; testo: string; /** i governi e come hanno votato */ voti?: { id: string; nome: string; stati: number; abitanti: number; si: boolean }[]; stati?: number; abitanti?: number }
export interface EsitoPe { passa: boolean; si: number; no: number; ast: number; gruppi: { id: string; si: number; no: number; ast: number }[]; tuo: string; testo: string }
export type IdDossier = "palestina" | "nato" | "ue";

/** Le mosse del mese: due per le leggi, una per le urgenze, una per gli incontri. `extra` sono quelle fuori agenda, `stanchi` la fatica che lasciano. */
export type Mossa = "leggi" | "urgenza" | "incontri";
export interface Agenda { leggi: number; urgenza: number; incontri: number; extra: number; stanchi: number }
/** Un favore tra chi gioca e un partito o un centro di potere: verso 1 te lo devono, -1 lo devi tu. */
export interface Favore { chi: string; verso: 1 | -1; dal: number; per: string; rinviato?: boolean }

/** Come ti muovi in aula su una legge del governo. */
export type Linea = "ostruzionismo" | "emendamento" | "contrario" | "astensione" | "accordo";
/** Il lavoro dall'opposizione: quanto ti sentono, quanto ti credono, la squadra ombra, le crepe di chi governa. */
export type TonoQuesito = "merito" | "governo" | "porta" | "si" | "no" | "casa" | "libero";
/** Un referendum per cancellare una legge, dalle prime firme al voto. */
export interface Quesito { legge: string; /** una legge vera trovata in vigore: `legge` è la scheda che la cancella */ reale?: boolean; /** 100 sono le 500 mila firme */ punti: number; di: string; aiuti?: string[]; dal?: number; /** firme di un mese */ passo?: number; fase?: "firme" | "corte" | "campagna"; corte?: number; voto?: number; tono?: TonoQuesito }
/** Quanto conta chi sta fuori dal governo, e quanto è rimasto fedele a sé stesso. */
export interface Peso { /** 0 ha ceduto su tutto, 100 non ha ceduto su niente */ puro: number; /** partito con cui divide il gruppo parlamentare */ gruppo?: string; /** vota la fiducia senza ministri */ appoggio?: { dal: number; /** ultima richiesta ottenuta */ ultima: number } }
export interface Contro { voce: number; credito: number; ombra: Partial<Record<Area, Ministro>>; crepe: Record<string, number>; linee: Record<string, { l: Linea; dal: number; mio?: boolean; patto?: boolean }>; ragioni: { titolo: string; cosa: string; nodo: Nodo; v: number; mese: number }[]; vetrina?: { reg: string; k: Voce; dal: number; fino: number; p: number }; inchiesta?: { k: Voce; fino: number }; primarie?: { leg: number; vinte: boolean; chi: string; /** la coalizione che ha votato, se non è per forza quella di chi gioca */ polo?: string }; comune?: number }

export type Momento =
  | { t: "battaglia"; legge: string }
  | { t: "fuori"; id: string; i: number }
  | { t: "squadra"; /** rimpasto: chi c’era prima */ prima?: Record<string, string> }
  | { t: "minore"; id: string }
  | { t: "ministro"; area: Area; tipo: "intervista" | "dimissioni"; linea: boolean }
  | { t: "svolta"; da: Livello; a: Livello; nome: string; tipo?: "plebiscito" | "liberazione"; n?: number }
  | { t: "tappa"; d: IdDossier; id: string }
  | { t: "guerra"; id: string; tipo: "inizio" | "ripresa" | "fine" }
  | { t: "giornale"; numero: Articolo[]; mese: number }
  | { t: "vicenda"; id: string }
  | { t: "voto"; voto: Voto; legge: string; abroga?: boolean; esito: string }
  | { t: "manovra" }
  | { t: "campagna" }
  | { t: "candidature" }
  | { t: "regionali"; r: Tornata }
  | { t: "tavolo"; org: "nato" | "ue"; id: string; r?: EsitoTavolo }
  | { t: "recepire"; id: string; corretto?: boolean }
  | { t: "strasburgo"; tipo: "voto" | "gruppo"; id: string; r?: EsitoPe }
  | { t: "versoeuropa" }
  | { t: "europee"; r: Europee }
  | { t: "elezioni"; r: Risultato }
  | { t: "formazione"; motivo: string }
  | { t: "emendamento"; legge: string }
  | { t: "crisi"; partito: string; motivo: string }
  | { t: "pagella"; anno: number; fine: boolean }
  | { t: "avviso"; /** chi gioca deve scegliere con quale metà restare */ bivio?: boolean; titolo: string; testo: string }
  | { t: "piano" }
  | { t: "riforma"; legge: string }
  | { t: "quinquennio"; passo: "avvio" | "verifica" | "bilancio" }
  | { t: "programma" }
  | { t: "alleato"; tipo: "manovra" | "verifica" }
  | { t: "intesa"; /** il partito che guida l'altro schieramento */ con: string }
  | { t: "congresso"; sfidante?: string }
  | { t: "patto"; p: string; legge: string }
  | { t: "conto"; chi: string; legge?: string }
  | { t: "fazione"; nome: string; tipo: "richiesta" | "attacco" | "strappo"; legge?: string }
  | { t: "racconto"; c: Capitolo }
  | { t: "primarie" }
  | { t: "spoglio"; conte: Conta[]; esito: string }
  | { t: "urne"; r: EsitoEstero }
  | { t: "quesito"; legge: string; reale?: boolean; di: string }
  | { t: "referendum"; legge: string; reale?: boolean; tipo: "costituzionale" | "abrogativo"; si: number; affluenza: number; passa: boolean; soglia?: number };

/** Una riga dei lavori ordinari: un decreto, un trattato, la proposta di un partito. */
export interface Lavoro { m: number; t: string; tipo: "decreto" | "ratifica" | "proposta"; si: boolean; k?: Voce; p?: string }
/** Una guerra nel mondo: a che punto è, da quando, che cosa ha scelto l'Italia. */
export interface StatoGuerra { fase: import("../contenuti/guerre").Fase; dal: number; inizio: number; /** mese dell'ultimo articolo */ ultima: number; volte: number; prima?: { f: import("../contenuti/guerre").Fase; dal: number }[]; perche?: string; testo?: string; /** da -100 a 100: chi è in vantaggio; in tregua le violazioni, da 0 a 100; in trattativa i punti chiusi, da 0 a 5 */ linea?: number; /** com'era nell'ultimo articolo */ era?: number; /** l'ultimo gesto di un governo: sopra zero spinge verso le armi */ spinta?: number; italia?: "aiuta" | "media" | "fuori"; scelta?: number }
/** Le questioni minori: chi le decide e che cosa è stato deciso. */
export interface Minori { decido: boolean; righe: { m: number; id: string; i: number; chi: string }[] }
export interface Stato {
  /** quanto un alleato di governo ha tirato la corda negli ultimi mesi */
  corda?: number;
  minori?: Minori;
  v: 8;
  caso: number;
  mese: number;
  legislatura: number;
  inizioLeg: number;
  scadenza: number;
  io: { partito: string; nome: string; leadership: number };
  /** guida e unità alla fine del mese scorso: servono a smorzare gli sbalzi */
  fermo?: { nome: string; g: number; u: number };
  ruolo: "governo" | "opposizione";
  agenda: Agenda;
  favori: Favore[];
  partiti: Record<string, Partito>;
  ministri: Partial<Record<Area, Ministro>>;
  ministeri?: Partial<Record<Area, Ufficio>>;
  governo: Governo;
  governi: { nome: string; dal: number; al: number; /** chiuso dalle elezioni, non da una crisi */ voto?: boolean }[];
  voci: Record<Voce, number>;
  /** livello a cui le persone sono abituate */
  abitudine: Record<Voce, number>;
  mondo: Record<Tensione, number>;
  correnti: Record<Corrente, number>;
  /** quanto è vivo ogni legame della rete: 1 normale, sopra si è rafforzato, sotto si è allentato */
  vivi: Record<string, number>;
  /** legami dormienti che si sono accesi durante la partita */
  accesi: string[];
  /** scostamenti degli ultimi mesi: servono ai legami che agiscono in ritardo */
  tracce: number[][];
  /** spinte di passaggio su qualunque nodo */
  spinte: Record<string, number>;
  leaderMondo: Record<string, { nome: string; or: number; dal: number }>;
  conti: Conti;
  poteri: Record<Potere, number>;
  giudizio: Record<Gruppo, number>;
  memorie: Memoria[];
  iter: Iter[];
  vigore: InVigore[];
  bocciate: { legge: string; mese: number; /** era una legge del governo in carica */ gov?: boolean }[];
  sistema: string;
  regole: string[];
  presidente: { nome: string; dal: number };
  obiettivi: Obiettivo[];
  viste: Record<string, number>;
  arrivi: { id: string; mese: number; /** nomi e luoghi scelti all'inizio della storia */ seme?: number }[];
  /** che cosa hai scelto nelle puntate precedenti */
  scelte?: Record<string, { nome: string; mese: number; seme: number }>;
  coda: Momento[];
  fatti: Fatto[];
  usati: Record<string, number>;
  margine?: Margine;
  /** i lavori ordinari del Parlamento in questa legislatura */
  lavori?: { righe: Lavoro[]; leggi: number; decreti: number; /** tutte quelle presentate, da chiunque */ proposte: number; leg: number };
  /** ultimo livello raccontato dai giornali */
  storiaVoci?: Partial<Record<Voce, number>>;
  storia: { m: number; c: number; d: number; s: number; def: number; /** crescita, disoccupazione, inflazione */ g?: number; l?: number; i?: number; q: Record<string, number> }[];
  diario: { m: number; t: string }[];
  /** l'ultimo voto politico, gruppo per gruppo */
  ultime?: { voti: Record<string, number>; gruppi: Quote };
  campagna: { tema?: Voce; tono?: string; alleati: string[]; punti: number; luoghi?: string[] } | null;
  /** promesse fatte dall'opposizione */
  programma: string[];
  firme: Quesito | null;
  peso?: Peso;
  /** due coalizioni che fino al prossimo voto non si presentano insieme */
  divisi?: { a: string; b: string; leg: number };
  /** come i partiti si adattano alla legge elettorale; manca finché si vota con quella di partenza */
  natura?: { sis: string; dal: number; da: Record<string, number>; f: number };
  /** Compattezza di chi sta di fronte a te, 0-100: cresce quando sbagli. */
  fronte: number;
  /** Da quando governa la stessa area politica: rivincere le elezioni non cancella la stanchezza degli elettori. */
  potere: number;
  manovra: { spese: Record<VoceSpesa, number>; entrate: Record<VoceEntrata, number> } | null;
  /** tentativi falliti di formare un governo in questa crisi */
  tentativi: string[];
  /** il tavolo di un governo che guiderà un altro: nomi rifiutati, richieste già spese, il nome che è passato contro di te */
  tavolo?: { no: string[]; usate: number; passa?: string; solo?: boolean; chiesto?: boolean };
  /** leggi che chi governa ha promesso di non fare, per averti a bordo */
  riserve?: string[];
  /** l'alleanza elettorale: chi sarà sulla scheda insieme a chi gioca */
  lista?: { con: string[]; dal: number };
  /** patti tra coalizioni, validi solo per il voto */
  intese?: { id: string; con: string[]; dal: number }[];
  statistiche: { approvate: number; bocciate: number; forzate: number; mesiGoverno: number; /** mesi nella maggioranza di un governo guidato da altri */ mesiAlleato?: number; vittorie: number; sconfitte: number };
  /** chi guida le Regioni e quando si rivota; le partite vecchie li ricevono al caricamento */
  regioni?: Record<string, Presidente>;
  tornata?: Tornata;
  campagnaEuropea?: { linea: string; capolista: boolean; insieme?: string };
  europa?: { mese: number; seggi: Record<string, number>; voti: Record<string, number> };
  fine?: boolean;
  patti?: Patto[];
  fazioni?: Fazione[];
  /** i partiti che chi gioca ha guidato e poi lasciato: se ci torna li ritrova così */
  lasciati?: Record<string, { leadership: number; fazioni?: Fazione[]; puro?: number; voce?: number; credito?: number; coalizione?: Coalizione }>;
  ritratto?: Ritratto;
  capitoli?: Capitolo[];
  ordine?: Ordine;
  regimi?: Record<string, RegimeEstero>;
  estero?: Record<string, PaeseVivo>;
  guerre?: Record<string, StatoGuerra>;
  /** quanto conta ogni potere rispetto all'inizio, dopo le grandi riforme: 1 è come prima */
  forze?: Partial<Record<Potere, number>>;
  /** la linea scelta su ogni grande questione e il punto a cui è arrivata */
  linee?: Record<IdDossier, { id: string; dal: number }>;
  /** che cosa dice ogni partito che hai guidato sulle grandi questioni */
  posizioni?: Record<string, Partial<Record<IdDossier, { id: string; dal: number; prima?: string }>>>;
  /** quanto l'Italia conta tra gli alleati della Nato e tra i governi europei: ciò che resta delle scelte fatte ai tavoli */
  tavoli?: { nato: number; ue: number; fatti: { org: "nato" | "ue"; id: string; mese: number; esito: string }[]; recepire: { id: string; mese: number; corretto?: boolean }[] };
  /** il Parlamento europeo: seggi dei gruppi senza gli italiani, e il gruppo di chi l'ha cambiato */
  pe?: { altri: Record<string, number>; scelti: Record<string, string>; dal: number; storia: { id: string; mese: number; si: number; no: number; passa: boolean; tuo?: string }[] };
  tappe?: Record<IdDossier, { id: string; dal: number; prima?: string[] }>;
  /** la coalizione di chi gioca: nome scelto, temi in comune, regole tra alleati */
  coalizione?: Coalizione;
  contro?: Contro;
  /** chi ha promesso di votare compatto, e su quale legge */
  compatti?: { p: string; legge: string }[];
  /** che cosa ricordano gli elettori dei governi passati: partito, gruppo, delusione */
  ricordi?: Record<string, Partial<Record<Gruppo, number>>>;
  /** voci dell'enciclopedia: 0 incontrata, 1 letta in breve, 2 capita, 3 approfondita */
  lette?: Record<string, 0 | 1 | 2 | 3>;
}
