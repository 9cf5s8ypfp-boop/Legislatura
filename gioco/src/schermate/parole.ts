/* Le parole con cui si dice un prezzo: quale mossa usa, chi la paga. */
import { PEZZO, quale } from "../motore/agenda"; import type { Stato } from "../motore/tipi";
export const su = (t: string) => t[0]!.toUpperCase() + t.slice(1);
export const conCosa = (S: Stato, t: "leggi" | "incontri", legge?: string) => { const q = quale(S, t, legge); return q ? PEZZO[q] : "agenda piena"; };
