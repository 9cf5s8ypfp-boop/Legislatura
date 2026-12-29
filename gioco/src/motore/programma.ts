/* Il programma di ogni governo: che cosa fare, che cosa togliere, come tenere i conti, e almeno una misura che scontenta qualcuno.
   Nasce da un compromesso tra i partiti e chi sta a Palazzo Chigi, e guida davvero ciò che arriva in Parlamento. */
import { LEGGI } from "../contenuti/leggi";
import { GRUPPI } from "../contenuti/paese";
import { PARTITI } from "../contenuti/partiti";
import { PROGRAMMI, type ImpegnoVero } from "../contenuti/programmi";
import { caso, pesca, somma, tra } from "./caso";
import { tettoDeficit } from "./conti";
import { attivaLegge, gradimento, impedimento } from "./leggi";
import { accordo, vicinanza } from "./parlamento";
import { pesoAlleato, tira } from "./peso-alleato";
import { ideeDi } from "./piano";
import { fatto, nota, ricorda } from "./politica";
import { daTogliere, nomeTaglio, promette, radicata } from "./pulizia";
import { spingi } from "./rete";
import { socioMinore } from "./ruolo";
import { pattiAperti } from "./trattativa";
import type { Gruppo, Legge, Posizione, Programma, PuntoProgramma, Stato, Voce } from "./tipi";
import { profiloPremier } from "./premier";

const piena = { forza: "piena", resto: 1 } as const, nome = (id: string) => LEGGI[id]!.nome;
const soci = (S: Stato) => S.governo.partiti.map((p) => S.partiti[p]!).filter(Boolean);
/** Una legge che si può mettere in programma adesso. */
const libera = (S: Stato, L: Legge) => !L.svolta && !L.sistema && !/^(no|mod)_/.test(L.id) && !S.riserve?.includes(L.id) && !radicata(S, L.id) && !attivaLegge(S, L.id) && !S.iter.some((i) => i.legge == L.id) && !S.bocciate.some((b) => b.legge == L.id && S.mese - b.mese < 20) && !Object.values(S.vigore).some((v) => L.contro?.includes(v.legge)) && !L.pre.some((x) => x.t == "legge" && !attivaLegge(S, x.k));
const vietata = (S: Stato, L: Legge, soglia = -1.2) => soci(S).some((p) => p.idea.mai.includes(L.id) || accordo(p, L, piena) < soglia);
const serve = (S: Stato, L: Legge) => somma(Object.entries(L.effetti).map(([k, x]) => Math.max(0, (52 - S.voci[k as Voce]) * x!))) * 0.01;
export const perde = (L: Legge): Gruppo[] => (Object.entries(L.gruppi) as [Gruppo, number][]).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([k]) => k);
export const chiPerde = (L: Legge) => perde(L).map((k) => GRUPPI[k].nome.toLowerCase()).join(" e ");

/** La misura impopolare: vicina a chi guida, difficile da spiegare al Paese e a volte agli alleati. */
export function impopolare(S: Stato, gia: string[] = []): string | undefined {
  const P = profiloPremier(S), m = ideeDi(S), pos = Object.fromEntries(Object.entries(m).map(([a, x]) => [a, x * 0.35 + P[a as keyof Posizione] * 0.65])) as unknown as Posizione, primo = soci(S)[0]; if (!primo) return;
  const l = Object.values(LEGGI).filter((L) => libera(S, L) && !L.costituzionale && L.costo < 6 && (L.taglia < 3 || (L.crescita ?? 0) > -0.1) && gradimento(L) < 0 && !gia.includes(L.id) && !gia.some((k) => L.contro?.includes(k)) && !primo.idea.mai.includes(L.id) && soci(S).filter((p) => accordo(p, L, piena) < -2.2).length < 2)
    .map((L) => ({ L, p: vicinanza(pos, L.assi) * 0.7 + tra(-gradimento(L), 0, 0.8) + Math.max(0, L.crescita ?? 0) * 8 + tra(-L.costo * 0.1, -0.4, 0.8), v: vicinanza(pos, L.assi) })).filter((x) => x.v > -0.2).sort((a, b) => b.p - a.p).slice(0, 4); return l.length ? pesca(S, l).L.id : undefined;
}
/** Quante cose si possono promettere nel tempo che resta. */
const quante = (S: Stato) => (S.scadenza - S.mese < 18 ? 4 : S.scadenza - S.mese < 36 ? 5 : 7);
/** Gli impegni veri della coalizione al governo, solo nella legislatura che nasce dal voto di maggio 2027. Chi ha vinto le primarie mette davanti i suoi. */
const SUBITO: Record<string, string[]> = { pd: ["salmin", "medici", "debitocomune"], m5: ["salmin", "poverta", "extraprofitti"], av: ["ultraricchi", "quattrogiorni", "casepop"] };
export function promessi(S: Stato): ImpegnoVero[] {
  if (S.legislatura != 20 || S.governo.tecnico) return []; const g = S.governo.partiti, primo = g[0]; const polo = PARTITI.find((p) => p.id == primo)?.polo; if (polo != "cl" && polo != "cd") return [];
  const W = polo == "cl" ? Object.values(S.partiti).find((p) => p.leader == S.contro?.primarie?.chi)?.id : undefined, su = SUBITO[W ?? ""] ?? [], v = (x: ImpegnoVero, i: number) => i - (su.includes(x.legge) ? 12 - su.indexOf(x.legge) : 0);
  return PROGRAMMI[polo].impegni.map((x, i) => ({ x, v: v(x, i) })).filter(({ x }) => (x.di == "comune" || g.includes(x.di)) && (x.legge.startsWith("no_") ? !attivaLegge(S, x.legge) && !S.iter.some((i) => i.legge == x.legge) && !impedimento(S, x.legge) : libera(S, LEGGI[x.legge]!))).sort((a, b) => a.v - b.v).map((k) => k.x);
}
export function componi(S: Stato): Programma {
  const g = S.governo, tuo = S.ruolo == "governo", pos = ideeDi(S), n = quante(S), o: PuntoProgramma[] = [], io = S.io.partito, tot = somma(soci(S).map((p) => p.camera)) || 1;
  const c = Object.values(LEGGI).filter((L) => libera(S, L)), grandi = () => o.filter((x) => LEGGI[x.id]!.taglia == 3).length, mette = (L: Legge | undefined, di: string, scomoda?: boolean) => { if (!L || o.some((x) => x.id == L.id || LEGGI[x.id]!.contro?.includes(L.id) || L.contro?.includes(x.id))) return false; o.push({ id: L.id, tipo: "fai", di, ...(scomoda ? { scomoda } : {}) }); return true; };
  if (tuo) { for (const id of S.programma.slice(0, 5)) if (LEGGI[id] && libera(S, LEGGI[id]!)) mette(LEGGI[id], io); for (const x of pattiAperti(S)) if (x.tipo == "fai" && LEGGI[x.legge]) mette(LEGGI[x.legge], x.p); }
  /* la prima legislatura comincia dal programma vero della coalizione che ha vinto */
  const veri = promessi(S); for (const x of veri) { const L = LEGGI[x.legge]!, no = x.legge.startsWith("no_"), quanti = o.filter((y) => y.vero && (y.tipo == "togli") == no).length; if (quanti >= (no ? 2 : tuo ? n : n - 1) || (!tuo && !no && vietata(S, L, -3)) || (L.taglia == 3 && grandi()) || (L.id == "ultraricchi" && o.some((y) => y.id == "patrimoniale"))) continue; const di = x.di == "comune" || !g.partiti.includes(x.di) ? "comune" : x.di; if (no) o.push({ id: L.id, tipo: "togli", di, vero: x.base }); else if (mette(L, di)) o.at(-1)!.vero = x.base; }
  /* ogni partito porta la sua battaglia, ma solo se gli altri possono votarla */
  for (const p of soci(S).filter((p) => p.camera / tot > 0.05).sort((a, b) => b.camera - a.camera).slice(0, 4)) {
    const l = c.filter((L) => p.idea.vuole.includes(L.id) && !vietata(S, L) && (L.taglia < 3 || !grandi())).map((L) => ({ L, v: vicinanza(pos, L.assi) + serve(S, L) + caso(S) * 0.4 })).filter((x) => x.v > (tuo ? -1 : -0.4)).sort((a, b) => b.v - a.v); let k = p == soci(S)[0] ? 2 : 1; for (const x of l) { if (!k || o.length >= (tuo ? n : n - 1)) break; if (mette(x.L, p.id)) k--; }
  }
  /* almeno un impegno lo mette chi presiede il governo, con le sue idee e non con quelle della somma dei partiti */
  if (!tuo) { const P = profiloPremier(S), suo = Object.fromEntries(Object.entries(pos).map(([a, x]) => [a, x * 0.3 + P[a as keyof Posizione] * 0.7])) as unknown as Posizione;
    const l = c.filter((L) => L.taglia < 3 && !L.costituzionale && !vietata(S, L) && !o.some((x) => LEGGI[x.id]!.area == L.area) && soci(S).filter((p) => accordo(p, L, piena) < -1.5).length < 2).map((L) => ({ L, v: vicinanza(suo, L.assi) * (1 + serve(S, L)) + (L.crescita ?? 0) * 8 + caso(S) * 0.4 })).sort((a, b) => b.v - a.v)[0]; mette(l?.L, "premier"); }
  /* poi ciò che serve al Paese, letto con gli occhi del compromesso */
  if (!tuo) for (const { L } of c.filter((L) => !vietata(S, L, -0.6) && !L.costituzionale && (L.taglia < 3 || !grandi())).map((L) => ({ L, v: vicinanza(pos, L.assi) * (1 + serve(S, L)) + (L.crescita ?? 0) * 6 + caso(S) * 0.6 })).sort((a, b) => b.v - a.v)) { if (o.length >= n) break; if (!o.some((x) => LEGGI[x.id]!.area == L.area)) mette(L, "premier"); }
  const x = tuo ? undefined : impopolare(S, o.map((y) => y.id)); if (x) mette(LEGGI[x], "premier", true);
  /* nella bozza di chi gioca le abolizioni sono poche, le più sentite: le altre si aggiungono a mano */
  const giaVia = o.filter((x) => x.tipo == "togli"), via = promette(S).filter((t) => !giaVia.some((x) => x.id == t.legge)), piace = (t: (typeof via)[0]) => gradimento(LEGGI[t.legge]!) * (t.abroga ? -1 : 1); if (tuo) via.sort((a, b) => piace(b) - piace(a));
  for (const t of via.slice(0, Math.max(0, (tuo ? 2 : n > 4 ? 4 : 2) - giaVia.length))) o.push({ id: t.legge, tipo: "togli", ...(t.abroga ? { abroga: true } : {}), di: soci(S).sort((a, b) => accordo(b, LEGGI[t.legge]!, { ...piena, abroga: t.abroga }) - accordo(a, LEGGI[t.legge]!, { ...piena, abroga: t.abroga }))[0]?.id ?? io });
  const rosso = S.conti.ultimoDeficit - tettoDeficit(S); return { dal: S.mese, conti: rosso > 0.3 || pos.e > 2.5 ? "rigore" : pos.e < -4 && rosso < 0 ? "spesa" : "equilibrio", punti: o };
}
export type StatoPunto = "fatta" | "in Parlamento" | "bocciata" | "da fare";
export function statoPunto(S: Stato, x: PuntoProgramma): StatoPunto {
  const c = !!attivaLegge(S, x.id); if (x.abroga ? !c : c) return "fatta"; if (S.iter.some((i) => i.legge == x.id && !!i.abroga == !!x.abroga && i.fase != "cantiere")) return "in Parlamento"; return S.bocciate.some((b) => b.legge == x.id && b.mese >= S.governo.dal) ? "bocciata" : "da fare";
}
export const nomePunto = (x: PuntoProgramma) => (x.tipo == "togli" ? nomeTaglio({ legge: x.id, abroga: !!x.abroga, peso: 0 }) : nome(x.id));
export const CONTI = { rigore: "Prima i conti: meno deficit, anche se qualcuno ci rimette", equilibrio: "Conti in equilibrio: ogni spesa nuova va coperta", spesa: "Si spende per investire, fino al limite permesso" };
const adottata = (S: Stato, P: Programma) => { S.governo.programma = P; S.governo.toglie = P.punti.filter((x) => x.tipo == "togli").map((x) => (x.abroga ? "-" : "") + x.id); };
/** Un programma per ogni governo politico, anche per quello già in carica quando la partita si riapre. */
export function nasceProgramma(S: Stato) {
  const g = S.governo; if (g.programma || g.tecnico || !g.partiti.length || S.scadenza - S.mese < 5 || S.ordine?.livello == 0 || S.coda.some((m) => m.t == "formazione" || m.t == "squadra" || m.t == "elezioni")) return; const P = componi(S); if (!P.punti.length) return; adottata(S, P); S.coda.push({ t: "programma" }); const s = P.punti.find((x) => x.scomoda), fai = P.punti.filter((x) => x.tipo == "fai" && !x.scomoda), via = P.punti.filter((x) => x.tipo == "togli"), l = (v: PuntoProgramma[]) => v.slice(0, 3).map((x) => `«${nomePunto(x)}»`).join(", ").replace(/, ([^,]*)$/, " e $1");
  if (S.ruolo != "governo") fatto(S, "programma", 9, { gov: g.nome, premier: g.premier, fai: fai.length ? `In cima ci sono ${l(fai)}.` : "", via: via.length ? `Da togliere o correggere: ${l(via)}.` : "", scomoda: s ? `Una misura farà discutere: «${nome(s.id)}», che scontenta ${chiPerde(LEGGI[s.id]!) || "molti"}.` : "" }); nota(S, `Il governo ${g.nome} presenta il programma: ${P.punti.length} impegni.`);
}
/** Che cosa portare in Parlamento adesso, dal programma. */
export const daFare = (S: Stato): PuntoProgramma[] => (S.governo.programma?.punti ?? []).filter((x) => x.tipo == "fai" && statoPunto(S, x) == "da fare" && !S.iter.some((i) => i.legge == x.id));
export function annuncia(S: Stato, id: string) {
  const x = S.governo.programma?.punti.find((y) => y.id == id && y.scomoda); if (!x || x.detta) return; x.detta = true; const L = LEGGI[id]!, contro = soci(S).slice(1).filter((p) => accordo(p, L, piena) < 0); for (const p of contro) if (p.id != S.io.partito) p.fiducia = tra(p.fiducia - 5, 2, 98); soci(S)[0]!.spinta -= 0.014; for (const k of perde(L)) ricorda(S, k, -2, `«${L.nome}»`); spingi(S, "conflitto", 2);
  fatto(S, "prog_scomoda", 9, { gov: S.governo.nome, premier: S.governo.premier, legge: L.nome, chi: chiPerde(L) || "una parte del Paese", alleati: contro.length ? `Nella maggioranza storcono il naso: ${contro.map((p) => p.nome).join(", ")}.` : "La maggioranza, per ora, la difende.", area: L.area });
}
/** Il tuo programma, quando guidi tu: si scrive nei primi mesi. */
export const MAX_PUNTI = 10;
export const siScrive = (S: Stato) => S.ruolo == "governo" && !!S.governo.programma && S.mese - S.governo.programma.dal < 3;
export function proposte(S: Stato): PuntoProgramma[] {
  const P = S.governo.programma, ha = (id: string) => P?.punti.some((x) => x.id == id), io = S.partiti[S.io.partito]!, c = Object.values(LEGGI).filter((L) => libera(S, L) && !ha(L.id));
  const mie = c.filter((L) => io.idea.vuole.includes(L.id) || S.programma.includes(L.id)).sort((a, b) => serve(S, b) - serve(S, a)).slice(0, 5).map((L): PuntoProgramma => ({ id: L.id, tipo: "fai", di: io.id })), loro = soci(S).filter((p) => p != io).flatMap((p) => c.filter((L) => p.idea.vuole.includes(L.id) && accordo(io, L, piena) > -1).slice(0, 2).map((L): PuntoProgramma => ({ id: L.id, tipo: "fai", di: p.id })));
  const via = daTogliere(S).filter((t) => !ha(t.legge)).slice(0, 4).map((t): PuntoProgramma => ({ id: t.legge, tipo: "togli", di: io.id, ...(t.abroga ? { abroga: true } : {}) })), viste = new Set<string>(); return [...mie, ...loro, ...via].filter((x) => !viste.has(x.id) && viste.add(x.id));
}
export function metti(S: Stato, x: PuntoProgramma): string {
  const P = S.governo.programma; if (!P || !siScrive(S)) return "Il programma è già firmato."; const i = P.punti.findIndex((y) => y.id == x.id), p = S.partiti[x.di];
  if (i >= 0) { const [v] = P.punti.splice(i, 1); if (p && p.id != S.io.partito) p.fiducia = tra(p.fiducia - 4, 2, 98); adottata(S, P); return `Fuori dal programma: ${nomePunto(v!)}.`; }
  if (P.punti.length >= MAX_PUNTI) return "Dieci impegni bastano: togline uno."; P.punti.push(x); if (p && p.id != S.io.partito) p.fiducia = tra(p.fiducia + 4, 2, 98); adottata(S, P); return `Nel programma: ${nomePunto(x)}.`;
}
export const scegliConti = (S: Stato, c: Programma["conti"]) => { if (siScrive(S)) S.governo.programma!.conti = c; };
/** Un alleato può far entrare o uscire una legge. */
export const richiedibili = (S: Stato) => { const io = S.partiti[S.io.partito]!, P = S.governo.programma; return [...new Set([...S.programma, ...io.idea.vuole])].map((id) => LEGGI[id]).filter((L): L is Legge => !!L && libera(S, L) && !L.costituzionale && !P?.punti.some((x) => x.id == L.id) && !impedimento(S, L.id).startsWith("Bocciata")).map((L) => ({ L, p: probPunto(S, L.id) })).sort((a, b) => b.p - a.p).slice(0, 4); };
export const probPunto = (S: Stato, id: string) => { const C = soci(S)[0]; return C && socioMinore(S) ? tra(0.2 + pesoAlleato(S) + accordo(C, LEGGI[id]!, piena) * 0.08 - (vietata(S, LEGGI[id]!, -1.6) ? 0.25 : 0), 0.04, 0.94) : 0; };
export const nonVoluta = (S: Stato) => { const io = S.partiti[S.io.partito]!; return (S.governo.programma?.punti ?? []).filter((x) => x.di != io.id && statoPunto(S, x) == "da fare").map((x) => ({ x, v: accordo(io, LEGGI[x.id]!, { ...piena, abroga: x.abroga }) })).filter((y) => y.v < -0.3).sort((a, b) => a.v - b.v)[0]?.x; };
export function chiediPunto(S: Stato, id: string): string {
  const P = S.governo.programma; if (!P || !socioMinore(S)) return ""; const p = probPunto(S, id); tira(S, 0.6); if (caso(S) < p) { P.punti.push({ id, tipo: "fai", di: S.io.partito }); S.partiti[S.io.partito]!.spinta += 0.01; return `«${nome(id)}» entra nel programma di governo.`; } return `${S.governo.premier} dice no: «${nome(id)}» resta fuori dal programma.`;
}
export function levaPunto(S: Stato, id: string) { const P = S.governo.programma; if (P) { P.punti = P.punti.filter((x) => x.id != id); adottata(S, P); } }
/** Ogni anno qualcuno rilegge le promesse. */
export function contaProgramma(S: Stato) { const l = S.governo.programma?.punti ?? []; return { tot: l.length, fatte: l.filter((x) => statoPunto(S, x) == "fatta").length, no: l.filter((x) => statoPunto(S, x) == "bocciata").length }; }
export function muoviProgramma(S: Stato) {
  const g = S.governo; if (g.tecnico) return; if (!g.programma) { if (S.mese - g.dal >= 1) nasceProgramma(S); return; } const P = g.programma, n = S.mese - P.dal; if (n < 12 || n % 12 || S.scadenza - S.mese < 1) return;
  /* chi ci ha provato e ha perso in aula paga meno di chi non ci ha provato */
  const c = contaProgramma(S), corso = P.punti.filter((x) => statoPunto(S, x) == "in Parlamento").length, q = (c.fatte + corso * 0.5 + c.no * 0.25) / Math.max(1, c.tot), attese = Math.min(0.65, (n / 12) * 0.22), d = q - attese; for (const p of soci(S)) p.spinta += tra(d * 0.05, -0.014, 0.012) * (p == soci(S)[0] ? 1 : 0.6);
  if (S.ruolo == "governo") for (const p of soci(S)) if (p.id != S.io.partito) { const l = P.punti.filter((x) => x.di == p.id); if (l.length) p.fiducia = tra(p.fiducia + (l.some((x) => statoPunto(S, x) == "fatta") ? 3 : n > 23 && l.every((x) => statoPunto(S, x) == "da fare") ? -3 : 0), 2, 98); }
  const mancano = P.punti.filter((x) => statoPunto(S, x) != "fatta").slice(0, 2).map((x) => `«${nomePunto(x)}»`).join(" e "); fatto(S, "prog_punto", 6, { gov: g.nome, n: c.fatte, tot: c.tot, manca: mancano ? `Mancano ancora ${mancano}.` : "Non manca più niente.", giudizio: d > 0.05 ? "Più di quanto molti si aspettavano." : d > -0.12 ? "Il ritmo è quello previsto." : "Gli elettori se ne sono accorti." });
}
