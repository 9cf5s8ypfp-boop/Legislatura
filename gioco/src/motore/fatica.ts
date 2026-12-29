/* Le regole che rendono il potere faticoso: correre troppo, tornare dall'opposizione, farsi perdonare, l'imprevisto in campagna. Tutto è visibile prima e tutto si può superare. */
import { LEGGI } from "../contenuti/leggi";
import { GRUPPI } from "../contenuti/paese";
import { campana, caso, somma, tra } from "./caso";
import { contro } from "./contro";
import type { Governo, Gruppo, Stato } from "./tipi";

/* ---------- Correre troppo ---------- */
/** Quante leggi in un anno uffici e Camere reggono senza affanno. */
export const RITMO = 4;
export const leggiAnno = (S: Stato) => S.vigore.filter((v) => v.autore == "io" && S.mese - v.dal < 12).length + S.iter.filter((i) => i.autore == "io" && i.fase != "cantiere" && i.via != "decreto").length;
export const affanno = (S: Stato) => Math.max(0, leggiAnno(S) - RITMO + 1);

/* ---------- Come lavora il governo ---------- */
/** Le leggi del governo arrivate senza preparazione e quelle bocciate, da quando governa quest'area e al massimo negli ultimi cinque anni. Vale per chiunque governi. */
export function lavoro(S: Stato): { leggi: number; impreparate: number; bocciate: number; peso: number } {
  const dal = Math.max(S.potere, S.mese - 60), chi = S.ruolo == "governo" ? "io" : "governo", l = S.vigore.filter((v) => v.autore == chi && v.dal >= dal), impreparate = l.filter((v) => v.mancanti?.length).length, bocciate = S.bocciate.filter((b) => b.gov && b.mese >= dal).length;
  return { leggi: l.length, impreparate, bocciate, peso: S.governo.tecnico ? 0 : tra((impreparate / Math.max(6, l.length)) * 0.145 + Math.min(6, bocciate) * 0.011, 0, 0.108) };
}

/* ---------- Alternativa pronta ---------- */
export interface Pezzo { nome: string; v: number; max: number; come: string }
export function alternativa(S: Stato): { v: number; pezzi: Pezzo[] } {
  const io = S.partiti[S.io.partito]!, ps = Object.values(S.partiti), miei = somma(ps.filter((p) => p == io || (p.polo && p.polo == io.polo)).map((p) => p.base * Math.exp(p.spinta))), tot = somma(ps.map((p) => p.base * Math.exp(p.spinta))) || 1, C = contro(S);
  const pezzi: Pezzo[] = [
    { nome: "Un programma", v: Math.min(5, S.programma.length) * 3.6 + (C.comune !== undefined && S.mese - C.comune < 40 ? 4 : 0), max: 22, come: "Cinque proposte, poi un programma comune con gli alleati" },
    { nome: "Credibilità", v: tra((C.credito - 24) * 0.42, 0, 26), max: 26, come: "Governo ombra, accordi, emendamenti, una Regione che funziona" },
    { nome: "Voce nel Paese", v: tra((C.voce - 20) * 0.34, 0, 16), max: 16, come: "Piazze, battaglie in aula, attacchi quando il governo sbaglia" },
    { nome: "Una guida credibile", v: tra((S.io.leadership - 36) * 0.36, 0, 14), max: 14, come: "Gira i territori, vinci qualche battaglia" },
    { nome: "Alleati sufficienti", v: tra(((miei / tot) * 100 - 14) * 0.52, 0, 12), max: 12, come: "Allarga la coalizione a chi la pensa in modo simile" },
    { nome: "Un partito unito", v: tra((io.unita - 45) * 0.42, 0, 10), max: 10, come: "Ascolta le correnti e gira i territori" },
  ];
  return { v: Math.round(somma(pezzi.map((p) => p.v))), pezzi };
}
/** Peso nelle urne: sotto 55 toglie voti, sopra ne aggiunge. */
export const pesoAlternativa = (S: Stato) => (S.ruolo == "governo" || S.governo.partiti.includes(S.io.partito) || S.legislatura <= 19 ? 0 : ((v) => v * (v < 0 ? 0.008 : 0.002))(alternativa(S).v - 55));

/* ---------- La memoria dei governi passati ---------- */
export function lasciaRicordo(S: Stato, g: Governo) {
  if (g.tecnico || S.mese - g.dal < 6) return; const R = (S.ricordi ??= {});
  g.partiti.forEach((p, i) => { if (!S.partiti[p]) return; const x = (R[p] ??= {}); for (const k in GRUPPI) { const d = 45 - S.giudizio[k as Gruppo]; x[k as Gruppo] = Math.round(tra((x[k as Gruppo] ?? 0) * 0.5 + d * (i ? 0.5 : 1), -7, 26) * 10) / 10; } });
}
export function sbiadisci(S: Stato) { for (const p in S.ricordi) { const x = S.ricordi[p]!; for (const g in x) { x[g as Gruppo] = x[g as Gruppo]! * 0.99; if (Math.abs(x[g as Gruppo]!) < 0.5) delete x[g as Gruppo]; } if (!Object.keys(x).length || !S.partiti[p]) delete S.ricordi[p]; } }

/* ---------- L'imprevisto prima del voto ---------- */
const IMPREVISTI: [string, string, string][] = [
  ["Un ponte chiuso in piena notte", "A dieci giorni dal voto una crepa blocca un’autostrada. Le code diventano il simbolo di tutto.", "gov-"],
  ["Il dato sul lavoro esce prima del previsto", "I numeri sono migliori di quanto tutti si aspettassero, e arrivano nell’ora dei telegiornali.", "gov+"],
  ["Il confronto in televisione", "Novanta minuti, una domanda sul prezzo del latte. Uno dei due non la sapeva.", "caso"],
  ["Un audio rubato", "Un candidato minore parla male degli elettori della propria città. Il partito lo scarica in un’ora, troppo tardi.", "caso"],
  ["Alluvione nel fine settimana", "Il governo arriva con gli stivali prima delle telecamere. Questa volta gli elettori lo notano.", "gov+"],
  ["Le bollette di marzo", "L’aumento arriva nelle cassette della posta insieme ai volantini elettorali.", "gov-"],
  ["Un appello di trecento sindaci", "Chiedono di voltare pagina. Molti hanno la tessera di chi governa.", "gov-"],
  ["Una crisi internazionale", "Per una settimana si parla solo di quello. Nelle crisi una parte degli elettori si stringe a chi c’è già.", "gov+"],
];
/** Qualche punto si sposta, senza decidere tutto: chi è avanti di molto resta avanti. */
export function imprevisto(S: Stato) {
  const [titolo, testo, tipo] = IMPREVISTI[Math.floor(caso(S) * IMPREVISTI.length)]!, forza = tra(0.045 + Math.abs(campana(S)) * 0.03, 0.03, 0.12), g = S.governo.partiti, su = tipo == "gov+" || (tipo == "caso" && caso(S) < 0.5);
  for (const p of Object.values(S.partiti)) if (g.includes(p.id)) p.spinta += su ? forza : -forza;
  S.coda.push({ t: "avviso", titolo, testo: `${testo} I sondaggi spostano circa ${(forza * 18).toFixed(1).replace(".", ",")} punti ${su ? "verso chi governa" : "verso chi sta all’opposizione"}.` });
}
export const nomeLegge = (id: string) => LEGGI[id]?.nome ?? id;
