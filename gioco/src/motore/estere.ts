/* Le elezioni degli altri. Ogni Paese ha i suoi partiti, i suoi candidati e il suo sistema: i consensi si muovono ogni mese per ragioni
   riconoscibili (stanchezza, prezzi, migranti, dazi, onda dei vicini) e il giorno del voto decide il sistema elettorale. Dove il voto non è libero, si vede. */
import { PAESI } from "../contenuti/paesi";
import { IN_DIRETTA, URNE, type Candidato, type ForzaEstera, type Urna } from "../contenuti/urne";
import { lineaDi } from "../contenuti/idee";
import { campana, caso, logistica, pesca, pescaPesata, somma, tra } from "./caso";
import { riparto } from "./elezioni";
import { anno, fatto, nota } from "./politica";
import { scarto, spingi } from "./rete";
import type { EsitoEstero, PaeseVivo, Stato, TurnoEstero } from "./tipi";

const EUROPA = ["ger", "fra", "spa", "pol"], CAUSE = { usura: "La stanchezza verso chi governava", luna: "La novità del governo appena nato", prezzi: "Le bollette e i prezzi", migranti: "La paura dell’immigrazione", dazi: "Il conto dei dazi", lavoro: "La rabbia per stipendi e disuguaglianze", onda: "L’onda che attraversa i Paesi vicini", candidato: "Il peso del candidato", controllo: "Giornali e giudici vicini al potere" } as const;
type Causa = keyof typeof CAUSE;
const chiEra = (S: Stato, nome: string) => S.usati["ex:" + nome] !== undefined;
/** Il partito di chi guida oggi il Paese. */
export const alPotere = (S: Stato, id: string) => S.estero![id]!.gov[0]!;
const regime = (S: Stato, id: string) => S.regimi?.[id]?.l ?? 3;
/** Si vota davvero? Nei regimi elettorali sì, ma in salita; sotto quel gradino il risultato lo scrive chi comanda. */
export const comeSiVota = (S: Stato, id: string): "libero" | "salita" | "finto" => { const l = regime(S, id), c = URNE[id]!.sistema == "controllato"; return l >= 2 ? (id == "cin" && l < 3 ? "finto" : "libero") : l == 1 && !c ? "salita" : "finto"; };
const dati = (id: string, s: string, nome: string): Candidato | undefined => URNE[id]!.forze[s]?.c.find((c) => c[0] == nome);
const oriente = (id: string, s: string, nome: string) => dati(id, s, nome)?.[3] ?? URNE[id]!.forze[s]!.or;
const nascita = (S: Stato, id: string, s: string, nome: string) => dati(id, s, nome)?.[1] ?? PAESI[id]!.leader.find((l) => l[0] == nome)?.[3] ?? S.usati["nato:" + nome] ?? 1975;
/** In Polonia e in Russia il cognome segue il genere del nome: Lisowska e Lisowski, Orlova e Orlov. */
export function accorda(id: string, nome: string, cognome: string): string {
  const f = nome.endsWith("a") && nome != "Nikita";
  if (id == "pol") return `${nome} ${cognome.replace(/(sk|ck|zk)[ia]$/, f ? "$1a" : "$1i")}`;
  if (id == "rus") return `${nome} ${cognome.replace(/a$/, "")}${f ? "a" : ""}`;
  return ["kor", "prk", "cin"].includes(id) ? `${cognome} ${nome}` : `${nome} ${cognome}`;
}
/** Finiti i nomi di oggi arriva una generazione che ancora non conosciamo. */
function nuovoNome(S: Stato, id: string): string { const [a, b] = URNE[id]!.nomi; for (let i = 0; i < 30; i++) { const n = accorda(id, pesca(S, a), pesca(S, b)); if (!chiEra(S, n) && S.usati["nato:" + n] === undefined) { S.usati["nato:" + n] = anno(S) - 42 - Math.floor(caso(S) * 16); return n; } } return accorda(id, pesca(S, a), pesca(S, b)); }
function guida(S: Stato, id: string, s: string, tranne = "", minima = id == "usa" || id == "bra" ? 35 : 30): string {
  const F = URNE[id]!.forze[s]!, l = F.c.filter((c) => c[0] != tranne && !chiEra(S, c[0]) && anno(S) - c[1] < 78 && anno(S) - c[1] >= minima);
  /* finché la generazione di oggi è in campo si resta sui nomi veri: chi ha già guidato ritorna, o resta dov'è se il partito ha solo lui */
  if (!l.length && anno(S) < 2038) { const v = F.c.filter((c) => anno(S) - c[1] < 78 && (c[0] != tranne || F.c.length == 1)); if (v.length) return pesca(S, v)[0]; }
  /* i nomi di oggi pesano sempre meno quando passano gli anni: dopo il 2040 cresce la generazione nuova */
  return pescaPesata(S, [...l.map((c) => [c[2], c[0]] as const), [Math.max(l.length ? 0 : 1, (anno(S) - 2038) * 1.2), ""] as const]) || nuovoNome(S, id);
}
export function esteroIniziale(S: Stato): Record<string, PaeseVivo> {
  const o: Record<string, PaeseVivo> = {};
  for (const id in URNE) { const U = URNE[id]!, t = somma(Object.values(U.forze).map((f) => f.via)); let p = U.primo; while (p < S.mese) p += U.ogni;
    o[id] = { v: {}, b: {}, capi: {}, gov: [...U.gov], prossimo: p, mandati: 1, pieno: true, legame: 0, cause: {} };
    for (const s in U.forze) { const v = (U.forze[s]!.via / t) * 100; o[id]!.v[s] = v; o[id]!.b[s] = v; o[id]!.capi[s] = U.forze[s]!.c[0]![0]; }
    /* partite già cominciate: chi guida oggi decide quale partito è al governo */
    const L = S.leaderMondo?.[id]; if (L) { const s = Object.keys(U.forze).find((k) => dati(id, k, L.nome)) ?? U.gov[0]!; if (s != U.gov[0]) o[id]!.gov = [s]; if (dati(id, s, L.nome)) o[id]!.capi[s] = L.nome; }
  }
  if (S.leaderMondo?.usa?.nome == "Donald Trump") o.usa!.mandati = 2; o.bra!.mandati = 2; o.cub!.mandati = 2; return o;
}
/** I Paesi aggiunti dopo: se nel frattempo si sarebbe votato, si vota su una copia e si tiene solo chi guida oggi. */
export function paesiMancanti(S: Stato) {
  for (const id in PAESI) { const L = PAESI[id]!.leader[0]!; S.leaderMondo[id] ??= { nome: L[0], or: L[1], dal: -24 }; } if (!S.estero) return; const nuovi = Object.keys(URNE).filter((id) => !S.estero![id]); if (!nuovi.length) return;
  const tutti = esteroIniziale(S); for (const id of nuovi) {
    S.estero[id] = tutti[id]!; const U = URNE[id]!; if (U.primo >= S.mese) continue;
    const T = structuredClone(S); for (T.mese = U.primo; T.mese < S.mese; T.mese += U.ogni) { const E = T.estero![id]!; if (U.sistema != "controllato") for (const s in U.forze) E.capi[s] = guida(T, id, s, s == E.gov[0] ? T.leaderMondo[id]!.nome : ""); votaEstero(T, id); if (E.eletto) { const e = E.eletto; E.eletto = undefined; guidaNuova(T, id, e.s, e.gov, e.pieno); } }
    S.leaderMondo[id] = T.leaderMondo[id]!; S.estero[id] = { ...T.estero![id]!, prossimo: tutti[id]!.prossimo, ultimo: undefined }; for (const k in T.usati) if (k.startsWith("nato:") || k.startsWith("ex:")) S.usati[k] ??= T.usati[k]!;
  }
}
/* Partito unico: nessuna percentuale da raccontare, solo un'assemblea che dice di sì */
const UNICO: Record<string, [string, string]> = { cin: ["Voto del Comitato centrale", "urne_cina"], cub: ["Voto dell’Assemblea nazionale", "urne_cuba"], prk: ["Voto del congresso del Partito", "urne_prk"] };

/* ---------- I mesi fra un voto e l'altro ---------- */
function respira(S: Stato, id: string, onda: number) {
  const U = URNE[id]!, E = S.estero![id]!, L = S.leaderMondo[id]!, anni = (S.mese - L.dal) / 12, salita = comeSiVota(S, id) == "salita";
  const spinta = (s: string, c: Causa, x: number) => { E.v[s]! += x; const q = (E.cause[s] ??= {}); q[c] = (q[c] ?? 0) * 0.97 + x; };
  const mig = tra(scarto(S, "migranti") / 10, -2, 3), gas = tra(scarto(S, "gas") / 10, -1.5, 3), dazi = tra(scarto(S, "dazi") / 10, -1.5, 3), pat = tra(scarto(S, "conflitto") / 10, -1.5, 3);
  /* dove un partito governa quasi da sempre, gli anni al potere pesano e il voto di protesta si raccoglie attorno a chi può sostituirlo */
  if (U.logora) { const [n, chi] = U.logora, solito = U.gov[0]!, x = E.gov.includes(solito) && !E.gov.includes(chi) ? n : -n * 1.7, q = Math.min(Math.max(x, -Math.max(0, U.forze[solito]!.via - E.b[solito]!) * 0.1), Math.max(0, E.b[solito]! - 20)); E.b[solito]! -= q; E.b[chi] = Math.max(8, E.b[chi]! + q * 0.7); }
  for (const s in U.forze) {
    const F = U.forze[s]!, g = E.gov.includes(s), primo = E.gov[0] == s, w = Math.min(1, E.v[s]! / 25);
    E.b[s] = Math.max(0.8, E.b[s]! + campana(S) * 0.19 * Math.sqrt(E.b[s]! / 25)); E.v[s]! += 0.03 * (E.b[s]! - E.v[s]!) + campana(S) * 0.42 * Math.sqrt(E.b[s]! / 25);
    if (g) { if (anni < 0.6) spinta(s, "luna", 0.18 * w); else spinta(s, "usura", (U.sistema == "dueturni" ? -0.03 : -0.021) * Math.min(anni, 9) * w * (primo ? 1 : 0.7) * (salita ? 0.5 : 1)); spinta(s, "prezzi", -0.05 * gas * w * (primo ? 1 : 0.5)); if (id == "usa" ? F.or > 5 : primo) spinta(s, "dazi", -0.035 * dazi * w); if (salita && primo) spinta(s, "controllo", 0.09); }
    if (F.or >= 7.5) spinta(s, "migranti", 0.05 * mig * w); else if (F.or <= -6) spinta(s, "lavoro", 0.05 * pat * w);
    if (Math.abs(F.or) >= 7 && Math.sign(onda) == Math.sign(F.or)) spinta(s, "onda", 0.02 * Math.min(4, Math.abs(onda)) * w);
    E.v[s] = Math.max(0.6, E.v[s]!);
  }
  const t = somma(Object.values(E.v)); for (const s in E.v) E.v[s]! *= 100 / t;
}
/** Quanto pesa, in punti, ogni ragione che ha mosso il voto di chi ha vinto e di chi ha perso. */
function perche(E: PaeseVivo, vince: string, prima: string): string[] {
  const l: [number, string][] = [], ama = Object.entries(E.cause[vince] ?? {}).filter(([, x]) => x > 0.35), odia = Object.entries(E.cause[prima] ?? {}).filter(([, x]) => x < -0.35);
  for (const [c, x] of ama) l.push([x, CAUSE[c as Causa]]); if (prima != vince) for (const [c, x] of odia) l.push([-x, CAUSE[c as Causa]]); return [...new Set(l.sort((a, b) => b[0] - a[0]).map((x) => x[1]))].slice(0, 2);
}

/* ---------- Il giorno del voto ---------- */
type Voti = Record<string, number>;
const cento = (v: Voti): Voti => { const t = somma(Object.values(v)); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, (x / t) * 100])); };
const ordinati = (v: Voti) => Object.entries(v).sort((a, b) => b[1] - a[1]);
const uno = (x: number) => Math.round(x * 10) / 10;
function turno(id: string, E: PaeseVivo, titolo: string, v: Voti, persone: boolean): TurnoEstero {
  const F = URNE[id]!.forze; return { titolo, voci: ordinati(v).map(([s, n]) => ({ s, nome: persone ? E.capi[s]! : F[s]!.nome, sotto: persone ? F[s]!.nome : undefined, colore: F[s]!.colore, n: uno(n) })) };
}
/** Il voto del secondo turno: ognuno sceglie il più vicino, chi è lontano da tutti e due spesso resta a casa. */
export function ballottaggio(S: Stato, id: string, v: Voti): Voti {
  const E = S.estero![id]!, [a, b] = ordinati(v).map((x) => x[0]) as [string, string], o = (s: string) => oriente(id, s, E.capi[s]!), r: Voti = { [a]: v[a]!, [b]: v[b]! }, duro = (s: string) => Math.max(0, Math.abs(o(s)) - 6) * 0.9;
  for (const s in v) if (s != a && s != b) { const da = Math.abs(o(s) - o(a)) + duro(a), db = Math.abs(o(s) - o(b)) + duro(b), vota = tra(1.15 - Math.min(da, db) * 0.07, 0.25, 0.95), q = logistica((db - da) * 0.32); r[a]! += v[s]! * vota * q; r[b]! += v[s]! * vota * (1 - q); }
  r[a]! *= 1 + campana(S) * 0.03; return cento(r);
}
/** Dalle percentuali ai seggi, secondo il sistema del Paese. */
export function seggiEsteri(id: string, v: Voti): Record<string, number> {
  const U = URNE[id]!, e = U.premio ?? 1, dentro = Object.entries(v).filter(([s, x]) => U.forze[s]!.locale || x >= (U.soglia ?? 0)), t = somma(dentro.map((x) => x[1])), loc = dentro.filter(([s]) => U.forze[s]!.locale), n = U.seggi!;
  const o = riparto(Object.fromEntries(loc), Math.round((n * somma(loc.map((x) => x[1]))) / (t || 1))); return { ...o, ...riparto(Object.fromEntries(dentro.filter(([s]) => !U.forze[s]!.locale).map(([s, x]) => [s, Math.pow(x, e)])), n - somma(Object.values(o))) };
}
/** La coalizione più naturale che arriva alla metà più uno: poche forze, idee vicine, i «muri» che ancora reggono. */
export function coalizioneEstera(id: string, seggi: Record<string, number>, v: Voti, or: (s: string) => number): { gov: string[]; seggi: number; minoranza: boolean } | null {
  const U = URNE[id]!, l = ordinati(seggi).filter((x) => x[1] > 0).map((x) => x[0]).slice(0, 9), meta = Math.floor(somma(Object.values(seggi)) / 2) + 1; let m: { gov: string[]; seggi: number; c: number; minoranza: boolean } | null = null;
  for (let k = 1; k < 1 << l.length; k++) {
    const g = l.filter((_, i) => k & (1 << i)), n = somma(g.map((s) => seggi[s]!)); if (g.length > 5 || n < meta * 0.9) continue; const min = n < meta, os = g.map(or);
    if (!min && g.some((s) => n - seggi[s]! >= meta && g.length > 1)) continue; /* nessuno di troppo */
    let c = Math.max(...os) - Math.min(...os) + (g.length - 1) * 1.1 + (min ? 6.5 + (meta - n) * (40 / meta) : 0) + (g.includes(l[0]!) ? 0 : 2.5);
    if (g.length > 1) for (const s of g) { const muro = U.forze[s]!.cordone ?? 0; if (muro) c += Math.max(0, muro - Math.max(0, (v[s] ?? 0) - 24) * 0.55); }
    for (const [a, b, x] of U.veti ?? []) if (g.includes(a) && g.includes(b)) c += x;
    if (!m || c < m.c) m = { gov: g, seggi: n, c, minoranza: min };
  }
  return m && m.c < (U.tetto ?? 17) ? { gov: m.gov.sort((a, b) => seggi[b]! - seggi[a]!), seggi: m.seggi, minoranza: m.minoranza } : null;
}
function guidaNuova(S: Stato, id: string, s: string, gov: string[], pieno = true) {
  const E = S.estero![id]!, L = S.leaderMondo[id]!, nome = E.capi[s]!; E.pieno = pieno;
  if (nome != L.nome) { if (caso(S) < 0.8 || id == "usa" /* chi lascia la Casa Bianca non ricomincia il conto dei mandati */ || anno(S) - nascita(S, id, E.gov[0]!, L.nome) > 72) S.usati["ex:" + L.nome] = S.mese; S.leaderMondo[id] = { nome, or: oriente(id, s, nome), dal: S.mese }; E.mandati = 1; E.legame = Math.round(E.legame * 0.3); } else E.mandati++;
  if (E.gov[0] != s) E.cause = {}; E.gov = gov.includes(s) ? [s, ...gov.filter((x) => x != s)] : [s, ...gov];
}
/** Un voto intero: candidati, sistema, esito, conseguenze. */
export function votaEstero(S: Stato, id: string, anticipato = false): EsitoEstero {
  const U = URNE[id]!, E = S.estero![id]!, L = S.leaderMondo[id]!, come = comeSiVota(S, id), F = U.forze, P = PAESI[id]!, prima = E.gov[0]!, forte = IN_DIRETTA.includes(id), vecchio = L.nome;
  const r: EsitoEstero = { id, mese: S.mese, sistema: U.sistema, come, anticipato, turni: [], affluenza: uno(tra(U.affluenza + campana(S) * 2.5 + (S.correnti.polar - 55) * 0.05, 25, 100)), vince: prima, leader: L.nome, or: L.or, prima: L.nome, gov: E.gov, motivi: [], cambia: false };
  const chiudi = (s: string, gov: string[], pieno = true) => { const nome = E.capi[s]!; r.motivi = perche(E, s, prima); r.vince = s; r.leader = nome; r.or = nome == L.nome ? L.or : oriente(id, s, nome); r.gov = [s, ...gov.filter((x) => x != s)]; r.cambia = prima != s || vecchio != nome; r.pieno = pieno; if (U.attesa && r.cambia) { E.eletto = { s, gov: r.gov, pieno, quando: S.mese + U.attesa }; r.entra = S.mese + U.attesa; } else guidaNuova(S, id, s, gov, pieno); };
  E.prossimo = S.mese + U.ogni;
  if (come == "finto") {
    if (id == "cub" && U.limite && E.mandati >= U.limite) cambiaPersona(S, id, "il limite di due mandati"); const unico = regime(S, id) == 0 || id == "cin" ? UNICO[id] : undefined;
    const v = tra(78 + caso(S) * 14 + (regime(S, id) == 0 ? 6 : 0), 70, 97), altri = Object.keys(F).filter((s) => s != prima), t = somma(altri.map((s) => E.v[s]!)) || 1; const giu = id == "ira" ? 54 + caso(S) * 14 : v;
    if (unico) { r.leader = S.leaderMondo[id]!.nome; r.cambia = r.leader != vecchio; r.turni = [{ titolo: unico[0], voci: [{ s: prima, nome: E.capi[prima]!, sotto: F[prima]!.nome, colore: F[prima]!.colore, n: 100 }] }]; }
    else if (id == "ira") { const s = pescaPesata(S, Object.keys(F).map((k) => [E.v[k]!, k] as const))!; for (const k in F) E.capi[k] = guida(S, id, k); const q: Voti = {}; for (const k in F) q[k] = k == s ? giu : 100 - giu; r.turni = [turno(id, E, "Voto per il Presidente, percentuali ufficiali", q, true)]; r.vince = s; r.presidente = E.capi[s]!; r.gov = [s]; E.ultimo = r; spingi(S, "golfo", s == "rif" ? -4 : 3); fatto(S, "urne_iran", 5, { paese: P.nome, chi: r.presidente, corrente: F[s]!.nome.toLowerCase(), leader: L.nome, nodo: "golfo" }); return r; }
    else r.turni = [turno(id, E, "Percentuali ufficiali", { [prima]: v, ...Object.fromEntries(altri.map((s) => [s, ((100 - v) * E.v[s]!) / t])) }, true)];
    E.mandati++; E.ultimo = r; fatto(S, unico?.[1] ?? "urne_finte", 5, { paese: P.nome, leader: S.leaderMondo[id]!.nome, n: Math.round(r.turni[0]!.voci[0]!.n), aff: Math.round(r.affluenza), nodo: "vicini" }); return r;
  }
  const v = cento(Object.fromEntries(Object.keys(F).map((s) => [s, Math.max(0.3, E.v[s]! + campana(S) * 1.7 * Math.sqrt(E.v[s]! / 30))])));
  if (U.sistema == "elettori") {
    const m = v.dem! - v.rep!, d = Math.round(tra(269 + (m - 1.3) * 11 + campana(S) * 14, 120, 420)), e = d == 269 ? 268 : d, s = e > 269 ? "dem" : "rep", q = { dem: v.dem! * 0.985, rep: v.rep! * 0.985 }; r.turni = [turno(id, E, "Voto popolare", q, true)]; r.seggi = { dem: e, rep: 538 - e }; r.meta = 270; r.rovescio = (m > 0) != (s == "dem"); chiudi(s, [s]);
  } else if (U.sistema == "dueturni" || U.sistema == "controllato") {
    r.turni = [turno(id, E, U.secco ? "Voto per il Presidente" : "Primo turno", v, true)]; let s = ordinati(v)[0]![0]; if (v[s]! <= 50 && !U.secco) { const b = ballottaggio(S, id, v); r.turni.push(turno(id, E, "Ballottaggio", b, true)); const w = ordinati(b)[0]![0]; r.rovescio = w != s; s = w; } chiudi(s, [s], id != "bra");
  } else {
    const g = seggiEsteri(id, v), c = coalizioneEstera(id, g, v, (s) => oriente(id, s, E.capi[s]!)); r.turni = [turno(id, E, U.sistema == "collegi" ? "Voti in tutto il Paese" : "Voti alle liste", v, false)]; r.seggi = g; r.meta = Math.floor(U.seggi! / 2) + 1;
    if (c) { const s = c.gov[0]!; r.minoranza = c.minoranza; chiudi(s, c.gov, !c.minoranza); for (const k in F) if (k != s && E.v[k]! > 4 && caso(S) < (k == prima ? 0.75 : 0.3)) E.capi[k] = guida(S, id, k, E.capi[k]); }
    else { r.stallo = true; r.gov = []; r.motivi = ["Nessuna maggioranza possibile"]; E.prossimo = S.mese + 5; E.pieno = false; }
  }
  E.ultimo = r; racconta(S, r, vecchio); if (forte && comeSiVota(S, id) != "finto") S.coda.push({ t: "urne", r }); return r;
}
function racconta(S: Stato, r: EsitoEstero, vecchio: string) {
  const P = PAESI[r.id]!, usa = r.id == "usa", forte = IN_DIRETTA.includes(r.id), u = r.turni.at(-1)!, F = URNE[r.id]!.forze, primo = u.voci.find((x) => x.s == r.vince) ?? u.voci[0]!;
  const dati = { paese: P.nome, leader: r.leader, vecchio, linea: lineaDi(r.or).nome, cosa: P.cosa.toLowerCase(), partito: F[r.vince]!.nome, n: primo.n.toLocaleString("it-IT"), perche: (r.motivi[0] ?? "Il desiderio di cambiare").replace(/^./, (c) => c.toLowerCase()), soci: r.gov.slice(1).map((s) => F[s]!.nome).join(", ").replace(/, ([^,]*)$/, " e $1") || "nessun alleato", nodo: usa ? "usa" : "vicini" };
  const p = usa ? 9 : forte ? 7 : 4; if (r.stallo) fatto(S, "urne_stallo", p, dati); else if (r.come == "salita") fatto(S, r.cambia ? "urne_rottura" : "urne_salita", p + 1, dati); else if (r.cambia) fatto(S, r.rovescio ? "urne_rimonta" : r.gov.length > 1 ? "urne_coalizione" : "estero_nuovo", p, dati); else fatto(S, "estero_conferma", Math.min(p, 5), dati);
  if (forte) nota(S, r.stallo ? `${P.nome}: voto senza maggioranza.` : `${P.nome}: vince ${r.leader}.`);
  if (EUROPA.includes(r.id) && r.cambia) { const or = r.or; spingi(S, "bruxelles", or > 7 ? -3 : or < 4 && or > -6 ? 2 : -1); if (Math.abs(or) > 7) spingi(S, or > 0 ? "identita" : "patrimoni", 2); }
}

/* ---------- Governi che cadono, leader che escono, mandati a metà ---------- */
function cambiaPersona(S: Stato, id: string, motivo: string) {
  const E = S.estero![id]!, s = E.gov[0]!, L = S.leaderMondo[id]!, P = PAESI[id]!, vecchio = L.nome; S.usati["ex:" + vecchio] = S.mese; const nome = id == "usa" && vecchio == "Donald Trump" ? "JD Vance" : guida(S, id, s, vecchio); E.capi[s] = nome; S.leaderMondo[id] = { nome, or: oriente(id, s, nome), dal: S.mese }; E.mandati = 1;
  fatto(S, "urne_staffetta", id == "usa" ? 9 : IN_DIRETTA.includes(id) ? 7 : 4, { paese: P.nome, leader: nome, vecchio, linea: UNICO[id] && regime(S, id) == 0 ? "vecchia guida" : lineaDi(S.leaderMondo[id]!.or).nome, motivo, nodo: id == "usa" ? "usa" : "vicini" }); if (IN_DIRETTA.includes(id)) nota(S, `${P.nome}: ${nome} al posto di ${vecchio}.`);
}
export function muoviEstere(S: Stato) {
  const T = (S.estero ??= esteroIniziale(S)); let onda = 0; for (const k of ["usa", "ger", "fra", "gbr", "spa", "pol", "isr", "bra"]) onda += (S.leaderMondo[k]?.or ?? 0) / 8;
  for (const id in URNE) {
    const U = URNE[id]!, E = T[id]!, L = S.leaderMondo[id]!, come = comeSiVota(S, id), eta = anno(S) - nascita(S, id, E.gov[0]!, L.nome), R = S.regimi?.[id]; E.legame *= 0.98;
    /* un colpo di mano cambia anche chi comanda */
    if (R && R.dal == S.mese && R.l == 0 && id != "cin") { S.usati["ex:" + L.nome] = S.mese; const nome = nuovoNome(S, id), rosso = R.tipo?.includes("comunista"); S.leaderMondo[id] = { nome, or: rosso ? -9 : 9, dal: S.mese }; E.capi[E.gov[0]!] = nome; }
    /* cade il controllo: chi stava al potere vale quel che vale, le opposizioni escono allo scoperto */
    if (U.sistema == "controllato" && id != "cin" && come == "libero" && !E.aperto) { E.aperto = true; const g = E.gov[0]!; for (const s in E.v) E.b[s]! *= s == g ? 0.45 : 1.6; const t = somma(Object.values(E.b)); for (const s in E.b) E.v[s] = E.b[s] = (E.b[s]! * 100) / t; }
    if (come != "finto") respira(S, id, onda);
    /* la guerra finisce, le urne riaprono */
    if (id == "ucr" && E.prossimo > 9000 && (S.guerre?.ucraina ? ["tregua", "trattativa", "accordo"].includes(S.guerre.ucraina.fase) && S.mese - S.guerre.ucraina.dal > 2 : S.mondo.est < 46) && caso(S) < 0.12) { E.prossimo = S.mese + 5; fatto(S, "urne_ucraina", 7, { paese: "Ucraina", nodo: "est" }); }
    if (E.eletto && S.mese >= E.eletto.quando) { const e = E.eletto; E.eletto = undefined; if (L.nome == E.capi[e.s]) E.mandati++; else guidaNuova(S, id, e.s, e.gov, e.pieno); continue; }
    const manca = E.prossimo - S.mese;
    if (come != "finto" && manca == 5 && ["elettori", "dueturni", "controllato"].includes(U.sistema)) { const g = E.gov[0]!, resta = L.nome == E.capi[g] && !(U.limite && E.mandati >= U.limite && id != "tur") && eta < 79 && (caso(S) < 0.9 || id == "usa"); for (const s in U.forze) if (s != g || !resta) E.capi[s] = guida(S, id, s, s == g ? L.nome : ""); for (const s in U.forze) { const x = campana(S) * 1.6 + 0.35 * (4 - Math.abs(oriente(id, s, E.capi[s]!))) * (E.v[s]! > 25 ? 1 : 0); E.v[s] = Math.max(0.6, E.v[s]! + x); (E.cause[s] ??= {}).candidato = x; } E.v = cento(E.v); if (id == "usa" || id == "fra") { const [a, b] = ordinati(E.v).map((x) => E.capi[x[0]]!); fatto(S, "urne_sfida", id == "usa" ? 7 : 6, { paese: PAESI[id]!.nome, a: a!, b: b!, nodo: id == "usa" ? "usa" : "vicini" }); } }
    if (manca <= 0) { votaEstero(S, id, !!E.crisi); E.crisi = undefined; continue; }
    if (U.mezzo && S.mese >= U.mezzo[0] && (S.mese - U.mezzo[0]) % (U.mezzo[2] ?? U.ogni) == 0 && come != "finto") {
      const g = E.gov[0]!, v = E.v[g]! + campana(S) * 1.5; E.pieno = id == "usa" ? v > 51.5 : id == "kor" ? v > Math.max(...Object.keys(E.v).filter((s) => s != g).map((s) => E.v[s]!)) : v + (S.mese - L.dal < 6 ? 5 : 0) > 33; fatto(S, E.pieno ? "urne_mezzo_si" : "urne_mezzo_no", id == "usa" ? 7 : 6, { paese: PAESI[id]!.nome, leader: L.nome, camera: (/^[AEIOU]/.test(U.mezzo[1]) ? "l’" : "il ") + U.mezzo[1], nodo: id == "usa" ? "usa" : "vicini" });
    }
    /* chi ha appena vinto, anche se era già al governo, ha un po' di tempo davanti */
    if (S.mese - L.dal < 12 || S.mese - (E.ultimo?.mese ?? -99) < 12 || E.eletto) continue;
    if (["proporzionale", "collegi"].includes(U.sistema) && come != "finto" && manca > 6) {
      const largo = Math.max(...E.gov.map((s) => U.forze[s]!.or)) - Math.min(...E.gov.map((s) => U.forze[s]!.or)), g = E.gov[0]!, avanti = E.v[g]! - Math.max(...Object.keys(E.v).filter((s) => s != g).map((s) => E.v[s]!)), p = (U.fragile ?? 0.001) * (E.pieno ? 1 : 2) * (1 + largo / 9);
      if (caso(S) < p) { E.crisi = true; E.prossimo = S.mese + 3; fatto(S, "urne_crisi", IN_DIRETTA.includes(id) ? 6 : 4, { paese: PAESI[id]!.nome, leader: L.nome, nodo: "vicini" }); continue; }
      if ((id == "gbr" || id == "gia") && manca < 22 && avanti > 6 && caso(S) < 0.05) { E.crisi = true; E.prossimo = S.mese + 2; fatto(S, "urne_anticipo", id == "gbr" ? 6 : 4, { paese: PAESI[id]!.nome, leader: L.nome, nodo: "vicini" }); continue; }
      if (E.v[g]! < E.b[g]! - 5 && manca > 10 && caso(S) < 0.025) { cambiaPersona(S, id, "il partito teme di perdere le prossime elezioni"); continue; }
    }
    if (caso(S) < (eta > 82 ? 0.03 : eta > 77 ? 0.008 : eta > 72 ? 0.0018 : 0.0003)) cambiaPersona(S, id, eta > 72 || id == "prk" ? "motivi di salute" : "le dimissioni a sorpresa");
  }
  /* Golfo e Libia: nessuna urna, solo successioni */
  for (const id of ["gol", "lib"]) { const L = S.leaderMondo[id]!, eta = anno(S) - (PAESI[id]!.leader.find((x) => x[0] == L.nome)?.[3] ?? 1985); if (caso(S) < (eta > 76 ? 0.015 : 0.0007)) { const n = PAESI[id]!.leader.find((x) => x[0] != L.nome && !chiEra(S, x[0]) && anno(S) - x[3] < 75); if (n) { S.usati["ex:" + L.nome] = S.mese; S.leaderMondo[id] = { nome: n[0], or: n[1], dal: S.mese }; fatto(S, "urne_staffetta", 4, { paese: PAESI[id]!.nome, leader: n[0], vecchio: L.nome, linea: lineaDi(n[1]).nome, motivo: "una successione decisa in famiglia", nodo: "vicini" }); } } }
}

/* ---------- Che cosa ne fai tu ---------- */
export type Saluto = "rito" | "punta" | "distanza";
export function saluti(S: Stato, r: EsitoEstero): { id: Saluto; nome: string; cosa: string }[] {
  const io = S.partiti[S.io.partito]!, d = Math.abs(io.pos.s - r.or), soci = Object.values(S.partiti).filter((p) => p.id != io.id && (S.ruolo == "governo" ? S.governo.partiti.includes(p.id) : p.polo && p.polo == io.polo)), contrari = soci.filter((p) => Math.abs(p.pos.s - r.or) > 9).map((p) => p.nome);
  const chi = contrari.length ? ` ${contrari.slice(0, 2).join(" e ")} non ${contrari.length > 1 ? "gradiranno" : "gradirà"}.` : "";
  return [{ id: "rito", nome: "Un messaggio di rito", cosa: "Auguri e buon lavoro. Non cambia niente." }, { id: "punta", nome: `Punta su ${r.leader}`, cosa: `Una telefonata, poi un’intesa: i prossimi incontri renderanno di più.${d > 9 ? " La tua base non capirà." : d < 4 ? " Ai tuoi elettori piace." : ""}${chi}` }, { id: "distanza", nome: "Prendi le distanze", cosa: `Dici che la pensi diversamente: i prossimi incontri renderanno meno.${d > 9 ? " I tuoi applaudono." : d < 4 ? " I tuoi non capiscono." : ""}` }];
}
export function saluta(S: Stato, r: EsitoEstero, s: Saluto): string {
  const io = S.partiti[S.io.partito]!, E = S.estero![r.id]!, d = Math.abs(io.pos.s - r.or), P = PAESI[r.id]!.nome; if (s == "rito" || r.stallo) return "";
  if (s == "punta") { E.legame = tra(E.legame + (S.ruolo == "governo" ? 8 : 5), -15, 15); io.spinta += d > 9 ? -0.008 : d < 4 ? 0.006 : 0; for (const p of Object.values(S.partiti)) if (p.id != io.id && Math.abs(p.pos.s - r.or) > 9 && (S.ruolo == "governo" ? S.governo.partiti.includes(p.id) : p.polo && p.polo == io.polo)) p.fiducia = tra(p.fiducia - 3, 2, 98); }
  else { E.legame = tra(E.legame - 7, -15, 15); io.spinta += d > 9 ? 0.006 : d < 4 ? -0.006 : 0; }
  fatto(S, s == "punta" ? "urne_intesa" : "urne_gelo", 4, { io: io.leader, leader: r.leader, paese: P }); return s == "punta" ? `${r.leader} ricorderà chi ha chiamato per primo.` : `Il tuo comunicato fa il giro delle redazioni. Chi ha vinto se ne ricorderà.`;
}
/** I prossimi appuntamenti, dal più vicino. */
export const calendario = (S: Stato) => Object.entries(S.estero ?? {}).filter(([, e]) => e.prossimo < 9000).map(([id, e]) => ({ id, mese: e.prossimo })).sort((a, b) => a.mese - b.mese);
export type { ForzaEstera, Urna };
