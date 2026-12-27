/* La legge elettorale cambia anche i partiti. A parità di idee, regole diverse premiano chi si divide o chi si unisce, chi si distingue o chi somiglia agli altri.
   Tutto è misurato rispetto alla legge di partenza, il premio sopra il 42%: lì ogni spinta vale zero. L'effetto è graduale: servono una o due elezioni.
   Fonti: Maurice Duverger, I partiti politici (1951); Gary Cox, Making Votes Count (1997); Anthony Downs, An Economic Theory of Democracy (1957). */
import type { Partito, Stato } from "./tipi";

/** unione: correre insieme prima del voto; fusione: i piccoli dentro i grandi; scissione: chi se ne va sopravvive; identita: distinguersi invece di parlare a tutti; correnti: i litigi restano in casa; utile: il voto a chi può vincere; soglia: sotto il 5% si resta fuori */
export type Spinta = "unione" | "fusione" | "scissione" | "identita" | "correnti" | "utile" | "soglia";
type Quadro = Record<Spinta, number>;
const q = (unione: number, fusione: number, scissione: number, identita: number, correnti: number, utile: number, soglia = 0): Quadro => ({ unione, fusione, scissione, identita, correnti, utile, soglia });
export const NATURA: Record<string, Quadro> = {
  attuale: q(0, 0, 0, 0, 0, 0), proporzionale: q(-1, -0.8, 1, 1, -0.4, -0.35), tedesco: q(-0.7, 1, -0.2, 0.5, 0, 0, 1),
  mattarellum: q(0.6, 0.4, -0.4, -0.4, 0.4, 0.5), rosatellum: q(0.2, 0.2, -0.1, -0.1, 0.15, 0.15), inglese: q(0.5, 1, -1, -0.6, 1, 1),
  doppioturno: q(-0.25, 0.4, -0.4, -1, 0.5, 0.35), alternativo: q(-0.4, 0, 0, -0.9, 0.3, 0), sindaco: q(0.4, 0.3, -0.3, -0.7, 0.3, 0.4),
};
/** Quanto i partiti si sono abituati alle regole di oggi, da 0 a 1. */
export const adattati = (S: Stato) => (!S.natura || S.natura.sis != S.sistema ? (S.sistema == "attuale" && !S.natura ? 1 : 0) : S.natura.f);
const nuovo = (): Quadro => ({ ...NATURA.attuale! });
/** La forza di una spinta oggi: tra le abitudini di prima e quello che premiano le regole nuove. */
export function spinta(S: Stato, k: Spinta): number { const n = S.natura; if (!n) return 0; const a = n.da[k] ?? 0; return a + ((NATURA[n.sis]?.[k] ?? 0) - a) * n.f; }
const allinea = (S: Stato) => { if (S.natura?.sis == S.sistema || (!S.natura && S.sistema == "attuale")) return; const da = nuovo(); for (const k in da) da[k as Spinta] = spinta(S, k as Spinta); S.natura = { sis: S.sistema, dal: S.mese, da, f: 0 }; };
const estremo = (p: Partito) => p.antisistema || Math.abs(p.pos.e) >= 8 || Math.abs(p.pos.s) >= 9;
/** Un mese in più, o un'elezione, con queste regole. Gli altri partiti ci fanno i conti; quello di chi gioca lo decide chi gioca. */
export function muoviNatura(S: Stato, voto = false) {
  allinea(S); const n = S.natura; if (!n) return; n.f = Math.min(1, n.f + (1 - n.f) * (voto ? 0.35 : 0.018)); const id = spinta(S, "identita");
  for (const p of Object.values(S.partiti)) { if (p.id == S.io.partito) continue; const era = p.deriva ?? 0, ora = id * (estremo(p) ? 0.4 : 1), d = (ora - era) * (voto ? 0.25 : 0.05); if (Math.abs(d) < 0.0005) continue; p.deriva = era + d;
    /* le idee restano quelle: si spostano di poco i toni, verso il proprio popolo o verso il centro */
    for (const a of ["e", "s"] as const) if (Math.abs(p.pos[a]) > 1.5) p.pos[a] = Math.max(-10, Math.min(10, p.pos[a] + Math.sign(p.pos[a]) * d * 1.3)); }
}
/** Il voto utile, gruppo per gruppo uguale: chi non può vincere un collegio o superare la soglia perde una parte di chi lo voterebbe. Resiste chi è forte in un territorio. */
export function votoUtile(S: Stato): Record<string, number> | undefined {
  const u = spinta(S, "utile"), g = spinta(S, "soglia"); if (Math.abs(u) < 0.02 && g < 0.02) return; const ps = Object.values(S.partiti), w = (p: Partito) => p.base * Math.exp(p.spinta); let t = 0; const bl: Record<string, number> = {}, o: Record<string, number> = {};
  for (const p of ps) { const x = w(p); t += x; const k = p.polo ?? p.id; bl[k] = (bl[k] ?? 0) + x; } const vicino = 0.55 + 0.45 * Math.max(0, Math.min(1, (13 - (S.scadenza - S.mese)) / 12));
  for (const p of ps) { const b = (bl[p.polo ?? p.id]! / t) * 100, solo = (w(p) / t) * 100, casa = Math.max(...p.aree) > 1.5 ? 0.4 : 1; o[p.id] = -(u * 0.42 * Math.max(0, 1 - b / 18) * (u > 0 ? casa : 1) + g * 0.3 * Math.max(0, 1 - solo / 6)) * vicino; }
  return o;
}
