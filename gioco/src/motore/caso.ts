/* Il caso: numeri casuali che dipendono solo dalla partita.
   Stesso salvataggio, stesse mosse, stesso risultato: così ogni difetto si può riprodurre. */
import type { Stato } from "./tipi";

export function caso(S: Stato): number {
  S.caso = (S.caso + 0x6d2b79f5) | 0;
  let t = S.caso;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** Curva a campana: media 0, scarto 1. */
export function campana(S: Stato): number {
  const a = Math.max(1e-9, caso(S));
  return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * caso(S));
}
export const pesca = <T>(S: Stato, l: readonly T[]): T => l[Math.floor(caso(S) * l.length)]!;
export function pescaPesata<T>(S: Stato, l: readonly (readonly [number, T])[]): T | undefined {
  const tot = l.reduce((a, x) => a + Math.max(0, x[0]), 0);
  if (tot <= 0) return undefined;
  let r = caso(S) * tot;
  for (const [p, x] of l) if ((r -= Math.max(0, p)) <= 0) return x;
  return l[l.length - 1]![1];
}
export const tra = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const logistica = (x: number) => 1 / (1 + Math.exp(-x));
export const somma = (l: number[]) => l.reduce((a, b) => a + b, 0);
/** Probabilità che una campana superi z. */
export function oltre(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? p : 1 - p;
}
