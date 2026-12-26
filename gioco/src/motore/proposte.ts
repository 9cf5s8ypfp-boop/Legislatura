/* Dal problema a tre proposte pronte: una prudente, una di compromesso, una radicale. Ognuna è una legge del catalogo già scritta: intensità, strumento e chi paga si possono cambiare dopo. */
import { ELENCO, LEGGI } from "../contenuti/leggi";
import { VOCI } from "../contenuti/paese";
import { soci } from "./agenda";
import { tra } from "./caso";
import { nuovoIter } from "./iter";
import { conto, gradimento, impedimento, mancanti } from "./leggi";
import { consigliaCopertura, urgenza, vieAmmesse } from "./leggi";
import { FORZE } from "./paese";
import { accordo, passera } from "./parlamento";
import type { Area, Forza, Iter, Legge, Partito, Stato, Voce } from "./tipi";

export type Tono = "prudente" | "compromesso" | "radicale";
export interface Proposta { tono: Tono; it: Iter; L: Legge; /** possibilità di passare oggi */ p: number; /** quanto è vicina alle idee del tuo partito */ mia: number; /** chi la vuole e chi no, tra quelli che contano */ con: Partito[]; contro: Partito[]; effetto: number }
export const PROBLEMI = 4;
/** Quanto brucia un problema: quanto è peggiorato, e quanto sta male. */
export const brucia = (S: Stato, k: Voce) => (S.abitudine[k] - S.voci[k]) * 1.4 + Math.max(0, 50 - S.voci[k]) * 0.35 + (S.partiti[S.io.partito]!.temi.includes(k) ? 1.5 : 0);
export const problemi = (S: Stato): Voce[] => (Object.keys(VOCI) as Voce[]).filter((k) => ELENCO.some((L) => (L.effetti[k] ?? 0) > 2)).sort((a, b) => brucia(S, b) - brucia(S, a)).slice(0, PROBLEMI);
/** Il decreto solo quando l'urgenza regge; una riforma grande si scrive meglio con una delega. */
const strumento = (S: Stato, L: Legge) => { const v = vieAmmesse(L, false, S.ruolo == "governo"); return v.includes("decreto") && urgenza(S, L) > 52 && S.poteri.quirinale > 45 ? "decreto" as const : L.taglia == 3 && v.includes("delega") ? "delega" as const : v[0]!; };
export function bozza(S: Stato, id: string, forza: Forza): Iter { const L = LEGGI[id]!; return nuovoIter(S, id, { forza, via: strumento(S, L), copertura: consigliaCopertura(S, id, forza) }); }
export function treProposte(S: Stato, voce?: Voce, aree?: Area[]): Proposta[] {
  const io = S.partiti[S.io.partito]!, amici = soci(S).filter((p) => p.camera > 0), giudici = amici.length ? amici : Object.values(S.partiti).filter((p) => p != io && p.camera > 8);
  const utile = (L: Legge) => (voce ? (L.effetti[voce] ?? 0) : Object.entries(L.effetti).reduce((t, [k, v]) => t + v! * tra((52 - S.voci[k as Voce]) * 0.05, 0.1, 1.2), 0)), pro = (L: Legge, f: Forza) => accordo(io, L, { forza: f, resto: 1 });
  const base = ELENCO.filter((L) => !L.svolta && !L.sistema && (voce ? (L.effetti[voce] ?? 0) > 1 : !aree || aree.includes(L.area)) && !io.idea.mai.includes(L.id) && !impedimento(S, L.id)).map((L) => ({ L, u: utile(L), a: pro(L, "piena") })).filter((x) => x.a > -1.2);
  const preso = new Set<string>(), o: Proposta[] = [];
  const scegli = (tono: Tono, forza: Forza, rapido: (x: (typeof base)[0]) => number, fino: (x: (typeof base)[0], it: Iter, p: number) => number) => {
    const l = base.filter((x) => !preso.has(x.L.id)), cerca = l.length ? l : base; let m: { v: number; it: Iter; p: number; x: (typeof base)[0] } | undefined;
    for (const x of [...cerca].sort((a, b) => rapido(b) - rapido(a)).slice(0, 9)) { const it = bozza(S, x.L.id, forza), p = passera(S, it), v = fino(x, it, p); if (!m || v > m.v) m = { v, it, p, x }; } if (!m) return; const L = m.x.L; preso.add(L.id);
    const umori = giudici.map((q) => ({ q, a: accordo(q, L, m!.it) })); o.push({ tono, it: m.it, L, p: m.p, mia: pro(L, forza), effetto: m.x.u * FORZE[forza].effetto, con: umori.filter((y) => y.a > 0.8).sort((a, b) => b.a - a.a).map((y) => y.q), contro: umori.filter((y) => y.a < -0.8).sort((a, b) => a.a - b.a).map((y) => y.q) });
  };
  const utili = (x: (typeof base)[0]) => Math.min(8, x.u);
  /* la radicale si sceglie per prima: è la legge in cui il partito crede di più */
  scegli("radicale", "radicale", (x) => x.a * 1.6 + utili(x) * 0.35 + x.L.taglia * 0.8 + (io.idea.vuole.includes(x.L.id) ? 2 : 0), (x) => x.a * 1.6 + utili(x) * 0.45 + x.L.taglia * 0.9);
  const largo = (L: Legge) => Math.min(...(giudici.length ? giudici : [io]).map((q) => accordo(q, L, { forza: "piena", resto: 1 })));
  scegli("compromesso", "piena", (x) => tra(largo(x.L), -4, 1.5) * 1.1 + tra(x.a, -2, 1.5) + utili(x) * 0.35 + gradimento(x.L) * 0.5, (x, it, p) => p * 4 + utili(x) * 0.4 + tra(x.a, -2, 1.5) - mancanti(S, it).length * 0.3);
  scegli("prudente", "prudente", (x) => -Math.max(0, x.L.costo) * 0.25 - x.L.taglia * 0.9 + utili(x) * 0.3 + tra(x.a, -2, 1) + gradimento(x.L) * 0.4 - x.L.pre.length * 0.3, (x, it, p) => p * 3 - conto(S, it).resto * 0.35 + utili(x) * 0.25 + tra(x.a, -2, 1) * 0.6 - mancanti(S, it).length * 0.4);
  return (["prudente", "compromesso", "radicale"] as Tono[]).flatMap((t) => o.filter((x) => x.tono == t));
}
