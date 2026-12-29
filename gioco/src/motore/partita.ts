/* La partita: come comincia, come si salva, che cosa si fa in un turno. Lo stato è un solo oggetto, senza niente di nascosto. */
import { nasceProgramma } from "./programma"; import { muoviRiforme } from "./riforme";
import { alzaMovimento, correggiVoto, dividiDestra, tornaAlVoto } from "./correzioni";
import { muoviSvolte } from "./svolte";
import { rimettiUffici } from "./manovra";
import { FONDABILI, GUIDE_FINTE } from "../contenuti/fondabili";
import { PARTITI, USCENTI } from "../contenuti/partiti";
import { IDEE } from "../contenuti/idee";
import { CORRENTI, ENTRATE, GRUPPI, POTERI, SPESE, TENSIONI, VOCI } from "../contenuti/paese";
import { EREDI } from "../contenuti/persone";
import { caso, tra } from "./caso";
import { quadro } from "./conti";
import { intenzioni } from "./elezioni";
import { metaGruppo } from "./giudizio";
import { iniziali } from "./mondo";
import { consenso, distanza } from "./parlamento";
import { pulisciNome } from "./movimento";
import { camereSciolte, DUE_NOMI, formaSquadra, media } from "./politica";
import { iniziaFazioni } from "./fazioni";
import { esteroIniziale, paesiMancanti } from "./estere";
import { ideeEpoteri } from "./rete";
import { ordineIniziale, regimiIniziali } from "./ordine";
import { nuovaAgenda } from "./agenda";
import { controIniziale } from "./contro";
import { guerreIniziali, guerreMancanti, guerreRecuperate, scioglieRipetute } from "./guerre";
import { lineeIniziali, tappeIniziali, temiMancanti } from "./dossier";
import { uffici } from "./uffici";
import { peDi } from "./strasburgo";
import { tavoliDi } from "./tavoli";
import { giornale } from "./notizie";
import { presidentiIniziali } from "./regionali";
import { EUROPEE_2024 } from "../contenuti/regionali";
import { unMese, valoreObiettivo, vota } from "./tempo";
import type { Gruppo, Obiettivo, Partito, Potere, Stato, Voce, VoceEntrata, VoceSpesa } from "./tipi";

export const CHIAVE = "legislatura-8";
const mappa = <K extends string, V>(o: Record<K, unknown>, f: (k: K) => V) => Object.fromEntries(Object.keys(o).map((k) => [k, f(k as K)])) as Record<K, V>;
/** Maggio 2027: il mese zero è gennaio 2028, quindi si parte otto mesi prima. */
export const INIZIO = -8;
/** Che cosa è cambiato nella vita delle persone sotto il governo uscente: è la materia della campagna. Stime di gioco. */
const EREDITA: Partial<Record<Voce, number>> = { sanita: -4, salari: -3, casa: -3, fiducia: -2, industria: -3, giovani: -2, sicurezza: -1, migranti: 2, difesa: 3, energia: 2, sud: 2 };
/** Il partito inventato da chi gioca: nome, guida e colore suoi, idee scelte tra le famiglie politiche. */
export interface Fondazione { idee: string; nome: string; leader: string; colore: string }
export const TUO = "tuo";
export const PARTENZA_TUO = 1.2;
export interface Avvio { partito: string; fonda?: Fondazione; seme?: number; obiettivi: Obiettivo["voce"][] }
/** Si comincia dalle elezioni anticipate: Camere sciolte, il governo uscente ancora in carica, tutto da decidere. */
export function nuovaPartita(a: Avvio): Stato {
  const partiti = Object.fromEntries(PARTITI.map((p): [string, Partito] => { const { radici: _, ...idea } = IDEE[p.id]!; return [p.id, { id: p.id, nome: p.nome, sigla: p.sigla, colore: p.colore, pos: { ...p.pos }, polo: p.polo, antisistema: !!p.antisistema, temi: p.temi, aree: p.aree, idea: structuredClone(idea), leader: EREDI[p.id]?.[0] ?? p.nome, spinta: 0, unita: p.id == "pd" || p.id == "le" ? 58 : 68, fiducia: 50, camera: USCENTI.camera[p.id] ?? 0, senato: USCENTI.senato[p.id] ?? 0, base: p.sondaggio, nato: -99 }]; }));
  const f = a.fonda && FONDABILI.find((x) => x.id == a.fonda!.idee);
  if (a.fonda && f) { const nome = pulisciNome(a.fonda.nome) || f.nome, usate = new Set(PARTITI.map((p) => p.sigla)); let sigla = nome.split(" ").filter((w) => w.length > 2).map((w) => w[0]!.toUpperCase()).join("").slice(0, 3); if (sigla.length < 2 || usate.has(sigla)) sigla = nome.replace(/ /g, "").slice(0, 4);
    partiti[TUO] = { id: TUO, nome, sigla, colore: a.fonda.colore || f.colore, pos: { ...f.pos }, polo: null, antisistema: f.anti, temi: [...f.temi], aree: f.id == "civico" ? [0.6, 0.7, 1.7] : [1, 1, 1], idea: structuredClone({ corrente: f.corrente, vuole: f.vuole, mai: f.mai, maiCon: f.maiCon, ala: f.ala, vive: f.vive }), leader: pulisciNome(a.fonda.leader) || GUIDE_FINTE[0]!, spinta: 0, unita: 74, fiducia: 50, camera: 0, senato: 0, base: PARTENZA_TUO, nato: INIZIO }; a = { ...a, partito: TUO }; }
  const io = partiti[a.partito]!, ps = ["fdi", "le", "fi", "nm"];
  for (const p of Object.values(partiti)) if (p != io) p.fiducia = tra(68 - distanza(p.pos, io.pos) * 5 + (p.polo && p.polo == io.polo ? 10 : -8), 8, 76);
  const S: Stato = {
    v: 8, caso: a.seme ?? (Math.random() * 2 ** 31) | 0, mese: INIZIO, legislatura: 19, inizioLeg: -63, scadenza: INIZIO, io: { partito: a.partito, nome: io.leader, leadership: 55 }, ruolo: a.partito == "fdi" ? "governo" : "opposizione", agenda: nuovaAgenda(), favori: [], partiti, ministri: {},
    governo: { nome: "Meloni", premier: partiti.fdi!.leader, partiti: ps, dal: -63, tecnico: false, avvio: 47 }, governi: [], voci: mappa(VOCI, (k) => VOCI[k].via), abitudine: mappa(VOCI, (k) => VOCI[k].via - (EREDITA[k] ?? 0)), mondo: mappa(TENSIONI, (k) => TENSIONI[k].via), correnti: mappa(CORRENTI, (k) => CORRENTI[k].via), vivi: {}, accesi: [], tracce: [], spinte: {}, leaderMondo: iniziali(),
    conti: { pil: 2330, crescita: 0.65, inflazione: 2.2, disoccupazione: 6.4, debito: 2330 * 1.38, spread: 100, costo: 3.05, spese: mappa(SPESE, (k) => SPESE[k as VoceSpesa].via), entrate: mappa(ENTRATE, (k) => ENTRATE[k as VoceEntrata].via), altreEntrate: 24, una: 0, impulso: 0, procedura: 0, correzione: 0, ultimoDeficit: 2.9 },
    poteri: mappa(POTERI, (k) => POTERI[k].via), giudizio: mappa(GRUPPI, () => 47), memorie: [], iter: [], vigore: [], bocciate: [], sistema: "attuale", regole: [], presidente: { nome: "Sergio Mattarella", dal: -71 }, obiettivi: [], viste: {}, arrivi: [], coda: [{ t: "primarie" }, { t: "campagna" }], fatti: [], usati: {}, storia: [], diario: [], campagna: null, programma: [], firme: null, fronte: 42, potere: -24, manovra: null, tentativi: [], statistiche: { approvate: 0, bocciate: 0, forzate: 0, mesiGoverno: 0, vittorie: 0, sconfitte: 0 },
    regioni: presidentiIniziali(), europa: structuredClone(EUROPEE_2024), regimi: regimiIniziali(), linee: lineeIniziali(), tappe: tappeIniziali(), guerre: guerreIniziali(), contro: controIniziale(),
  };
  /* il deficit di partenza è 2,9: si regolano le altre entrate perché i conti tornino */
  S.conti.altreEntrate += quadro(S).deficit - 2.9;
  for (const k in POTERI) S.poteri[k as Potere] = tra(POTERI[k as Potere].via + ideeEpoteri(S, k as Potere) * 0.8, 10, 90);
  /* il governo uscente parte da un consenso medio di 44, distribuito tra i gruppi secondo la rete */
  for (const g in GRUPPI) S.giudizio[g as Gruppo] = metaGruppo(S, g as Gruppo);
  const scarto = 44 - consenso(S); for (const g in GRUPPI) S.giudizio[g as Gruppo] += scarto;
  /* i pesi di partenza si regolano finché i sondaggi calcolati coincidono con quelli veri di dicembre 2026 */
  for (let i = 0; i < 40; i++) { const q = intenzioni(S); for (const p of [...PARTITI, ...(partiti[TUO] ? [{ id: TUO, sondaggio: PARTENZA_TUO }] : [])]) partiti[p.id]!.base *= (p.sondaggio / q[p.id]!) ** 0.8; }
  S.estero = esteroIniziale(S); S.ordine = ordineIniziale(S); iniziaFazioni(S); formaSquadra(S); uffici(S); temiMancanti(S); peDi(S); tavoliDi(S); S.obiettivi = a.obiettivi.slice(0, 6).map((voce) => ({ voce, da: valoreObiettivo(S, voce) })); media(S, ps); caso(S);
  return S;
}
/** «Avanti»: i mesi tranquilli scorrono da soli, ci si ferma quando c'è qualcosa da leggere o da decidere. */
export function avanti(S: Stato, max = 3): number { if (camereSciolte(S)) { vota(S); giornale(S); return 0; } let n = 0; do { unMese(S); n++; } while (!S.coda.length && n < max); primaIlVoto(S); return n; }
/** Il giornale racconta ciò che è già successo: esce dopo i voti del mese. */
function primaIlVoto(S: Stato) { const i = S.coda.findIndex((m) => m.t == "giornale"), u = S.coda.findLastIndex((m) => ["voto", "spoglio", "urne", "referendum", "regionali", "europee", "elezioni"].includes(m.t)); if (i >= 0 && u > i) { const [g] = S.coda.splice(i, 1); S.coda.splice(u, 0, g!); } }
/** Le partite già cominciate seguono le idee nuove di una famiglia politica, senza che i voti di oggi cambino per questo. */
function ritocca(S: Stato) {
  /* i governi che portavano il secondo nome di chi li guidava */
  for (const g of [...S.governi, S.governo]) { const w = g.nome.split(" "); if (w.length > 2 && DUE_NOMI.test(w[0]!)) g.nome = w.slice(1).join(" "); }
  const p = S.partiti[TUO], f = FONDABILI.find((x) => x.id == "diritti")!; if (!p || p.idea.corrente != "Femminismo e diritti") return; const q = intenzioni(S)[TUO]!;
  p.pos = { ...f.pos }; p.idea.corrente = f.corrente; p.idea.vuole = [...new Set([...p.idea.vuole, ...f.vuole])]; p.idea.mai = [...new Set([...p.idea.mai, ...f.mai])].filter((x) => !f.vuole.includes(x)); for (let i = 0; i < 12; i++) p.base *= tra(q / intenzioni(S)[TUO]!, 0.3, 3) ** 0.9;
  /* la lista comune della sinistra radicale, chiesta da chi gioca con questo partito */
  if (S.io.partito == TUO && p.nome == f.nome && !S.lista && S.partiti.pp && !S.partiti.pp.polo && S.partiti.av && S.partiti.av.polo == p.polo) S.lista = { con: [TUO, "av", "pp"], dal: S.mese };
}
export function carica(t: string): Stato | null { try { const S = JSON.parse(t) as Stato; if (!(S && S.v == 8 && S.partiti && S.voci)) return null; S.regioni ??= presidentiIniziali(); if (S.regimi) S.regimi = { ...regimiIniziali(), ...S.regimi }; paesiMancanti(S); S.guerre ??= guerreRecuperate(S); guerreMancanti(S); scioglieRipetute(S); S.europa ??= structuredClone(EUROPEE_2024); S.patti ??= []; S.agenda ??= nuovaAgenda(); S.favori ??= []; S.contro ??= controIniziale(); delete (S as { capitale?: number }).capitale; S.regimi ??= regimiIniziali(); S.estero ??= esteroIniziale(S); uffici(S); temiMancanti(S); peDi(S); tavoliDi(S); S.ordine ??= ordineIniziale(S); if (!S.fazioni) iniziaFazioni(S); ritocca(S); rimettiUffici(S); muoviSvolte(S, true); correggiVoto(S); alzaMovimento(S); tornaAlVoto(S); dividiDestra(S, true); if (S.mese - S.governo.dal >= 1) nasceProgramma(S); muoviRiforme(S, true); return S; } catch { return null; } }
export const mesi = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const data = (m: number) => `${mesi[((m % 12) + 12) % 12]} ${2028 + Math.floor(m / 12)}`;
/** Le partite nuove si aprono ad aprile con le primarie, un mese prima del voto. */
export const aprile = (S: Stato) => S.legislatura == 19 && S.coda.some((m) => m.t == "campagna") && (S.coda[0]?.t == "primarie" || S.coda[0]?.t == "spoglio");
export type { Voce };
