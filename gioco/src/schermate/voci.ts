/* Tutte le voci che si possono aprire: quelle scritte a mano più leggi, partiti, nodi della rete. */
import { VOCI_ENC, type Argomento, type VoceEnc } from "../contenuti/enciclopedia";
import { ELENCO, LEGGI } from "../contenuti/leggi"; import { AREE, GRUPPI, POTERI } from "../contenuti/paese"; import { IDEE, VERSI } from "../contenuti/idee"; import { STORICI } from "../contenuti/storici"; import { NODI, ORDINE, legamiDa, legamiVerso } from "../motore/rete"; import type { Asse, Gruppo, Nodo, Potere, Stato } from "../motore/tipi";
export const ARGOMENTI: Argomento[] = ["Istituzioni", "Economia", "Idee e ideologie", "Partiti", "Europa e mondo", "Storia d’Italia", "Leggi", "La rete"];
const MANO = new Map(VOCI_ENC.map((v) => [v.id, v]));
const lato = (id: string, v: 1 | -1) => { const L = LEGGI[id]!; return [...(Object.entries(L.gruppi) as [Gruppo, number][]).filter(([, x]) => x * v > 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([g]) => GRUPPI[g].nome), ...(Object.entries(L.poteri ?? {}) as [Potere, number][]).filter(([, x]) => x * v > 0).map(([k]) => POTERI[k].nome)].slice(0, 4).join(", "); };
const daLegge = (id: string): VoceEnc => { const L = LEGGI[id]!; return { id: "legge:" + id, nome: L.nome, arg: "Leggi", breve: L.cosa, dice: L.spiega, come: undefined, guadagna: lato(id, 1) || undefined, perde: lato(id, -1) || undefined, critica: L.rischio, fonti: [], vedi: [] }; };
const daPartito = (S: Stato, id: string): VoceEnc | undefined => {
  const p = S.partiti[id], i = IDEE[id], x = STORICI.find((y) => y.id == id || "s_" + y.id == id); if (!p) return; const assi = (Object.keys(p.pos) as Asse[]).filter((a) => Math.abs(p.pos[a]) > 3).sort((a, b) => Math.abs(p.pos[b]) - Math.abs(p.pos[a]));
  return { id: "partito:" + id, nome: p.nome, arg: "Partiti", breve: `${p.idea.corrente}. ${i?.radici ?? "Nato durante la partita da una corrente della società che nessuno rappresentava."}`, dice: `Le sue idee pendono verso: ${assi.map((a) => VERSI[a][p.pos[a] > 0 ? 1 : 0]).join("; ") || "il centro, su quasi tutto"}.`, casi: x ? [["Storia", "È un partito storico tornato in vita dentro la partita."]] : undefined, fonti: ["Collocazione stimata dal gioco su programmi e voti in Parlamento"], vedi: [] };
};
const daNodo = (S: Stato, k: Nodo): VoceEnc => ({ id: "nodo:" + k, nome: NODI[k].nome, arg: "La rete", breve: NODI[k].cosa + ".", come: legamiVerso(S, k).slice(0, 4).map((l) => `${NODI[l.da].nome}: ${l.perche}.`), dice: legamiDa(S, k).length ? "A sua volta muove " + legamiDa(S, k).slice(0, 5).map((l) => NODI[l.a].nome.toLowerCase()).join(", ") + "." : undefined, fonti: [], vedi: [] });
export function voce(S: Stato, id: string): VoceEnc | undefined {
  const m = MANO.get(id); if (m) return m; const [t, k] = [id.slice(0, id.indexOf(":")), id.slice(id.indexOf(":") + 1)];
  return t == "legge" && LEGGI[k] ? daLegge(k) : t == "partito" ? daPartito(S, k) : t == "nodo" && NODI[k as Nodo] ? daNodo(S, k as Nodo) : undefined;
}
export interface Riga { id: string; nome: string; arg: Argomento; testo: string }
export const indice = (S: Stato): Riga[] => [
  ...VOCI_ENC.map((v) => ({ id: v.id, nome: v.nome, arg: v.arg, testo: v.breve })),
  ...Object.values(S.partiti).map((p) => ({ id: "partito:" + p.id, nome: p.nome, arg: "Partiti" as const, testo: p.idea.corrente + " " + p.sigla + " " + p.leader })),
  ...ELENCO.map((L) => ({ id: "legge:" + L.id, nome: L.nome, arg: "Leggi" as const, testo: AREE[L.area] + ". " + L.cosa })),
  ...ORDINE.map((k) => ({ id: "nodo:" + k, nome: NODI[k].nome, arg: "La rete" as const, testo: NODI[k].cosa })),
];
/* Le parole che si possono toccare dentro un testo: prima le più lunghe, ognuna una volta sola. */
const PAROLE = VOCI_ENC.flatMap((v) => (v.parole ?? []).map((p) => [p, v.id] as const)).sort((a, b) => b[0].length - a[0].length), DOVE = new Map(PAROLE.map(([p, id]) => [p.toLowerCase(), id]));
const ESATTE = new Set(PAROLE.map(([p]) => p).filter((p) => p != p.toLowerCase() && !p.includes(" ")));
const CERCA = new RegExp(`(?<![\\p{L}])(${PAROLE.map(([p]) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])`, "giu");
export function spezza(t: string, massimo = 3): (string | { id: string; p: string })[] {
  const o: (string | { id: string; p: string })[] = [], visti = new Set<string>(); let i = 0;
  for (const m of t.matchAll(CERCA)) { if (visti.size >= massimo) break; const p = m[0], id = DOVE.get(p.toLowerCase()); if (!id || visti.has(id) || ([...ESATTE].some((x) => x.toLowerCase() == p.toLowerCase()) && !ESATTE.has(p))) continue; visti.add(id); if (m.index > i) o.push(t.slice(i, m.index)); o.push({ id, p }); i = m.index + p.length; }
  if (i < t.length) o.push(t.slice(i)); return o;
}
