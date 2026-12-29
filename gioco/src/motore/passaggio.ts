/* Cambiare partito a partita in corso. Il mondo resta com'è: il partito lasciato continua da solo, quello nuovo si prende con i voti, i seggi, i guai e gli alleati che ha oggi. */
import { tra } from "./caso";
import { contro, controIniziale, lim } from "./contro";
import { intenzioni } from "./elezioni";
import { iniziaFazioni } from "./fazioni";
import { manovraAltrui } from "./manovra";
import { distanza, haMaggioranza } from "./parlamento";
import { camereSciolte, nota } from "./politica";
import { imposta } from "./svolte";
import type { Momento, Partito, Stato } from "./tipi";

export type Posto = "guida" | "alleato" | "fuori" | "senza";
/** Che posto occuperesti guidando quel partito. */
export const postoDi = (S: Stato, p: Partito): Posto => (guida(S, p) ? "guida" : S.governo.partiti.includes(p.id) ? "alleato" : p.camera + p.senato > 0 ? "fuori" : "senza");
const guida = (S: Stato, p: Partito) => !S.governo.tecnico && S.governo.partiti.includes(p.id) && p.leader == S.governo.premier;
export const POSTI: Record<Posto, string> = { guida: "guida il governo", alleato: "è nel governo", fuori: "è all’opposizione", senza: "non ha eletti" };
/** I partiti tra cui si può scegliere, dal più votato oggi. */
export const partitiGuidabili = (S: Stato): { p: Partito; voti: number; posto: Posto }[] => { const q = intenzioni(S); return Object.values(S.partiti).filter((p) => p.id != S.io.partito).map((p) => ({ p, voti: q[p.id] ?? 0, posto: postoDi(S, p) })).sort((a, b) => b.voti - a.voti); };

/* Questi momenti aspettano la risposta di chi guidava il vecchio partito: con un altro partito non hanno più senso. */
const SUOI = new Set<Momento["t"]>(["battaglia", "fuori", "squadra", "minore", "ministro", "voto", "emendamento", "crisi", "congresso", "patto", "conto", "fazione", "manovra", "pagella"]);
const RIPOSI = ["vertice:", "visita:", "tratta:", "prep:", "aiuto:", "fazione:", "col:", "posto:", "adesione:", "negato:", "divide:"];

export function cambiaPartito(S: Stato, id: string): string {
  const da = S.partiti[S.io.partito], a = S.partiti[id]; if (!a || !da || a == da) return "";
  const eraCapo = S.ruolo == "governo", ora = guida(S, a), eraDentro = S.governo.partiti.includes(da.id), q = intenzioni(S);
  /* chi se ne va lascia il partito com'era: se torna, ritrova le stesse correnti e la stessa forza */
  (S.lasciati ??= {})[da.id] = { leadership: S.io.leadership, fazioni: S.fazioni, puro: S.peso?.puro, voce: S.contro?.voce, credito: S.contro?.credito, coalizione: S.coalizione };
  /* le leggi del governo restano del governo, chiunque lo guidi da qui in poi */
  if (eraCapo) { S.iter = S.iter.filter((i) => i.fase != "cantiere"); for (const i of S.iter) if (i.autore == "io") { i.autore = "governo"; i.delega = undefined; if (i.emendamento) i.emendamento = undefined; } }
  else { for (const i of S.iter) if (i.autore == "io" && i.fase != "cantiere") nota(S, `La proposta di ${da.nome} si ferma in Parlamento.`); S.iter = S.iter.filter((i) => i.autore != "io"); }
  for (const v of S.vigore) if (v.autore == "io") v.autore = "governo";
  if (ora) { for (const i of S.iter) if (i.autore == "governo") i.autore = "io"; for (const v of S.vigore) if (v.autore == "governo" && v.gov == S.governo.nome && v.dal >= S.governo.dal) v.autore = "io"; }
  /* chi sosteneva il governo da fuori continua a farlo: se i suoi voti sono decisivi entra nella maggioranza */
  const reggeva = !!S.peso?.appoggio && !eraDentro; if (reggeva && !haMaggioranza(S, S.governo.partiti) && id != da.id) S.governo.partiti.push(da.id);
  const voto = S.coda.find((m) => m.t == "manovra"), prima = S.lasciati[id]; S.io = { partito: id, nome: a.leader, leadership: prima?.leadership ?? tra(48 + (a.unita - 60) * 0.3, 38, 62) }; S.ruolo = ora ? "governo" : "opposizione";
  /* quello che c'è da decidere ora riguarda un altro partito */
  S.coda = S.coda.filter((m) => !(m.t == "manovra" && ora) && !SUOI.has(m.t) && !(m.t == "piano" && ora) && !(m.t == "vicenda" && eraCapo != ora && !camereSciolte(S) && S.scadenza - S.mese > 3)); for (const m of S.coda) if (m.t == "avviso") delete m.bivio;
  if (voto && !S.manovra) { if (ora) S.coda.push({ t: "manovra" }); else manovraAltrui(S); }
  if (ora) { delete S.governo.piano; delete S.governo.toglie; delete S.governo.programma; }
  /* rapporti, promesse e favori erano personali: si riparte dalle idee e da chi sta con chi */
  for (const p of Object.values(S.partiti)) { p.ultimatum = undefined; p.richiesta = undefined; if (p != a) p.fiducia = tra(66 - distanza(p.pos, a.pos) * 5 + (p.polo && p.polo == a.polo ? 10 : -8) + (S.governo.partiti.includes(p.id) && S.governo.partiti.includes(id) ? 8 : 0), 8, 78); }
  S.favori = []; S.patti = []; S.programma = []; S.compatti = []; S.tentativi = []; delete S.tavolo; delete S.riserve; delete S.margine; delete S.fermo; delete S.campagnaEuropea; if (S.tornata) S.tornata.impegno = undefined;
  if (prima?.coalizione) S.coalizione = prima.coalizione; else if (!a.polo || a.polo != da.polo) S.coalizione = undefined; S.peso = { puro: prima?.puro ?? 62 };
  const C = contro(S), n = controIniziale(), fama = q[id] ?? 0; Object.assign(C, { voce: lim(prima?.voce ?? n.voce + tra(fama - 5, -8, 22) * 0.8), credito: lim(prima?.credito ?? n.credito + tra(fama - 5, -8, 22) * 0.7), ombra: {}, linee: {}, ragioni: [], inchiesta: undefined, vetrina: undefined, comune: undefined }); delete C.crepe[id];
  for (const k of Object.keys(S.usati)) if (RIPOSI.some((r) => k.startsWith(r)) || k == "congresso") delete S.usati[k];
  if (prima?.fazioni) S.fazioni = prima.fazioni; else iniziaFazioni(S); delete S.lasciati[id];
  imposta(S, q); /* cambiare chi guida il partito non sposta un voto */
  nota(S, `Ora guidi ${a.nome}. ${da.nome} continua con ${da.leader}.`);
  return `Ora guidi ${a.nome}, che ${POSTI[postoDi(S, a)]}.`;
}
