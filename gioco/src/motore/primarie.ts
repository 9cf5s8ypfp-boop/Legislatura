/* Aprile 2027: il campo largo sceglie ai gazebo chi lo guiderà. Un turno solo, tre nomi. Vale per le partite nuove. */
import { campana, caso, tra } from "./caso";
import { fatto, nota } from "./politica";
import type { Partito, Stato } from "./tipi";

const muoviFiducia = (p: Partito, d: number) => { p.fiducia = tra(p.fiducia + d, 2, 98); };
export const IN_GARA = ["pd", "m5", "av"] as const;
export type Gara = (typeof IN_GARA)[number];
/** Le basi stanno in mezzo a sondaggi che non concordano. */
const VIA: Record<Gara, number> = { pd: 45, m5: 44, av: 11 };
export type Appello = "unire" | "identita" | "aprire";
export type Kiev = "armi" | "civili" | "tace";
export const APPELLI: Record<Appello, { nome: string; cosa: string }> = {
  unire: { nome: "Vinciamo solo insieme", cosa: "Parli di maggio e non degli avversari ai gazebo. Chi perde resterà più volentieri." },
  identita: { nome: "Prima le nostre idee", cosa: "Scaldi chi ti vota già. Il giorno dopo ricucire sarà più difficile." },
  aprire: { nome: "Venite anche se non votate più", cosa: "Punti sull’affluenza: può premiarti molto o tradirti." },
};
export const RISPOSTE_KIEV: Record<Kiev, { nome: string; cosa: string }> = {
  armi: { nome: "Continuare con gli aiuti militari", cosa: "È la linea del Pd e di +Europa. Il Movimento 5 Stelle e la Sinistra sono contrari." },
  civili: { nome: "Solo aiuti civili e negoziato", cosa: "È la linea del Movimento 5 Stelle e della Sinistra. +Europa può lasciare la coalizione." },
  tace: { nome: "Ne parleremo dopo il voto", cosa: "Non divide nessuno, e si nota." },
};
const SUA: Record<Gara, Kiev> = { pd: "armi", m5: "civili", av: "civili" };
/** Quanto sposta ogni appello, per chi lo fa. */
const PESO: Record<Appello, Record<Gara, number>> = { unire: { pd: 2, m5: 0.5, av: 1 }, identita: { pd: 0.5, m5: 2, av: 4 }, aprire: { pd: 0, m5: 2, av: 2 } };
const inGara = (p: string): p is Gara => (IN_GARA as readonly string[]).includes(p);
export const candidato = (S: Stato): Gara | undefined => (inGara(S.io.partito) ? S.io.partito : undefined);
/** Chi è nella coalizione ma non si candida può schierarsi. */
export const sostiene = (S: Stato) => !candidato(S) && S.partiti[S.io.partito]!.polo == "cl";
export interface Mossa { appello?: Appello; kiev?: Kiev; per?: Gara }
export function attesi(S: Stato, m: Mossa = {}): Record<Gara, number> {
  const v = { ...VIA }, io = candidato(S); if (io && m.appello) v[io] += PESO[m.appello][io]; if (io && m.kiev) v[io] += m.kiev == "tace" ? -1.5 : m.kiev == SUA[io] ? 1 : 1.8;
  if (m.per) v[m.per] += 1.5; const t = v.pd + v.m5 + v.av; for (const k of IN_GARA) v[k] = (v[k] / t) * 100; return v;
}
export function primarie(S: Stato, m: Mossa = {}): void {
  const io = candidato(S), P = (k: string) => S.partiti[k] as Partito, v = attesi(S, m), largo = m.appello == "aprire" ? 1.5 : 1, d = campana(S) * 4.6 * largo; v.pd += d; v.m5 -= d; v.av = Math.max(3, v.av + campana(S) * 3.2 * (io == "av" ? largo : 1));
  const t = v.pd + v.m5 + v.av, voti = Object.fromEntries(IN_GARA.map((k) => [k, +((v[k] / t) * 100).toFixed(1)])) as Record<Gara, number>, ord = [...IN_GARA].sort((a, b) => v[b] - v[a]), chi = ord[0]!, W = P(chi), vinte = chi == io;
  const kiev: Kiev = vinte && m.kiev ? m.kiev : SUA[chi], calma = m.appello == "unire" ? 0.5 : m.appello == "identita" ? 1.4 : 1;
  /* chi vince parte con un po' di slancio; una parte di chi ha perso resta a casa, e con i 5 Stelle succede di più */
  W.spinta += 0.02; for (const k of ord.slice(1)) P(k).spinta -= (k == "m5" ? 0.024 : 0.014) * calma; W.unita = tra(W.unita + 4, 20, 96);
  const altri = Object.values(S.partiti).filter((p) => p.polo == "cl" && p.id != S.io.partito); if (S.partiti[S.io.partito]!.polo == "cl") for (const p of altri) muoviFiducia(p, (m.appello == "unire" ? 2 : m.appello == "identita" ? -5 : 0) - (vinte && inGara(p.id) ? 3 : 0)); if (m.per && P(m.per)) muoviFiducia(P(m.per), m.per == chi ? 9 : 5);
  if (io && m.kiev && m.kiev != "tace" && m.kiev != SUA[io]) S.partiti[io]!.unita = tra(S.partiti[io]!.unita - 5, 20, 96);
  let esce = ""; const pe = S.partiti.pe; if (pe && pe.polo == "cl" && S.io.partito != "pe" && kiev == "civili" && caso(S) < (chi == "av" ? 0.75 : 0.5)) { pe.polo = null; pe.spinta += 0.02; S.usati["addio:pe"] = S.mese; esce = ` ${pe.nome} non accetta la linea sull’Ucraina e lascia la coalizione.`; }
  if (S.contro) S.contro.primarie = { leg: S.legislatura, vinte, chi: W.leader, polo: "cl" };
  if (io) S.io.leadership = tra(S.io.leadership + (vinte ? 7 : -4), 3, 97);
  const n = (1.1 + caso(S) * 0.9 + (m.appello == "aprire" ? 0.4 : 0)).toFixed(1).replace(".", ",");
  fatto(S, "primarie_cl", 9, { chi: W.leader, p: W.nome, n, pc: String(voti[chi]).replace(".", ","), secondo: P(ord[1]!).leader, linea: kiev == "armi" ? "Gli aiuti militari a Kiev continueranno." : kiev == "civili" ? "A Kiev solo aiuti civili e una spinta al negoziato." : "Sull’Ucraina la risposta arriverà dopo il voto." }); nota(S, `Primarie del campo largo: vince ${W.leader} con il ${String(voti[chi]).replace(".", ",")}%.`);
  S.coda.splice(S.coda[0]?.t == "primarie" ? 1 : 0, 0, { t: "spoglio", esito: `Hanno votato ${n} milioni di persone.${esce}`, conte: [{ titolo: "Le primarie del campo largo", turno: "Voti ai gazebo, in percentuale. Un turno solo: vince chi ne ha di più.", soglia: 0, voci: IN_GARA.map((k) => ({ nome: P(k).leader, n: voti[k], colore: P(k).colore })), esito: vinte ? "Hai vinto: guidi tu la coalizione al voto di maggio." : `${W.leader} guiderà il campo largo al voto di maggio.` }] });
}
/** Le primarie contano per chi sta in quella coalizione, e per il voto subito dopo. */
export function garaDi(S: Stato, polo?: string | null) { const g = S.contro?.primarie; return g && S.legislatura - g.leg <= 1 && (!g.polo || g.polo == (polo === undefined ? S.partiti[S.io.partito]?.polo : polo)) ? g : undefined; }
