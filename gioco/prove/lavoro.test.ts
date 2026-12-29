/* Chi governa improvvisando lo paga alle urne, chiunque sia. */
import { describe, expect, it } from "vitest";
import { intenzioni } from "../src/motore/elezioni"; import { lavoro } from "../src/motore/fatica"; import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto } from "./robot";
const quota = (S: Stato) => { const q = intenzioni(S); return S.governo.partiti.reduce((t, p) => t + q[p]!, 0); };
const boccia = (S: Stato, n: number, gov?: boolean) => { for (let i = 0; i < n; i++) S.bocciate.push({ legge: "salario_minimo", mese: S.mese, ...(gov ? { gov } : {}) }); };
describe("come lavora il governo", () => {
  it("le bocciature del governo tolgono voti, da sinistra e da destra", () => { for (const p of ["pd", "fdi"]) { const S = dopoIlVoto(p, "governo", 77), q = quota(S), w = lavoro(S).peso; boccia(S, 4, true); expect(lavoro(S).peso).toBeGreaterThan(w); expect(quota(S)).toBeLessThan(q); } });
  it("vale anche per i governi degli altri", () => { const S = dopoIlVoto("pd", "opposizione", 90), q = quota(S); boccia(S, 4, true); expect(quota(S)).toBeLessThan(q); });
  it("le proposte di altri e le partite vecchie non pesano, e c’è un limite", () => { const S = dopoIlVoto("pd", "governo", 77), w = lavoro(S).peso; boccia(S, 5); expect(lavoro(S).peso).toBe(w); boccia(S, 40, true); expect(lavoro(S).peso).toBeLessThanOrEqual(0.085); });
});
