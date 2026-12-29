/* Il tempo delle grandi riforme. Una legge approvata è solo l'inizio: quando comincia a funzionare qualcuno decide come.
   La programmazione quinquennale si programma davvero: priorità, soldi, territori, una verifica l'anno, un bilancio alla fine.
   Decide chi guida il governo. Un alleato propone e pesa per quanto conta; chi sta fuori può appoggiare, chiedere o contestare. */
import { LEGGI } from "../contenuti/leggi";
import { SCELTE_RIFORME, type OpzioneRiforma } from "../contenuti/scelte-riforme";
import { VOCI } from "../contenuti/paese";
import { caso, somma, tra } from "./caso";
import { tettoDeficit } from "./conti";
import { muovi } from "./contro";
import { gradimento } from "./leggi";
import { impegna, libero } from "./margine";
import { grande } from "./paese";
import { vicinanza } from "./parlamento";
import { pesoAlleato, tira } from "./peso-alleato";
import { ideeDi } from "./piano";
import { camereSciolte, fatto, nota, ricorda } from "./politica";
import { spingi } from "./rete";
import { nelGoverno, socioMinore } from "./ruolo";
import type { Assi, Gruppo, InVigore, Momento, Quinquennio, Stato, Voce } from "./tipi";
import { capacita } from "./uffici";

const min = (t: string) => t[0]!.toLowerCase() + t.slice(1), nome = (k: Voce) => VOCI[k].nome;
/** Il nome di un tema dentro una frase. */
export const inFrase = (k: Voce) => (k == "sud" ? "Mezzogiorno" : nome(k).toLowerCase());
export const elencoVoci = (l: Voce[]) => l.map(inFrase).join(", ").replace(/, ([^,]*)$/, " e $1");
const capo = (S: Stato) => S.partiti[S.governo.partiti[0] ?? ""], conti = (S: Stato) => S.ministri.conti;
/** Un sì è più facile se la legge porta la tua firma. */
const firma = (S: Stato, v: InVigore) => (v.autore == "io" ? 0.2 : 0);
const inteso = (S: Stato, a: Assi) => vicinanza(ideeDi(S), a);
export const inParole = (p: number) => (p > 0.75 ? "molto probabile" : p > 0.55 ? "probabile" : p > 0.38 ? "incerto" : p > 0.2 ? "difficile" : "quasi impossibile");
const spesa = (S: Stato, mld: number) => (mld * S.conti.pil) / 2330;

/* ---------- Le altre grandi riforme: una scelta ---------- */
export type Voce3 = "io" | "chiedi" | "appoggia" | "contesta";
export const domanda = (id: string) => SCELTE_RIFORME[id];
/** Quanto è probabile che chi governa segua la tua indicazione. */
export function probIndica(S: Stato, v: InVigore, i: number): number {
  if (S.ruolo == "governo") return 1; const o = SCELTE_RIFORME[v.legge]!.o[i]!, sua = altrui(S, v) == i ? 0.35 : 0, a = inteso(S, o.a) * 0.06;
  return socioMinore(S) ? tra(0.12 + pesoAlleato(S) + firma(S, v) + sua + a, 0.05, 0.95) : tra(0.06 + firma(S, v) + sua * 1.4 + a + ((S.contro?.credito ?? 34) - 40) * 0.003, 0.02, 0.8);
}
/** Quello che farebbe chi governa: le sue idee, poi i conti. Sempre lo stesso finché le cose non cambiano. */
export function altrui(S: Stato, v: InVigore): number {
  const l = SCELTE_RIFORME[v.legge]!.o, rosso = S.conti.ultimoDeficit > tettoDeficit(S); return l.map((o, i) => ({ i, p: inteso(S, o.a) + somma(Object.entries(o.e).map(([k, x]) => x! * tra((60 - S.voci[k as Voce]) / 20, 0.2, 1.6))) * 0.12 - o.mld * (rosso ? 0.35 : 0.12) + o.cr * 8 })).sort((a, b) => b.p - a.p)[0]!.i;
}
function applica(S: Stato, v: InVigore, i: number, chi: "tu" | "insieme" | "loro") {
  const o = SCELTE_RIFORME[v.legge]!.o[i]!; v.scelta = { i, mese: S.mese, chi }; const x = (v.extra ??= { voci: {} });
  for (const k in o.e) x.voci[k as Voce] = (x.voci[k as Voce] ?? 0) + o.e[k as Voce]!; if (o.mld) x.mld = (x.mld ?? 0) + o.mld; if (o.cr) x.crescita = (x.crescita ?? 0) + o.cr; if (o.r) v.resa = tra(v.resa + o.r, 0.15, 1.15);
  if (chi != "loro" && o.mld > 0 && nelGoverno(S)) impegna(S, spesa(S, o.mld)); for (const g in o.g) ricorda(S, g as Gruppo, o.g[g as Gruppo]! * 1.1, `${LEGGI[v.legge]!.nome}: ${min(o.n)}`);
  fatto(S, "riforma_scelta", 7, { legge: LEGGI[v.legge]!.nome, scelta: o.n, cosa: o.c, chi: chi == "tu" ? S.partiti[S.io.partito]!.leader : S.governo.premier, area: LEGGI[v.legge]!.area }); nota(S, `«${LEGGI[v.legge]!.nome}»: ${min(o.n)}.`);
}
export function decidiRiforma(S: Stato, m: Extract<Momento, { t: "riforma" }>, i: number, come: Voce3): string {
  const v = S.vigore.find((x) => x.legge == m.legge), D = SCELTE_RIFORME[m.legge]; if (!v || !D) return "La legge non è più in vigore."; if (v.scelta) return "La scelta è già stata fatta."; const io = S.partiti[S.io.partito]!, loro = altrui(S, v), C = capo(S);
  if (S.ruolo == "governo") { const o = D.o[i]!; applica(S, v, i, "tu"); for (const id of S.governo.partiti) if (id != io.id) { const a = vicinanza(S.partiti[id]!.pos, o.a); S.partiti[id]!.fiducia = tra(S.partiti[id]!.fiducia + tra(a * 1.2, -5, 3), 2, 98); } return `Deciso: ${min(o.n)}. ${o.c}`; }
  if (come == "chiedi") {
    const si = caso(S) < probIndica(S, v, i), o = D.o[i]!; if (socioMinore(S)) tira(S, loro == i ? 0.2 : 0.8);
    if (si) { applica(S, v, i, "insieme"); io.spinta += 0.01; if (!socioMinore(S)) muovi(S, 1, 4); return `${S.governo.premier} accetta: ${min(o.n)}. ${v.autore == "io" ? "La firma sulla legge è vostra, e si vede." : "Il merito, almeno in parte, è vostro."}`; }
    applica(S, v, loro, "loro"); return `${S.governo.premier} dice no. Il governo sceglie altro: ${min(D.o[loro]!.n)}.`;
  }
  applica(S, v, loro, "loro"); const t = `Il governo sceglie: ${min(D.o[loro]!.n)}.`, bene = gradimento(LEGGI[v.legge]!) > 0;
  if (come == "appoggia") { if (C && socioMinore(S)) C.fiducia = tra(C.fiducia + 4, 2, 98); else if (!socioMinore(S)) muovi(S, -1, 4); io.spinta += bene ? 0.004 : -0.004; return `${t} Voi eravate d’accordo, e l’avete detto.`; }
  if (come == "contesta") { if (C && socioMinore(S)) C.fiducia = tra(C.fiducia - 6, 2, 98); else if (!socioMinore(S)) muovi(S, 5, bene ? -3 : 1); io.spinta += bene ? -0.002 : 0.008; return `${t} Voi l’avete contestato in aula e fuori.`; }
  return t;
}

/* ---------- La programmazione quinquennale ---------- */
export const PRIORITA: Voce[] = ["industria", "sud", "casa", "energia", "sanita", "scuola", "giovani", "salari", "territorio", "digitale", "nascite", "uffici"];
export const SOLDI = [{ nome: "Prudenti", mld: 2, f: 0.7, cosa: "I conti non se ne accorgono, i cantieri nemmeno tanto." }, { nome: "Robusti", mld: 6, f: 1.1, cosa: "Abbastanza per cambiare qualcosa che si veda." }, { nome: "Eccezionali", mld: 12, f: 1.5, cosa: "Una scommessa: se va male, resta il debito." }];
export const LUOGHI: Record<Quinquennio["dove"], { nome: string; cosa: string; e: Partial<Record<Voce, number>>; cr: number; ritmo: number }> = {
  sud: { nome: "Il Mezzogiorno", cosa: "Dove serve di più, e dove gli uffici sono più deboli.", e: { sud: 5, giovani: 1 }, cr: 0.02, ritmo: 0.92 },
  interne: { nome: "Le aree interne", cosa: "Paesi che si svuotano, strade, ambulatori, boschi.", e: { territorio: 4, sanita: 1, nascite: 1 }, cr: 0, ritmo: 0.95 },
  periferie: { nome: "Le periferie delle città", cosa: "Case, trasporti e sicurezza dove vive più gente.", e: { casa: 2, sicurezza: 2, giovani: 2 }, cr: 0.01, ritmo: 1 },
  distretti: { nome: "I distretti industriali", cosa: "Si parte dove è tutto pronto. Il divario si allarga.", e: { industria: 4, sud: -3 }, cr: 0.05, ritmo: 1.1 },
  tutti: { nome: "Tutta l’Italia allo stesso modo", cosa: "Nessuno protesta, e nessuno se ne accorge subito.", e: { dialogo: 2 }, cr: 0.01, ritmo: 0.9 },
};
const FORZA = [0, 9, 5.5, 4];
/** Quanti punti promette ogni priorità: più sono, meno ne tocca a ciascuna. */
export const puntiDi = (n: number, soldi: number) => Math.round((FORZA[n] ?? 0) * SOLDI[soldi]!.f * 10) / 10;
export interface Bozza5 { priorita: Voce[]; soldi: 0 | 1 | 2; dove: Quinquennio["dove"] }
export const leggePiano = (S: Stato) => S.vigore.find((v) => v.legge == "piano");
/** Quanto lavorano gli uffici che devono fare quella parte del piano. */
export const ritmoDi = (S: Stato, Q: Quinquennio, k: Voce) => tra((capacita(S, VOCI[k].area) - 32) / 20, 0.15, 1.15) * LUOGHI[Q.dove].ritmo * (Q.commissari ? 1.25 : 1);
const ANNI = 5, atteso = (Q: Quinquennio, S: Stato, dal: number) => tra((S.mese - dal) / 54, 0.05, 1);
export const annoPiano = (S: Stato, Q: Quinquennio) => Math.min(ANNI, Math.floor((S.mese - Q.dal) / 12));
/** Ogni priorità rispetto alla tabella di marcia: 1 è in orario. */
export const passo = (S: Stato, Q: Quinquennio, k: Voce) => { const p = Q.priorita.find((x) => x.k == k)!; return p.fatto / atteso(Q, S, p.dal); };
export const stima = (S: Stato, B: Bozza5, k: Voce) => ritmoDi(S, { dove: B.dove } as Quinquennio, k);
function ricalcola(v: InVigore) {
  const Q = v.quinq!, x: NonNullable<InVigore["extra"]> = { voci: { ...Q.base?.voci } }, piu = (k: Voce, q: number) => { x.voci[k] = (x.voci[k] ?? 0) + q; };
  const lascia = Q.chiuso !== undefined && Q.dopo == "chiudi" ? 0.45 : 1, avanza = Q.priorita.length ? somma(Q.priorita.map((p) => p.fatto)) / Q.priorita.length : 0;
  for (const p of Q.priorita) piu(p.k, p.punti * p.fatto * lascia); for (const k in LUOGHI[Q.dove].e) piu(k as Voce, LUOGHI[Q.dove].e[k as Voce]! * Math.min(1, avanza + 0.1) * lascia);
  x.crescita = (Q.base?.crescita ?? 0) + (LUOGHI[Q.dove].cr + [0.02, 0.05, 0.09][Q.soldi]!) * avanza * lascia; x.mld = (Q.base?.mld ?? 0) + SOLDI[Q.soldi]!.mld * (Q.chiuso === undefined ? 1 : Q.dopo == "chiudi" ? 0 : 0.5); v.extra = x;
}
/** Il piano che scriverebbe chi governa. */
export function bozzaAltrui(S: Stato): Bozza5 {
  const pos = ideeDi(S), rosso = S.conti.ultimoDeficit > tettoDeficit(S), temi = new Set(S.governo.partiti.flatMap((p) => S.partiti[p]?.temi ?? [])), l = PRIORITA.map((k) => ({ k, v: (58 - S.voci[k]) * 0.08 + (temi.has(k) ? 1 : 0) + (k == "industria" ? pos.e * 0.08 : k == "salari" || k == "casa" ? -pos.e * 0.08 : 0) + (k == "territorio" ? pos.a * 0.08 : 0) })).sort((a, b) => b.v - a.v);
  return { priorita: l.slice(0, 2).map((x) => x.k), soldi: rosso ? 0 : 1, dove: pos.e > 2 ? "distretti" : S.voci.sud < 45 ? "sud" : S.voci.casa < 42 ? "periferie" : "tutti" };
}
/** Le probabilità che ogni parte della tua proposta passi: il premier sulle priorità, l'Economia sui soldi. */
export function probBozza(S: Stato, v: InVigore, B: Bozza5): { priorita: number; soldi: number; dove: number } {
  if (S.ruolo == "governo") return { priorita: 1, soldi: 1, dove: 1 }; const L = bozzaAltrui(S), base = (socioMinore(S) ? 0.18 + pesoAlleato(S) : 0.05 + ((S.contro?.credito ?? 34) - 40) * 0.003) + firma(S, v), e = S.partiti[conti(S)?.partito ?? ""], comuni = B.priorita.filter((k) => L.priorita.includes(k)).length;
  const mio = conti(S)?.partito == S.io.partito ? 0.2 : 0; return { priorita: tra(base + comuni * 0.15, 0.05, 0.95), soldi: B.soldi <= L.soldi ? 0.95 : tra(base + mio - (B.soldi - L.soldi) * 0.22 - (e && e.pos.e > 0 ? 0.08 : 0), 0.03, 0.9), dove: tra(base + 0.15 + (B.dove == L.dove ? 0.4 : 0), 0.05, 0.97) };
}
function scrivi(S: Stato, v: InVigore, B: Bozza5, chi: Quinquennio["chi"]) {
  const n = Math.max(1, B.priorita.length), punti = puntiDi(n, B.soldi), base = v.quinq && v.extra ? structuredClone(v.extra) : undefined;
  v.quinq = { dal: S.mese, chi, soldi: B.soldi, dove: B.dove, priorita: B.priorita.map((k) => ({ k, da: Math.round(S.voci[k]), punti, fatto: 0, dal: S.mese })), verifiche: 0, base }; ricalcola(v); if (nelGoverno(S)) impegna(S, spesa(S, SOLDI[B.soldi]!.mld) * 0.5);
  fatto(S, "quinq_via", 9, { gov: S.governo.nome, premier: S.governo.premier, temi: elencoVoci(B.priorita), dove: min(LUOGHI[B.dove].nome), mld: Math.round(spesa(S, SOLDI[B.soldi]!.mld)), area: "conti" }); nota(S, `Parte il piano quinquennale: ${elencoVoci(B.priorita)}.`);
}
export function avviaPiano(S: Stato, B: Bozza5, come: "decidi" | "appoggia" | "contesta" = "decidi"): string {
  const v = leggePiano(S); if (!v) return "La legge non è più in vigore."; if (v.quinq && v.quinq.chiuso === undefined) return "Il piano è già partito."; const L = bozzaAltrui(S), io = S.partiti[S.io.partito]!, C = capo(S); B = { ...B, priorita: B.priorita.slice(0, 3) }; if (!B.priorita.length) B.priorita = L.priorita;
  if (S.ruolo == "governo") { scrivi(S, v, B, "tu"); return `Il piano parte: ${elencoVoci(B.priorita)}. Tra un anno la prima verifica.`; }
  if (come != "decidi") { scrivi(S, v, L, "loro"); if (come == "appoggia") { if (socioMinore(S) && C) C.fiducia = tra(C.fiducia + 4, 2, 98); else muovi(S, -1, 4); } else { io.spinta += 0.006; if (socioMinore(S) && C) C.fiducia = tra(C.fiducia - 6, 2, 98); else muovi(S, 6, -1); } return `Il governo scrive il piano da sé: ${elencoVoci(L.priorita)}, prima di tutto ${min(LUOGHI[L.dove].nome)}. ${come == "appoggia" ? "Voi lo sostenete." : "Voi lo contestate."}`; }
  const p = probBozza(S, v, B), o: string[] = [], F: Bozza5 = { ...B }; let no = 0;
  if (caso(S) < p.priorita) o.push(`Priorità accettate: ${elencoVoci(B.priorita)}.`); else { no++; const loro = L.priorita.find((k) => !B.priorita.includes(k)); if (B.priorita.length == 1 || !loro) F.priorita = loro ? [B.priorita[0]!, loro] : B.priorita; else F.priorita = [...B.priorita.slice(0, -1), loro]; if (!socioMinore(S)) F.priorita = L.priorita; o.push(`${S.governo.premier} corregge le priorità: ${elencoVoci(F.priorita)}.`); }
  if (caso(S) < p.soldi) o.push(`I soldi ci sono: ${Math.round(spesa(S, SOLDI[B.soldi]!.mld))} miliardi l’anno.`); else { no++; F.soldi = Math.max(L.soldi, B.soldi - 1) as 0 | 1 | 2; if (F.soldi == B.soldi) F.soldi = L.soldi; o.push(`${conti(S)?.nome ?? "Il ministero dell’Economia"} taglia i fondi: ${Math.round(spesa(S, SOLDI[F.soldi]!.mld))} miliardi l’anno.`); }
  if (caso(S) >= p.dove && L.dove != B.dove) { no++; F.dove = L.dove; o.push(`Si parte da un’altra parte: ${min(LUOGHI[F.dove].nome)}.`); }
  if (socioMinore(S)) tira(S, 0.5); else if (no < 2) muovi(S, 1, 4); io.spinta += no < 2 ? 0.012 : 0; scrivi(S, v, F, no < 2 ? "insieme" : "loro"); return o.join(" ") + (no ? "" : " È il piano che volevate voi.");
}

/* ---------- La verifica di ogni anno ---------- */
export type Correzione = { id: "avanti" | "sposta" | "commissari" | "piu" | "meno" | "cambia"; k?: Voce };
export interface SceltaVerifica extends Correzione { nome: string; cosa: string; no?: string }
const ordinate = (S: Stato, Q: Quinquennio) => [...Q.priorita].sort((a, b) => passo(S, Q, a.k) - passo(S, Q, b.k));
export function scelteVerifica(S: Stato): SceltaVerifica[] {
  const Q = leggePiano(S)?.quinq; if (!Q) return []; const l = ordinate(S, Q), male = l[0]!, bene = l.at(-1)!, nuova = PRIORITA.filter((k) => !Q.priorita.some((p) => p.k == k)).sort((a, b) => S.voci[a] - S.voci[b])[0]!, resta = 60 - (S.mese - Q.dal);
  return [
    { id: "avanti", nome: "Avanti così", cosa: "Il piano non cambia. Chi ha i cantieri aperti ringrazia." },
    ...(l.length > 1 ? [{ id: "sposta" as const, nome: `Sposta fondi: meno ${inFrase(male.k)}, più ${inFrase(bene.k)}`, cosa: "Si rafforza ciò che funziona, si rinuncia a una parte di ciò che è in ritardo." }] : []),
    { id: "commissari", nome: "Manda dei commissari negli uffici in ritardo", cosa: "I cantieri accelerano. Regioni e Comuni si sentono scavalcati.", no: Q.commissari ? "Ci sono già" : undefined },
    { id: "piu", nome: "Metti più soldi", cosa: Q.soldi < 2 ? `Da ${Math.round(spesa(S, SOLDI[Q.soldi]!.mld))} a ${Math.round(spesa(S, SOLDI[Q.soldi + 1]!.mld))} miliardi l’anno.` : "", no: Q.soldi > 1 ? "Più di così non si può" : S.ruolo == "governo" && libero(S) < 1 ? "I soldi dell’anno sono finiti" : undefined },
    { id: "meno", nome: "Taglia il piano", cosa: "I conti respirano, i risultati si allontanano.", no: Q.soldi < 1 ? "È già al minimo" : undefined },
    { id: "cambia", k: nuova, nome: `Al posto di ${inFrase(male.k)}, ${inFrase(nuova)}`, cosa: "Si ricomincia da zero su un tema più urgente: resta meno tempo.", no: resta < 20 ? "È tardi per cominciare qualcosa di nuovo" : undefined },
  ];
}
function correggi(S: Stato, v: InVigore, c: Correzione) {
  const Q = v.quinq!, l = ordinate(S, Q), male = l[0]!, bene = l.at(-1)!;
  if (c.id == "sposta" && l.length > 1) { const q = male.punti * 0.4; male.punti -= q; bene.punti = Math.round((bene.punti + q) * 10) / 10; male.punti = Math.round(male.punti * 10) / 10; }
  if (c.id == "commissari") { Q.commissari = true; spingi(S, "regioni", -6); S.conti.una += 0.03; }
  if (c.id == "piu" || c.id == "meno") { const da = SOLDI[Q.soldi]!.f, n = tra(Q.soldi + (c.id == "piu" ? 1 : -1), 0, 2) as 0 | 1 | 2; Q.soldi = n; for (const p of Q.priorita) p.punti = Math.round(((p.punti * SOLDI[n]!.f) / da) * 10) / 10; }
  if (c.id == "cambia" && c.k) { const resta = tra((60 - (S.mese - Q.dal)) / 60, 0.2, 1); Q.base ??= { voci: {} }; Q.base.voci[male.k] = (Q.base.voci[male.k] ?? 0) + male.punti * male.fatto * 0.5; Q.priorita = Q.priorita.map((p) => (p == male ? { k: c.k!, da: Math.round(S.voci[c.k!]), punti: Math.round(male.punti * (0.5 + resta * 0.5) * 10) / 10, fatto: 0, dal: S.mese } : p)); }
  ricalcola(v);
}
function correzioneAltrui(S: Stato, Q: Quinquennio): Correzione { const p = passo(S, Q, ordinate(S, Q)[0]!.k), x = caso(S); if (S.conti.ultimoDeficit > tettoDeficit(S) + 0.5 && Q.soldi && x < 0.6) return { id: "meno" }; return p > 0.75 ? { id: "avanti" } : !Q.commissari && x < 0.5 ? { id: "commissari" } : Q.priorita.length > 1 && x < 0.8 ? { id: "sposta" } : { id: "avanti" }; }
export const probCorrezione = (S: Stato, c: Correzione) => { const v = leggePiano(S); if (S.ruolo == "governo") return 1; return !v ? 0 : c.id == "avanti" || c.id == "meno" ? 0.92 : tra((socioMinore(S) ? 0.25 + pesoAlleato(S) : 0.05) + firma(S, v) - (c.id == "piu" ? 0.2 + (S.conti.ultimoDeficit > tettoDeficit(S) ? 0.2 : 0) : 0), 0.03, 0.95); };
/** Una frase per ogni priorità: perché va così. */
export function comeVa(S: Stato, Q: Quinquennio, k: Voce): { stato: "avanti" | "piano" | "fermo"; perche: string } {
  const p = passo(S, Q, k), r = ritmoDi(S, Q, k); return { stato: p > 0.85 ? "avanti" : p > 0.5 ? "piano" : "fermo", perche: r > 0.9 ? "gli uffici stanno al passo" : r > 0.55 ? "gli uffici fanno quello che possono" : "mancano tecnici e progetti pronti" };
}
export function rispondiVerifica(S: Stato, c: Correzione): string {
  const v = leggePiano(S), Q = v?.quinq; if (!v || !Q || Q.chiuso !== undefined) return "Il piano non c’è più."; const x = scelteVerifica(S).find((y) => y.id == c.id); if (!x || x.no) c = { id: "avanti" }; const come = scelteVerifica(S).find((y) => y.id == c.id)!, n = come.nome;
  if (S.ruolo == "governo" || caso(S) < probCorrezione(S, c)) { correggi(S, v, { ...c, k: come.k }); if (socioMinore(S) && c.id != "avanti") tira(S, 0.4); return c.id == "avanti" ? "Il piano va avanti com’è." : `Deciso: ${min(n)}.`; }
  const loro = correzioneAltrui(S, Q), y = scelteVerifica(S).find((z) => z.id == loro.id)!; correggi(S, v, loro); tira(S, 0.7); return `${S.governo.premier} dice no. ${loro.id == "avanti" ? "Il piano resta com’è." : `Si decide altro: ${min(y.nome)}.`}`;
}

/* ---------- Il bilancio finale ---------- */
export type Dopo = NonNullable<Quinquennio["dopo"]>;
export const verdetto = (p: { fatto: number }) => (p.fatto >= 0.8 ? "riuscito" : p.fatto >= 0.45 ? "a metà" : "mancato");
export const mediaPiano = (Q: Quinquennio) => somma(Q.priorita.map((p) => p.fatto)) / Math.max(1, Q.priorita.length);
export function chiudiPiano(S: Stato, dopo: Dopo): string {
  const v = leggePiano(S), Q = v?.quinq; if (!v || !Q) return "Il piano non c’è più."; if (Q.chiuso !== undefined) return "Il piano è già finito.";
  let d = dopo, t = ""; if (S.ruolo != "governo") { const m = mediaPiano(Q), loro: Dopo = m > 0.75 ? "rinnova" : m > 0.4 ? "consolida" : "chiudi"; if (d != loro && caso(S) > (socioMinore(S) ? 0.3 + pesoAlleato(S) : 0.12) + firma(S, v)) { d = loro; t = `${S.governo.premier} decide diversamente. `; } }
  Q.chiuso = S.mese; Q.dopo = d; ricalcola(v); const n = Q.chi == "loro" && !nelGoverno(S) ? 0 : tra((mediaPiano(Q) - 0.55) * 0.09, -0.04, 0.05); if (n) S.partiti[S.io.partito]!.spinta += Q.chi == "tu" ? n : n * 0.6; for (const id of S.governo.partiti) if (id != S.io.partito) S.partiti[id]!.spinta += tra((mediaPiano(Q) - 0.55) * 0.06, -0.03, 0.03);
  const ok = Q.priorita.filter((p) => p.fatto >= 0.8).map((p) => p.k), ko = Q.priorita.filter((p) => p.fatto < 0.45).map((p) => p.k); fatto(S, "quinq_fine", 9, { ok: ok.length ? `Ha funzionato su ${elencoVoci(ok)}.` : "Nessun obiettivo è stato raggiunto per intero.", ko: ko.length ? `Non ha funzionato su ${elencoVoci(ko)}.` : "Nessun obiettivo è rimasto sulla carta.", area: "conti" }); nota(S, `Finisce il piano quinquennale. ${ok.length ? `Riuscito: ${elencoVoci(ok)}.` : "Nessun obiettivo raggiunto per intero."}`);
  if (d == "rinnova") S.coda.push({ t: "quinquennio", passo: "avvio" });
  return t + (d == "rinnova" ? "Si apre un secondo piano: ciò che è stato fatto resta." : d == "consolida" ? "Il piano finisce, ciò che funziona resta e costa la metà." : "Il piano si chiude: niente più spese, e una parte dei risultati si perderà.");
}

/* ---------- Ogni mese ---------- */
const occupata = (S: Stato) => S.coda.some((m) => m.t == "riforma" || m.t == "quinquennio" || m.t == "formazione" || m.t == "elezioni");
/** Le riforme che aspettano una scelta, dalla più vecchia. */
export const inAttesa = (S: Stato) => S.vigore.filter((v) => v.dal >= -8 && v.legge != "piano" && !v.scelta && v.attuata >= 0.34 && S.mese - v.dal <= 60 && grande(LEGGI[v.legge]!) && SCELTE_RIFORME[v.legge]);
export function muoviRiforme(S: Stato, apre = false) {
  if (S.ordine?.livello == 0 && S.ruolo != "governo") return; const v = leggePiano(S), Q = v?.quinq;
  for (const y of S.vigore) if (!apre && y.scelta && S.mese - y.scelta.mese == 18) { const o: OpzioneRiforma | undefined = SCELTE_RIFORME[y.legge]?.o[y.scelta.i]; if (o) fatto(S, "riforma_esito", 6, { legge: LEGGI[y.legge]!.nome, scelta: min(o.n), testo: o.c, come: y.resa > 0.8 ? "Gli uffici reggono, e si vede." : y.resa > 0.5 ? "Funziona a metà, dicono gli uffici." : "Sulla carta. Negli uffici le pratiche sono ferme.", area: LEGGI[y.legge]!.area }); }
  if (v && Q && Q.chiuso === undefined && !apre) {
    for (const p of Q.priorita) p.fatto = Math.min(1.15, p.fatto + (ritmoDi(S, Q, p.k) * (0.85 + caso(S) * 0.3)) / 54); ricalcola(v); const n = Math.floor((S.mese - Q.dal) / 12);
    if (n > Q.verifiche && !S.coda.some((m) => m.t == "quinquennio")) {
      if (n >= ANNI) { if (!camereSciolte(S)) { Q.verifiche = n; S.coda.push({ t: "quinquennio", passo: "bilancio" }); } }
      else { Q.verifiche = n; if (nelGoverno(S) && !camereSciolte(S)) S.coda.push({ t: "quinquennio", passo: "verifica" }); else correggi(S, v, correzioneAltrui(S, Q)); const l = Q.priorita.map((p) => `${nome(p.k)}: ${{ avanti: "in orario", piano: "in ritardo", fermo: "quasi ferma" }[comeVa(S, Q, p.k).stato]}`).join(", "); fatto(S, "quinq_anno", 7, { n: ["", "Un anno", "Due anni", "Tre anni", "Quattro anni"][n] ?? "", testo: l, area: "conti" }); }
    }
  }
  if (camereSciolte(S) || occupata(S) || S.scadenza - S.mese < 2) return;
  if (v && !Q && v.dal >= -8 && v.attuata > 0.05) { if (S.usati["quinq:chiesto"] !== undefined && S.usati["quinq:chiesto"] >= v.dal && S.mese - S.usati["quinq:chiesto"] > 1) scrivi(S, v, bozzaAltrui(S), "loro"); else if (S.usati["quinq:chiesto"] === undefined || S.usati["quinq:chiesto"] < v.dal) { S.usati["quinq:chiesto"] = S.mese; S.coda.push({ t: "quinquennio", passo: "avvio" }); } return; }
  if (S.mese - (S.usati.riforma ?? -99) < 3 || S.coda.length > 2) return; const x = inAttesa(S)[0]; if (x) { S.usati.riforma = S.mese; S.coda.push({ t: "riforma", legge: x.legge }); }
}
