/* Il Paese: voci, tensioni del mondo, gruppi di elettori e i collegamenti che tengono insieme tutto. */
import type { Corrente, Gruppo, NodoEconomia, NodoFuori, Potere, Posizione, Tensione, Voce, VoceEntrata, VoceSpesa, Area } from "../motore/tipi";

export const VOCI: Record<Voce, { nome: string; cosa: string; via: number; area: Area }> = {
  sanita: { nome: "Sanità", cosa: "Liste d’attesa, pronto soccorso, medici di base", via: 44, area: "sanita" },
  scuola: { nome: "Scuola e ricerca", cosa: "Apprendimenti, abbandoni, università", via: 49, area: "scuola" },
  salari: { nome: "Salari", cosa: "Che cosa si compra davvero con uno stipendio", via: 42, area: "lavoro" },
  casa: { nome: "Casa", cosa: "Affitti e mutui rispetto ai redditi", via: 42, area: "casa" },
  sicurezza: { nome: "Sicurezza", cosa: "Reati e paura nelle strade", via: 48, area: "sicurezza" },
  migranti: { nome: "Immigrazione", cosa: "Quanto arrivi, accoglienza e rimpatri sono governati", via: 46, area: "migranti" },
  territorio: { nome: "Territorio", cosa: "Frane, alluvioni, siccità, inquinamento", via: 45, area: "ambiente" },
  energia: { nome: "Energia", cosa: "Bollette e sicurezza delle forniture", via: 43, area: "energia" },
  industria: { nome: "Industria", cosa: "Fabbriche, esportazioni, investimenti", via: 46, area: "imprese" },
  giovani: { nome: "Giovani", cosa: "Quanti trentenni vedono un futuro in Italia", via: 40, area: "lavoro" },
  nascite: { nome: "Nascite", cosa: "Quante persone scelgono di avere figli", via: 34, area: "famiglia" },
  giustizia: { nome: "Giustizia", cosa: "Durata dei processi, corruzione, carceri", via: 43, area: "giustizia" },
  uffici: { nome: "Uffici pubblici", cosa: "Quanto lo Stato riesce a fare ciò che decide", via: 44, area: "istituzioni" },
  sud: { nome: "Mezzogiorno", cosa: "Distanza tra Sud e resto del Paese", via: 39, area: "sud" },
  fiducia: { nome: "Fiducia", cosa: "Quanto i cittadini credono nelle istituzioni", via: 41, area: "istituzioni" },
  dialogo: { nome: "Dialogo", cosa: "Quanto le due Italie si parlano ancora", via: 40, area: "istituzioni" },
  digitale: { nome: "Digitale", cosa: "Indipendenza da piattaforme e uso dell’intelligenza artificiale", via: 42, area: "digitale" },
  difesa: { nome: "Difesa", cosa: "Capacità militare e peso nelle alleanze", via: 46, area: "difesa" },
};
export const TENSIONI: Record<Tensione, { nome: string; cosa: string; via: number; riposo: number }> = {
  est: { nome: "Guerra in Ucraina", cosa: "Intensità del conflitto e tensione con Mosca", via: 58, riposo: 46 },
  golfo: { nome: "Medio Oriente", cosa: "Rischio per navi, petrolio e gas", via: 60, riposo: 50 },
  dazi: { nome: "Dazi americani", cosa: "Quanto costa vendere negli Stati Uniti", via: 58, riposo: 49 },
  asia: { nome: "Cina e forniture", cosa: "Chip, terre rare e componenti", via: 52, riposo: 50 },
  sahel: { nome: "Libia e Sahel", cosa: "Instabilità a sud del Mediterraneo", via: 54, riposo: 51 },
  gas: { nome: "Prezzo dell’energia", cosa: "Gas, petrolio, elettricità all’ingrosso", via: 57, riposo: 49 },
  bolla: { nome: "Bolla tecnologica", cosa: "Borse gonfiate dall’intelligenza artificiale", via: 58, riposo: 50 },
  tassi: { nome: "Tassi di interesse", cosa: "Le decisioni della Banca centrale europea", via: 48, riposo: 49 },
};
export const POTERI: Record<Potere, { nome: string; cosa: string; via: number; pos: Partial<Posizione> }> = {
  sindacati: { nome: "Sindacati", cosa: "Cgil, Cisl, Uil e sindacati di base", via: 45, pos: { e: -6 } },
  imprese: { nome: "Imprese", cosa: "Confindustria, artigiani, commercianti", via: 48, pos: { e: 5, u: 1 } },
  quirinale: { nome: "Quirinale", cosa: "Il Presidente della Repubblica", via: 55, pos: { u: 6 } },
  bruxelles: { nome: "Bruxelles", cosa: "Commissione e altri governi europei", via: 52, pos: { u: 5 } },
  regioni: { nome: "Regioni e sindaci", cosa: "Chi deve applicare molte leggi", via: 46, pos: {} },
  magistratura: { nome: "Magistratura", cosa: "Tribunali, Csm, Corte dei conti", via: 45, pos: { s: 1 } },
  stampa: { nome: "Informazione", cosa: "Giornali, televisioni, redazioni locali", via: 45, pos: {} },
  piattaforme: { nome: "Giganti tecnologici", cosa: "Social, nuvola, intelligenza artificiale e chi li possiede", via: 47, pos: { e: 6 } },
  patrimoni: { nome: "Grandi patrimoni", cosa: "Famiglie più ricche, fondi, banche", via: 48, pos: { e: 5 } },
  chiesa: { nome: "Chiesa e volontariato", cosa: "Vescovi, parrocchie, terzo settore", via: 50, pos: { s: 4, d: -5 } },
  movimenti: { nome: "Movimenti", cosa: "Studenti, comitati, collettivi, reti di piazza", via: 40, pos: { e: -7, s: -7, a: 7, d: -8 } },
};
/** Le correnti che attraversano la società, cresciute dal 2020 a oggi. 0-100: più alto, più forte. pos: dove spingono. */
export const CORRENTI: Record<Corrente, { nome: string; cosa: string; via: number; pos: Partial<Posizione>; spinge: "sinistra" | "destra" | "contro" | "tutti" }> = {
  polar: { nome: "Polarizzazione", cosa: "Due Italie che leggono notizie diverse e non si ascoltano", via: 57, pos: {}, spinge: "tutti" },
  conflitto: { nome: "Conflitto sociale", cosa: "Scioperi, occupazioni, blocchi, vertenze", via: 50, pos: { e: -8 }, spinge: "sinistra" },
  identita: { nome: "Identità e remigrazione", cosa: "Confini, nazione, paura di essere sostituiti", via: 56, pos: { s: 9, u: -7 }, spinge: "destra" },
  pace: { nome: "No alla guerra", cosa: "Gaza, riarmo, stanchezza per l’Ucraina", via: 54, pos: { d: -9 }, spinge: "sinistra" },
  ecologia: { nome: "Allarme climatico", cosa: "Movimenti per il clima e ansia per gli eventi estremi", via: 45, pos: { a: 9 }, spinge: "sinistra" },
  diritti: { nome: "Femminismo e diritti", cosa: "Consenso, violenza sulle donne, identità di genere, cittadinanza", via: 49, pos: { s: -8 }, spinge: "sinistra" },
  rabbia: { nome: "Rabbia contro il sistema", cosa: "Sfiducia, complotti, astensione, ceto medio impoverito", via: 55, pos: { u: -5 }, spinge: "contro" },
  tecno: { nome: "Culto della tecnica", cosa: "Miliardari, criptovalute, intelligenza artificiale come soluzione a tutto", via: 50, pos: { e: 7, s: 2 }, spinge: "destra" },
};
export const ECONOMIA: Record<NodoEconomia, { nome: string; cosa: string; bene: 1 | -1 }> = {
  crescita: { nome: "Crescita", cosa: "Quanto aumenta il Pil in un anno", bene: 1 },
  lavoro: { nome: "Lavoro", cosa: "Quante persone trovano un impiego", bene: 1 },
  prezzi: { nome: "Prezzi", cosa: "Quanto corre l’inflazione", bene: -1 },
  spread: { nome: "Spread", cosa: "Quanto i mercati si fidano dell’Italia", bene: -1 },
  deficit: { nome: "Deficit", cosa: "Quanto lo Stato spende più di quanto incassa", bene: -1 },
};
/** Chi governa fuori: 0 sinistra radicale, 50 centro, 100 destra radicale. */
export const FUORI: Record<NodoFuori, { nome: string; cosa: string }> = {
  usa: { nome: "Casa Bianca", cosa: "Le idee di chi governa gli Stati Uniti" },
  vicini: { nome: "Governi europei", cosa: "Verso dove vanno Berlino, Parigi, Londra, Madrid e Varsavia" },
};

/** Gli elettori: peso, idee, voci che guardano, sensibilità a prezzi e lavoro. */
export const GRUPPI: Record<Gruppo, { nome: string; cosa: string; peso: number; vota: number; pos: Posizione; guarda: Partial<Record<Voce, number>>; prezzi: number; lavoro: number }> = {
  gio: { nome: "Giovani", cosa: "Sotto i 35 anni", peso: 0.14, vota: 0.52, pos: { e: -3, u: 3, s: -4, a: 5, d: -4 }, guarda: { giovani: 0.5, casa: 0.4, territorio: 0.25, scuola: 0.25, digitale: 0.15 }, prezzi: 0.9, lavoro: 1.3 },
  ope: { nome: "Operai", cosa: "Fabbriche, cantieri, servizi", peso: 0.16, vota: 0.56, pos: { e: -3, u: -3, s: 4, a: -2, d: -3 }, guarda: { salari: 0.6, sicurezza: 0.3, migranti: 0.35, industria: 0.2, sanita: 0.2 }, prezzi: 1.4, lavoro: 1.4 },
  imp: { nome: "Impiegati", cosa: "Uffici privati e tecnici", peso: 0.15, vota: 0.67, pos: { e: 0, u: 2, s: 1, a: 1, d: 0 }, guarda: { salari: 0.45, casa: 0.3, sanita: 0.3, scuola: 0.25, nascite: 0.2 }, prezzi: 1.1, lavoro: 0.8 },
  pub: { nome: "Dipendenti pubblici", cosa: "Scuola, sanità, ministeri", peso: 0.11, vota: 0.72, pos: { e: -4, u: 3, s: -2, a: 2, d: -3 }, guarda: { scuola: 0.4, sanita: 0.35, uffici: 0.35, salari: 0.35 }, prezzi: 1.1, lavoro: 0.4 },
  aut: { nome: "Autonomi", cosa: "Partite Iva, artigiani, negozianti", peso: 0.12, vota: 0.63, pos: { e: 5, u: -1, s: 4, a: -3, d: 0 }, guarda: { energia: 0.35, uffici: 0.3, industria: 0.25, sicurezza: 0.3, migranti: 0.25, digitale: 0.15 }, prezzi: 1, lavoro: 0.7 },
  ipr: { nome: "Imprenditori", cosa: "Chi dirige aziende e studi", peso: 0.05, vota: 0.74, pos: { e: 8, u: 5, s: 2, a: -2, d: 3 }, guarda: { industria: 0.6, energia: 0.35, uffici: 0.3, giustizia: 0.2 }, prezzi: 0.6, lavoro: 0.6 },
  pre: { nome: "Precari e disoccupati", cosa: "Chi non ha un lavoro sicuro", peso: 0.1, vota: 0.44, pos: { e: -6, u: -2, s: 1, a: 1, d: -5 }, guarda: { salari: 0.5, casa: 0.4, sud: 0.35, giovani: 0.25 }, prezzi: 1.5, lavoro: 2 },
  pen: { nome: "Pensionati", cosa: "Il gruppo che vota di più", peso: 0.17, vota: 0.71, pos: { e: -2, u: 0, s: 5, a: 0, d: -1 }, guarda: { sanita: 0.65, sicurezza: 0.4, migranti: 0.2, territorio: 0.15, fiducia: 0.15 }, prezzi: 1.4, lavoro: 0.1 },
};

export const SPESE: Record<VoceSpesa, { nome: string; via: number; voci: Partial<Record<Voce, number>>; gruppi: Partial<Record<Gruppo, number>>; assi: Partial<Posizione> }> = {
  san: { nome: "Sanità", via: 6.4, voci: { sanita: 13 }, gruppi: { pen: 5, pub: 3, ope: 2 }, assi: { e: -4 } },
  scu: { nome: "Scuola e università", via: 4, voci: { scuola: 14, giovani: 4 }, gruppi: { pub: 5, gio: 4 }, assi: { e: -3 } },
  pen: { nome: "Pensioni", via: 15.4, voci: { fiducia: 2 }, gruppi: { pen: 9, ope: 3, gio: -2 }, assi: { e: -2, s: 2 } },
  wel: { nome: "Famiglie e povertà", via: 5.3, voci: { nascite: 6, salari: 5, sud: 3 }, gruppi: { pre: 9, ope: 2, gio: 2 }, assi: { e: -5 } },
  inv: { nome: "Opere e territorio", via: 3.4, voci: { territorio: 9, sud: 7, industria: 4 }, gruppi: { ope: 2, ipr: 3, aut: 2 }, assi: { e: -2 } },
  dif: { nome: "Difesa", via: 2, voci: { difesa: 20, digitale: 2 }, gruppi: { gio: -3, pre: -2, ipr: 1 }, assi: { d: 7 } },
  sic: { nome: "Sicurezza e giustizia", via: 1.9, voci: { sicurezza: 13, giustizia: 12 }, gruppi: { pen: 3, aut: 2 }, assi: { s: 4 } },
  imp: { nome: "Aiuti alle imprese", via: 1.6, voci: { industria: 11, energia: 5 }, gruppi: { ipr: 7, aut: 4 }, assi: { e: 2 } },
  alt: { nome: "Ministeri ed enti", via: 6.3, voci: { uffici: 8, fiducia: 2 }, gruppi: { pub: 6, aut: -1 }, assi: { e: -2 } },
};
export const ENTRATE: Record<VoceEntrata, { nome: string; via: number; gruppi: Partial<Record<Gruppo, number>>; voci: Partial<Record<Voce, number>>; assi: Partial<Posizione> }> = {
  irpef: { nome: "Imposta sui redditi", via: 11.1, gruppi: { imp: -6, ope: -5, pub: -5, pen: -4, aut: -4 }, voci: { salari: -8 }, assi: { e: -6 } },
  iva: { nome: "Imposta sui consumi", via: 7.1, gruppi: { pre: -6, ope: -5, pen: -5, aut: -5 }, voci: { salari: -7 }, assi: { e: 1 } },
  societa: { nome: "Imposte sulle imprese", via: 3.2, gruppi: { ipr: -9, aut: -4 }, voci: { industria: -9 }, assi: { e: -7 } },
  patrimoni: { nome: "Imposte su case e patrimoni", via: 2.2, gruppi: { ipr: -7, pen: -4, aut: -3, pre: 1 }, voci: { casa: -4 }, assi: { e: -8 } },
};
export const AREE: Record<Area, string> = {
  conti: "Conti e tasse", lavoro: "Lavoro", sanita: "Sanità", scuola: "Scuola", casa: "Casa", sicurezza: "Sicurezza", giustizia: "Giustizia", migranti: "Immigrazione",
  ambiente: "Ambiente", energia: "Energia", imprese: "Imprese", famiglia: "Famiglia", diritti: "Diritti", istituzioni: "Istituzioni", europa: "Europa", difesa: "Esteri e difesa", digitale: "Digitale", sud: "Mezzogiorno",
};
/** I ministeri e le materie che coprono. */
export const MINISTERI: [Area, string, Area[]][] = [
  ["conti", "Economia", ["conti"]], ["lavoro", "Lavoro", ["lavoro"]], ["sanita", "Salute", ["sanita"]], ["scuola", "Istruzione e ricerca", ["scuola"]],
  ["sicurezza", "Interno e Giustizia", ["sicurezza", "giustizia", "migranti"]], ["energia", "Ambiente ed energia", ["energia", "ambiente"]], ["imprese", "Imprese e digitale", ["imprese", "digitale"]],
  ["casa", "Infrastrutture e casa", ["casa", "sud"]], ["famiglia", "Famiglia e pari opportunità", ["famiglia", "diritti"]], ["difesa", "Esteri e difesa", ["difesa"]], ["europa", "Affari europei", ["europa"]], ["istituzioni", "Riforme e pubblica amministrazione", ["istituzioni"]],
];
