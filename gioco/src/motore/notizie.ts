/* Il giornale: racconta i fatti del mese e dice sempre da quale nodo della rete vengono. */
import { COLORE, TESTI } from "../contenuti/giornale";
import { POTERI, VOCI } from "../contenuti/paese";
import { LEGGI } from "../contenuti/leggi";
import { caso } from "./caso";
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
  if (d.da) { d.A = NODI[d.da as Nodo].nome; d.B = minus(NODI[d.a as Nodo].nome); }
  const m = (s: string) => s.replace(/\{(\w+)\}/g, (_, y) => String(d[y] ?? "")), nodo = (d.nodo as Nodo | undefined) ?? (f.tipo.startsWith("contro_") ? (f.tipo.slice(7) as Nodo) : NODO[f.tipo]);
  return { sezione: T.sez, titolo: m(t), testo: m(x), nodo, perche: PERCHE[f.tipo] ? m(PERCHE[f.tipo]!) : undefined, area: d.area as Area | undefined };
}
const NODO: Record<string, Nodo> = { nascita: "rabbia", scissione: "polar", piazza_opp: "conflitto", campagna_opp: "polar", unione_opp: "polar", caduta: "fiducia", uscita: "polar" };
const PERCHE: Record<string, string> = {
  bocciata: "Troppi partiti erano lontani dal testo, dal governo o da come ci si è arrivati.",
  approvata: "Le idee della maggioranza erano abbastanza vicine al testo. Ora contano gli uffici.",
  troppo_presto: "La legge è arrivata prima che il Paese e gli uffici fossero pronti, e chi non è stato ascoltato reagisce.",
  a_debito: "Una spesa senza entrate si somma al deficit: chi compra i titoli di Stato chiede interessi più alti.",
  ostruzionismo: "Le idee di {p} sono all’opposto della legge.", guerra: "{perche}", guerra_punto: "{perche}", guerra_mediata: "{perche}", guerra_fallita: "{perche}", nascita: "Una corrente della società è cresciuta e nessun partito la rappresentava.",
  strappo: "Quando la crepa tra {p} e il resto del governo diventa profonda, restare costa più che uscire.", gov_battuto: "I deputati degli alleati scontenti hanno votato come volevano.", ragione: "Una proposta fatta durante una crisi si giudica dai fatti che vengono dopo.",
  corteggia: "Il rapporto tra {alleato} e il governo si è raffreddato e le idee dei due partiti si toccano.", asse: "Il rapporto tra il governo e questo centro di potere è basso, e chi si sente escluso cerca altri amici.",
  ritorsione: "Le idee di chi guida la Casa Bianca sono opposte a questa legge.", sponda: "Le idee di chi guida la Casa Bianca sono vicine a questa legge.", unione_opp: "Il governo è in difficoltà e le idee dei due partiti sono compatibili.", richiesta: "È uno dei temi su cui {p} si gioca i propri elettori.", scissione: "Il partito era diviso da tempo e la polarizzazione premia le posizioni nette.",
};
const diGuerra = (f: Fatto) => f.tipo == "guerra" || f.tipo == "guerra_punto";
export function giornale(S: Stato) {
  const l = S.fatti.sort((a, b) => b.peso - a.peso); S.fatti = []; if (!l.length && S.coda.length) return;
  const max = l[0]?.peso ?? 0; if (max < 5 && S.coda.length == 0 && !l.some(diGuerra) && caso(S) < 0.6) return;
  /* le guerre restano sul giornale anche nei mesi pieni di notizie */
  const a = [...l.slice(0, 5), ...l.slice(5).filter(diGuerra)].map((f) => scrivi(S, f)).filter((x): x is Articolo => !!x); if (a[0]) a[0].grande = max >= 7;
  const c = COLORE.filter((x, i) => vera(S, x.se) && (S.usati["col:" + i] === undefined || S.mese - S.usati["col:" + i]! > 90)); if (c.length && a.length < 6) { const x = c[Math.floor(caso(S) * c.length)]!; S.usati["col:" + COLORE.indexOf(x)] = S.mese; a.push({ sezione: x.sez, titolo: x.t, testo: x.x, nodo: x.n }); }
  if (!a.length) return; /* prima si guarda lo spoglio, poi si legge il giornale del giorno dopo */
  const notte = (x: Stato["coda"][number]) => x.t == "elezioni" || x.t == "regionali" || x.t == "europee" || x.t == "referendum" || x.t == "spoglio" || x.t == "urne"; S.coda = [...S.coda.filter(notte), { t: "giornale", numero: a, mese: S.mese }, ...S.coda.filter((x) => !notte(x))];
}
