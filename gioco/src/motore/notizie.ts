/* Il giornale: racconta i fatti del mese e dice sempre da quale nodo della rete vengono. */
import { COLORE, TESTI } from "../contenuti/giornale";
import { POTERI, VOCI } from "../contenuti/paese";
import { LEGGI } from "../contenuti/leggi";
import { CITTA, ITALIA, MONDO, type Cronaca } from "../contenuti/cronache";
import { caso, pesca } from "./caso";
import { cause, NODI, scarto } from "./rete";
import { vera } from "./vicende";
import type { Articolo, Area, Fatto, Nodo, Potere, Stato } from "./tipi";

const minus = (t: string) => t[0]!.toLowerCase() + t.slice(1);
/** La catena delle cause: si parte da un nodo e si risale per tre passi alla spinta più forte. */
export interface Passo { nodo?: Nodo; nome: string; verso: "su" | "giu"; perche: string }
export function catena(S: Stato, k: Nodo, n = 3): Passo[] {
  const o: Passo[] = [], visti = new Set<string>([k]); let ora = k;
  for (let i = 0; i < n; i++) {
    const giu = scarto(S, ora) < 0, c = cause(S, ora).filter((x) => !visti.has(x.nodo ?? x.nome)); const x = c.find((y) => y.v < 0 == giu && Math.abs(y.v) > 0.5) ?? c[0]; if (!x) break;
    o.push({ nodo: x.nodo, nome: x.nome, verso: x.v > 0 ? "su" : "giu", perche: x.perche }); visti.add(x.nodo ?? x.nome); if (!x.nodo) break; ora = x.nodo;
  }
  return o;
}
const PRIMO: Record<string, string> = { soldi: "le coperture", uffici: "gli uffici non erano pronti", paese: "il Paese non era convinto", spread: "i mercati erano già agitati", urgenza: "l’urgenza non c’era" };
function scrivi(S: Stato, f: Fatto): Articolo | undefined {
  const T = TESTI[f.tipo]; if (!T) return; const k = "txt:" + f.tipo, i = ((S.usati[k] ?? Math.floor(caso(S) * 3)) + 1) % T.testi.length; S.usati[k] = i; const [t, x] = T.testi[i]!;
  const d: Record<string, string | number> = { ...f.dati }; if (d.tema) d.tema2 = minus(String(d.tema)); if (d.ramo) d.ramo2 = d.ramo == "Camera" ? "la Camera" : " Senato";
  if (f.tipo == "troppo_presto") d.mancavano = "Non era tutto pronto";
  if (d.primo) { const p = String(d.primo); d.primo2 = PRIMO[p] ?? (p.startsWith("potere:") ? "nessun accordo con " + minus(POTERI[p.slice(7) as Potere].nome) : p.startsWith("voce:") ? "basi deboli su " + minus(VOCI[p.slice(5) as keyof typeof VOCI].nome) : p.startsWith("legge:") ? "prima serviva «" + LEGGI[p.slice(6)]?.nome + "»" : "mancavano le basi"); }
  if (d.da && NODI[d.da as Nodo]) { d.A = NODI[d.da as Nodo].nome; d.B = minus(NODI[d.a as Nodo].nome); }
  const m = (s: string) => s.replace(/\{(\w+)\}/g, (_, y) => String(d[y] ?? "")), nodo = (d.nodo as Nodo | undefined) ?? (f.tipo.startsWith("contro_") ? (f.tipo.slice(7) as Nodo) : NODO[f.tipo]);
  return { sezione: T.sez, titolo: m(t), testo: m(x), nodo, perche: PERCHE[f.tipo] ? m(PERCHE[f.tipo]!) : undefined, area: d.area as Area | undefined };
}
const NODO: Record<string, Nodo> = { nascita: "rabbia", scissione: "polar", piazza_opp: "conflitto", campagna_opp: "polar", unione_opp: "polar", caduta: "fiducia", uscita: "polar" };
const PERCHE: Record<string, string> = {
  bocciata: "Troppi partiti erano lontani dal testo, dal governo o da come ci si è arrivati.",
  approvata: "Le idee della maggioranza erano abbastanza vicine al testo. Ora contano gli uffici.",
  troppo_presto: "La legge è arrivata prima che il Paese e gli uffici fossero pronti, e chi non è stato ascoltato reagisce.",
  a_debito: "Una spesa senza entrate si somma al deficit: chi compra i titoli di Stato chiede interessi più alti.",
  ostruzionismo: "Le idee di {p} sono all’opposto della legge.", guerra: "{perche}", guerra_mediata: "{perche}", guerra_fallita: "{perche}", nascita: "Una corrente della società è cresciuta e nessun partito la rappresentava.",
  strappo: "Quando la crepa tra {p} e il resto del governo diventa profonda, restare costa più che uscire.", gov_battuto: "I deputati degli alleati scontenti hanno votato come volevano.", ragione: "Una proposta fatta durante una crisi si giudica dai fatti che vengono dopo.",
  corteggia: "Il rapporto tra {alleato} e il governo si è raffreddato e le idee dei due partiti si toccano.", asse: "Il rapporto tra il governo e questo centro di potere è basso, e chi si sente escluso cerca altri amici.",
  ritorsione: "Le idee di chi guida la Casa Bianca sono opposte a questa legge.", sponda: "Le idee di chi guida la Casa Bianca sono vicine a questa legge.", unione_opp: "Il governo è in difficoltà e le idee dei due partiti sono compatibili.", richiesta: "È uno dei temi su cui {p} si gioca i propri elettori.", scissione: "Il partito era diviso da tempo e la polarizzazione premia le posizioni nette.",
};
const diGuerra = (f: Fatto) => f.tipo.startsWith("guerra");
/** Quanti articoli ha un numero normale: i fatti della partita prima, poi la cronaca. */
const PIENO = 6;
/** Una notizia che non dipende da chi gioca: vale se è vera adesso, e non torna prima di cinque anni. */
function cronaca(S: Stato, l: Cronaca[], k: string, evita: string[]): Articolo | undefined {
  const m = ((S.mese % 12) + 12) % 12, u = (x: Cronaca) => k + x.t.slice(0, 28), x = pesca(S, l.filter((x) => (!x.m || x.m.includes(m)) && (!x.se || vera(S, x.se)) && !evita.includes(x.sez) && (S.usati[u(x)] === undefined || S.mese - S.usati[u(x)]! > 60))); if (!x) return;
  S.usati[u(x)] = S.mese; const c = CITTA[Math.floor(caso(S) * CITTA.length)]!; return { sezione: x.sez, titolo: x.t.replace("{c}", c), testo: x.x.replace("{c}", c), nodo: x.n };
}
/** Tre volte l'anno i numeri veri della partita: lavoro, prezzi e sondaggi. */
function numeri(S: Stato): Articolo | undefined {
  const m = ((S.mese % 12) + 12) % 12, C = S.conti, ora = S.storia.at(-1), prima = S.storia.at(-7), n = (v: number, d = 1) => v.toFixed(d).replace(".", ",").replace("-", "−"); if (!ora || !prima) return;
  if (m == 2 || m == 9) { const d = (ora.l ?? 0) - (prima.l ?? ora.l ?? 0); return { sezione: "Economia", titolo: Math.abs(d) < 0.15 ? `Lavoro, la disoccupazione è ferma al ${n(C.disoccupazione)} per cento` : `Lavoro, disoccupazione ${d > 0 ? "su" : "giù"} al ${n(C.disoccupazione)} per cento`, testo: d > 0.15 ? "In sei mesi è peggiorata. Le agenzie per il lavoro hanno più curriculum che telefonate." : d < -0.15 ? "In sei mesi è migliorata. Resta da vedere che contratti sono, e fino a quando durano." : "I numeri non si muovono da sei mesi. Le persone dentro i numeri, invece, cambiano spesso.", nodo: "lavoro" as Nodo }; }
  if (m == 5) return { sezione: "Economia", titolo: `Prezzi, l’inflazione è al ${n(C.inflazione)} per cento`, testo: C.inflazione > 3 ? "Il carrello pesa meno e costa di più. Chi ha un contratto scaduto se ne accorge prima degli altri." : C.inflazione < 1 ? "I prezzi quasi non si muovono. Per chi ha un debito, sorprendentemente, non è una buona notizia." : "Aumenti normali, dicono gli economisti. Al mercato la parola «normali» fa discutere.", nodo: "prezzi" };
  if (m == 0 || m == 7) { const l = Object.keys(ora.q).filter((k) => S.partiti[k] && prima.q[k] !== undefined).map((k) => ({ p: S.partiti[k]!, d: ora.q[k]! - prima.q[k]!, v: ora.q[k]! })).sort((a, b) => b.d - a.d), su = l[0], giu = l.at(-1); if (!su || !giu || su.d < 0.4 || giu.d > -0.4) return; const f = Math.max(...l.map((x) => x.v)) > 1 ? 1 : 100; return { sezione: "Sondaggi", titolo: `Sale ${su.p.nome}, scende ${giu.p.nome}`, testo: `In sei mesi il primo passa al ${n(su.v * f)} per cento, il secondo al ${n(giu.v * f)}. Gli indecisi, quando rispondono, dicono di richiamare.`, nodo: "fiducia" }; }
}
export function giornale(S: Stato) {
  const l = S.fatti.sort((a, b) => b.peso - a.peso); S.fatti = []; if (!l.length && S.coda.length) return;
  const max = l[0]?.peso ?? 0; if (max < 4 && S.coda.length == 0 && caso(S) < 0.35) return;
  /* di guerra si parla una volta per numero: la notizia più grande, le altre restano nella pagina delle guerre */
  const g = l.find(diGuerra), senza = l.filter((f) => !diGuerra(f) || f == g), a = [...senza.slice(0, 5), ...(g && !senza.slice(0, 5).includes(g) ? [g] : [])].map((f) => scrivi(S, f)).filter((x): x is Articolo => !!x); if (a[0]) a[0].grande = max >= 7;
  if (max < 9) {
    const N = numeri(S); if (N && a.length < PIENO + 1) a.push(N); const c = COLORE.filter((x, i) => vera(S, x.se) && (S.usati["col:" + i] === undefined || S.mese - S.usati["col:" + i]! > 90)), viste = () => a.map((x) => x.sezione);
    if (a.length < PIENO + 1) { const x = cronaca(S, ITALIA, "it:", viste()); if (x) a.push(x); }
    if (a.length < PIENO + 1) { const x = cronaca(S, MONDO, "mo:", []); if (x) a.push(x); }
    if (c.length && a.length < PIENO && caso(S) < 0.5) { const x = c[Math.floor(caso(S) * c.length)]!; S.usati["col:" + COLORE.indexOf(x)] = S.mese; a.push({ sezione: x.sez, titolo: x.t, testo: x.x, nodo: x.n }); } else if (a.length < PIENO) { const x = cronaca(S, ITALIA, "it:", viste()); if (x) a.push(x); }
  }
  if (!a.length) return; /* prima si guarda lo spoglio, poi si legge il giornale del giorno dopo */
  const notte = (x: Stato["coda"][number]) => x.t == "elezioni" || x.t == "regionali" || x.t == "europee" || x.t == "referendum" || x.t == "spoglio" || x.t == "urne"; S.coda = [...S.coda.filter(notte), { t: "giornale", numero: a, mese: S.mese }, ...S.coda.filter((x) => !notte(x))];
}
