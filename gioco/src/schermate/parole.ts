/* Le parole con cui si dice un prezzo: quale mossa usa, chi la paga. */
import { pezzo, quale } from "../motore/agenda"; import type { Mossa, Stato } from "../motore/tipi";
export const su = (t: string) => t[0]!.toUpperCase() + t.slice(1);
export const conCosa = (S: Stato, t: Mossa, legge?: string) => { const q = quale(S, t, legge); return q ? pezzo(S, q) : "agenda piena"; };
