/* L'ORDINE POLITICO: la democrazia non è scontata. Sei garanzie si consumano o si rafforzano, e insieme decidono in che Paese si gioca.
   La scala a quattro gradini è quella di Regimes of the World (V-Dem): democrazia liberale, democrazia elettorale, autocrazia elettorale, autocrazia chiusa.
   Regole prese dagli studi: si scivola quasi sempre un passo alla volta e per via legale (Bermeo 2016; Levitsky e Ziblatt 2018); la prima a cedere è spesso la libertà di parola (V-Dem 2026);
   i giudici indipendenti e una lunga abitudine alla democrazia sono le difese migliori, poi contano i vicini democratici (Boese e altri 2021). */
import { LEGGI } from "../contenuti/leggi";
import { TOCCA } from "../contenuti/leggi/grandi";
import { PAESI } from "../contenuti/paesi";
import { EREDI, PERSONE } from "../contenuti/persone";
import { campana, caso, somma, tra } from "./caso";
import { consenso, distanza } from "./parlamento";
import { peso } from "./paese";
import { cambiaLeader, fatto, governoMinoranza, governoTecnico, nota, scioglie } from "./politica";
import { intenzioni, riparto } from "./elezioni";
import { spingi } from "./rete";
import type { Garanzia, Livello, Ordine, Partito, RegimeEstero, Stato } from "./tipi";

export const GARANZIE: Record<Garanzia, { nome: string; cosa: string; riposo: number; peso: number }> = {
  voto: { nome: "Voto libero", cosa: "Elezioni alla scadenza, liste ammesse, spoglio onesto", riposo: 82, peso: 0.28 },
  camere: { nome: "Parlamento che conta", cosa: "Le Camere possono dire di no a chi governa", riposo: 62, peso: 0.17 },
  giudici: { nome: "Giudici indipendenti", cosa: "Nessuno sceglie chi lo giudica", riposo: 70, peso: 0.22 },
  parola: { nome: "Informazione libera", cosa: "Giornali, televisioni e reti senza padroni unici", riposo: 62, peso: 0.18 },
  piazza: { nome: "Diritto di protestare", cosa: "Scioperare, manifestare, associarsi", riposo: 70, peso: 0.08 },
  divise: { nome: "Divise fedeli alla Costituzione", cosa: "Esercito e polizie obbediscono alla legge, non a un capo", riposo: 85, peso: 0.07 },
};
const CHIAVI = Object.keys(GARANZIE) as Garanzia[];
export const LIVELLI: Record<Livello, { nome: string; cosa: string }> = {
  3: { nome: "Democrazia liberale", cosa: "Si vota, si perde e chi governa trova sempre qualcuno che può fermarlo." },
  2: { nome: "Democrazia elettorale", cosa: "Il voto è ancora vero, ma i contrappesi si sono indeboliti. È il gradino dove molti Paesi si fermano, e da cui molti scivolano." },
  1: { nome: "Autocrazia elettorale", cosa: "Si vota ancora, ma il campo è inclinato: chi governa controlla informazione, giudici e regole." },
  0: { nome: "Autocrazia chiusa", cosa: "Nessuna elezione può cambiare chi comanda. Resta solo chi resiste." },
};
const PUBBLICO = 38;
export const ordineIniziale = (S: Stato): Ordine => ({ g: Object.fromEntries(CHIAVI.map((k) => [k, GARANZIE[k].riposo])) as Ordine["g"], spinte: {}, pubblico: PUBBLICO, livello: 3, dal: S.mese, resistenza: 0, storia: [] });
export const ordineDi = (S: Stato): Ordine => (S.ordine ??= ordineIniziale(S));
export const democrazia = (S: Stato) => { const g = S.ordine?.g; return g ? somma(CHIAVI.map((k) => g[k] * GARANZIE[k].peso)) : 71; };
export const livello = (S: Stato): Livello => S.ordine?.livello ?? 3;
const effettiOrdine = (id: string) => LEGGI[id]!.ordine ?? TOCCA[id]?.ordine;
export const pubblicoDi = (id: string) => LEGGI[id]!.pubblico ?? TOCCA[id]?.pubblico ?? 0;
export const ordineDiLegge = (id: string) => effettiOrdine(id) ?? {};

export interface CausaOrdine { nome: string; v: number; perche: string }
export function causeGaranzia(S: Stato, k: Garanzia): CausaOrdine[] {
  const l: CausaOrdine[] = [], C = S.correnti, metti = (nome: string, v: number, perche: string) => { if (Math.abs(v) > 0.4) l.push({ nome, v, perche }); };
  for (const v of S.vigore) { const e = effettiOrdine(v.legge)?.[k]; if (e) metti(LEGGI[v.legge]!.nome, e * peso(v), e < 0 ? "la legge toglie un contrappeso" : "la legge aggiunge un contrappeso"); }
  if (k == "camere" || k == "voto") metti("Polarizzazione", -Math.max(0, C.polar - 60) * (k == "camere" ? 0.35 : 0.12), "chi vede nell’avversario un nemico accetta che le regole valgano solo per gli altri");
  if (k == "camere") { const d = S.iter.filter((i) => i.via == "decreto").length; metti("Decreti in serie", -d * 2.5, "il Parlamento converte invece di decidere"); }
  if (k == "giudici") metti("Scontro con la magistratura", -Math.max(0, 40 - S.poteri.magistratura) * 0.25, "ogni sentenza diventa un caso politico");
  if (k == "parola") { metti("Giganti tecnologici", -Math.max(0, S.poteri.piattaforme - 50) * 0.3, "poche aziende decidono che cosa si vede"); metti("Informazione", (S.poteri.stampa - 45) * 0.12, S.poteri.stampa > 45 ? "le redazioni lavorano in autonomia" : "le redazioni sono sotto pressione"); }
  if (k == "voto") metti("Rabbia contro il sistema", -Math.max(0, C.rabbia - 60) * 0.25, "chi non crede più al voto non lo difende");
  if (k == "piazza") metti("Conflitto sociale", -Math.max(0, C.conflitto - 62) * 0.25, "più scontri, più divieti");
  const o = S.ordine; if (o && o.livello < 2) metti("Un potere senza alternanza", -(2 - o.livello) * 6, "chi non rischia di perdere smette di fermarsi");
  if (o?.spinte[k]) metti("Fatti recenti", o.spinte[k]!, "un effetto che svanisce nel tempo");
  return l.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
export const spingiOrdine = (S: Stato, k: Garanzia, v: number) => { const o = ordineDi(S); o.spinte[k] = tra((o.spinte[k] ?? 0) + v, -30, 30); };

/** Quanto il Paese è pronto ad accettare una svolta: paura, rabbia, crisi. Nessuna democrazia crolla in un anno sereno. */
export function clima(S: Stato): number {
  const C = S.correnti, E = S.conti;
  return tra(11 + Math.max(0, C.polar - 48) * 0.95 + Math.max(0, C.rabbia - 46) * 0.95 + Math.max(0, C.conflitto - 44) * 0.6 + Math.max(0, 44 - S.voci.fiducia) * 0.9 + Math.max(0, E.disoccupazione - 7) * 2.5 + Math.max(0, -E.crescita) * 6 + Math.max(0, E.spread - 180) * 0.05 + Math.max(0, 64 - democrazia(S)) * 0.6, 0, 100);
}
export interface Argine { nome: string; v: number; cosa: string }
export const viciniLiberi = (S: Stato) => ["ger", "fra", "gbr", "spa", "pol"].filter((k) => (S.regimi?.[k]?.l ?? 3) >= 2).length;
/** Chi può fermare una deriva, chiunque la guidi. */
export function argini(S: Stato): Argine[] {
  const g = ordineDi(S).g;
  return [
    { nome: "Corte costituzionale e giudici", v: g.giudici, cosa: "Possono cancellare le leggi. Negli studi sono la difesa più efficace." },
    { nome: "Quirinale", v: tra(100 - S.poteri.quirinale * 0.55, 10, 90), cosa: "Può non firmare, rinviare, parlare al Paese." },
    { nome: "Piazze e sindacati", v: tra(g.piazza * 0.5 + (100 - S.poteri.movimenti) * 0.2 + (100 - S.poteri.sindacati) * 0.15 + S.correnti.conflitto * 0.25, 5, 98), cosa: "Scioperi e cortei contano se si può ancora scioperare e sfilare." },
    { nome: "Vicini europei", v: viciniLiberi(S) * 14 + (S.poteri.bruxelles > 50 ? 10 : 18), cosa: "Fondi, voto sospeso, isolamento. Valgono finché gli altri restano liberi." },
    { nome: "Divise", v: g.divise, cosa: "Obbediscono alla Costituzione, finché nessuno ne crea di proprie." },
  ];
}
export const tenutaArgini = (S: Stato) => { const a = argini(S); return somma(a.map((x) => x.v)) / a.length; };
/** Quanto il campo è inclinato a favore di chi governa: vale per chiunque sia al governo. */
export const vantaggio = (S: Stato) => { const g = S.ordine?.g; return g ? Math.max(0, 58 - (g.parola + g.voto) / 2) * 0.012 : 0; };

/** Il nome del regime: conta la libertà politica, ma anche chi possiede l'economia. */
export function nomeRegime(S: Stato, l = livello(S)): string {
  const p = S.ordine?.pubblico ?? PUBBLICO, capo = S.partiti[S.governo.partiti[0] ?? ""], destra = capo ? capo.pos.s > 3 : false;
  if (l >= 2) return p >= 70 ? "Socialismo democratico" : LIVELLI[l].nome;
  if (l == 1) return p >= 70 ? "Democrazia popolare" : destra ? "Autoritarismo nazionale" : "Autoritarismo elettorale";
  return p >= 70 ? "Stato comunista a partito unico" : destra ? "Dittatura nazionalista" : "Dittatura";
}
export const spiegaRegime = (S: Stato, l = livello(S)): string => { const p = S.ordine?.pubblico ?? PUBBLICO;
  if (p >= 70 && l >= 2) return "Le grandi imprese sono pubbliche, ma si vota davvero e si può tornare indietro. Nella storia è un equilibrio raro e breve: le economie pianificate hanno quasi sempre perso il pluralismo, o il piano.";
  if (p >= 70 && l == 1) return "Lo Stato possiede l’economia e il partito possiede lo Stato. Le altre liste esistono, in posizioni innocue. È la strada percorsa dall’Europa orientale tra il 1945 e il 1948.";
  if (p >= 70) return "Un solo partito, un solo datore di lavoro, un solo giornale. Chi non è d’accordo tace, emigra o resiste.";
  return LIVELLI[l].cosa; };
const calcola = (S: Stato): Livello => { const d = democrazia(S), ora = livello(S), chiuso = S.regole.includes("listaunica");
  if (chiuso) return 0; const soglie = [26, 46, 64]; let l: Livello = 0; soglie.forEach((x, i) => { if (d >= x + (i + 1 > ora ? 2 : -2)) l = (i + 1) as Livello; }); return l; };

/** Le leggi di rottura chieste da chi gioca o da partiti di fantasia: il gioco non le mette mai in bocca, da solo, a un partito vero. */
let veri: Set<string> | undefined;
export const eReale = (nome: string) => (veri ??= new Set([...Object.values(EREDI).flat(), ...Object.values(PERSONE).flat().map((x) => x.nome)])).has(nome);
export const inventato = (p?: Partito) => !!p && p.nato > -99 && !p.storico && !eReale(p.leader);
const SCALA = ["emergenza", "informazioneunica", "giudicigoverno", "acerbo", "guardia", "pienipoteri", "scioglimentopartiti", "partitounico"], SCALA_ROSSA = ["emergenza", "grandinazionalizzazioni", "informazioneunica", "frontenazionale", "guardia", "giudicigoverno", "pianificazione", "consigli", "pienipoteri", "scioglimentopartiti", "partitounico"];
export function svolteAperte(S: Stato, p: Partito, margine = 4): string[] { return (p.pos.e < -6 ? SCALA_ROSSA : SCALA).filter((l) => !S.vigore.some((v) => v.legge == l) && !S.iter.some((i) => i.legge == l) && !S.bocciate.some((b) => b.legge == l && S.mese - b.mese < 14) && LEGGI[l]!.pre.every((x) => (x.t == "legge" ? S.vigore.some((v) => v.legge == x.k) : x.t == "clima" ? clima(S) >= x.v - margine : true))); }
export const prossimaSvolta = (S: Stato, p: Partito): string | undefined => svolteAperte(S, p)[0];

export function muoviOrdine(S: Stato) {
  const o = ordineDi(S), E = S.conti;
  for (const k of CHIAVI) { const m = tra(GARANZIE[k].riposo + somma(causeGaranzia(S, k).map((x) => x.v)), 2, 98); o.g[k] = tra(o.g[k] + (m - o.g[k]) * (m < o.g[k] ? 0.1 : 0.035) + campana(S) * 0.25, 1, 99); }
  for (const k in o.spinte) { const v = o.spinte[k as Garanzia]! * 0.95; if (Math.abs(v) < 0.3) delete o.spinte[k as Garanzia]; else o.spinte[k as Garanzia] = v; }
  o.pubblico = tra(o.pubblico + (tra(PUBBLICO + somma(S.vigore.map((v) => pubblicoDi(v.legge) * peso(v))), 4, 98) - o.pubblico) * 0.06, 3, 98);
  const l = calcola(S); if (l != o.livello) cambia(S, l);
  /* chi resiste: cresce quando il regime chiude, quando la gente sta male e quando gli argini tengono */
  if (o.livello < 2) {
    o.resistenza = tra(o.resistenza + (tenutaArgini(S) - 38) * 0.035 + (46 - consenso(S)) * 0.05 + (E.crescita < 0 ? 0.5 : 0) + (E.spread > 250 ? 0.3 : 0) - (70 - o.g.divise) * 0.012 + campana(S) * 0.6, 0, 100);
    spingi(S, "bruxelles", -0.9); if (E.spread < 400) E.spread += 2.5; if (S.mese % 6 == 0) { E.una += 0.06; fatto(S, "ue_sospende", 6, { nodo: "bruxelles", regime: nomeRegime(S).toLowerCase() }); }
    if (o.resistenza >= 100) cadeRegime(S);
  } else o.resistenza *= 0.93;
  /* chi arriva dopo, in una democrazia, smonta le leggi speciali di chi c'era prima */
  if (o.livello >= 2) for (const v of [...S.vigore]) if (LEGGI[v.legge]!.svolta && v.autore == "io" && S.ruolo != "governo" && !S.governo.partiti.includes(S.io.partito) && S.mese - S.governo.dal > 3 && caso(S) < 0.09) { togli(S, v.legge); fatto(S, "cancellata", 8, { legge: LEGGI[v.legge]!.nome, gov: S.governo.nome }); nota(S, `Il governo ${S.governo.nome} cancella «${LEGGI[v.legge]!.nome}».`); }
  muoviRegimi(S);
}
function togli(S: Stato, id: string) { S.vigore = S.vigore.filter((x) => x.legge != id); const r = LEGGI[id]!.regola; if (r && !S.vigore.some((x) => LEGGI[x.legge]!.regola == r)) S.regole = S.regole.filter((x) => x != r); }
function cambia(S: Stato, l: Livello) {
  const o = ordineDi(S), da = o.livello; o.livello = l; o.dal = S.mese; const nome = nomeRegime(S); o.storia.push({ m: S.mese, nome });
  S.coda.push({ t: "svolta", da, a: l, nome }); fatto(S, l < da ? "regime_giu" : "regime_su", 10, { regime: nome.toLowerCase(), nodo: "polar" }); nota(S, l < da ? `L’Italia non è più quella di prima: ${nome.toLowerCase()}.` : `Le garanzie tornano a crescere: ${nome.toLowerCase()}.`);
  if (l < da) { spingi(S, "polar", 4); spingi(S, "bruxelles", -8); S.conti.spread += 25; }
}
/** Il regime cade: la libertà torna, ma non riparte da dove si era fermata. */
export function cadeRegime(S: Stato) {
  const o = ordineDi(S), da = o.livello, mio = S.ruolo == "governo", io = S.partiti[S.io.partito]!, capo = S.partiti[S.governo.partiti[0] ?? ""];
  for (const v of [...S.vigore]) if ((LEGGI[v.legge]!.svolta ?? 0) > 0) togli(S, v.legge);
  S.iter = S.iter.filter((i) => !LEGGI[i.legge]!.svolta && i.fase != "cantiere"); for (const k of CHIAVI) { o.g[k] = Math.max(o.g[k], GARANZIE[k].riposo - 12); o.spinte[k] = 5; }
  o.resistenza = 0; o.livello = democrazia(S) >= 64 ? 3 : 2; o.dal = S.mese; o.storia.push({ m: S.mese, nome: "La liberazione" });
  if (capo) capo.spinta -= 0.45; if (mio) { cambiaLeader(S, io, "la caduta del regime"); S.io.nome = io.leader; S.io.leadership = 40; S.ruolo = "opposizione"; } else { io.spinta += 0.12; S.io.leadership = tra(S.io.leadership + 12, 5, 95); }
  if (S.governi.at(-1)?.dal != S.governo.dal) S.governi.push({ nome: S.governo.nome, dal: S.governo.dal, al: S.mese });
  /* un Parlamento provvisorio, in proporzione a ciò che il Paese pensa davvero */
  const q = intenzioni(S), c = riparto(q, 400), s = riparto(q, 200); for (const p of Object.values(S.partiti)) { p.camera = c[p.id] ?? 0; p.senato = s[p.id] ?? 0; }
  S.coda = S.coda.filter((x) => !["formazione", "crisi", "patto", "fazione", "campagna"].includes(x.t)); if (!governoTecnico(S)) governoMinoranza(S);
  S.coda.push({ t: "svolta", da, a: o.livello, nome: nomeRegime(S), tipo: "liberazione" }); fatto(S, "liberazione", 10, { gov: S.governo.nome, nodo: "fiducia" }); nota(S, "Il regime cade. Entro sei mesi si vota."); scioglie(S, 6);
  for (const k of ["rabbia", "polar"] as const) spingi(S, k, -8); spingi(S, "fiducia", 10); spingi(S, "bruxelles", 14);
}
/** Dove si vota una lista sola il risultato si conosce prima: cambia solo quanto è credibile. */
export function plebiscito(S: Stato) {
  const g = S.governo.partiti.map((p) => S.partiti[p]!).filter(Boolean), t = somma(g.map((p) => p.camera)) || 1, si = Math.round(tra(90 + caso(S) * 9, 90, 99)), c = riparto(Object.fromEntries(g.map((p) => [p.id, p.camera / t + 0.001])), 400), s = riparto(Object.fromEntries(g.map((p) => [p.id, p.camera / t + 0.001])), 200);
  for (const p of Object.values(S.partiti)) { p.camera = c[p.id] ?? 0; p.senato = s[p.id] ?? 0; } S.legislatura++; S.inizioLeg = S.mese; S.scadenza = S.mese + 60; S.campagna = null;
  S.coda = S.coda.filter((x) => !["crisi", "formazione", "campagna", "fazione", "patto"].includes(x.t)); S.coda.push({ t: "svolta", da: 0, a: 0, nome: nomeRegime(S), tipo: "plebiscito", n: si }); fatto(S, "plebiscito", 9, { n: si }); nota(S, `Plebiscito: ${si} per cento di sì a una lista sola.`); ordineDi(S).resistenza += 6;
}

/* ---------- Gli altri Paesi ---------- */
/** Punto di partenza sulla scala a quattro gradini. Stati Uniti, Regno Unito e Italia seguono il rapporto V-Dem 2026; gli altri sono stime di gioco sulla stessa scala. */
const VIA: Record<string, Livello> = { usa: 2, ger: 3, fra: 3, gbr: 2, ucr: 1, rus: 1, cin: 0, isr: 2, ira: 1, gol: 0, tur: 1, lib: 0, alg: 1, spa: 3, pol: 2, bra: 2, ind: 1, gia: 3, egi: 1, cub: 0, prk: 0, kor: 3 };
export const regimiIniziali = (): Record<string, RegimeEstero> => Object.fromEntries(Object.keys(PAESI).map((k) => [k, { l: VIA[k] ?? 2, dal: -24 }]));
export const nomeEstero = (r: RegimeEstero) => (r.tipo ?? LIVELLI[r.l].nome) + (r.crisi ? ", in crisi" : "");
function muoviRegimi(S: Stato) {
  const R = (S.regimi ??= regimiIniziali());
  for (const k in PAESI) {
    const r = R[k]!, or = Math.abs(S.leaderMondo[k]?.or ?? 0), dice = caso(S), vicino = ["ger", "fra", "gbr", "spa", "pol"].includes(k), nome = PAESI[k]!.nome, forte = k == "usa" || vicino;
    const dico = (tipo: string, p: number, come: string) => { fatto(S, tipo, p, { paese: nome, regime: nomeEstero(r).toLowerCase(), come, nodo: k == "usa" ? "usa" : "vicini" }); if (forte) nota(S, `${nome}: ${come}.`); };
    if (r.l >= 2 && !r.crisi) { if (dice < 0.001 * (or > 7 ? 2 : 1) * (S.correnti.polar > 65 ? 1.3 : 1) * (r.l == 2 ? 1.2 : 0.8)) { r.crisi = true; r.dal = S.mese; dico("estero_deriva", forte ? 7 : 4, "le garanzie democratiche si indeboliscono"); } }
    else if (r.crisi) {
      /* tre episodi su quattro finiscono male quando a cedere sono i giudici: il numero viene dagli studi, qui è attenuato dai vicini liberi */
      if (dice < 0.026) { const male = caso(S) < 0.77 - (vicino ? viciniLiberi(S) * 0.05 : 0); r.crisi = undefined; r.dal = S.mese; if (male) { r.l = (r.l == 3 && caso(S) < 0.5 ? 2 : 1) as Livello; if (r.l == 1) { const or1 = S.leaderMondo[k]?.or ?? 0; r.tipo = or1 < -6 ? "Democrazia popolare" : or1 > 6 ? "Autoritarismo nazionale" : undefined; } } dico(male ? "estero_regime" : "estero_salvo", forte ? 8 : 5, male ? "chi governa si prende le regole del gioco" : "le istituzioni reggono e la crisi rientra"); if (male && k == "usa") { spingi(S, "dazi", 5); spingi(S, "polar", 4); } else if (male && vicino) { spingi(S, "bruxelles", -5); spingi(S, "polar", 2); } }
    } else {
      const su = 0.0011 * (S.mese - r.dal > 60 ? 1.4 : 1), riv = 0.00035;
      if (dice < su) { r.l = (r.l == 0 ? 1 : 2) as Livello; r.tipo = undefined; r.dal = S.mese; dico("estero_libero", forte ? 8 : 5, r.l == 2 ? "si torna a votare davvero" : "il regime concede elezioni, per ora poco libere"); }
      else if (dice < su + riv && r.l == 1) { const rosso = caso(S) < 0.4; r.l = 0; r.tipo = rosso ? "Stato comunista a partito unico" : caso(S) < 0.6 ? "Giunta militare" : "Dittatura nazionalista"; r.dal = S.mese; dico("estero_regime", forte ? 9 : 6, rosso ? "una rivoluzione porta al potere un partito unico" : "un colpo di mano chiude il Parlamento"); spingi(S, ["egi", "alg", "tur"].includes(k) ? "sahel" : ["ucr", "rus"].includes(k) ? "est" : "asia", 6); }
    }
  }
}
export const affini = (S: Stato, a: string, b: string) => distanza(S.partiti[a]!.pos, S.partiti[b]!.pos) < 4;
