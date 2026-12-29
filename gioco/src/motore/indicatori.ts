/* I sei indicatori che restano sempre in alto: quanto valgono, di quanto si sono mossi, perché, e come cambierebbero con una legge. */
import { LEGGI } from "../contenuti/leggi";
import { FORZE, effettoCrescita } from "./paese";
import { muoviConti, quadro } from "./conti";
import { blocchi, intenzioni } from "./elezioni";
import { causeGruppo, muoviGiudizi } from "./giudizio";
import { GRUPPI } from "../contenuti/paese";
import { attua, entraInVigore } from "./leggi";
import { cause, muoviRete, type Causa } from "./rete";
import type { Gruppo, Iter, Nodo, Stato } from "./tipi";

export type Indicatore = "pil" | "lavoro" | "prezzi" | "debito" | "spread" | "voti";
export const INDICATORI: Record<Indicatore, { nome: string; corto: string; /** 1 se salire è un bene */ bene: 1 | -1; decimali: 0 | 1; unita: string; cosa: string; nodo?: Nodo }> = {
  pil: { nome: "PIL", corto: "PIL", bene: 1, decimali: 1, unita: "%", cosa: "Quanto cresce in un anno la ricchezza prodotta in Italia.", nodo: "crescita" },
  lavoro: { nome: "Disoccupazione", corto: "Disocc.", bene: -1, decimali: 1, unita: "%", cosa: "Quante persone cercano lavoro e non lo trovano.", nodo: "lavoro" },
  prezzi: { nome: "Inflazione", corto: "Inflaz.", bene: -1, decimali: 1, unita: "%", cosa: "Di quanto salgono i prezzi in un anno.", nodo: "prezzi" },
  debito: { nome: "Debito", corto: "Debito", bene: -1, decimali: 0, unita: "%", cosa: "Quanto deve lo Stato, rispetto al Pil di un anno." },
  spread: { nome: "Spread", corto: "Spread", bene: -1, decimali: 0, unita: "", cosa: "Quanto paga in più l’Italia della Germania per farsi prestare denaro, in centesimi di punto.", nodo: "spread" },
  voti: { nome: "Voti", corto: "Voti", bene: 1, decimali: 0, unita: "%", cosa: "Quanto prendereste se si votasse oggi, tu e i tuoi alleati." },
};
export const ORDINE_IND = Object.keys(INDICATORI) as Indicatore[];
export type Valori = Record<Indicatore, number>;
const mieiPartiti = (S: Stato) => { const io = S.partiti[S.io.partito]!; return io.polo ? Object.values(S.partiti).filter((p) => p.polo == io.polo).map((p) => p.id) : [io.id]; };
const sommaVoti = (S: Stato, q: Record<string, number>) => mieiPartiti(S).reduce((a, p) => a + (q[p] ?? 0), 0);
export function valori(S: Stato): Valori {
  const C = S.conti, q = intenzioni(S), b = blocchi(S, q, true).find((x) => x.partiti.includes(S.io.partito)); return { pil: C.crescita, lavoro: C.disoccupazione, prezzi: C.inflazione, debito: (C.debito / C.pil) * 100, spread: C.spread, voti: b?.voti ?? sommaVoti(S, q) };
}
/** Com'erano alla fine del mese scorso, dalla storia della partita. */
export function valoriPrima(S: Stato): Partial<Valori> {
  const x = S.storia.at(-1)?.m == S.mese ? S.storia.at(-2) : S.storia.at(-1); return x ? { pil: x.g, lavoro: x.l, prezzi: x.i, debito: x.d, spread: x.s, voti: sommaVoti(S, x.q) } : {};
}
export const arrotonda = (k: Indicatore, v: number) => { const d = INDICATORI[k].decimali ? 10 : 1; return Math.round(v * d) / d + 0; };
/** La differenza come la vede chi legge i numeri arrotondati: se i due numeri mostrati sono uguali, è zero. */
export const differenza = (k: Indicatore, ora: number, prima?: number) => (prima === undefined ? 0 : arrotonda(k, arrotonda(k, ora) - arrotonda(k, prima)));
export function serie(S: Stato, k: Indicatore): { m: number; v: number }[] {
  return S.storia.slice(-13).map((x) => ({ m: x.m, v: k == "pil" ? x.g : k == "lavoro" ? x.l : k == "prezzi" ? x.i : k == "debito" ? x.d : k == "spread" ? x.s : sommaVoti(S, x.q) })).filter((x): x is { m: number; v: number } => x.v !== undefined);
}
/** Che cosa lo spinge oggi, già tradotto nell'unità dell'indicatore. Segno: più alza, meno abbassa. */
export function motivi(S: Stato, k: Indicatore): Causa[] {
  const C = S.conti, q = quadro(S), l: Causa[] = [], metti = (nome: string, v: number, perche: string, nodo?: Nodo) => { if (Math.abs(v) > 0.02) l.push({ nome, v, perche, nodo }); }, rete = (n: Nodo, f: number) => { for (const c of cause(S, n)) l.push({ ...c, v: c.v * f }); };
  if (k == "pil") { rete("crescita", 1 / 11); for (const x of S.vigore) { const L = LEGGI[x.legge]!; metti(L.nome, effettoCrescita(x), (L.crescita ?? 0) > 0 && effettoCrescita(x) < 0 ? "applicata male, spreca risorse" : effettoCrescita(x) < 0 ? "la legge frena investimenti e lavoro" : "la legge muove investimenti e lavoro"); } metti("La spinta dell’ultima manovra", C.impulso * 0.6, C.impulso > 0 ? "lo Stato spende più di prima" : "lo Stato spende meno di prima"); metti("Spread alto", -Math.max(0, C.spread - 220) * 0.004, "il credito costa di più", "spread"); }
  if (k == "lavoro") rete("lavoro", -1 / 7);
  if (k == "prezzi") { rete("prezzi", 1 / 8); metti("Iva", (C.entrate.iva - 7.1) * 1.2, C.entrate.iva > 7.1 ? "è più alta e passa sui prezzi" : "è più bassa"); metti("La spinta dell’ultima manovra", C.impulso * 0.25, C.impulso > 0 ? "più denaro in giro" : "meno denaro in giro"); }
  if (k == "debito") { metti("Deficit dello Stato", q.deficit - q.interessi, q.deficit > q.interessi ? "si spende più di quanto si incassa, interessi esclusi" : "si incassa più di quanto si spende, interessi esclusi"); metti("Interessi sul debito vecchio", q.interessi, "si pagano a chi ha prestato denaro allo Stato", "spread"); metti("Crescita e prezzi", (-(C.crescita + C.inflazione * 0.9) / 100) * q.debito, "il Pil sale e lo stesso debito pesa di meno", "crescita"); }
  if (k == "spread") { rete("spread", 3.4); metti("Debito", q.debito > 138 ? (q.debito - 138) * 1.5 + Math.max(0, q.debito - 145) * 2.4 : (q.debito - 138) * 0.8, q.debito > 138 ? "più alto che all’inizio" : "più basso che all’inizio"); metti("Deficit oltre il 3%", Math.max(0, q.deficit - 3) * 24 + Math.max(0, q.deficit - 4) * 30, "chi presta chiede di più"); metti("Procedura europea", C.procedura * 22, "Bruxelles segue i conti da vicino", "bruxelles"); }
  if (k == "voti") { const t: Record<string, Causa> = {}, verso = S.governo.partiti.includes(S.io.partito) ? 1 : -1; for (const g in GRUPPI) for (const c of causeGruppo(S, g as Gruppo)) { const x = (t[c.nome] ??= { ...c, v: 0 }); x.v += c.v * GRUPPI[g as Gruppo].peso * 0.3 * verso; } l.push(...Object.values(t)); }
  return l.filter((x) => Math.abs(x.v) >= (k == "spread" ? 0.5 : 0.03)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
/** Come starebbero gli indicatori tra un anno se la legge passasse oggi, rispetto a un anno senza. Stessa sorte nei due casi: la differenza è solo la legge. */
export function sePassa(S: Stato, it: Iter): Partial<Valori> {
  const A = structuredClone(S), B = structuredClone(S); entraInVigore(B, structuredClone(it)); const caso = A.caso;
  for (const X of [A, B]) for (let i = 1; i <= 12; i++) { X.mese++; X.caso = (caso + i * 7919) | 0; muoviRete(X); X.caso = (caso + i * 104729) | 0; muoviConti(X); attua(X); X.caso = (caso + i * 1299709) | 0; muoviGiudizi(X); }
  const a = valori(A), b = valori(B), o: Partial<Valori> = {}; for (const k of ORDINE_IND) o[k] = arrotonda(k, b[k] - a[k]); return o;
}
