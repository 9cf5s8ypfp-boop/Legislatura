/* Dal voto nazionale ai collegi e ritorno. Tutto qui è calcolo puro: stessi voti e stesso dado, stesso risultato.
   Per questo lo spoglio può ricostruire i collegi senza salvarli. */
import { REGIONI } from "../contenuti/regioni";
import { INTERNI, TERRITORI, type Territorio } from "../contenuti/territori";
import { somma, tra } from "./caso";
import type { Partito, Stato } from "./tipi";

export type Voti = Record<string, number>;
/** Un numero a campana che dipende solo dal testo e dal dado: il carattere di un luogo non cambia da un'elezione all'altra. */
export function segnoFisso(testo: string, dado = 0): number {
  let h = 2166136261 ^ dado; for (let i = 0; i < testo.length; i++) h = Math.imul(h ^ testo.charCodeAt(i), 16777619);
  const n = (sale: number) => { let x = h ^ sale; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  return Math.sqrt(-2 * Math.log(Math.max(1e-9, n(0x1f3d)))) * Math.cos(2 * Math.PI * n(0x7a21));
}
export const versante = (p: Partito) => tra((p.pos.s + p.pos.e) / 10, -1, 1);
const REG = Object.fromEntries(REGIONI.map((r) => [r.id, r])), inReg = (id: string) => somma(INTERNI.filter((t) => t.reg == id).map((t) => t.seggi));
/** Quanti elettori ha un collegio, in milioni: la quota della sua Regione in proporzione ai seggi. L'Estero non entra nel conto nazionale. */
export const PESO: Record<string, number> = Object.fromEntries(TERRITORI.map((t) => [t.id, t.reg == "est" ? 0 : (REG[t.reg]!.elettori * t.seggi) / inReg(t.reg)]));
export const PESO_TOTALE = somma(Object.values(PESO));
const normale = (x: Voti): Voti => { const t = somma(Object.values(x)); return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, (v * 100) / t])); };

/** I voti di ogni collegio, costruiti in modo che la loro somma pesata dia esattamente il risultato nazionale. */
export function voteTerritori(S: Stato, q: Voti): Record<string, Voti> {
  const ps = Object.values(S.partiti).filter((p) => q[p.id]! > 0), k = ps.map(() => 1);
  const g = TERRITORI.map((t) => { const r = REG[t.reg], pres = S.regioni?.[t.reg]?.polo; return ps.map((p) => q[p.id]! * (r ? (p.aree[r.area] ?? 1) : 1) * Math.exp(((r?.destra ?? 0) + t.pende) * versante(p) + (pres && pres == p.polo ? 0.03 : 0))); });
  const riga = (x: number[]) => { let t = 0; for (let i = 0; i < x.length; i++) t += x[i]! * k[i]!; return x.map((v, i) => (v * k[i]! * 100) / t); };
  for (let n = 0; n < 40; n++) { const s = ps.map(() => 0); INTERNI.forEach((t) => { const y = riga(g[TERRITORI.indexOf(t)]!), w = PESO[t.id]! / PESO_TOTALE; for (let i = 0; i < y.length; i++) s[i]! += y[i]! * w; }); let e = 0; ps.forEach((p, i) => { const f = q[p.id]! / s[i]!; e = Math.max(e, Math.abs(f - 1)); k[i]! *= f; }); if (e < 1e-7) break; }
  return Object.fromEntries(TERRITORI.map((t, j) => { const y = riga(g[j]!); return [t.id, Object.fromEntries(ps.map((p, i) => [p.id, y[i]!]))]; }));
}
/** Le spinte locali della campagna: chi si concentra in un collegio lì prende di più. */
export type Spinte = Record<string, Voti>;
export const spinge = (V: Record<string, Voti>, sp: Spinte) => Object.fromEntries(Object.entries(V).map(([t, v]) => [t, sp[t] ? normale(Object.fromEntries(Object.entries(v).map(([p, x]) => [p, x * Math.exp(sp[t]![p] ?? 0)]))) : v]));
/** Il risultato nazionale come somma dei collegi. */
export function nazionale(V: Record<string, Voti>): Voti { const o: Voti = {}; for (const t of INTERNI) for (const p in V[t.id]) o[p] = (o[p] ?? 0) + (V[t.id]![p]! * PESO[t.id]!) / PESO_TOTALE; return o; }
export function regionali(V: Record<string, Voti>): Record<string, Voti> { return Object.fromEntries(REGIONI.map((r) => { const l = INTERNI.filter((t) => t.reg == r.id), w = somma(l.map((t) => t.seggi)), o: Voti = {}; for (const t of l) for (const p in V[t.id]) o[p] = (o[p] ?? 0) + (V[t.id]![p]! * t.seggi) / w; return [r.id, o]; })); }

/** Divide i seggi già assegnati a ogni lista tra i luoghi: ogni lista e ogni luogo ricevono esattamente il loro numero.
    `ultimi` dice quanto è stato combattuto l'ultimo seggio di ogni luogo. */
export interface Tabella { seggi: Record<string, Voti>; ultimi: { t: string; a: string; b: string; d: number }[] }
export function tabella(V: Record<string, Voti>, tot: Voti, posti: Record<string, number>): Tabella {
  const ts = Object.keys(posti).filter((t) => posti[t]! > 0), ps = Object.keys(tot).filter((p) => tot[p]! > 0), x = ts.map((t) => ps.map((p) => Math.max(0.01, V[t]?.[p] ?? 0) * posti[t]!));
  for (let n = 0; n < 60; n++) { ps.forEach((p, i) => { let s = 0; for (const r of x) s += r[i]!; for (const r of x) r[i]! *= tot[p]! / s; }); ts.forEach((t, j) => { const s = somma(x[j]!); x[j] = x[j]!.map((v) => (v * posti[t]!) / s); }); }
  const o = x.map((r) => r.map((v) => Math.floor(v + 1e-9))), rp = ps.map((p, i) => tot[p]! - somma(o.map((r) => r[i]!))), rt = ts.map((t, j) => posti[t]! - somma(o[j]!));
  const resti = x.flatMap((r, j) => r.map((v, i) => ({ j, i, f: v - o[j]![i]! }))).sort((a, b) => b.f - a.f), su = new Set<string>();
  for (let giro = 0; giro < 6 && rt.some((v) => v > 0); giro++) for (const { j, i } of resti) if (rp[i]! > 0 && rt[j]! > 0) { o[j]![i]!++; rp[i]!--; rt[j]!--; su.add(j + "," + i); }
  const ultimi = ts.map((t, j) => { const l = resti.filter((z) => z.j == j), a = l.filter((z) => su.has(j + "," + z.i)).at(-1), b = l.find((z) => !su.has(j + "," + z.i) && z.f > 0.02); return a && b ? { t, a: ps[a.i]!, b: ps[b.i]!, d: Math.abs(a.f - b.f) } : null; }).filter((z) => z !== null).sort((a, b) => a.d - b.d);
  return { seggi: Object.fromEntries(ts.map((t, j) => [t, Object.fromEntries(ps.map((p, i) => [p, o[j]![i]!]).filter(([, n]) => (n as number) > 0))])), ultimi };
}
/** Quanti posti spettano a ogni collegio quando in palio ce ne sono n. */
export function postiPer(n: number, luoghi: Territorio[] = TERRITORI): Record<string, number> {
  const t = somma(luoghi.map((x) => x.seggi)), r = luoghi.map((x) => ({ id: x.id, v: (x.seggi * n) / t })), o = Object.fromEntries(r.map((x) => [x.id, Math.floor(x.v)])); let d = n - somma(Object.values(o));
  for (const x of r.sort((a, b) => (b.v % 1) - (a.v % 1))) { if (d-- <= 0) break; o[x.id]!++; } return o;
}
