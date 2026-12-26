/* I partiti all'inizio della partita. Le posizioni sui cinque assi sono stime di gioco. */
import type { PartitoBase, Posizione } from "../motore/tipi";

const p = (e: number, u: number, s: number, a: number, d: number): Posizione => ({ e, u, s, a, d });

export const PARTITI: PartitoBase[] = [
  { id: "pd", nome: "Partito Democratico", sigla: "PD", idea: "Centrosinistra socialdemocratico ed europeista", pos: p(-4, 7, -6, 4, 0), colore: "#d7263d", sondaggio: 20.1, polo: "cl", temi: ["sanita", "salari", "scuola"], aree: [1.02, 1.2, 0.8] },
  { id: "m5", nome: "Movimento 5 Stelle", sigla: "M5S", idea: "Progressista, nato contro i partiti tradizionali: redditi, legalità, pace", pos: p(-4, 0, -3, 4, -8), colore: "#e8b100", sondaggio: 12.6, polo: "cl", temi: ["salari", "giustizia", "sud"], aree: [0.56, 0.84, 1.75] },
  { id: "av", nome: "Alleanza Verdi e Sinistra", sigla: "AVS", idea: "Sinistra ecologista e pacifista", pos: p(-8, 2, -8, 9, -9), colore: "#3f8f3a", sondaggio: 6.3, polo: "cl", temi: ["territorio", "salari", "casa"], aree: [1.02, 1.15, 0.9] },
  { id: "pe", nome: "+Europa", sigla: "+E", idea: "Liberale e radicale sui diritti, federalista europeo", pos: p(5, 10, -9, 3, 8), colore: "#c7388f", sondaggio: 1.5, polo: "cl", temi: ["giustizia", "giovani", "dialogo"], aree: [1.15, 1.1, 0.72] },
  { id: "iv", nome: "Italia Viva – Casa Riformista", sigla: "IV", idea: "Centro riformista ed europeista", pos: p(5, 8, -3, 0, 6), colore: "#e0559c", sondaggio: 2.2, polo: "cl", temi: ["industria", "scuola", "uffici"], aree: [0.9, 1.25, 0.98] },
  { id: "fdi", nome: "Fratelli d’Italia", sigla: "FdI", idea: "Destra conservatrice e nazionale, atlantista", pos: p(2, -4, 8, -4, 6), colore: "#1c3f94", sondaggio: 27.9, polo: "cd", temi: ["sicurezza", "migranti", "nascite"], aree: [1.05, 1.05, 0.9] },
  { id: "fi", nome: "Forza Italia", sigla: "FI", idea: "Centrodestra liberale, popolare ed europeista", pos: p(7, 7, 3, -2, 7), colore: "#2f86d6", sondaggio: 7.3, polo: "cd", temi: ["industria", "giustizia", "energia"], aree: [0.88, 0.85, 1.25] },
  { id: "le", nome: "Lega", sigla: "Lega", idea: "Destra identitaria, autonomista ed euroscettica", pos: p(4, -8, 9, -7, -1), colore: "#1f8a4c", sondaggio: 6.1, polo: "cd", temi: ["migranti", "sicurezza", "energia"], aree: [1.4, 0.75, 0.62] },
  { id: "nm", nome: "Noi Moderati", sigla: "NM", idea: "Centro popolare e cattolico", pos: p(5, 6, 4, -1, 6), colore: "#5a7bb5", sondaggio: 1.3, polo: "cd", temi: ["nascite", "scuola", "industria"], aree: [0.95, 0.9, 1.12] },
  { id: "fn", nome: "Futuro Nazionale", sigla: "FN", idea: "Destra sovranista nata nel 2026 da una scissione della Lega", pos: p(2, -9, 10, -6, -2), colore: "#3b3f46", sondaggio: 6.0, polo: null, antisistema: true, temi: ["migranti", "sicurezza", "nascite"], aree: [1.1, 1.05, 0.85] },
  { id: "az", nome: "Azione", sigla: "Azione", idea: "Centro liberale ed europeista, fuori dai due poli", pos: p(5, 8, -1, 0, 7), colore: "#0f6fb0", sondaggio: 3.1, polo: null, temi: ["industria", "energia", "difesa"], aree: [1.12, 1.15, 0.75] },
  { id: "sn", nome: "Sud chiama Nord", sigla: "ScN", idea: "Sindaci e liste civiche del Mezzogiorno", pos: p(0, 0, 1, 0, 0), colore: "#f08a24", sondaggio: 1.0, polo: null, temi: ["sud", "uffici", "sanita"], aree: [0.3, 0.4, 2.15] },
  { id: "pp", nome: "Potere al Popolo", sigla: "PaP", idea: "Sinistra anticapitalista", pos: p(-10, -5, -8, 6, -10), colore: "#8e1b2e", sondaggio: 0.9, polo: null, antisistema: true, temi: ["salari", "casa", "sanita"], aree: [0.85, 1.15, 1.1] },
  { id: "dp", nome: "Democrazia Sovrana Popolare", sigla: "DSP", idea: "Sovranista, contraria a Nato e Unione europea", pos: p(-6, -10, 5, -4, -9), colore: "#7a5c2e", sondaggio: 0.8, polo: null, antisistema: true, temi: ["salari", "energia", "uffici"], aree: [0.95, 1, 1.05] },
];

/** Forze nuove che possono nascere: nomi di fantasia. */
export const NUOVI: Record<"sinistra" | "centro" | "destra" | "civico", string[]> = {
  sinistra: ["Sinistra Popolare", "Campo Aperto", "Uguaglianza e Lavoro", "Alleanza del Lavoro", "Rossoverdi"],
  centro: ["Riformisti Europei", "Democrazia Civica", "Popolo e Comunità", "Costituente Liberale", "Centro Repubblicano"],
  destra: ["Conservatori Italiani", "Patria e Lavoro", "Destra Popolare", "Identità e Territorio", "Alleanza Repubblicana"],
  civico: ["Patto dei Territori", "Nuovo Orizzonte", "Casa Comune", "Italia dei Sindaci", "Generazione 2040"],
};
export const COLORI_NUOVI = ["#8a5a9e", "#b8562f", "#4a8f8f", "#a3a02f", "#6b6f7a", "#c96f7a", "#3f6b4f", "#92643b"];

/** I leader che si possono scegliere all'inizio. */
export interface Protagonista { nome: string; partito: string; profilo: string; numero?: number }
export const PROTAGONISTI: Protagonista[] = [
  { nome: "Elly Schlein", partito: "pd", profilo: "Sanità pubblica, salario minimo e diritti. Deve tenere insieme pacifisti ed europeisti." },
  { nome: "Giuseppe Conte", partito: "m5", numero: 2, profilo: "Redditi, legalità e no al riarmo. Ha già guidato due governi." },
  { nome: "Nicola Fratoianni", partito: "av", profilo: "La sinistra più radicale della coalizione, con pochi seggi propri." },
  { nome: "Riccardo Magi", partito: "pe", profilo: "Diritti ed Europa federale. Dentro una coalizione molto più grande di lui." },
  { nome: "Matteo Renzi", partito: "iv", numero: 1, profilo: "Riforme e crescita dal centro. Gli alleati lo aspettano al varco." },
  { nome: "Giorgia Meloni", partito: "fdi", numero: 1, profilo: "Ordine, natalità, alleanza atlantica. Il partito più grande del Paese." },
  { nome: "Antonio Tajani", partito: "fi", profilo: "Meno tasse, più Europa. Moderato in una coalizione che non lo è." },
  { nome: "Matteo Salvini", partito: "le", profilo: "Autonomia, confini e pensioni. In rotta con Bruxelles." },
  { nome: "Roberto Vannacci", partito: "fn", profilo: "Fuori dai due poli, contro tutti. Per governare serve prima un alleato." },
  { nome: "Carlo Calenda", partito: "az", profilo: "Industria, energia e difesa europea. Il centro come ago della bilancia." },
  { nome: "Maurizio Lupi", partito: "nm", profilo: "Famiglia, impresa e corpi intermedi. Il più piccolo di un Centrodestra affollato." },
  { nome: "Cateno De Luca", partito: "sn", profilo: "Sindaci e Mezzogiorno, senza padroni a Roma. Quasi tutti i voti sono in Sicilia." },
  { nome: "Giuliano Granato", partito: "pp", profilo: "Case del popolo, salari e pace. Fuori dal Parlamento, con tutto da costruire." },
  { nome: "Marco Rizzo", partito: "dp", profilo: "Contro Nato e Unione europea. Nessun seggio, pochi alleati possibili." },
];

/** Le Camere uscenti, com'erano a dicembre 2026. I pochi seggi delle liste locali non sono contati. */
export const USCENTI: Record<"camera" | "senato", Record<string, number>> = {
  camera: { fdi: 116, pd: 71, le: 57, fi: 54, m5: 48, av: 10, az: 10, fn: 9, iv: 7, nm: 7, pe: 2 },
  senato: { fdi: 63, pd: 36, le: 29, m5: 26, fi: 20, iv: 8, av: 3, nm: 3, az: 2 },
};
export const QUIRINALE: [string, string, number][] = [
  ["Pier Ferdinando Casini", "c", 1955], ["Marta Cartabia", "c", 1963], ["Fabio Panetta", "c", 1959], ["Elisabetta Belloni", "c", 1958], ["Elena Cattaneo", "c", 1962],
  ["Paolo Gentiloni", "s", 1954], ["Dario Franceschini", "s", 1958], ["Enrico Letta", "s", 1966], ["Antonio Decaro", "s", 1970],
  ["Alfredo Mantovano", "d", 1958], ["Antonio Tajani", "d", 1953], ["Letizia Moratti", "d", 1949], ["Mara Carfagna", "d", 1975], ["Luca Zaia", "d", 1968],
];
