/* Il ponte tra motore e schermo. Ogni azione lavora su una copia della partita, poi la salva. */
import { carica, CHIAVE } from "../motore/partita";
import type { Nodo, Stato } from "../motore/tipi";

const leggiSalvato = (): Stato | null => { try { return carica(localStorage.getItem(CHIAVE) ?? ""); } catch { return null; } };
export type Foglio = { t: "legge"; id: string; abroga?: boolean } | { t: "partito"; id: string } | { t: "nodo"; id: Nodo } | { t: "gruppo"; id: string } | { t: "ministri" } | { t: "obiettivi" } | { t: "menu" };
export type Tab = "oggi" | "rete" | "leggi" | "parlamento" | "paese";
export const G = $state<{ S: Stato | null; salvata: Stato | null; tab: Tab; fogli: Foglio[]; avviso: string; esito: string; area: string; errore: boolean }>({ S: null, salvata: null, tab: "oggi", fogli: [], avviso: "", esito: "", area: "", errore: false });
/* Lo stato della partita è un blocco unico: si sostituisce, non si osserva pezzo per pezzo. */
let S = $state.raw<Stato | null>(null);
export const stato = () => S!;
export const inCorso = () => S !== null;
export const salvataggio = leggiSalvato();
export function metti(n: Stato | null) { S = n; G.fogli = []; G.tab = "oggi"; G.esito = ""; salva(); }
function salva() { if (!S) return; try { localStorage.setItem(CHIAVE, JSON.stringify(S)); G.errore = false; } catch { G.errore = true; } }
/** Esegue un'azione del motore. Se restituisce un testo, lo mostra per qualche secondo. */
export function fai<T>(f: (S: Stato) => T): T { const n = structuredClone(S!); const r = f(n); S = n; salva(); if (typeof r == "string" && r) avvisa(r); return r; }
let orologio = 0;
export function avvisa(t: string) { G.avviso = t; clearTimeout(orologio); orologio = window.setTimeout(() => (G.avviso = ""), 4200); }
export const apri = (f: Foglio) => { G.fogli = [...G.fogli, f]; };
export const chiudi = () => { G.fogli = G.fogli.slice(0, -1); };
export const vai = (t: Tab, area = "") => { G.tab = t; G.fogli = []; G.area = area; scrollTo(0, 0); };
/** Chiude il momento in testa alla coda. */
export const prossimo = () => { G.esito = ""; fai((S) => { S.coda.shift(); }); };
export const num = (v: number, d = 0) => v.toLocaleString("it-IT", { minimumFractionDigits: d, maximumFractionDigits: d });
export const segno = (v: number, d = 0) => (v > 0 ? "+" : v < 0 ? "−" : "") + num(Math.abs(v), d);
