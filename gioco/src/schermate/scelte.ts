/* Che cosa c'è da decidere questo mese: le cose che aspettano una risposta e quelle dove potresti muoverti. */
import { ELENCO, LEGGI } from "../contenuti/leggi"; import { cento, ostacolo } from "./parole"; import { VOCI } from "../contenuti/paese"; import { QUESTIONE } from "../contenuti/questioni"; import { PAESI } from "../contenuti/paesi"; import { DOSSIER } from "../contenuti/dossier"; import { NODI, ORDINE, influenze, scarto, valore } from "../motore/rete"; import { accordo, passera } from "../motore/parlamento"; import { nomeChi } from "../motore/agenda"; import { libero, margine } from "../motore/margine"; import { impedimento } from "../motore/leggi"; import { pattiAperti } from "../motore/trattativa"; import { trovate } from "../motore/eredita"; import { vicendaDi } from "../motore/vicende"; import type { Momento, Nodo, Stato, Voce } from "../motore/tipi"; import type { Foglio, Tab } from "./gioco.svelte"; import { COLORE_AGENDA, COLORI, haMappa, TEMI, temaDi } from "./temi";
export interface SceltaMese { k: string; nome: string; testo: string; da: string; colore: string; reg: string; n?: string; foglio?: Foglio }
const min = (t: string) => t[0]!.toLowerCase() + t.slice(1);
export function coloreMomento(S: Stato, m: Momento): string {
  switch (m.t) { case "vicenda": { const v = vicendaDi(S, m.id); return v.ruolo == "campagna" ? COLORI.voto : temaDi(v.nodo).colore; } case "fuori": return temaDi(vicendaDi(S, m.id).nodo).colore; case "elezioni": case "europee": case "regionali": case "referendum": case "spoglio": case "urne": case "candidature": case "versoeuropa": case "campagna": return COLORI.voto; case "formazione": case "squadra": return COLORI.governo; case "manovra": return COLORI.conti; case "fazione": case "congresso": return COLORI.partito; case "tappa": return COLORI.mondo; case "conto": case "ministro": case "minore": return COLORE_AGENDA; case "racconto": return COLORI.rete; case "svolta": return "#26231c"; case "giornale": return COLORI.giornale; default: return COLORI.aula; }
}
/** La vista accesa nella barra mentre si decide: quella a cui la scena appartiene. */
export const vistaMomento = (S: Stato, m: Momento): Tab => (m.t == "vicenda" || m.t == "fuori" ? (haMappa(vicendaDi(S, m.id).nodo) || vicendaDi(S, m.id).ruolo == "campagna" ? "mappa" : "rete") : ["voto", "emendamento", "battaglia", "manovra", "fazione", "congresso"].includes(m.t) ? "aula" : ["formazione", "squadra", "crisi", "patto", "conto", "ministro", "minore", "pagella", "spoglio"].includes(m.t) ? "governo" : m.t == "racconto" ? "capire" : m.t == "tappa" || m.t == "svolta" ? "rete" : "mappa");
function dalMomento(S: Stato, m: Momento): Omit<SceltaMese, "k" | "colore"> {
  const P = (id: string) => S.partiti[id]?.nome ?? "", L = (id: string) => LEGGI[id]?.nome ?? "";
  switch (m.t) {
    case "vicenda": { const v = vicendaDi(S, m.id), t = temaDi(v.nodo); if (v.ruolo == "campagna") return { nome: v.titolo, testo: "campagna elettorale", da: "dalla campagna", reg: t.reg ?? "laz" }; return { nome: t.nome, testo: min(v.titolo), da: t.da, reg: t.reg ?? "laz", n: String(Math.round(valore(S, v.nodo))) }; }
    case "battaglia": return { nome: "In aula", testo: `il governo presenta «${L(m.legge)}»`, da: "dall’aula", reg: "laz" };
    case "fuori": { const v = vicendaDi(S, m.id), t = temaDi(v.nodo); return { nome: t.nome, testo: min(v.titolo), da: t.da, reg: t.reg ?? "laz", n: String(Math.round(valore(S, v.nodo))) }; }
    case "giornale": return { nome: "Il giornale", testo: "le notizie del mese", da: "dal giornale", reg: "laz" };
    case "voto": return { nome: m.voto.ramo == "camera" ? "Alla Camera" : "Al Senato", testo: `si vota «${L(m.legge)}»`, da: "dal voto in aula", reg: "laz" };
    case "emendamento": return { nome: "Emendamento", testo: `su «${L(m.legge)}»`, da: "dall’emendamento", reg: "laz" };
    case "manovra": return { nome: "Manovra", testo: "si decide chi paga e chi riceve", da: "dalla manovra", reg: "laz" };
    case "campagna": return { nome: "Campagna", testo: "tema, tono e collegi", da: "dalla campagna", reg: "laz" };
    case "candidature": return { nome: "Regionali", testo: "chi candidate e dove metti la faccia", da: "dalle candidature", reg: S.tornata?.regioni[0] ?? "laz" };
    case "regionali": return { nome: "Regionali", testo: "si contano i voti", da: "dallo spoglio", reg: m.r.regioni[0] ?? "laz" };
    case "versoeuropa": return { nome: "Europee", testo: "linea e capolista", da: "dalle europee", reg: "laz" }; case "europee": return { nome: "Europee", testo: "si contano i voti", da: "dallo spoglio", reg: "laz" };
    case "elezioni": return { nome: "Elezioni", testo: "la notte dello spoglio", da: "dallo spoglio", reg: "laz" }; case "referendum": return { nome: "Referendum", testo: `«${L(m.legge)}»`, da: "dal referendum", reg: "laz" };
    case "formazione": return { nome: "Quirinale", testo: "serve una maggioranza", da: "dal Quirinale", reg: "laz" }; case "squadra": return { nome: "Il tuo governo", testo: "scegli i ministri", da: "dai ministri", reg: "laz" };
    case "crisi": return { nome: "Crisi", testo: `ultimatum di ${P(m.partito)}`, da: "dalla crisi", reg: "laz" }; case "patto": return { nome: "Patto di governo", testo: `${P(m.p)} presenta il conto`, da: "dal patto", reg: "laz" };
    case "ministro": return { nome: S.ministri[m.area]?.nome ?? "Un ministro", testo: m.tipo == "dimissioni" ? "vuole lasciare il governo" : "ti attacca in un’intervista", da: "dal ministro", reg: "laz" }; case "minore": return { nome: "Una questione minore", testo: min(QUESTIONE[m.id]!.t), da: "dalla questione", reg: "laz" };
    case "conto": return { nome: "Il conto", testo: `${nomeChi(S, m.chi)} vuole indietro un favore`, da: "dal conto", reg: "laz" };
    case "fazione": return { nome: "Il tuo partito", testo: `${m.nome} chiede una risposta`, da: "dal partito", reg: "laz" }; case "congresso": return { nome: "Congresso", testo: "il partito vuole contarsi", da: "dal congresso", reg: "laz" };
    case "tappa": return { nome: DOSSIER[m.d].titolo, testo: "la situazione cambia", da: "dagli esteri", reg: "laz" }; case "svolta": return { nome: "La Repubblica", testo: min(m.nome), da: "da qui", reg: "laz" };
    case "racconto": return { nome: "La tua storia", testo: m.c.titolo, da: "dalla storia", reg: "laz" }; case "pagella": return { nome: "Pagella", testo: "un anno di lavoro", da: "dalla pagella", reg: "laz" };
    case "urne": return { nome: PAESI[m.r.id]!.nome, testo: "si contano i voti", da: "dagli esteri", reg: "laz" };
    case "spoglio": return { nome: "Si vota", testo: min(m.conte[0]?.titolo ?? "si contano i voti"), da: "dal voto", reg: "laz" }; case "avviso": return { nome: "Avviso", testo: min(m.titolo), da: "da qui", reg: "laz" };
  }
}
export const allarmi = (S: Stato) => { const f = influenze(S); return ORDINE.filter((k) => NODI[k].famiglia != "gruppo" && NODI[k].bene != 0).map((k) => ({ k, v: scarto(S, k) * NODI[k].bene })).filter((x) => x.v < -3).sort((a, b) => a.v * (1 + f[a.k] * 0.3) - b.v * (1 + f[b.k] * 0.3)); };
const FASI: Record<string, string> = { cantiere: "in preparazione", commissione: "in commissione", camera: "alla Camera", senato: "al Senato", camera2: "di nuovo alla Camera", senato2: "di nuovo al Senato", referendum: "verso il referendum" };
/** Momenti con un risultato dentro: finché non sono passati, quello che viene dopo resta coperto. */
const SVELA = new Set<Momento["t"]>(["voto", "elezioni", "europee", "regionali", "referendum", "spoglio", "urne", "campagna"]);
export const coperto = (S: Stato) => S.coda.some((m) => SVELA.has(m.t));
/** Ciò che chiede una risposta, nell'ordine in cui la chiede. */
export function daDecidere(S: Stato): SceltaMese[] { const i = S.coda.findIndex((m) => SVELA.has(m.t)); return (i < 0 ? S.coda : S.coda.slice(0, i + 1)).map((m, i) => ({ k: "m" + i, colore: coloreMomento(S, m), ...dalMomento(S, m) })); }
/** Le scelte vere: leggere il giornale non lo è. */
export const quanteScelte = (S: Stato) => { const i = S.coda.findIndex((m) => SVELA.has(m.t)); return (i < 0 ? S.coda : S.coda.slice(0, i)).filter((m) => m.t != "giornale" && m.t != "racconto" && m.t != "pagella" && m.t != "avviso").length; };
/** Dove puoi muoverti se vuoi: leggi da chiudere, promesse, alleati, problemi con le risposte possibili. */
export function doveMuoversi(S: Stato, max = 4): SceltaMese[] {
  const o: SceltaMese[] = [], io = S.partiti[S.io.partito]!, gov = S.ruolo == "governo";
  for (const it of S.iter.filter((i) => i.autore == "io").slice(0, 2)) {
    const p = cento(passera(S, it)), m = it.fase == "cantiere" ? ostacolo(S, it) : "";
    o.push({ k: "l" + it.legge, nome: LEGGI[it.legge]!.nome, testo: it.fase == "cantiere" ? (m ? `${m}, oggi passa al ${p}%` : `è pronta, oggi passa al ${p}%`) : it.fase == "referendum" ? "verso il referendum" : `${FASI[it.fase]}, oggi passa al ${p}%`, da: "", colore: COLORI.aula, reg: "laz", n: it.fase == "referendum" ? undefined : p + "%", foglio: { t: "legge", id: it.legge, abroga: it.abroga } });
  }
  if (gov) for (const x of pattiAperti(S).filter((x) => x.tipo == "fai" && x.entro - S.mese <= 10 && !S.iter.some((i) => i.legge == x.legge)).slice(0, 1)) o.push({ k: "p" + x.legge, nome: LEGGI[x.legge]!.nome, testo: `promessa a ${S.partiti[x.p]?.nome ?? "un alleato"}, ${x.entro - S.mese < 2 ? "scade ora" : `${x.entro - S.mese} mesi rimasti`}`, da: "", colore: COLORI.governo, reg: "ven", foglio: { t: "legge", id: x.legge } });
  const attesa = gov ? margine(S).chieste.filter((c) => !c.esito) : [];
  if (attesa.length && (S.mese % 12 < 3 || S.mese - S.governo.dal < 3)) o.push({ k: "margine", nome: "I soldi dell’anno", testo: `${libero(S).toFixed(1).replace(".", ",")} miliardi da spendere, li chiedono in ${attesa.length == 1 ? "uno" : attesa.length == 2 ? "due" : "tre"}`, da: "", colore: COLORI.governo, reg: "laz", foglio: { t: "margine" } });
  const freddo = Object.values(S.partiti).filter((p) => p != io && (gov ? S.governo.partiti.includes(p.id) : p.polo && p.polo == io.polo) && p.fiducia < 38 && p.camera > 4).sort((a, b) => a.fiducia - b.fiducia)[0];
  if (freddo) o.push({ k: "a" + freddo.id, nome: freddo.nome, testo: `è scontento, il rapporto è a ${Math.round(freddo.fiducia)}`, da: "", colore: COLORI.governo, reg: "lom", foglio: { t: "coalizione" } });
  const tutti = allarmi(S).filter((a) => NODI[a.k].famiglia != "potere" && (NODI[a.k].famiglia != "mondo" || a.v < -14)).sort((a, b) => +(NODI[b.k].famiglia == "paese") - +(NODI[a.k].famiglia == "paese")), ris = (k: string) => ELENCO.filter((L) => (L.effetti[k as Voce] ?? 0) > 2 && accordo(io, L, { forza: "piena", resto: 1 }) > 0.4 && !impedimento(S, L.id)).length;
  for (const a of tutti.slice(0, Math.max(1, max - o.length))) { const t = temaDi(a.k), v = Math.round(valore(S, a.k)), n = NODI[a.k].famiglia == "paese" ? ris(a.k) : 0; o.push({ k: "n" + a.k, nome: t.nome, testo: `${NODI[a.k].bene > 0 ? "in peggioramento" : "in aumento"}${n ? `, ${n == 1 ? "una risposta vicina" : `${n} risposte vicine`} alle tue idee` : ""}`, da: t.da, colore: t.colore, reg: TEMI[a.k as Voce]?.reg ?? "laz", n: a.k == "spread" ? String(Math.round(S.conti.spread)) : String(v), foglio: { t: "nodo", id: a.k as Nodo } }); }
  /* nei mesi tranquilli: i temi che stanno peggio, prima quelli che avete promesso di curare */
  if (o.length < max) for (const x of (Object.keys(VOCI) as Voce[]).filter((k) => !o.some((y) => y.k == "n" + k)).map((k) => ({ k, v: S.voci[k] - (S.obiettivi.some((y) => y.voce == k) ? 12 : 0) - (io.temi.includes(k) ? 6 : 0) })).sort((a, b) => a.v - b.v).slice(0, max - o.length - (S.usati["guida:trovate"] || o.length ? 0 : 1))) { const t = temaDi(x.k), n = ris(x.k); o.push({ k: "n" + x.k, nome: t.nome, testo: `${S.obiettivi.some((y) => y.voce == x.k) ? "è un tuo obiettivo" : io.temi.includes(x.k) ? "è un vostro tema" : "è tra i problemi più seri"}${n ? `, ${n == 1 ? "una risposta vicina" : `${n} risposte vicine`} alle tue idee` : ""}`, da: t.da, colore: t.colore, reg: TEMI[x.k]?.reg ?? "laz", n: String(Math.round(S.voci[x.k])), foglio: { t: "nodo", id: x.k } }); }
  if (o.length < max && !S.usati["guida:trovate"]) { const x = trovate(S).filter((x) => x.vicina < -0.8)[0]; if (x) o.push({ k: "t" + x.id, nome: x.nome, testo: "l’hai trovata in vigore ed è lontana dalle tue idee", da: "", colore: COLORI.aula, reg: "cam", foglio: x.reale ? { t: "vecchia", id: x.id } : { t: "legge", id: x.id } }); }
  return o.slice(0, Math.max(max, 1));
}
