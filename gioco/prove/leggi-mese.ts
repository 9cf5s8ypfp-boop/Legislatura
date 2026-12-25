/* Quante leggi si propongono e si approvano in sette mesi, a seconda di chi governa: il confronto reale è 29 approvate nei primi sette mesi della XIX legislatura.
   npx tsx prove/leggi-mese.ts <partite per partito> <seme> */
import { haMaggioranza } from "../src/motore/parlamento";
import { socioMinore } from "../src/motore/ruolo";
import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto, gioca, type Stile } from "./robot";
const [n = "2", seme = "1"] = process.argv.slice(2), T: Record<string, { p: number[]; a: number[]; tue: number[] }> = {};
const metti = (k: string, p: number, a: number, t: number) => { const x = (T[k] ??= { p: [], a: [], tue: [] }); x.p.push(p); x.a.push(a); x.tue.push(t); };
for (let i = 0; i < +n; i++) for (const p of ["pd", "m5", "av", "iv", "fdi", "fi", "le"]) for (const st of ["medio", "attento", "nulla"] as Stile[]) for (const r of ["governo", "opposizione"] as const) {
  let S: Stato; try { S = dopoIlVoto(p, r, +seme * 7001 + i * 311 + p.charCodeAt(0) * 17 + p.length); } catch { continue; }
  let da = S.mese, p0 = S.lavori?.proposte ?? 0, a0 = S.lavori?.leggi ?? 0, t0 = S.statistiche.approvate, leg = S.legislatura, gov = S.governo.dal, prima = true;
  const ruolo = (S: Stato) => (S.ruolo == "governo" ? "guidi il governo" : socioMinore(S) ? "alleato di governo" : "opposizione");
  let ru = ruolo(S);
  gioca(S, st, S.mese + 45, (S) => {
    if (S.legislatura != leg || S.governo.dal != gov || S.mese >= S.scadenza || ruolo(S) != ru) { da = S.mese; p0 = S.lavori?.proposte ?? 0; a0 = S.lavori?.leggi ?? 0; t0 = S.statistiche.approvate; leg = S.legislatura; gov = S.governo.dal; ru = ruolo(S); prima = false; return; }
    if (S.mese - da < 7) return; const x = [S.lavori!.proposte - p0, S.lavori!.leggi - a0, S.statistiche.approvate - t0] as const;
    for (const k of ["tutte", ru, `${ru}, ${st}`, `guida ${S.partiti[S.governo.partiti[0]!]!.sigla}${S.governo.tecnico ? " (tecnico)" : ""}`, haMaggioranza(S) ? "maggioranza solida" : "senza maggioranza", ...(prima ? ["primi sette mesi"] : [])]) metti(k, ...x);
    da = S.mese; p0 += x[0]; a0 += x[1]; t0 += x[2]; prima = false;
  });
}
const m = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length, q = (l: number[], x: number) => [...l].sort((a, b) => a - b)[Math.floor(l.length * x)];
for (const [k, x] of Object.entries(T).sort((a, b) => b[1].p.length - a[1].p.length)) console.log(k.padEnd(32), String(x.p.length).padStart(5), "proposte", m(x.p).toFixed(1), "approvate", m(x.a).toFixed(1), `(${q(x.a, 0.05)}-${q(x.a, 0.95)})`, "tue", m(x.tue).toFixed(1));
