/* Che cosa cambia con un ministro invece di un altro: esperienza, idee del suo partito, fiducia dei mercati. */
import { POTERI } from "../contenuti/paese";
import type { Area, Asse, Ministro, Potere, Stato } from "./tipi";
import { spingi } from "./rete";
import { tra } from "./caso";

/** Per ogni ministero, l'asse che conta e chi si rallegra quando il ministro sta dalla parte positiva di quell'asse. */
const LETTURA: Partial<Record<Area, [Asse, Partial<Record<Potere, number>>]>> = {
  conti: ["e", { patrimoni: 5, imprese: 4, sindacati: -5 }], lavoro: ["e", { sindacati: -8, imprese: 6 }], sanita: ["e", { sindacati: -4, patrimoni: 3 }],
  scuola: ["s", { movimenti: -6, chiesa: 4 }], sicurezza: ["s", { movimenti: -6, magistratura: -5, regioni: 3 }], energia: ["a", { movimenti: 6, imprese: -5 }],
  imprese: ["e", { imprese: 7, sindacati: -5 }], casa: ["e", { patrimoni: 5, movimenti: -5 }], famiglia: ["s", { chiesa: 6, movimenti: -6 }],
  difesa: ["u", { bruxelles: 5, quirinale: 4 }], europa: ["u", { bruxelles: 8, quirinale: 3 }], istituzioni: ["u", { quirinale: 6, regioni: -3 }],
};
const PRIMA = /ministr|sottosegretar|president|sindac|assessor|economist|professor|rettor|ragioniere|direttor|ambasciator|general|prefett|magistrat/i;
export interface PesoMinistro { uffici: number; poteri: Partial<Record<Potere, number>>; spread: number }
export const esperto = (m: Pick<Ministro, "ruolo">) => PRIMA.test(m.ruolo);
/** Quanto spinge gli uffici: competenza nella materia ed esperienza di governo. */
export const spintaUffici = (m: Pick<Ministro, "adatto" | "ruolo">) => (m.adatto ? 4 : -7) + (esperto(m) ? 5 : 0);
export function pesoMinistro(S: Stato, a: Area, m: Ministro): PesoMinistro {
  const p = S.partiti[m.partito], o: PesoMinistro = { uffici: spintaUffici(m), poteri: {}, spread: 0 }, l = LETTURA[a];
  if (p && l) for (const k in l[1]) { const v = Math.round((l[1][k as Potere]! * p.pos[l[0]]) / 8); if (Math.abs(v) >= 1) o.poteri[k as Potere] = v; }
  if (a == "conti") o.spread = !p ? -14 : (p.antisistema ? 22 : p.pos.u < -6 || p.pos.e < -6 ? 11 : p.pos.u > 5 && p.pos.e > 0 ? -5 : 0) - (esperto(m) && m.adatto ? 7 : 0);
  if (a == "europa" && p && p.pos.u < -3) o.spread = 6;
  return o;
}
export function giura(S: Stato, a: Area, m: Ministro) {
  const x = pesoMinistro(S, a, m); if (x.spread) S.conti.spread = Math.max(20, S.conti.spread + x.spread);
  for (const k in x.poteri) { const v = x.poteri[k as Potere]!; S.poteri[k as Potere] = tra(S.poteri[k as Potere] + v * 0.6, 3, 97); spingi(S, k as Potere, v * 0.4); }
}
/** In parole, per chi sceglie. */
export function frasiMinistro(S: Stato, a: Area, m: Ministro): { bene: boolean; t: string }[] {
  const x = pesoMinistro(S, a, m), o: { bene: boolean; t: string }[] = [];
  o.push(x.uffici >= 7 ? { bene: true, t: "Uffici molto più rapidi" } : x.uffici > 0 ? { bene: true, t: "Conosce la materia" } : { bene: false, t: "Uffici più lenti" });
  if (x.spread) o.push({ bene: x.spread < 0, t: x.spread < 0 ? "mercati più calmi" : "mercati nervosi" });
  for (const [k, v] of Object.entries(x.poteri).sort((p, q) => Math.abs(q[1]!) - Math.abs(p[1]!)).slice(0, 2)) o.push({ bene: v! > 0, t: `${POTERI[k as Potere].nome} ${v! > 0 ? "+" : "−"}${Math.abs(v!)}` });
  return o;
}
