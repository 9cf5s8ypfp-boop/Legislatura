/* La manovra: una volta l'anno si decide chi riceve e chi paga. Vale dal primo gennaio. */
import { ENTRATE, GRUPPI, SPESE } from "../contenuti/paese";
import { campana, somma, tra } from "./caso";
import { quadro, spreadAtteso, tettoDeficit } from "./conti";
import { vicinanza } from "./parlamento";
import { fatto, media, nota, ricorda } from "./politica";
import { bisogno } from "./paese";
import type { Assi, Gruppo, Partito, Stato, VoceEntrata, VoceSpesa } from "./tipi";

export type Bilancio = NonNullable<Stato["manovra"]>;
export const bilancioDiOggi = (S: Stato): Bilancio => ({ spese: { ...S.conti.spese }, entrate: { ...S.conti.entrate } });
/** Il deficit che uscirebbe da un bilancio, senza una tantum. */
export function prevede(S: Stato, b: Bilancio) {
  const q = quadro(S), ds = somma(Object.keys(b.spese).map((k) => b.spese[k as VoceSpesa] - S.conti.spese[k as VoceSpesa])), de = somma(Object.keys(b.entrate).map((k) => b.entrate[k as VoceEntrata] - S.conti.entrate[k as VoceEntrata]));
  const deficit = q.deficit - S.conti.una + ds - de, pil = S.conti.pil / 100;
  return { deficit, spread: spreadAtteso(S, deficit), nuove: ds * pil, tasse: de * pil, tetto: tettoDeficit(S), stretta: de - ds };
}
export function umoreManovra(S: Stato, p: Partito, b: Bilancio): number {
  let v = 0; const A = (assi: Assi, d: number) => { v += vicinanza(p.pos, Object.fromEntries(Object.entries(assi).map(([a, x]) => [a, x! * Math.sign(d)]))) * Math.min(3, Math.abs(d) / 0.12) * 0.55; };
  for (const k in b.spese) { const d = b.spese[k as VoceSpesa] - S.conti.spese[k as VoceSpesa]; if (Math.abs(d) > 0.02) A(SPESE[k as VoceSpesa].assi, d); }
  for (const k in b.entrate) { const d = b.entrate[k as VoceEntrata] - S.conti.entrate[k as VoceEntrata]; if (Math.abs(d) > 0.02) A(ENTRATE[k as VoceEntrata].assi, d); }
  const def = prevede(S, b).deficit; if (def > tettoDeficit(S)) v -= (def - tettoDeficit(S)) * Math.max(0, p.pos.u) * 0.5; return tra(v, -12, 9);
}
export function gruppiManovra(S: Stato, b: Bilancio): Record<Gruppo, number> {
  const o = {} as Record<Gruppo, number>; for (const g in GRUPPI) { let v = 0; for (const k in b.spese) v += (SPESE[k as VoceSpesa].gruppi[g as Gruppo] ?? 0) * (b.spese[k as VoceSpesa] - S.conti.spese[k as VoceSpesa]); for (const k in b.entrate) v += (ENTRATE[k as VoceEntrata].gruppi[g as Gruppo] ?? 0) * (b.entrate[k as VoceEntrata] - S.conti.entrate[k as VoceEntrata]); o[g as Gruppo] = v * 1.3; } return o;
}
export function presenta(S: Stato, b: Bilancio): string {
  S.manovra = b; const p = prevede(S, b); let peggiore: Partito | undefined, m = 0;
  for (const id of S.governo.partiti) { const x = S.partiti[id]!; const v = umoreManovra(S, x, b); if (id == S.io.partito) x.unita = tra(x.unita + v * 0.5, 20, 96); else x.fiducia = tra(x.fiducia + v, 2, 98); if (v < m && id != S.io.partito) { m = v; peggiore = x; } }
  if (p.deficit > p.tetto) { S.poteri.bruxelles = tra(S.poteri.bruxelles - (p.deficit - p.tetto) * 9 - 2, 3, 97); S.conti.spread += (p.deficit - p.tetto) * 14; }
  fatto(S, "manovra", 7, { def: p.deficit.toFixed(1).replace(".", ","), mld: Math.abs(Math.round(p.nuove)), verso: p.nuove >= 0 ? "in più" : "in meno", nodo: "deficit" }); nota(S, `Manovra: deficit previsto ${p.deficit.toFixed(1).replace(".", ",")}%.`);
  return p.deficit > p.tetto ? `Il deficit previsto supera il limite: Bruxelles scriverà una lettera.${peggiore ? ` ${peggiore.nome} protesta.` : ""}` : `La manovra parte per il Parlamento.${peggiore ? ` ${peggiore.nome} chiederà modifiche.` : ""}`;
}
/** Gennaio: la manovra diventa legge. Gli alleati scontenti la fanno costare di più. */
export function entraManovra(S: Stato) {
  const C = S.conti, b = S.manovra; C.una = 0; if (!b) return; const prima = prevede(S, b);
  const scontenti = S.governo.partiti.filter((p) => p != S.io.partito && S.partiti[p]!.fiducia < 42).length, extra = S.ruolo == "governo" ? scontenti * 0.07 : 0;
  C.spese = b.spese; C.entrate = b.entrate; C.spese.alt += extra * 0.5; C.una += extra * 0.5; C.impulso += tra(-prima.stretta, -2, 2) * 0.6; S.manovra = null;
  if (extra) fatto(S, "emendamenti_manovra", 5, { mld: ((extra * C.pil) / 100).toFixed(1).replace(".", ",") });
}
/** La manovra di un governo guidato da altri: segue le sue idee, poi i conti. */
export function manovraAltrui(S: Stato) {
  const b = bilancioDiOggi(S), pos = media(S, S.governo.partiti), t = tettoDeficit(S), voto = S.scadenza - S.mese < 16;
  const verso = tra(-pos.e / 8, -1, 1); b.spese.san += (bisogno(S, "san") - b.spese.san) * 0.6 + verso * 0.1; b.spese.wel += verso * 0.13; b.spese.scu += verso * 0.05; b.entrate.societa -= pos.e > 2 ? 0.1 : -0.05; b.entrate.irpef -= pos.e > 2 ? 0.14 : 0; b.spese.dif += pos.d * 0.012; b.spese.sic += pos.s * 0.008;
  for (const k in b.spese) b.spese[k as VoceSpesa] += campana(S) * 0.03;
  let ecc = prevede(S, b).deficit - (t + (voto ? 0.4 : 0.05)); if (ecc > 0) { ecc = Math.min(ecc, 0.9); if (pos.e > 0) { b.spese.alt -= ecc * 0.35; b.spese.san -= ecc * 0.2; b.spese.wel -= ecc * 0.35; b.entrate.iva += ecc * 0.1; } else { b.entrate.patrimoni += ecc * 0.35; b.entrate.irpef += ecc * 0.25; b.spese.alt -= ecc * 0.4; } }
  S.manovra = b; fatto(S, "manovra", 6, { def: prevede(S, b).deficit.toFixed(1).replace(".", ","), mld: Math.abs(Math.round(prevede(S, b).nuove)), verso: prevede(S, b).nuove >= 0 ? "in più" : "in meno", nodo: "deficit" });
  for (const [g, v] of Object.entries(gruppiManovra(S, b))) if (v < -1) ricorda(S, g as Gruppo, v, "La manovra");
}
