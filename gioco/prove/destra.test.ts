/* La correzione a una sola partita che divide la destra in due coalizioni. */
import { describe, expect, it } from "vitest";
import { dividiDestra } from "../src/motore/correzioni"; import { nomeDelPolo } from "../src/motore/coalizione"; import { intenzioni } from "../src/motore/elezioni"; import { avanti, carica } from "../src/motore/partita";
import { decidi, dopoIlVoto } from "./robot";
const sua = () => { const S = dopoIlVoto("pp", "opposizione", 90); S.coda = []; S.mese = 30; S.scadenza = 48; S.usati["svolta:m5"] = 27; S.usati["ritocco:urne"] = 13; return S; };
describe("la destra divisa", () => {
  it("due coalizioni, Lega con Zaia, sondaggi fermi, una volta sola", () => {
    const S = sua(), q = intenzioni(S); expect(dividiDestra(S, true)).toBe(true); const d = intenzioni(S); for (const k in q) expect(Math.abs(q[k]! - d[k]!)).toBeLessThan(0.1);
    expect(S.partiti.fdi!.polo).toBe(S.partiti.fn!.polo); expect(S.partiti.le!.polo).toBe("cd"); expect(S.partiti.fi!.polo).toBe("cd"); expect(S.partiti.fdi!.polo).not.toBe("cd"); expect(S.partiti.le!.leader).toBe("Luca Zaia"); expect(nomeDelPolo(S, S.partiti.fdi!.polo)).toBe("Destra radicale"); expect(dividiDestra(S, true)).toBe(false);
  });
  it("le altre partite non cambiano", () => { const S = sua(); delete S.usati["ritocco:urne"]; const X = carica(JSON.stringify(S))!; expect(X.divisi).toBeUndefined(); expect(X.partiti.fdi!.polo).toBe("cd"); });
  it("restano separate fino al voto", () => { const S = sua(); dividiDestra(S, true); const leg = S.legislatura; for (let i = 0; i < 40 && S.legislatura == leg; i++) { decidi(S, "medio"); if (S.partiti.fdi && S.partiti.fi) expect(S.partiti.fdi.polo).not.toBe(S.partiti.fi.polo); avanti(S); } });
});
