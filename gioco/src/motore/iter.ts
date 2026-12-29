/* Il cammino di una legge: preparazione, commissione, emendamenti, voti, firma, Corte, referendum. */
import { esitoScomoda } from "./piano";
import { contaApprovata } from "./lavori";
import { socioMinore } from "./ruolo";
import { LEGGI } from "../contenuti/leggi";
import { EREDITA_ID } from "../contenuti/leggi/ereditate";
import { GRUPPI } from "../contenuti/paese";
import { campana, caso, tra } from "./caso";
import { scegliEmendamento, decidiEmendamento } from "./emendamenti";
import { affluenza } from "./elezioni";
import { attivaLegge, conto, entraInVigore, gradimento, guadagnoPrep, mancanti, prezzoPolitico } from "./leggi";
import { accordo, vota } from "./parlamento";
import { reazioneEstera } from "./mondo";
import { clima, ordineDi, vantaggio } from "./ordine";
import { cade, fatto, nota, ricorda, ricordaTutti } from "./politica";
import { costoLegge } from "./conti";
import { allarga, restituisci } from "./margine";
import { aiuta, deve, offeso, usa } from "./agenda";
import { dopoAula } from "./contro";
import { spingi } from "./rete";
import { muoviFirme } from "./quesito";
import { sporca } from "./peso";
import { contraccolpo } from "./scenari";
import type { Copertura, Forza, Gruppo, Iter, Nodo, Potere, Stato, Via } from "./tipi";

export const nuovoIter = (S: Stato, legge: string, x: { forza?: Forza; via?: Via; copertura?: Copertura; abroga?: boolean } = {}): Iter => ({ legge, forza: x.forza ?? "piena", via: x.via ?? (LEGGI[legge]!.costituzionale ? "costituzionale" : "ordinaria"), copertura: x.copertura ?? "deficit", fase: "cantiere", mesi: 0, prep: {}, concessioni: {}, esenti: [], ostacoli: 0, resto: 1, fiducia: false, autore: "io", presentata: S.mese, abroga: x.abroga });
/** Togliere una legge che ne aveva tolta un'altra vuol dire rimettere quella di prima. */
const vecchia = (id: string) => (/^(no|mod)_/.test(id) ? EREDITA_ID[id.replace(/^(no|mod)_/, "")] : undefined);
export const nomeIter = (it: Pick<Iter, "legge" | "abroga">) => { const e = it.abroga ? vecchia(it.legge) : undefined; return e ? (it.legge.startsWith("no_") ? "Rimettere in vigore: " : "Tornare al testo di prima: ") + e.nome : (it.abroga ? "Cancellare: " : "") + LEGGI[it.legge]!.nome; };
/** Prepara una precondizione. Una volta al mese per ognuna. */
export function prepara(S: Stato, it: Iter, chiave: string): boolean {
  const k = `prep:${it.legge}:${chiave}`; if (S.usati[k] == S.mese) return false; const r = usa(S, "leggi", it.legge); if (!r) return false;
  S.usati[k] = S.mese; if (chiave.startsWith("potere:") && !S.usati[`aiuto:${it.legge}:${chiave}`]) { S.usati[`aiuto:${it.legge}:${chiave}`] = 1; deve(S, chiave.slice(7), `il sì a «${LEGGI[it.legge]!.nome}»`); }
  it.prep[chiave] = (it.prep[chiave] ?? 0) + guadagnoPrep(S, chiave) * r * (chiave.startsWith("potere:") && offeso(S, chiave.slice(7)) ? 0.5 : 1); if (chiave == "clima") { spingi(S, "polar", 2.5); spingi(S, "rabbia", 1.5); spingi(S, "fiducia", -1.5); } return true;
}
export function inAula(S: Stato, it: Iter): string {
  const r = usa(S, "leggi", it.legge); if (!r) return "Questo mese non hai più tempo"; if (r < 1) it.ostacoli++; it.fase = "commissione"; it.mesi = S.coalizione?.stile == "collegiale" && S.ruolo == "governo" ? -1 : 0; it.presentata = S.mese; it.margine = conto(S, { ...it, fase: "cantiere" }).margine; if (!S.iter.includes(it)) S.iter.push(it);
  /* senza eletti la legge arriva in Parlamento con le firme dei cittadini, articolo 71 della Costituzione: è lenta, ma fa conoscere chi la porta */
  { const io = S.partiti[S.io.partito]!; if (S.ruolo != "governo" && !(io.camera + io.senato) && it.autore == "io") { S.usati.popolare = S.mese; it.mesi -= 2; const piace = gradimento(LEGGI[it.legge]!); if (S.contro) S.contro.voce = tra(S.contro.voce + 6 + Math.max(0, piace) * 3, 2, 96); io.spinta += tra(0.01 + piace * 0.01, 0, 0.035); fatto(S, "popolare", 7, { io: io.leader, p: io.nome, legge: LEGGI[it.legge]!.nome, n: 52 + Math.floor(caso(S) * 90) }); } }
  if (it.via == "decreto") {
    if (mancanti(S, it).some((m) => m.chiave == "urgenza")) { S.poteri.quirinale = tra(S.poteri.quirinale - 4, 3, 97); if (caso(S) < 0.6) { it.via = "ordinaria"; nota(S, `Il Quirinale rifiuta il decreto «${nomeIter(it)}».`); fatto(S, "decreto_no", 7, { legge: nomeIter(it), leader: S.presidente.nome, nodo: "quirinale" }); return "Il Presidente non firma: l’urgenza non c’è. La legge prosegue come disegno ordinario."; } }
    const v = entraInVigore(S, it, 0.35); subito(S, it, v.mancanti); it.fase = "camera"; it.mesi = -1; return "Il decreto è in vigore. Il Parlamento ha due mesi per convertirlo.";
  }
  return "La legge è in commissione.";
}
/** Tratti i voti di un partito: più è lontano dalla legge, meno serve. In cambio gli devi un favore, o scali quello che ti doveva. */
export function tratta(S: Stato, it: Iter, id: string): string {
  const p = S.partiti[id]!, n = S.usati[`tratta:${it.legge}:${id}`] ?? 0, mai = p.idea.mai.includes(it.legge); if (n >= 2) return ""; const r = usa(S, "leggi", it.legge); if (!r) return ""; S.usati[`tratta:${it.legge}:${id}`] = n + 1;
  const a = accordo(p, LEGGI[it.legge]!, it), v = (mai ? 0.5 : a < -2 ? 1 : 1.6) * r * (offeso(S, id) ? 0.4 : 1) * (S.governo.partiti.includes(id) ? 1 : 0.6); it.concessioni[id] = (it.concessioni[id] ?? 0) + v; const c = deve(S, id, `i voti su «${nomeIter(it)}»`) == "pari" ? "Siete pari." : "Gli devi un favore.";
  if (mai) return `${p.leader} ascolta, ma per ${p.nome} resta una linea rossa. ${c}`; return v > 1 ? `${p.nome} si avvicina. ${c}` : `${p.nome} concede poco. ${c}`;
}
/** Metti la fiducia: chi vota contro fa cadere il governo. Passa più facilmente, ma gli alleati si sentono ricattati. */
export const colpoFiducia = (S: Stato, it: Iter) => S.governo.partiti.filter((p) => p != S.io.partito).map((id) => ({ p: S.partiti[id]!, v: accordo(S.partiti[id]!, LEGGI[it.legge]!, it) < 0 ? -9 : -3 }));
export function mettiFiducia(S: Stato, it: Iter): string { if (it.fiducia) return ""; for (const x of colpoFiducia(S, it)) x.p.fiducia = tra(x.p.fiducia + x.v, 2, 98); it.fiducia = true; return "Fiducia posta: se il voto va male, il governo cade."; }
const togli = (S: Stato, id: string) => { for (const v of S.vigore) if (v.legge == id) restituisci(S, v); S.vigore = S.vigore.filter((v) => v.legge != id); };
export function ritira(S: Stato, it: Iter) { S.iter = S.iter.filter((x) => x != it); if (it.via == "decreto" && it.fase != "cantiere") togli(S, it.legge); if (it.fase != "cantiere") { S.io.leadership = tra(S.io.leadership - 2, 0, 100); fatto(S, "ritirata", 4, { legge: nomeIter(it) }); } S.coda = S.coda.filter((m) => !(m.t == "emendamento" && m.legge == it.legge)); }

/** Che cosa succede appena la legge vale: chi ringrazia, chi reagisce, quanto costano le precondizioni saltate. */
function subito(S: Stato, it: Iter, man: string[]) {
  const L = LEGGI[it.legge]!, f = it.forza == "radicale" ? 1.3 : it.forza == "prudente" ? 0.65 : 1, r = it.resto * f, mio = it.autore == "io";
  for (const k in L.subito) spingi(S, k as Nodo, L.subito[k as keyof typeof L.subito]! * r);
  for (const k in L.poteri) { const v = L.poteri[k as Potere]! * r; S.poteri[k as Potere] = tra(S.poteri[k as Potere] + v * 0.7, 3, 97); spingi(S, k as Nodo, v * (L.taglia == 3 ? 0.4 : 0.7)); }
  if (mio || S.governo.partiti.length) for (const p of Object.values(S.partiti)) if (p.idea.vuole.includes(L.id) && S.governo.partiti.includes(p.id)) p.fiducia = tra(p.fiducia + 5, 0, 98); else if (p.idea.mai.includes(L.id) && S.governo.partiti.includes(p.id) && p.id != S.io.partito) p.fiducia = tra(p.fiducia - 9, 0, 98);
  for (const m of man) {
    if (m == "soldi") { S.conti.spread += 14; spingi(S, "bruxelles", -4); }
    if (m == "paese") { ricordaTutti(S, -2.4, `«${L.nome}» imposta senza convincere il Paese`); spingi(S, "rabbia", 4); }
    if (m == "potere:sindacati") { spingi(S, "conflitto", 9); ricorda(S, "ope", -4, `Scioperi contro «${L.nome}»`); ricorda(S, "pub", -3, `Scioperi contro «${L.nome}»`); }
    if (m == "potere:imprese" || m == "potere:patrimoni") { S.conti.crescita -= 0.25; spingi(S, "industria", -3); ricorda(S, "ipr", -4, `Investimenti fermati da «${L.nome}»`); }
    if (m == "potere:regioni") { spingi(S, "regioni", -6); spingi(S, "uffici", -1.5); }
    if (m == "potere:bruxelles") { S.conti.spread += 10; spingi(S, "bruxelles", -6); }
    if (m == "potere:magistratura") { spingi(S, "magistratura", -6); spingi(S, "giustizia", -2); }
    if (m == "potere:chiesa") { ricorda(S, "pen", -3, `La Chiesa contro «${L.nome}»`); spingi(S, "polar", 2); }
    if (m == "potere:stampa" || m == "potere:piattaforme") { ricordaTutti(S, -1.2, "Una campagna contro il governo"); spingi(S, "polar", 2); }
    if (m == "potere:movimenti") spingi(S, "conflitto", 5);
    if (m == "clima") { spingi(S, "conflitto", 8); ricordaTutti(S, -2.5, `La paura per «${L.nome}»`); const o = ordineDi(S); if (o.livello < 2) o.resistenza += 6; }
    if (m == "spread") S.conti.spread += 8;
    if (m == "uffici") ricordaTutti(S, -0.7, `«${L.nome}» promessa e non applicata`);
    if (m.startsWith("voce:") || m.startsWith("legge:")) ricordaTutti(S, -0.8, `«${L.nome}» senza le basi per funzionare`);
  }
  /* una legge a costo zero non è gratis: la pagano i rapporti con chi non la voleva */
  if (mio) { const c = prezzoPolitico(S, it); for (const x of c.alleati) x.p.fiducia = tra(x.p.fiducia + x.v, 2, 98); if (c.divide) spingi(S, "polar", c.divide * 0.5); }
  if (man.length && mio) fatto(S, "troppo_presto", 5 + man.length, { legge: L.nome, n: man.length, area: L.area, primo: man[0]! });
}
/** Quanto una tua legge va contro le idee del tuo partito: zero se è in linea o quasi. */
export const controIdee = (S: Stato, it: Iter) => { const a = accordo(S.partiti[S.io.partito]!, LEGGI[it.legge]!, it); return a < -1 ? Math.min(3, -a) : 0; };
export function approva(S: Stato, it: Iter) {
  const L = LEGGI[it.legge]!; S.iter = S.iter.filter((x) => x != it);
  if (it.abroga) { const c = attivaLegge(S, it.legge); if (c) allarga(S, costoLegge(S, c)); S.vigore = S.vigore.filter((v) => v.legge != it.legge); if (L.regola && !S.vigore.some((v) => LEGGI[v.legge]!.regola == L.regola)) S.regole = S.regole.filter((r) => r != L.regola); for (const k in L.poteri) spingi(S, k as Nodo, -L.poteri[k as Potere]! * 0.6); const e = vecchia(it.legge); fatto(S, e ? "ripristinata" : it.autore == "io" ? "abrogata" : "cancellata", 8, { legge: e?.nome ?? L.nome, gov: S.governo.nome }); nota(S, e ? `Torna in vigore «${e.nome}».` : `Cancellata «${L.nome}».`); if (it.autore == "io") S.statistiche.approvate++; else contaApprovata(S); return; }
  let v = attivaLegge(S, it.legge);
  if (!v) { v = entraInVigore(S, it); subito(S, it, v.mancanti); } else v.resto = it.resto;
  if (L.sistema) { const era = S.sistema; S.sistema = L.sistema; contraccolpo(S, era, L.sistema, it.autore); S.vigore = S.vigore.filter((x) => x == v || !LEGGI[x.legge]!.sistema); }
  if (L.regola && !S.regole.includes(L.regola)) S.regole.push(L.regola);
  if (L.regola == "rinvio") { S.scadenza += 24; S.regole = S.regole.filter((r) => r != "rinvio"); nota(S, "Le elezioni sono rinviate di due anni."); }
  if (L.corte && !L.costituzionale) { const p = L.corte * tra((ordineDi(S).g.giudici - 15) / 55, 0, 1.3) * (it.forza == "radicale" ? 1.4 : it.forza == "prudente" ? 0.6 : 1) * (it.via == "decreto" ? 1.2 : 1); if (caso(S) < p) v.corte = S.mese + 7 + Math.floor(caso(S) * 12); }
  if (it.autore == "io" && S.ruolo != "governo") { sporca(S, 5); /* dalla minoranza è un colpo; per un alleato di governo è lavoro ben fatto, e il merito si divide */ const [g, v] = socioMinore(S) ? [2, 0.008] : [7, 0.05]; S.io.leadership = tra(S.io.leadership + g!, 0, 100); S.partiti[S.io.partito]!.spinta += v!; }
  /* una legge lontana dalle idee del partito: passa, ma chi ti vota per quelle idee se ne accorge */
  const mio = S.partiti[S.io.partito]!, strappo = it.autore == "io" ? controIdee(S, it) : 0;
  if (strappo) { mio.spinta -= strappo * 0.03; mio.unita = tra(mio.unita - strappo * 2.5, 20, 96); fatto(S, "delusi", 6, { io: mio.leader, p: mio.nome, legge: L.nome, idea: mio.idea.corrente.toLowerCase() }); nota(S, `«${L.nome}» divide i tuoi elettori.`); }
  if (it.autore == "io") { S.statistiche.approvate++; if (v.mancanti.length) S.statistiche.forzate++; S.io.leadership = tra(S.io.leadership + (L.taglia == 3 ? 3 : 1), 0, 100); if (S.programma.includes(L.id)) { S.programma = S.programma.filter((x) => x != L.id); ricordaTutti(S, 1.5, "Una promessa mantenuta"); } }
  for (const p of Object.values(S.partiti)) if (p.richiesta && it.autore == "io" && (L.effetti[p.richiesta.voce] ?? 0) > 2) { p.richiesta = undefined; p.fiducia = tra(p.fiducia + 8, 0, 98); aiuta(S, p.id, `«${L.nome}», che aspettava`); nota(S, `${p.nome} ottiene la risposta che chiedeva.`); }
  contaApprovata(S); reazioneEstera(S, L.id); if (it.autore == "governo") esitoScomoda(S, L.id, true);
  fatto(S, "approvata", 6 + L.taglia, { legge: L.nome, area: L.area, io: it.autore == "io" ? 1 : 0, gov: S.governo.nome, resto: Math.round(it.resto * 100) }); nota(S, `Approvata «${L.nome}».`);
}
function respinta(S: Stato, it: Iter, ramo: string) {
  S.iter = S.iter.filter((x) => x != it); S.bocciate.push({ legge: it.legge, mese: S.mese, ...(it.autore == (S.ruolo == "governo" ? "io" : "governo") ? { gov: true } : {}) }); if (it.via == "decreto") togli(S, it.legge);
  const L = LEGGI[it.legge]!; fatto(S, "bocciata", 9, { legge: nomeIter(it), ramo, gov: S.governo.nome, area: L.area }); nota(S, `Bocciata al${ramo == "Camera" ? "la Camera" : " Senato"}: «${nomeIter(it)}».`);
  if (it.autore == "io" && socioMinore(S)) { S.statistiche.bocciate++; S.io.leadership = tra(S.io.leadership - 2.5, 0, 100); S.partiti[S.io.partito]!.spinta -= 0.006; return; }
  if (it.autore == "io" && S.ruolo != "governo") {
    /* dall'opposizione una sconfitta in aula è anche una battaglia: chi ha detto no a una legge popolare lo spiega agli elettori */
    const g = gradimento(L, it.forza) * (it.abroga ? -1 : 1), io = S.partiti[S.io.partito]!; S.statistiche.bocciate++; io.spinta += tra(g * 0.012, -0.03, 0.04);
    if (g > 0.4) ricordaTutti(S, -tra(g * 0.5, 0.2, 1.4), `Ha detto no a «${nomeIter(it)}»`); return;
  }
  if (it.autore == "io") { S.statistiche.bocciate++; S.io.leadership = tra(S.io.leadership - 3.5, 0, 100); S.fronte = tra(S.fronte + 5, 0, 100); ricordaTutti(S, -1, "Il governo battuto in aula"); S.conti.spread += 6; }
  if (it.autore == "governo" && !it.fiducia) esitoScomoda(S, it.legge, false);
  if (it.fiducia) { ricordaTutti(S, -2, "La fiducia negata"); S.io.leadership = tra(S.io.leadership - (it.autore == "io" ? 10 : 0), 0, 100); cade(S, `Il Parlamento ha negato la fiducia su «${nomeIter(it)}».`); }
}
/** Un mese in Parlamento. */
export function avanzaIter(S: Stato) {
  for (const it of [...S.iter]) {
    if (!S.iter.includes(it) || it.fase == "cantiere") continue; const mio = it.autore == "io"; it.mesi++;
    if (it.fase == "commissione") {
      if (it.mesi == 1 && !it.abroga) { if (mio) { it.emendamento = scegliEmendamento(S, it); if (it.emendamento) S.coda.push({ t: "emendamento", legge: it.legge }); } else if (caso(S) < 0.5) it.resto -= 0.12; }
      if (it.mesi >= (mio && S.ruolo != "governo" ? (socioMinore(S) ? 3 : 5) : it.via == "delega" ? 3 : 2)) { if (it.emendamento) decidiEmendamento(S, it, false); it.fase = "camera"; it.mesi = 0; } continue;
    }
    if (it.fase == "referendum") { if (it.mesi >= 3) consulta(S, it.legge, it); continue; }
    if ((it.fase == "camera2" || it.fase == "senato2") && it.fase == "camera2" && it.mesi < 3) continue;
    if (it.mesi < 1) continue;
    const ramo = it.fase.startsWith("camera") ? "camera" : "senato"; if (it.emendamento) decidiEmendamento(S, it, false);
    const v = vota(S, it, ramo); (it.voti ??= {})[ramo] = v; const cost = it.via == "costituzionale", ultimo = it.fase == "senato2" || (!cost && (ramo == "senato" || S.regole.includes("monocamerale")));
    /* il primo sì, se è largo, basta leggerlo nel diario: si ferma il gioco per i voti stretti, le bocciature e l'approvazione definitiva */
    const largo = v.passa && !ultimo && !it.fiducia && v.si - (ramo == "camera" ? 200 : 100) > (ramo == "camera" ? 12 : 6);
    if (mio && largo) nota(S, `«${nomeIter(it)}» passa ${ramo == "camera" ? "alla Camera" : "al Senato"} con ${v.si} sì.`);
    else if (mio) S.coda.push({ t: "voto", voto: v, legge: it.legge, abroga: it.abroga, esito: !v.passa ? "respinta" : ultimo ? "finale" : "avanti" });
    if (!mio && (!v.passa || ultimo)) { if (S.contro?.linee[it.legge]) S.coda.push({ t: "voto", voto: v, legge: it.legge, abroga: it.abroga, esito: v.passa ? "finale" : "respinta" }); const seguita = !!S.contro?.linee[it.legge]; dopoAula(S, it, v.passa); if (!v.passa && seguita) { respinta(S, it, ramo == "camera" ? "Camera" : "Senato"); continue; } }
    if (!v.passa) { if (it.autore == "governo" && caso(S) < 0.5) { S.iter = S.iter.filter((x) => x != it); continue; } respinta(S, it, ramo == "camera" ? "Camera" : "Senato"); continue; }
    it.mesi = 0;
    if (!ultimo) { it.fase = it.fase == "camera" ? "senato" : it.fase == "senato" ? "camera2" : "senato2"; continue; }
    if (cost) { const due = (it.voti.camera?.si ?? 0) >= 267 && v.si >= 134; if (due) approva(S, it); else { it.fase = "referendum"; fatto(S, "ref_indetto", 7, { legge: LEGGI[it.legge]!.nome }); } continue; }
    /* la firma del Presidente non è scontata */
    const soldi = mancanti(S, it).some((m) => m.chiave == "soldi"), risc = (soldi ? 0.32 : 0) + Math.max(0, 38 - S.poteri.quirinale) * 0.008 + (LEGGI[it.legge]!.svolta && ordineDi(S).livello > 1 ? 0.35 : 0);
    if (mio && !S.usati["rinvio:" + it.legge] && caso(S) < risc) { S.usati["rinvio:" + it.legge] = S.mese; it.fase = "camera"; it.mesi = -1; it.concessioni = Object.fromEntries(Object.entries(it.concessioni).map(([k, x]) => [k, x * 0.6])); fatto(S, "rinvio", 8, { legge: nomeIter(it), leader: S.presidente.nome, motivo: LEGGI[it.legge]!.svolta ? "tocca le garanzie della Costituzione" : soldi ? "mancano le coperture" : "ci sono dubbi di legittimità", nodo: soldi ? "deficit" : "quirinale" }); nota(S, `Il Quirinale rinvia «${nomeIter(it)}» alle Camere.`); continue; }
    approva(S, it);
  }
  for (const v of [...S.vigore]) if (v.corte && S.mese >= v.corte) { v.corte = undefined; const L = LEGGI[v.legge]!; if (caso(S) < 0.45) { S.vigore = S.vigore.filter((x) => x != v); fatto(S, "corte", 8, { legge: L.nome, come: "la cancella", area: L.area, nodo: "magistratura" }); } else { v.resto *= 0.6; fatto(S, "corte", 7, { legge: L.nome, come: "ne cancella una parte", area: L.area, nodo: "magistratura" }); } if (v.autore == "io") { S.io.leadership = tra(S.io.leadership - 4, 0, 100); ricordaTutti(S, -1.4, "Una legge cancellata dalla Corte"); } nota(S, `La Corte costituzionale interviene su «${L.nome}».`); }
  muoviFirme(S);
}
/** Il referendum costituzionale: contano la riforma, il governo e chi va a votare. Quello per cancellare una legge sta in quesito.ts. */
function consulta(S: Stato, legge: string, it: Iter) {
  const L = LEGGI[legge]!; let piace = 0, tot = 0;
  for (const g in GRUPPI) { const G = GRUPPI[g as Gruppo], a = G.peso * affluenza(S, g as Gruppo), x = (L.gruppi[g as Gruppo] ?? 0) * 0.35 + (S.giudizio[g as Gruppo] - 47) * 0.045; piace += a * (1 / (1 + Math.exp(-x))); tot += a; }
  const fav = tra((piace / tot) * 100 + campana(S) * 3 + vantaggio(S) * 18 - (2.5 + (L.svolta ?? 0) * 3 + (S.correnti.polar - 57) * 0.1 - (L.svolta ? tra((clima(S) - 56) * 0.42, 0, 14) + (L.pubblico ? tra((ordineDi(S).pubblico - 45) * 0.4, 0, 11) : 0) + Math.max(0, 50 - ordineDi(S).g.parola) * 0.3 : 0)), 12, 88), aff = tra(56 + (S.correnti.polar - 57) * 0.5 + campana(S) * 4, 35, 75), passa = fav > 50;
  S.coda.push({ t: "referendum", legge, tipo: "costituzionale", si: fav, affluenza: aff, passa });
  if (passa) { approva(S, it); if (it.autore == "io") S.io.leadership = tra(S.io.leadership + 8, 0, 100); } else { S.iter = S.iter.filter((x) => x != it); S.bocciate.push({ legge, mese: S.mese }); if (it.autore == "io") { S.io.leadership = tra(S.io.leadership - 16, 0, 100); ricordaTutti(S, -3.5, "Il referendum perso"); S.statistiche.bocciate++; } }
  fatto(S, "referendum", 9, { legge: L.nome, si: Math.round(fav), esito: passa ? "Vincono i sì" : "Vincono i no" });
}
