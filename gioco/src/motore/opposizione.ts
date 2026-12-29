/* Chi sta di fronte a te. Legge la rete, cerca il tuo punto più debole e colpisce lì, secondo le proprie idee. */
import { separati } from "./movimento";
import { spinta } from "./natura";
import { LEGGI } from "../contenuti/leggi";
import { GRUPPI, VOCI, POTERI } from "../contenuti/paese";
import { caso, pescaPesata, somma, tra } from "./caso";
import { blocchi, intenzioni } from "./elezioni";
import { accordo, consenso, distanza, seggi, vicinanza } from "./parlamento";
import { accoda, cade, fatto, incompatibili, nota, ricorda } from "./politica";
import { classificaPoteri, scarto, spingi } from "./rete";
import { contaFiducia } from "./conte";
import type { Gruppo, Partito, Potere, Stato, Voce } from "./tipi";

const avversari = (S: Stato) => Object.values(S.partiti).filter((p) => !S.governo.partiti.includes(p.id) && p.id != S.io.partito);
/** Il capo dell'opposizione: il partito più forte tra chi non governa. */
export const capo = (S: Stato): Partito | undefined => { const q = intenzioni(S); return avversari(S).sort((a, b) => q[b.id]! - q[a.id]!)[0]; };
export const puntoDebole = (S: Stato): Voce => (Object.keys(VOCI) as Voce[]).sort((a, b) => S.voci[a] - S.abitudine[a] + S.voci[a] * 0.12 - (S.voci[b] - S.abitudine[b] + S.voci[b] * 0.12))[0]!;

/** Chi è già salito molto nei sondaggi fatica a salire ancora. */
const cresce = (p: Partito, v: number) => { p.spinta += v * tra(1 - p.spinta / 0.28, 0.12, 1); };

export function muoviOpposizione(S: Stato) {
  const c = capo(S); if (!c) return;
  const cons = consenso(S), eta = S.mese - S.governo.dal, margine = Math.min(seggi(S, S.governo.partiti, "camera") - 200, (seggi(S, S.governo.partiti, "senato") - 100) * 1.6), k = puntoDebole(S), calo = S.abitudine[k] - S.voci[k];
  /* più vai male, più si compattano */
  S.fronte = tra(S.fronte + (44 + (47 - cons) * 1.7 + eta * 0.22 + (S.scadenza - S.mese < 12 ? 12 : 0) - S.fronte) * 0.06, 10, 96);
  if (S.fronte > 58 && caso(S) < 0.13 * Math.exp(0.9 * spinta(S, "unione"))) unisce(S, c);
  if (caso(S) > 0.34 + (S.fronte - 40) * 0.006) return;
  const mie = S.iter.filter((i) => i.autore == "io" && i.fase != "cantiere" && i.fase != "referendum" && i.via != "decreto");
  const odiata = mie.map((i) => ({ i, a: accordo(c, LEGGI[i.legge]!, i) })).sort((x, y) => x.a - y.a)[0];
  const alleati = S.governo.partiti.filter((p) => p != S.io.partito).map((p) => S.partiti[p]!), debole = alleati.sort((a, b) => a.fiducia - b.fiducia)[0];
  const impop = S.vigore.filter((v) => v.autore == "io" && S.mese - v.dal < 30 && !LEGGI[v.legge]!.costituzionale && LEGGI[v.legge]!.area != "conti").map((v) => ({ v, g: somma(Object.entries(LEGGI[v.legge]!.gruppi).map(([g, x]) => x! * GRUPPI[g as Gruppo].peso)), a: vicinanza(c.pos, LEGGI[v.legge]!.assi) })).filter((x) => x.g < 0.25 && x.a < -0.5).sort((a, b) => a.g + a.a * 0.3 - b.g - b.a * 0.3)[0];
  const poteri = classificaPoteri(S).filter((x) => x.rapporto < 38 && x.forza > 30);
  const libero = (n: string, m: number) => S.usati["opp:" + n] === undefined || S.mese - S.usati["opp:" + n]! >= m;
  const mossa = pescaPesata(S, [
    [odiata && odiata.a < -0.5 && odiata.i.ostacoli < 3 ? 2.6 - odiata.a * 0.35 : 0, "ostruzionismo"],
    [libero("campagna", 3) ? 1.6 + Math.max(0, calo) * 0.5 : 0, "campagna"],
    [libero("piazza", 5) && (S.correnti.conflitto > 52 || S.correnti.rabbia > 57 || S.correnti.identita > 60) ? 1.5 : 0, "piazza"],
    [debole && debole.fiducia < 46 && libero("corteggia", 5) ? 1 + (46 - debole.fiducia) * 0.08 : 0, "corteggia"],
    [margine < 26 && cons < 42 && eta > 6 && libero("sfiducia", 10) ? 1.8 + (42 - cons) * 0.12 : 0, "sfiducia"],
    [impop && !S.firme && libero("firme", 14) ? 1.4 : 0, "firme"],
    [poteri.length && libero("asse", 7) ? 1.3 : 0, "asse"],
    [libero("controproposta", 4) ? 1.1 : 0, "controproposta"],
  ] as const);
  if (!mossa) return; S.usati["opp:" + mossa] = S.mese; const f = S.fronte / 55;
  switch (mossa) {
    case "ostruzionismo": { const i = odiata!.i; i.ostacoli++; i.mesi -= 1; fatto(S, "ostruzionismo", 6, { p: c.nome, leader: c.leader, legge: LEGGI[i.legge]!.nome, n: 300 + Math.floor(caso(S) * 2600), idea: c.idea.corrente.toLowerCase() }); break; }
    case "campagna": { /* battere sempre sullo stesso tasto stanca: entro un anno e mezzo la stessa campagna vale la metà */
      const gia = S.usati["opptema:" + k], r = gia !== undefined && S.mese - gia < 18 ? 0.5 : 1; S.usati["opptema:" + k] = S.mese;
      cresce(c, 0.014 * f * r); for (const g in GRUPPI) if (GRUPPI[g as Gruppo].guarda[k]) ricorda(S, g as Gruppo, -(1.6 + Math.max(0, calo) * 0.35) * f * r, "Campagna dell’opposizione su " + VOCI[k].nome.toLowerCase()); spingi(S, "polar", 1.2); fatto(S, "campagna_opp", 6, { p: c.nome, leader: c.leader, tema: VOCI[k].nome.toLowerCase() }); break; }
    case "piazza": { const s = c.pos.e < 0, n = s ? "conflitto" : S.correnti.identita > 58 ? "identita" : "rabbia"; spingi(S, n, 5 * f); spingi(S, "polar", 3); cresce(c, 0.012); ricorda(S, s ? "ope" : "aut", -2.6 * f, "Piazze contro il governo"); ricorda(S, s ? "gio" : "pen", -2 * f, "Piazze contro il governo"); fatto(S, "piazza_opp", 7, { p: c.nome, leader: c.leader, tema: VOCI[k].nome.toLowerCase(), idea: s ? "salari, servizi e pace" : "sicurezza, tasse e confini" }); break; }
    case "corteggia": debole!.fiducia -= tra(9 - distanza(debole!.pos, c.pos) * 0.9, 2, 8) * f; fatto(S, "corteggia", 6, { p: c.nome, leader: c.leader, alleato: debole!.nome, la: debole!.leader }); break;
    case "sfiducia": {
      const rib = somma(alleati.map((p) => Math.round(p.camera * tra((40 - p.fiducia) * 0.012 + (38 - cons) * 0.012 + (50 - p.unita) * 0.004, 0, 0.8)))), no = seggi(S, S.governo.partiti, "camera") - rib;
      accoda(S, contaFiducia(S, c.id, no));
      if (no < 200) { S.io.leadership -= 14; cade(S, `La mozione di sfiducia di ${c.nome} è passata: ${rib} deputati della maggioranza hanno votato contro di te.`); }
      else { S.fronte -= 8; for (const g in GRUPPI) ricorda(S, g as Gruppo, rib > 6 ? -1 : 0.8, "Il voto di sfiducia"); fatto(S, "sfiducia_opp", 7, { p: c.nome, leader: c.leader, no, rib }); } break; }
    case "firme": S.firme = { legge: impop!.v.legge, punti: 30, di: c.id, dal: S.mese }; fatto(S, "firme_opp", 7, { p: c.nome, legge: LEGGI[impop!.v.legge]!.nome }); nota(S, `${c.nome} raccoglie firme contro «${LEGGI[impop!.v.legge]!.nome}».`); break;
    case "asse": { const x = poteri[Math.floor(caso(S) * poteri.length)]!; cresce(c, 0.016 * (x.forza / 60)); S.poteri[x.k] = tra(S.poteri[x.k] - 3, 3, 97); fatto(S, "asse", 6, { p: c.nome, leader: c.leader, potere: POTERI[x.k].nome.toLowerCase() }); break; }
    case "controproposta": { const l = c.idea.vuole.map((i) => LEGGI[i]).filter((L) => L && !S.vigore.some((v) => v.legge == L.id)); const L = l[Math.floor(caso(S) * l.length)]; if (L) { cresce(c, 0.01 * f); fatto(S, "controproposta", 4, { p: c.nome, leader: c.leader, legge: L.nome }); } break; }
  }
}
/** Le opposizioni si alleano se le idee lo permettono: è il momento più pericoloso per chi governa. */
function unisce(S: Stato, c: Partito) {
  const l = avversari(S).filter((p) => p.id != c.id && (!c.polo || p.polo != c.polo) && !separati(S, c, p) && !incompatibili(S, c.id, p.id) && distanza(c.pos, p.pos) < 6).sort((a, b) => distanza(a.pos, c.pos) - distanza(b.pos, c.pos));
  const p = l[0]; if (!p) return; c.polo ??= "polo:" + c.id; p.polo = c.polo; fatto(S, "unione_opp", 9, { p: c.nome, altro: p.nome, leader: c.leader }); nota(S, `${c.nome} e ${p.nome} si presentano uniti contro il governo.`); spingi(S, "polar", 2);
}
/** Per non farsi la guerra nei collegi basta meno che per governare insieme: nessun veto tra i due capi e almeno un vicino di casa nella coalizione. */
const desiste = (S: Stato, c: Partito, p: Partito) => !c.idea.maiCon.includes(p.id) && !p.idea.maiCon.includes(c.id) && distanza(c.pos, p.pos) < 5.8 && Object.values(S.partiti).some((x) => x != p && (x == c || (x.polo && x.polo == c.polo)) && distanza(x.pos, p.pos) < 4.2);
/** Quando il voto si avvicina chi sta all'opposizione cerca di non correre diviso. */
export function versoLeUrne(S: Stato) {
  const manca = S.scadenza - S.mese; if (manca > 13 || manca < 2) return; const c = capo(S), q = intenzioni(S); if (!c) return;
  /* il voto utile: più il governo delude, più chi è scontento sceglie chi può davvero vincere */
  const b = blocchi(S, q).find((x) => x.partiti.includes(c.id)), sotto = 47 - (b?.voti ?? 47), noia = tra((50 - consenso(S)) / 8, 0, 1.4); if (b && sotto > 0) for (const x of b.partiti) S.partiti[x]!.spinta += sotto * 0.0034 * noia;
  const p = avversari(S).filter((p) => p.id != c.id && p.id != S.io.partito && (!p.polo || p.polo != c.polo) && q[p.id]! > 3 && desiste(S, c, p)).sort((a, b) => q[b.id]! - q[a.id]!)[0];
  if (!p || caso(S) > 0.2 * (S.fronte / 60) * Math.exp(0.9 * spinta(S, "unione"))) return; c.polo ??= "polo:" + c.id; p.polo = c.polo; fatto(S, "unione_opp", 9, { p: c.nome, altro: p.nome, leader: c.leader }); nota(S, `${c.nome} e ${p.nome} si presentano uniti contro il governo.`);
}
/** I centri di potere con cui sei in guerra non restano a guardare. Più sono centrali nella rete, più fanno male. */
export function contromosse(S: Stato) {
  for (const x of classificaPoteri(S)) {
    if (x.rapporto > 33 || caso(S) > (33 - x.rapporto) * 0.006 + x.forza * 0.0007) continue; if (S.usati["contro:" + x.k] && S.mese - S.usati["contro:" + x.k]! < 7) continue;
    S.usati["contro:" + x.k] = S.mese; const f = 0.6 + x.forza / 120, c = capo(S);
    const A: Record<Potere, () => void> = {
      sindacati: () => { spingi(S, "conflitto", 9 * f); spingi(S, "industria", -2 * f); ricorda(S, "ope", -4 * f, "Sciopero generale"); ricorda(S, "pub", -3 * f, "Sciopero generale"); },
      imprese: () => { spingi(S, "industria", -5 * f); S.conti.crescita -= 0.15 * f; ricorda(S, "ipr", -5 * f, "Le aziende rinviano gli investimenti"); },
      quirinale: () => { for (const i of S.iter) if (i.autore == "io") i.mesi -= 1; S.io.leadership = tra(S.io.leadership - 2, 3, 97); spingi(S, "fiducia", -2); },
      bruxelles: () => { S.conti.spread += 22 * f; spingi(S, "sud", -2 * f); },
      regioni: () => { for (const v of S.vigore) if (v.autore == "io" && v.attuata < 0.9) v.resa = Math.max(0.15, v.resa - 0.07 * f); spingi(S, "uffici", -2); },
      magistratura: () => { const v = S.vigore.filter((y) => y.autore == "io" && y.attuata < 0.9)[0]; if (v) v.resa = Math.max(0.15, v.resa - 0.12); spingi(S, "polar", 2); },
      stampa: () => { for (const g in GRUPPI) ricorda(S, g as Gruppo, -1.6 * f, "Una campagna di stampa contro il governo"); },
      piattaforme: () => { spingi(S, "polar", 6 * f); spingi(S, "rabbia", 3 * f); ricorda(S, "gio", -3 * f, "Una campagna virale contro il governo"); },
      patrimoni: () => { S.conti.spread += 16 * f; spingi(S, "industria", -2.5 * f); if (c) cresce(c, 0.03 * f); },
      chiesa: () => { ricorda(S, "pen", -3.5 * f, "I vescovi criticano il governo"); spingi(S, "dialogo", -1.5); },
      movimenti: () => { spingi(S, "conflitto", 7 * f); spingi(S, "polar", 2 * f); ricorda(S, "gio", -4 * f, "Occupazioni e cortei"); },
    };
    A[x.k](); fatto(S, "contro_" + x.k, 7, { forza: x.forza, leader: c?.leader ?? "", p: c?.nome ?? "" }); nota(S, `${POTERI[x.k].nome}: si muovono contro il governo.`); return;
  }
}
export const minaccia = (S: Stato) => Math.round(tra(S.fronte + Math.max(0, scarto(S, "polar")) * 0.5, 0, 100));
