/* LA RETE: il cuore del gioco.
   Seguo sei idee del rizoma di Deleuze e Guattari (Mille piani, 1980), tradotte in regole:
   1. Connessione: ogni nodo si collega a qualunque altro -> un solo elenco di legami (contenuti/legami.ts).
   2. Eterogeneità: economia, idee, poteri, persone stanno nella stessa rete -> una sola scala e una sola legge di movimento.
   3. Molteplicità: nessun nodo comanda -> il potere si calcola dalla posizione nella rete, non si assegna.
   4. Rottura: un legame può spezzarsi e la rete riparte altrove -> legami che si allentano, si rafforzano o si accendono.
   5. Mappa: chi gioca vede e modifica la rete -> `cause` dice perché ogni numero si muove.
   6. Non ricalco: la stessa mossa in un'altra partita dà un altro esito -> tutto dipende dallo stato dei legami. */
import { DORMIENTI, LEGAMI } from "../contenuti/legami";
import { CORRENTI, ECONOMIA, ENTRATE, FUORI, GRUPPI, POTERI, SPESE, TENSIONI, VOCI } from "../contenuti/paese";
import { LEGGI } from "../contenuti/leggi";
import { campana, tra } from "./caso";
import { bisogno, effettoVoce, peso } from "./paese";
import type { Asse, Corrente, Gruppo, Legame, Nodo, NodoEconomia, NodoFuori, Potere, Stato, Tensione, Voce, VoceEntrata, VoceSpesa } from "./tipi";

export type Famiglia = "paese" | "economia" | "mondo" | "potere" | "corrente" | "gruppo";
export interface DatiNodo { id: Nodo; nome: string; cosa: string; famiglia: Famiglia; riposo: number; /** 1 alto è bene, -1 alto è male, 0 dipende */ bene: 1 | -1 | 0; rapidita: number; rumore: number }
export const NODI = {} as Record<Nodo, DatiNodo>;
const metti = (id: string, x: Omit<DatiNodo, "id">) => { NODI[id as Nodo] = { id: id as Nodo, ...x }; };
for (const k in VOCI) metti(k, { nome: VOCI[k as Voce].nome, cosa: VOCI[k as Voce].cosa, famiglia: "paese", riposo: VOCI[k as Voce].via, bene: 1, rapidita: 0.085, rumore: 0.22 });
for (const k in ECONOMIA) metti(k, { ...ECONOMIA[k as NodoEconomia], famiglia: "economia", riposo: 50, rapidita: 0.15, rumore: 0.8 });
for (const k in TENSIONI) metti(k, { nome: TENSIONI[k as Tensione].nome, cosa: TENSIONI[k as Tensione].cosa, famiglia: "mondo", riposo: TENSIONI[k as Tensione].riposo, bene: -1, rapidita: 0.04, rumore: 1.5 });
for (const k in FUORI) metti(k, { ...FUORI[k as NodoFuori], famiglia: "mondo", riposo: 50, bene: 0, rapidita: 0.3, rumore: 0 });
for (const k in POTERI) metti(k, { nome: POTERI[k as Potere].nome, cosa: POTERI[k as Potere].cosa, famiglia: "potere", riposo: POTERI[k as Potere].via, bene: 1, rapidita: 0.07, rumore: 0.5 });
for (const k in CORRENTI) metti(k, { nome: CORRENTI[k as Corrente].nome, cosa: CORRENTI[k as Corrente].cosa, famiglia: "corrente", riposo: CORRENTI[k as Corrente].via, bene: k == "diritti" || k == "ecologia" || k == "pace" || k == "tecno" || k == "identita" ? 0 : -1, rapidita: 0.09, rumore: 0.6 });
for (const k in GRUPPI) metti(k, { nome: GRUPPI[k as Gruppo].nome, cosa: GRUPPI[k as Gruppo].cosa, famiglia: "gruppo", riposo: 46, bene: 1, rapidita: 0.2, rumore: 0.5 });
export const ORDINE = Object.keys(NODI) as Nodo[];
const POSTO = Object.fromEntries(ORDINE.map((k, i) => [k, i])) as Record<Nodo, number>;
export const chiave = (l: Legame) => l.da + ">" + l.a;

/* Ogni nodo si legge sulla stessa scala 0-100, anche quando sotto c'è un numero vero come lo spread. */
export function valore(S: Stato, k: Nodo): number {
  if (k in VOCI) return S.voci[k as Voce];
  if (k in TENSIONI) return S.mondo[k as Tensione];
  if (k in POTERI) return S.poteri[k as Potere];
  if (k in CORRENTI) return S.correnti[k as Corrente];
  if (k in GRUPPI) return S.giudizio[k as Gruppo];
  const C = S.conti;
  switch (k) {
    case "crescita": return tra(50 + (C.crescita - 0.65) * 11, 0, 100);
    case "lavoro": return tra(50 + (6.4 - C.disoccupazione) * 7, 0, 100);
    case "prezzi": return tra(50 + (C.inflazione - 2.2) * 8, 0, 100);
    case "spread": return tra(50 + (C.spread - 100) / 5, 10, 130);
    case "deficit": return tra(50 + (C.ultimoDeficit - 2.9) * 9, 0, 110);
    case "usa": return 50 + (S.leaderMondo.usa?.or ?? 0) * 5;
    default: { const l = ["ger", "fra", "gbr", "spa", "pol"].map((p) => S.leaderMondo[p]?.or ?? 2); return 50 + l.reduce((a, b) => a + b, 0); }
  }
}
export const scarto = (S: Stato, k: Nodo) => valore(S, k) - NODI[k].riposo;
/** Scarto di qualche mese fa: i legami lenti guardano il passato. */
const scartoAllora = (S: Stato, k: Nodo, r: number) => (r && S.tracce.length >= r ? S.tracce[S.tracce.length - r]![POSTO[k]]! : scarto(S, k));
const PER_ARRIVO: Partial<Record<Nodo, Legame[]>> = {}, PER_PARTENZA: Partial<Record<Nodo, Legame[]>> = {};
for (const l of [...LEGAMI, ...DORMIENTI]) { (PER_ARRIVO[l.a] ??= []).push(l); (PER_PARTENZA[l.da] ??= []).push(l); }
const NOTI = new Map([...LEGAMI, ...DORMIENTI].map((l) => [l, chiave(l)])), DORME = new Set(DORMIENTI.map(chiave)), DORMONO = new Set([...LEGAMI, ...DORMIENTI].filter((l) => DORME.has(chiave(l))));
export const vivo = (S: Stato, l: Legame) => { const k = NOTI.get(l)!; return DORMONO.has(l) && !S.accesi.includes(k) ? 0 : (S.vivi[k] ?? 1) * (S.forze?.[l.da as Potere] ?? 1); };
export const legamiVerso = (S: Stato, k: Nodo) => (PER_ARRIVO[k] ?? []).filter((l) => vivo(S, l) > 0);
export const legamiDa = (S: Stato, k: Nodo) => (PER_PARTENZA[k] ?? []).filter((l) => vivo(S, l) > 0);
export const tuttiLegami = (S: Stato) => [...LEGAMI, ...DORMIENTI].filter((l) => vivo(S, l) > 0);

export interface Causa { nome: string; v: number; perche: string; nodo?: Nodo }
/** Tutto ciò che spinge un nodo, con il motivo. È la stessa formula che lo muove: non c'è altro nascosto. */
export function cause(S: Stato, k: Nodo): Causa[] {
  const l: Causa[] = [];
  for (const g of PER_ARRIVO[k] ?? []) { const z = vivo(S, g); if (!z) continue; const v = scartoAllora(S, g.da, g.ritardo) * g.forza * z; if (Math.abs(v) > 0.05) l.push({ nome: NODI[g.da].nome, v, perche: g.perche, nodo: g.da }); }
  if (k in VOCI) l.push(...causePaese(S, k as Voce));
  if (k in CORRENTI || k in POTERI) {
    let t = 0; const c: Causa[] = [];
    for (const v of S.vigore) { const L = LEGGI[v.legge]!, e = k in CORRENTI ? L.correnti?.[k as Corrente] : undefined; if (e) { const x = e * peso(v) * Math.max(0.25, 1 - (S.mese - v.dal) / 60); t += x; c.push({ nome: L.nome, v: x, perche: x > 0 ? "la legge la alimenta" : "la legge la spegne" }); } }
    const s = Math.abs(t) > 1 ? (22 * Math.tanh(Math.abs(t) / 22)) / Math.abs(t) : 1; c.forEach((x) => l.push({ ...x, v: x.v * s }));
  }
  if (k in POTERI) { const v = ideeEpoteri(S, k as Potere); if (Math.abs(v) > 0.3) l.push({ nome: "Idee del governo", v, perche: v > 0 ? "la pensate in modo simile" : "la pensate in modo opposto" }); }
  /* una grande riforma resta: chi ci ha perso non lo dimentica finché governa chi la difende */
  if (k in POTERI) {
    const capo = S.partiti[S.governo.partiti[0] ?? ""], c: Causa[] = []; let t = 0;
    for (const v of S.vigore) { const L = LEGGI[v.legge]!, e = L.taglia == 3 && v.dal >= -8 && capo ? L.poteri?.[k as Potere] : undefined; if (!e || (capo!.idea.mai.includes(L.id) && v.gov != S.governo.nome)) continue; const x = e * peso(v) * 0.4 * Math.max(0.45, 1 - (S.mese - v.dal) / 140); t += x; c.push({ nome: L.nome, v: x, perche: x > 0 ? "la riforma gli ha dato spazio" : "la riforma gli ha tolto spazio" }); }
    const s = Math.abs(t) > 1 ? (12 * Math.tanh(Math.abs(t) / 12)) / Math.abs(t) : 1; c.forEach((x) => l.push({ ...x, v: x.v * s }));
  }
  /* chi perde sempre smette di fidarsi delle regole: più a lungo governa la stessa parte, più il Paese si divide */
  const anni = (S.mese - S.potere) / 12 - 4, lungo = anni > 0 && !S.governo.tecnico ? ({ polar: 1.7, rabbia: 1, conflitto: 1 } as Partial<Record<Nodo, number>>)[k] : 0;
  if (lungo) l.push({ nome: "Sempre gli stessi al governo", v: Math.min(9 * lungo, anni * lungo), perche: "chi perde da anni non si sente più rappresentato" });
  const s = S.spinte[k]; if (s) l.push({ nome: "Fatti recenti", v: s, perche: "un effetto che svanisce nel tempo" });
  return l.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
/** Un potere guarda le idee di chi governa, pesate per i seggi. */
export function ideeEpoteri(S: Stato, k: Potere): number {
  const P = POTERI[k].pos, t = S.governo.partiti.reduce((a, p) => a + (S.partiti[p]?.camera ?? 0), 0) || 1; let d = 0, n = 0;
  if (S.governo.tecnico) return 0;
  for (const a in P) { let m = 0; for (const p of S.governo.partiti) m += ((S.partiti[p]?.pos[a as Asse] ?? 0) * (S.partiti[p]?.camera ?? 0)) / t; d += Math.abs(m - P[a as Asse]!); n++; }
  return n ? tra((6 - d / n) * 1.5, -10, 8) : 0;
}
/** Per il Paese contano anche spesa, tasse, leggi in vigore e tendenze lunghe. */
function causePaese(S: Stato, k: Voce): Causa[] {
  const l: Causa[] = [];
  for (const s in SPESE) { const c = SPESE[s as VoceSpesa].voci[k]; if (c) { const v = (S.conti.spese[s as VoceSpesa] - bisogno(S, s as VoceSpesa)) * c; if (Math.abs(v) > 0.1) l.push({ nome: "Spesa: " + SPESE[s as VoceSpesa].nome.toLowerCase(), v, perche: v > 0 ? "si spende più di quanto serve per restare fermi" : "i bisogni crescono più dei soldi" }); } }
  for (const s in ENTRATE) { const c = ENTRATE[s as VoceEntrata].voci[k]; if (c) { const v = (S.conti.entrate[s as VoceEntrata] - ENTRATE[s as VoceEntrata].via) * c; if (Math.abs(v) > 0.1) l.push({ nome: ENTRATE[s as VoceEntrata].nome, v, perche: v > 0 ? "si paga meno di prima" : "si paga più di prima" }); } }
  let pos = 0, neg = 0; const leggi: Causa[] = [];
  for (const v of S.vigore) {
    const e = LEGGI[v.legge]?.effetti[k] ?? v.extra?.voci[k]; if (!e) continue; const x = effettoVoce(v, k); if (x > 0) pos += x; else neg += x;
    leggi.push({ nome: LEGGI[v.legge]!.nome, v: x, perche: v.attuata < 0.95 ? `attuata al ${Math.round(v.attuata * 100)}%` : e > 0 && x < 0 ? "applicata male, spreca risorse" : v.resa < 0.7 ? "funziona meno del previsto" : "a regime" });
  }
  const sp = pos ? (30 * Math.tanh(pos / 30)) / pos : 1, sn = neg ? (30 * Math.tanh(-neg / 30)) / -neg : 1; /* molte leggi sullo stesso tema rendono sempre meno */
  for (const x of leggi) l.push({ ...x, v: x.v * (x.v > 0 ? sp : sn) });
  const a = S.mese / 12, T: Partial<Record<Voce, [string, number, string]>> = {
    nascite: ["Invecchiamento", Math.min(9, a * 0.45), "ci sono meno persone in età di avere figli"], digitale: ["Corsa tecnologica", Math.min(12, a * 0.8), "chi resta fermo dipende dagli altri"],
    territorio: ["Clima che cambia", Math.min(12, a * 0.7), "eventi estremi più frequenti"], casa: ["Case che mancano", Math.min(8, a * 0.6), "si costruisce meno di quanto serve nelle città"] };
  /* anni di economia ferma o in crescita arrivano nelle buste paga, nelle scelte dei giovani, nella fiducia */
  const eco = ({ salari: 5, giovani: 4.5, fiducia: 2, industria: 2.5 } as Partial<Record<Voce, number>>)[k], m = eco ? tra(((S.conti.media ?? S.conti.crescita) - 0.5) * eco, -9, 6) : 0; if (Math.abs(m) > 0.3) l.push({ nome: m > 0 ? "Anni di crescita" : "Anni di economia ferma", v: m, perche: m > 0 ? "c’è più da dividere" : "c’è meno da dividere" });
  const t = T[k]; if (t && t[1] > 0.1) l.push({ nome: t[0], v: -t[1], perche: t[2] });
  return l;
}
export const spintaRete = (S: Stato, k: Nodo) => cause(S, k).reduce((a, x) => a + x.v, 0);
/** Più ci si allontana dal punto di riposo, più ogni passo costa: nessun Paese migliora o crolla per sempre. */
const LARGO = 27;
export const meta = (S: Stato, k: Nodo) => tra(NODI[k].riposo + LARGO * Math.tanh(spintaRete(S, k) / LARGO), 4, 96);

/** IL POTERE: quanto un nodo riesce a muovere gli altri, da vicino e a due passi, attraverso legami vivi. */
export function influenze(S: Stato): Record<Nodo, number> {
  const uno = {} as Record<Nodo, number>, due = {} as Record<Nodo, number>;
  for (const k of ORDINE) uno[k] = legamiDa(S, k).reduce((a, l) => a + Math.abs(l.forza) * vivo(S, l), 0);
  for (const k of ORDINE) due[k] = uno[k] + legamiDa(S, k).reduce((a, l) => a + Math.abs(l.forza) * vivo(S, l) * uno[l.a] * 0.6, 0);
  /* un attore in tensione usa di più i legami che ha */
  for (const k of ORDINE) due[k] *= 1 + Math.min(0.6, Math.abs(scarto(S, k)) / 60);
  return due;
}
export function classificaPoteri(S: Stato): { k: Potere; forza: number; rapporto: number }[] {
  const f = influenze(S), l = (Object.keys(POTERI) as Potere[]).map((k) => ({ k, forza: f[k], rapporto: S.poteri[k] })), m = Math.max(...l.map((x) => x.forza));
  return l.map((x) => ({ ...x, forza: Math.round((x.forza / m) * 100) })).sort((a, b) => b.forza - a.forza);
}
/** Quanto la rete dei poteri sostiene chi governa: il potere è una relazione, non un possesso. */
export const sostegno = (S: Stato) => { const c = classificaPoteri(S), t = c.reduce((a, x) => a + x.forza, 0); return c.reduce((a, x) => a + x.forza * x.rapporto, 0) / t; };

/** Un mese di rete: prima si calcolano tutte le mete, poi tutti i nodi si muovono insieme. */
export function muoviRete(S: Stato): string[] {
  const m = {} as Record<Nodo, number>, novita: string[] = [];
  for (const k of ORDINE) m[k] = meta(S, k);
  const passo = (k: Nodo, v: number) => tra(v + (m[k] - v) * NODI[k].rapidita + campana(S) * NODI[k].rumore, 3, 97);
  for (const k in VOCI) { const v = k as Voce; S.voci[v] = passo(v, S.voci[v]); S.abitudine[v] += (S.voci[v] - S.abitudine[v]) * 0.022; }
  for (const k in TENSIONI) S.mondo[k as Tensione] = passo(k as Nodo, S.mondo[k as Tensione]);
  for (const k in POTERI) S.poteri[k as Potere] = passo(k as Nodo, S.poteri[k as Potere]);
  for (const k in CORRENTI) S.correnti[k as Corrente] = passo(k as Nodo, S.correnti[k as Corrente]);
  for (const k in S.spinte) { const v = S.spinte[k]! * 0.92; if (Math.abs(v) < 0.2) delete S.spinte[k]; else S.spinte[k] = v; }
  /* i legami imparano: chi lavora si rafforza, chi viene smentito dai fatti si allenta */
  for (const l of tuttiLegami(S)) {
    const c = chiave(l), v = S.vivi[c] ?? 1, segnale = (Math.sign(l.forza) * scarto(S, l.da) * scarto(S, l.a)) / 160;
    const n = tra(v + Math.tanh(segnale) * 0.016 - (v - 1) * 0.012, 0.35, 1.7);
    if (v < 1.35 && n >= 1.35) novita.push("forte:" + c); if (v > 0.6 && n <= 0.6) novita.push("debole:" + c);
    S.vivi[c] = Math.round(n * 1000) / 1000;
  }
  for (const l of DORMIENTI) { const c = chiave(l); if (S.accesi.includes(c)) { if (Math.abs(scarto(S, l.da)) < 4 && (S.vivi[c] ?? 1) < 0.7) { S.accesi = S.accesi.filter((x) => x != c); novita.push("spento:" + c); } continue; }
    if (Math.abs(scarto(S, l.da)) > 9 && Math.abs(scarto(S, l.a)) > 5 && Math.sign(scarto(S, l.da) * scarto(S, l.a)) == Math.sign(l.forza)) { S.accesi.push(c); S.vivi[c] = 1; novita.push("nuovo:" + c); } }
  S.tracce.push(ORDINE.map((k) => Math.round(scarto(S, k) * 10) / 10)); if (S.tracce.length > 12) S.tracce.shift();
  return novita;
}
export const legame = (c: string) => [...LEGAMI, ...DORMIENTI].find((l) => chiave(l) == c);
/** Una spinta improvvisa su un nodo qualunque: poi ci pensa la rete a portarla altrove. */
export const spingi = (S: Stato, k: Nodo, v: number) => { S.spinte[k] = tra((S.spinte[k] ?? 0) + v, -28, 28); };
/** Dove arriva una spinta: i nodi raggiunti in uno o due passi. Serve a mostrare le conseguenze prima di decidere. */
export function onda(S: Stato, partenza: Partial<Record<Nodo, number>>): { k: Nodo; v: number; via?: Nodo; perche?: string }[] {
  const o: Partial<Record<Nodo, { v: number; via?: Nodo; perche?: string }>> = {};
  const aggiungi = (k: Nodo, v: number, via?: Nodo, perche?: string) => { const x = (o[k] ??= { v: 0 }); if (Math.abs(v) > Math.abs(x.v)) { x.via = via; x.perche = perche; } x.v += v; };
  let fronte = Object.entries(partenza) as [Nodo, number][];
  for (let p = 0; p < 2; p++) { const nuovo: [Nodo, number][] = []; for (const [k, v] of fronte) for (const l of legamiDa(S, k)) { if (l.a in partenza) continue; const x = v * l.forza * vivo(S, l); if (Math.abs(x) > 0.25) { aggiungi(l.a, x, k, l.perche); nuovo.push([l.a, x]); } } fronte = nuovo; }
  return Object.entries(o).map(([k, x]) => ({ k: k as Nodo, ...x! })).filter((x) => Math.abs(x.v) > 0.4).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
