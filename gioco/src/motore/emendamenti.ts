/* Gli emendamenti: nascono dalle idee. Chi è d'accordo con una legge la vuole più forte, chi è lontano la vuole più debole,
   chi difende un gruppo chiede di risparmiarlo. Un alleato non fa mai ostruzionismo a ciò in cui crede. */
import { LEGGI } from "../contenuti/leggi";
import { GRUPPI, VOCI } from "../contenuti/paese";
import { affinita } from "./elezioni";
import { accordo, perche, vicinanza } from "./parlamento";
import { caso, pescaPesata, tra } from "./caso";
import { consigliaCopertura, conto } from "./leggi";
import type { Copertura, Emendamento, Gruppo, Iter, Partito, Stato, Voce } from "./tipi";

function proposta(S: Stato, p: Partito, it: Iter): (Emendamento & { forza: number }) | null {
  const L = LEGGI[it.legge]!, a = accordo(p, L, it);
  if (it.copertura != "deficit" && conto(S, it).resto > 0.4) {
    const c = { tagli: 5, imposte: -4, patrimoni: -8, fondi: 0 }[it.copertura]; const v = vicinanza(p.pos, { e: c });
    if (it.copertura != "fondi" && v < -0.9) { const nuova: Copertura = p.pos.e < -2 ? "patrimoni" : p.pos.e > 2 ? "tagli" : "fondi"; if (nuova != it.copertura) return { partito: p.id, tipo: "copertura", copertura: nuova, forza: 1.6, testo: nuova == "patrimoni" ? "La paghino patrimoni e grandi profitti, non i servizi." : nuova == "tagli" ? "Niente tasse nuove: si taglino i ministeri." : "Si usino i fondi europei.", perche: perche(p, { e: c }, true) }; }
  }
  const male = (Object.entries(L.gruppi) as [Gruppo, number][]).filter(([g, v]) => v < -1.5 && !it.esenti.includes(g) && affinita(p.pos, GRUPPI[g].pos) > -0.32).sort((x, y) => x[1] - y[1])[0];
  if (male && a < 2.2) return { partito: p.id, tipo: "esenta", gruppo: male[0], forza: 1.2, testo: `Un’esenzione per: ${GRUPPI[male[0]].nome.toLowerCase()}.`, perche: "È una parte importante dei suoi elettori" };
  if (a > 1.6 && it.forza != "radicale") { const v = (Object.keys(L.effetti) as Voce[]).find((k) => L.effetti[k]! > 0 && p.temi.includes(k)); return { partito: p.id, tipo: "alza", forza: 1, testo: v ? `Più risorse e più coraggio su ${VOCI[v].nome.toLowerCase()}.` : "La legge è troppo timida: va rafforzata.", perche: p.idea.vuole.includes(L.id) ? "È una sua battaglia storica" : perche(p, L.assi, false) }; }
  if (a < 0.4 && a > -6) return { partito: p.id, tipo: "attenua", forza: 1.5 - a * 0.2, testo: a < -2 ? "La parte centrale va riscritta, altrimenti voterà contro." : "Va ammorbidita e applicata più lentamente.", perche: p.idea.mai.includes(L.id) ? "Per lui è una linea rossa" : perche(p, L.assi, true) };
  return null;
}
export function scegliEmendamento(S: Stato, it: Iter): Emendamento | undefined {
  const l = S.governo.partiti.filter((p) => p != S.io.partito || S.partiti[p]!.unita < 58).map((p) => proposta(S, S.partiti[p]!, it)).filter((x) => x != null);
  if (!l.length || caso(S) > 0.88) return undefined;
  const x = pescaPesata(S, l.map((e) => [e.forza * (0.4 + (S.partiti[e.partito]!.camera / 60)), e] as const)); if (!x) return undefined;
  const { forza: _, ...e } = x; return e;
}
/** Chi si avvicina e chi si allontana se si accetta. */
export function effettiEmendamento(S: Stato, it: Iter, e: Emendamento, si: boolean): Record<string, number> {
  const o: Record<string, number> = {};
  o[e.partito] = si ? 1.6 : e.tipo == "alza" ? -0.35 : -0.6;
  if (si) for (const p of S.governo.partiti) { if (p == e.partito) continue; const a = accordo(S.partiti[p]!, LEGGI[it.legge]!, it); o[p] = e.tipo == "alza" ? tra(a * 0.3 - 0.3, -1.2, 0.5) : e.tipo == "attenua" ? tra(-a * 0.25, -0.7, 0.5) : 0; }
  return o;
}
export function decidiEmendamento(S: Stato, it: Iter, si: boolean) {
  const e = it.emendamento; if (!e) return;
  for (const [p, v] of Object.entries(effettiEmendamento(S, it, e, si))) it.concessioni[p] = (it.concessioni[p] ?? 0) + v;
  const p = S.partiti[e.partito]; if (p) p.fiducia = tra(p.fiducia + (si ? 3 : e.tipo == "attenua" ? -4 : -2), 0, 98);
  if (si) { if (e.tipo == "alza") it.resto = tra(it.resto + 0.18, 0.4, 1.4); if (e.tipo == "attenua") it.resto = tra(it.resto - 0.24, 0.35, 1.4); if (e.tipo == "copertura" && e.copertura) it.copertura = e.copertura; if (e.tipo == "esenta" && e.gruppo) { it.esenti.push(e.gruppo); it.resto = tra(it.resto - 0.07, 0.35, 1.4); } }
  it.emendamento = undefined;
}
export { consigliaCopertura };
