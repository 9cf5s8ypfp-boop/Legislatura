/* Le leggi in vigore e i bisogni che crescono con il tempo. */
import { LEGGI } from "../contenuti/leggi";
import { SPESE } from "../contenuti/paese";
import { tra } from "./caso";
import type { Forza, InVigore, Legge, Stato, Voce, VoceSpesa } from "./tipi";
export const FORZE: Record<Forza, { nome: string; cosa: string; effetto: number; costo: number; assi: number; soglia: number; politica: number }> = {
  prudente: { nome: "Prudente", cosa: "Meno effetti, meno nemici", effetto: 0.6, costo: 0.55, assi: 0.6, soglia: -10, politica: -3 },
  piena: { nome: "Piena", cosa: "Come è scritta", effetto: 1, costo: 1, assi: 1, soglia: 0, politica: 0 },
  radicale: { nome: "Radicale", cosa: "Più effetti, più costi, più ostacoli", effetto: 1.45, costo: 1.5, assi: 1.35, soglia: 12, politica: 5 },
};
/** Peso reale di una legge oggi: forza, attuazione, resa, parti rimaste dopo gli emendamenti. */
export const peso = (v: InVigore) => FORZE[v.forza].effetto * v.attuata * v.resa * v.resto;
/** Una grande riforma: non corregge, cambia. */
export const grande = (L: Legge) => L.taglia == 3 && !/^(no_|mod_)/.test(L.id);
/** L'effetto più forte di una grande riforma non è mai piccolo: le altre voci seguono in proporzione. */
const ampiezza = (L: Legge) => { const m = Math.max(0, ...Object.values(L.effetti).map((x) => Math.abs(x!))); return grande(L) && m ? tra(11 / m, 1, 2.2) : 1; };
const slancio = (L: Legge) => { const c = Math.abs(L.crescita ?? 0); return grande(L) && c ? tra(0.22 / c, 1, 2.6) : 1; };
/** Una riforma ben preparata dà tutto; a metà rende la metà; fatta male spreca soldi e lavoro degli uffici, e i danni crescono. */
const frutto = (r: number) => tra((r - 0.4) / 0.5, -0.35, 1.2), danno = (r: number) => tra(1 + (0.9 - r) * 0.8, 0.85, 1.5);
const rende = (v: InVigore, x: number) => FORZE[v.forza].effetto * v.attuata * v.resto * (x > 0 ? frutto(v.resa) : danno(v.resa));
/** Quanto sposta oggi una voce del Paese. */
export const effettoVoce = (v: InVigore, k: Voce): number => { const L = LEGGI[v.legge], e = L?.effetti[k] ?? 0, x = v.extra?.voci[k] ?? 0; return !L ? 0 : (e ? (grande(L) ? e * ampiezza(L) * rende(v, e) : e * peso(v)) : 0) + (x ? x * rende(v, x) : 0); };
/** Le voci che una legge tocca, scelte comprese. */
export const vociDi = (v: InVigore): Voce[] => [...new Set([...Object.keys(LEGGI[v.legge]?.effetti ?? {}), ...Object.keys(v.extra?.voci ?? {})])] as Voce[];
/** Quanto sposta oggi la crescita, in punti di Pil l'anno. */
export const effettoCrescita = (v: InVigore): number => { const L = LEGGI[v.legge]!, c = L.crescita ?? 0, x = v.extra?.crescita ?? 0; return (c ? (grande(L) ? c * slancio(L) * rende(v, c) : c * peso(v)) : 0) + (x ? x * rende(v, x) : 0); };
/** Quanto sposterebbe a regime, se tutto funziona. */
export const aRegime = (L: Legge, k: Voce) => (L.effetti[k] ?? 0) * ampiezza(L);
/** Quanto serve ogni anno in più solo per restare fermi: il Paese invecchia. */
export function bisogno(S: Stato, k: VoceSpesa): number {
  const a = Math.min(S.mese / 12, 25);
  return SPESE[k].via + ({ san: 0.05, pen: 0.05, inv: 0.012, dif: 0.03, scu: 0.01 } as Partial<Record<VoceSpesa, number>>)[k]! * a || SPESE[k].via;
}
