/* Governi degli altri: la riforma che costa voti quando il Pil è fermo, e il voto anticipato dopo la caduta di Schlein. */
import { describe, expect, it } from "vitest";
import { LEGGI } from "../src/contenuti/leggi"; import { gradimento } from "../src/motore/leggi"; import { intenzioni } from "../src/motore/elezioni";
import { annunciaScomoda, esitoScomoda, malanno, proponiPiano, riformaScomoda } from "../src/motore/piano"; import { cade, insedia } from "../src/motore/politica"; import { chiedeIlVoto, muoviSvolte } from "../src/motore/svolte";
import { dopoIlVoto } from "./robot";
const con = (ps: string[], io = "az") => { const S = dopoIlVoto(io, "opposizione", 44); for (const p of ps) S.partiti[p]!.camera = Math.max(S.partiti[p]!.camera, 210 / ps.length); insedia(S, ps, S.partiti[ps[0]!]!.leader); S.coda = []; S.conti.crescita = -0.5; S.conti.spread = 120; S.conti.ultimoDeficit = 2.6; return S; };
describe("la riforma scomoda", () => {
  it("destra e sinistra ne hanno una, impopolare e utile alla crescita", () => { for (const ps of [["pd", "m5", "av"], ["fdi", "fi", "le"]]) { const S = con(ps); expect(malanno(S)).toBe("crescita"); const id = riformaScomoda(S)!; expect(id).toBeTruthy(); expect(gradimento(LEGGI[id]!)).toBeLessThan(0.1); expect(LEGGI[id]!.crescita).toBeGreaterThanOrEqual(0.05); proponiPiano(S, "crescita"); expect(S.governo.piano!.leggi[0]).toBe(S.governo.piano!.scomoda); } });
  it("proporla costa voti e se passa aiuta la crescita, una volta sola", () => { const S = con(["pd", "m5", "av"]); proponiPiano(S, "crescita"); const id = S.governo.piano!.scomoda!, q = intenzioni(S).pd!; annunciaScomoda(S, id); expect(intenzioni(S).pd!).toBeLessThan(q); const s = S.conti.spread; esitoScomoda(S, id, true); expect(S.governo.piano!.esito).toBe("passata"); expect(S.conti.spread).toBeLessThan(s); const t = S.conti.spread; esitoScomoda(S, id, true); expect(S.conti.spread).toBe(t); });
});
describe("dopo Schlein", () => {
  it("il Pd può chiedere il voto: le Camere si sciolgono e Salis non è ancora premier", () => {
    let voto = 0, no = 0; for (let i = 0; i < 40; i++) { const S = con(["pd", "m5", "av"], "fi"); S.mese = 30; S.scadenza = 52; S.usati["svolta:m5"] = 27; cade(S, "prova"); muoviSvolte(S); S.caso = i * 7717 + 3; if (chiedeIlVoto(S)) { voto++; expect(S.scadenza).toBe(33); expect(S.governo.premier).toBe("Elly Schlein"); expect(S.coda.some((m) => m.t == "formazione")).toBe(false); expect(S.coda.at(-1)!.t).toBe("campagna"); } else { no++; expect(S.coda.some((m) => m.t == "formazione")).toBe(true); } } expect(voto).toBeGreaterThan(8); expect(no).toBeGreaterThan(2);
  });
});
