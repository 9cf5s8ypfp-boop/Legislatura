import { describe, expect, it } from "vitest";
import { ELENCO, LEGGI } from "../src/contenuti/leggi";
import { apriMargine, concedi, libero, margine, nega } from "../src/motore/margine";
import { quadro } from "../src/motore/conti";
import { conto, entraInVigore, mancanti, prezzoPolitico } from "../src/motore/leggi";
import { inAula, nuovoIter, ritira } from "../src/motore/iter";
import { passera } from "../src/motore/parlamento";
import { avanti, carica } from "../src/motore/partita";
import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto } from "./robot";

const governo = (p = "pd", seme = 91) => { const S = dopoIlVoto(p, "governo", seme); S.coda = []; apriMargine(S); return S; };
const cara = (S: Stato, min = 3) => ELENCO.find((L) => L.costo > min && !L.costituzionale && !L.sistema && !S.vigore.some((v) => v.legge == L.id))!.id;

describe("i soldi delle leggi", () => {
  it("il margine esiste anche in una partita cominciata prima, e non cambia guardandolo", () => {
    const S = governo(); delete S.margine; const T = carica(JSON.stringify(S))!, prima = JSON.stringify(T), a = margine(T), b = margine(T);
    expect(a.tot).toBeGreaterThanOrEqual(0); expect(b.tot).toBe(a.tot); expect(JSON.stringify(T)).toBe(prima);
  });
  it("prima paga il margine, il resto lo mette chi hai scelto", () => {
    const S = governo(); S.margine!.tot = 2; S.margine!.usati = 0; S.iter = []; const x = nuovoIter(S, cara(S), { copertura: "imposte" }), c = conto(S, x);
    expect(c.margine).toBeCloseTo(2, 5); expect(c.margine + c.resto).toBeCloseTo(c.costo, 5);
    S.margine!.tot = 40; const d = conto(S, x); expect(d.resto).toBe(0); expect(mancanti(S, x).some((m) => m.chiave == "soldi")).toBe(false);
  });
  it("una legge in Parlamento tiene da parte i suoi soldi, e se la ritiri li restituisce", () => {
    const S = governo(); S.margine!.tot = 40; S.iter = []; const x = nuovoIter(S, cara(S)), prima = libero(S); inAula(S, x);
    expect(libero(S)).toBeLessThan(prima - 1); ritira(S, x); expect(libero(S)).toBeCloseTo(prima, 5);
  });
  it("una legge approvata consuma il margine e pesa sul deficit", () => {
    const S = governo(); S.margine!.tot = 40; S.iter = []; const x = nuovoIter(S, cara(S)), def = quadro(S).deficit, prima = libero(S), v = entraInVigore(S, x, 1);
    expect(v.quota).toBeCloseTo(1, 5); expect(libero(S)).toBeLessThan(prima - 1); expect(quadro(S).deficit).toBeGreaterThan(def);
  });
  it("uffici impreparati: costa di più e arriva più tardi, ma nessuno la vieta", () => {
    const S = governo(), id = ELENCO.find((L) => L.costo > 1 && L.pre.some((x) => x.t == "uffici"))!.id, x = nuovoIter(S, id);
    const tutti = (v: number) => { for (const u of Object.values(S.ministeri!)) u.v = v; }; tutti(75); const bene = conto(S, x); tutti(24); const male = conto(S, x); expect(male.costo).toBeGreaterThan(bene.costo); expect(male.lentezza).toBeGreaterThan(bene.lentezza);
  });
  it("chi paga cambia i voti: nessuna fonte vale per tutti", () => {
    const S = governo("fdi", 7); S.margine!.tot = 0; const id = cara(S), p = (["tagli", "imposte", "patrimoni", "fondi", "deficit"] as const).map((c) => passera(S, nuovoIter(S, id, { copertura: c }))); expect(new Set(p.map((x) => x.toFixed(4))).size).toBeGreaterThan(3);
  });
  it("i soldi non bastano a far passare una legge: le idee contano ancora", () => {
    let respinte = 0, tutte = 0; for (const p of ["pd", "fdi", "fi"]) { const S = governo(p, 33); S.margine!.tot = 60; for (const L of ELENCO) if (!L.sistema && !L.costituzionale && !L.svolta) { tutte++; if (passera(S, nuovoIter(S, L.id)) < 0.4) respinte++; } }
    expect(respinte / tutte).toBeGreaterThan(0.35); expect(respinte / tutte).toBeLessThan(0.95);
  });
  it("una legge a costo zero ha un prezzo politico, e chi chiede soldi se ne ricorda", () => {
    const S = governo(); const l = ELENCO.filter((L) => L.costo == 0 && Math.abs(L.assi.s ?? 0) > 4); expect(l.length).toBeGreaterThan(3); expect(l.some((L) => prezzoPolitico(S, nuovoIter(S, L.id)).divide > 0)).toBe(true);
    const a = Object.values(S.partiti).find((p) => p.id != S.io.partito && S.governo.partiti.includes(p.id)); if (!a) return;
    S.margine = { ...S.margine!, tot: 10, usati: 0, chieste: [{ id: "x", chi: a.nome, partito: a.id, voce: "sanita", mld: 2 }, { id: "y", chi: a.nome, partito: a.id, voce: "scuola", mld: 2 }] }; S.iter = []; const f = a.fiducia;
    concedi(S, "x"); expect(a.fiducia).toBeGreaterThan(f); expect(libero(S)).toBeCloseTo(8, 5); const g = a.fiducia; nega(S, "y"); expect(a.fiducia).toBeLessThan(g); expect(concedi(S, "x")).toBe("");
  });
  it("a gennaio si rifanno i conti", () => { const S = governo(); S.margine!.usati = S.margine!.tot; const anno = S.margine!.anno; let g = 0; while (S.margine!.anno == anno && g++ < 14) { S.coda = []; avanti(S); } expect(S.margine!.anno).toBeGreaterThan(anno); expect(S.margine!.usati).toBeLessThan(2); });
  it("tutte le leggi hanno un conto sensato", () => { const S = governo(); for (const L of Object.values(LEGGI)) { const c = conto(S, nuovoIter(S, L.id)); expect(Number.isFinite(c.costo)).toBe(true); expect(c.lentezza).toBeGreaterThanOrEqual(1); expect(c.margine).toBeGreaterThanOrEqual(0); } });
});
