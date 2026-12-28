import { describe, expect, it } from "vitest";
import { LEGGI } from "../src/contenuti/leggi"; import { RIFORME } from "../src/contenuti/vicende-riforme"; import { VICENDE } from "../src/contenuti/vicende";
import { approva, nuovoIter } from "../src/motore/iter"; import { carica } from "../src/motore/partita"; import { cognome } from "../src/motore/politica"; import { forzaDi, grandiInVigore, lascito, maturata, metaForza, muoviSegni, rivediProgramma } from "../src/motore/segno"; import { pescaVicenda } from "../src/motore/vicende"; import { dopoIlVoto } from "./robot";
import type { Stato } from "../src/motore/tipi";
const S0 = dopoIlVoto("pd", "governo", 91), P = () => structuredClone(S0);
const fai = (S: Stato, id: string) => { approva(S, nuovoIter(S, id, { forza: "piena" })); const v = S.vigore.find((x) => x.legge == id)!; v.attuata = 1; v.resa = 0.9; v.resto = 1; v.corte = undefined; return v; };
const passa = (S: Stato, mesi: number) => { for (let i = 0; i < mesi; i++) { S.mese++; muoviSegni(S); } };
describe("il segno delle grandi riforme", () => {
  it("la patrimoniale tiene più bassa la forza dei patrimoni, e il segno si consuma piano se viene cancellata", () => {
    const S = P(); fai(S, "patrimoniale"); expect(metaForza(S, "patrimoni")).toBeLessThan(0.9); passa(S, 60); const a = forzaDi(S, "patrimoni"); expect(a).toBeLessThan(0.85);
    S.vigore = S.vigore.filter((v) => v.legge != "patrimoniale"); passa(S, 12); const b = forzaDi(S, "patrimoni"); expect(b).toBeGreaterThan(a); expect(b).toBeLessThan(0.95); passa(S, 400); expect(forzaDi(S, "patrimoni")).toBeGreaterThan(0.97);
  });
  it("vale anche per le riforme dell'altra parte", () => { const S = P(); fai(S, "flattax"); fai(S, "deregola"); passa(S, 60); expect(Math.max(forzaDi(S, "patrimoni"), forzaDi(S, "imprese"))).toBeGreaterThan(1.05); expect(forzaDi(S, "sindacati")).toBeLessThan(1); });
  it("le leggi piccole e quelle trovate all'inizio non lasciano segni", () => { expect(grandiInVigore(P())).toEqual([]); expect(metaForza(P(), "chiesa")).toBe(1); });
  it("i partiti si schierano e dopo anni se ne parla ancora", () => { const S = P(); const v = fai(S, "patrimoniale"); const t: string[] = []; for (let i = 0; i < 90; i++) { S.mese++; muoviSegni(S); t.push(...S.fatti.map((f) => f.tipo)); S.fatti = []; } expect(t).toContain("riforma_dopo"); expect(t).toContain("riforma_contro"); expect(lascito(S, v)).toMatch(/Contano meno/); });
  it("le vicende delle riforme arrivano solo se la riforma c'è", () => { const S = P(), ids = new Set(RIFORME.map((r) => r.id)); for (let i = 0; i < 150; i++) { const v = pescaVicenda(S); if (v) expect(ids.has(v)).toBe(false); } fai(S, "patrimoniale"); S.mese += 30; let n = 0; for (let i = 0; i < 150; i++) { const v = pescaVicenda(S); if (v && ids.has(v)) { n++; expect(VICENDE.find((x) => x.id == v)!.legge).toContain("patrimoniale"); } } expect(n).toBeGreaterThan(5); });
  it("ogni vicenda nasce da grandi riforme vere", () => { for (const r of RIFORME) for (const l of r.legge!) expect(LEGGI[l]?.taglia, l).toBe(3); });
  it("una promessa già realizzata esce dal programma", () => { const S = P(); S.programma = ["patrimoniale", "quattrogiorni"]; fai(S, "patrimoniale"); rivediProgramma(S); expect(S.programma).toEqual(["quattrogiorni"]); });
  it("chi ripropone una grande riforma la trova più matura", () => { const S = P(); expect(maturata(S, "quattrogiorni")).toBe(0); S.bocciate.push({ legge: "quattrogiorni", mese: S.mese - 12 }); expect(maturata(S, "quattrogiorni")).toBeGreaterThan(0); });
  it("i cognomi e i governi già salvati sono giusti", () => { expect(cognome("Ernesto Maria Ruffini")).toBe("Ruffini"); expect(cognome("Alessandro Di Battista")).toBe("Di Battista"); expect(cognome("Giuseppe Conte")).toBe("Conte"); const S = P(); S.governo.nome = "Maria Ruffini I"; expect(carica(JSON.stringify(S))!.governo.nome).toBe("Ruffini I"); });
});
