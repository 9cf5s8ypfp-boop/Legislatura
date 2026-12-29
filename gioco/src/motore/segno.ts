/* Il segno delle grandi riforme: finché restano in vigore cambiano la forza dei poteri, spostano i partiti, tornano nelle notizie.
   Se una riforma viene cancellata il segno si consuma, ma più piano di come è arrivato. */
import { LEGGI } from "../contenuti/leggi";
import { POTERI, VOCI } from "../contenuti/paese";
import { caso, tra } from "./caso";
import { costoLegge } from "./conti";
import { superata, sorte, riguarda } from "./eredita";
import { attivaLegge, gradimento } from "./leggi";
import { aRegime, effettoCrescita, effettoVoce, grande, peso, vociDi } from "./paese";
import { accordo } from "./parlamento";
import { fatto, nota } from "./politica";
import type { Asse, InVigore, Legge, Partito, Potere, Stato, Voce } from "./tipi";

/** Le grandi riforme nate nella partita, non quelle trovate all'inizio. */
export const grandiInVigore = (S: Stato) => S.vigore.filter((v) => v.dal >= -8 && grande(LEGGI[v.legge]!));
const eta = (S: Stato, v: InVigore) => S.mese - v.dal;
/** Il peso dello Stato alla partenza. */
const PUBBLICO0 = 38;

/** Dove tende la forza di ogni potere: 1 è quella di partenza. */
export function metaForza(S: Stato, k: Potere): number {
  let t = 0; for (const v of grandiInVigore(S)) t += (LEGGI[v.legge]!.poteri?.[k] ?? 0) * peso(v);
  const stato = (S.ordine?.pubblico ?? PUBBLICO0) - PUBBLICO0; if (k == "patrimoni" || k == "imprese") t -= stato * 0.4; if (k == "sindacati") t += stato * 0.15;
  return tra(Math.exp(t / 34), 0.35, 1.8);
}
export const forzaDi = (S: Stato, k: Potere) => S.forze?.[k] ?? 1;

const nomeMinuscolo = (k: Potere) => (k == "bruxelles" || k == "quirinale" ? POTERI[k].nome : POTERI[k].nome.toLowerCase());
/** Che cosa ha lasciato finora una riforma, in parole: numeri del Paese da quando c'è, e chi conta di più o di meno. */
export function lascito(S: Stato, v: InVigore): string {
  const L = LEGGI[v.legge]!, o: string[] = [], p = v.prima;
  const voci = (Object.entries(L.effetti) as [Voce, number][]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
  /* il numero è del Paese, non tutto merito o colpa della legge: se è andato oltre quello che la legge può fare, o al contrario, si dice */
  if (p) for (const [k, x] of voci) { const a = p[k]; if (a === undefined) continue; const b = Math.round(S.voci[k]), d = b - a, n = VOCI[k].nome; o.push(Math.abs(d) < 2 ? `${n}: ancora a ${b} su 100.` : `${n}: da ${a} a ${b} su 100${d * x < 0 ? ", ma per altre ragioni" : Math.abs(d) > Math.abs(aRegime(L, k)) * 1.3 + 2 ? ", e non solo per questa legge" : ""}.`); }
  const c = costoLegge(S, v); if (Math.abs(c) > 0.5) o.unshift(`${c < 0 ? "Porta allo Stato" : "Costa"} ${Math.abs(c).toFixed(1).replace(".", ",")} miliardi l’anno.`);
  const pot = (Object.entries(L.poteri ?? {}) as [Potere, number][]).filter(([, x]) => Math.abs(x) > 5).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2).filter(([k, x]) => (forzaDi(S, k) - 1) * x > 0.04), giu = pot.filter(([, x]) => x < 0).map(([k]) => nomeMinuscolo(k)), su = pot.filter(([, x]) => x > 0).map(([k]) => nomeMinuscolo(k));
  const t = o.join(" ");
  return [t, giu.length ? `Contano meno di prima: ${giu.join(" e ")}.` : "", su.length ? `Contano di più: ${su.join(" e ")}.` : ""].filter(Boolean).join(" ");
}

/** Che cosa sta spostando adesso, separato da tutto il resto. */
export function valeOggi(v: InVigore): string {
  const L = LEGGI[v.legge]!, l = vociDi(v).map((k) => ({ n: VOCI[k].nome, x: effettoVoce(v, k) })).filter((y) => Math.abs(y.x) >= 1).sort((a, b) => Math.abs(b.x) - Math.abs(a.x)).slice(0, 4), c = effettoCrescita(v), segna = (x: number, d: number) => (x > 0 ? "+" : "−") + Math.abs(x).toFixed(d).replace(".", ",");
  return [...l.map((y) => `${y.n} ${segna(y.x, 0)}`), ...(Math.abs(c) >= 0.05 ? [`Pil ${segna(c, 1)}% l’anno`] : [])].join(", ");
}
const anni = (m: number) => { const a = Math.round(m / 12); return a <= 1 ? "Un anno" : ["", "", "Due", "Tre", "Quattro", "Cinque", "Sei", "Sette", "Otto", "Nove", "Dieci"][a] ? `${["", "", "Due", "Tre", "Quattro", "Cinque", "Sei", "Sette", "Otto", "Nove", "Dieci"][a]} anni` : `${a} anni`; };
const verso = (p: Partito, L: Legge, q: number) => { for (const a in L.assi) { const x = L.assi[a as Asse]!; p.pos[a as Asse] = tra(p.pos[a as Asse] + Math.sign(x) * q * Math.min(1, Math.abs(x) / 6), -10, 10); } };
const piena = { forza: "piena" as const, resto: 1 };

/** Come si riorganizzano i partiti intorno a una grande riforma. */
function schiera(S: Stato, v: InVigore) {
  const L = LEGGI[v.legge]!, n = eta(S, v), g = gradimento(L), altri = Object.values(S.partiti).filter((p) => p.id != S.io.partito && p.base > 1.5), voto = (p: Partito) => accordo(p, L, piena);
  if (n > 8 && !S.usati["segnoA:" + L.id] && caso(S) < 0.07) {
    const p = altri.filter((p) => voto(p) < -1.2).sort((a, b) => b.base * -voto(b) - a.base * -voto(a))[0]; S.usati["segnoA:" + L.id] = S.mese;
    if (p) { if (!p.idea.mai.includes(L.id)) p.idea.mai.push(L.id); p.idea.vuole = p.idea.vuole.filter((x) => x != L.id); verso(p, L, -0.6); p.unita = tra(p.unita + 6, 20, 96); p.spinta += tra(0.01 - g * 0.006, 0, 0.02); fatto(S, "riforma_contro", 7, { p: p.nome, leader: p.leader, legge: L.nome, area: L.area }); nota(S, `${p.nome} promette di cancellare «${L.nome}».`); }
  }
  if (n > 14 && !S.usati["segnoB:" + L.id] && caso(S) < 0.05) {
    /* chi l'ha voluta non si ferma: chiede il passo dopo */
    const p = altri.filter((p) => voto(p) > 1.2).sort((a, b) => b.base * voto(b) - a.base * voto(a))[0]; S.usati["segnoB:" + L.id] = S.mese;
    const poi = p && Object.values(LEGGI).filter((x) => x.id != L.id && x.taglia == 3 && !x.svolta && !x.contro?.includes(L.id) && !x.sistema && !/^(no_|mod_)/.test(x.id) && !attivaLegge(S, x.id) && !p.idea.vuole.includes(x.id) && !p.idea.mai.includes(x.id) && Object.keys(L.assi).some((a) => (x.assi[a as Asse] ?? 0) * L.assi[a as Asse]! > 9)).map((x) => ({ x, v: accordo(p, x, piena) })).filter((y) => y.v > 0.8).sort((a, b) => b.v - a.v)[0]?.x;
    if (p && poi) { p.idea.vuole.push(poi.id); verso(p, L, 0.4); fatto(S, "riforma_avanti", 6, { p: p.nome, leader: p.leader, legge: L.nome, poi: poi.nome, area: L.area }); nota(S, `Dopo «${L.nome}», ${p.nome} chiede «${poi.nome}».`); }
  }
  if (n > 47 && v.resa > 0.6 && g > -0.2 && !L.svolta && !S.usati["segnoC:" + L.id] && caso(S) < 0.035 + g * 0.01) {
    /* col tempo anche una parte degli avversari smette di volerla cancellare */
    const p = altri.filter((p) => voto(p) < -0.6 && !(S.usati["segnoA:" + L.id] !== undefined && S.mese - S.usati["segnoA:" + L.id]! < 24)).sort((a, b) => voto(b) - voto(a))[0]; S.usati["segnoC:" + L.id] = S.mese;
    if (p) { p.idea.mai = p.idea.mai.filter((x) => x != L.id); verso(p, L, 1.1); p.unita = tra(p.unita - 4, 20, 96); fatto(S, "riforma_accettata", 7, { p: p.nome, leader: p.leader, legge: L.nome, anni: anni(n), area: L.area }); nota(S, `${p.nome} non vuole più cancellare «${L.nome}».`); }
  }
}
/** Una promessa già realizzata da altri, o che non ha più senso, esce dal programma. */
export function rivediProgramma(S: Stato) {
  for (const id of [...S.programma]) {
    const x = id.startsWith("no_") || id.startsWith("mod_") ? sorte(S, riguarda(id)[0]!) : null, fatta = !!attivaLegge(S, id) || (id.startsWith("no_") && x?.s == "cancellata"), vecchia = !fatta && (!!superata(S, id) || (LEGGI[id]!.sistema !== undefined && LEGGI[id]!.sistema == S.sistema));
    if (!fatta && !vecchia) continue; S.programma = S.programma.filter((y) => y != id); nota(S, fatta ? `«${LEGGI[id]!.nome}» esce dal programma: è già legge.` : `«${LEGGI[id]!.nome}» esce dal programma: non serve più.`);
  }
}
export function muoviSegni(S: Stato) {
  const F = (S.forze ??= {}); for (const k in POTERI) { const a = F[k as Potere] ?? 1, m = metaForza(S, k as Potere); /* si perde forza in un paio d'anni, si riconquista in molti di più */ const n = a + (m - a) * (Math.abs(m - 1) > Math.abs(a - 1) ? 0.05 : 0.018); if (Math.abs(n - 1) < 0.004 && Math.abs(m - 1) < 0.004) delete F[k as Potere]; else F[k as Potere] = n; }
  S.conti.media = (S.conti.media ?? S.conti.crescita) + (S.conti.crescita - (S.conti.media ?? S.conti.crescita)) * 0.05;
  rivediProgramma(S); if (S.ordine?.livello == 0) return;
  for (const v of grandiInVigore(S)) {
    if (!v.prima && eta(S, v) < 3) v.prima = Object.fromEntries((Object.keys(LEGGI[v.legge]!.effetti) as Voce[]).map((k) => [k, Math.round(S.voci[k])]));
    schiera(S, v); const n = eta(S, v), L = LEGGI[v.legge]!; if (n < 12 || n % 12 || (n > 36 && n % 24)) continue; const t = lascito(S, v); if (!t) continue;
    const contro = Object.values(S.partiti).filter((p) => p.id != S.io.partito && p.idea.mai.includes(L.id) && p.camera > 0).sort((a, b) => b.base - a.base)[0];
    fatto(S, "riforma_dopo", 6, { anni: anni(n), anni2: anni(n).toLowerCase(), legge: L.nome, testo: t, coda: contro ? `Tra chi vuole ancora cancellarla c’è ${contro.nome}.` : v.resa < 0.6 ? "Negli uffici molte pratiche sono ancora ferme." : "Pochi, ormai, propongono di tornare indietro.", area: L.area });
  }
}
/** Le battaglie perse preparano quelle vinte: una grande riforma discussa più volte spaventa meno. */
export const maturata = (S: Stato, id: string) => { const L = LEGGI[id]; if (!L || !grande(L) || L.svolta) return 0; const n = S.bocciate.filter((b) => b.legge == id && S.mese - b.mese >= 10).length; return Math.min(3, n) * tra(0.3 + gradimento(L) * 0.08, 0.1, 0.45); };
