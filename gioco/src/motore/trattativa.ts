/* La trattativa per formare il governo: che cosa chiede ogni alleato, quanto pesa un sì, e i patti che poi tornano a presentare il conto. */
import { deve } from "./agenda";
import { LEGGI } from "../contenuti/leggi";
import { MINISTERI, VOCI } from "../contenuti/paese";
import { PERSONE } from "../contenuti/persone";
import { somma, tra } from "./caso";
import { nuovoIter } from "./iter";
import { consigliaCopertura, impedimento } from "./leggi";
import { accordo } from "./parlamento";
import { candidatiMinistro, cediMinistero, fatto, nota } from "./politica";
import { personeDi } from "./volti";
import type { Area, Partito, Patto, Stato } from "./tipi";

export type Punto = "area" | "programma" | "rossa";
/** Che cosa mette sul tavolo un alleato. I partiti piccoli chiedono meno. */
export interface Tavolo { p: string; area?: Area; programma?: string; rossa?: string }
export type Risposte = Record<string, Partial<Record<Punto, boolean>>>;
const PESO: Record<Punto, number> = { area: 0.2, programma: 0.17, rossa: 0.13 };
export const punti = (t: Tavolo) => (["area", "programma", "rossa"] as Punto[]).filter((k) => t[k]);
const piena = { forza: "piena", resto: 1 } as const;
const libera = (S: Stato, l: string) => LEGGI[l] && !LEGGI[l].sistema && !LEGGI[l].svolta && !S.vigore.some((v) => v.legge == l);

export function tavoli(S: Stato, partiti: string[]): Tavolo[] {
  const io = S.partiti[S.io.partito]!, prese = new Set<Area>(), leggi = new Set<string>(), altri = partiti.filter((p) => p != io.id).map((p) => S.partiti[p]!).sort((a, b) => b.camera - a.camera);
  return altri.map((p) => {
    const t: Tavolo = { p: p.id }, grande = p.camera >= 12;
    if (grande) {
      const sue = MINISTERI.filter(([a]) => !prese.has(a) && personeDi(p.id).some((x) => x.aree.includes(a)));
      t.area = (sue.find(([, , l]) => p.temi.some((k) => l.includes(VOCI[k].area))) ?? sue[0])?.[0]; if (t.area) prese.add(t.area);
    }
    /* la battaglia che gli sta a cuore, senza chiederti ciò che per te è impossibile se può farne a meno */
    const vuole = p.idea.vuole.filter((l) => libera(S, l) && !leggi.has(l) && !LEGGI[l]!.costituzionale);
    t.programma = vuole.filter((l) => !io.idea.mai.includes(l)).sort((a, b) => accordo(p, LEGGI[b]!, piena) - accordo(io, LEGGI[b]!, piena) * 0.4 - accordo(p, LEGGI[a]!, piena) + accordo(io, LEGGI[a]!, piena) * 0.4)[0] ?? vuole[0]; if (t.programma) leggi.add(t.programma);
    if (grande) {
      const no = Object.values(LEGGI).filter((L) => libera(S, L.id) && !leggi.has(L.id) && accordo(p, L, piena) < -1.5 && (io.idea.vuole.includes(L.id) || accordo(io, L, piena) > 1.2));
      t.rossa = no.sort((a, b) => (io.idea.vuole.includes(b.id) ? 3 : 0) - accordo(p, b, piena) - (io.idea.vuole.includes(a.id) ? 3 : 0) + accordo(p, a, piena))[0]?.id; if (t.rossa) leggi.add(t.rossa);
    }
    return t;
  });
}
export const tuttoSi = (l: Tavolo[]): Risposte => Object.fromEntries(l.map((t) => [t.p, Object.fromEntries(punti(t).map((k) => [k, true]))]));
/** Quanta parte delle richieste è stata accolta, da 0 a 1. */
export function quota(t: Tavolo, r: Risposte[string] = {}): number { const k = punti(t), tot = somma(k.map((x) => PESO[x])); return tot ? somma(k.filter((x) => r[x]).map((x) => PESO[x])) / tot : 1; }
/** Probabilità che un alleato firmi. `base` è quanto è già disposto a farlo, per idee e fiducia. */
export const firmera = (base: number, t: Tavolo, r?: Risposte[string]) => tra(base - 0.3 + quota(t, r) * 0.42, 0.03, 0.99);

/** L'accordo è firmato: i ministeri passano di mano, le promesse restano scritte. */
export function firma(S: Stato, l: Tavolo[], ris: Risposte) {
  const io = S.partiti[S.io.partito]!; S.patti = (S.patti ?? []).filter((x) => S.mese - x.dal < 70);
  for (const t of l) {
    const r = ris[t.p] ?? {}, p = S.partiti[t.p]!; p.fiducia = tra(p.fiducia + (quota(t, r) - 0.6) * 22, 20, 90);
    if (t.area && r.area) { assegna(S, t.area, p); io.unita = tra(io.unita - (io.temi.some((k) => VOCI[k].area == t.area) ? 4 : 1.5), 20, 96); }
    if (t.programma && r.programma) { S.patti.push({ p: p.id, tipo: "fai", legge: t.programma, dal: S.mese, entro: S.mese + 22, stato: "aperto" }); if (accordo(io, LEGGI[t.programma]!, piena) < 0) io.unita = tra(io.unita - 4, 20, 96); }
    if (t.rossa && r.rossa) { S.patti.push({ p: p.id, tipo: "non", legge: t.rossa, dal: S.mese, entro: S.scadenza, stato: "aperto" }); if (io.idea.vuole.includes(t.rossa)) io.unita = tra(io.unita - 4, 20, 96); }
  }
  const n = S.patti.filter((x) => x.dal == S.mese).length; if (n) { fatto(S, "patto_firmato", 6, { gov: S.governo.nome, n }); nota(S, `Il patto di governo contiene ${n} ${n == 1 ? "impegno" : "impegni"}.`); }
}
/** Dà il ministero a un alleato; chi lo perde riceve in cambio uno dei suoi. */
function assegna(S: Stato, a: Area, p: Partito) {
  const ora = S.ministri[a]; if (ora?.partito == p.id) return; const c = candidatiMinistro(S, a).filter((x) => x.partito == p.id).sort((x, y) => +y.adatto - +x.adatto)[0]; if (!c) return;
  const b = (Object.keys(S.ministri) as Area[]).find((x) => x != a && S.ministri[x]!.partito == p.id); S.ministri[a] = c;
  if (b && ora && ora.partito != "tec") { const d = candidatiMinistro(S, b).filter((x) => x.partito == ora.partito).sort((x, y) => +y.adatto - +x.adatto)[0]; if (d) S.ministri[b] = d; }
}

/* ---------- Dopo la firma ---------- */
export const pattiAperti = (S: Stato) => (S.patti ?? []).filter((x) => x.stato == "aperto");
/** Il patto che riguarda una legge, se c'è. */
export const pattoSu = (S: Stato, legge: string): Patto | undefined => pattiAperti(S).find((x) => x.legge == legge);
function chiudi(S: Stato, x: Patto, stato: "mantenuto" | "tradito") {
  const p = S.partiti[x.p]!, L = LEGGI[x.legge]!; x.stato = stato; x.chiuso = S.mese; p.fiducia = tra(p.fiducia + (stato == "mantenuto" ? 11 : -22), 2, 98);
  fatto(S, stato == "mantenuto" ? "patto_ok" : "patto_no", stato == "mantenuto" ? 4 : 7, { p: p.nome, leader: p.leader, legge: L.nome }); nota(S, stato == "mantenuto" ? `Patto rispettato con ${p.nome}: «${L.nome}».` : `Patto tradito con ${p.nome}: «${L.nome}».`);
}
export function muoviPatti(S: Stato) {
  for (const x of pattiAperti(S)) {
    if (!S.partiti[x.p] || !S.governo.partiti.includes(x.p) || S.ruolo != "governo") { x.stato = "sciolto"; x.chiuso = S.mese; continue; }
    const fatta = S.vigore.some((v) => v.legge == x.legge && (x.tipo == "fai" || (v.autore == "io" && v.dal >= x.dal))), it = S.iter.find((i) => i.legge == x.legge && i.autore == "io" && !i.abroga), inAula = !!it && it.fase != "cantiere";
    if (x.tipo == "non") { if (fatta) chiudi(S, x, "tradito"); else if (inAula && !x.avvisato) { x.avvisato = true; S.partiti[x.p]!.fiducia = tra(S.partiti[x.p]!.fiducia - 9, 2, 98); fatto(S, "patto_rossa", 6, { p: S.partiti[x.p]!.nome, leader: S.partiti[x.p]!.leader, legge: LEGGI[x.legge]!.nome }); } continue; }
    if (fatta) chiudi(S, x, "mantenuto");
    else if (S.mese > x.entro && !inAula) chiudi(S, x, "tradito");
    else if (S.mese == x.entro - 6 && !it && S.scadenza - S.mese > 4) S.coda.push({ t: "patto", p: x.p, legge: x.legge });
  }
}
/** Il momento in cui l'alleato tira fuori il foglio con la tua firma. */
export function rispondiPatto(S: Stato, m: { p: string; legge: string }, r: "avvia" | "tempo" | "ministero" | "salta"): string {
  const x = pattiAperti(S).find((y) => y.p == m.p && y.legge == m.legge), p = S.partiti[m.p]; if (!x || !p) return "";
  if (r == "avvia") { if (impedimento(S, x.legge)) return "Adesso non si può presentare."; S.iter.push(nuovoIter(S, x.legge, { copertura: consigliaCopertura(S, x.legge, "piena") })); x.entro += 6; p.fiducia = tra(p.fiducia + 4, 0, 98); return "La legge è in cantiere: preparala e portala in aula."; }
  if (r == "tempo") { deve(S, p.id, `altro tempo su «${LEGGI[x.legge]!.nome}»`); p.fiducia = tra(p.fiducia - 6, 2, 98); x.entro += 9; x.rinviato = true; return `${p.nome} aspetta altri nove mesi. È l’ultima volta.`; }
  if (r == "ministero") { x.stato = "sciolto"; x.chiuso = S.mese; return cediMinistero(S, p.id); }
  chiudi(S, x, "tradito"); const io = S.partiti[S.io.partito]!; io.unita = tra(io.unita + 3, 20, 96); return `${p.nome} non lo dimenticherà. I tuoi, invece, approvano.`;
}
