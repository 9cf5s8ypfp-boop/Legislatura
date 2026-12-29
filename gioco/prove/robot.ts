/* Un giocatore automatico semplice: serve a controllare che una partita intera funzioni, non a tarare la difficoltà. */
import { candidato, IN_GARA, primarie, sostiene, type Appello, type Kiev } from "../src/motore/primarie";
import { comeLaPrendono, mosse as mosseGuerra, scegliGuerra } from "../src/motore/guerre";
import { altrui, avviaPiano, bozzaAltrui, chiudiPiano, decidiRiforma, PRIORITA, rispondiVerifica, scelteVerifica } from "../src/motore/riforme";
import { SCELTE_RIFORME } from "../src/contenuti/scelte-riforme";
import { chiediPunto, daFare, levaPunto, richiedibili, statoPunto } from "../src/motore/programma";
import { chiediAlleato, pretese } from "../src/motore/alleato";
import { proposta, rispondiIntesa } from "../src/motore/intese";
import { bersagli, mani, scegliTono, sondaggio, toni } from "../src/motore/quesito";
import type { TonoQuesito } from "../src/motore/tipi";
import { saluta, saluti } from "../src/motore/estere";
import { LEGGI } from "../src/contenuti/leggi";
import { MINISTERI, VOCI } from "../src/contenuti/paese";
import { QUESTIONE } from "../src/contenuti/questioni";
import { chiediPosto, probPosto, rispostaMinistro, risolvi, scelteVita, vivi } from "../src/motore/squadra";
import { caso } from "../src/motore/caso";
import { rispondiPiano, scelteRisposta } from "../src/motore/piano";
import { decidiEmendamento, effettiEmendamento } from "../src/motore/emendamenti";
import { gradimento } from "../src/motore/leggi";
import { concedi, libero as liberi, margine } from "../src/motore/margine";
import { inAula, mettiFiducia, nuovoIter, prepara, tratta } from "../src/motore/iter";
import { consigliaCopertura, impedimento, mancanti } from "../src/motore/leggi";
import { richieste, bilancioDiOggi, presenta, prevede } from "../src/motore/manovra";
import { consenso, accordo, passera } from "../src/motore/parlamento";
import { agisciAlleato, azioniAlleato, chiudiSquadra, giocaMossa, mosse } from "../src/motore/politica";
import { avanti, nuovaPartita } from "../src/motore/partita";
import { campagna, congresso, opzioniGoverno, provaGoverno, rinuncia, scegli } from "../src/motore/tempo";
import { diNo, parere, probNo, probRichiesta, richiestePossibili, tavoloAltrui, type Chiesta } from "../src/motore/alleanze";
import { poloVoto } from "../src/motore/lista";
import { rispondiFazione, scelteFazione } from "../src/motore/fazioni";
import { mosseAlleato, scegliTemi, trattaCon } from "../src/motore/coalizione";
import { IDS, scegliLinea } from "../src/motore/dossier";
import { chiedi, dichiarata, nonPuoiChiedere, posizione, prendiPosizione } from "../src/motore/posizioni";
import { pesoUe, recepisci, scegliNato, scelteUe, temaNato, temaUe, votaTavolo } from "../src/motore/tavoli";
import { atto, nonPuoiGruppo, opzioniGruppo, scegliGruppo, votaPe } from "../src/motore/strasburgo";
import { vicinanza } from "../src/motore/parlamento";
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
import { allOpposizione, bilancio, candidatiOmbra, contro, crepa, giocaContro, mosseContro, nominaOmbra, POSTI_OMBRA, probEmendamento, probPrimarie, probVetrina, punto, reagisci, reazioni, regioniMie, scegliLineaSu, seEsce, socioMinore, tattiche, votiSfiducia } from "../src/motore/contro";
import type { Iter, Obiettivo, Stato, Voce } from "../src/motore/tipi";

export type Stile = "nulla" | "caso" | "avventato" | "medio" | "attento" | "svolta";
export const diario: Record<string, number> = {};
/** Chi vuole crescere fuori dalle coalizioni dei grandi. */
export const opzioni = { solitario: false };
/** Quante volte ogni mossa dall'opposizione è stata giocata. */
export const mosseFatte: Record<string, number> = {};
/** Contatori delle grandi serie: categoria, voce, quante volte. */
export const uso: Record<string, Record<string, number>> = {};
export const segna = (tipo: string, chi: string, n = 1) => { const u = (uso[tipo] ??= {}); u[chi] = (u[chi] ?? 0) + n; };
/** Il giocatore medio sceglie bene circa una volta su due; l'altra prende la seconda strada, o manda avanti una legge non preparata. */
/** Quanto passerebbe ponendo la fiducia: sulle leggi costituzionali non si può. */
const conFiducia = (S: Stato, it: Iter) => passera(S, LEGGI[it.legge]!.costituzionale ? it : { ...it, fiducia: true });
const testa = (S: Stato, st: Stile): boolean => st == "attento" || st == "svolta" || (st == "medio" && caso(S) < 0.5);
/** Chi sei adesso: guidi il governo, sei un alleato, sei fuori. */
export const ruoloDi = (S: Stato) => (S.ruolo == "governo" ? "guida" : socioMinore(S) ? "alleato" : "fuori");
/** Al tavolo di un governo altrui: chi sta attento dice no a un nome che può cadere, chiede ciò che può avere ed entra. */
function siedi(S: Stato, st: Stile) {
  let T = tavoloAltrui(S); const sa = testa(S, st), io = S.partiti[S.io.partito]!; segna("tavolo", "aperto");
  for (let i = 0; i < 3 && T && !T.ultimo && !S.tavolo?.passa && st != "nulla" && (sa ? parere(S, io, T.c).v < 44 && probNo(S, T) > 0.55 : caso(S) < 0.12); i++) { const prima = T.c.nome; diNo(S); segna("tavolo", S.tavolo?.passa == prima ? "no perso" : "no vinto"); T = tavoloAltrui(S); }
  if (!T) return; const R = richiestePossibili(S, T), l: Chiesta[] = [...R.leggi.map((id) => ({ t: "legge", id }) as Chiesta), ...R.ministeri.map((id) => ({ t: "ministero", id }) as Chiesta), ...R.riserve.map((id) => ({ t: "riserva", id }) as Chiesta)].sort((a, b) => (sa ? probRichiesta(S, T!, b) - probRichiesta(S, T!, a) : 0));
  const x = caso(S), come = st == "nulla" ? "ministri" : sa ? (T.c && parere(S, io, T.c).v < 34 ? "appoggio" : "ministri") : x < 0.7 ? "ministri" : x < 0.85 ? "appoggio" : "opposizione"; segna("tavolo", come); if (S.tavolo?.solo) segna("tavolo", "solo"); scegli(S, come, st == "nulla" ? [] : l.slice(0, T.restano));
}
export function decidi(S: Stato, st: Stile) {
  let giri = 0;
  while (S.coda.length && giri++ < 60) {
    const m = S.coda.shift()!; diario[m.t] = (diario[m.t] ?? 0) + 1; segna(S.ruolo == "governo" ? "momentiGov" : "momentiOpp", m.t);
    if (m.t == "vicenda") { const v = vicendaDi(S, m.id), l = meglio(S, m.id), i = testa(S, st) ? l[0]! : st == "medio" ? l[1]! : Math.floor(caso(S) * v.scelte.length); segna("vicende", m.id); segna("migliori", `${m.id}:${l[0]}`); rispondi(S, m.id, i); }
    else if (m.t == "urne") { const l = saluti(S, m.r), d = Math.abs(S.partiti[S.io.partito]!.pos.s - m.r.or); saluta(S, m.r, st == "nulla" ? "rito" : testa(S, st) ? (d < 5 ? "punta" : d > 11 ? "distanza" : "rito") : l[Math.floor(caso(S) * 3)]!.id); }
    else if (m.t == "battaglia") { const it = S.iter.find((i) => i.legge == m.legge && i.autore == "governo"); if (it && st != "nulla") { const l = tattiche(S, it).filter((t) => !t.no && (t.tipo == "libera" || restano(S, t.tipo) > 0)), a = accordo(S.partiti[S.io.partito]!, LEGGI[m.legge]!, it), C = contro(S); const vuole = !testa(S, st) ? l[Math.floor(caso(S) * l.length)]?.id : a > 0.6 ? "accordo" : probEmendamento(S, it) > 0.3 ? "emendamento" : a < -0.6 && C.credito > C.voce ? "ostruzionismo" : a < 0 ? "contrario" : "astensione"; const x = l.find((t) => t.id == vuole) ?? l.find((t) => t.id == "contrario"); if (x) { scegliLineaSu(S, m.legge, x.id); mosseFatte["aula " + x.id] = (mosseFatte["aula " + x.id] ?? 0) + 1; } } }
    else if (m.t == "fuori") { segna("fuori", m.id); const V = vicendaDi(S, m.id), b = bilancio(V.scelte[m.i]!.eff), l = reazioni(S, m).filter((x) => x.tipo == "libera" || restano(S, "urgenza") + restano(S, "leggi") > 0), C = contro(S); const id = st == "nulla" ? "taci" : testa(S, st) ? (socioMinore(S) ? (b < 0 ? "distanze" : "difendi") : b < 0 && C.voce < 60 ? "attacca" : C.credito < C.voce ? "collabora" : "proponi") : l[Math.floor(caso(S) * l.length)]!.id; const x = l.find((x) => x.id == id) ?? l.at(-1)!; reagisci(S, m, x.id, x.j); mosseFatte["fuori " + x.id] = (mosseFatte["fuori " + x.id] ?? 0) + 1; }
    else if (m.t == "emendamento") { const it = S.iter.find((i) => i.legge == m.legge); if (it?.emendamento) { const p0 = passera(S, it), c = structuredClone(it); decidiEmendamento(structuredClone(S), c, true); void effettiEmendamento; decidiEmendamento(S, it, testa(S, st) ? passera(S, c) > p0 : caso(S) < 0.5); } }
    else if (m.t == "manovra") { const b = bilancioDiOggi(S); if (testa(S, st)) { for (const r of richieste(S)) if (r.spesa) b.spese[r.voce as never] = (b.spese[r.voce as never] as number + r.d) as never; else b.entrate[r.voce as never] = (b.entrate[r.voce as never] as number + r.d) as never; const e = prevede(S, b).deficit - 2.75; if (e > 0) { b.spese.alt -= e * 0.4; b.entrate.patrimoni += S.partiti[S.io.partito]!.pos.e < 0 ? e * 0.6 : 0; b.spese.wel -= S.partiti[S.io.partito]!.pos.e < 0 ? 0 : e * 0.6; } else b.spese.san += Math.min(0.15, -e * 0.5); } presenta(S, b); }
    else if (m.t == "campagna") { S.coda.unshift(m); campagna(S, (Object.keys(VOCI) as Voce[]).sort((a, b) => (S.voci[b] - S.abitudine[b] - S.voci[a] + S.abitudine[a]) * (S.ruolo == "governo" ? 1 : -1))[0]!, "piazza", st == "nulla" ? [] : inBilico(S, voteTerritori(S, intenzioni(S)), poloVoto(S, S.partiti[S.io.partito]!)).slice(0, 5).map((x) => x.t)); S.coda.shift(); }
    else if (m.t == "candidature") { if (st != "nulla" && S.tornata) S.tornata.impegno = S.tornata.regioni[0]; }
    else if (m.t == "versoeuropa") preparaEuropee(S, S.partiti[S.io.partito]!.pos.u > 3 ? "integra" : S.partiti[S.io.partito]!.pos.u < -2 ? "italia" : "giudizio", st == "attento", compagni(S).find((p) => accettaLista(S, p))?.id);
    else if (m.t == "piano") { const l = scelteRisposta(S).filter((x) => !x.no); if (l.length) rispondiPiano(S, (st == "nulla" ? l.find((x) => x.id == "astieniti") ?? l[0]! : testa(S, st) ? l[Math.min(1, l.length - 1)]! : l[Math.floor(caso(S) * l.length)]!).id); }
    else if (m.t == "riforma") { const v = S.vigore.find((x) => x.legge == m.legge); segna("riforme", m.legge); if (v) { const n = SCELTE_RIFORME[m.legge]!.o.length, i = testa(S, st) ? altrui(S, v) : Math.floor(caso(S) * n); segna("riforme", decidiRiforma(S, m, i, S.ruolo == "governo" ? "io" : st == "nulla" ? "appoggia" : caso(S) < 0.6 ? "chiedi" : "contesta").slice(0, 6)); } }
    else if (m.t == "quinquennio") { segna("quinquennio", m.passo); const L = bozzaAltrui(S); if (m.passo == "avvio") avviaPiano(S, testa(S, st) ? L : { priorita: PRIORITA.filter(() => caso(S) < 0.2).slice(0, 3), soldi: Math.floor(caso(S) * 3) as 0 | 1 | 2, dove: "tutti" }, st == "nulla" && S.ruolo != "governo" ? "appoggia" : "decidi"); else if (m.passo == "verifica") { const l = scelteVerifica(S).filter((x) => !x.no); if (l.length) rispondiVerifica(S, st == "nulla" ? l[0]! : testa(S, st) ? l.find((x) => x.id == "commissari") ?? l[0]! : l[Math.floor(caso(S) * l.length)]!); } else chiudiPiano(S, st == "nulla" ? "chiudi" : testa(S, st) ? "consolida" : "rinnova"); }
    else if (m.t == "primarie") { const c = candidato(S), sa = testa(S, st), pesca = <T,>(l: T[]) => l[Math.floor(caso(S) * l.length)]!; primarie(S, c ? { appello: sa ? "unire" : pesca(["unire", "identita", "aprire"] as const as never as Appello[]), kiev: sa ? (c == "pd" ? "armi" : "civili") : pesca(["armi", "civili", "tace"] as Kiev[]) } : sostiene(S) && caso(S) < 0.7 ? { per: pesca([...IN_GARA]) } : {}); segna("primarie", `${S.io.partito}:${S.contro!.primarie!.chi}`); }
    else if (m.t == "programma") { segna("programma", S.ruolo); if (S.ruolo == "governo" && testa(S, st)) for (const x of [...S.governo.programma!.punti]) if (S.governo.programma!.punti.length > 4 && (x.tipo == "fai" ? passera(S, nuovoIter(S, x.id)) < 0.35 : gradimento(LEGGI[x.id]!) * (x.abroga ? -1 : 1) < -0.15)) levaPunto(S, x.id); if (socioMinore(S) && st != "nulla") { const x = richiedibili(S)[0]; if (x) segna("programma", chiediPunto(S, x.L.id).includes("entra") ? "chiesto sì" : "chiesto no"); } }
    else if (m.t == "alleato") { const l = pretese(S, m.tipo); if (l.length) segna("alleato", m.tipo + (chiediAlleato(S, m.tipo, (st == "nulla" ? l.at(-1)! : testa(S, st) ? [...l].sort((a, b) => b.prob * (b.id == "niente" ? 0.3 : 1) - a.prob * (a.id == "niente" ? 0.3 : 1))[0]! : l[Math.floor(caso(S) * l.length)]!).id).includes("dice no") ? " no" : " sì")); }
    else if (m.t == "guerra") { segna("guerre", m.tipo + " " + m.id); const l = mosseGuerra(S, m), b = [...l].sort((x, y) => comeLaPrendono(S, y).reduce((t, z) => t + z.v, 0) - comeLaPrendono(S, x).reduce((t, z) => t + z.v, 0)); scegliGuerra(S, m, (st == "nulla" ? l[2]! : testa(S, st) ? b[0]! : l[Math.floor(caso(S) * 3)]!).id); }
    else if (m.t == "intesa") { const P = proposta(S, m.con); segna("intese", "proposte"); if (P) { const si = st == "nulla" ? false : testa(S, st) ? P.passa && (P.rivale > P.mia.voti || P.mia.voti < 42) : caso(S) < 0.5; rispondiIntesa(S, m, si); segna("intese", si && P.passa ? "sì" : "no"); } }
    else if (m.t == "tavolo") { segna("tavoli", m.org + " " + m.id); const n = st == "nulla" ? 1 : testa(S, st) ? -1 : Math.floor(caso(S) * 3); if (m.org == "ue") { const T = temaUe(m.id), a = scelteUe(S, T)[n < 0 ? (vicinanza(S.partiti[S.io.partito]!.pos, T.assi) > -1 ? (pesoUe(S).v > 45 ? 1 : 0) : 2) : n]!.id, r = votaTavolo(S, m.id, a); segna("consiglio", `${m.id}:${r.passa ? "passa" : "cade"}`); } else scegliNato(S, m.id, n < 0 ? temaNato(m.id).scelte.map((x, i) => [vicinanza(S.partiti[S.io.partito]!.pos, x.assi), i] as const).sort((a, b) => b[0] - a[0])[0]![1] : n); }
    else if (m.t == "recepire") recepisci(S, m, st == "nulla" ? "minimo" : testa(S, st) ? (vicinanza(S.partiti[S.io.partito]!.pos, atto(m.id).assi) > 0 ? "piena" : "minimo") : (["piena", "minimo", "no"] as const)[Math.floor(caso(S) * 3)]!);
    else if (m.t == "strasburgo") { if (m.tipo == "gruppo") { const o = opzioniGruppo(S).filter((x) => !nonPuoiGruppo(S, x.id)); if (o.length && st == "caso") scegliGruppo(S, o[Math.floor(caso(S) * o.length)]!.id); } else { const v = vicinanza(S.partiti[S.io.partito]!.pos, atto(m.id).assi), r = votaPe(S, m.id, st == "nulla" ? "astieni" : testa(S, st) ? (v > 0.8 ? "si" : v > -0.8 ? "correggi" : "no") : (["si", "no", "astieni", "correggi"] as const)[Math.floor(caso(S) * 4)]!); segna("strasburgo", `${m.id}:${r.passa ? "passa" : "cade"}`); } }
    else if (m.t == "congresso") congresso(S, true, m.sfidante);
    else if (m.t == "patto") rispondiPatto(S, m, testa(S, st) && !impedimento(S, m.legge) ? "avvia" : st == "nulla" ? "salta" : "tempo");
    else if (m.t == "fazione") { const l = scelteFazione(S, m); if (l.length) rispondiFazione(S, m, l[1]!.no || st == "nulla" ? 2 : testa(S, st) ? 1 : Math.floor(caso(S) * 3)); }
    else if (m.t == "squadra") chiudiSquadra(S);
    else if (m.t == "minore") risolvi(S, m.id, st == "nulla" ? 0 : rispostaMinistro(S, QUESTIONE[m.id]!), "tu");
    else if (m.t == "ministro") { const l = scelteVita(S, m); if (l.length) vivi(S, m, (st == "nulla" ? l[2] : testa(S, st) ? (m.tipo == "dimissioni" && l[2]!.prob! > 0.55 ? l[2] : l[0]) : l[Math.floor(caso(S) * l.length)])!.id); }
    else if (m.t == "quesito") { const l = toni(S, m); if (st != "nulla" && S.firme) scegliTono(S, (testa(S, st) ? [...l].sort((a, b) => punteggio(S, b.id, m.di == S.io.partito) - punteggio(S, a.id, m.di == S.io.partito))[0]! : l[Math.floor(caso(S) * l.length)]!).id); }
    else if (m.t == "crisi") { const p = S.partiti[m.partito]; if (p && st != "nulla") agisciAlleato(S, m.partito, "vertice", true); }
    else if (m.t == "conto") { const l = scelteConto(S, m).filter((x) => !x.no); if (l.length) rispondiConto(S, m, st == "nulla" ? "no" : testa(S, st) ? l[0]!.id : l[Math.floor(caso(S) * l.length)]!.id); }
    else if (m.t == "formazione") { const o = opzioniGoverno(S)[0]; if (o && o.prob > 0.15) { const r = provaGoverno(S, o, st == "nulla" ? {} : undefined); if (r.aperta) S.coda.unshift(m); } else if (tavoloAltrui(S)) siedi(S, st); else if (rinuncia(S)) S.coda.unshift(m); }
  }
}
const punteggio = (S: Stato, t: TonoQuesito, mio: boolean) => { const x = sondaggio(S, S.firme!, t), v = Math.min(3, x.si - 50) + (x.aff - x.soglia); return mio ? v : -v; };
function meglio(S: Stato, id: string) { const v = vicendaDi(S, id); return v.scelte.map((c, i) => { let t = 0; const e = c.eff; for (const k in e.voci) t += (e.voci as Record<string, number>)[k]!; for (const k in e.gruppi) t += (e.gruppi as Record<string, number>)[k]! * 0.6; for (const k in e.poteri) t += (e.poteri as Record<string, number>)[k]! * 0.3; for (const k in e.correnti) t -= (e.correnti as Record<string, number>)[k]! * 0.4; t -= (e.costo ?? 0) * 3 + (e.una ?? 0); t += (e.voti ?? 0) * 4 - (e.spread ?? 0) * 0.1 + (e.rapporti ?? 0) * 0.15; if (e.assi) for (const p of S.governo.partiti) t += accordo(S.partiti[p]!, { assi: e.assi, id: "" } as never, { forza: "piena", resto: 1 }) * 0.8; return { t, i }; }).sort((a, b) => b.t - a.t).map((x) => x.i); }
/** Il pezzo di «Alternativa pronta» più lontano dal massimo, tradotto in una mossa. */
const COME: Record<string, string> = { "Un programma": "proposta", "Voce nel Paese": "piazza", "Una guida credibile": "territori", "Alleati sufficienti": "dialogo", "Un partito unito": "territori" };
function ordineOpp(S: Stato): string { const p = [...alternativa(S).pezzi].sort((a, b) => a.v / a.max - b.v / b.max)[0]; return p ? (COME[p.nome] ?? "piazza") : "piazza"; }
/** Resta tempo per una mossa sulle leggi? Solo chi è avventato va oltre l'agenda. */
const libero = (S: Stato, st: Stile, legge: string) => { const q = quale(S, "leggi", legge); if (!q || q == "extra") segna("voleva", `${st}:${ruoloDi(S)}`); return !!q && (q != "extra" || st == "avventato" || (st == "caso" && caso(S) < 0.3)); };
/** La legge da portare al referendum e chi raccoglie le firme: chi sta attento sceglie quelle che la gente vuole via. */
const bersagliBuoni = (S: Stato, sa: boolean) => { const l = bersagli(S).filter((b) => !b.no && b.mia < 0.5); return sa ? l.filter((b) => b.voglia > 0.2)[0] : l[Math.floor(caso(S) * l.length)]; };
const manina = (S: Stato, sa: boolean) => { const b = bersagliBuoni(S, sa); return b ? mani(S, b).filter((m) => !m.no).slice(0, sa ? 3 : 1).map((m) => m.id).join("+") : ""; };
export function mossa(S: Stato, st: Stile) {
  if (st == "nulla") return; const sa = testa(S, st), io = S.partiti[S.io.partito]!;
  /* le posizioni sul mondo: chi sta attento dice ciò che il partito pensa e lo tiene, chi gioca a caso cambia idea */
  for (const d of IDS) { if (!dichiarata(S, d) ? caso(S) < 0.06 : st == "caso" && caso(S) < 0.02) { const L = DOSSIER[d].linee, x = sa ? posizione(S, d).id : L[Math.floor(caso(S) * L.length)]!.id; prendiPosizione(S, d, x); segna("posizioni", d + " " + x); } else if (dichiarata(S, d) && S.ruolo != "governo" && caso(S) < 0.02 && !nonPuoiChiedere(S, d)) { const t = chiedi(S, d); segna("chieste", d + (S.linee![d].id == posizione(S, d).id ? " sì" : " no")); void t; } }
  if (S.ruolo == "opposizione") {
    /* dalla minoranza: ogni tanto una proposta popolare, per costringere la maggioranza a dire no */
    const cant = S.iter.find((i) => i.autore == "io" && i.fase == "cantiere"); if (cant && libero(S, st, cant.legge)) inAula(S, cant);
    if (sa && caso(S) < 0.08 && S.scadenza - S.mese > 10) { const L = Object.values(LEGGI).filter((x) => !x.sistema && !x.costituzionale && !x.svolta && !impedimento(S, x.id) && accordo(io, x, { forza: "piena", resto: 1 }) > 0.8).sort((a, b) => gradimento(b) - gradimento(a))[0]; if (L) { const it = nuovoIter(S, L.id); if (libero(S, st, L.id)) { S.iter.push(it); inAula(S, it); } } }
    const lib = (t: "leggi" | "urgenza" | "incontri" | "libera") => t == "libera" || restano(S, t) > 0 || (t == "urgenza" && restano(S, "leggi") > 0);
    /* chi se ne va da un altro partito trova la porta aperta; i piccoli vicini si uniscono */
    if (sa && restano(S, "incontri") && caso(S) < 0.35) { const x = Object.values(S.partiti).flatMap((p) => mosseAlleato(S, p).filter((a) => !a.no && (a.id == "accolti" || a.id == "fondi" || (a.id == "coalizione" && !p.antisistema))).map((a) => ({ p, a }))).sort((a, b) => b.p.base - a.p.base)[0]; if (x) { trattaCon(S, x.p.id, x.a.id); mosseFatte[x.a.id] = (mosseFatte[x.a.id] ?? 0) + 1; } }
    if (sa && !opzioni.solitario && !io.polo && S.scadenza - S.mese > 1) for (const p of Object.values(S.partiti)) { const a = azioniAlleato(S, p).find((x) => x.id == "aderisci"); if (!a || a.no?.startsWith("Le idee") || !restano(S, "incontri")) continue; agisciAlleato(S, p.id, a.no ? "vertice" : "aderisci"); break; }
    if (allOpposizione(S)) {
      const C = contro(S); if (sa || st == "caso") for (const [a] of MINISTERI) if (Object.keys(C.ombra).length < POSTI_OMBRA && !C.ombra[a]) { const c = candidatiOmbra(S, a); const x = sa ? c.filter((x) => x.adatto).sort((p, q) => bravura(q) - bravura(p))[0] : c[Math.floor(caso(S) * c.length)]; if (x) nominaOmbra(S, a, x.nome); }
      for (let giro = 0; giro < 4; giro++) {
        const l = mosseContro(S).filter((x) => !x.no && x.id != "vetrina" && lib(x.tipo)), R = regioniMie(S)[0]; if (!C.vetrina && R && sa && restano(S, "incontri") && caso(S) < 0.3) { const k = io.temi.map((k) => [probVetrina(S, R.id, k), k] as const).sort((a, b) => b[0] - a[0])[0]!; if (k[0] > 0.5) giocaContro(S, "vetrina", R.id, k[1]); }
        if (!l.length || caso(S) > (sa ? 0.85 : 0.45)) break; const basso = C.credito < C.voce;
        const punti = (x: (typeof l)[0]) => { if (!sa) return caso(S); const n = votiSfiducia(S); if (x.id == "sfiducia") return n > 200 ? 9 : -9; if (x.id == "proposta") return S.programma.length < 5 ? 3 : 0; if (x.id == "comune") return 5; if (x.id == "primarie") return probPrimarie(S) > 0.65 && S.scadenza - S.mese < 30 ? 5 : -5; if (x.id == "inchiesta") return S.abitudine[punto(S)] - S.voci[punto(S)] > 0.8 ? 2.5 : -9; if (x.id.startsWith("ombra:")) return x.cosa.startsWith("Il tema va male") ? 3 : -9; if (x.id.startsWith("crepa:")) return crepa(S, x.id.slice(6)) * 0.06 + (seEsce(S, S.partiti[x.id.slice(6)]!).regge ? 0 : 1); if (x.id == "divide") return 2; if (x.id == "europa") return basso ? 2 : 0.5; if (x.id == "piazza" || x.id == "scioperone") return basso ? 0 : 2.4; if (x.id == "territori") return S.io.leadership < 55 ? 3 : 1; if (x.id == "firme") return bersagliBuoni(S, true) ? 2.2 : -9; const PESO: Record<string, number> = { banchetti: (S.firme?.punti ?? 0) > 85 ? -9 : 4, scambio: 3, chiedi: 3, gruppo: 2.5, appoggio: 2, simbolo: 1.5, denuncia: x.cosa.includes("voce +7") ? 3 : -9, ritira: consenso(S) < 37 ? 3 : -9 }; return PESO[x.id] ?? 0.5; };
        const x = l.map((x) => [punti(x) + caso(S) * 0.8, x] as const).sort((a, b) => b[0] - a[0])[0]!; if (x[0] < 0) break;
        giocaContro(S, x[1].id, x[1].id == "proposta" ? (io.idea.vuole.find((v) => !S.programma.includes(v)) ?? undefined) : x[1].id == "firme" ? bersagliBuoni(S, sa)?.id : undefined, x[1].id == "firme" ? manina(S, sa) : undefined); mosseFatte[x[1].id.split(":")[0]!] = (mosseFatte[x[1].id.split(":")[0]!] ?? 0) + 1;
      } return;
    }
    /* da alleato di governo: proposte proprie, scelte con la stessa testa di chi governa */
    if (socioMinore(S) && caso(S) < (sa ? 0.45 : 0.25) && S.scadenza - S.mese > 8 && S.iter.filter((i) => i.autore == "io").length < 2) {
      const it = Object.values(LEGGI).filter((L) => !L.sistema && !L.costituzionale && !L.svolta && !impedimento(S, L.id) && accordo(io, L, { forza: "piena", resto: 1 }) > 0.8).map((L) => { const it = nuovoIter(S, L.id, { copertura: consigliaCopertura(S, L.id, "piena") }); return { it, v: sa ? passera(S, it) * 6 - mancanti(S, it).length + caso(S) * 2 : caso(S) }; }).sort((a, b) => b.v - a.v)[0]?.it;
      if (it && libero(S, st, it.legge) && (!sa || passera(S, it) > 0.5)) inAula(S, it);
    }
    if (socioMinore(S) && sa && restano(S, "incontri") && caso(S) < 0.15) { const x = MINISTERI.flatMap(([a]) => (["cambio", "favore", "niente"] as const).map((o) => ({ a, o, p: probPosto(S, a, o) }))).filter((x) => x.p > 0.6)[0]; if (x) chiediPosto(S, x.a, x.o); }
    if (socioMinore(S)) { const l = mosseContro(S).filter((x) => !x.no && lib(x.tipo) && (x.id != "firme" || (!sa && caso(S) < 0.1)) && (x.id != "spina" || (!sa && caso(S) < 0.05))); const x = l[Math.floor(caso(S) * l.length)]; if (x && caso(S) < 0.5) giocaContro(S, x.id, x.id == "firme" ? bersagliBuoni(S, sa)?.id : x.id == "proposta" ? io.idea.vuole.find((v) => !S.programma.includes(v)) : undefined); return; }
    const l = mosse(S).filter((x) => !x.no && (x.tipo == "libera" || restano(S, x.tipo) > 0 || st == "avventato")); if (!l.length || caso(S) > (st == "caso" ? 0.5 : 0.75)) return;
    /* chi sta attento segue «Alternativa pronta»: porta avanti il pezzo più debole */
    const x = (sa && l.find((x) => x.id == ordineOpp(S))) || l[Math.floor(caso(S) * l.length)]!; if (sa && x.id == "sfiducia" && S.scadenza - S.mese > 12) return;
    giocaMossa(S, x.id, x.id == "proposta" ? io.idea.vuole.find((v) => !S.programma.includes(v)) : undefined); return;
  }
  if (S.ruolo == "governo") for (const c of margine(S).chieste) if (!c.esito && c.mld <= liberi(S)) { const p = c.partito ? S.partiti[c.partito] : undefined; if (sa ? (p ? p.fiducia < 62 : liberi(S) > c.mld * 3) : st == "medio" ? caso(S) < 0.25 : caso(S) < 0.3) concedi(S, c.id); }
  if (sa) {
    if (!S.coalizione && restano(S, "incontri") && S.governo.partiti.length > 1) scegliTemi(S, [io.temi[0]!, ...S.governo.partiti.filter((p) => p != io.id).slice(0, 2).map((p) => S.partiti[p]!.temi[0]!)].filter((x, i, l) => l.indexOf(x) == i));
    for (const p of S.governo.partiti) if (p != io.id && S.partiti[p]!.fiducia < 42) { const a = mosseAlleato(S, S.partiti[p]!).find((a) => ["vertice", "accogli", "ministero"].includes(a.id) && !a.no && a.tipo == "incontri" && restano(S, "incontri") > 0); if (a) trattaCon(S, p, a.id); }
    if (S.scadenza - S.mese < 14) for (const p of Object.values(S.partiti)) { const a = p.polo != io.polo && azioniAlleato(S, p).find((x) => x.id == "coalizione"); if (!restano(S, "incontri")) break; if (a && !a.no) agisciAlleato(S, p.id, "coalizione"); else if (a && p.fiducia > 30 && p.fiducia < 48) agisciAlleato(S, p.id, "vertice"); }
  } else if (st == "caso" && caso(S) < 0.05) { const d = IDS[Math.floor(caso(S) * 3)]!, L = DOSSIER[d].linee; scegliLinea(S, d, L[Math.floor(caso(S) * L.length)]!.id); }
  for (const it of [...S.iter].filter((i) => i.autore == "io")) {
    const serio = st == "attento" || st == "svolta" || (st == "medio" && (S.mese + it.legge.length) % 2 == 0);
    if (it.fase == "cantiere") { const mn = mancanti(S, it).filter((x) => x.preparabile); if (serio && mn.length && S.mese - it.presentata < 9) { if (!it.delega && delegate(S).length < 2 && ministroPer(S, it.legge) && bravura(ministroPer(S, it.legge)!) > 0.6) delega(S, it); for (const x of mn) if (libero(S, st, it.legge)) prepara(S, it, x.chiave); } else if (libero(S, st, it.legge) && (st == "caso" || st == "avventato" || (st == "svolta" && LEGGI[it.legge]!.svolta ? conFiducia(S, it) > 0.2 : passera(S, it) > (st == "medio" ? 0.45 : 0.6)))) { inAula(S, it); if (st == "svolta" && LEGGI[it.legge]!.svolta && !LEGGI[it.legge]!.costituzionale && passera(S, it) < 0.6) mettiFiducia(S, it); } else if (S.mese - it.presentata > 14) S.iter = S.iter.filter((x) => x != it); }
    else if (serio && passera(S, it) < 0.75) for (const p of S.governo.partiti) if (p != io.id && passera(S, it) < 0.75) { if (crediti(S, p).length) riscuoti(S, it, p); else if (libero(S, st, it.legge) && debiti(S, p).length < 2) tratta(S, it, p); }
  }
  if (st == "svolta" && !S.iter.some((i) => LEGGI[i.legge]!.svolta && i.autore == "io")) { const l = svolteAperte(S, io, 24).filter((l) => !impedimento(S, l)).map((l) => nuovoIter(S, l, { copertura: consigliaCopertura(S, l, "piena") })).map((it) => ({ it, v: conFiducia(S, it) - mancanti(S, it).length * 0.05 })).sort((a, b) => b.v - a.v)[0]; if (l) S.iter.push(l.it); }
  /* chi sta attento tiene il passo di circa cinque leggi l'anno, chi corre no */
  const patto = new Set(daFare(S).map((x) => x.id));
  /* le leggi da togliere promesse nel programma si portano in aula una alla volta */
  if (S.ruolo == "governo" && S.scadenza - S.mese > 8 && caso(S) < (sa ? 0.14 : 0.07) && !affanno(S)) for (const x of S.governo.programma?.punti ?? []) if (x.tipo == "togli" && statoPunto(S, x) == "da fare" && !S.iter.some((i) => i.legge == x.id) && !impedimento(S, x.id, x.abroga) && gradimento(LEGGI[x.id]!) * (x.abroga ? -1 : 1) > -0.15) { const it = nuovoIter(S, x.id, { abroga: x.abroga }); if (passera(S, it) > 0.45 && libero(S, st, x.id)) { S.iter.push(it); inAula(S, it); } break; }
  if (S.iter.filter((i) => i.autore == "io").length < 2 && S.scadenza - S.mese > 8 && !(st == "attento" && affanno(S) > 0)) {
    const grandi = caso(S) < (st == "caso" ? 0.5 : st == "medio" ? 0.12 : 0.04), l = Object.values(LEGGI).filter((L) => (grandi || patto.has(L.id) || (!L.sistema && !L.costituzionale)) && !L.svolta && !impedimento(S, L.id) && accordo(io, L, { forza: "piena", resto: 1 }) > (grandi || patto.has(L.id) ? -0.1 : 0.8)).map((L) => { const it = nuovoIter(S, L.id, { copertura: consigliaCopertura(S, L.id, "piena") }); return { it, v: sa ? passera(S, it) * 6 - mancanti(S, it).length + caso(S) * 3 + (patto.has(L.id) ? 1.5 : 0) : st == "medio" ? caso(S) + (patto.has(L.id) ? 0.4 : 0) - (passera(S, it) < 0.4 ? 1 : 0) : caso(S) }; }).sort((a, b) => b.v - a.v);
    if (l[0]) { const it = l[0].it; if (st == "caso" || st == "avventato" || (st == "medio" && !sa)) { if (libero(S, st, it.legge)) inAula(S, it); } else S.iter.push(it); }
  }
  /* l'incontro del mese: se avanza, chi ti è più freddo tra i centri di potere, o una piazza */
  if (restano(S, "incontri") && caso(S) < (sa ? 0.9 : 0.5)) { const v = visite(S).filter((x) => !x.no && !x.ministro && x.gruppo != "paesi"); const x = sa ? (S.scadenza - S.mese < 14 && v.find((x) => x.id == "comizio")) || v.filter((x) => x.gruppo == "poteri").sort((a, b) => S.poteri[a.id.slice(2) as never] - S.poteri[b.id.slice(2) as never])[0] : v[Math.floor(caso(S) * v.length)]; if (x) { segna("visite", x.gruppo + ":" + x.id); visita(S, x.id); } }
}
/** Una partita già oltre il primo voto, con chi gioca al governo o all'opposizione: si prova finché le urne danno quel risultato. */
export function dopoIlVoto(partito: string, ruolo: "governo" | "opposizione", seme: number, obiettivi: Obiettivo["voce"][] = []): Stato {
  for (let i = 0; i < 80; i++) { const S = nuovaPartita({ partito, seme: seme + i * 1009, obiettivi }); decidi(S, "attento"); avanti(S); decidi(S, "attento"); if (S.ruolo == ruolo && S.governo.dal == S.mese) return S; }
  throw new Error(`${partito} non arriva mai: ${ruolo}`);
}
export function gioca(S: Stato, st: Stile, mesi: number, dopo?: (S: Stato) => void, deciso?: (S: Stato) => void) { decidi(S, st); while (S.mese < mesi) { segna("mesi", S.ruolo); mossa(S, st); segna("agenda", `${st}:${ruoloDi(S)}:${Math.min(S.agenda.leggi, 3)}`); avanti(S, 1); dopo?.(S); decidi(S, st); deciso?.(S); } return S; }
