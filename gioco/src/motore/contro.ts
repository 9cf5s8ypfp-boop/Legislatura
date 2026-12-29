/* L'opposizione come modo di giocare: battaglia in aula, maggioranza da spaccare, governo ombra, alternativa, Regioni vetrina, piazze, crisi viste da fuori.
   Due misure reggono tutto. La voce: quanto il Paese ti sente. La credibilità: quanto ti vede al governo. Quasi ogni mossa ne alza una e abbassa l'altra. */
import { dire } from "./dire";
import { LEGGI, ELENCO } from "../contenuti/leggi";
import { GRUPPI, MINISTERI, VOCI } from "../contenuti/paese";
import { NATI } from "../contenuti/persone";
import { VICENDE } from "../contenuti/vicende";
import { aiuta, bravura, soci, usa } from "./agenda";
import { campana, caso, pescaPesata, somma, tra } from "./caso";
import { contaFiducia } from "./conte";
import { blocchi, intenzioni } from "./elezioni";
import { nomeIter, nuovoIter } from "./iter";
import { gradimento, impedimento } from "./leggi";
import { accordo, consenso, distanza, haMaggioranza, seggi, sostengono, vicinanza } from "./parlamento";
import { accoda, anno, cade, camereSciolte, esce, fatto, giocaMossa, media, mosse, nota, ricorda, ricordaTutti, scinde, type Azione } from "./politica";
import { REG } from "./regionali";
import { pesoAlleato, tira } from "./peso-alleato";
import { socioMinore } from "./ruolo";
import { NODI, scarto, spingi, valore } from "./rete";
import { applica, vera, vicendaDi } from "./vicende";
import { personeDi } from "./volti";
import { banchetti, impedito, lancia, spingiFirme } from "./quesito";
import { giocaPeso, haGruppo, mossePeso, pesoNuovoGoverno, sporca } from "./peso";
import type { Area, Contro, Effetto, Gruppo, Iter, Linea, Ministro, Nodo, Partito, Stato, Vicenda, Voce } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const, nomi = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
export const lim = (v: number) => tra(v, 2, 98);
export const controIniziale = (): Contro => ({ voce: 34, credito: 34, ombra: {}, crepe: {}, linee: {}, ragioni: [] });
export const contro = (S: Stato): Contro => (S.contro ??= controIniziale());
/** Sei all'opposizione di un governo in cui non hai ministri, con un Parlamento vero. */
export const allOpposizione = (S: Stato) => S.ruolo == "opposizione" && !S.governo.partiti.includes(S.io.partito) && S.ordine?.livello != 0;
export { socioMinore };
/** Più si è in alto, meno ogni passo rende: farsi notare è facile, restare in cima no. */
export const muovi = (S: Stato, voce: number, credito: number) => { const C = contro(S), r = (x: number, d: number) => (d > 0 ? d * tra((92 - x) / 58, 0.08, 1.15) : d); C.voce = lim(C.voce + r(C.voce, voce)); C.credito = lim(C.credito + r(C.credito, credito)); };
const io_ = (S: Stato) => S.partiti[S.io.partito]!;
const da = (S: Stato, k: string, n: number) => { const x = S.usati[k], r = x === undefined ? 0 : n - (S.mese - x); return r > 0 ? `Di nuovo tra ${r} ${r == 1 ? "mese" : "mesi"}` : undefined; };

/* ---------- Le crepe della maggioranza ---------- */
/** Gli alleati di chi governa, senza il partito del premier. Se governa un partito solo, si lavora sui suoi malumori. */
export const alleatiLoro = (S: Stato): Partito[] => { const l = S.governo.partiti.map((p) => S.partiti[p]).filter((p): p is Partito => !!p && p.id != S.io.partito && p.camera > 0); return l.length > 1 ? l.slice(1) : l; };
export const crepa = (S: Stato, id: string) => S.contro?.crepe[id] ?? 25;
export const crepaMassima = (S: Stato) => Math.max(0, ...alleatiLoro(S).map((p) => crepa(S, p.id)));
export function motiviCrepa(S: Stato, p: Partito): { t: string; v: number }[] {
  const solo = S.governo.partiti.length < 2, d = solo ? 0 : distanza(p.pos, media(S, S.governo.partiti)), c = consenso(S), l = S.iter.filter((i) => i.autore == "governo" && accordo(p, LEGGI[i.legge]!, i) < -0.5), t = somma(p.temi.map((k) => S.voci[k] - S.abitudine[k])), o: { t: string; v: number }[] = [];
  if (d > 0.8) o.push({ t: d > 3 ? "Idee lontane dal resto del governo" : "Qualche idea diversa dal resto del governo", v: d * 5 }); if (c < 45) o.push({ t: "Il governo è in calo e nessuno vuole affondare con lui", v: Math.min(24, (45 - c) * 1.6) });
  for (const i of l) o.push({ t: `Non vuole «${LEGGI[i.legge]!.nome}»`, v: 10 }); if (t < -3) o.push({ t: "I suoi temi peggiorano", v: Math.min(12, -t * 0.8) }); if (p.unita < 60) o.push({ t: "È diviso al suo interno", v: (60 - p.unita) * 0.4 });
  if (c > 48) o.push({ t: "Il governo è popolare: conviene restare", v: -(c - 48) * 1.6 }); return o.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
/** Il motivo che pesa di più, in minuscolo. */
export const motivoCrepa = (S: Stato, p: Partito) => { const m = motiviCrepa(S, p).find((x) => x.v > 1)?.t; return m ? m[0]!.toLowerCase() + m.slice(1) : "i rapporti si sono logorati"; };
/** Quanto è vicino a rompere, a parole. */
export const umoreAlleato = (c: number) => (c > 65 ? "pronto a rompere" : c > 48 ? "a un passo dal rompere" : c > 30 ? "inquieto" : "tranquillo");
function muoviCrepe(S: Stato) {
  const C = contro(S), via = new Set(Object.keys(C.crepe)); const eta = S.mese - S.governo.dal;
  for (const p of alleatiLoro(S)) {
    via.delete(p.id); const meta = tra(10 + somma(motiviCrepa(S, p).map((x) => x.v)), 4, 74) * tra(0.55 + eta * 0.04, 0.55, 1); C.crepe[p.id] = lim((C.crepe[p.id] ?? 12) + (meta - (C.crepe[p.id] ?? 12)) * 0.055 + campana(S) * 1.4);
    /* quando un alleato comincia a guardare la porta, i giornali se ne accorgono prima del governo */
    if (C.crepe[p.id]! > 48 && S.governo.partiti.length > 1 && allOpposizione(S) && S.mese - (S.usati["inquieto:" + p.id] ?? -99) > 11) { S.usati["inquieto:" + p.id] = S.mese; const perche = motivoCrepa(S, p); fatto(S, "inquieto", 7, { p: p.nome, leader: p.leader, gov: S.governo.nome, perche }); nota(S, `${p.nome} è a un passo dal rompere con il governo: ${perche}.`); }
    const x = C.crepe[p.id]!; if (x > 70 && !S.coda.some((m) => m.t == "formazione") && S.scadenza - S.mese > 4 && caso(S) < (x - 70) * 0.011) {
      if (S.governo.partiti.length < 2) { scinde(S, p); C.crepe[p.id] = 30; } else { fatto(S, "strappo", 9, { p: p.nome, leader: p.leader, gov: S.governo.nome }); p.fiducia = lim(p.fiducia + 8); esce(S, p.id); delete C.crepe[p.id]; if (allOpposizione(S)) muovi(S, 4, 5); } return;
    }
  }
  for (const k of via) delete C.crepe[k];
}
/** Che cosa succede ai numeri se un partito lascia il governo. */
export function seEsce(S: Stato, p: Partito) { const resto = sostengono(S).filter((x) => x != p.id); return { camera: seggi(S, resto, "camera"), senato: seggi(S, resto, "senato"), regge: haMaggioranza(S, resto) }; }
/** Un governo di minoranza vive finché chi non vuole tornare subito al voto si astiene: i più vicini a chi guida, per i primi due anni e mezzo. */
export function siAstengono(S: Stato): Partito[] {
  const capo = S.partiti[S.governo.partiti[0]!], io = io_(S); if (!S.governo.minoranza || !capo || S.mese - S.governo.dal > 30) return []; const dentro = sostengono(S), l: Partito[] = []; let n = seggi(S, dentro, "camera");
  for (const p of Object.values(S.partiti).filter((p) => p != io && p.camera > 0 && !dentro.includes(p.id) && !(p.polo && p.polo == io.polo) && distanza(p.pos, capo.pos) < 9).sort((a, b) => distanza(a.pos, capo.pos) - distanza(b.pos, capo.pos))) { if (n >= 206) break; l.push(p); n += p.camera; }
  return l;
}
/** I voti che oggi avrebbe una mozione di sfiducia, senza il dado. */
export function votiSfiducia(S: Stato, dado = 0): number {
  const r = S.governo.partiti.map((id, i) => { const p = S.partiti[id]!, c = p.id == S.io.partito ? 0 : crepa(S, id); return Math.round(p.camera * tra((c - (i ? 58 : 72)) * 0.022 + (34 - consenso(S)) * 0.01 + dado * 0.04, 0, 0.95)); });
  return 400 - seggi(S, sostengono(S), "camera") - seggi(S, siAstengono(S).map((p) => p.id), "camera") + somma(r);
}
/** Il tema che divide di più il governo: una legge che a te piace, che un alleato vorrebbe e il premier no, o il contrario. */
export function temaCheDivide(S: Stato): { legge: string; p: Partito; vuole: boolean } | undefined {
  const capo = S.partiti[S.governo.partiti[0]!], io = io_(S); let o: { legge: string; p: Partito; vuole: boolean; v: number } | undefined; if (!capo) return;
  const altri = alleatiLoro(S).filter((p) => p != capo).map((p) => ({ p, c: crepa(S, p.id) * 0.01 })), gia = new Set(S.vigore.map((v) => v.legge)); if (!altri.length) return;
  for (const L of ELENCO) { if (L.svolta || L.sistema || gia.has(L.id) || S.usati["divide:" + L.id] !== undefined) continue; const mia = accordo(io, L, piena); if (mia < 0.5) continue; const a = accordo(capo, L, piena); for (const { p, c } of altri) { const b = accordo(p, L, piena), v = Math.abs(a - b) * (Math.sign(a) != Math.sign(b) ? 1 : 0.3) + mia * 0.3 + c; if (!o || v > o.v) o = { legge: L.id, p, vuole: b > a, v }; } }
  return o && o.v > 1.6 ? o : undefined;
}

/* ---------- La battaglia in aula ---------- */
export interface Tattica { id: Linea; nome: string; cosa: string; tipo: "urgenza" | "leggi" | "libera"; no?: string }
export const leggiLoro = (S: Stato) => S.iter.filter((i) => i.autore == "governo" && i.fase != "referendum" && i.fase != "cantiere");
/** Chi perde di più con quella legge: è il gruppo che un tuo emendamento può difendere. */
export const daDifendere = (legge: string): Gruppo | undefined => { const g = Object.entries(LEGGI[legge]!.gruppi).sort((a, b) => a[1]! - b[1]!)[0]; return g && g[1]! < -0.8 ? (g[0] as Gruppo) : undefined; };
/** Quanto piace agli elettori: togliere una legge piace a chi quella legge la subiva. */
const piaceA = (it: Iter) => gradimento(LEGGI[it.legge]!) * (it.abroga ? -1 : 1);
export const probEmendamento = (S: Stato, it: Iter) => tra((socioMinore(S) || haGruppo(S) ? 0 : -0.14) + 0.12 + crepaMassima(S) * 0.0055 + (S.io.leadership - 50) * 0.004 + (socioMinore(S) ? 0.25 : 0) - (it.fiducia ? 0.12 : 0) - Math.max(0, piaceA(it)) * 0.05, 0.06, 0.8);
export const lineaSu = (S: Stato, legge: string): Linea | undefined => S.contro?.linee[legge]?.l;
/** Fuori dal Parlamento restano le piazze, le firme, i territori: in aula servono eletti. */
const senzaEletti = (S: Stato) => (io_(S).camera + io_(S).senato ? undefined : "Non hai eletti in Parlamento");
export function tattiche(S: Stato, it: Iter): Tattica[] {
  const L = LEGGI[it.legge]!, g = daDifendere(it.legge), capo = S.partiti[S.governo.partiti[0]!]!, ora = lineaSu(S, it.legge), socio = socioMinore(S), p = dire(probEmendamento(S, it)), piace = piaceA(it), soli0 = senzaEletti(S), solo = !socio && !haGruppo(S);
  const l: Tattica[] = [
    { id: "ostruzionismo", nome: "Ostruzionismo", cosa: `${solo ? "Dal gruppo misto avete pochi minuti: rumore sì, ma la legge non rallenta. Voce +4" : "Un mese in più, e il governo può ritirarla o mettere la fiducia. Voce +7"}, credibilità −4${piace > 0.4 ? ", e la legge piace agli elettori: te lo faranno pesare" : ""}.`, tipo: "urgenza", no: soli0 ?? (it.ostacoli > 3 ? "Avete già usato ogni regolamento" : undefined) },
    { id: "emendamento", nome: "Fai passare un tuo emendamento", cosa: `Il via libera è ${p}. ${g ? `Esenta ${GRUPPI[g].nome.toLowerCase()}` : "Toglie un quinto degli effetti"}, e puoi dire che è merito tuo. Credibilità +6.`, tipo: "urgenza", no: soli0 ?? (it.abroga ? "Una legge si toglie o resta: non c’è niente da emendare" : S.usati["emenda:" + it.legge] !== undefined ? "Ci hai già provato" : undefined) },
    { id: "contrario", nome: socio ? "Vota contro il tuo governo" : "Voto contrario", cosa: socio ? `${capo.nome}: fiducia −9. Se la legge cade, il governo trema.` : "Nessun prezzo, nessun merito. Se la legge cade in aula, la vittoria è anche tua.", tipo: "libera" },
    { id: "astensione", nome: "Astensione", cosa: `Credibilità +2, voce −2.${accordo(io_(S), L, it) < -1.5 ? " Il partito non capisce: unità −3." : ""}`, tipo: "libera" },
    { id: "accordo", nome: socio ? "Vota con la maggioranza" : `Tratta con ${capo.leader}`, cosa: socio ? `${capo.nome}: fiducia +3.` : `I tuoi voti in cambio di un favore: ti servirà per una tua legge. Credibilità +5, voce −5${soci(S).some((x) => accordo(x, L, it) < -0.5) ? ", e un alleato si arrabbia" : ""}.`, tipo: socio ? "libera" : "leggi", no: soli0 ?? (!socio && S.contro?.linee[it.legge]?.patto ? "Accordo già fatto" : undefined) },
  ]; const ordine: Linea[] = ["accordo", "emendamento", "astensione", "contrario"], lista = socio ? ordine.map((k) => l.find((x) => x.id == k)!) : l; return lista.map((x) => (x.id == ora && !["ostruzionismo"].includes(x.id) ? { ...x, no: x.no ?? "È la tua linea di oggi" } : x));
}
export function scegliLineaSu(S: Stato, legge: string, id: Linea): string {
  const it = leggiLoro(S).find((i) => i.legge == legge), x = it && tattiche(S, it).find((t) => t.id == id); if (!it || !x || x.no) return ""; const r = x.tipo == "libera" ? 1 : usa(S, x.tipo, legge); if (!r) return "Questo mese non hai più tempo"; const C = contro(S), L = LEGGI[legge]!, io = io_(S), capo = S.partiti[S.governo.partiti[0]!]!, socio = socioMinore(S), v = (C.linee[legge] ??= { l: id, dal: S.mese }); const prima = v.l; v.l = id;
  if (id == "ostruzionismo") { const solo = !haGruppo(S); if (!solo) { it.ostacoli++; it.mesi -= 1; } muovi(S, (solo ? 4 : 7) * r, -4); sporca(S, 2); if (solo) { it.ostacoli += 0.5; return "Tre minuti a testa e molte proteste. La legge va avanti, il video resta."; } spingi(S, "polar", 1.5); if (piaceA(it) > 0.4) io.spinta -= 0.01; fatto(S, "ostruzionismo", 6, { p: io.nome, leader: io.leader, legge: nomeIter(it), n: 300 + Math.floor(caso(S) * 2600), idea: io.idea.corrente.toLowerCase() }); return "Emendamenti a migliaia e turni di notte: la legge rallenta."; }
  if (id == "emendamento") {
    S.usati["emenda:" + legge] = S.mese; if (caso(S) < probEmendamento(S, it) * r) { const g = daDifendere(legge); if (g) { it.esenti.push(g); it.resto = Math.max(0.3, it.resto - 0.08); } else it.resto = Math.max(0.3, it.resto - 0.2); muovi(S, 2, 6); io.spinta += 0.01; v.mio = true; for (const p of alleatiLoro(S)) if (accordo(p, L, it) < 0.3) C.crepe[p.id] = lim(crepa(S, p.id) + 5); fatto(S, "emend_mio", 7, { io: io.nome, leader: io.leader, legge: nomeIter(it), chi: g ? GRUPPI[g].nome.toLowerCase() : "chi rischiava di più" }); return "L’emendamento passa di pochi voti. Adesso quella legge porta anche la tua firma."; }
    muovi(S, 3, 1); return "Bocciato per pochi voti. Ma il punto l’hai sollevato tu, e resta a verbale.";
  }
  if (id == "accordo" && !socio) sporca(S, -6);
  if (id == "contrario") { if (socio && prima != "contrario") capo.fiducia = lim(capo.fiducia - 9); return socio ? "Il tuo voto contrario è già su tutti i telefoni di Palazzo Chigi." : "Voterete no."; }
  if (id == "astensione") { muovi(S, -2, 2); if (accordo(io, L, it) < -1.5) io.unita = tra(io.unita - 3, 20, 96); return "Vi asterrete, spiegando perché."; }
  if (socio) { capo.fiducia = lim(capo.fiducia + 3); return "Voterete con la maggioranza."; }
  v.patto = true; aiuta(S, capo.id, `i voti su «${nomeIter(it)}»`); muovi(S, -5, 5); const a = accordo(io, L, it); if (a < 0) io.unita = tra(io.unita + a * 1.6, 20, 96); for (const p of soci(S)) if (accordo(p, L, it) < -0.5) p.fiducia = lim(p.fiducia - 6); spingi(S, "polar", -2); fatto(S, "accordo_opp", 6, { io: io.leader, capo: capo.leader, legge: nomeIter(it) }); return `${capo.leader} incassa i tuoi voti e ti deve un favore.`;
}
/** Una legge del governo arriva al voto finale o cade: chi l'ha combattuta ne raccoglie il risultato. */
export function dopoAula(S: Stato, it: Iter, passa: boolean) {
  const C = S.contro, l = C?.linee[it.legge]; if (!C || !l || S.ruolo == "governo") return; delete C.linee[it.legge]; const io = io_(S), L = LEGGI[it.legge]!, piace = piaceA(it), lotta = l.l == "ostruzionismo" || l.l == "contrario";
  if (!passa) { for (const p of alleatiLoro(S)) C.crepe[p.id] = lim(crepa(S, p.id) + 8); if (lotta || l.l == "emendamento") { muovi(S, 6, 4); io.spinta += tra(0.009 - piace * 0.005, 0, 0.016); S.io.leadership = tra(S.io.leadership + 1.5, 3, 97); ricordaTutti(S, -1.2, "Il governo battuto in aula"); fatto(S, "gov_battuto", 8, { io: io.leader, legge: nomeIter(it), gov: S.governo.nome }); } return; }
  /* chi ha detto no a una legge popolare lo spiega ai propri elettori; chi ha detto no a una legge odiata viene ascoltato */
  if (lotta) { io.spinta += tra(-piace * 0.008, -0.012, 0.014); if (piace > 0.5) muovi(S, 0, -2); } if (l.mio) { muovi(S, 1, 2); }
}

/* ---------- Governo ombra ---------- */
export const POSTI_OMBRA = 6;
export function candidatiOmbra(S: Stato, a: Area): Ministro[] {
  const C = contro(S), via = new Set([...Object.values(C.ombra).map((m) => m!.nome), ...Object.values(S.ministri).map((m) => m!.nome), ...Object.values(S.partiti).map((p) => p.leader)]), o: Ministro[] = [];
  for (const p of [io_(S), ...soci(S)]) for (const x of personeDi(p.id)) if (!via.has(x.nome) && anno(S) - (NATI[x.nome] ?? 1972) <= 80) o.push({ nome: x.nome, ruolo: x.ruolo, partito: p.id, adatto: x.aree.includes(a) || (a == "energia" && x.aree.includes("ambiente")), dal: S.mese });
  return o.filter((x) => x.adatto).concat(o.filter((x) => !x.adatto)).slice(0, 14);
}
export function nominaOmbra(S: Stato, a: Area, nome: string): string {
  const C = contro(S), v = C.ombra[a], m = candidatiOmbra(S, a).find((x) => x.nome == nome); if (!m || (!v && Object.keys(C.ombra).length >= POSTI_OMBRA)) return ""; const altro = m.partito != S.io.partito ? S.partiti[m.partito] : undefined;
  if (altro && !Object.values(C.ombra).some((x) => x!.partito == altro.id)) altro.fiducia = lim(altro.fiducia + 5); C.ombra[a] = m; if (v) { muovi(S, 0, -2); const x = S.partiti[v.partito]; if (x && x.id != S.io.partito && !Object.values(C.ombra).some((y) => y!.partito == x.id)) x.fiducia = lim(x.fiducia - 5); }
  if (!v && Object.keys(C.ombra).length == 4) { muovi(S, 2, 3); fatto(S, "ombra_nasce", 6, { io: io_(S).leader, nomi: nomi(Object.values(C.ombra).slice(0, 3).map((x) => x!.nome)) }); } return `${m.nome} segue questo ministero per voi.`;
}
/** Il problema peggiore nella materia di un ministero, e di quanto è peggiorato con questo governo. */
export function bersaglio(S: Stato, a: Area): { k: Voce; d: number; forte: boolean } | undefined { const k = (Object.keys(VOCI) as Voce[]).filter((k) => (MINISTERI.find(([x]) => x == a)?.[2] ?? [a]).includes(VOCI[k].area)).sort((x, y) => S.voci[x] - S.abitudine[x] - S.voci[y] + S.abitudine[y])[0]; if (!k) return; const d = S.abitudine[k] - S.voci[k]; return { k, d, forte: d > 0.8 || S.voci[k] < 40 }; }
export const mediaOmbra = (S: Stato) => { const l = Object.values(contro(S).ombra) as Ministro[]; return l.length ? somma(l.map(bravura)) / POSTI_OMBRA : 0; };

/* ---------- Che cosa puoi fare ---------- */
export type Fronte = "peso" | "aula" | "crepe" | "ombra" | "alternativa" | "regioni" | "fuori";
export interface MossaContro extends Azione { dove: Fronte; prob?: number }
export const regioniMie = (S: Stato) => { const io = io_(S); return Object.entries(S.regioni ?? {}).filter(([, r]) => r.p == io.id || (io.polo && r.polo == io.polo)).map(([k, r]) => ({ id: k, nome: REG[k]!.nome, elettori: REG[k]!.elettori, r })).sort((a, b) => b.elettori - a.elettori); };
export const probVetrina = (S: Stato, reg: string, k: Voce) => { const r = S.regioni?.[reg]; return tra(0.4 + (S.io.leadership - 50) * 0.004 + (io_(S).temi.includes(k) ? 0.1 : 0) + (r && r.p == S.io.partito ? 0.08 : 0) + (S.voci[k] - 45) * 0.006 - (S.voci.uffici < 40 ? 0.05 : 0), 0.15, 0.82); };
export const probPrimarie = (S: Stato) => { const io = io_(S), t = somma([io, ...soci(S)].map((p) => p.base * Math.exp(p.spinta))) || 1; return tra(0.5 + (S.io.leadership - 50) * 0.012 + ((q) => q * (q < 0 ? 1.35 : 0.8))((io.base * Math.exp(io.spinta)) / t - 0.45) - Math.max(0, 0.2 - (io.base * Math.exp(io.spinta)) / t) * 1.8 - (io.antisistema ? 0.1 : 0), 0.05, 0.94); };
export const probInchiesta = (S: Stato) => tra(0.18 + crepaMassima(S) * 0.008, 0.15, 0.85);
/** Il tema su cui il governo è più debole. */
export const punto = (S: Stato): Voce => (Object.keys(VOCI) as Voce[]).sort((a, b) => S.voci[a] - S.abitudine[a] - S.voci[b] + S.abitudine[b])[0]!;
const VECCHIE: Record<string, Fronte> = { piazza: "fuori", proposta: "alternativa", sfiducia: "crepe", territori: "fuori", difendi: "fuori" };
const mossaFirme = (S: Stato): MossaContro[] => [{ id: "firme", dove: "fuori", nome: "Un referendum per cancellare una legge", cosa: "Una legge di questo governo o di quelli di prima. Servono 500 mila firme in tre mesi, il sì della Corte e metà degli elettori alle urne.", tipo: "leggi", no: impedito(S) }, ...(S.firme?.di == S.io.partito && S.firme.fase == "firme" ? [{ id: "banchetti", dove: "fuori" as const, nome: "Un mese di banchetti", cosa: "Volontari nei mercati e firme online: circa 70 mila firme in più.", tipo: "incontri" as const, no: banchetti(S) }] : [])];
export function mosseContro(S: Stato): MossaContro[] {
  if (socioMinore(S)) return mosseSocio(S); if (!allOpposizione(S)) return mosse(S).map((m) => ({ ...m, dove: "fuori" as const }));
  const C = contro(S), io = io_(S), l: MossaContro[] = [], chiuse = camereSciolte(S) ? "Le Camere sono sciolte" : senzaEletti(S), k = punto(S), cala = S.abitudine[k] - S.voci[k];
  for (const m of mosse(S)) if (VECCHIE[m.id]) l.push({ ...m, dove: VECCHIE[m.id]! }); { const m = l.find((x) => x.id == "sfiducia"); if (m) { m.no ??= S.peso?.appoggio ? "Oggi quel governo lo sostenete voi" : senzaEletti(S); const n = votiSfiducia(S); m.cosa = `Oggi la voterebbero circa ${n} deputati, ne servono 201. ${n > 196 ? "È il momento." : n > 185 ? "Ci siete quasi: serve un’altra crepa." : "Se fallisce, il governo si rafforza."}`; } }
  l.push(...mossePeso(S), ...mossaFirme(S));
  const D = temaCheDivide(S); if (D) l.push({ id: "divide", dove: "crepe", nome: "Una mozione che li divide", cosa: `Porti in aula «${LEGGI[D.legge]!.nome}»: ${D.p.nome} ${D.vuole ? "la vorrebbe, il premier no" : "non la vuole, il premier sì"}. Crepa +13, polarizzazione su.`, tipo: "leggi", no: chiuse ?? da(S, "divide", 5) });
  for (const p of alleatiLoro(S)) l.push({ id: "crepa:" + p.id, dove: "crepe", nome: S.governo.partiti.length < 2 ? `Parla con gli scontenti di ${p.nome}` : `Lavora su ${p.leader}`, cosa: `Crepa +${passoCrepa(S, p)}. Se lo si viene a sapere: credibilità −5 e il governo si ricompatta.`, tipo: "incontri", no: (camereSciolte(S) ? chiuse : undefined) ?? da(S, "crepa:" + p.id, 6) });
  for (const a in C.ombra) { const m = C.ombra[a as Area]!, b = bersaglio(S, a as Area); if (b) l.push({ id: "ombra:" + a, dove: "ombra", nome: `${m.nome} attacca su ${VOCI[b.k].nome.toLowerCase()}`, cosa: b.forte ? `Il tema va male: voce +5, credibilità +${Math.round(1 + bravura(m) * 4)}.` : "Il tema non è peggiorato: rischi di sembrare poco serio, credibilità −4.", tipo: "urgenza", no: da(S, "ombra", 3) ?? da(S, "ombra:" + a, 9) }); }
  const amici = soci(S), senza = io.polo ? "Serve almeno un alleato" : "Prima serve una coalizione: apri un partito e chiedi di entrarci";
  l.push({ id: "comune", dove: "alternativa", nome: "Firmate un programma comune", cosa: `${S.programma.length} proposte con ${amici.length ? nomi(amici.slice(0, 3).map((p) => p.nome)) : "nessuno"}. Credibilità +8. Chi non le condivide si raffredda.`, tipo: "incontri", no: !amici.length ? senza : S.programma.length < 3 ? "Servono almeno tre proposte nel programma" : da(S, "comune", 14) });
  l.push({ id: "primarie", dove: "alternativa", nome: "Primarie per chi guida", cosa: `Oggi la vittoria è ${dire(probPrimarie(S), "a")}. Se vinci, Palazzo Chigi tocca a te anche con meno seggi degli alleati. Se perdi, tocca a un altro.`, tipo: "incontri", no: !amici.length ? senza : C.primarie?.leg == S.legislatura ? "Già fatte in questa legislatura" : S.scadenza - S.mese < 2 ? "È troppo tardi" : undefined });
  const R = regioniMie(S); l.push({ id: "vetrina", dove: "regioni", nome: C.vetrina ? `${REG[C.vetrina.reg]!.nome}, ${VOCI[C.vetrina.k].nome.toLowerCase()}` : "Fai di una Regione il tuo modello", cosa: C.vetrina ? `Si saprà come è andata tra ${C.vetrina.fino - S.mese} mesi.` : "Scegli dove e su che cosa. Dopo dieci mesi il Paese guarda se funziona.", tipo: "incontri", no: C.vetrina ? "Un modello alla volta" : !R.length ? "Non governate nessuna Regione" : da(S, "vetrina", 4) });
  l.push({ id: "inchiesta", dove: "aula", nome: "Chiedi una commissione d’inchiesta", cosa: C.inchiesta ? `Lavora su ${VOCI[C.inchiesta.k].nome.toLowerCase()}, conclude tra ${C.inchiesta.fino - S.mese} mesi.` : `Su ${VOCI[k].nome.toLowerCase()}. Il via libera è ${dire(probInchiesta(S))}: servono voti anche dalla maggioranza. ${cala > 0.8 ? "I dati sono dalla tua parte." : "Ma i dati non ti danno ragione: può finire male."}`, tipo: "leggi", no: chiuse ?? (C.inchiesta ? "Una è già al lavoro" : da(S, "inchiesta", 18)) });
  l.push({ id: "scioperone", dove: "fuori", nome: "Uno sciopero con i sindacati", cosa: `Voce +13, credibilità −3, industria giù. Poi i sindacati presenteranno il conto.`, tipo: "incontri", no: S.poteri.sindacati < 44 ? `Serve un rapporto di 44 con i sindacati, ora è ${Math.round(S.poteri.sindacati)}` : io.pos.e > 4 ? "I vostri elettori non capirebbero" : da(S, "scioperone", 10) });
  l.push({ id: "europa", dove: "fuori", nome: "Fatti vedere in Europa", cosa: io.pos.u > -3 ? "Incontri a Bruxelles e nelle capitali: credibilità +6, voce −1." : "Un patto con i partiti sovranisti degli altri Paesi: voce +6, ma Bruxelles si raffredda.", tipo: "incontri", no: da(S, "europa", 8) });
  return l;
}
const passoCrepa = (S: Stato, p: Partito) => Math.round(tra(9 - distanza(p.pos, io_(S).pos) * 0.7 + (p.fiducia - 40) * 0.05, 3, 13));
export function giocaContro(S: Stato, id: string, arg?: string, arg2?: string): string {
  const m = mosseContro(S).find((x) => x.id == id); if (!m || m.no) return ""; if (id == "firme") return arg ? lancia(S, arg, arg2 ? arg2.split("+") : []) : ""; if (id == "banchetti") return spingiFirme(S); if (m.dove == "peso") return giocaPeso(S, id); if (socioMinore(S)) return giocaSocio(S, id); const C = contro(S), io = io_(S);
  if (VECCHIE[id] || !allOpposizione(S)) {
    if (id == "sfiducia") return sfiducia(S); const t = giocaMossa(S, id, arg); if (!t || !allOpposizione(S)) return t;
    if (id == "piazza") muovi(S, t.startsWith("Piazza mezza") ? 1 : 10, -2); if (id == "proposta") muovi(S, 1, 2.5); if (id == "territori") muovi(S, 2, 1.5); if (id == "difendi") muovi(S, 4, 3); return t;
  }
  if (id == "vetrina" && (!arg || !arg2 || !regioniMie(S).some((r) => r.id == arg))) return ""; const r = usa(S, m.tipo as "leggi"); if (!r) return "Questo mese non hai più tempo"; S.usati[id] = S.mese;
  if (id == "divide") { const D = temaCheDivide(S)!; S.usati["divide:" + D.legge] = S.mese; C.crepe[D.p.id] = lim(crepa(S, D.p.id) + 13 * r); spingi(S, "polar", 1.5); muovi(S, 4, 1); fatto(S, "divide", 7, { io: io.leader, legge: LEGGI[D.legge]!.nome, p: D.p.nome, leader: D.p.leader }); return `La mozione non passa, ma ${D.p.nome} e il premier votano in modo diverso.`; }
  if (id.startsWith("crepa:")) {
    const p = S.partiti[id.slice(6)]!; if (caso(S) < 0.2) { C.crepe[p.id] = lim(crepa(S, p.id) - 7); muovi(S, 1, -5); fatto(S, "scoperto", 7, { io: io.leader, leader: p.leader, p: p.nome }); return "La cena finisce sui giornali con il menu. Per un po’ nessuno risponderà al telefono."; }
    C.crepe[p.id] = lim(crepa(S, p.id) + passoCrepa(S, p) * r); p.fiducia = lim(p.fiducia + 3 * r); return `${p.leader} ascolta, prende tempo e non smentisce.`;
  }
  if (id.startsWith("ombra:")) { S.usati.ombra = S.mese; const a = id.slice(6) as Area, x = C.ombra[a]!, b = bersaglio(S, a)!, v = bravura(x); if (b.forte) { muovi(S, 5, 1 + v * 4); io.spinta += 0.003 * (0.6 + v); for (const g in GRUPPI) if (GRUPPI[g as Gruppo].guarda[b.k]) ricorda(S, g as Gruppo, -1.6 * (0.5 + v), `${x.nome} contro il ministro`); fatto(S, "ombra_ok", 6, { nome: x.nome, tema: VOCI[b.k].nome.toLowerCase(), io: io.nome }); return `${x.nome} porta i numeri e il ministro non li ha.`; } muovi(S, 1, -4); return `${x.nome} accusa, ma il dato lo smentisce in diretta.`; }
  if (id == "comune") { let t = 0; for (const p of soci(S)) { const a = somma(S.programma.map((l) => accordo(p, LEGGI[l]!, piena))) / S.programma.length; p.fiducia = lim(p.fiducia + tra(a * 3, -9, 8)); if (a < -1) t++; } C.comune = S.mese; muovi(S, 1, 8 - t * 2); fatto(S, "comune", 7, { io: io.leader, n: S.programma.length, p: nomi(soci(S).slice(0, 3).map((p) => p.nome)) }); return t ? "Firmato, con qualche firma a denti stretti." : "Firmato. Per la prima volta sembrate una squadra."; }
  if (id == "primarie") {
    const rivali = [...soci(S).filter((p) => p.base > 1.5).sort((a, b) => b.base - a.base).slice(0, 2)], vinte = caso(S) < probPrimarie(S), n = 1 + rivali.length, mio = vinte ? 100 / n + 8 + caso(S) * 16 : Math.max(18, 100 / n - 4 - caso(S) * 10), resto = 100 - mio, primo = vinte ? 0.62 : Math.max(0.6, (mio + 2) / resto);
    const voci = [{ nome: io.leader, n: +mio.toFixed(1), colore: io.colore }, ...rivali.map((p, i) => ({ nome: p.leader, n: +(resto * (rivali.length == 1 ? 1 : i ? 1 - primo : primo)).toFixed(1), colore: p.colore }))]; if (!rivali.length) voci.push({ nome: "Altri candidati", n: +resto.toFixed(1), colore: "#888" });
    C.primarie = { leg: S.legislatura, vinte, chi: vinte ? io.leader : (rivali[0]?.leader ?? io.leader) }; accoda(S, { t: "spoglio", esito: "", conte: [{ titolo: "Le primarie della coalizione", turno: "Voti ai gazebo, in percentuale", soglia: 0, voci, esito: vinte ? `${io.leader} guiderà la coalizione.` : `La coalizione sceglie ${C.primarie.chi}.` }] });
    S.io.leadership = tra(S.io.leadership + (vinte ? 9 : -10), 3, 97); muovi(S, 9, vinte ? 6 : 3); for (const p of rivali) p.fiducia = lim(p.fiducia + (vinte ? -2 : 6)); fatto(S, vinte ? "primarie_ok" : "primarie_ko", 8, { io: io.leader, chi: C.primarie.chi, n: Math.round(700 + caso(S) * 1500) }); return "";
  }
  if (id == "vetrina") { C.vetrina = { reg: arg!, k: arg2 as Voce, dal: S.mese, fino: S.mese + 10, p: probVetrina(S, arg!, arg2 as Voce) * (0.6 + r * 0.4) }; return `${REG[arg!]!.nome} diventa il vostro banco di prova.`; }
  if (id == "inchiesta") { const k = punto(S); if (caso(S) < probInchiesta(S) * r) { C.inchiesta = { k, fino: S.mese + 5 }; muovi(S, 3, 2); fatto(S, "inchiesta_via", 7, { io: io.leader, tema: VOCI[k].nome.toLowerCase() }); return "La commissione nasce, con qualche voto arrivato dall’altra parte."; } muovi(S, 5, 0); return "La maggioranza dice no. Tu chiedi che cosa ha da nascondere."; }
  if (id == "scioperone") { muovi(S, 13 * r, -3); io.spinta += 0.012 * r; S.favori.push({ chi: "sindacati", verso: -1, dal: S.mese, per: "lo sciopero contro il governo" }); spingi(S, "conflitto", 5); spingi(S, "industria", -1.5); ricorda(S, "ope", -2.5, "Lo sciopero generale"); ricorda(S, "pub", -2, "Lo sciopero generale"); ricorda(S, "ipr", 1.5, "Lo sciopero generale"); fatto(S, "sciopero_opp", 7, { io: io.leader }); return "Treni fermi, piazze piene. I sindacati se ne ricorderanno, in un senso e nell’altro."; }
  if (id == "europa") { if (io.pos.u > -3) { muovi(S, -1, 6 * r); S.poteri.bruxelles = tra(S.poteri.bruxelles + 5, 3, 97); } else { muovi(S, 6 * r, -1); S.poteri.bruxelles = tra(S.poteri.bruxelles - 4, 3, 97); io.spinta += 0.006; } fatto(S, "sponda_ue", 5, { io: io.leader }); return io.pos.u > -3 ? "Nelle capitali prendono appunti: potresti essere il prossimo." : "La foto con gli alleati europei fa il giro della rete."; }
  return "";
}
function sfiducia(S: Stato): string {
  const r = usa(S, "leggi"), io = io_(S); if (!r) return "Questo mese non hai più tempo"; S.usati.sfiducia = S.mese; const si = votiSfiducia(S, campana(S)), no = 400 - si; accoda(S, contaFiducia(S, io.id, no));
  if (no < 200) { cade(S, `La mozione di sfiducia di ${io.nome} è passata con ${si} voti.`); io.spinta += 0.03; S.io.leadership = tra(S.io.leadership + 9, 0, 100); muovi(S, 10, 6); for (const p of alleatiLoro(S)) if (crepa(S, p.id) > 55) p.fiducia = lim(p.fiducia + 14); return ""; }
  ricordaTutti(S, 1.4, "Il governo ha superato la sfiducia"); io.spinta -= 0.012; muovi(S, 3, no > 210 ? -6 : -2); const C = contro(S); for (const k in C.crepe) C.crepe[k] = lim(C.crepe[k]! - (no > 210 ? 10 : 2)); fatto(S, "sfiducia_no", 6, { io: io.nome, n: no }); return "";
}

/* ---------- Nella maggioranza, ma non a Palazzo Chigi ---------- */
/** La legge che ti sta a cuore e che chi governa può accettare con meno fatica. */
export const leggeChiesta = (S: Stato) => { const io = io_(S), capo = S.partiti[S.governo.partiti[0]!]!; return io.idea.vuole.filter((l) => LEGGI[l] && !LEGGI[l]!.svolta && !LEGGI[l]!.sistema && !LEGGI[l]!.costituzionale && !impedimento(S, l) && !S.iter.some((i) => i.legge == l)).sort((a, b) => accordo(capo, LEGGI[b]!, piena) - accordo(capo, LEGGI[a]!, piena))[0]; };
export const probPrezzo = (S: Stato, l: string) => tra(0.4 + accordo(S.partiti[S.governo.partiti[0]!]!, LEGGI[l]!, piena) * 0.09 + (pesoAlleato(S) - 0.32) * 0.9 + (S.partiti[S.governo.partiti[0]!]!.fiducia - 50) * 0.002, 0.05, 0.92);
function mosseSocio(S: Stato): MossaContro[] {
  const l = leggeChiesta(S), e = seEsce(S, io_(S)), capo = S.partiti[S.governo.partiti[0]!]!; return [
    { id: "prezzo", dove: "aula", nome: "Alza il prezzo", cosa: l ? `Chiedi «${LEGGI[l]!.nome}». Un sì è ${dire(probPrezzo(S, l))}. ${capo.nome}: fiducia −4.` : "", tipo: "incontri", no: !l ? "Non hai leggi da chiedere" : da(S, "prezzo", 7) },
    { id: "verifica", dove: "crepe", nome: "Chiedi una verifica di governo", cosa: "Si riapre l’accordo: una legge nel programma, una da togliere, un ministero. Gli alleati si irritano.", tipo: "incontri", no: S.mese - S.governo.dal < 5 ? "Il governo è appena nato" : da(S, "verifica", 10) },
    ...mosse(S).filter((m) => ["proposta", "territori"].includes(m.id)).map((m) => ({ ...m, dove: "fuori" as const })), ...mossaFirme(S),
    { id: "spina", dove: "crepe", nome: "Stacca la spina", cosa: `Esci dal governo${e.regge ? ", che va avanti anche senza di te" : `: ai tuoi ex alleati restano ${e.camera} deputati e il governo cade`}. ${consenso(S) < 42 ? "Il governo è impopolare: molti capiranno." : "Il governo è ancora popolare: molti non capiranno."}`, tipo: "libera", no: S.mese - S.governo.dal < 4 ? "È appena nato: aspetta qualche mese" : undefined },
  ];
}
function giocaSocio(S: Stato, id: string): string {
  const io = io_(S), capo = S.partiti[S.governo.partiti[0]!]!; if (id == "proposta" || id == "territori") return giocaMossa(S, id);
  if (id == "verifica") { if (!usa(S, "incontri")) return "Questo mese non hai più tempo"; S.usati.verifica = S.mese; tira(S, 0.6); fatto(S, "verifica", 7, { io: io.nome, leader: io.leader, premier: S.governo.premier }); S.coda.push({ t: "alleato", tipo: "verifica" }); return ""; }
  if (id == "prezzo") { const l = leggeChiesta(S)!, p = probPrezzo(S, l); if (!usa(S, "incontri")) return "Questo mese non hai più tempo"; S.usati.prezzo = S.mese; tira(S, 0.8); capo.fiducia = lim(capo.fiducia - 2.4); if (caso(S) < p) { S.iter.push({ ...nuovoIter(S, l), fase: "commissione", autore: "governo", prep: { uffici: 10, paese: 8 } }); io.spinta += 0.02; muovi(S, 4, 3); fatto(S, "prezzo", 6, { io: io.leader, legge: LEGGI[l]!.nome, capo: capo.leader }); return `«${LEGGI[l]!.nome}» entra in Parlamento con la firma del governo e il tuo nome nei titoli.`; } io.spinta -= 0.006; return `${capo.leader} dice di no. Adesso o abbassi la voce, o la alzi davvero.`; }
  if (id == "spina") { const c = consenso(S), n = S.governo.nome; S.usati.spina = S.mese; muovi(S, 12, c < 42 ? 2 : -9); io.spinta += tra((43 - c) * 0.006, -0.05, 0.05); fatto(S, "spina", 9, { io: io.nome, leader: io.leader, gov: n }); esce(S, io.id); return S.coda.some((m) => m.t == "formazione") ? "" : "Sei fuori. Il governo va avanti senza di te."; } return "";
}

/* ---------- Le crisi viste da fuori ---------- */
/** Testi che parlano a chi governa: da fuori non avrebbero senso. */
const TU = /(?<![\wàèéìòù’])(tu|tuo|tua|tuoi|tue|ti|hai|puoi|devi|te|sei|vi|vostr\w+|avete|siete|voi)(?![\wàèéìòù])|t’/i;
let adatte: Vicenda[] | undefined;
const daFuori = () => (adatte ??= VICENDE.filter((v) => (v.ruolo ?? "governo") == "governo" && !v.seguito && !v.storia && !TU.test(v.titolo + " " + v.testo) && v.scelte.filter((c) => !TU.test(c.esito)).length > 1));
export function pescaFuori(S: Stato): { id: string; i: number } | undefined {
  const l = daFuori().filter((v) => (v.dal ?? 0) <= S.mese && (S.viste[v.id] === undefined || (v.ogni && S.mese - S.viste[v.id]! >= v.ogni)) && (v.se ?? []).every((c) => c.k == "leadership" || c.k == "vantaggio" || vera(S, c))).map((v) => [v.peso * Math.exp(tra(scarto(S, v.nodo) * (NODI[v.nodo].bene == 1 ? -1 : 1), -12, 24) / 11) * (S.viste[v.id] === undefined ? 1.6 : 1), v] as const);
  const V = pescaPesata(S, l); if (!V) return; const pos = media(S, S.governo.partiti);
  const i = V.scelte.map((c, i) => ({ i, ok: !TU.test(c.esito), v: vicinanza(pos, c.eff.assi ?? {}) + bilancio(c.eff) * 0.05 + campana(S) * 0.6 })).filter((x) => x.ok).sort((a, b) => b.v - a.v)[0]!.i; return { id: V.id, i };
}
/** Quanto una scelta fa bene o male al Paese, in un numero: serve a capire se attaccarla è credibile. */
export function bilancio(e: Effetto) { let t = 0; for (const k in e.voci) t += e.voci[k as Voce]!; for (const k in e.gruppi) t += e.gruppi[k as Gruppo]! * 0.5; for (const k in e.correnti) t -= e.correnti[k as keyof typeof e.correnti]! * 0.4; return t - (e.costo ?? 0) * 2 - (e.una ?? 0) * 0.5 - (e.spread ?? 0) * 0.08 + (e.crescita ?? 0) * 8; }
export type Reazione = "collabora" | "attacca" | "proponi" | "taci" | "difendi" | "distanze";
export interface SceltaFuori { id: Reazione; j?: number; nome: string; cosa: string; tipo: "urgenza" | "libera" }
export function reazioni(S: Stato, m: { id: string; i: number }): SceltaFuori[] {
  const V = vicendaDi(S, m.id), b = bilancio(V.scelte[m.i]!.eff), duri = soci(S).filter((p) => p.antisistema || Math.abs(p.pos.e) > 6);
  if (socioMinore(S)) { const capo = S.partiti[S.governo.partiti[0]!]!; return [
    { id: "difendi", nome: "Difendi la scelta del governo", cosa: `${capo.nome}: fiducia +5. ${b < 0 ? "Gli effetti sono pesanti: ne risponderai anche tu." : "Se funziona, un po’ di merito è tuo."}`, tipo: "urgenza" },
    { id: "distanze", nome: "Prendi le distanze", cosa: `Il tuo partito si fa notare. ${capo.nome}: fiducia −6${b < 0 ? "" : ", e molti non capiranno il perché"}.`, tipo: "urgenza" },
    { id: "taci", nome: "Lascia parlare chi guida il governo", cosa: "Nessuno se la prende, nessuno ti ringrazia.", tipo: "libera" },
  ]; }
  return [
    { id: "collabora", nome: "Collabora: prima il Paese", cosa: `Credibilità +5, il Quirinale apprezza. Voce −4 e una mano al governo${duri.length ? `. ${duri[0]!.nome} non gradisce` : ""}.`, tipo: "urgenza" },
    { id: "attacca", nome: "Attacca: è colpa loro", cosa: `Voce +8, il Paese si divide. ${b < 0 ? "Gli effetti sono pesanti: ti daranno ascolto." : "Ma la scelta non è sbagliata: credibilità −6."}`, tipo: "urgenza" },
    ...V.scelte.map((c, j) => ({ c, j })).filter((x) => x.j != m.i && !TU.test(x.c.nome)).slice(0, 2).map(({ c, j }): SceltaFuori => ({ id: "proponi", j, nome: `Proponi altro: ${c.nome[0]!.toLowerCase() + c.nome.slice(1)}`, cosa: "Credibilità +2, voce +2. Tra otto mesi, se il problema è peggiorato, avrai avuto ragione.", tipo: "urgenza" })),
    { id: "taci", nome: "Non dire nulla", cosa: "Nessuno ti attacca, nessuno ti nota. Voce −2.", tipo: "libera" },
  ];
}
export function reagisci(S: Stato, m: { id: string; i: number }, r: Reazione, j?: number): string {
  const V = vicendaDi(S, m.id), c = V.scelte[m.i]!, x = reazioni(S, m).find((y) => y.id == r && y.j == j); if (!x) return ""; const resa = x.tipo == "libera" ? 1 : usa(S, "urgenza"); if (!resa) return reagisci(S, m, "taci"); const io = io_(S), b = bilancio(c.eff);
  S.viste[m.id] = S.mese; applica(S, { ...c.eff, rapporti: undefined, assi: undefined, voti: undefined }, V.titolo); for (const g in c.eff.gruppi) ricorda(S, g as Gruppo, c.eff.gruppi[g as Gruppo]! * 0.4, V.titolo);
  if (r == "difendi") { const capo = S.partiti[S.governo.partiti[0]!]!; capo.fiducia = lim(capo.fiducia + 5 * resa); muovi(S, 1, b < 0 ? 0 : 3); io.spinta += b < 0 ? -0.004 : 0.004; return b < 0 ? "Ci hai messo la faccia. A Palazzo Chigi se ne ricorderanno, gli elettori anche." : "Il governo parla con una voce sola, e per una volta si sente anche la tua."; }
  if (r == "distanze") { const capo = S.partiti[S.governo.partiti[0]!]!; capo.fiducia = lim(capo.fiducia - 6); muovi(S, 5 * resa, b < 0 ? 1 : -4); io.spinta += b < 0 ? 0.008 : -0.003; return b < 0 ? "I tuoi elettori riconoscono la differenza. Il prossimo vertice di maggioranza sarà freddo." : "La domanda dei giornali è una sola: perché resti al governo?"; }
  if (socioMinore(S)) return "La maggioranza va avanti, tu risparmi le parole.";
  if (r == "collabora") { muovi(S, -4, 5 * resa); S.poteri.quirinale = tra(S.poteri.quirinale + 3, 3, 97); ricordaTutti(S, 0.9, "L’opposizione ha dato una mano"); spingi(S, "polar", -2); for (const p of soci(S)) if (p.antisistema || Math.abs(p.pos.e) > 6) p.fiducia = lim(p.fiducia - 4); return "Una foto insieme, senza sorrisi. Il Quirinale ringrazia."; }
  if (r == "attacca") { muovi(S, 8 * resa, b < 0 ? 1 : -6); spingi(S, "polar", 2); if (b < 0) { ricordaTutti(S, -tra(1 - b * 0.06, 1, 2.2), V.titolo); io.spinta += 0.008; } else io.spinta += 0.002; return b < 0 ? "Le tue parole girano più del comunicato del governo." : "Applausi dai tuoi. Gli altri chiedono che cosa avresti fatto tu."; }
  if (r == "proponi") { muovi(S, 2, 2 * resa); contro(S).ragioni.push({ titolo: V.titolo, cosa: V.scelte[j!]!.nome, nodo: V.nodo, v: valore(S, V.nodo), mese: S.mese }); return "Per ora è un titolo piccolo. Il tempo dirà chi aveva ragione."; }
  muovi(S, -2, 0); return "Nessuno nota il tuo silenzio. O quasi.";
}

/* ---------- Il governo risponde ---------- */
/** Chi governa non resta a guardare: più sei avanti, più ti lavora contro. Divide la tua coalizione, ti ruba le idee, ti attacca, e prima del voto spende. */
function rispondeIlGoverno(S: Stato) {
  if (S.governo.tecnico || !S.governo.partiti.length || S.peso?.appoggio || camereSciolte(S) || S.mese - S.governo.dal < 5) return; const C = contro(S), io = io_(S), q = blocchi(S, intenzioni(S)), mio = q.find((b) => b.partiti.includes(io.id))!, loro = Math.max(0, ...q.filter((b) => b != mio).map((b) => b.voti)), avanti = mio.voti - loro, manca = S.scadenza - S.mese, capo = S.partiti[S.governo.partiti[0]!]!;
  /* se sei molto avanti, gli elettori di chi governa si stringono: la paura di perdere tutto riporta voti a casa */
  if (avanti > 3) for (const id of S.governo.partiti) S.partiti[id]!.spinta += Math.min(0.02, (avanti - 3) * 0.0012 + Math.max(0, mio.voti - 41.5) * 0.0022);
  /* nell'ultimo anno chi governa rincorre: mance, cantieri, telecamere */
  if (manca < 14 && avanti > -3) { const f = tra((avanti + 3) * 0.0026, 0, 0.022); for (const id of S.governo.partiti) S.partiti[id]!.spinta += f; if (manca % 5 == 0) { ricordaTutti(S, 1.3, "Bonus e cantieri prima del voto"); S.conti.una += 0.05; fatto(S, "mance", 6, { gov: S.governo.nome, leader: capo.leader }); } }
  if (S.mese - (S.usati.risposta ?? -9) < 3 || caso(S) > tra(0.22 + avanti * 0.035 + (C.voce - 40) * 0.004, 0.05, 0.6)) return; S.usati.risposta = S.mese; const amico = soci(S).filter((p) => p.base > 1).sort((a, b) => a.fiducia - b.fiducia)[0], idea = S.programma.find((l) => accordo(capo, LEGGI[l]!, piena) > -0.4 && !impedimento(S, l) && !S.iter.some((i) => i.legge == l)), d = caso(S);
  if (idea && d < 0.3 && leggiLoro(S).length < 2) { S.programma = S.programma.filter((l) => l != idea); S.iter.push({ ...nuovoIter(S, idea), fase: "commissione", autore: "governo", prep: { uffici: 8, paese: 8 } }); muovi(S, 0, 3); io.spinta -= 0.012; fatto(S, "rubata", 7, { io: io.leader, legge: LEGGI[idea]!.nome, capo: capo.leader }); nota(S, `${capo.leader} si prende la tua proposta «${LEGGI[idea]!.nome}».`); entraLegge(S, idea); return; }
  if (amico && d < 0.65) { amico.fiducia = lim(amico.fiducia - 7); io.unita = tra(io.unita - 1.5, 20, 96); fatto(S, "corteggia", 6, { leader: capo.leader, la: amico.leader, p: capo.nome, alleato: amico.nome }); nota(S, `${capo.leader} corteggia ${amico.nome}: il vostro rapporto si raffredda.`); if (amico.fiducia < 16 && amico.polo && caso(S) < 0.5) { amico.polo = null; fatto(S, "addio_polo", 7, { p: amico.nome, altro: io.nome }); nota(S, `${amico.nome} lascia la coalizione.`); } return; }
  const forza = tra(0.012 + Math.max(0, avanti) * 0.0028, 0.012, 0.05); io.spinta -= forza; muovi(S, 1, C.credito > 55 ? -3 : -5); fatto(S, "attacco_gov", 6, { leader: S.governo.premier, io: io.nome }); nota(S, `${S.governo.premier} ti attacca: sondaggi in calo.`);
}

/* ---------- Ogni mese ---------- */
/** Dove tende la credibilità se non fai altro: squadra, programma, guida. */
export const metaCredito = (S: Stato) => { const C = contro(S); return tra(22 + mediaOmbra(S) * 16 + Math.min(6, S.programma.length) * 1.4 + (C.comune !== undefined && S.mese - C.comune < 30 ? 6 : 0) + (S.io.leadership - 50) * 0.22 + (io_(S).unita - 60) * 0.12, 8, 78); };
export function muoviContro(S: Stato) {
  if (S.ruolo == "governo") return; const C = contro(S), io = io_(S); muoviCrepe(S); if (S.ruolo != "opposizione" || S.ordine?.livello == 0) return;
  /* chi urla sempre perde credito, chi costruisce soltanto sparisce dai giornali */
  C.voce = lim(C.voce + (26 - C.voce) * 0.1 - Math.max(0, C.credito - 55) * 0.05); C.credito = lim(C.credito + (metaCredito(S) - C.credito) * 0.09 - Math.max(0, C.voce - 55) * 0.05); if (socioMinore(S)) return;
  io.spinta += tra((C.voce - 36) * 0.00014, -0.0028, 0.005);
  rispondeIlGoverno(S);
  if (C.vetrina && S.mese >= C.vetrina.fino) { const v = C.vetrina, R = REG[v.reg]!; C.vetrina = undefined; const ancora = regioniMie(S).some((r) => r.id == v.reg); if (ancora && caso(S) < v.p) { muovi(S, 4, 10); io.spinta += 0.016; spingi(S, v.k, 1.5); fatto(S, "vetrina_ok", 7, { reg: R.nome, tema: VOCI[v.k].nome.toLowerCase(), io: io.nome }); nota(S, `Il modello ${R.nome} funziona.`); } else if (ancora) { muovi(S, 1, -7); io.spinta -= 0.008; fatto(S, "vetrina_ko", 7, { reg: R.nome, tema: VOCI[v.k].nome.toLowerCase(), io: io.nome }); nota(S, `Il modello ${R.nome} delude.`); } }
  if (C.inchiesta && S.mese >= C.inchiesta.fino) { const k = C.inchiesta.k; C.inchiesta = undefined; const vero = S.abitudine[k] - S.voci[k] > 0.8 || S.voci[k] < 40; if (vero) { ricordaTutti(S, -2, `L’inchiesta su ${VOCI[k].nome.toLowerCase()}`); muovi(S, 5, 7); for (const p of alleatiLoro(S)) C.crepe[p.id] = lim(crepa(S, p.id) + 6); } else { ricordaTutti(S, 0.8, "L’inchiesta finita nel nulla"); muovi(S, 0, -5); } fatto(S, vero ? "inchiesta_ok" : "inchiesta_ko", 7, { io: io.leader, tema: VOCI[k].nome.toLowerCase() }); }
  for (const r of C.ragioni.filter((r) => S.mese - r.mese >= 8)) { const d = (valore(S, r.nodo) - r.v) * (NODI[r.nodo].bene || 1); if (d < -1.5) { muovi(S, 3, 8); io.spinta += 0.012; fatto(S, "ragione", 7, { io: io.leader, cosa: r.cosa[0]!.toLowerCase() + r.cosa.slice(1), titolo: r.titolo, nodo: r.nodo }); nota(S, `Avevi ragione su «${r.titolo}».`); } else if (d > 2.5) muovi(S, 0, -2); }
  C.ragioni = C.ragioni.filter((r) => S.mese - r.mese < 8);
  /* davanti all'ostruzionismo il governo sceglie: ritirare la legge o giocarsi tutto con la fiducia */
  for (const it of leggiLoro(S)) if (it.ostacoli > 1 && !it.fiducia && C.linee[it.legge]?.l == "ostruzionismo" && caso(S) < 0.22 + it.ostacoli * 0.06) { const L = LEGGI[it.legge]!; if (caso(S) < crepaMassima(S) * 0.009) { S.iter = S.iter.filter((x) => x != it); delete C.linee[it.legge]; S.bocciate.push({ legge: it.legge, mese: S.mese }); muovi(S, 6, 1); io.spinta += tra(0.012 - gradimento(L) * 0.008, -0.01, 0.02); fatto(S, "gov_ritira", 7, { io: io.leader, legge: L.nome, gov: S.governo.nome }); } else { it.fiducia = true; fatto(S, "gov_fiducia", 7, { gov: S.governo.nome, legge: L.nome }); } }
  for (const l in C.linee) if (!S.iter.some((i) => i.legge == l)) delete C.linee[l];
}
/** Nasce un governo: le crepe ripartono da zero. Se tocca a te, la squadra ombra arriva pronta. */
export function nuovoGoverno(S: Stato) {
  pesoNuovoGoverno(S); const C = contro(S); C.crepe = {}; C.linee = {}; C.inchiesta = undefined; if (S.ruolo != "governo") { C.voce = tra(C.voce, 25, 60); return; }
  C.vetrina = undefined; C.ragioni = []; C.comune = undefined;
}
/** Quanto il lavoro da fuori scuote chi governa: entra nel rischio che il governo cada da solo. */
export const scossa = (S: Stato) => (allOpposizione(S) ? Math.max(0, crepaMassima(S) - 55) * 0.0007 : 0);
/** Una legge del governo si affaccia in Parlamento: decidi da che parte stai. */
export const entraLegge = (S: Stato, legge: string) => { /* le leggi piccole si seguono dall'Aula: la finestra si apre per quelle che contano */ if ((allOpposizione(S) || socioMinore(S)) && !camereSciolte(S) && (LEGGI[legge]!.taglia > 1 || S.governo.toglie?.some((x) => x.replace("-", "") == legge)) && !S.coda.some((m) => m.t == "battaglia")) S.coda.push({ t: "battaglia", legge }); };
