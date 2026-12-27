/* L'agenda e i rapporti. Ogni mese ha poche mosse; ciò che ottieni lo paghi in fiducia, favori e debiti, sempre verso qualcuno che ha un nome. */
import { socioMinore } from "./ruolo";
import { LEGGI } from "../contenuti/leggi";
import { MINISTERI, POTERI } from "../contenuti/paese";
import { VICENDE } from "../contenuti/vicende";
import { CONTO, OPPOSTO } from "../contenuti/favori";
import { caso, tra } from "./caso";
import { accordo, vicinanza } from "./parlamento";
import { guadagnoPrep, impedimento, mancanti, ministeroDi, urgenza } from "./leggi";
import { esperto } from "./ministri";
import { candidatiMinistro, cediMinistero, fatto, nota } from "./politica";
import { spingi } from "./rete";
import { applica } from "./vicende";
import type { Agenda, Assi, Favore, Iter, Ministro, Mossa, Partito, Potere, Stato, Voce } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const;
/* ---------- Le mosse del mese ---------- */
/** Due mosse per le leggi, una solo per le urgenze, una per visite, incontri e piazze. */
export const QUANTE: Record<Mossa, number> = { leggi: 2, urgenza: 1, incontri: 1 };
export const NOMI_MOSSE: Record<Mossa, [string, string]> = { leggi: ["Leggi", "Proporre, preparare, trattare i voti, cambiare, abolire"], urgenza: ["Urgenza", "Solo per leggi che rispondono a un’emergenza vera"], incontri: ["Incontri", "Alleati, parti sociali, viaggi, piazze"] };
/** Oltre il limite si può andare, ma non all'infinito: due mosse in più al mese. */
export const TROPPE = 2;
export const nuovaAgenda = (): Agenda => ({ leggi: 0, urgenza: 0, incontri: 0, extra: 0, stanchi: 0 });
export const inCrisi = (S: Stato) => S.ruolo == "governo" && S.governo.partiti.some((p) => S.partiti[p]?.ultimatum);
export const quante = (S: Stato, t: Mossa) => (t == "leggi" && inCrisi(S) ? 1 : QUANTE[t]);
export const restano = (S: Stato, t: Mossa) => Math.max(0, quante(S, t) - S.agenda[t]);
/** Una legge è urgente se il problema che cura è grave e peggiora, o se una vicenda dell'ultimo mese parla della stessa materia. */
export function urgente(S: Stato, id: string): boolean {
  const L = LEGGI[id]; if (!L || L.sistema || L.costituzionale || L.svolta || L.taglia > 2) return false; if (urgenza(S, L) >= 40 && Object.entries(L.effetti).some(([k, v]) => v! > 2 && S.voci[k as Voce] - S.abitudine[k as Voce] < -2.5)) return true;
  return VICENDE.some((v) => v.ruolo != "campagna" && v.ruolo != "opposizione" && v.area == L.area && S.viste[v.id] !== undefined && S.mese - S.viste[v.id]! <= 1);
}
/** Con quale mossa si paga: prima quella d'urgenza se la legge la merita, poi quella ordinaria, poi si strafà. */
export function quale(S: Stato, t: Mossa, legge?: string): Mossa | "extra" | null {
  if (S.ruolo == "governo" && t == "leggi" && legge && restano(S, "urgenza") && urgente(S, legge)) return "urgenza";
  if (restano(S, t)) return t; if (t == "urgenza" && restano(S, "leggi")) return "leggi"; return S.agenda.extra < TROPPE ? "extra" : null;
}
export const PEZZO: Record<Mossa | "extra", string> = { leggi: "un impegno in agenda", urgenza: "il posto per le urgenze", incontri: "l’incontro del mese", extra: "fuori agenda" };
/** Dall'opposizione l'agenda ha gli stessi posti e un altro senso: due mosse per l'aula, una per reagire a chi governa, una per incontri e piazze. */
const PEZZO_OPP: typeof PEZZO = { leggi: "un impegno in aula", urgenza: "la reazione del mese", incontri: "l’incontro del mese", extra: "fuori agenda" };
export const NOMI_OPP: typeof NOMI_MOSSE = { leggi: ["Aula", "Le tue leggi, mozioni, accordi, inchieste"], urgenza: ["Reazione", "Risposte alle leggi e alle scelte di chi governa"], incontri: ["Incontri", "Alleati, piazze, territori, trattative riservate"] };
export const pezzo = (S: Stato, m: Mossa | "extra") => (S.ruolo == "governo" ? PEZZO : PEZZO_OPP)[m];
export const nomiMosse = (S: Stato) => (S.ruolo == "governo" ? NOMI_MOSSE : NOMI_OPP);
/** Spende la mossa e dice quanto rende: 1 se era in agenda, poco più di metà se si strafà, 0 se non c'è più tempo. Ascoltare il proprio partito (`dentro`) stanca, ma non toglie mai guida né unità. */
export function usa(S: Stato, t: Mossa, legge?: string, dentro = false): number {
  const q = quale(S, t, legge); if (!q) return 0; S.agenda[q]++; if (q != "extra") return 1;
  S.agenda.stanchi = tra(S.agenda.stanchi + 1, 0, 8); if (dentro) return 0.55; const io = S.partiti[S.io.partito]!; io.unita = tra(io.unita - 1, 20, 96); S.io.leadership = tra(S.io.leadership - 0.5, 3, 97);
  for (const p of soci(S)) p.fiducia = tra(p.fiducia - 2, 2, 98); if (t == "leggi") spingi(S, "uffici", -1.2); return 0.55;
}
export function nuovoMese(S: Stato) { const s = S.agenda.stanchi, cala = S.agenda.extra ? 0.4 : 0.8; S.agenda = { ...nuovaAgenda(), stanchi: s > cala ? s - cala : 0 }; }
/** Chi divide con te il governo o la coalizione. */
export const soci = (S: Stato): Partito[] => { const io = S.partiti[S.io.partito]!; return Object.values(S.partiti).filter((p) => p != io && (S.ruolo == "governo" ? S.governo.partiti.includes(p.id) : (!!p.polo && p.polo == io.polo) || (socioMinore(S) && S.governo.partiti.includes(p.id)))); };

/* ---------- Favori e debiti ---------- */
export const nomeChi = (S: Stato, chi: string) => S.partiti[chi]?.nome ?? POTERI[chi as Potere]?.nome ?? chi;
export const debiti = (S: Stato, chi?: string) => S.favori.filter((f) => f.verso < 0 && (!chi || f.chi == chi));
export const crediti = (S: Stato, chi?: string) => S.favori.filter((f) => f.verso > 0 && (!chi || f.chi == chi));
const via = (S: Stato, f: Favore) => { S.favori = S.favori.filter((x) => x != f); };
/** Ti hanno aiutato: se ti doveva un favore siete pari, altrimenti ora sei in debito. */
export function deve(S: Stato, chi: string, per: string): "pari" | "debito" { const c = crediti(S, chi)[0]; if (c) { via(S, c); return "pari"; } S.favori.push({ chi, verso: -1, dal: S.mese, per }); return "debito"; }
/** Li hai aiutati: cancella un tuo debito, altrimenti ti devono un favore. */
export function aiuta(S: Stato, chi: string, per: string): "pari" | "credito" { const d = debiti(S, chi)[0]; if (d) { via(S, d); return "pari"; } if (crediti(S, chi).length < 3) S.favori.push({ chi, verso: 1, dal: S.mese, per }); return "credito"; }
/** Dopo un conto non pagato, o con troppi debiti aperti, chi ti aiutava si fa pregare. */
export const offeso = (S: Stato, chi: string) => (S.usati["negato:" + chi] !== undefined && S.mese - S.usati["negato:" + chi]! < 10) || debiti(S, chi).length > 2;
export const prezzoDi = (S: Stato, chi: string) => (crediti(S, chi).length ? "scala un favore che ti deve" : "gli devi un favore");

/** In una vicenda i rapporti hanno un nome: paga l'alleato più lontano da quella scelta, ringrazia il più vicino. Da soli, paga o si rafforza il partito. */
export function chiSente(S: Stato, n: number, assi?: Assi): Partito | undefined {
  const v = (p: Partito) => (assi ? vicinanza(p.pos, assi) : 0) + p.fiducia * 0.02; return soci(S).filter((p) => p.camera > 0 || p.base > 2).sort((a, b) => (n < 0 ? v(a) - v(b) : v(b) - v(a)))[0];
}
const GROSSO = 8, quanto = (n: number) => Math.round(Math.abs(n) * 0.5);
export function rapporti(S: Stato, n: number, per: string, assi?: Assi) {
  const p = chiSente(S, n, assi); if (!p) { const io = S.partiti[S.io.partito]!; io.unita = tra(io.unita + n * 0.45, 20, 96); return; }
  p.fiducia = tra(p.fiducia + Math.sign(n) * quanto(n), 2, 98); if (n <= -GROSSO) deve(S, p.id, per); else if (n >= GROSSO) aiuta(S, p.id, per);
}
export function diRapporti(S: Stato, n: number, assi?: Assi): string {
  const p = chiSente(S, n, assi); if (!p) return n < 0 ? "Il tuo partito si divide" : "Il tuo partito si compatta";
  return `${p.leader.split(" ").at(-1)} (${p.sigla}) ${n > 0 ? "apprezza" : (assi ? vicinanza(p.pos, assi) : 0) < -0.3 ? "la pensa all’opposto" : "si sente scavalcato"}: fiducia ${n > 0 ? "+" : "−"}${quanto(n)}${n <= -GROSSO ? (crediti(S, p.id).length ? " e scala un favore" : " e gli devi un favore") : n >= GROSSO ? (debiti(S, p.id).length ? " e siete pari" : " e ti deve un favore") : ""}`;
}

/* ---------- Riscuotere ---------- */
/** Richiami un favore per avere i voti: non costa mosse né fiducia, e siete pari. */
export function riscuoti(S: Stato, it: Iter, chi: string): string {
  const f = crediti(S, chi)[0], p = S.partiti[chi]; if (!f) return ""; via(S, f);
  if (p) { const mai = p.idea.mai.includes(it.legge); it.concessioni[chi] = (it.concessioni[chi] ?? 0) + (mai ? 0.7 : 2); return mai ? `${p.leader} onora il favore a metà: è una sua linea rossa.` : `${p.leader} vota con te. Siete pari.`; }
  it.prep["potere:" + chi] = (it.prep["potere:" + chi] ?? 0) + 14; return `${nomeChi(S, chi)}: favore restituito, il tavolo si chiude bene.`;
}

/* ---------- Il conto ---------- */
type MConto = { chi: string; legge?: string };
/** Ogni mese un creditore può bussare; i favori che nessuno riscuote si dimenticano. */
export function muoviFavori(S: Stato) {
  S.favori = S.favori.filter((f) => (S.partiti[f.chi] || f.chi in POTERI) && S.mese - f.dal < (f.verso > 0 ? 24 : 48));
  if (S.ruolo != "governo" || S.scadenza - S.mese < 2 || S.coda.length > 1 || S.coda.some((m) => m.t == "conto" || m.t == "formazione")) return;
  const d = debiti(S).filter((f) => S.mese - f.dal >= 3).sort((a, b) => a.dal - b.dal)[0]; if (!d || S.mese - (S.usati.conto ?? -9) < 3 || caso(S) > 0.18 + debiti(S).length * 0.05) return;
  S.usati.conto = S.mese; const p = S.partiti[d.chi]; S.coda.push({ t: "conto", chi: d.chi, legge: p ? chiede(S, p) : undefined });
}
/** La legge che un partito pretende: una sua battaglia, meglio se non ti fa troppo male. */
function chiede(S: Stato, p: Partito): string | undefined {
  const io = S.partiti[S.io.partito]!; return p.idea.vuole.filter((l) => LEGGI[l] && !LEGGI[l]!.svolta && !LEGGI[l]!.sistema && !LEGGI[l]!.costituzionale && LEGGI[l]!.taglia < 3 && !impedimento(S, l) && !S.patti?.some((x) => x.legge == l && x.stato == "aperto") && !S.iter.some((i) => i.legge == l)).sort((a, b) => accordo(p, LEGGI[b]!, piena) + accordo(io, LEGGI[b]!, piena) * 0.3 - accordo(p, LEGGI[a]!, piena) - accordo(io, LEGGI[a]!, piena) * 0.3)[0];
}
export interface SceltaConto { id: "paga" | "ministero" | "tempo" | "no"; nome: string; cosa: string; no?: string }
export function scelteConto(S: Stato, m: MConto): SceltaConto[] {
  const p = S.partiti[m.chi], d = debiti(S, m.chi)[0], io = S.partiti[S.io.partito]!; if (!d) return []; const l: SceltaConto[] = [], P = POTERI[m.chi as Potere], C = CONTO[m.chi as Potere];
  if (p) {
    if (m.legge) { const mal = accordo(io, LEGGI[m.legge]!, piena) < -0.5; l.push({ id: "paga", nome: `Fai «${LEGGI[m.legge]!.nome}»`, cosa: `Entro quattordici mesi, e il debito è chiuso.${mal ? " I tuoi non la vogliono: unità −4." : ""}` }); }
    if (S.governo.partiti.includes(p.id)) l.push({ id: "ministero", nome: "Paga con un ministero", cosa: "Il debito si chiude oggi. Chi perde il posto se ne ricorderà.", no: MINISTERI.some(([a]) => S.ministri[a] && S.ministri[a]!.partito != p.id && candidatiMinistro(S, a).some((x) => x.partito == p.id)) ? undefined : "Non ha nessuno da indicare" });
  } else if (C) l.push({ id: "paga", nome: C.paga, cosa: `Il debito è chiuso. ${C.prezzo}` });
  l.push({ id: "tempo", nome: "Chiedi qualche mese", cosa: `${p ? `${p.nome}, fiducia` : `${P?.nome}, rapporto`} −4. Una volta sola.`, no: d.rinviato ? "L’hai già chiesto" : undefined });
  l.push({ id: "no", nome: "Non paghi", cosa: `${p ? "Fiducia −12" : "Rapporto −9"}. Per quasi un anno non ti aiuterà più, e gli altri prendono nota.` }); return l;
}
export function rispondiConto(S: Stato, m: MConto, r: SceltaConto["id"]): string {
  const d = debiti(S, m.chi)[0], p = S.partiti[m.chi], n = nomeChi(S, m.chi), k = m.chi as Potere, io = S.partiti[S.io.partito]!; if (!d) return ""; const umore = (v: number) => { if (p) p.fiducia = tra(p.fiducia + v, 2, 98); else S.poteri[k] = tra(S.poteri[k] + v * 0.75, 3, 97); };
  if (r == "tempo") { d.dal = S.mese + 2; d.rinviato = true; umore(-4); return `${n} aspetta. La prossima volta non sarà così gentile.`; }
  if (r == "no") { via(S, d); umore(-12); S.usati["negato:" + m.chi] = S.mese; for (const x of soci(S)) if (x != p) x.fiducia = tra(x.fiducia - 1.5, 2, 98); fatto(S, "conto_no", 6, { chi: n, per: d.per, leader: p?.leader ?? n }); nota(S, `Non hai pagato il conto di ${n}.`); return `${n} se ne ricorderà.`; }
  via(S, d); if (r == "ministero") return cediMinistero(S, m.chi);
  if (p && m.legge) { (S.patti ??= []).push({ p: p.id, tipo: "fai", legge: m.legge, dal: S.mese, entro: S.mese + 14, stato: "aperto" }); umore(3); if (accordo(io, LEGGI[m.legge]!, piena) < -0.5) io.unita = tra(io.unita - 4, 20, 96); nota(S, `Promessa a ${n}: «${LEGGI[m.legge]!.nome}».`); return `Promessa fatta: «${LEGGI[m.legge]!.nome}» entro quattordici mesi.`; }
  const C = CONTO[k]; if (C) { applica(S, C.eff, C.paga); umore(4); const o = OPPOSTO[k]; if (o) S.poteri[o] = tra(S.poteri[o] - 4, 3, 97); fatto(S, "conto_si", 5, { chi: n, cosa: C.paga }); } return `${n}: siete pari.`;
}

/* ---------- Deleghe ai ministri ---------- */
export const bravura = (m: Ministro) => (m.adatto ? (esperto(m) ? 1 : 0.7) : esperto(m) ? 0.4 : 0.2);
export const ministroPer = (S: Stato, legge: string): Ministro | undefined => { const m = S.ministri[ministeroDi(LEGGI[legge]!.area)]; return S.ruolo == "governo" || (socioMinore(S) && m?.partito == S.io.partito) ? m : undefined; };
export const delegate = (S: Stato) => S.iter.filter((i) => i.delega && i.autore == "io");
export const MAX_DELEGHE = 2;
export function diDelega(S: Stato, m: Ministro): { t: string; bene: boolean } {
  const b = bravura(m), suo = m.partito != S.io.partito && m.partito != "tec"; const x = b >= 1 ? "è capace: può portarla avanti da solo" : b >= 0.7 ? "conosce la materia, lavora con calma" : "conosce poco la materia e può combinare guai";
  return { t: x + (suo ? `. Ma è di un partito alleato: la scriverà un po’ a modo suo` : ""), bene: b >= 0.7 && !suo };
}
export function delega(S: Stato, it: Iter): string { const m = ministroPer(S, it.legge); if (!m) return ""; if (it.delega) { it.delega = false; return "Torni a seguirla tu."; } if (delegate(S).length >= MAX_DELEGHE) return "Hai già affidato due leggi ai ministri."; it.delega = true; return `${m.nome} segue «${LEGGI[it.legge]!.nome}».`; }
/** I ministri lavorano ogni mese sulle leggi che hai affidato loro. */
export function lavoraMinistri(S: Stato) {
  for (const it of delegate(S)) {
    const m = ministroPer(S, it.legge); if (!m) { it.delega = false; continue; } const b = bravura(m), suo = m.partito != S.io.partito && S.partiti[m.partito];
    if (b < 0.5 && caso(S) < 0.18) { const pq = LEGGI[it.legge]!.pre.find((x) => x.t == "potere"); if (pq && pq.t == "potere") S.poteri[pq.k] = tra(S.poteri[pq.k] - 5, 3, 97); it.ostacoli++; S.io.leadership = tra(S.io.leadership - 1.5, 3, 97); fatto(S, "gaffe", 5, { ministro: m.nome, legge: LEGGI[it.legge]!.nome }); nota(S, `${m.nome} inciampa su «${LEGGI[it.legge]!.nome}».`); continue; }
    if (it.fase == "cantiere") { const x = mancanti(S, it).filter((r) => r.preparabile && r.chiave != "clima")[0]; if (x) it.prep[x.chiave] = (it.prep[x.chiave] ?? 0) + guadagnoPrep(S, x.chiave) * b * 0.8; }
    else if (it.fase != "referendum") { const p = soci(S).map((p) => ({ p, a: accordo(p, LEGGI[it.legge]!, it) + (it.concessioni[p.id] ?? 0) })).sort((a, c) => a.a - c.a)[0]; if (p) it.concessioni[p.p.id] = (it.concessioni[p.p.id] ?? 0) + 0.45 * b; }
    if (suo) { it.concessioni[m.partito] = (it.concessioni[m.partito] ?? 0) + 0.25; it.resto = tra(it.resto - 0.035, 0.5, 1.4); suo.fiducia = tra(suo.fiducia + 0.8, 2, 98); }
  }
}
