/* Un giocatore automatico semplice: serve a controllare che una partita intera funzioni, non a tarare la difficoltà. */
import { LEGGI } from "../src/contenuti/leggi";
import { VOCI } from "../src/contenuti/paese";
import { caso } from "../src/motore/caso";
import { decidiEmendamento, effettiEmendamento } from "../src/motore/emendamenti";
import { inAula, nuovoIter, prepara, tratta } from "../src/motore/iter";
import { consigliaCopertura, impedimento, mancanti, prezzo } from "../src/motore/leggi";
import { bilancioDiOggi, presenta, prevede } from "../src/motore/manovra";
import { accordo, passera } from "../src/motore/parlamento";
import { agisciAlleato, azioniAlleato, giocaMossa, mosse } from "../src/motore/politica";
import { avanti, nuovaPartita } from "../src/motore/partita";
import { campagna, congresso, opzioniGoverno, provaGoverno, rinuncia } from "../src/motore/tempo";
import { rispondiFazione, scelteFazione } from "../src/motore/fazioni";
import { rispondiPatto } from "../src/motore/trattativa";
import { rispondi, vicendaDi } from "../src/motore/vicende";
import { inBilico, intenzioni } from "../src/motore/elezioni";
import { voteTerritori } from "../src/motore/territori";
import { accettaLista, compagni, preparaEuropee } from "../src/motore/europee";
import type { Obiettivo, Stato, Voce } from "../src/motore/tipi";

export type Stile = "nulla" | "caso" | "avventato" | "attento";
export const diario: Record<string, number> = {};
export function decidi(S: Stato, st: Stile) {
  let giri = 0;
  while (S.coda.length && giri++ < 60) {
    const m = S.coda.shift()!; diario[m.t] = (diario[m.t] ?? 0) + 1;
    if (m.t == "vicenda") { const v = vicendaDi(S, m.id); rispondi(S, m.id, st == "attento" ? meglio(S, m.id) : Math.floor(caso(S) * v.scelte.length)); }
    else if (m.t == "emendamento") { const it = S.iter.find((i) => i.legge == m.legge); if (it?.emendamento) { const p0 = passera(S, it), c = structuredClone(it); decidiEmendamento(structuredClone(S), c, true); void effettiEmendamento; decidiEmendamento(S, it, st == "attento" ? passera(S, c) > p0 : caso(S) < 0.5); } }
    else if (m.t == "manovra") { const b = bilancioDiOggi(S); if (st == "attento") { const e = prevede(S, b).deficit - 2.75; if (e > 0) { b.spese.alt -= e * 0.4; b.entrate.patrimoni += S.partiti[S.io.partito]!.pos.e < 0 ? e * 0.6 : 0; b.spese.wel -= S.partiti[S.io.partito]!.pos.e < 0 ? 0 : e * 0.6; } else b.spese.san += Math.min(0.15, -e * 0.5); } presenta(S, b); }
    else if (m.t == "campagna") campagna(S, (Object.keys(VOCI) as Voce[]).sort((a, b) => (S.voci[b] - S.abitudine[b] - S.voci[a] + S.abitudine[a]) * (S.ruolo == "governo" ? 1 : -1))[0]!, "piazza", st == "nulla" ? [] : inBilico(S, voteTerritori(S, intenzioni(S)), S.partiti[S.io.partito]!.polo ?? "solo:" + S.io.partito).slice(0, 5).map((x) => x.t));
    else if (m.t == "candidature") { if (st != "nulla" && S.tornata) S.tornata.impegno = S.tornata.regioni[0]; }
    else if (m.t == "versoeuropa") preparaEuropee(S, S.partiti[S.io.partito]!.pos.u > 3 ? "integra" : S.partiti[S.io.partito]!.pos.u < -2 ? "italia" : "giudizio", st == "attento", compagni(S).find((p) => accettaLista(S, p))?.id);
    else if (m.t == "congresso") congresso(S, true, m.sfidante);
    else if (m.t == "patto") rispondiPatto(S, m, st == "attento" && !impedimento(S, m.legge) ? "avvia" : st == "nulla" ? "salta" : "tempo");
    else if (m.t == "fazione") { const l = scelteFazione(S, m); if (l.length) rispondiFazione(S, m, l[1]!.no || st == "nulla" ? 2 : st == "attento" ? 1 : Math.floor(caso(S) * 3)); }
    else if (m.t == "crisi") { const p = S.partiti[m.partito]; if (p && st != "nulla") agisciAlleato(S, m.partito, "vertice"); }
    else if (m.t == "formazione") { const o = opzioniGoverno(S)[0]; if (o && o.prob > 0.15) { const r = provaGoverno(S, o, st == "nulla" ? {} : undefined); if (r.aperta) S.coda.unshift(m); } else rinuncia(S); }
  }
}
function meglio(S: Stato, id: string) { const v = vicendaDi(S, id); let b = 0, m = -1e9; v.scelte.forEach((c, i) => { let t = 0; const e = c.eff; for (const k in e.voci) t += (e.voci as Record<string, number>)[k]!; for (const k in e.gruppi) t += (e.gruppi as Record<string, number>)[k]! * 0.6; for (const k in e.poteri) t += (e.poteri as Record<string, number>)[k]! * 0.3; for (const k in e.correnti) t -= (e.correnti as Record<string, number>)[k]! * 0.4; t -= (e.costo ?? 0) * 3 + (e.una ?? 0); if (e.assi) for (const p of S.governo.partiti) t += accordo(S.partiti[p]!, { assi: e.assi, id: "" } as never, { forza: "piena", resto: 1 }) * 0.8; if (t > m) { m = t; b = i; } }); return b; }
export function mossa(S: Stato, st: Stile) {
  if (st == "nulla") return;
  if (S.ruolo == "opposizione") { const l = mosse(S).filter((x) => !x.no && x.costo <= S.capitale); if (l.length && caso(S) < 0.5) { const x = l[Math.floor(caso(S) * l.length)]!; giocaMossa(S, x.id, x.id == "proposta" ? S.partiti[S.io.partito]!.idea.vuole[0] : x.id == "firme" ? S.vigore.find((v) => v.autore == "governo")?.legge : undefined); } return; }
  const io = S.partiti[S.io.partito]!;
  if (st == "attento") for (const p of S.governo.partiti) if (p != io.id && S.partiti[p]!.fiducia < 42 && azioniAlleato(S, S.partiti[p]!).some((a) => a.id == "vertice" && !a.no)) agisciAlleato(S, p, "vertice");
  if (st == "attento" && S.scadenza - S.mese < 14) for (const p of Object.values(S.partiti)) { const a = p.polo != io.polo && azioniAlleato(S, p).find((x) => x.id == "coalizione"); if (a && !a.no) agisciAlleato(S, p.id, "coalizione"); else if (a && p.fiducia > 30 && p.fiducia < 48) agisciAlleato(S, p.id, "vertice"); }
  for (const it of [...S.iter].filter((i) => i.autore == "io")) {
    if (it.fase == "cantiere") { const mn = mancanti(S, it).filter((x) => x.preparabile); if (st == "attento" && mn.length && S.mese - it.presentata < 9) { for (const x of mn) prepara(S, it, x.chiave); } else if (S.capitale >= prezzo(S, it) && (st != "attento" || passera(S, it) > 0.6)) inAula(S, it); else if (S.mese - it.presentata > 14) S.iter = S.iter.filter((x) => x != it); }
    else if (st == "attento" && passera(S, it) < 0.75) for (const p of S.governo.partiti) if (p != io.id) tratta(S, it, p);
  }
  if (S.iter.filter((i) => i.autore == "io").length < 2 && S.scadenza - S.mese > 8) {
    const l = Object.values(LEGGI).filter((L) => !L.sistema && !L.costituzionale && !impedimento(S, L.id) && accordo(io, L, { forza: "piena", resto: 1 }) > 0.8).map((L) => { const it = nuovoIter(S, L.id, { copertura: consigliaCopertura(S, L.id, "piena") }); return { it, v: st == "attento" ? passera(S, it) * 6 - mancanti(S, it).length + caso(S) * 3 : caso(S) }; }).sort((a, b) => b.v - a.v);
    if (l[0]) { const it = l[0].it; if (st != "attento") { if (S.capitale >= prezzo(S, it)) inAula(S, it); } else S.iter.push(it); }
  }
}
/** Una partita già oltre il primo voto, con chi gioca al governo o all'opposizione: si prova finché le urne danno quel risultato. */
export function dopoIlVoto(partito: string, ruolo: "governo" | "opposizione", seme: number, obiettivi: Obiettivo["voce"][] = []): Stato {
  for (let i = 0; i < 80; i++) { const S = nuovaPartita({ partito, seme: seme + i * 1009, obiettivi }); decidi(S, "attento"); avanti(S); decidi(S, "attento"); if (S.ruolo == ruolo && S.governo.dal == S.mese) return S; }
  throw new Error(`${partito} non arriva mai: ${ruolo}`);
}
export function gioca(S: Stato, st: Stile, mesi: number, dopo?: (S: Stato) => void) { decidi(S, st); while (S.mese < mesi) { mossa(S, st); avanti(S, 1); dopo?.(S); decidi(S, st); } return S; }
