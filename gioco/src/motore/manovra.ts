/* La manovra: una volta l'anno si decide chi riceve e chi paga. Vale dal primo gennaio. */
import { aiuta } from "./agenda";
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
/** Le spese che crescono da sole: ospedali, contratti, impegni già firmati. Ogni autunno si parte un po' più in salita. */
export function spinteObbligate(S: Stato) { const C = S.conti; C.spese.san += 0.045; C.spese.alt += 0.04; C.spese.dif += 0.02; C.spese.wel += 0.015; }
export interface Richiesta { id: string; chi: string; partito?: string; voce: VoceSpesa | VoceEntrata; spesa: boolean; d: number; perche: string }
/** Chi bussa alla porta prima della manovra. Accontentare tutti non si può: ogni sì è una spesa o un'entrata in meno. */
export function richieste(S: Stato): Richiesta[] {
  const o: Richiesta[] = [], prese = new Set<string>();
  const l = S.governo.partiti.filter((p) => p != S.io.partito && S.partiti[p]!.camera > 5).map((p) => S.partiti[p]!).sort((a, b) => a.fiducia - b.fiducia).slice(0, 2);
  for (const p of l) {
    const c = [...Object.keys(SPESE).map((k) => ({ k, sp: true, d: 0.13, v: vicinanza(p.pos, SPESE[k as VoceSpesa].assi) + p.temi.reduce((t, x) => t + (SPESE[k as VoceSpesa].voci[x] ?? 0), 0) * 0.35 })), ...Object.keys(ENTRATE).map((k) => ({ k, sp: false, d: -0.13, v: vicinanza(p.pos, Object.fromEntries(Object.entries(ENTRATE[k as VoceEntrata].assi).map(([a, x]) => [a, -x!]))) }))].filter((x) => !prese.has(x.k)).sort((a, b) => b.v - a.v), x = c[Math.abs(Math.floor(S.mese / 12)) % 2]!;
    prese.add(x.k); o.push({ id: p.id, chi: p.nome, partito: p.id, voce: x.k as VoceSpesa, spesa: x.sp, d: x.d, perche: x.sp ? `Più soldi: ${SPESE[x.k as VoceSpesa].nome.toLowerCase()}` : `Meno tasse: ${ENTRATE[x.k as VoceEntrata].nome.toLowerCase()}` });
  }
  const g = (Object.keys(SPESE) as VoceSpesa[]).filter((k) => !prese.has(k)).map((k) => ({ k, v: (bisogno(S, k) - S.conti.spese[k]) * 8 + Object.keys(SPESE[k].voci).reduce((t, x) => t + Math.max(0, 48 - S.voci[x as keyof typeof S.voci]) * 0.05, 0) })).sort((a, b) => b.v - a.v)[0];
  if (g) o.push({ id: "paese", chi: ({ san: "I medici degli ospedali", scu: "Insegnanti e rettori", pen: "I pensionati", wel: "Le associazioni delle famiglie", inv: "I sindaci", dif: "Gli alleati della Nato", sic: "Polizia e tribunali", imp: "Gli imprenditori", alt: "I dipendenti dei ministeri" } as Record<VoceSpesa, string>)[g.k], voce: g.k, spesa: true, d: 0.12, perche: `Più soldi: ${SPESE[g.k].nome.toLowerCase()}` });
  return o;
}
export const accolta = (S: Stato, b: Bilancio, r: Richiesta) => (r.spesa ? b.spese[r.voce as VoceSpesa] - S.conti.spese[r.voce as VoceSpesa] : b.entrate[r.voce as VoceEntrata] - S.conti.entrate[r.voce as VoceEntrata]) * Math.sign(r.d) >= Math.abs(r.d) * 0.7;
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
  for (const r of richieste(S)) { const si = accolta(S, b, r), x = r.partito ? S.partiti[r.partito] : undefined; if (x) { x.fiducia = tra(x.fiducia + (si ? 4 : -5), 2, 98); if (si) aiuta(S, x.id, "la richiesta nella manovra"); } else for (const g in SPESE[r.voce as VoceSpesa].gruppi) if (SPESE[r.voce as VoceSpesa].gruppi[g as Gruppo]! > 1) ricorda(S, g as Gruppo, si ? 1.6 : -2, si ? "Ascoltati nella manovra" : "Ignorati nella manovra"); }
  S.manovra = b; const p = prevede(S, b); let peggiore: Partito | undefined, m = 0;
  for (const id of S.governo.partiti) { const x = S.partiti[id]!; const v = umoreManovra(S, x, b); if (id == S.io.partito) x.unita = tra(x.unita + v * 0.5, 20, 96); else x.fiducia = tra(x.fiducia + v, 2, 98); if (v < m && id != S.io.partito) { m = v; peggiore = x; } }
  if (p.deficit > p.tetto) { S.poteri.bruxelles = tra(S.poteri.bruxelles - (p.deficit - p.tetto) * 9 - 2, 3, 97); S.conti.spread += (p.deficit - p.tetto) * 14; }
  fatto(S, Math.abs(p.nuove) < 0.5 ? "manovra_ferma" : "manovra", 7, { def: p.deficit.toFixed(1).replace(".", ","), mld: Math.abs(Math.round(p.nuove)), verso: p.nuove >= 0 ? "in più" : "in meno", nodo: "deficit" }); nota(S, `Manovra: deficit previsto ${p.deficit.toFixed(1).replace(".", ",")}%.`);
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
  S.manovra = b; fatto(S, Math.abs(prevede(S, b).nuove) < 0.5 ? "manovra_ferma" : "manovra", 6, { def: prevede(S, b).deficit.toFixed(1).replace(".", ","), mld: Math.abs(Math.round(prevede(S, b).nuove)), verso: prevede(S, b).nuove >= 0 ? "in più" : "in meno", nodo: "deficit" });
  for (const [g, v] of Object.entries(gruppiManovra(S, b))) if (v < -1) ricorda(S, g as Gruppo, v, "La manovra");
}
