/* La vita dentro il partito di chi gioca: correnti con idee, un capo, un peso e un umore. Possono sostenerti, logorarti o andarsene. */
import { dire } from "./dire";
import { usa } from "./agenda";
import { CAPI, FAZIONI, GUIDE, type Seme } from "../contenuti/fazioni";
import { LEGGI } from "../contenuti/leggi";
import { NATI, PERSONE } from "../contenuti/persone";
import { campana, caso, pesca, pescaPesata, somma, tra } from "./caso";
import { intenzioni } from "./elezioni";
import { impedimento } from "./leggi";
import { accordo, consenso } from "./parlamento";
import { fatto, nota, scinde } from "./politica";
import { personeDi } from "./volti";
import type { Asse, Assi, Fazione, Legge, Momento, Partito, Posizione, Stato } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const;
/** Chi guida una corrente: prima i nomi reali legati a quelle idee, poi altri del partito, alla fine nomi di fantasia. */
export const nomeCapo = (S: Stato, corrente = "") => {
  const via = new Set([...(S.fazioni ?? []).map((f) => f.capo), ...Object.values(S.partiti).map((p) => p.leader)]), oggi = 2028 + S.mese / 12, buono = (n: string) => !via.has(n) && !S.usati["ex:" + n] && oggi - (NATI[n] ?? 1968) < 76;
  /* i nomi veri delle correnti valgono solo nei partiti veri */
  const l = PERSONE[S.io.partito] ? (GUIDE[corrente] ?? []).filter(buono) : []; if (l[0]) return l[0]; const altri = personeDi(S.io.partito).map((x) => x.nome).filter(buono); if (altri.length) return pesca(S, altri);
  let n = ""; for (let i = 0; i < 20 && (!n || via.has(n)); i++) n = pesca(S, CAPI[0]) + " " + pesca(S, CAPI[1]); return n;
};
const nata = (S: Stato, [nome, peso, assi, cosa]: Seme): Fazione => ({ nome, capo: nomeCapo(S, nome), peso, base: peso, assi, cosa, umore: 48 + campana(S) * 6, posti: 0 });
export function iniziaFazioni(S: Stato) {
  const io = S.partiti[S.io.partito]!, semi: Seme[] = FAZIONI[io.id] ?? [[io.idea.ala[0], Math.round(io.idea.ala[1] * 80), io.idea.ala[2], "una linea diversa dalla tua"], ["Amministratori", 16, { e: -1 }, "sindaci e consiglieri, prima dei leader"], ["Nuova generazione", 12, { a: 2, s: -2 }, "ricambio e candidature ai giovani"]];
  S.fazioni = []; for (const s of semi) S.fazioni.push(nata(S, s)); allinea(S);
}
/** Le idee di una corrente: quelle del partito, spostate verso la sua parte. */
export const posFazione = (p: Partito, f: Fazione): Posizione => { const o = { ...p.pos }; for (const a in f.assi) o[a as Asse] = tra(o[a as Asse] + f.assi[a as Asse]!, -10, 10); return o; };
export const tuoPeso = (S: Stato) => 100 - somma((S.fazioni ?? []).map((f) => f.peso));
export function umoreFazione(S: Stato, f: Fazione): { v: number; motivi: { testo: string; v: number }[] } {
  const io = S.partiti[S.io.partito]!, pos = posFazione(io, f), m: { testo: string; v: number }[] = [{ testo: "Non ti ha scelto come guida", v: -5 }];
  const l = somma(S.vigore.filter((v) => v.autore == "io" && S.mese - v.dal < 30).map((v) => tra(accordo(io, LEGGI[v.legge]!, v, pos) - 0.6, -5, 3) * 2 * Math.max(0.3, 1 - (S.mese - v.dal) / 30))); if (l) m.push({ testo: l > 0 ? "Le tue leggi vanno nella sua direzione" : "Le tue leggi non sono quelle che voleva", v: tra(l, -18, 16) });
  const q = intenzioni(S)[io.id]! - io.base; m.push({ testo: q >= 0 ? "I sondaggi vanno bene" : "I sondaggi vanno male", v: tra(q * 2.2, -16, 9) });
  m.push({ testo: S.io.leadership >= 50 ? "La tua guida è solida" : "La tua guida è debole", v: (S.io.leadership - 50) * 0.22 });
  if (f.posti) m.push({ testo: "Ha incarichi che contano", v: Math.min(18, f.posti * 7) }); else m.push({ testo: "Non ha incarichi", v: -4 });
  if (f.promessa) m.push({ testo: "Aspetta una promessa", v: 3 });
  return { v: tra(50 + somma(m.map((x) => x.v)), 3, 95), motivi: m.filter((x) => Math.abs(x.v) >= 0.5).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) };
}
/** Che cosa muove oggi la guida e l'unità, in parole: serve a capire perché cambiano. */
export function causeGuida(S: Stato): { testo: string; v: number }[] {
  const io = S.partiti[S.io.partito]!, l = S.fazioni ?? [], m: { testo: string; v: number }[] = [], t = versoGuida(S) - S.io.leadership; if (Math.abs(t) > 4) m.push({ testo: S.ruolo == "governo" ? (t > 0 ? "Il governo piace, e il merito va anche a te" : consenso(S) < 44 ? "Il governo piace poco, e il conto arriva a te" : "Sei più forte del tuo governo: col tempo la distanza si riduce") : t > 0 ? "I sondaggi del partito tengono" : "I sondaggi del partito scendono", v: t });
  const no = l.filter((f) => f.umore < 30), si = l.filter((f) => f.umore > 56); if (no.length) m.push({ testo: `In rivolta: ${no.map((f) => f.nome).join(", ")}`, v: -10 }); if (si.length) m.push({ testo: `Contenti: ${si.map((f) => f.nome).join(", ")}`, v: 8 });
  const x = unitaDaFazioni(S) + S.io.leadership * 0.3 - io.unita; if (Math.abs(x) > 4) m.push({ testo: x > 0 ? "L’umore delle correnti tiene insieme il partito" : "L’umore delle correnti divide il partito", v: x });
  if (S.agenda.stanchi > 1) m.push({ testo: "Troppi impegni fuori agenda", v: -5 }); return m.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 4);
}
/** Dove tende la guida: chi governa la lega al consenso, chi sta fuori ai sondaggi del proprio partito. */
export const versoGuida = (S: Stato) => { const c = consenso(S), io = S.partiti[S.io.partito]!; return S.ruolo == "governo" ? 50 + (c - 44) * (c < 44 ? 0.6 : 1.3) : 49 + tra((intenzioni(S)[io.id]! - io.base) * 1.3, -14, 30); };
/** Un partito ha memoria: a fine mese rientra una parte degli sbalzi, più dei cali che delle salite. Le batoste vere, come un voto perso, restano quasi intere. */
export function smorza(S: Stato) {
  const io = S.partiti[S.io.partito]!, p = S.fermo, torna = (ora: number, prima: number) => { const d = ora - prima; return ora - (d < 0 ? Math.max(d, -6) * 0.4 : Math.min(d, 6) * 0.25); };
  if (p && p.nome == io.leader + io.id) { S.io.leadership = torna(S.io.leadership, p.g); io.unita = torna(io.unita, p.u); }
  S.fermo = { nome: io.leader + io.id, g: S.io.leadership, u: io.unita };
}
export const unitaDaFazioni = (S: Stato) => { const l = S.fazioni; if (!l?.length) return 52; const t = somma(l.map((f) => f.peso)); return 38 + (somma(l.map((f) => f.umore * f.peso)) / t) * 0.29; };
/** L'ala che in aula vota con la propria testa è sempre la corrente più scontenta. */
function allinea(S: Stato) { const f = [...(S.fazioni ?? [])].sort((a, b) => a.umore - b.umore)[0]; if (f) S.partiti[S.io.partito]!.idea.ala = [f.nome, tra(f.peso / 100, 0.08, 0.45), f.assi]; }

export function muoviFazioni(S: Stato) {
  if (!S.fazioni) iniziaFazioni(S); const l = S.fazioni!, io = S.partiti[S.io.partito]!;
  for (const f of l) {
    f.umore = tra(f.umore + (umoreFazione(S, f).v - f.umore) * 0.06 + campana(S) * 0.6, 2, 98);
    f.peso = tra(f.peso + (f.base - f.peso) * 0.01 + (f.umore < 38 ? (S.io.leadership < 50 ? 0.22 : 0.08) : 0), 4, 42);
    if (f.promessa) {
      if (S.vigore.some((v) => v.legge == f.promessa!.legge)) { f.umore = tra(f.umore + 14, 0, 98); fatto(S, "corrente_ok", 4, { capo: f.capo, corrente: f.nome, legge: LEGGI[f.promessa.legge]!.nome }); f.promessa = undefined; }
      else if (S.mese > f.promessa.entro) { f.umore = tra(f.umore - 20, 2, 98); f.peso = tra(f.peso + 3, 4, 42); fatto(S, "corrente_no", 6, { capo: f.capo, corrente: f.nome, legge: LEGGI[f.promessa.legge]!.nome }); nota(S, `Promessa mancata alla corrente «${f.nome}».`); f.promessa = undefined; }
    }
  }
  const troppo = somma(l.map((f) => f.peso)); if (troppo > 78) for (const f of l) f.peso *= 78 / troppo;
  const ribelli = somma(l.filter((f) => f.umore < 30).map((f) => f.peso)); if (ribelli > 18) S.io.leadership = tra(S.io.leadership - (ribelli - 18) * 0.015, 3, 97);
  allinea(S);
  if (S.scadenza - S.mese < 4 || S.coda.some((x) => x.t != "giornale") || S.mese - (S.usati.fazione ?? -9) < 6 || S.mese - S.inizioLeg < 3) return;
  const teso = l.map((f) => [f.peso * (f.umore < 25 ? 3 : f.umore < 42 ? 1.7 : 0.8), f] as const); if (caso(S) > 0.05 + somma(l.filter((f) => f.umore < 42).map((f) => f.peso)) * 0.0022) return;
  const f = pescaPesata(S, teso); if (!f) return; const tipo = f.umore < 25 && f.peso >= 11 && io.camera > 14 ? "strappo" : f.umore < 42 ? "attacco" : "richiesta", legge = tipo == "richiesta" ? battaglia(S, f)?.id : undefined; if (tipo == "richiesta" && (!legge || f.promessa)) return;
  S.usati.fazione = S.mese; S.coda.push({ t: "fazione", nome: f.nome, tipo, legge });
}
/** Quanto due direzioni si somigliano, da -1 a 1: la corrente chiede ciò che la distingue, non una battaglia di tutti. */
const somiglia = (a: Assi, b: Assi) => { let p = 0, x = 0, y = 0; for (const k of ["e", "s", "d", "u", "g"] as (keyof Assi)[]) { const m = a[k] ?? 0, n = b[k] ?? 0; p += m * n; x += m * m; y += n * n; } return x && y ? p / Math.sqrt(x * y) : 0; };
/** Una legge che la corrente vuole molto e che il resto del partito non detesta. */
function battaglia(S: Stato, f: Fazione): Legge | undefined {
  const io = S.partiti[S.io.partito]!, pos = posFazione(io, f), t = Object.values(LEGGI).filter((L) => !L.sistema && !L.costituzionale && !L.svolta && !impedimento(S, L.id) && !io.idea.mai.includes(L.id)).map((L) => ({ L, v: accordo(io, L, piena, pos), io: accordo(io, L, piena) })).filter((x) => x.v > 1 && x.v > x.io + 0.2 && x.io > -2.5 && somiglia(x.L.assi, f.assi) > 0.55).sort((a, b) => b.v - b.io * 0.5 - a.v + a.io * 0.5).slice(0, 9);
  return t.length ? pesca(S, t).L : undefined;
}
type M = Extract<Momento, { t: "fazione" }>;
export interface SceltaFazione { nome: string; cosa: string; no?: string }
const conta = (S: Stato, f: Fazione) => tra(0.5 + (S.io.leadership - 50) * 0.012 + (tuoPeso(S) - f.peso) * 0.008 - (50 - f.umore) * 0.003, 0.08, 0.93);
const deputati = (S: Stato, f: Fazione) => Math.max(2, Math.round((S.partiti[S.io.partito]!.camera * f.peso) / 165));
export function scelteFazione(S: Stato, m: M): SceltaFazione[] {
  const f = S.fazioni?.find((x) => x.nome == m.nome); if (!f) return []; 
  if (m.tipo == "richiesta") return [
    { nome: S.ruolo == "governo" ? `Prometti «${LEGGI[m.legge!]!.nome}»` : `Metti «${LEGGI[m.legge!]!.nome}» nel programma`, cosa: S.ruolo == "governo" ? "La corrente si calma. Se entro un anno e mezzo la legge non c’è, sarà peggio di prima." : "La corrente si calma. Al governo te ne chiederà conto." },
    { nome: `Dai un incarico a ${f.capo}`, cosa: "Avrà un motivo per restare e più peso. Le altre correnti prendono nota, umore −5." },
    { nome: "No, la linea la decidi tu", cosa: "La tua guida ne esce un po’ più forte, il partito un po’ più freddo." }];
  if (m.tipo == "attacco") return [
    { nome: "Chiama un voto in direzione", cosa: `I tuoi hanno contato i voti: vittoria ${dire(conta(S, f), "a")}. Chi perde, perde molto.` },
    { nome: "Pranzo a due, senza giornalisti", cosa: "Fai pace e concedi un incarico. La tua guida −1, umore delle altre correnti −3." },
    { nome: "Fai finta di niente", cosa: "Nessun costo oggi. La corrente cresce e i giornali raccontano un partito diviso." }];
  return [
    { nome: `Offri a ${f.capo} di guidare il partito con te`, cosa: "La corrente resta. La tua guida −6, le altre protestano." },
    { nome: "Convoca il congresso", cosa: "Gli iscritti scelgono tra voi due. Puoi perdere la guida." },
    { nome: "La porta è aperta", cosa: `Se ne vanno circa ${deputati(S, f)} deputati e fondano un altro partito.` }];
}
export function rispondiFazione(S: Stato, m: M, i: number): string {
  const f = S.fazioni?.find((x) => x.nome == m.nome), io = S.partiti[S.io.partito]!; if (!f) return ""; const altre = S.fazioni!.filter((x) => x != f), guida = (n: number) => (S.io.leadership = tra(S.io.leadership - n, 3, 97)), umore = (x: Fazione, v: number) => (x.umore = tra(x.umore + v, 2, 98));
  if (m.tipo == "richiesta") {
    if (i == 0) { umore(f, 10); if (S.ruolo == "governo") f.promessa = { legge: m.legge!, entro: S.mese + 18 }; else if (!S.programma.includes(m.legge!)) S.programma.push(m.legge!); return `${f.capo} ringrazia e segna la data.`; }
    if (i == 1) { umore(f, 14); f.posti++; f.peso = tra(f.peso + 2, 4, 42); for (const x of altre) umore(x, -5); return `${f.capo} entra nella segreteria.`; }
    umore(f, -11); S.io.leadership = tra(S.io.leadership + 2, 3, 97); return `${f.capo} esce dalla stanza senza salutare.`;
  }
  if (m.tipo == "attacco") {
    if (i == 0) { const si = caso(S) < conta(S, f); if (si) { umore(f, -5); f.peso = tra(f.peso - 5, 4, 42); S.io.leadership = tra(S.io.leadership + 6, 3, 97); fatto(S, "conta_vinta", 5, { capo: f.capo, corrente: f.nome, p: io.nome }); return "La direzione vota per te. La corrente esce più piccola e più arrabbiata."; } umore(f, 6); f.peso = tra(f.peso + 6, 4, 42); S.io.leadership = tra(S.io.leadership - 7, 3, 97); io.unita = tra(io.unita - 4, 20, 96); fatto(S, "conta_persa", 7, { capo: f.capo, corrente: f.nome, p: io.nome }); return `La direzione dà ragione a ${f.capo}. Resti alla guida, ma tutti hanno visto i numeri.`; }
    if (i == 1) { guida(1); umore(f, 15); f.posti++; for (const x of altre) umore(x, -3); return "Al dolce siete di nuovo d’accordo, almeno in pubblico."; }
    f.peso = tra(f.peso + 3, 4, 42); umore(f, -3); io.spinta -= 0.012; io.unita = tra(io.unita - 4, 20, 96); return "L’intervista è la più letta della settimana.";
  }
  if (i == 0) { guida(3); umore(f, 30); f.posti += 2; f.peso = tra(f.peso + 3, 4, 42); S.io.leadership = tra(S.io.leadership - 3, 3, 97); for (const x of altre) umore(x, -8); return `${f.capo} resta. Da oggi ogni decisione ha due firme.`; }
  if (i == 1) { S.usati.congresso = S.mese; S.coda.splice(1, 0, { t: "congresso", sfidante: f.nome }); return ""; }
  const n = io.camera; strappa(S, f); return `${n - io.camera} deputati lasciano il partito. Chi resta è più d’accordo con te.`;
}
/** La corrente se ne va e fonda un partito; al suo posto, col tempo, ne nasce un'altra più piccola. */
export function strappa(S: Stato, f: Fazione) { scinde(S, S.partiti[S.io.partito]!, { quota: tra(f.peso / 165, 0.05, 0.3), capo: f.capo, assi: f.assi, nome: f.nome }); S.fazioni = S.fazioni!.map((x) => (x == f ? { ...nata(S, [f.nome.startsWith("Eredi") ? f.nome : "Eredi di " + f.nome, 6, f.assi, f.cosa]), base: Math.max(8, f.base * 0.6) } : x)); allinea(S); }
/** Incontrare una corrente dal foglio del partito. */
export function incontra(S: Stato, nome: string): string { const f = S.fazioni?.find((x) => x.nome == nome), k = "fazione:" + nome; if (!f || S.mese - (S.usati[k] ?? -99) < 3) return ""; const r = usa(S, "incontri", undefined, true); if (!r) return ""; S.usati[k] = S.mese; f.umore = tra(f.umore + 10 * r, 2, 98); const io = S.partiti[S.io.partito]!; S.io.leadership = tra(S.io.leadership + 0.8 * r, 3, 97); io.unita = tra(io.unita + 1.2 * r, 20, 96); return `${f.capo} apprezza che tu abbia ascoltato. Il partito è un po’ più unito.`; }
