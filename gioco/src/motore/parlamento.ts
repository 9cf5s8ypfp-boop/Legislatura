/* Il Parlamento: chi vota che cosa e perché. La previsione mostrata usa la stessa formula del voto vero. */
import { LEGGI } from "../contenuti/leggi";
import { campana, logistica, oltre, somma, tra } from "./caso";
import { FORZE } from "./paese";
import { conto, gradimento, mancanti } from "./leggi";
import { libero, margine } from "./margine";
import { affanno } from "./fatica";
import { clima } from "./ordine";
import { compattezza } from "./coalizione";
import { maturata } from "./segno";
import { crepa } from "./contro";
import { GRUPPI, POTERI } from "../contenuti/paese";
import { VERSI } from "../contenuti/idee";
import type { Asse, Assi, Iter, Legge, Partito, Posizione, Potere, Stato, Voce, Voto } from "./tipi";

export const SENATORI_VITA = 5;
/** Vicinanza tra un partito e una proposta: positivo d'accordo, negativo contrario. */
export function vicinanza(pos: Posizione, assi: Assi, molt = 1): number {
  let t = 0;
  for (const a in assi) { const l = tra(assi[a as Asse]! * molt, -10, 10); t += (Math.abs(l) / 10) * (1 - Math.abs(pos[a as Asse] - l) / 7.5) * 3.3; }
  return t;
}
/** Distanza media tra due partiti sui cinque assi, 0-20. */
export const distanza = (a: Posizione, b: Posizione) => (Math.abs(a.e - b.e) + Math.abs(a.u - b.u) + Math.abs(a.s - b.s) + Math.abs(a.a - b.a) + Math.abs(a.d - b.d)) / 5;

export interface Motivo { testo: string; v: number }
/** L'asse su cui un partito e una legge vanno più d'accordo o più in conflitto: è il perché ideologico. */
export function perche(p: Partito, assi: Assi, contro: boolean): string {
  let x: Asse | undefined, m = 0;
  for (const a in assi) { const v = vicinanza(p.pos, { [a]: assi[a as Asse] }); if (contro ? v < m : v > m) { m = v; x = a as Asse; } }
  if (!x) return contro ? "Va contro le sue idee" : "È coerente con le sue idee";
  const verso = VERSI[x][p.pos[x] < 0 ? 0 : 1];
  return contro ? `Crede in ${verso}` : `Anche lui vuole ${verso}`;
}
/** Le idee contano per prime. Restituisce l'accordo ideale: sopra zero vicino, sotto zero lontano. */
export function accordo(p: Partito, L: Legge, it: { forza: Iter["forza"]; resto: number; abroga?: boolean }, pos = p.pos): number {
  const f = FORZE[it.forza], segno = it.abroga ? -1 : 1, assi: Assi = {};
  for (const a in L.assi) assi[a as Asse] = L.assi[a as Asse]! * segno;
  let v = tra(vicinanza(pos, assi, f.assi * it.resto), -5, 3);
  if (p.idea.vuole.includes(L.id)) v += 1.8 * segno;
  if (p.idea.mai.includes(L.id)) v -= 4.2 * segno;
  if (L.svolta && L.svolta > 1 && segno > 0) v = Math.min(v, 0); /* nessuna idea politica rappresentata qui chiede di chiudere la democrazia */
  return v;
}
/** Il favore di un partito verso una legge, voce per voce. */
export function favore(S: Stato, p: Partito, it: Iter, mn = mancanti(S, it), ct = conto(S, it, mn)): { v: number; ala: number; idea: number; motivi: Motivo[] } {
  const L = LEGGI[it.legge]!, m: Motivo[] = [], segno = it.abroga ? -1 : 1;
  const autore = it.autore == "io" ? S.io.partito : S.governo.partiti[0]!, dentro = S.governo.partiti.includes(p.id), suo = p.id == autore;
  const minoranza = it.autore == "io" && S.ruolo != "governo" && !S.governo.partiti.includes(S.io.partito);
  if (minoranza && !suo) m.push(dentro ? { testo: "Non vuole regalarti una vittoria", v: -2.1 - (S.correnti.polar - 57) * 0.03 + (p.fiducia - 45) * 0.02 } : { testo: "È all’opposizione con te", v: 0.5 + (p.fiducia - 45) * 0.03 });
  else if (S.governo.tecnico && !suo) m.push({ testo: dentro ? "Sostiene il governo tecnico" : "È all’opposizione", v: dentro ? 1.5 : -2.4 });
  else if (suo) m.push({ testo: "È il partito che la propone", v: 2.4 });
  else if (it.autore == "governo" && p.id == S.io.partito && S.contro?.linee[it.legge]) { const l = S.contro.linee[it.legge]!.l; m.push({ testo: l == "accordo" ? "Hai scelto di votarla" : l == "astensione" ? "Hai scelto l’astensione" : "Hai scelto di votare contro", v: l == "accordo" ? 8 : -8 }); }
  else if (dentro && it.autore == "governo" && S.ruolo != "governo") m.push({ testo: crepa(S, p.id) > 45 ? "È nella maggioranza, ma controvoglia" : "È nella maggioranza", v: 1.15 - (crepa(S, p.id) - 25) * 0.035 });
  else if (dentro) m.push({ testo: "È nella maggioranza", v: 0.55 + (p.fiducia - 50) * 0.04 });
  else if (it.autore == "governo" && p.id == S.io.partito && S.peso?.appoggio) m.push({ testo: "Sostiene il governo da fuori", v: 0.9 });
  else m.push({ testo: "È all’opposizione", v: -3.3 - (S.correnti.polar - 57) * 0.03 - (S.fronte - 50) * 0.012 });
  /* a sinistra le stesse rotture si presentano in nome del popolo: chi crede nell'uguaglianza ci mette più tempo a riconoscerle */
  const popolo = !!L.svolta && !it.abroga && S.partiti[autore]!.pos.e < -6 && p.pos.e < -2 ? 0.25 : 1, idea = accordo(p, L, it) * popolo, mai = p.idea.mai.includes(L.id) && !it.abroga;
  if (Math.abs(idea) > 0.1) m.push({ testo: mai ? "Per lui è una linea rossa" : p.idea.vuole.includes(L.id) && !it.abroga ? "È una sua battaglia" : perche(p, scala(L.assi, segno), idea < 0), v: idea * (suo ? (idea < 0 ? 0.95 : 0.5) : dentro || idea < 0 ? 1 : 0.7) });
  let t = 0; for (const k of p.temi) t += (L.effetti[k as Voce] ?? 0) * segno;
  if (Math.abs(t) > 1) m.push({ testo: t > 0 ? "Aiuta un tema a cui tiene" : "Peggiora un tema a cui tiene", v: tra(t * 0.09, -1.3, 1.1) });
  const g = gradimento(L, it.forza) * segno;
  if (Math.abs(g) > 0.25) m.push({ testo: g > 0 ? "Piace agli elettori" : "Agli elettori non piace", v: tra(g * 0.4, -1.4, 0.9) });
  if (L.sistema) m.push({ testo: "Fa i conti sui propri seggi", v: seggiGuadagnati(L.sistema, S.sistema, p.base, p) });
  /* chi paga sposta i voti: tanto di più quanto più c'è da trovare fuori dal margine */
  if (ct.resto >= 0.3) {
    const c = { tagli: 5, imposte: -4, patrimoni: -8, fondi: 0, deficit: 0 }[it.copertura], peso = tra(0.35 + ct.resto * 0.14, 0.35, 0.95), v = it.copertura == "deficit" ? -(0.35 + Math.max(0, p.pos.u) * 0.09) * peso : it.copertura == "fondi" ? p.pos.u * 0.05 : vicinanza(p.pos, { e: c }) * peso * (vicinanza(p.pos, { e: c }) > 0 ? 0.4 : 1.4);
    if (Math.abs(v) > 0.1) m.push({ testo: it.copertura == "deficit" ? "Non vuole altro debito" : v > 0 ? "Approva chi la paga" : "Non vuole che paghi quella parte", v });
  }
  if (it.autore == "io" && dentro && !suo && ct.margine > 0.3) { const c = margine(S).chieste.find((x) => x.partito == p.id && !x.esito); if (c && libero(S, it.legge) - ct.margine < c.mld) m.push({ testo: "Quei soldi li aveva chiesti per altro", v: -0.7 }); }
  if (dentro && ct.costo > 4) m.push({ testo: "Costa molto", v: -tra((ct.costo - 3) * 0.1, 0, 1.2) });
  /* Un alleato d'accordo con la legge non la affossa: segnala il problema, ma resta. Chi è già contrario ne approfitta. */
  const nervi = idea > 0.6 ? 0.9 : dentro ? 1.35 : 1.1, N = (k: string, testo: string, v: number) => { if (mn.some((x) => x.chiave == k)) m.push({ testo, v: -v * nervi }); };
  N("soldi", "I soldi non ci sono", 1.3);
  for (const x of mn) if (x.chiave.startsWith("potere:")) { const k = x.chiave.slice(7) as Potere, P = POTERI[k], vic = Object.keys(P.pos).length ? tra(0.95 + vicinanza(p.pos, P.pos) * 0.28, 0.45, 1.7) : 1; m.push({ testo: P.nome + " contro la legge", v: -vic * nervi }); } else if (x.chiave.startsWith("legge:")) m.push({ testo: "Prima serviva un’altra legge", v: -nervi });
  N("paese", "Il Paese non è convinto", 1.1); N("clima", "Il Paese non è pronto", 1.4); N("urgenza", "Non vede l’urgenza", 1);
  const fragile = (ct.rincaro - 1) * 2.4; if (fragile > 0.1) m.push({ testo: "Gli uffici non sono pronti", v: -fragile * nervi });
  const gia = !it.abroga && !suo && !mai ? maturata(S, L.id) : 0; if (gia > 0.1) m.push({ testo: "Se ne discute da anni", v: gia });
  if (L.svolta && !it.abroga) { const paura = L.svolta * tra(1 - (clima(S) - 48) / 36, 0.12, 1) * (popolo < 1 ? 0.6 : 1) * (suo ? 0.7 : p.nato > -99 && p.antisistema ? 0.5 : dentro ? 1.25 : 1.6); m.push({ testo: "Teme per le garanzie democratiche", v: -paura });
    /* ogni rottura rende più facile la successiva, ma solo in un Paese spaventato e tra chi sta già da quella parte */
    const fatte = S.vigore.filter((v) => v.autore == it.autore && LEGGI[v.legge]!.svolta && v.attuata > 0.5).length, vicino = popolo < 1 || (S.partiti[autore]!.pos.s > 4 && p.pos.s > 2);
    if (fatte && dentro && vicino) m.push({ testo: "La strada è già aperta", v: Math.min(3, fatte) * (popolo < 1 ? 2.3 : 1.5) * tra((clima(S) - 46) / 20, 0, 1) }); }
  const ratifica = dentro && S.ordine ? Math.max(0, 48 - S.ordine.g.camere) * 0.09 : 0; if (ratifica > 0.2) m.push({ testo: "Un Parlamento debole ratifica", v: ratifica });
  const fretta = it.autore == "io" && dentro && !it.abroga ? affanno(S) : 0; if (fretta > 0) m.push({ testo: "Troppe riforme insieme", v: -Math.min(2.4, fretta * 0.35) });
  /* il patto firmato alla nascita del governo vale anche in aula */
  const patto = it.autore == "io" && !it.abroga && dentro ? S.patti?.find((x) => x.stato == "aperto" && x.legge == L.id) : undefined;
  if (patto && patto.tipo == "fai") m.push({ testo: "È scritta nel patto di governo", v: patto.p == p.id ? 1.5 : 0.8 }); else if (patto && patto.p == p.id) m.push({ testo: "Avevi promesso di non farla", v: -2.2 });
  const cons = consenso(S);
  if (dentro && Math.abs(cons - 44) > 2) m.push({ testo: cons > 44 ? "Il governo è popolare" : "Il governo è in calo", v: tra((cons - 44) * 0.05, -1.2, 0.7) });
  if (it.concessioni[p.id]) m.push({ testo: it.concessioni[p.id]! > 0 ? "Ha ottenuto qualcosa" : "Si è sentito ignorato", v: it.concessioni[p.id]! });
  const uniti = it.autore == "io" && !it.abroga ? compattezza(S, p, L.id) : 0; if (uniti) m.push({ testo: uniti >= 1 ? "Ha promesso un voto compatto" : "Disciplina di coalizione", v: uniti >= 1 ? 2.6 : 0.5 });
  if (it.fiducia) m.push({ testo: dentro ? "C’è la fiducia: chi vota no fa cadere il governo" : "C’è la fiducia", v: dentro ? (mai ? 1.2 : 2.1) : -1.6 });
  const v = somma(m.map((x) => x.v)), pos = { ...p.pos }; for (const a in p.idea.ala[2]) pos[a as Asse] = tra(pos[a as Asse] + p.idea.ala[2][a as Asse]!, -10, 10);
  /* l'ala interna vota con le proprie idee; più il partito è unito, più si allinea */
  const d = accordo(p, L, it, pos) * popolo - idea; return { v, ala: v + d * (suo ? 0.7 : 1) * tra((100 - p.unita) / 45, 0.25, 1.4), idea, motivi: m };
}
/** Il tuo partito, quando hai scelto di astenerti su una legge di chi governa. */
const siAstiene = (S: Stato, p: Partito, it: Iter) => it.autore == "governo" && p.id == S.io.partito && S.contro?.linee[it.legge]?.l == "astensione";
const scala = (a: Assi, k: number): Assi => Object.fromEntries(Object.entries(a).map(([x, v]) => [x, v! * k]));
export const quotaPartito = (p: Partito, f: { v: number; ala: number }) => quotaSi(f.v) * (1 - p.idea.ala[1]) + quotaSi(f.ala) * p.idea.ala[1];
const MAGG: Record<string, number> = { attuale: 0.4, proporzionale: -1, tedesco: -0.6, mattarellum: 0.55, rosatellum: 0.2, inglese: 1, doppioturno: 0.7, alternativo: 0.45, sindaco: 0.85 };
export function seggiGuadagnati(nuovo: string, ora: string, q: number, p: Partito): number {
  const d = (MAGG[nuovo] ?? 0) - (MAGG[ora] ?? 0);
  return tra(d * ((q - 11) / 3) + (p.polo && d > 0 ? 0.5 : 0) + (nuovo == "tedesco" && q < 5 ? -3 : 0), -4, 3);
}
export const consenso = (S: Stato) => { let t = 0; for (const g in GRUPPI) t += GRUPPI[g as keyof typeof GRUPPI].peso * S.giudizio[g as keyof typeof GRUPPI]; return t; };

export interface Previsione { si: number; min: number; max: number; serve: number; prob: number; presenti: number }
/* in ogni gruppo qualcuno manca o vota di testa sua: una maggioranza di pochi seggi non è mai al sicuro */
const quotaSi = (x: number) => tra(logistica(x), 0.004, 0.955);
/** Il favore di ogni partito, calcolato una volta sola per le due Camere. */
const umoriDi = (S: Stato, it: Iter) => { const mn = mancanti(S, it), ct = conto(S, it, mn); return new Map(Object.values(S.partiti).filter((p) => (p.camera || p.senato) && !siAstiene(S, p, it)).map((p) => [p, quotaPartito(p, favore(S, p, it, mn, ct))])); };
export function previsione(S: Stato, it: Iter, ramo: "camera" | "senato", Q = umoriDi(S, it)): Previsione {
  let si = 0, no = 0, va = 0;
  for (const p of Object.values(S.partiti)) {
    const n = p[ramo]; if (!n || siAstiene(S, p, it)) continue;
    const q = Q.get(p)!, w = 1 + Math.max(0, 70 - p.unita) / 40, as = S.governo.partiti.includes(p.id) ? 0.35 : 0.08;
    si += n * q; no += n * (1 - q) * (1 - as); va += n * q * (1 - q) * w * w * 2.2 + n * 0.02;
  }
  if (ramo == "senato") { si += SENATORI_VITA * 0.5; no += SENATORI_VITA * 0.3; va += 1; }
  const tot = ramo == "camera" ? 400 : 200, assoluta = it.fase == "camera2" || it.fase == "senato2";
  const serve = assoluta ? tot / 2 + 1 : Math.floor((si + no) / 2) + 1, sd = Math.sqrt(va) * (assoluta ? 1 : 0.92) + 0.8;
  const margine = assoluta ? si - serve + 0.5 : (si - no) / 2;
  return { si: Math.round(si), min: Math.max(0, Math.round(si - 1.3 * sd)), max: Math.min(tot, Math.round(si + 1.3 * sd)), serve, prob: 1 - oltre(margine / sd), presenti: Math.round(si + no) };
}
/** Probabilità di superare entrambe le Camere. */
export const passera = (S: Stato, it: Iter) => { const Q = umoriDi(S, it); return previsione(S, it, "camera", Q).prob * previsione(S, it, "senato", Q).prob; };

export function vota(S: Stato, it: Iter, ramo: "camera" | "senato"): Voto {
  const gruppi: Voto["gruppi"] = []; let si = 0, no = 0, ast = 0;
  for (const p of Object.values(S.partiti)) {
    const n = p[ramo]; if (!n) continue; if (siAstiene(S, p, it)) { gruppi.push({ id: p.id, si: 0, no: 0, ast: n }); ast += n; continue; }
    const q = quotaPartito(p, favore(S, p, it)), w = 1 + Math.max(0, 70 - p.unita) / 40;
    const y = tra(Math.round(n * q + campana(S) * Math.sqrt(n * q * (1 - q) * 2.2) * w), 0, n), r = n - y;
    const a = Math.round(r * (S.governo.partiti.includes(p.id) ? 0.35 : 0.08));
    gruppi.push({ id: p.id, si: y, no: r - a, ast: a }); si += y; no += r - a; ast += a;
  }
  if (ramo == "senato") { const y = 2 + Math.round(campana(S) * 0.7); gruppi.push({ id: "vita", si: tra(y, 0, 4), no: 1, ast: SENATORI_VITA - 1 - tra(y, 0, 4) }); si += tra(y, 0, 4); no += 1; ast += SENATORI_VITA - 1 - tra(y, 0, 4); }
  const tot = ramo == "camera" ? 400 : 200, assoluta = it.fase == "camera2" || it.fase == "senato2";
  const serve = assoluta ? tot / 2 + 1 : Math.floor((si + no) / 2) + 1;
  return { ramo, si, no, ast, serve, passa: si >= serve, gruppi, mese: S.mese, legge: it.legge };
}
/** Seggi della maggioranza. */
export const seggi = (S: Stato, ps: string[], ramo: "camera" | "senato") => somma(ps.map((p) => S.partiti[p]?.[ramo] ?? 0));
/** Chi vota la fiducia: i partiti di governo, più chi li sostiene da fuori. */
export const sostengono = (S: Stato) => (S.peso?.appoggio && !S.governo.partiti.includes(S.io.partito) ? [...S.governo.partiti, S.io.partito] : S.governo.partiti);
export const haMaggioranza = (S: Stato, ps = sostengono(S)) => seggi(S, ps, "camera") >= 201 && seggi(S, ps, "senato") >= 101;
