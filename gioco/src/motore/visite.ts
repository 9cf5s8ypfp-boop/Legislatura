/* Visite, incontri e piazze: una al mese. Ogni porta che apri ne irrita un'altra. */
import { OPPOSTO } from "../contenuti/favori";
import { PAESI } from "../contenuti/paesi";
import { POTERI } from "../contenuti/paese";
import { bravura, offeso, quale, soci, usa } from "./agenda";
import { tra } from "./caso";
import { camereSciolte, fatto, nota } from "./politica";
import { spingi } from "./rete";
import type { Ministro, Nodo, Potere, Stato } from "./tipi";

export interface Visita { id: string; gruppo: "piazza" | "poteri" | "paesi" | "alleati"; nome: string; cosa: string; no?: string; /** la fa un ministro: non prende l'agenda */ ministro?: string }
const VEDI: Potere[] = ["sindacati", "imprese", "regioni", "quirinale", "bruxelles", "chiesa", "movimenti", "patrimoni", "stampa", "magistratura", "piattaforme"];
const NOMI: Partial<Record<Potere, string>> = { sindacati: "Incontra i sindacati", imprese: "Vai all’assemblea degli industriali", regioni: "Riunisci sindaci e presidenti di Regione", quirinale: "Sali al Quirinale", bruxelles: "Vai a Bruxelles", chiesa: "Incontra vescovi e volontariato", movimenti: "Ascolta studenti e comitati", patrimoni: "Cena con banche e fondi", stampa: "Incontra i direttori dei giornali", magistratura: "Incontra i magistrati", piattaforme: "Ricevi i giganti della rete" };
/** Dove serve andare, e che cosa può dare quel viaggio: il nodo della rete che si calma. */
const VIAGGI: Record<string, { nodo: Nodo; v: number; cosa: string }> = {
  usa: { nodo: "dazi", v: -7, cosa: "Dazi e armi: con un’amministrazione vicina alle tue idee ottieni di più" }, ger: { nodo: "bruxelles", v: 4, cosa: "Industria e voti in Consiglio europeo" }, fra: { nodo: "bruxelles", v: 4, cosa: "Nucleare, difesa, debito comune" },
  gol: { nodo: "gas", v: -7, cosa: "Gas e investimenti, con qualche domanda sui diritti" }, alg: { nodo: "gas", v: -8, cosa: "Il gas che arriva via tubo" }, isr: { nodo: "golfo", v: -3, cosa: "Tregua e aiuti: ogni parola viene pesata" }, ucr: { nodo: "est", v: -3, cosa: "Una visita che a Mosca non piace" },
  lib: { nodo: "sahel", v: -6, cosa: "Partenze e pozzi: accordi con chi controlla la costa" }, cin: { nodo: "asia", v: -5, cosa: "Auto, chip e porti. A Washington prendono nota" },
};
const da = (S: Stato, k: string, n: number) => { const x = S.usati["visita:" + k]; return x !== undefined && S.mese - x < n ? `Già fatto: di nuovo tra ${n - (S.mese - x)} ${n - (S.mese - x) == 1 ? "mese" : "mesi"}` : undefined; };
const resaViaggio = (S: Stato, k: string) => tra(1.25 - Math.abs((S.leaderMondo[k]?.or ?? 0) - S.partiti[S.io.partito]!.pos.s) * 0.055 + (S.estero?.[k]?.legame ?? 0) * 0.025, 0.3, 1.5);
/** Il ministro del tuo partito più bravo: può vedere un alleato al posto tuo. */
export const inviato = (S: Stato): Ministro | undefined => (S.ruolo == "governo" ? Object.values(S.ministri).filter((m): m is Ministro => !!m && m.partito == S.io.partito).sort((a, b) => bravura(b) - bravura(a))[0] : undefined);
export function visite(S: Stato): Visita[] {
  const gov = S.ruolo == "governo", l: Visita[] = [], pieno = quale(S, "incontri") ? undefined : "Questo mese hai già dato tutto"; if (camereSciolte(S) || (S.ordine && S.ordine.livello == 0 && !gov)) return l;
  if (gov) l.push({ id: "comizio", gruppo: "piazza", nome: "Un comizio in piazza", cosa: "Voti al tuo partito e unità +3. Il Paese si divide un po’ di più.", no: pieno ?? da(S, "comizio", 3) });
  if (gov) { const m = inviato(S); for (const p of soci(S).sort((a, b) => a.fiducia - b.fiducia).slice(0, 2)) if (m) l.push({ id: "manda:" + p.id, gruppo: "alleati", nome: `Manda ${m.nome} da ${p.nome}`, cosa: bravura(m) > 0.6 ? "Fiducia +3 senza che tu debba muoverti." : "Fiducia +1: non ha il peso per trattare.", ministro: m.nome, no: da(S, "manda", 2) }); }
  for (const k of VEDI) { const o = OPPOSTO[k], P = POTERI[k]; l.push({ id: "p:" + k, gruppo: "poteri", nome: NOMI[k]!, cosa: `${P.nome}: rapporto +${gov ? 7 : 5}${o ? `, ${POTERI[o].nome.toLowerCase()} −2` : ""}. Oggi è a ${Math.round(S.poteri[k])}.`, no: pieno ?? (offeso(S, k) ? "Prima vogliono i conti in ordine" : da(S, "p:" + k, 4)) }); }
  if (gov) for (const k in VIAGGI) { const L = S.leaderMondo[k]; if (L) l.push({ id: "v:" + k, gruppo: "paesi", nome: `${PAESI[k]!.nome}: incontra ${L.nome}`, cosa: `${VIAGGI[k]!.cosa}.${resaViaggio(S, k) < 0.6 ? " Siete lontani: otterrai poco." : ""}`, no: pieno ?? da(S, "v:" + k, 9) }); }
  return l;
}
export function visita(S: Stato, id: string): string {
  const v = visite(S).find((x) => x.id == id), io = S.partiti[S.io.partito]!; if (!v || v.no) return "";
  if (id.startsWith("manda:")) { const p = S.partiti[id.slice(6)]!, m = inviato(S)!; S.usati["visita:manda"] = S.mese; p.fiducia = tra(p.fiducia + (bravura(m) > 0.6 ? 3 : 1), 2, 98); return `${m.nome} torna con una stretta di mano: ${p.nome} apprezza.`; }
  const r = usa(S, "incontri"); if (!r) return ""; S.usati["visita:" + id] = S.mese;
  if (id == "comizio") { io.spinta += 0.022 * r; io.unita = tra(io.unita + 3 * r, 20, 96); spingi(S, "polar", 1.5); fatto(S, "comizio", 3, { leader: io.leader, p: io.nome }); return r < 1 ? "Voce rauca e sedie vuote in fondo: si vede che sei stanco." : "Piazza piena. Domani se ne parlerà."; }
  if (id.startsWith("p:")) { const k = id.slice(2) as Potere, o = OPPOSTO[k]; S.poteri[k] = tra(S.poteri[k] + (S.ruolo == "governo" ? 7 : 5) * r, 3, 97); if (o) S.poteri[o] = tra(S.poteri[o] - 2, 3, 97); spingi(S, k, 2 * r); return `${POTERI[k].nome}: ora vi parlate. Il rapporto è a ${Math.round(S.poteri[k])}.`; }
  const k = id.slice(2), V = VIAGGI[k]!, f = resaViaggio(S, k) * r; spingi(S, V.nodo, V.v * f); if (k == "cin") spingi(S, "dazi", 2); if (k == "ger" || k == "fra") S.poteri.bruxelles = tra(S.poteri.bruxelles + 3 * f, 3, 97);
  const lontano = soci(S).filter((p) => Math.abs(p.pos.s - (S.leaderMondo[k]?.or ?? 0)) > 10)[0]; if (lontano) lontano.fiducia = tra(lontano.fiducia - 2, 2, 98);
  fatto(S, "visita", 4, { leader: S.leaderMondo[k]!.nome, paese: PAESI[k]!.nome, io: io.leader }); nota(S, `Viaggio: ${PAESI[k]!.nome}.`); return `${f > 0.8 ? "Un buon incontro: torni con qualcosa in mano." : f > 0.5 ? "Cortesie, foto e una promessa a metà." : "Gelo educato. Torni con una foto."}${lontano ? ` ${lontano.nome} non ha gradito.` : ""}`;
}
