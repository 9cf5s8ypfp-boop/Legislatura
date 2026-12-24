/* Che cosa c'è da decidere questo mese: le cose che aspettano una risposta e quelle dove potresti muoverti. */
import { LEGGI } from "../contenuti/leggi"; import { DOSSIER } from "../contenuti/dossier"; import { NODI, ORDINE, influenze, scarto, valore } from "../motore/rete"; import { passera } from "../motore/parlamento"; import { vicendaDi } from "../motore/vicende"; import type { Momento, Nodo, Stato, Voce } from "../motore/tipi"; import type { Foglio } from "./gioco.svelte"; import { COLORI, TEMI, temaDi, temaLegge } from "./temi";
export interface SceltaMese { k: string; nome: string; testo: string; da: string; colore: string; reg: string; n?: string; foglio?: Foglio }
const min = (t: string) => t[0]!.toLowerCase() + t.slice(1);
export function coloreMomento(S: Stato, m: Momento): string {
  switch (m.t) { case "vicenda": return temaDi(vicendaDi(S, m.id).nodo).colore; case "elezioni": case "europee": case "regionali": case "referendum": case "spoglio": case "candidature": case "versoeuropa": case "campagna": return COLORI.voto; case "formazione": case "squadra": return COLORI.governo; case "manovra": return COLORI.conti; case "fazione": case "congresso": return COLORI.partito; case "tappa": return COLORI.mondo; case "racconto": return COLORI.rete; case "svolta": return "#26231c"; case "giornale": return COLORI.giornale; default: return COLORI.aula; }
}
function dalMomento(S: Stato, m: Momento): Omit<SceltaMese, "k" | "colore"> {
  const P = (id: string) => S.partiti[id]?.nome ?? "", L = (id: string) => LEGGI[id]?.nome ?? "";
  switch (m.t) {
    case "vicenda": { const v = vicendaDi(S, m.id), t = temaDi(v.nodo); return { nome: t.nome, testo: min(v.titolo), da: t.da, reg: t.reg ?? "laz", n: String(Math.round(valore(S, v.nodo))) }; }
    case "giornale": return { nome: "Il giornale", testo: m.numero[0]?.titolo ? min(m.numero[0].titolo) : "le notizie del mese", da: "dal giornale", reg: "laz" };
    case "voto": return { nome: m.voto.ramo == "camera" ? "Camera" : "Senato", testo: `«${L(m.legge)}», ${m.voto.passa ? "approvata" : "respinta"}`, da: "dal voto in aula", reg: "laz", n: String(m.voto.si) };
    case "emendamento": return { nome: "Emendamento", testo: `su «${L(m.legge)}»`, da: "dall’emendamento", reg: "laz" };
    case "manovra": return { nome: "Manovra", testo: "si decide chi paga e chi riceve", da: "dalla manovra", reg: "laz" };
    case "campagna": return { nome: "Campagna elettorale", testo: "tema, tono e collegi", da: "dalla campagna", reg: "laz" };
    case "candidature": return { nome: "Regionali", testo: "chi candidate e dove metti la faccia", da: "dalle candidature", reg: S.tornata?.regioni[0] ?? "laz" };
    case "regionali": return { nome: "Regionali", testo: "si contano i voti", da: "dallo spoglio", reg: m.r.regioni[0] ?? "laz" };
    case "versoeuropa": return { nome: "Europee", testo: "linea e capolista", da: "dalle europee", reg: "laz" }; case "europee": return { nome: "Europee", testo: "si contano i voti", da: "dallo spoglio", reg: "laz" };
    case "elezioni": return { nome: "Elezioni", testo: "la notte dello spoglio", da: "dallo spoglio", reg: "laz" }; case "referendum": return { nome: "Referendum", testo: `«${L(m.legge)}»`, da: "dal referendum", reg: "laz" };
    case "formazione": return { nome: "Quirinale", testo: "serve una maggioranza", da: "dal Quirinale", reg: "laz" }; case "squadra": return { nome: "Il tuo governo", testo: "scegli i ministri", da: "dai ministri", reg: "laz" };
    case "crisi": return { nome: "Crisi", testo: `ultimatum di ${P(m.partito)}`, da: "dalla crisi", reg: "laz" }; case "patto": return { nome: "Patto di governo", testo: `${P(m.p)} presenta il conto`, da: "dal patto", reg: "laz" };
    case "fazione": return { nome: "Il tuo partito", testo: `${m.nome} chiede una risposta`, da: "dal partito", reg: "laz" }; case "congresso": return { nome: "Congresso", testo: "il partito vuole contarsi", da: "dal congresso", reg: "laz" };
    case "tappa": return { nome: DOSSIER[m.d].titolo, testo: "la situazione cambia", da: "dagli esteri", reg: "laz" }; case "svolta": return { nome: "La Repubblica", testo: min(m.nome), da: "da qui", reg: "laz" };
    case "racconto": return { nome: "La tua storia", testo: m.c.titolo, da: "dalla storia", reg: "laz" }; case "pagella": return { nome: "Pagella", testo: "un anno di lavoro", da: "dalla pagella", reg: "laz" };
    case "spoglio": return { nome: "Si vota", testo: min(m.conte[0]?.titolo ?? "si contano i voti"), da: "dal voto", reg: "laz" }; case "avviso": return { nome: "Avviso", testo: min(m.titolo), da: "da qui", reg: "laz" };
  }
}
export const allarmi = (S: Stato) => { const f = influenze(S); return ORDINE.filter((k) => NODI[k].famiglia != "gruppo" && NODI[k].bene != 0).map((k) => ({ k, v: scarto(S, k) * NODI[k].bene })).filter((x) => x.v < -3).sort((a, b) => a.v * (1 + f[a.k] * 0.3) - b.v * (1 + f[b.k] * 0.3)); };
const FASI: Record<string, string> = { cantiere: "in preparazione", commissione: "in commissione", camera: "alla Camera", senato: "al Senato", camera2: "di nuovo alla Camera", senato2: "di nuovo al Senato", referendum: "verso il referendum" };
/** Ciò che chiede una risposta, nell'ordine in cui la chiede. */
export const daDecidere = (S: Stato): SceltaMese[] => S.coda.map((m, i) => ({ k: "m" + i, colore: coloreMomento(S, m), ...dalMomento(S, m) }));
/** Dove puoi muoverti se vuoi: le tue leggi e i problemi che peggiorano. */
export function doveMuoversi(S: Stato, max = 4): SceltaMese[] {
  const o: SceltaMese[] = [];
  for (const it of S.iter.filter((i) => i.autore == "io")) { const t = temaLegge(it.legge), p = Math.round(passera(S, it) * 100); o.push({ k: "l" + it.legge, nome: LEGGI[it.legge]!.nome, testo: `${FASI[it.fase]}${it.fase == "referendum" ? "" : `, oggi passa al ${p}%`}`, da: "", colore: COLORI.aula, reg: "laz", n: it.fase == "referendum" ? undefined : p + "%", foglio: { t: "legge", id: it.legge, abroga: it.abroga } }); void t; }
  for (const a of allarmi(S).slice(0, Math.max(2, max - o.length))) { const t = temaDi(a.k), v = Math.round(valore(S, a.k)); o.push({ k: "n" + a.k, nome: t.nome, testo: `${NODI[a.k].bene > 0 ? "a" : "salita a"} ${v}, di norma ${Math.round(NODI[a.k].riposo)}`, da: t.da, colore: t.colore, reg: TEMI[a.k as Voce]?.reg ?? "laz", n: String(v), foglio: { t: "nodo", id: a.k as Nodo } }); }
  return o.slice(0, Math.max(max, 1));
}
