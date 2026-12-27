import { expect, it } from "vitest";
import { alzaMovimento, correggiVoto } from "../src/motore/correzioni";
import { nuovaPartita } from "../src/motore/partita";
it("la correzione di una partita non tocca le altre", () => { const S = nuovaPartita({ partito: "pd", seme: 7, obiettivi: ["scuola"] as never }), t = JSON.stringify(S); expect(correggiVoto(S)).toBe(false); S.mese = 52; expect(correggiVoto(S)).toBe(false); S.mese = JSON.parse(t).mese; expect(alzaMovimento(S)).toBe(false); expect(JSON.stringify(S)).toBe(t); });
