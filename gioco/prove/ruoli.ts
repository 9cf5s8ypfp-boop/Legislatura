/* Le due serie separate: si comincia già al governo, o già all'opposizione, e si gioca fino al voto successivo. */
import { writeFileSync } from "node:fs";
import { alternativa } from "../src/motore/fatica";
import { blocchi, intenzioni } from "../src/motore/elezioni";
import { consenso } from "../src/motore/parlamento";
import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto, gioca, mosseFatte, uso, type Stile } from "./robot";
const [ruolo, stile, n, seme, chi, file] = process.argv.slice(2), R: unknown[] = [];
const polo = (S: Stato) => blocchi(S, intenzioni(S)).find((b) => b.partiti.includes(S.io.partito))!.voti;
for (let i = 0; i < +n!; i++) for (const p of chi!.split(",")) {
  let err = "", S: Stato; const g = (+seme! * 90001 + i * 6007 + p.charCodeAt(0) * 41 + p.charCodeAt(1)) | 0;
  try { S = dopoIlVoto(p, ruolo as "governo" | "opposizione", g); } catch { R.push({ p, manca: 1 }); continue; }
  const leg = S.legislatura, da = S.mese, c0 = polo(S); let mesi = 0, dentro = 0, fine = 0, alt = 0, cons = 0, ultimo = c0, cadute = 0, socio = 0, lead = S.io.leadership; const governi = new Set([S.governo.dal]);
  try {
    gioca(S, stile as Stile, S.mese + 64, (S) => { if (S.legislatura != leg) return; mesi++; if (S.ruolo == ruolo) dentro++; if (S.ruolo != "governo" && S.governo.partiti.includes(p)) socio++; if (!governi.has(S.governo.dal)) { governi.add(S.governo.dal); cadute++; } ultimo = polo(S); cons = consenso(S); alt = alternativa(S).v; lead = S.io.leadership; }, (S) => { if (!fine && S.legislatura != leg) fine = S.ruolo == "governo" ? 2 : S.governo.partiti.includes(p) ? 1 : -1; });
  } catch (e) { err = String((e as Error).stack).slice(0, 240); }
  R.push({ p, mesi, dentro, socio, cadute, c0: +c0.toFixed(1), c1: +ultimo.toFixed(1), cons: +cons.toFixed(1), alt, lead: Math.round(lead), fine, da, app: S.statistiche.approvate, boc: S.statistiche.bocciate, unita: Math.round(S.partiti[p]?.unita ?? 0), err });
}
writeFileSync(file!, JSON.stringify({ ruolo, stile, R, uso, mosse: mosseFatte }));
