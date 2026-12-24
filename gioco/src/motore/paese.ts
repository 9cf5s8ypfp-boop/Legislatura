/* Le leggi in vigore e i bisogni che crescono con il tempo. */
import { SPESE } from "../contenuti/paese";
import type { Forza, InVigore, Stato, VoceSpesa } from "./tipi";
export const FORZE: Record<Forza, { nome: string; cosa: string; effetto: number; costo: number; assi: number; soglia: number; politica: number }> = {
  prudente: { nome: "Prudente", cosa: "Meno effetti, meno nemici", effetto: 0.6, costo: 0.55, assi: 0.6, soglia: -10, politica: -3 },
  piena: { nome: "Piena", cosa: "Come è scritta", effetto: 1, costo: 1, assi: 1, soglia: 0, politica: 0 },
  radicale: { nome: "Radicale", cosa: "Più effetti, più costi, più ostacoli", effetto: 1.45, costo: 1.5, assi: 1.35, soglia: 12, politica: 5 },
};
/** Peso reale di una legge oggi: forza, attuazione, resa, parti rimaste dopo gli emendamenti. */
export const peso = (v: InVigore) => FORZE[v.forza].effetto * v.attuata * v.resa * v.resto;
/** Quanto serve ogni anno in più solo per restare fermi: il Paese invecchia. */
export function bisogno(S: Stato, k: VoceSpesa): number {
  const a = Math.min(S.mese / 12, 25);
  return SPESE[k].via + ({ san: 0.05, pen: 0.05, inv: 0.012, dif: 0.03, scu: 0.01 } as Partial<Record<VoceSpesa, number>>)[k]! * a || SPESE[k].via;
}
