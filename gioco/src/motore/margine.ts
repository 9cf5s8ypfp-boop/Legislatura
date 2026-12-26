/* Il margine dell'anno: quanti miliardi nuovi si possono spendere senza che nessuno presenti il conto.
   Si apre a gennaio e alla nascita di ogni governo. Lo consumano le leggi, gli alleati e i ministri. */
import { LEGGI } from "../contenuti/leggi";
import { MINISTERI, VOCI } from "../contenuti/paese";
import { aiuta } from "./agenda";
import { tra } from "./caso";
import { quadro, tettoDeficit } from "./conti";
import { nota, fatto, ricorda } from "./politica";
import { spingi } from "./rete";
import { nelGoverno } from "./ruolo";
import type { Gruppo, InVigore, Iter, Margine, Stato, Voce } from "./tipi";

const anno = (S: Stato) => Math.floor(S.mese / 12);
export interface PezzoMargine { nome: string; v: number }
/** Da che cosa nasce il margine: crescita, deficit, Europa, mercati. */
export function pezziMargine(S: Stato): PezzoMargine[] {
  const C = S.conti, q = quadro(S), k = C.pil / 2330, spazio = tettoDeficit(S) - q.deficit;
  return [
    { nome: "Entrate che crescono da sole", v: 2 * k },
    { nome: C.crescita >= 0 ? "Crescita" : "Recessione", v: C.crescita * 1.8 * k },
    { nome: spazio >= 0 ? "Deficit sotto il limite" : "Deficit oltre il limite", v: tra(spazio * 3.5, -5, 5) * k },
    { nome: C.procedura ? "Procedura europea" : S.poteri.bruxelles >= 50 ? "Fiducia di Bruxelles" : "Sospetti di Bruxelles", v: ((S.poteri.bruxelles - 50) * 0.04 - C.procedura * 1.2) * k },
    { nome: C.spread > 140 ? "Mercati nervosi" : "Mercati tranquilli", v: tra((140 - C.spread) * 0.018, -3, 0.9) * k },
  ].filter((x) => Math.abs(x.v) >= 0.05);
}
/** Chi mette le mani avanti sullo stesso denaro: due alleati, e il ministro del tema più in difficoltà. */
function chieste(S: Stato, tot: number): Margine["chieste"] {
  if (S.ruolo != "governo" || S.governo.tecnico || tot < 1.5) return []; const o: Margine["chieste"] = [], temi = new Set<Voce>(["dialogo", "fiducia"]); /* questi non si comprano */
  const soci = S.governo.partiti.filter((p) => p != S.io.partito && (S.partiti[p]?.camera ?? 0) > 5).map((p) => S.partiti[p]!).sort((a, b) => a.fiducia - b.fiducia).slice(0, 2);
  for (const p of soci) { const voce = [...p.temi].filter((k) => !temi.has(k)).sort((a, b) => S.voci[a] - S.voci[b])[0]; if (!voce) continue; temi.add(voce); o.push({ id: p.id, chi: p.nome, partito: p.id, voce, mld: Math.round(tra(tot * (0.14 + Math.min(120, p.camera) / 900), 0.4, 2.2) * 10) / 10 }); }
  const area = MINISTERI.map(([a]) => a).filter((a) => S.ministri[a] && Object.keys(VOCI).some((k) => VOCI[k as Voce].area == a && !temi.has(k as Voce))).map((a) => ({ a, k: (Object.keys(VOCI) as Voce[]).filter((k) => VOCI[k].area == a && !temi.has(k)).sort((x, y) => S.voci[x] - S.voci[y])[0]! })).sort((x, y) => S.voci[x.k] - S.voci[y.k])[0];
  if (area) o.push({ id: "min:" + area.a, chi: S.ministri[area.a]!.nome, voce: area.k, mld: Math.round(tra(tot * 0.2, 0.4, 1.8) * 10) / 10 });
  return o;
}
function calcola(S: Stato): Margine {
  const m = ((S.mese % 12) + 12) % 12, tot = tra(pezziMargine(S).reduce((t, x) => t + x.v, 0), 0, 14 * (S.conti.pil / 2330)) * tra((12 - m) / 12, 0.35, 1), t = Math.round(tot * 10) / 10;
  return { anno: anno(S), gov: S.governo.nome, tot: t, usati: 0, chieste: chieste(S, t) };
}
const attuale = (S: Stato) => !!S.margine && S.margine.anno == anno(S) && S.margine.gov == S.governo.nome;
/** Il margine di quest'anno, anche in una partita cominciata prima che esistesse. */
export const margine = (S: Stato): Margine => (attuale(S) ? S.margine! : calcola(S));
/** Quanto si può ancora impegnare: le leggi già in Parlamento tengono da parte i loro soldi. */
export const libero = (S: Stato, legge = "") => { const M = margine(S); return Math.max(0, M.tot - M.usati - S.iter.filter((i) => i.legge != legge && !i.abroga && i.fase != "cantiere").reduce((t, i) => t + (S.vigore.some((v) => v.legge == i.legge) ? 0 : (i.margine ?? 0)), 0)); };
/** Il margine lo gestisce chi governa: una proposta di minoranza deve trovare i soldi altrove. */
export const usaMargine = (S: Stato, autore: Iter["autore"] = "io") => autore == "governo" || nelGoverno(S);
/** Ogni mese: apre il margine se è cambiato l'anno o il governo. Chi non ha avuto risposta se ne ricorda. */
export function apriMargine(S: Stato) {
  if (attuale(S)) return;
  if (S.margine?.gov == S.governo.nome && S.ruolo == "governo") for (const c of S.margine.chieste) if (!c.esito && c.partito && S.governo.partiti.includes(c.partito)) S.partiti[c.partito]!.fiducia = tra(S.partiti[c.partito]!.fiducia - 3, 2, 98);
  S.margine = calcola(S);
  if (S.ruolo == "governo") nota(S, S.margine.tot < 1 ? "Quest’anno non c’è un euro in più da spendere." : `Per quest’anno ci sono ${S.margine.tot.toFixed(1).replace(".", ",")} miliardi da spendere.`);
}
const usa = (S: Stato): Margine => { if (!attuale(S)) S.margine = calcola(S); return S.margine!; };
export function concedi(S: Stato, id: string): string {
  const M = usa(S), c = M.chieste.find((x) => x.id == id); if (!c || c.esito || libero(S) < c.mld || (c.partito && !S.partiti[c.partito])) return ""; c.esito = "si"; M.usati += c.mld;
  S.conti.spese.alt += (c.mld / S.conti.pil) * 100; spingi(S, c.voce, 1.2 + c.mld * 0.9);
  if (c.partito && S.partiti[c.partito]) { const p = S.partiti[c.partito]!; p.fiducia = tra(p.fiducia + 5, 0, 98); aiuta(S, p.id, `i soldi per ${VOCI[c.voce].nome.toLowerCase()}`); }
  return `${c.chi} ottiene i soldi per ${VOCI[c.voce].nome.toLowerCase()}.`;
}
export function nega(S: Stato, id: string): string {
  const M = usa(S), c = M.chieste.find((x) => x.id == id); if (!c || c.esito) return ""; c.esito = "no";
  if (c.partito && S.partiti[c.partito]) { const p = S.partiti[c.partito]!; p.fiducia = tra(p.fiducia - 4, 2, 98); } else spingi(S, c.voce, -1);
  return `${c.chi} resta senza soldi.`;
}
/** Una legge che incassa, o una spesa che finisce, allarga il margine dell'anno. */
export function allarga(S: Stato, mld: number) { if (Math.abs(mld) < 0.05) return; const M = usa(S); if (mld > 0) M.tot += Math.min(8, mld * 0.6); else M.usati += Math.min(8, -mld * 0.6); }
export const impegna = (S: Stato, mld: number) => { usa(S).usati += mld; };
/** Una legge che cade restituisce i soldi che aveva preso. */
export function restituisci(S: Stato, v: InVigore) { if (v.daMargine && attuale(S)) S.margine!.usati = Math.max(0, S.margine!.usati - v.daMargine); }
/** Chi paga se ne ricorda: ogni copertura ha le sue vittime. */
export function presentaConto(S: Stato, it: Iter, mld: number) {
  if (mld < 0.2) return; const n = LEGGI[it.legge]!.nome, R = (g: Gruppo, x: number) => ricorda(S, g, -Math.min(3.5, x * mld * 0.65), `Ha pagato «${n}»`);
  if (it.copertura == "tagli") { spingi(S, "uffici", -Math.min(4, mld * 0.35)); spingi(S, "sanita", -Math.min(2.5, mld * 0.2)); R("pub", 0.5); R("pen", 0.2); }
  if (it.copertura == "imposte") { R("ope", 0.3); R("imp", 0.4); R("aut", 0.5); R("pen", 0.2); }
  if (it.copertura == "patrimoni") { R("ipr", 0.75); R("aut", 0.15); spingi(S, "patrimoni", -Math.min(6, mld * 0.8)); S.conti.crescita -= Math.min(0.25, mld * 0.025); }
  if (it.copertura == "fondi") spingi(S, "bruxelles", -Math.min(4, mld * 0.5));
  if (it.copertura == "deficit") { S.conti.spread += Math.min(35, mld * 2); spingi(S, "bruxelles", -Math.min(6, mld * 0.7)); if (mld > 3) fatto(S, "a_debito", 5, { legge: n, mld: Math.round(mld), nodo: "deficit" }); }
}
