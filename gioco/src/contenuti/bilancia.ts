/* Nessuna risposta deve essere ovvia: quella che conviene di più al Paese costa la fiducia di un alleato, o un favore da restituire; quella comoda ne lascia.
   Il prezzo è scritto sulla scelta, prima di toccarla. */
import type { Effetto, Gruppo, Vicenda } from "../motore/tipi";
import { GRUPPI } from "./paese";
const somma = (o: Partial<Record<string, number>> | undefined, f = (_: string) => 1) => Object.entries(o ?? {}).reduce((t, [k, v]) => t + v! * f(k), 0);
/** Quanto conviene una risposta, a occhio, per chi governa. */
export const convenienza = (e: Effetto) => somma(e.voci) + somma(e.gruppi, (g) => GRUPPI[g as Gruppo].peso * 5) + somma(e.poteri) * 0.3 - somma(e.correnti) * 0.35 - somma(e.mondo) * 0.15 - (e.costo ?? 0) * 2 - (e.una ?? 0) * 0.7 + (e.rapporti ?? 0) * 0.35 - (e.spread ?? 0) * 0.12 + (e.consenso ?? 0) * 1.5 + (e.crescita ?? 0) * 6;
export function bilancia(l: Vicenda[]): Vicenda[] {
  return l.map((v) => {
    const x = v.scelte.map((c) => (c.prova && c.male ? (convenienza(c.eff) + convenienza(c.male.eff)) / 2 : convenienza(c.eff))), o = [...x].sort((a, b) => b - a), d = o[0]! - (o[1] ?? o[0]!); if (d < 2.5) return v;
    const paga = Math.min(15, Math.round((d - 1.5) * 1.8)), resta = Math.min(6, Math.round(d * 0.6));
    return { ...v, scelte: v.scelte.map((c, i) => { const k = x[i] == o[0] ? -paga : x[i] == o[1] ? resta : Math.min(8, resta + 2), con = (e: Effetto) => ({ ...e, rapporti: Math.round((e.rapporti ?? 0) + k) }); return { ...c, eff: con(c.eff), ...(c.male ? { male: { ...c.male, eff: con(c.male.eff) } } : {}) }; }) };
  });
}
