/* La partita: come comincia, come si salva, che cosa si fa in un turno. Lo stato è un solo oggetto, senza niente di nascosto. */
import { PARTITI, SEGGI } from "../contenuti/partiti";
import { IDEE } from "../contenuti/idee";
import { CORRENTI, ENTRATE, GRUPPI, POTERI, SPESE, TENSIONI, VOCI } from "../contenuti/paese";
import { EREDI } from "../contenuti/persone";
import { caso, tra } from "./caso";
import { quadro } from "./conti";
import { intenzioni } from "./elezioni";
import { metaGruppo } from "./giudizio";
import { iniziali } from "./mondo";
import { distanza } from "./parlamento";
import { formaSquadra, media, nomeGoverno } from "./politica";
import { ideeEpoteri } from "./rete";
import { unMese, valoreObiettivo } from "./tempo";
import type { Gruppo, Obiettivo, Partito, Potere, Stato, Voce, VoceEntrata, VoceSpesa } from "./tipi";

export const CHIAVE = "legislatura-8";
const mappa = <K extends string, V>(o: Record<K, unknown>, f: (k: K) => V) => Object.fromEntries(Object.keys(o).map((k) => [k, f(k as K)])) as Record<K, V>;
export interface Avvio { partito: string; ruolo: "governo" | "opposizione"; seme?: number; obiettivi: Obiettivo["voce"][] }
export function nuovaPartita(a: Avvio): Stato {
  const P0 = PARTITI.find((p) => p.id == a.partito)!, mio = P0.polo ?? "cl", vince: "cl" | "cd" = P0.polo ? (a.ruolo == "governo" ? mio : mio == "cl" ? "cd" : "cl") : P0.pos.s > 5 ? "cl" : "cd", seg = SEGGI[vince];
  const partiti = Object.fromEntries(PARTITI.map((p): [string, Partito] => { const { radici: _, ...idea } = IDEE[p.id]!; return [p.id, { id: p.id, nome: p.nome, sigla: p.sigla, colore: p.colore, pos: { ...p.pos }, polo: p.polo, antisistema: !!p.antisistema, temi: p.temi, aree: p.aree, idea: structuredClone(idea), leader: EREDI[p.id]?.[0] ?? p.nome, spinta: 0, unita: p.id == "pd" || p.id == "le" ? 58 : 68, fiducia: 50, camera: seg.camera[p.id] ?? 0, senato: seg.senato[p.id] ?? 0, base: p.sondaggio, nato: -99 }]; }));
  const io = partiti[a.partito]!, ps = PARTITI.filter((p) => p.polo == vince && partiti[p.id]!.camera).map((p) => p.id), guida = a.ruolo == "governo" && P0.polo ? a.partito : vince == "cl" ? "pd" : "fdi"; ps.sort((x, y) => (x == guida ? -1 : y == guida ? 1 : partiti[y]!.camera - partiti[x]!.camera));
  for (const p of Object.values(partiti)) if (p != io) p.fiducia = tra(68 - distanza(p.pos, io.pos) * 5 + (p.polo && p.polo == io.polo ? 10 : -8), 8, 76);
  const S: Stato = {
    v: 8, caso: a.seme ?? (Math.random() * 2 ** 31) | 0, mese: 0, legislatura: 20, inizioLeg: -3, scadenza: 57, io: { partito: a.partito, nome: io.leader, leadership: 55 }, ruolo: P0.polo && a.ruolo == "governo" ? "governo" : "opposizione", capitale: 48, partiti, ministri: {},
    governo: { nome: "", premier: partiti[guida]!.leader, partiti: ps, dal: -2, tecnico: false, avvio: 47 }, governi: [], voci: mappa(VOCI, (k) => VOCI[k].via), abitudine: mappa(VOCI, (k) => VOCI[k].via), mondo: mappa(TENSIONI, (k) => TENSIONI[k].via), correnti: mappa(CORRENTI, (k) => CORRENTI[k].via), vivi: {}, accesi: [], tracce: [], spinte: {}, leaderMondo: iniziali(),
    conti: { pil: 2330, crescita: 0.65, inflazione: 2.2, disoccupazione: 6.4, debito: 2330 * 1.38, spread: 100, costo: 3.05, spese: mappa(SPESE, (k) => SPESE[k as VoceSpesa].via), entrate: mappa(ENTRATE, (k) => ENTRATE[k as VoceEntrata].via), altreEntrate: 24, una: 0, impulso: 0, procedura: 0, correzione: 0, ultimoDeficit: 2.9 },
    poteri: mappa(POTERI, (k) => POTERI[k].via), giudizio: mappa(GRUPPI, () => 47), memorie: [], iter: [], vigore: [], bocciate: [], sistema: "attuale", regole: [], presidente: { nome: "Sergio Mattarella", dal: -71 }, obiettivi: [], viste: {}, arrivi: [], coda: [], fatti: [], usati: {}, storia: [], diario: [], campagna: null, programma: [], firme: null, fronte: 42, potere: -2, manovra: null, tentativi: [], statistiche: { approvate: 0, bocciate: 0, forzate: 0, mesiGoverno: 0, vittorie: 0, sconfitte: 0 },
  };
  /* il deficit di partenza è 2,9: si regolano le altre entrate perché i conti tornino */
  S.conti.altreEntrate += quadro(S).deficit - 2.9;
  S.governo.nome = nomeGoverno(S, S.governo.premier);
  for (const k in POTERI) S.poteri[k as Potere] = tra(POTERI[k as Potere].via + ideeEpoteri(S, k as Potere) * 0.8, 10, 90);
  for (const g in GRUPPI) S.giudizio[g as Gruppo] = metaGruppo(S, g as Gruppo);
  /* i pesi di partenza si regolano finché i sondaggi calcolati coincidono con quelli veri di dicembre 2026 */
  for (let i = 0; i < 40; i++) { const q = intenzioni(S); for (const p of PARTITI) partiti[p.id]!.base *= (p.sondaggio / q[p.id]!) ** 0.8; }
  formaSquadra(S); S.obiettivi = a.obiettivi.slice(0, 6).map((voce) => ({ voce, da: valoreObiettivo(S, voce) })); media(S, ps); caso(S);
  return S;
}
/** «Avanti»: i mesi tranquilli scorrono da soli, ci si ferma quando c'è qualcosa da leggere o da decidere. */
export function avanti(S: Stato, max = 3): number { let n = 0; do { unMese(S); n++; } while (!S.coda.length && n < max); return n; }
export function carica(t: string): Stato | null { try { const S = JSON.parse(t) as Stato; return S && S.v == 8 && S.partiti && S.voci ? S : null; } catch { return null; } }
export const mesi = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const data = (m: number) => `${mesi[((m % 12) + 12) % 12]} ${2028 + Math.floor(m / 12)}`;
export type { Voce };
