/* I patti tra coalizioni che valgono solo per il voto. Le coalizioni restano distinte: si presentano insieme, contano i seggi insieme e dopo il voto ognuna decide con chi governare.
   Li muovono le percentuali (chi rischia di perdere cerca compagnia) e li fermano le idee. */
import { conta } from "./alleanze";
import { caso, somma, tra } from "./caso";
import { blocchi, intenzioni } from "./elezioni";
import { casa } from "./lista";
import { distanza } from "./parlamento";
import { fatto, nota, type Azione } from "./politica";
import { adattati } from "./natura";
import type { Momento, Partito, Posizione, Stato } from "./tipi";

const io_ = (S: Stato) => S.partiti[S.io.partito]!, elenco = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
/** Uno schieramento che può trattare: una coalizione, un partito solo, o chi ha già un patto. */
interface Parte { id: string; l: Partito[]; voti: number; capo: Partito; pos: Posizione }
function parti(S: Stato, q: Record<string, number>): Parte[] {
  return blocchi(S, q).filter((b) => b.voti > 0.8).map((b) => {
    const l = b.partiti.map((x) => S.partiti[x]!).sort((x, y) => q[y.id]! - q[x.id]!), pos: Posizione = { e: 0, u: 0, s: 0, a: 0, d: 0 };
    for (const p of l) for (const k in pos) pos[k as keyof Posizione] += (p.pos[k as keyof Posizione] * q[p.id]!) / (b.voti || 1);
    return { id: b.id, l, voti: b.voti, capo: l[0]!, pos };
  });
}
/** Quanto sono lontani due schieramenti, contando i nemici dichiarati per i voti che portano. */
function lontani(S: Stato, a: Parte, b: Parte, q: Record<string, number>): number {
  const nemici = (x: Parte, y: Parte) => somma(x.l.filter((p) => y.l.some((k) => q[k.id]! > 1.5 && (p.idea.maiCon.includes(k.id) || k.idea.maiCon.includes(p.id)))).map((p) => q[p.id]!)) / x.voti;
  return (distanza(a.capo.pos, b.capo.pos) + distanza(a.pos, b.pos)) / 2 + Math.max(nemici(a, b), nemici(b, a)) * 1.6 + (a.capo.antisistema != b.capo.antisistema ? 0.4 : 0);
}
export const LIMITE = 6.6;
/** Quanto ogni legge elettorale spinge a presentarsi insieme prima del voto. Con il doppio turno ci si conta al primo e ci si allea al secondo; con il proporzionale il governo si decide dopo. */
export const PATTI: Record<string, number> = { attuale: 1, mattarellum: 1.9, inglese: 2, rosatellum: 1.2, sindaco: 0.7, doppioturno: 0.05, alternativo: 0.05, tedesco: 0.9, proporzionale: 0.12 };
/** I partiti si regolano sulla legge in vigore, ma all'inizio ragionano ancora con le abitudini di prima. */
const spintaPatti = (S: Stato) => { const f = adattati(S), k = PATTI[S.sistema] ?? 1; return k * f + (k * 0.8 + 0.2 * (1 + (S.natura?.da.unione ?? 0) * 0.6)) * (1 - f); };
/** Con le soglie nazionali e senza collegi un patto serve solo a chi rischia di restare fuori: diventa una lista sola. */
export const soloSoglia = (S: Stato) => S.sistema == "tedesco" || S.sistema == "proporzionale";
/** Quanto conviene, da 0 a 1: chi è già primo non cerca nessuno, chi insieme passa in testa sì. */
function conviene(S: Stato, a: Parte, b: Parte, tutti: Parte[], q: Record<string, number>): number {
  if (S.divisi && [a, b].every((x) => x.l.some((p) => p.polo == S.divisi!.a || p.polo == S.divisi!.b)) && a.capo.polo != b.capo.polo) return 0;
  const d = lontani(S, a, b, q); if (d > LIMITE) return 0; const max = Math.max(a.voti, b.voti), min = Math.min(a.voti, b.voti), rivale = Math.max(0, ...tutti.filter((x) => x != a && x != b).map((x) => x.voti)), insieme = a.voti + b.voti;
  if (soloSoglia(S)) { const s = S.sistema == "tedesco" ? 5 : 1; return min < s && max < s * 1.6 ? tra((0.12 + (insieme >= s ? 0.28 : 0) - Math.max(0, d - 3) * 0.07) * (S.sistema == "tedesco" ? 1 + adattati(S) * 0.4 : 1), 0, 0.6) : 0; }
  if (max > (S.sistema == "attuale" ? 44 : 50) && max > rivale + 8) return 0; /* chi vince da solo non divide i collegi */
  return tra((0.05 + (rivale > max - 1 ? 0.12 : 0) + (rivale >= max && insieme > rivale ? 0.22 : 0) + (S.sistema == "attuale" && max < 42 && insieme >= 42 ? 0.14 : 0) + (min < 4 ? 0.12 : 0) - Math.max(0, d - 4) * 0.07) * spintaPatti(S), 0, 0.7);
}
const nomiDi = (S: Stato, x: Parte) => elenco(x.l.slice(0, 3).map((p) => p.nome));
/** Il patto è fatto: chi era lontano perde qualche elettore che non lo capisce. */
function stringi(S: Stato, a: Parte, b: Parte) {
  const case_ = [...new Set([...a.l, ...b.l].map((p) => casa(S, p)))]; S.intese = (S.intese ?? []).filter((x) => x.id != a.id && x.id != b.id); S.intese.push({ id: "patto:" + a.capo.id, con: case_, dal: S.mese });
  for (const [x, y] of [[a, b], [b, a]] as const) for (const p of x.l) { const d = distanza(p.pos, y.capo.pos); p.spinta -= tra((d - 3) * 0.009, 0, 0.045); if (p != io_(S)) p.unita = tra(p.unita - tra(d - 3.5, 0, 4), 20, 96); }
  fatto(S, "intesa_voto", 9, { p: a.capo.nome, altro: b.capo.nome, leader: a.capo.leader, tutti: elenco([...a.l, ...b.l].slice(0, 6).map((p) => p.nome)) }); nota(S, `Patto per il voto tra ${a.capo.nome} e ${b.capo.nome}.`);
}
/** Ogni mese, quando il voto si avvicina: al massimo un patto nuovo, e a chi gioca si chiede. */
export function muoviIntese(S: Stato) {
  if (S.intese) {
    for (const x of S.intese) x.con = x.con.filter((k) => Object.values(S.partiti).some((p) => casa(S, p) == k));
    S.intese = S.intese.filter((x) => x.con.length > 1 && !(x.dal < S.inizioLeg && S.governo.dal >= S.inizioLeg)); if (!S.intese.length) delete S.intese;
  }
  /* se cambia la legge elettorale i patti fatti con quella vecchia non valgono più */
  if (S.intese && S.natura && S.natura.sis == S.sistema && S.intese.some((x) => x.dal < S.natura!.dal)) { S.intese = S.intese.filter((x) => x.dal >= S.natura!.dal); if (!S.intese.length) delete S.intese; nota(S, "Con la nuova legge elettorale i patti per il voto si rifanno da capo."); }
  const manca = S.scadenza - S.mese; if (manca > 6 || manca < 1 || S.regole.includes("listaunica") || S.coda.some((x) => x.t == "intesa")) return;
  const q = intenzioni(S), l = parti(S, q), io = S.io.partito, coppie: { a: Parte; b: Parte; v: number }[] = [];
  l.forEach((a, i) => l.slice(i + 1).forEach((b) => { const v = conviene(S, a, b, l, q); if (v > 0) coppie.push({ a, b, v }); }));
  for (const { a, b, v } of coppie.sort((x, y) => y.v - x.v)) {
    const mia = a.l.some((p) => p.id == io) ? a : b.l.some((p) => p.id == io) ? b : undefined;
    if (!mia) { if (caso(S) < v) { stringi(S, a, b); return; } continue; }
    const altra = mia == a ? b : a; if (manca < 2 || S.usati["intesa:" + altra.capo.id] !== undefined && S.mese - S.usati["intesa:" + altra.capo.id]! < 10) continue;
    if (caso(S) < v * tra(0.5 + (altra.capo.fiducia - 30) * 0.015, 0.2, 1.3)) { S.usati["intesa:" + altra.capo.id] = S.mese; S.coda.push({ t: "intesa", con: altra.capo.id }); return; }
  }
}
export interface Proposta { mia: Parte; altra: Parte; insieme: number; rivale: number; d: number; contrari: Partito[]; passa: boolean; si: number }
/** Che cosa c'è sul tavolo quando un altro schieramento chiede un patto, o quando lo chiedi tu. */
export function proposta(S: Stato, con: string): Proposta | null {
  const q = intenzioni(S), l = parti(S, q), mia = l.find((x) => x.l.some((p) => p.id == S.io.partito)), altra = l.find((x) => x.l.some((p) => p.id == con)); if (!mia || !altra || mia == altra) return null;
  const C = conta(S, mia.l, (p) => 6.8 - distanza(p.pos, altra.capo.pos) - (p.idea.maiCon.includes(altra.capo.id) ? 1.5 : 0) + (p.fiducia - 50) * 0.04);
  return { mia, altra, insieme: mia.voti + altra.voti, rivale: Math.max(0, ...l.filter((x) => x != mia && x != altra).map((x) => x.voti)), d: lontani(S, mia, altra, q), contrari: C.contrari, passa: C.passa, si: C.si };
}
export function rispondiIntesa(S: Stato, m: Extract<Momento, { t: "intesa" }>, si: boolean): string {
  const P = proposta(S, m.con); if (!P) return "La proposta non c’è più."; const { mia, altra } = P, io = io_(S);
  if (!si) { altra.capo.fiducia = tra(altra.capo.fiducia - 4, 2, 98); fatto(S, "intesa_no", 6, { p: altra.capo.nome, io: io.leader, leader: altra.capo.leader }); return `Dite no. ${altra.capo.leader} cercherà altri compagni di scheda, o andrà da solo.`; }
  if (!P.passa) { S.io.leadership = tra(S.io.leadership - 2, 3, 97); fatto(S, "intesa_no", 6, { p: altra.capo.nome, io: elenco(P.contrari.map((p) => p.nome)), leader: altra.capo.leader }); return `La tua coalizione non ti segue: ${elenco(P.contrari.map((p) => p.nome))} ${P.contrari.length > 1 ? "votano" : "vota"} no. A favore c’è solo il ${Math.round(P.si)}% dei vostri voti.`; }
  accetta(S, P); return `Alle elezioni vi presentate insieme a ${nomiDi(S, altra)}. Dopo il voto ognuno deciderà con chi governare.`;
}
function accetta(S: Stato, P: Proposta) {
  const io = io_(S); io.unita = tra(io.unita - tra((distanza(io.pos, P.altra.capo.pos) - 3) * 1.6, 0, 7), 20, 96); for (const p of P.contrari) p.fiducia = tra(p.fiducia - 6, 2, 98); for (const p of P.altra.l) p.fiducia = tra(p.fiducia + 4, 2, 98); stringi(S, P.mia, P.altra);
}
/** Che cosa consiglia la legge elettorale in vigore a chi deve decidere se presentarsi insieme. */
export const consiglio = (S: Stato): string => soloSoglia(S) ? (S.sistema == "tedesco" ? "Con questa legge sotto il 5% si resta fuori: insieme sareste una lista sola." : "Con il proporzionale ognuno prende i seggi dei suoi voti: un patto serve solo ai più piccoli.") : S.sistema == "doppioturno" ? "Con il doppio turno ognuno può contarsi al primo voto e allearsi al secondo." : S.sistema == "alternativo" ? "Con il voto alternativo le seconde scelte arrivano anche senza un patto." : S.sistema == "sindaco" ? "Al ballottaggio vanno in due: chi arriva terzo resta a guardare." : S.sistema == "attuale" ? "Chi supera il 42% prende il premio di maggioranza." : S.sistema == "rosatellum" ? "In un collegio su tre basta un voto in più: chi va diviso lo regala agli altri." : "Nei collegi basta un voto in più: chi va diviso li regala agli altri.";
const inutile = (S: Stato, P: Proposta) => soloSoglia(S) && Math.min(P.mia.voti, P.altra.voti) >= (S.sistema == "tedesco" ? 5 : 1);
const chiede = (S: Stato, P: Proposta) => P.d <= LIMITE && P.altra.capo.fiducia >= Math.round(30 + Math.max(0, P.d - 3) * 5) && !(P.altra.voti > 44 && P.altra.voti > P.rivale + 8);
/** Il patto tra coalizioni, visto dalla pagina di chi guida l'altra. */
export function mosseIntesa(S: Stato, p: Partito): Azione[] {
  const io = io_(S), manca = S.scadenza - S.mese; if (!p.polo || p.polo == io.polo || manca > 14 || p.id == io.id) return [];
  const P = proposta(S, p.id); if (!P) return S.intese?.some((x) => x.con.includes(casa(S, p)) && x.con.includes(casa(S, io))) ? [{ id: "nointesa", nome: "Rompi il patto per il voto", cosa: "Le due coalizioni tornano a presentarsi divise. Fiducia −10.", tipo: "libera" }] : [];
  if (P.altra.capo != p) return []; const serve = Math.round(30 + Math.max(0, P.d - 3) * 5);
  return [{ id: "intesa", nome: "Proponi un patto per il voto", cosa: `Le due coalizioni si presentano insieme alle elezioni e restano distinte. Oggi insieme varrebbero il ${Math.round(P.insieme)}%.${P.contrari.length ? ` Contrari tra i tuoi: ${elenco(P.contrari.map((x) => x.nome))}.` : ""}`, tipo: "incontri", no: P.d > LIMITE ? "Le idee sono troppo lontane anche solo per il voto" : manca < 1 ? "È troppo tardi" : inutile(S, P) ? "Con questa legge elettorale non serve: ognuno prende i seggi dei suoi voti" : S.sistema == "doppioturno" && P.altra.voti > P.mia.voti ? "Con il doppio turno vuole contarsi da solo: se ne parla tra i due turni" : !P.passa ? "La tua coalizione voterebbe no" : p.fiducia < serve ? `Serve un rapporto di ${serve}, ora è ${Math.round(p.fiducia)}` : !chiede(S, P) ? "Pensa di vincere senza di voi" : undefined }];
}
export function proponiIntesa(S: Stato, p: Partito): string { const P = proposta(S, p.id); if (!P || !chiede(S, P) || !P.passa || inutile(S, P)) return ""; accetta(S, P); return `Patto per il voto con ${nomiDi(S, P.altra)}. Le due coalizioni restano distinte.`; }
export function rompeIntesa(S: Stato, p: Partito): string { const k = casa(S, io_(S)), x = S.intese?.find((y) => y.con.includes(k)); if (!x) return ""; x.con = x.con.filter((y) => y != k); if (x.con.length < 2) S.intese = S.intese!.filter((y) => y != x); p.fiducia = tra(p.fiducia - 10, 2, 98); fatto(S, "intesa_no", 7, { p: p.nome, io: io_(S).leader, leader: p.leader }); nota(S, "Il patto per il voto è rotto."); return "Alle elezioni ognuno va con la propria coalizione."; }
/** Si sono presentati insieme alle ultime elezioni, anche se in coalizioni diverse. */
export const insiemeAlVoto = (S: Stato, a: Partito, b: Partito) => !!S.intese?.length && casa(S, a) != casa(S, b) && S.intese.some((x) => x.con.includes(casa(S, a)) && x.con.includes(casa(S, b)));
/** Nato il governo dopo il voto, i patti hanno finito il loro compito. */
export function scadeIntese(S: Stato) {
  const l = (S.intese ?? []).filter((x) => x.dal < S.inizioLeg); if (!l.length) return; S.intese = S.intese!.filter((x) => !l.includes(x)); if (!S.intese.length) delete S.intese; nota(S, "I patti per il voto finiscono con la nascita del governo.");
}
/** «Campo largo e Centrodestra»: i pezzi di un patto, dal più votato. */
export const pezziPatto = (S: Stato, id: string): string[] => S.intese?.find((x) => x.id == id)?.con ?? [];
