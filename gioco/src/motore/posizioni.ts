/* Che cosa dice il tuo partito sulle grandi questioni del mondo. È altra cosa dalla linea dell'Italia: la si sceglie anche dall'opposizione, e chi governa contro quello che diceva ne paga il prezzo. */
import { DOSSIER, type Linea } from "../contenuti/dossier";
import { GRUPPI } from "../contenuti/paese";
import { quale, usa } from "./agenda";
import { caso, somma, tra } from "./caso";
import { muovi } from "./contro";
import { cambiaLinea, giudizioPartito, IDS, lineaOra, NOMI_TEMA, nonSiPuo } from "./dossier";
import { fatto, nota } from "./politica";
import { spingi } from "./rete";
import { nelGoverno } from "./ruolo";
import { applica } from "./vicende";
import type { Asse, Gruppo, IdDossier, Partito, Potere, Stato } from "./tipi";

const io_ = (S: Stato) => S.partiti[S.io.partito]!;
export const lontane = (a: Linea, b: Linea) => somma((["e", "u", "s", "a", "d"] as Asse[]).map((k) => Math.abs((a.assi[k] ?? 0) - (b.assi[k] ?? 0))));
export const dichiarata = (S: Stato, d: IdDossier) => S.posizioni?.[S.io.partito]?.[d];
/** Quello che un partito pensa: la posizione scelta da chi gioca, o quella più vicina alle sue idee. */
export function posizione(S: Stato, d: IdDossier, p: Partito = io_(S)): Linea {
  const x = p.id == S.io.partito ? dichiarata(S, d) : undefined, l = DOSSIER[d].linee; return l.find((y) => y.id == x?.id) ?? [...l].sort((a, b) => giudizioPartito(p, b) - giudizioPartito(p, a))[0]!;
}
/** Al governo: 1 se l'Italia fa quello che dite, -1 se fa il contrario, 0 a metà strada. */
export function rispetta(S: Stato, d: IdDossier): number { const a = posizione(S, d), b = lineaOra(S, d), x = lontane(a, b); return a.id == b.id ? 1 : x > 8 ? -1 : 0; }
/** Quanto piace agli elettori: da -1 a 1 circa. */
export const piaceA = (l: Linea) => somma((Object.keys(l.gruppi) as Gruppo[]).map((g) => GRUPPI[g].peso * l.gruppi[g]!));
/** Quanto se ne parla oggi, da 0 a 1. */
export const attuale = (S: Stato, d: IdDossier) => tra(((d == "palestina" ? S.mondo.golfo : d == "nato" ? S.mondo.est : 38 + S.conti.spread / 14 + S.conti.procedura * 6) - 30) / 45, 0.1, 1);
export const ATTESA = 6;
export function nonPuoiDire(S: Stato, d: IdDossier, id: string): string {
  const x = dichiarata(S, d); if (x?.id == id) return "È la vostra posizione"; if (x && S.mese - x.dal < ATTESA) { const n = ATTESA - (S.mese - x.dal); return `L’avete appena detto: ${n == 1 ? "serve un mese" : `servono ${n} mesi`}`; }
  if (x && !quale(S, "incontri")) return "Questo mese l’agenda è piena"; return "";
}
export function prendiPosizione(S: Stato, d: IdDossier, id: string): string {
  if (nonPuoiDire(S, d, id)) return ""; const io = io_(S), prima = dichiarata(S, d), era = posizione(S, d), D = DOSSIER[d], l = D.linee.find((x) => x.id == id)!, g = giudizioPartito(io, l), salto = tra(lontane(era, l) / 7, 0, 3), o: string[] = [];
  if (prima) usa(S, "incontri"); ((S.posizioni ??= {})[io.id] ??= {})[d] = { id, dal: S.mese, prima: prima?.id };
  /* chi cambia idea perde credito, chi la dice per la prima volta diventa più leggibile */
  if (prima) { S.io.leadership = tra(S.io.leadership - salto * 1.6, 3, 97); muovi(S, 2, -salto * 2.4); o.push(salto > 1 ? `Ieri dicevate «${era.nome}»: i giornali mettono le due frasi una accanto all’altra.` : "Una correzione, più che una svolta."); }
  else muovi(S, 2, salto < 0.6 ? 2 : -salto);
  /* la base la giudica con le idee di sempre: le correnti più vicine respirano, le altre no */
  io.unita = tra(io.unita + tra(g, -3, 1.2) * 1.8, 20, 96); for (const f of S.fazioni ?? []) { let v = 0; for (const a in f.assi) v += Math.sign(f.assi[a as Asse]!) * tra((l.assi[a as Asse] ?? 0) - (era.assi[a as Asse] ?? 0), -8, 8) * 0.5; f.umore = tra(f.umore + tra(v + g * 0.8, -9, 7), 3, 97); }
  if (g < -1) o.push("Una parte dei vostri non ci si riconosce."); else if (g > 1.5) o.push("I vostri la sentono propria.");
  /* un partito diventa anche ciò che dice */
  for (const a in l.assi) { const k = a as Asse; io.pos[k] = tra(io.pos[k] + tra((l.assi[k]! - io.pos[k]) * 0.07, -0.6, 0.6), -10, 10); }
  const soci = Object.values(S.partiti).filter((p) => p != io && ((io.polo && p.polo == io.polo) || (nelGoverno(S) && S.governo.partiti.includes(p.id))));
  for (const p of Object.values(S.partiti)) if (p != io) p.fiducia = tra(p.fiducia + tra(giudizioPartito(p, l) - giudizioPartito(p, era), -4, 4) * (soci.includes(p) ? 1.4 : 0.5), 2, 98);
  const no = soci.filter((p) => giudizioPartito(p, l) < -1).map((p) => p.nome), si = soci.filter((p) => giudizioPartito(p, l) > 1).map((p) => p.nome), n = (x: string[]) => x.slice(0, 4).join(", ").replace(/, ([^,]*)$/, " e $1"); if (no.length) o.push(`Tra i vostri alleati ${no.length > 1 ? "protestano" : "protesta"} ${n(no)}.`); if (si.length) o.push(`${si.length > 1 ? "Vi seguono" : "Vi segue"} ${n(si)}.`);
  const e = l.eff.poteri ?? {}; applica(S, { poteri: Object.fromEntries(Object.entries(e).map(([k, v]) => [k, v! * 0.3])) as Partial<Record<Potere, number>> }, D.titolo);
  io.spinta += tra(piaceA(l) * 0.018 + g * 0.004 - (prima ? salto * 0.006 : 0), -0.04, 0.035); fatto(S, "posizione", 6, { p: io.nome, leader: io.leader, tema: NOMI_TEMA[d], linea: l.nome, cosa: l.cosa, nodo: D.nodo }); nota(S, `${io.nome} su ${NOMI_TEMA[d]}: «${l.nome}».`);
  if (S.ruolo == "governo" && rispetta(S, d) < 0) o.push("Oggi il tuo governo fa il contrario: avrai qualcosa da spiegare."); return o.join(" ") || "La posizione è scritta nel programma.";
}

/* ---------- Dalla parola ai fatti ---------- */
/** I voti di una mozione alla Camera: ogni partito confronta la proposta con la linea di oggi. */
export function contaMozione(S: Stato, d: IdDossier): { si: number; no: number; con: string[] } {
  const l = posizione(S, d), o = lineaOra(S, d); let si = 0, no = 0; const con: string[] = [];
  for (const p of Object.values(S.partiti)) { if (!p.camera) continue; const v = p.id == S.io.partito ? 9 : giudizioPartito(p, l) - giudizioPartito(p, o) - (S.governo.partiti.includes(p.id) ? 1.6 : 0); if (v > 0.4) { si += p.camera; con.push(p.nome); } else if (v < -0.4) no += p.camera; } return { si, no, con };
}
export function nonPuoiChiedere(S: Stato, d: IdDossier): string {
  if (!dichiarata(S, d)) return "Prima scegliete una posizione"; if (posizione(S, d).id == lineaOra(S, d).id) return "È già la linea dell’Italia"; const no = nonSiPuo(S, d, posizione(S, d)); if (no) return no;
  const x = S.usati["mozione:" + d]; if (x !== undefined && S.mese - x < 10) return `Se n’è appena discusso: tra ${10 - (S.mese - x)} mesi`; if (!quale(S, nelGoverno(S) ? "incontri" : "leggi")) return "Questo mese l’agenda è piena"; return "";
}
/** Chi divide il governo con altri lo chiede al tavolo; chi sta fuori porta una mozione in aula. */
export const probChiedi = (S: Stato, d: IdDossier) => { const io = io_(S), g = S.governo.partiti.map((id) => S.partiti[id]!).filter(Boolean), tot = somma(g.map((p) => p.camera)) || 1, l = posizione(S, d), o = lineaOra(S, d); return tra(0.12 + (io.camera / tot) * 1.1 + somma(g.filter((p) => p != io).map((p) => ((giudizioPartito(p, l) - giudizioPartito(p, o)) * p.camera) / tot)) * 0.16 + ((S.partiti[S.governo.partiti[0]!]?.fiducia ?? 50) - 50) * 0.005, 0.03, 0.92); };
export function chiedi(S: Stato, d: IdDossier): string {
  if (nonPuoiChiedere(S, d)) return ""; const io = io_(S), l = posizione(S, d), tema = NOMI_TEMA[d]; S.usati["mozione:" + d] = S.mese;
  if (nelGoverno(S)) {
    usa(S, "incontri"); const p = probChiedi(S, d), si = caso(S) < p, capo = S.partiti[S.governo.partiti[0]!];
    if (si) { cambiaLinea(S, d, l.id); io.unita = tra(io.unita + 3, 20, 96); S.io.leadership = tra(S.io.leadership + 3, 3, 97); return `Il governo cambia posizione: «${l.nome}». È una vostra vittoria.`; }
    if (capo) capo.fiducia = tra(capo.fiducia - 4, 2, 98); io.unita = tra(io.unita - 1.5, 20, 96); return `${S.governo.premier} ascolta e dice no. I vostri elettori sanno che ci avete provato, gli alleati sanno quanto pesate.`;
  }
  usa(S, "leggi"); const c = contaMozione(S, d), passa = c.si > c.no; muovi(S, passa ? 7 : 3, passa ? 4 : 1); spingi(S, "polar", 1); fatto(S, "mozione_mondo", passa ? 8 : 5, { p: io.nome, leader: io.leader, tema, linea: l.nome, si: c.si, no: c.no, esito: passa ? "Il governo deve cambiare posizione" : "Il governo resta dov’era", nodo: DOSSIER[d].nodo });
  if (passa) { cambiaLinea(S, d, l.id); S.fronte = tra(S.fronte + 6, 0, 100); return `La mozione passa: ${c.si} sì e ${c.no} no. L’Italia cambia linea, e non l’ha deciso chi governa.`; }
  return `La mozione non passa: ${c.si} sì e ${c.no} no.${c.con.length > 1 ? ` Con voi ${c.con.filter((x) => x != io.nome).slice(0, 4).join(", ")}.` : " Avete votato da soli."}`;
}
/** Ogni mese: la coerenza unisce, il contrario logora. Più se ne parla, più pesa. */
export function muoviPosizioni(S: Stato) {
  const io = io_(S); if (!S.posizioni?.[io.id]) return;
  for (const d of IDS) {
    const x = dichiarata(S, d); if (!x) continue; const l = posizione(S, d), q = attuale(S, d); io.spinta += tra(piaceA(l), -0.8, 0.8) * q * 0.0007;
    if (!nelGoverno(S) || S.mese - S.governo.dal < 6) continue; const r = rispetta(S, d), peso = S.ruolo == "governo" ? 1 : 0.45;
    if (r > 0) { io.unita = tra(io.unita + 0.05 * peso * q, 20, 96); S.io.leadership = tra(S.io.leadership + 0.03 * peso * q, 3, 97); }
    else if (r < 0) { io.unita = tra(io.unita - 0.32 * peso * q, 20, 96); io.spinta -= 0.0016 * peso * q; if (S.mese - (S.usati["tradita:" + d] ?? -99) > 13 && caso(S) < 0.16 * peso) { S.usati["tradita:" + d] = S.mese; S.io.leadership = tra(S.io.leadership - 2.5 * peso, 3, 97); fatto(S, "tradita", 6, { p: io.nome, leader: io.leader, tema: NOMI_TEMA[d], linea: l.nome, ora: lineaOra(S, d).nome, nodo: DOSSIER[d].nodo }); } }
  }
}
