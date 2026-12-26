/* Il referendum per cancellare una legge, articolo 75 della Costituzione: 500 mila firme in tre mesi (o cinque Regioni), il giudizio della Corte, una campagna, la metà degli elettori alle urne.
   Il calendario è quello della legge 352 del 1970: si deposita entro settembre, la Corte decide a febbraio, si vota tra aprile e giugno. */
import { LEGGI } from "../contenuti/leggi";
import { EREDITATE, EREDITA_ID } from "../contenuti/leggi/ereditate";
import { GRUPPI, POTERI } from "../contenuti/paese";
import { soci, usa } from "./agenda";
import { campana, caso, somma, tra } from "./caso";
import { alleatiLoro, crepa, muovi, regioniMie } from "./contro";
import { affluenza } from "./elezioni";
import { sorte } from "./eredita";
import { nuovoIter } from "./iter";
import { entraInVigore, gradimento } from "./leggi";
import { vantaggio } from "./ordine";
import { accordo, consenso, vicinanza } from "./parlamento";
import { esce, fatto, media, nota, ricordaTutti } from "./politica";
import { spingi } from "./rete";
import { socioMinore } from "./ruolo";
import type { Gruppo, Partito, Potere, Quesito, Stato, TonoQuesito } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const, lim = (v: number) => tra(v, 2, 98);
/** Le firme si raccolgono in tre mesi, poi il tempo è scaduto. */
export const MESI_FIRME = 3;
const nelMese = (m: number) => ((m % 12) + 12) % 12;
/** Il febbraio in cui la Corte decide, se il deposito avviene in quel mese. Da ottobre a dicembre non si deposita: si slitta di un anno. */
export const giudizioDa = (deposito: number) => { const m = nelMese(deposito), gennaio = deposito - m; return gennaio + (m > 8 ? 25 : 13); };
export const votoDa = (deposito: number) => giudizioDa(deposito) + 4;

/* ---------- Quali leggi ---------- */
export interface Bersaglio { id: string; reale: boolean; nome: string; cosa: string; gov: string; anno?: number; /** quanto il Paese la vorrebbe via: sopra zero la cancellerebbe volentieri */ voglia: number; /** quanto è vicina alle idee di chi gioca */ mia: number; /** quanto è facile che la Corte dica sì */ corte: number; no?: string }
const probCorte = (taglia: number, vuoto: boolean) => tra([0.9, 0.88, 0.72, 0.5][taglia]! - (vuoto ? 0.25 : 0), 0.2, 0.95);
/** Leggi vere su cui la risposta c'è già: i no della Corte costituzionale e i trattati. */
const ESCLUSE: Record<string, string> = {
  fornero: "La Corte ha già detto no nel 2015: tocca i conti dello Stato", calderoli: "La Corte ha già detto no nel 2025: il voto riguarderebbe l’autonomia in sé, non una legge",
  l194: "La Corte ha già detto no nel 1997: toglierebbe una tutela minima voluta dalla Costituzione", albania: "Ratifica un trattato internazionale: l’articolo 75 la esclude",
};
/** Tutte le leggi in vigore che non sono tue, dalla più impopolare. Quelle che la Costituzione esclude restano in elenco, con il perché. */
export function bersagli(S: Stato): Bersaglio[] {
  const io = S.partiti[S.io.partito]!, o: Bersaglio[] = [];
  for (const v of S.vigore) {
    if (v.autore == "io" || v.legge.startsWith("no_")) continue; const L = LEGGI[v.legge]!;
    o.push({ id: L.id, reale: false, nome: L.nome, cosa: L.cosa, gov: v.gov ?? "precedente", voglia: -gradimento(L), mia: accordo(io, L, piena), corte: probCorte(L.taglia, !!L.poteri && L.taglia > 1), no: L.costituzionale ? "È nella Costituzione: il referendum abrogativo vale solo per le leggi ordinarie" : L.area == "conti" ? "Le leggi di bilancio e sulle tasse sono escluse dall’articolo 75" : L.sistema ? "Senza legge elettorale non si potrebbe votare: la Corte non lo ammette" : L.svolta ? "Le garanzie si difendono in altro modo: questa norma ha rango speciale" : undefined });
  }
  for (const e of EREDITATE) if (sorte(S, e).s == "vigore") { const L = LEGGI["no_" + e.id]; o.push({ id: "no_" + e.id, reale: true, nome: e.nome, cosa: e.cosa, gov: e.gov, anno: e.anno, voglia: L ? gradimento(L) : 0, mia: vicinanza(io.pos, e.assi), corte: probCorte(L?.taglia ?? 2, false), no: ESCLUSE[e.id] ?? (e.area == "conti" ? "Le leggi di bilancio e sulle tasse sono escluse dall’articolo 75" : !L ? "Cancellarla e basta lascerebbe un vuoto: serve una legge che la sostituisca" : undefined) }); }
  for (const b of o) { const d = S.usati["quesito:" + b.id]; if (!b.no && d !== undefined && S.mese - d < 60) b.no = `Gli elettori si sono già espressi: di nuovo tra ${Math.ceil((60 - (S.mese - d)) / 12)} anni`; }
  return o.sort((a, b) => (a.no ? 1 : 0) - (b.no ? 1 : 0) || b.voglia * 1.2 - b.mia * 0.5 - (a.voglia * 1.2 - a.mia * 0.5));
}
export const nomeQuesito = (q: { legge: string; reale?: boolean }) => (q.reale ? EREDITA_ID[q.legge.slice(3)]!.nome : LEGGI[q.legge]!.nome);
/** Quanto un partito vuole cancellare quella legge. */
export const vuoleVia = (p: Partito, b: { id: string; reale: boolean }) => { const L = LEGGI[b.id]; return L ? accordo(p, L, piena) * (b.reale ? 1 : -1) : 0; };

/* ---------- Chi raccoglie le firme con te ---------- */
export interface Mano { id: string; nome: string; perche: string; prezzo: string; punti: number; no?: string }
export function mani(S: Stato, b: Bersaglio): Mano[] {
  const io = S.partiti[S.io.partito]!, L = LEGGI[b.id]!, segno = b.reale ? 1 : -1, o: Mano[] = [];
  for (const p of Object.values(S.partiti)) { if (p == io || p.base < 0.7 || S.governo.partiti.includes(p.id)) continue; const v = vuoleVia(p, b); if (v < 0.4) continue; o.push({ id: p.id, nome: p.nome, perche: v > 2 ? "È anche una sua battaglia" : "Vuole cancellarla anche lui", prezzo: "Metà del merito sarà suo", punti: Math.round(tra(5 + p.base * 0.55, 5, 13)), no: p.fiducia < 30 ? "Non si fida di te" : undefined }); }
  for (const [k, g] of [["sindacati", ["ope", "pub"]], ["movimenti", ["gio"]], ["chiesa", ["pen"]]] as [Potere, Gruppo[]][]) { const v = somma(g.map((x) => (L.gruppi[x] ?? 0) * segno)) + (L.poteri?.[k] ?? 0) * 0.4 * segno; if (v > 0.8) o.push({ id: k, nome: POTERI[k].nome, perche: "Hanno sedi e volontari ovunque", prezzo: "Vorranno indietro il favore", punti: k == "sindacati" ? 13 : 9, no: S.poteri[k] < 42 ? `Serve un rapporto di 42, ora è ${Math.round(S.poteri[k])}` : undefined }); }
  const R = regioniMie(S).length; if (R) o.push({ id: "regioni", nome: "Cinque Regioni", perche: "Bastano cinque Consigli regionali, senza firme", prezzo: "Fiducia −2 con gli alleati che le guidano con te", punti: 100, no: R < 5 ? `Ne governate ${R}` : undefined });
  return o.sort((a, b) => (a.no ? 1 : 0) - (b.no ? 1 : 0) || b.punti - a.punti);
}
/** Le firme di un mese, su cento. */
export function firmeAlMese(S: Stato, b: Bersaglio, aiuti: string[]): number { const io = S.partiti[S.io.partito]!; return tra(11 + Math.min(13, io.base * 0.8) + (io.unita - 60) * 0.06 + tra(b.voglia * 5, -6, 9) + ((S.contro?.voce ?? 34) - 34) * 0.1 + somma(mani(S, b).filter((m) => aiuti.includes(m.id) && m.id != "regioni").map((m) => m.punti)) * 0.72, 4, 60); }
export const MIGLIAIA = 5; /* un punto sono cinquemila firme */
/** Chi sta al governo e raccoglie firme contro una sua legge lo mette in crisi. */
export function colpoAlleato(S: Stato, b: Bersaglio): number { if (!socioMinore(S)) return 0; const v = b.reale ? vicinanza(media(S, S.governo.partiti), EREDITA_ID[b.id.slice(3)]!.assi) : S.vigore.find((x) => x.legge == b.id)?.gov == S.governo.nome ? 5 : 2; return v > 3 ? 22 : v > 0.3 ? 13 : 4; }
/** Perché oggi non si può cominciare. */
export function impedito(S: Stato): string | undefined {
  if (S.firme) return S.firme.di == S.io.partito ? "Hai già un referendum in corso" : "C’è già una raccolta in corso, di un altro partito";
  if (S.ruolo == "governo") return "Guidi il governo: per cancellare una legge ti basta il Parlamento";
  if (S.ordine?.livello == 0) return "In questo Paese non si vota più liberamente"; if (S.scadenza - S.mese < 12) return "Nell’ultimo anno prima delle elezioni la legge non lo permette";
  const d = S.usati.firme; if (d !== undefined && S.mese - d < 14) return `Di nuovo tra ${14 - (S.mese - d)} mesi`; return bersagli(S).some((b) => !b.no) ? undefined : "Nessuna legge in vigore si può sottoporre a referendum";
}
export function lancia(S: Stato, id: string, aiuti: string[] = []): string {
  const b = bersagli(S).find((x) => x.id == id); if (!b || b.no || impedito(S)) return ""; const ok = mani(S, b).filter((m) => aiuti.includes(m.id) && !m.no).slice(0, 3), r = usa(S, "leggi"); if (!r) return "Questo mese non hai più tempo";
  const io = S.partiti[S.io.partito]!, colpo = colpoAlleato(S, b), capo = S.partiti[S.governo.partiti[0]!]; S.usati.firme = S.mese; S.firme = { legge: id, reale: b.reale, punti: 0, di: io.id, aiuti: ok.map((m) => m.id), dal: S.mese, fase: "firme", passo: firmeAlMese(S, b, ok.map((m) => m.id)) * (0.6 + r * 0.4) };
  for (const m of ok) if (POTERI[m.id as Potere]) S.favori.push({ chi: m.id, verso: -1, dal: S.mese, per: `le firme contro «${b.nome}»` }); else if (m.id == "regioni") { S.firme.punti = 100; for (const p of soci(S)) p.fiducia = lim(p.fiducia - 2); } else S.partiti[m.id]!.fiducia = lim(S.partiti[m.id]!.fiducia + 4);
  muovi(S, 6, 1); fatto(S, "firme_mie", 7, { io: io.leader, p: io.nome, legge: b.nome, con: ok.length ? ok.map((m) => m.nome).join(", ").replace(/, ([^,]*)$/, " e $1") : "nessuno" }); nota(S, `Comincia la raccolta di firme contro «${b.nome}».`);
  if (colpo && capo) { capo.fiducia = lim(capo.fiducia - colpo); if (colpo > 12) { fatto(S, "firme_alleato", 9, { io: io.leader, capo: capo.leader, legge: b.nome, gov: S.governo.nome }); if (capo.fiducia < 24) { esce(S, io.id); return `${capo.leader} non aspetta la fine della conferenza stampa: siete fuori dal governo.`; } return `Le firme partono. ${capo.leader} parla di tradimento: la crisi è a un passo.`; } }
  return ok.some((m) => m.id == "regioni") ? "Cinque Consigli regionali votano la richiesta. Adesso tocca alla Corte." : "I banchetti sono nelle piazze. Avete tre mesi.";
}
/** Un mese in più di volontari, moduli e firme online. */
export const banchetti = (S: Stato): string | undefined => (S.firme?.di != S.io.partito || S.firme.fase != "firme" ? "Nessuna raccolta in corso" : S.usati.banchetti == S.mese ? "Già fatto, per questo mese" : undefined);
export function spingiFirme(S: Stato): string { if (banchetti(S)) return ""; const r = usa(S, "incontri"); if (!r) return "Questo mese non hai più tempo"; S.usati.banchetti = S.mese; const n = 14 * r; S.firme!.punti += n; muovi(S, 2, 0); return `${Math.round(n * MIGLIAIA)} mila firme in più.`; }

/* ---------- Ogni mese ---------- */
export function muoviFirme(S: Stato) {
  const q = S.firme; if (!q) return; const mio = q.di == S.io.partito, nome = nomeQuesito(q); q.dal ??= S.mese; q.fase ??= "firme"; const p = S.partiti[q.di];
  /* se il Parlamento cambia o cancella la legge, il referendum non serve più: chi lo ha chiesto ha già vinto */
  const viva = q.reale ? sorte(S, EREDITA_ID[q.legge.slice(3)]!).s == "vigore" : S.vigore.some((v) => v.legge == q.legge); if (!viva || !p) { S.firme = null; if (p && !viva) { p.spinta += 0.02; if (mio) muovi(S, 2, 5); fatto(S, "firme_inutili", 6, { p: p.nome, legge: nome }); nota(S, `Niente referendum su «${nome}»: la legge non c’è più.`); } return; }
  if (q.fase == "firme") {
    if (q.punti < 100) q.punti += (q.passo ?? 24) + campana(S) * 3;
    if (q.punti >= 100) { q.punti = 100; q.fase = "corte"; q.corte = giudizioDa(S.mese); q.voto = q.corte + 4; if (mio) muovi(S, 4, 3); fatto(S, "firme_ok", 7, { p: p.nome, leader: p.leader, legge: nome }); nota(S, `Le firme contro «${nome}» ci sono. Decide la Corte costituzionale.`); }
    else if (S.mese - q.dal >= MESI_FIRME) { S.firme = null; const n = Math.round((q.punti * MIGLIAIA) / 5) * 5; if (mio) { muovi(S, -3, -4); S.coda.push({ t: "avviso", titolo: "Le firme non bastano", testo: `Contro «${nome}» ne avete raccolte ${n} mila su 500 mila. Il tempo è scaduto e i moduli non valgono più.` }); } p.spinta -= 0.008; fatto(S, "firme_ko", 6, { p: p.nome, legge: nome, n }); nota(S, `Raccolta fallita contro «${nome}»: ${n} mila firme.`); }
    return;
  }
  if (q.fase == "corte" && S.mese >= q.corte!) {
    const b = bersagli(S).find((x) => x.id == q.legge), ok = caso(S) < (b?.corte ?? 0.7) * tra((S.ordine?.g.giudici ?? 70) / 60, 0.3, 1);
    fatto(S, ok ? "quesito_ok" : "quesito_ko", 7, { p: p.nome, leader: p.leader, legge: nome }); nota(S, ok ? `La Corte ammette il referendum su «${nome}».` : `La Corte respinge il referendum su «${nome}».`);
    if (!ok) { S.firme = null; if (mio) { muovi(S, 3, -3); S.coda.push({ t: "avviso", titolo: "La Corte dice no", testo: `Il quesito su «${nome}» non è ammesso: ${LEGGI[q.legge]!.taglia > 1 ? "cancellando quelle norme resterebbe un vuoto che solo il Parlamento può riempire" : "la domanda agli elettori non è abbastanza chiara e unitaria"}. Resta la strada di una legge.` }); } return; }
    q.fase = "campagna"; S.coda.push({ t: "quesito", legge: q.legge, reale: q.reale, di: q.di }); return;
  }
  if (q.fase == "campagna" && S.mese >= q.voto!) {
    /* con le Camere sciolte il referendum si ferma e riparte un anno dopo le elezioni */
    if (S.mese >= S.scadenza - 3 || (S.inizioLeg > q.dal && S.mese - S.inizioLeg < 12)) { q.voto = q.voto! + 12; nota(S, `Il referendum su «${nome}» slitta di un anno: prima si vota per il Parlamento.`); return; }
    scrutina(S, q);
  }
}

/* ---------- La campagna ---------- */
export interface SceltaTono { id: TonoQuesito; nome: string; cosa: string; tipo: "incontri" | "urgenza" | "libera" }
/** Chi ha chiesto il referendum deve portare la gente alle urne; chi difende la legge può sperare che resti a casa. */
export function toni(S: Stato, q: { di: string; legge: string; reale?: boolean }): SceltaTono[] {
  const c = consenso(S); if (q.di == S.io.partito) return [
    { id: "merito", nome: "Spiega che cosa cambia", cosa: "Una domanda chiara, esempi concreti. Più sì tra chi vota, credibilità +3.", tipo: "urgenza" },
    { id: "governo", nome: "Fanne un voto sul governo", cosa: `Più gente alle urne, il Paese si divide. ${c < 44 ? "Il governo è in calo: può funzionare." : "Ma il governo piace: rischi di aiutare il no."} Se perdi, perdi due volte.`, tipo: "urgenza" },
    { id: "porta", nome: "Porta a porta, un quartiere alla volta", cosa: "La strada più lenta: più gente alle urne se il partito è unito e chi ha firmato con te si muove.", tipo: "incontri" },
  ];
  return [
    { id: "si", nome: "Sostieni il sì", cosa: "Fai campagna per cancellarla, accanto a chi ha raccolto le firme.", tipo: "urgenza" },
    { id: "no", nome: "Difendi la legge: andate a votare no", cosa: "Chi la difende a viso aperto porta gente alle urne, e aiuta il quorum. Credibilità e fiducia nelle istituzioni ne guadagnano.", tipo: "urgenza" },
    { id: "casa", nome: "Invita a restare a casa", cosa: "Se vota meno di metà degli elettori la legge resta. Efficace, ma qualcuno ti accuserà di svuotare il voto.", tipo: "libera" },
    { id: "libero", nome: "Libertà di voto", cosa: "Nessun rischio, nessun merito.", tipo: "libera" },
  ];
}
export function scegliTono(S: Stato, id: TonoQuesito): string {
  const q = S.firme, t = q && toni(S, q).find((x) => x.id == id); if (!q || !t) return ""; const r = t.tipo == "libera" ? 1 : usa(S, t.tipo); if (!r) return "Questo mese non hai più tempo"; q.tono = id;
  if (id == "governo") spingi(S, "polar", 3); if (id == "casa") { spingi(S, "fiducia", -1); spingi(S, "polar", 1); } if (id == "no") spingi(S, "fiducia", 0.6); if (S.ruolo != "governo") { if (id == "merito") muovi(S, 1, 3); if (id == "governo") muovi(S, 5, -1); if (id == "porta") muovi(S, 3, 1); if (id == "si") muovi(S, 2, 1); }
  return { merito: "Un foglio, una domanda, tre esempi. Adesso tocca a chi vota.", governo: "Sui manifesti c’è la faccia del premier, non la legge.", porta: "Volontari, citofoni e un calendario di quartieri.", si: "Sul palco del sì ci siete anche voi.", no: "Difendete la legge a viso aperto.", casa: "«Andate al mare» è un titolo che si ricorda.", libero: "Ognuno voterà come crede." }[id];
}
/** Come andrebbe oggi: la stessa formula del voto, senza il dado. Serve alla schermata e allo scrutinio. */
export function sondaggio(S: Stato, q: Quesito, tono = q.tono): { si: number; aff: number; soglia: number } {
  const L = LEGGI[q.legge]!, segno = q.reale ? 1 : -1, gov = q.reale ? tra(vicinanza(media(S, S.governo.partiti), EREDITA_ID[q.legge.slice(3)]!.assi) / 3, -1, 1) : S.vigore.find((v) => v.legge == q.legge)?.gov == S.governo.nome ? 1 : 0.2; let via = 0, tot = 0;
  const peso = tono == "governo" ? 2 : 1; for (const g in GRUPPI) { const G = GRUPPI[g as Gruppo], a = G.peso * affluenza(S, g as Gruppo), x = (L.gruppi[g as Gruppo] ?? 0) * 0.35 * segno - (S.giudizio[g as Gruppo] - 47) * 0.045 * gov * peso; via += a / (1 + Math.exp(-x)); tot += a; }
  const io = S.partiti[S.io.partito]!, mano = somma((q.aiuti ?? []).map((k) => (S.partiti[k] ? Math.min(2.6, 0.8 + S.partiti[k]!.base * 0.1) : k == "regioni" ? 3 : 2.4)));
  /* chi va a votare a un referendum è soprattutto chi vuole cambiare: i contrari tendono a restare a casa */
  const si = tra((via / tot) * 100 - vantaggio(S) * 18 * gov + 7 + (tono == "merito" ? 4 : tono == "si" ? 1.5 : tono == "no" ? -5 : tono == "casa" ? 5 : 0), 12, 94);
  const aff = tra(28.5 + Math.abs(gradimento(L)) * 5 + (S.correnti.rabbia - 55) * 0.35 + (S.correnti.polar - 57) * 0.15 + mano + (tono == "governo" ? 5 : tono == "porta" ? 3 + tra((io.unita - 50) * 0.1, 0, 3.5) : tono == "merito" ? 1.5 : tono == "no" ? 4 : tono == "casa" ? -5 : tono == "si" ? 2 : 0), 14, 72);
  return { si, aff, soglia: S.regole.includes("referendum") ? 35 : 50 };
}
function scrutina(S: Stato, q: Quesito) {
  const x = sondaggio(S, q), si = tra(x.si + campana(S) * 3, 8, 96), aff = tra(x.aff + campana(S) * 5, 12, 78), passa = si > 50 && aff > x.soglia, mio = q.di == S.io.partito, p = S.partiti[q.di], nome = nomeQuesito(q), suo = !q.reale && S.vigore.find((v) => v.legge == q.legge)?.gov == S.governo.nome; S.firme = null;
  S.coda.push({ t: "referendum", legge: q.legge, reale: q.reale, tipo: "abrogativo", si, affluenza: aff, passa, soglia: x.soglia }); if (!passa) S.usati["quesito:" + q.legge] = S.mese;
  if (passa) { if (q.reale) entraInVigore(S, { ...nuovoIter(S, q.legge), autore: mio ? "io" : "governo" }, 1); else S.vigore = S.vigore.filter((v) => v.legge != q.legge); if (suo) { ricordaTutti(S, -2.5, "Una legge cancellata dagli elettori"); for (const a of alleatiLoro(S)) if (S.contro) S.contro.crepe[a.id] = lim(crepa(S, a.id) + 9); } if (p) p.spinta += 0.06; if (mio) { muovi(S, 9, 8); S.io.leadership = tra(S.io.leadership + 6, 3, 97); } }
  else { if (p) p.spinta += aff > x.soglia ? -0.025 : si > 70 && aff > 35 ? 0.012 : -0.008; if (mio) { muovi(S, 1, q.tono == "governo" ? -8 : -3); S.io.leadership = tra(S.io.leadership - (q.tono == "governo" ? 7 : 2), 3, 97); if (q.tono == "governo") ricordaTutti(S, 1.2, "Il governo esce più forte dal referendum"); } }
  for (const k of q.aiuti ?? []) if (S.partiti[k]) S.partiti[k]!.spinta += passa ? 0.03 : 0;
  fatto(S, "referendum", 9, { legge: nome, si: Math.round(si), esito: passa ? "La legge è cancellata" : aff <= x.soglia ? "Quorum mancato" : "La legge resta" }); nota(S, `Referendum su «${nome}»: ${passa ? "la legge è cancellata" : aff <= x.soglia ? `quorum mancato, ha votato il ${Math.round(aff)}%` : "vince il no"}.`);
}
