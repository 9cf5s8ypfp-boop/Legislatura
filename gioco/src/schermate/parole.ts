/* Le parole con cui si dice un prezzo: quale mossa usa, chi la paga. */
import { pezzo, quale } from "../motore/agenda"; import type { Iter, Mossa, Potere, Stato, Voce } from "../motore/tipi";
import { conto, mancanti } from "../motore/leggi"; import { LEGGI } from "../contenuti/leggi"; import { POTERI, VOCI } from "../contenuti/paese";
export const su = (t: string) => t[0]!.toUpperCase() + t.slice(1);
export const conCosa = (S: Stato, t: Mossa, legge?: string) => { const q = quale(S, t, legge); return q ? pezzo(S, q) : "agenda piena"; };

/** La probabilità che una legge passi: in un'aula vera nulla è certo. */
export const cento = (p: number) => Math.round(Math.max(0.01, Math.min(0.99, p)) * 100);
/** Il primo ostacolo di una legge, detto in poche parole. */
export function ostacolo(S: Stato, it: Iter): string {
  const m = mancanti(S, it)[0]; if (!m) return ""; const k = m.chiave;
  if (k == "soldi") return `mancano ${(m.serve - m.vale).toFixed(1).replace(".", ",")} miliardi`;
  if (k.startsWith("potere:")) return k == "potere:bruxelles" ? "Bruxelles contro" : `${POTERI[k.slice(7) as Potere].nome.toLowerCase()} contro`;
  if (k.startsWith("voce:")) return `basi deboli: ${VOCI[k.slice(5) as Voce].nome.toLowerCase()}`;
  if (k.startsWith("legge:")) return `prima serve «${LEGGI[k.slice(6)]?.nome ?? "un’altra legge"}»`;
  return ({ uffici: "uffici impreparati", paese: "il Paese non è convinto", spread: "mercati nervosi", clima: "il Paese non è pronto", urgenza: "l’urgenza non si vede" } as Record<string, string>)[k] ?? "";
}
/** Quanto costa una legge oggi, in una riga. */
export function prezzo(S: Stato, it: Iter): string {
  const c = conto(S, it); if (c.costo < -0.3) return `fa incassare ${(-c.costo).toFixed(1).replace(".", ",")} miliardi`; if (c.costo < 0.3) return "non costa soldi";
  return `costa ${c.costo.toFixed(1).replace(".", ",")} miliardi${c.resto >= 0.3 ? c.margine < 0.1 ? ", tutti da trovare" : `, ${c.resto.toFixed(1).replace(".", ",")} da trovare` : ""}`;
}
