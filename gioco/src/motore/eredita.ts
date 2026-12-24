/* L'ordinamento che si trova: le leggi vere dei governi di prima e, nel corso della partita, quelle lasciate da chi ha governato prima di te. */
import { EREDITATE, EREDITA_ID, type Ereditata } from "../contenuti/leggi/ereditate";
import { LEGGI } from "../contenuti/leggi";
import { vicinanza } from "./parlamento";
import type { Stato } from "./tipi";

export type Sorte = "vigore" | "corretta" | "cancellata" | "sostituita";
const attiva = (S: Stato, id: string) => S.vigore.some((v) => v.legge == id);
export function sorte(S: Stato, e: Ereditata): { s: Sorte; da?: string } {
  const x = e.sostituita?.find((l) => attiva(S, l)); if (x) return { s: "sostituita", da: x };
  if (e.no && attiva(S, "no_" + e.id)) return { s: "cancellata", da: "no_" + e.id };
  if (e.mod && attiva(S, "mod_" + e.id)) return { s: "corretta", da: "mod_" + e.id };
  return { s: "vigore" };
}
/** La legge vera di cui parla una scheda, se ce n'è una: quella che cancella, corregge o sostituisce. */
export const riguarda = (id: string): Ereditata[] => (id.startsWith("no_") ? [EREDITA_ID[id.slice(3)]!] : id.startsWith("mod_") ? [EREDITA_ID[id.slice(4)]!] : EREDITATE.filter((e) => e.sostituita?.includes(id)));
export interface Trovata { id: string; nome: string; gov: string; anno?: number; vicina: number; reale: boolean }
/** Tutto quello che è in vigore e non è tuo, dalla legge più lontana dalle tue idee alla più vicina. */
export function trovate(S: Stato): Trovata[] {
  const pos = S.partiti[S.io.partito]!.pos;
  const vere = EREDITATE.filter((e) => sorte(S, e).s == "vigore").map((e) => ({ id: e.id, nome: e.nome, gov: e.gov, anno: e.anno, vicina: vicinanza(pos, e.assi), reale: true }));
  const altre = S.vigore.filter((v) => v.autore != "io").map((v) => ({ id: v.legge, nome: LEGGI[v.legge]!.nome, gov: v.gov ?? "precedente", vicina: vicinanza(pos, LEGGI[v.legge]!.assi), reale: false }));
  return [...vere, ...altre].sort((a, b) => a.vicina - b.vicina);
}
/** Una proposta su una legge vera ha senso solo finché quella legge esiste. */
export function superata(S: Stato, id: string): string {
  if (!id.startsWith("no_") && !id.startsWith("mod_")) return "";
  const x = sorte(S, riguarda(id)[0]!);
  return x.s == "sostituita" ? `Quella legge non c’è più: l’ha sostituita «${LEGGI[x.da!]!.nome}»` : id.startsWith("mod_") && x.s == "cancellata" ? "Quella legge è già stata cancellata" : "";
}
