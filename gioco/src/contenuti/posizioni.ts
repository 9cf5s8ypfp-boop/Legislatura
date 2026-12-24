/* Posizioni dichiarate davvero dai partiti su una proposta, con la fonte. Dove manca una fonte recente non si scrive nulla. */
const PG = { f: "Pagella Politica, 16 novembre 2026", url: "https://pagellapolitica.it/articoli/campo-largo-accordo-patrimoniale" };
export interface Dichiarata { p: string; t: string; f: string; url?: string }
const PATRIMONI: Dichiarata[] = [
  { p: "av", t: "favorevole a un contributo sui patrimoni oltre 5,4 milioni di euro", ...PG }, { p: "pd", t: "sì a una tassa sui super ricchi, meglio se europea", ...PG }, { p: "m5", t: "no a una patrimoniale, sì a tassare la speculazione", ...PG }, { p: "pe", t: "ha dubbi ma accetta di discuterne", ...PG }, { p: "iv", t: "contraria", ...PG },
  { p: "fi", t: "contraria", f: "L’Espresso, 1 giugno 2026" }, { p: "fdi", t: "«con la destra al governo non vedrà mai la luce»", f: "LaPresse, 8 novembre 2025" },
];
const ATOMO = { f: "Open, 23 settembre 2026", url: "https://www.open.online/2026/09/23/legge-nucleare-voto-definitivo-senato-cosa-prevede/" };
const NUCLEARE: Dichiarata[] = [{ p: "fdi", t: "ha voluto la legge delega", ...ATOMO }, { p: "az", t: "l’ha votata dall’opposizione", ...ATOMO }, { p: "pd", t: "ha votato contro", ...ATOMO }, { p: "m5", t: "ha votato contro", ...ATOMO }, { p: "av", t: "ha votato contro", ...ATOMO }];
export const POSIZIONI: Record<string, Dichiarata[]> = { patrimoniale: PATRIMONI, ultraricchi: PATRIMONI, nucleare: NUCLEARE, no_atomo: NUCLEARE };
