import { describe, expect, it } from "vitest";
import { causeGuida, incontra, rispondiFazione, smorza } from "../src/motore/fazioni";
import { nuovaPartita } from "../src/motore/partita";
import { dopoIlVoto } from "./robot";

describe("guida e unità del partito", () => {
  it("ascoltare le correnti non toglie mai guida né unità, nemmeno fuori agenda", () => {
    for (const p of ["pd", "fdi", "av"]) {
      const S = nuovaPartita({ partito: p, seme: 5, obiettivi: [] as never }), io = S.partiti[p]!; let volte = 0;
      for (const f of S.fazioni!) { const g = S.io.leadership, u = io.unita, r = incontra(S, f.nome); if (r) { volte++; expect(S.io.leadership).toBeGreaterThan(g); expect(io.unita).toBeGreaterThan(u); } }
      expect(volte).toBeGreaterThan(1);
    }
  });
  it("il pranzo di pace costa poco, e la risposta dice quanto", () => {
    const S = nuovaPartita({ partito: "pd", seme: 9, obiettivi: [] as never }), g = S.io.leadership; rispondiFazione(S, { t: "fazione", nome: S.fazioni![0]!.nome, tipo: "attacco" } as never, 1); expect(g - S.io.leadership).toBeCloseTo(1, 5);
  });
  it("le cause si leggono e non contengono valori strani", () => {
    const S = dopoIlVoto("pd", "governo", 3, [] as never); S.fazioni![0]!.umore = 12; const c = causeGuida(S); expect(c.some((x) => x.testo.includes("rivolta"))).toBe(true); for (const x of c) { expect(x.testo).not.toMatch(/undefined|NaN/); expect(isFinite(x.v)).toBe(true); }
  });
  it("gli sbalzi piccoli rientrano in parte, le batoste restano, un capo nuovo riparte da zero", () => {
    const S = nuovaPartita({ partito: "pd", seme: 9, obiettivi: [] as never }), io = S.partiti.pd!; S.io.leadership = 60; io.unita = 60; smorza(S);
    S.io.leadership = 57; io.unita = 58; smorza(S); expect(S.io.leadership).toBeCloseTo(58.2); expect(io.unita).toBeCloseTo(58.8);
    S.io.leadership = 40; smorza(S); expect(S.io.leadership).toBeLessThan(43); io.leader = "Altro"; S.io.leadership = 30; smorza(S); expect(S.io.leadership).toBe(30);
  });
});
