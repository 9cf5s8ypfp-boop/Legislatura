/* Il ponte tra motore e schermo. Ogni azione lavora su una copia della partita, poi la salva. */
import type { Fronte } from "../motore/contro";
import { avanti, carica, CHIAVE, mesi } from "../motore/partita"; import { camereSciolte } from "../motore/politica";
import type { Area, Garanzia, IdDossier, Nodo, Stato } from "../motore/tipi";

const leggiSalvato = (): Stato | null => { try { return carica(localStorage.getItem(CHIAVE) ?? ""); } catch { return null; } };
export type Foglio =
  | { t: "legge"; id: string; abroga?: boolean } | { t: "partito"; id: string } | { t: "nodo"; id: Nodo } | { t: "gruppo"; id: string } | { t: "ministri"; area?: Area } | { t: "menu" }
  | { t: "vecchia"; id: string } | { t: "trovate" } | { t: "coalizione" } | { t: "invita" } | { t: "patti" } | { t: "democrazia" } | { t: "garanzia"; id: Garanzia } | { t: "dossier"; id: IdDossier } | { t: "regione"; id: string }
  | { t: "voce"; id: string } | { t: "enciclopedia"; arg?: string } | { t: "perche"; id?: Nodo; testo?: string; titolo?: string; garanzia?: Garanzia } | { t: "posizioni"; id: string } | { t: "capitoli" } | { t: "alternativa" } | { t: "estero"; id: string } | { t: "contro"; v: Fronte } | { t: "leggi" } | { t: "agenda"; v?: "incontri" | "conti" | "ministri" };
export type Tab = "mappa" | "aula" | "rete" | "governo" | "capire";
/** Dove porta ogni richiamo: la vista e la linguetta. */
const PORTA = { oggi: ["mappa", "mese"], paese: ["mappa", "voci"], leggi: ["aula", "proponi"], parlamento: ["aula", "partiti"], rete: ["rete", ""], governo: ["governo", ""], capire: ["capire", ""], mappa: ["mappa", ""], aula: ["aula", ""] } as const satisfies Record<string, readonly [Tab, string]>;
/** aperto: i momenti del mese sono sullo schermo; fatti: quanti ne hai già risolti da quando li hai aperti */
export const G = $state<{ tab: Tab; /** la linguetta aperta in ogni vista */ dove: Record<string, string>; /** quanti momenti a tutto campo sono aperti */ solo: number; /** scorciatoia della barra durante uno spoglio */ salta: (() => void) | null; fogli: Foglio[]; avviso: string; esito: string; area: string; errore: boolean; aperto: boolean; fatti: number }>({ tab: "mappa", dove: { mappa: "mese", aula: "corso", governo: "squadra" }, solo: 0, salta: null, fogli: [], avviso: "", esito: "", area: "", errore: false, aperto: false, fatti: 0 });
/* Lo stato della partita è un blocco unico: si sostituisce, non si osserva pezzo per pezzo. */
let S = $state.raw<Stato | null>(null);
/** Dentro l'app installata la pagina iniziale sta fuori dal gioco: la costruzione dell'app ne scrive qui l'indirizzo. */
export const CASA = document.documentElement.dataset.casa ?? "";
export const stato = () => S!;
export const inCorso = () => S !== null;
export const salvataggio = leggiSalvato();
/** Le voci dell'enciclopedia comparse sullo schermo: entrano nella partita alla prima mossa utile. */
const viste = new Set<string>();
export const incontra = (id: string) => { if (S && S.lette?.[id] === undefined) viste.add(id); };
function raccogli(n: Stato) { if (!viste.size) return; n.lette ??= {}; for (const id of viste) n.lette[id] ??= 0; viste.clear(); }
export function metti(n: Stato | null) { S = n; G.fogli = []; G.tab = "mappa"; G.dove = { mappa: "mese", aula: "corso", governo: "squadra" }; G.esito = ""; G.aperto = false; G.fatti = 0; viste.clear(); salva(); }
function salva() { if (!S) return; try { localStorage.setItem(CHIAVE, JSON.stringify(S)); G.errore = false; } catch { G.errore = true; } }
/** Esegue un'azione del motore. Se restituisce un testo, lo mostra per qualche secondo. Se nasce qualcosa da decidere, lo apre. */
export function fai<T>(f: (S: Stato) => T, apre = true, muto = false): T { const n = structuredClone(S!), prima = n.coda.length; const r = f(n); raccogli(n); S = n; G.fatti += Math.max(0, prima - n.coda.length); if (!n.coda.length) { G.aperto = false; G.fatti = 0; } else if (apre && n.coda.length > prima) G.aperto = true; salva(); if (typeof r == "string" && r && !muto) avvisa(r); return r; }
let orologio = 0;
export function avvisa(t: string) { G.avviso = t; clearTimeout(orologio); orologio = window.setTimeout(() => (G.avviso = ""), Math.min(4200, 1400 + t.length * 32)); }
export const apri = (f: Foglio) => { if (f.t == "leggi") return vai("leggi"); G.fogli = [...G.fogli, f]; };
/** Il nome del passo successivo: è lo stesso nella barra e sotto il mese. */
export const versoDopo = (S: Stato) => { if (camereSciolte(S) || S.coda.some((m) => m.t == "elezioni")) return "Vai alle urne"; const d = mesi[(((S.mese + 1) % 12) + 12) % 12]!; return `Vai ${/^a/.test(d) ? "ad" : "a"} ${d}`; };
/** Un altro mese. Alle urne si va subito a vedere lo spoglio. */
export const passa = () => { const u = camereSciolte(S!) || S!.coda.some((m) => m.t == "elezioni"); G.fogli = []; G.aperto = false; G.fatti = 0; G.tab = "mappa"; G.dove.mappa = "mese"; fai((S) => { avanti(S); }, false); if (u) comincia(); };
export const chiudi = () => { G.fogli = G.fogli.slice(0, -1); };
export const vai = (t: keyof typeof PORTA, area = "") => {
  const [v, l] = PORTA[t]; G.tab = v; G.area = ""; if (l) G.dove[v] = l;
  if (t == "paese" && area) G.dove.mappa = area; else if (t == "parlamento" && area) G.dove.aula = area; else G.area = area;
  G.fogli = []; G.aperto = false;
};
export const comincia = () => { G.fogli = []; G.aperto = true; };
/** Chiude il momento in testa alla coda. */
export const prossimo = () => { G.esito = ""; fai((S) => { S.coda.shift(); }); };
/** Segna fin dove hai letto una voce: 1 in breve, 2 capire, 3 approfondire. */
export const segnaLetta = (id: string, l: 1 | 2 | 3) => { if (S && (S.lette?.[id] ?? 0) < l) fai((S) => { (S.lette ??= {})[id] = l; }); };
export const num = (v: number, d = 0) => v.toLocaleString("it-IT", { minimumFractionDigits: d, maximumFractionDigits: d });
export const segno = (v: number, d = 0) => (v > 0 ? "+" : v < 0 ? "−" : "") + num(Math.abs(v), d);
