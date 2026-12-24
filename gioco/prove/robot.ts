/* Un giocatore automatico semplice: serve a controllare che una partita intera funzioni, non a tarare la difficoltà. */
import { LEGGI } from "../src/contenuti/leggi";
import { VOCI } from "../src/contenuti/paese";
import { caso } from "../src/motore/caso";
import { decidiEmendamento, effettiEmendamento } from "../src/motore/emendamenti";
import { gradimento } from "../src/motore/leggi";
import { inAula, mettiFiducia, nuovoIter, prepara, tratta } from "../src/motore/iter";
import { consigliaCopertura, impedimento, mancanti } from "../src/motore/leggi";
import { richieste, bilancioDiOggi, presenta, prevede } from "../src/motore/manovra";
import { accordo, passera } from "../src/motore/parlamento";
import { agisciAlleato, azioniAlleato, chiudiSquadra, giocaMossa, mosse } from "../src/motore/politica";
import { avanti, nuovaPartita } from "../src/motore/partita";
import { campagna, congresso, opzioniGoverno, provaGoverno, rinuncia } from "../src/motore/tempo";
import { rispondiFazione, scelteFazione } from "../src/motore/fazioni";
import { mosseAlleato, scegliTemi, trattaCon } from "../src/motore/coalizione";
import { scegliLinea } from "../src/motore/dossier";
import { crediti, debiti, delega, delegate, ministroPer, bravura, quale, restano, riscuoti, rispondiConto, scelteConto } from "../src/motore/agenda";
import { visita, visite } from "../src/motore/visite";
import { DOSSIER } from "../src/contenuti/dossier";
import { affanno, alternativa } from "../src/motore/fatica";
import { svolteAperte } from "../src/motore/ordine";
import { rispondiPatto } from "../src/motore/trattativa";
import { rispondi, vicendaDi } from "../src/motore/vicende";
import { inBilico, intenzioni } from "../src/motore/elezioni";
import { voteTerritori } from "../src/motore/territori";
import { accettaLista, compagni, preparaEuropee } from "../src/motore/europee";
import type { Iter, Obiettivo, Stato, Voce } from "../src/motore/tipi";

export type Stile = "nulla" | "caso" | "avventato" | "medio" | "attento" | "svolta";
export const diario: Record<string, number> = {};
/** Il giocatore medio sceglie bene circa una volta su due; l'altra prende la seconda strada, o manda avanti una legge non preparata. */
/** Quanto passerebbe ponendo la fiducia: sulle leggi costituzionali non si può. */
const conFiducia = (S: Stato, it: Iter) => passera(S, LEGGI[it.legge]!.costituzionale ? it : { ...it, fiducia: true });
const testa = (S: Stato, st: Stile): boolean => st == "attento" || st == "svolta" || (st == "medio" && caso(S) < 0.5);
export function decidi(S: Stato, st: Stile) {
  let giri = 0;
  while (S.coda.length && giri++ < 60) {
    const m = S.coda.shift()!; diario[m.t] = (diario[m.t] ?? 0) + 1;
    if (m.t == "vicenda") { const v = vicendaDi(S, m.id); rispondi(S, m.id, testa(S, st) ? meglio(S, m.id)[0]! : st == "medio" ? meglio(S, m.id)[1]! : Math.floor(caso(S) * v.scelte.length)); }
    else if (m.t == "emendamento") { const it = S.iter.find((i) => i.legge == m.legge); if (it?.emendamento) { const p0 = passera(S, it), c = structuredClone(it); decidiEmendamento(structuredClone(S), c, true); void effettiEmendamento; decidiEmendamento(S, it, testa(S, st) ? passera(S, c) > p0 : caso(S) < 0.5); } }
    else if (m.t == "manovra") { const b = bilancioDiOggi(S); if (testa(S, st)) { for (const r of richieste(S)) if (r.spesa) b.spese[r.voce as never] = (b.spese[r.voce as never] as number + r.d) as never; else b.entrate[r.voce as never] = (b.entrate[r.voce as never] as number + r.d) as never; const e = prevede(S, b).deficit - 2.75; if (e > 0) { b.spese.alt -= e * 0.4; b.entrate.patrimoni += S.partiti[S.io.partito]!.pos.e < 0 ? e * 0.6 : 0; b.spese.wel -= S.partiti[S.io.partito]!.pos.e < 0 ? 0 : e * 0.6; } else b.spese.san += Math.min(0.15, -e * 0.5); } presenta(S, b); }
    else if (m.t == "campagna") { S.coda.unshift(m); campagna(S, (Object.keys(VOCI) as Voce[]).sort((a, b) => (S.voci[b] - S.abitudine[b] - S.voci[a] + S.abitudine[a]) * (S.ruolo == "governo" ? 1 : -1))[0]!, "piazza", st == "nulla" ? [] : inBilico(S, voteTerritori(S, intenzioni(S)), S.partiti[S.io.partito]!.polo ?? "solo:" + S.io.partito).slice(0, 5).map((x) => x.t)); S.coda.shift(); }
    else if (m.t == "candidature") { if (st != "nulla" && S.tornata) S.tornata.impegno = S.tornata.regioni[0]; }
    else if (m.t == "versoeuropa") preparaEuropee(S, S.partiti[S.io.partito]!.pos.u > 3 ? "integra" : S.partiti[S.io.partito]!.pos.u < -2 ? "italia" : "giudizio", st == "attento", compagni(S).find((p) => accettaLista(S, p))?.id);
    else if (m.t == "congresso") congresso(S, true, m.sfidante);
    else if (m.t == "patto") rispondiPatto(S, m, testa(S, st) && !impedimento(S, m.legge) ? "avvia" : st == "nulla" ? "salta" : "tempo");
    else if (m.t == "fazione") { const l = scelteFazione(S, m); if (l.length) rispondiFazione(S, m, l[1]!.no || st == "nulla" ? 2 : testa(S, st) ? 1 : Math.floor(caso(S) * 3)); }
    else if (m.t == "squadra") chiudiSquadra(S);
    else if (m.t == "crisi") { const p = S.partiti[m.partito]; if (p && st != "nulla") agisciAlleato(S, m.partito, "vertice", true); }
    else if (m.t == "conto") { const l = scelteConto(S, m).filter((x) => !x.no); if (l.length) rispondiConto(S, m, st == "nulla" ? "no" : testa(S, st) ? l[0]!.id : l[Math.floor(caso(S) * l.length)]!.id); }
    else if (m.t == "formazione") { const o = opzioniGoverno(S)[0]; if (o && o.prob > 0.15) { const r = provaGoverno(S, o, st == "nulla" ? {} : undefined); if (r.aperta) S.coda.unshift(m); } else rinuncia(S); }
  }
}
function meglio(S: Stato, id: string) { const v = vicendaDi(S, id); return v.scelte.map((c, i) => { let t = 0; const e = c.eff; for (const k in e.voci) t += (e.voci as Record<string, number>)[k]!; for (const k in e.gruppi) t += (e.gruppi as Record<string, number>)[k]! * 0.6; for (const k in e.poteri) t += (e.poteri as Record<string, number>)[k]! * 0.3; for (const k in e.correnti) t -= (e.correnti as Record<string, number>)[k]! * 0.4; t -= (e.costo ?? 0) * 3 + (e.una ?? 0); t += (e.voti ?? 0) * 4 - (e.spread ?? 0) * 0.1 + (e.rapporti ?? 0) * 0.15; if (e.assi) for (const p of S.governo.partiti) t += accordo(S.partiti[p]!, { assi: e.assi, id: "" } as never, { forza: "piena", resto: 1 }) * 0.8; return { t, i }; }).sort((a, b) => b.t - a.t).map((x) => x.i); }
/** Il pezzo di «Alternativa pronta» più lontano dal massimo, tradotto in una mossa. */
const COME: Record<string, string> = { "Un programma": "proposta", "Presenza nel Paese": "piazza", "Una guida credibile": "territori", "Alleati sufficienti": "dialogo", "Un partito unito": "territori" };
function ordineOpp(S: Stato): string { const p = [...alternativa(S).pezzi].sort((a, b) => a.v / a.max - b.v / b.max)[0]; return p ? (COME[p.nome] ?? "piazza") : "piazza"; }
/** Resta tempo per una mossa sulle leggi? Solo chi è avventato va oltre l'agenda. */
const libero = (S: Stato, st: Stile, legge: string) => { const q = quale(S, "leggi", legge); return !!q && (q != "extra" || st == "avventato" || (st == "caso" && caso(S) < 0.3)); };
export function mossa(S: Stato, st: Stile) {
  if (st == "nulla") return; const sa = testa(S, st), io = S.partiti[S.io.partito]!;
  if (S.ruolo == "opposizione") {
    /* dalla minoranza: ogni tanto una proposta popolare, per costringere la maggioranza a dire no */
    const cant = S.iter.find((i) => i.autore == "io" && i.fase == "cantiere"); if (cant && libero(S, st, cant.legge)) inAula(S, cant);
    if (sa && caso(S) < 0.08 && S.scadenza - S.mese > 10) { const L = Object.values(LEGGI).filter((x) => !x.sistema && !x.costituzionale && !x.svolta && !impedimento(S, x.id) && accordo(io, x, { forza: "piena", resto: 1 }) > 0.8).sort((a, b) => gradimento(b) - gradimento(a))[0]; if (L) { const it = nuovoIter(S, L.id); if (libero(S, st, L.id)) { S.iter.push(it); inAula(S, it); } } }
    const l = mosse(S).filter((x) => !x.no && (x.tipo == "libera" || restano(S, x.tipo) > 0 || st == "avventato")); if (!l.length || caso(S) > (st == "caso" ? 0.5 : 0.75)) return;
    /* chi sta attento segue «Alternativa pronta»: porta avanti il pezzo più debole */
    const x = (sa && l.find((x) => x.id == ordineOpp(S))) || l[Math.floor(caso(S) * l.length)]!; if (sa && x.id == "sfiducia" && S.scadenza - S.mese > 12) return;
    giocaMossa(S, x.id, x.id == "proposta" ? io.idea.vuole.find((v) => !S.programma.includes(v)) : x.id == "firme" ? S.vigore.find((v) => v.autore == "governo")?.legge : undefined); return;
  }
  if (sa) {
    if (!S.coalizione && restano(S, "incontri") && S.governo.partiti.length > 1) scegliTemi(S, [io.temi[0]!, ...S.governo.partiti.filter((p) => p != io.id).slice(0, 2).map((p) => S.partiti[p]!.temi[0]!)].filter((x, i, l) => l.indexOf(x) == i));
    for (const p of S.governo.partiti) if (p != io.id && S.partiti[p]!.fiducia < 42) { const a = mosseAlleato(S, S.partiti[p]!).find((a) => ["vertice", "accogli", "ministero"].includes(a.id) && !a.no && a.tipo == "incontri" && restano(S, "incontri") > 0); if (a) trattaCon(S, p, a.id); }
    if (S.scadenza - S.mese < 14) for (const p of Object.values(S.partiti)) { const a = p.polo != io.polo && azioniAlleato(S, p).find((x) => x.id == "coalizione"); if (!restano(S, "incontri")) break; if (a && !a.no) agisciAlleato(S, p.id, "coalizione"); else if (a && p.fiducia > 30 && p.fiducia < 48) agisciAlleato(S, p.id, "vertice"); }
  } else if (st == "caso" && caso(S) < 0.05) { const d = caso(S) < 0.5 ? "nato" : "palestina", L = DOSSIER[d].linee; scegliLinea(S, d, L[Math.floor(caso(S) * L.length)]!.id); }
  for (const it of [...S.iter].filter((i) => i.autore == "io")) {
    const serio = st == "attento" || st == "svolta" || (st == "medio" && (S.mese + it.legge.length) % 2 == 0);
    if (it.fase == "cantiere") { const mn = mancanti(S, it).filter((x) => x.preparabile); if (serio && mn.length && S.mese - it.presentata < 9) { if (!it.delega && delegate(S).length < 2 && ministroPer(S, it.legge) && bravura(ministroPer(S, it.legge)!) > 0.6) delega(S, it); for (const x of mn) if (libero(S, st, it.legge)) prepara(S, it, x.chiave); } else if (libero(S, st, it.legge) && (st == "caso" || st == "avventato" || (st == "svolta" && LEGGI[it.legge]!.svolta ? conFiducia(S, it) > 0.4 : passera(S, it) > (st == "medio" ? 0.45 : 0.6)))) { inAula(S, it); if (st == "svolta" && LEGGI[it.legge]!.svolta && !LEGGI[it.legge]!.costituzionale && passera(S, it) < 0.6) mettiFiducia(S, it); } else if (S.mese - it.presentata > 14) S.iter = S.iter.filter((x) => x != it); }
    else if (serio && passera(S, it) < 0.75) for (const p of S.governo.partiti) if (p != io.id && passera(S, it) < 0.75) { if (crediti(S, p).length) riscuoti(S, it, p); else if (libero(S, st, it.legge) && debiti(S, p).length < 2) tratta(S, it, p); }
  }
  if (st == "svolta" && !S.iter.some((i) => LEGGI[i.legge]!.svolta && i.autore == "io")) { const l = svolteAperte(S, io).filter((l) => !impedimento(S, l)).map((l) => nuovoIter(S, l, { copertura: consigliaCopertura(S, l, "piena") })).map((it) => ({ it, v: conFiducia(S, it) - mancanti(S, it).length * 0.05 })).sort((a, b) => b.v - a.v)[0]; if (l) S.iter.push(l.it); }
  /* chi sta attento tiene il passo di circa cinque leggi l'anno, chi corre no */
  if (S.iter.filter((i) => i.autore == "io").length < 2 && S.scadenza - S.mese > 8 && !(st == "attento" && affanno(S) > 0)) {
    const l = Object.values(LEGGI).filter((L) => !L.sistema && !L.costituzionale && !L.svolta && !impedimento(S, L.id) && accordo(io, L, { forza: "piena", resto: 1 }) > 0.8).map((L) => { const it = nuovoIter(S, L.id, { copertura: consigliaCopertura(S, L.id, "piena") }); return { it, v: sa ? passera(S, it) * 6 - mancanti(S, it).length + caso(S) * 3 : st == "medio" ? caso(S) - (passera(S, it) < 0.4 ? 1 : 0) : caso(S) }; }).sort((a, b) => b.v - a.v);
    if (l[0]) { const it = l[0].it; if (st == "caso" || st == "avventato" || (st == "medio" && !sa)) { if (libero(S, st, it.legge)) inAula(S, it); } else S.iter.push(it); }
  }
  /* l'incontro del mese: se avanza, chi ti è più freddo tra i centri di potere, o una piazza */
  if (restano(S, "incontri") && caso(S) < (sa ? 0.9 : 0.5)) { const v = visite(S).filter((x) => !x.no && !x.ministro && x.gruppo != "paesi"); const x = sa ? (S.scadenza - S.mese < 14 && v.find((x) => x.id == "comizio")) || v.filter((x) => x.gruppo == "poteri").sort((a, b) => S.poteri[a.id.slice(2) as never] - S.poteri[b.id.slice(2) as never])[0] : v[Math.floor(caso(S) * v.length)]; if (x) visita(S, x.id); }
}
/** Una partita già oltre il primo voto, con chi gioca al governo o all'opposizione: si prova finché le urne danno quel risultato. */
export function dopoIlVoto(partito: string, ruolo: "governo" | "opposizione", seme: number, obiettivi: Obiettivo["voce"][] = []): Stato {
  for (let i = 0; i < 80; i++) { const S = nuovaPartita({ partito, seme: seme + i * 1009, obiettivi }); decidi(S, "attento"); avanti(S); decidi(S, "attento"); if (S.ruolo == ruolo && S.governo.dal == S.mese) return S; }
  throw new Error(`${partito} non arriva mai: ${ruolo}`);
}
export function gioca(S: Stato, st: Stile, mesi: number, dopo?: (S: Stato) => void, deciso?: (S: Stato) => void) { decidi(S, st); while (S.mese < mesi) { mossa(S, st); avanti(S, 1); dopo?.(S); decidi(S, st); deciso?.(S); } return S; }
