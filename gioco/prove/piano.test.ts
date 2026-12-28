/* Il piano dei governi in crisi: ogni governo reagisce a Pil, deficit e spread secondo le sue idee, con un voto e un prezzo. */
import { describe, expect, it } from "vitest";
import { LEGGI } from "../src/contenuti/leggi";
import { carica, nuovaPartita } from "../src/motore/partita";
import { bilancioDiOggi, manovraAltrui } from "../src/motore/manovra";
import { contaPiano, ideeDi, malanno, muoviPiano, proponiPiano, riforme, ricetta, rispondiPiano, scelteRisposta, type Risposta } from "../src/motore/piano";
import { insedia } from "../src/motore/politica";
import type { Stato } from "../src/motore/tipi";
import { gioca } from "./robot";
const con = (ps: string[], io = "fn", tecnico = false): Stato => { let S = nuovaPartita({ partito: io, seme: 77, obiettivi: ["scuola"] as never }); gioca(S, "nulla", 4); for (let i = 1; ps.some((p) => !S.partiti[p]); i++) { S = nuovaPartita({ partito: io, seme: 77 + i, obiettivi: ["scuola"] as never }); gioca(S, "nulla", 4); } S.coda = []; const tot = ps.length; for (const p of Object.values(S.partiti)) p.camera = ps.includes(p.id) ? Math.floor(240 / tot) : p.id == io ? 20 : 10; insedia(S, ps, tecnico ? "Carlo Cottarelli" : S.partiti[ps[0]!]!.leader, tecnico); S.governo.dal = S.mese - 3; S.scadenza = S.mese + 50; S.coda = []; return S; };
const crisi = (S: Stato) => { S.conti.crescita = -1; S.conti.spread = 260; S.conti.ultimoDeficit = 4; return S; };
describe("i governi reagiscono alla crisi", () => {
  it("riconosce che cosa non va", () => { const S = con(["pd", "m5"]); S.conti.crescita = 0.8; S.conti.spread = 110; S.conti.ultimoDeficit = 2.7; expect(malanno(S)).toBeUndefined(); S.conti.crescita = -0.5; expect(malanno(S)).toBe("crescita"); S.conti.spread = 260; expect(malanno(S)).toBe("entrambi"); S.conti.crescita = 0.8; expect(malanno(S)).toBe("conti"); });
  it("destra, sinistra e tecnici hanno ricette diverse", () => {
    const d = ricetta(con(["fdi", "fi", "le"]), "conti"), s = ricetta(con(["pd", "m5", "av"]), "conti"), t = ricetta(con(["pd", "fi", "iv"], "fn", true), "conti");
    expect(d.spese.wel!).toBeLessThan(0); expect(d.entrate.patrimoni).toBeUndefined(); expect(s.entrate.patrimoni!).toBeGreaterThan(0); expect(s.spese.wel ?? 0).toBeGreaterThanOrEqual(0); expect(t.spese.pen!).toBeLessThan(0);
  });
  it("le riforme stanno dentro le idee di chi governa", () => { for (const ps of [["fdi", "fi", "le"], ["pd", "m5", "av"], ["iv", "az", "pe"]]) for (const t of ["conti", "crescita", "entrambi"] as const) { const S = con(ps), l = riforme(S, t); expect(l.length).toBeGreaterThan(0); for (const id of l) for (const p of ps) expect(S.partiti[p]!.idea.mai).not.toContain(id); expect(new Set(l.map((x) => LEGGI[x]!.area)).size).toBe(l.length); } });
  it("il piano nasce, si vota e sposta i conti", () => {
    for (const [ps, tec] of [[["fdi", "fi", "le"], false], [["pd", "m5", "av"], false], [["pd", "fi", "iv"], true]] as const) {
      const S = crisi(con([...ps], "fn", tec)); for (let i = 0; i < 12 && !S.governo.piano; i++) muoviPiano(S); expect(S.governo.piano?.fase).toBe("voto"); expect(S.coda.some((m) => m.t == "piano")).toBe(true);
      const prima = JSON.stringify([S.conti.spese, S.conti.entrate]), t = rispondiPiano(S, "astieniti"); expect(t).toContain("Approvato"); expect(S.governo.piano!.fase).toBe("riforme"); expect(JSON.stringify([S.conti.spese, S.conti.entrate])).not.toBe(prima); expect(S.coda.some((m) => m.t == "piano")).toBe(false); expect(S.memorie.some((m) => m.v < 0)).toBe(true);
    }
  });
  it("ogni risposta funziona, da fuori e da dentro", () => { for (const io of ["fn", "fi"]) for (const id of ["appoggia", "contratta", "astieniti", "attacca"] as Risposta[]) { const S = crisi(con(["fdi", "fi", "le"], io)); proponiPiano(S, "entrambi"); if (!scelteRisposta(S).some((x) => x.id == id && !x.no)) continue; expect(rispondiPiano(S, id)).toMatch(/Approvato|Respinto/); } });
  it("chi gioca può far mancare i voti", () => { const S = crisi(con(["pd", "m5"], "av")); S.partiti.av!.camera = 60; proponiPiano(S, "conti"); const v = contaPiano(S, S.governo.piano!, "attacca"), w = contaPiano(S, S.governo.piano!, "appoggia"); expect(w.si).toBeGreaterThan(v.si + 40); });
  it("nessuna manovra altrui svuota gli uffici", () => { for (const ps of [["fdi", "fi", "le"], ["pd", "m5", "av"]]) { const S = crisi(con(ps)); for (let i = 0; i < 8; i++) { manovraAltrui(S); S.conti.spese = S.manovra!.spese; S.conti.entrate = S.manovra!.entrate; S.conti.altreEntrate -= 0.3; } expect(bilancioDiOggi(S).spese.alt).toBeGreaterThan(5.9); } });
  it("le partite vecchie ritrovano uffici credibili, senza cambiare il deficit", () => { const S = con(["pd", "m5"]); delete S.usati.ufficisani; S.conti.spese.alt = 4.6; S.voci.uffici = 31; const e = S.conti.altreEntrate, X = carica(JSON.stringify(S))!; expect(X.conti.spese.alt).toBeCloseTo(6.1); expect(X.conti.altreEntrate - e).toBeCloseTo(1.5); expect(X.voci.uffici).toBeGreaterThanOrEqual(42); });
  it("i tecnici guardano a conti ed Europa", () => { const S = con(["pd", "fi", "iv"], "fn", true); expect(ideeDi(S).u).toBeGreaterThan(4); });
});
