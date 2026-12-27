/* Controllo del motore: regole rispettate, conti che tornano, partite che arrivano in fondo. */
import { describe, expect, it } from "vitest";
import { LEGGI } from "../src/contenuti/leggi"; import { togli } from "../src/motore/politica"; import { PARTITI, PROTAGONISTI } from "../src/contenuti/partiti"; import { assegna, intenzioni, SISTEMI } from "../src/motore/elezioni"; import { avanti, data, nuovaPartita } from "../src/motore/partita"; import { accordo, consenso, passera, previsione, vota } from "../src/motore/parlamento"; import { nuovoIter } from "../src/motore/iter"; import { incompatibili, maggioranze } from "../src/motore/politica"; import { cause, meta, NODI, ORDINE } from "../src/motore/rete"; import { scegliEmendamento } from "../src/motore/emendamenti"; import { bilancioDiOggi, prevede } from "../src/motore/manovra"; import { quadro, spreadAtteso } from "../src/motore/conti"; import { impedimento } from "../src/motore/leggi"; import { dopoIlVoto, gioca, type Stile } from "./robot";
const P = (partito = "pd", ruolo: "governo" | "opposizione" = "governo", seme = 7) => dopoIlVoto(partito, ruolo, seme, ["salari", "debito"]);
describe("partenza", () => {
  it("i sondaggi calcolati coincidono con quelli di dicembre 2026", () => { const q = intenzioni(nuovaPartita({ partito: "pd", seme: 7, obiettivi: [] })), t = PARTITI.reduce((a, p) => a + p.sondaggio, 0); for (const p of PARTITI) expect(q[p.id]).toBeCloseTo((p.sondaggio / t) * 100, 0); });
  it("stesso seme e stesse mosse danno la stessa partita", () => { const a = gioca(P(), "attento", 14), b = gioca(P(), "attento", 14); expect(JSON.stringify(a)).toBe(JSON.stringify(b)); });
  it("la spiegazione di un nodo è la formula che lo muove", () => { const S = gioca(P(), "avventato", 10); for (const k of ORDINE) expect(Math.abs(meta(S, k) - Math.max(4, Math.min(96, NODI[k].riposo + 27 * Math.tanh(cause(S, k).reduce((a, x) => a + x.v, 0) / 27))))).toBeLessThan(0.001); });
});
describe("elezioni", () => {
  it("si comincia a maggio 2027 con le Camere sciolte, poi si vota e nasce un governo", () => { for (const p of PROTAGONISTI) { const S = nuovaPartita({ partito: p.partito, seme: 5, obiettivi: [] }); expect(data(S.mese)).toBe("maggio 2027"); expect(impedimento(S, "salmin")).toContain("sciolte"); S.coda = []; avanti(S); expect(S.legislatura).toBe(20); expect(data(S.mese)).toBe("maggio 2027"); expect(S.coda.some((x) => x.t == "elezioni") && S.coda.some((x) => x.t == "formazione")).toBe(true); expect(Object.values(S.partiti).reduce((a, x) => a + x.camera, 0)).toBe(400); { const io = S.partiti[S.io.partito]!; if (S.ruolo == "governo" || io.camera + io.senato > 0) expect(impedimento(S, "salmin")).toBe(""); } } });
  it("ogni sistema assegna tutti i seggi e conta le coalizioni", () => { const S = P(), q = intenzioni(S); for (const s in SISTEMI) for (const n of [400, 200]) { const r = assegna(S, s, q, n); expect(Object.values(r).reduce((a, b) => a + b, 0)).toBe(n); if (s == "alternativo" || s == "inglese") expect(Math.max(...Object.values(r))).toBeLessThan(n * 0.62); } });
});
describe("ideologia", () => {
  it("nessuna maggioranza mette insieme partiti con veti", () => { for (const [p, s] of [["pd", 3], ["fdi", 4]] as const) { const S = gioca(P(p, "governo", s), "avventato", 40); for (const m of maggioranze(S)) for (const a of m.partiti) for (const b of m.partiti) if (a < b) expect(incompatibili(S, a, b)).toBe(false); } });
  it("un alleato non chiede di attenuare una legge che è una sua battaglia", () => { for (let i = 0; i < 60; i++) { const S = P("pd", "governo", i), it = nuovoIter(S, ["patrimoniale", "salmin", "medici", "nidi"][i % 4]!); const e = scegliEmendamento(S, it); if (e?.tipo == "attenua") expect(S.partiti[e.partito]!.idea.vuole.includes(it.legge)).toBe(false); } });
  it("una linea rossa pesa sempre contro", () => { const S = P(); for (const p of Object.values(S.partiti)) for (const l of p.idea.mai) expect(accordo(p, LEGGI[l]!, { forza: "piena", resto: 1 })).toBeLessThan(0); });
  it("la previsione del voto corrisponde ai voti veri", () => { const S = P(); for (const l of ["salmin", "nucleare", "flattax", "consenso"]) { const it = nuovoIter(S, l), p = previsione(S, it, "camera"); let si = 0, ok = 0; for (let i = 0; i < 200; i++) { const v = vota(S, it, "camera"); si += v.si / 200; ok += +v.passa / 200; } expect(Math.abs(si - p.si)).toBeLessThan(5); expect(Math.abs(ok - p.prob)).toBeLessThan(0.15); } expect(passera(S, nuovoIter(S, "salmin"))).toBeGreaterThan(passera(S, nuovoIter(S, "flattax"))); });
});
describe("conti", () => {
  it("più deficit vuol dire più spread", () => { const S = P(), d = quadro(S).deficit; expect(spreadAtteso(S, d + 2)).toBeGreaterThan(spreadAtteso(S, d) + 20); const b = bilancioDiOggi(S); b.spese.san += 0.5; expect(prevede(S, b).deficit).toBeCloseTo(prevede(S, bilancioDiOggi(S)).deficit + 0.5, 5); });
});
describe("partiti che spariscono", () => {
  it("un partito sciolto non lascia emendamenti o crisi in sospeso", () => {
    const S = P(), it = nuovoIter(S, "salmin"); it.emendamento = { partito: "le", tipo: "attenua" } as never; S.iter.push(it); S.coda.push({ t: "emendamento", legge: "salmin" }, { t: "crisi", partito: "le", motivo: "prova" });
    togli(S, "le"); expect(it.emendamento).toBeUndefined(); expect(S.coda.some((m) => m.t == "emendamento" || (m.t == "crisi" && m.partito == "le"))).toBe(false);
  });
});
describe("partite intere", () => {
  for (const [p, r, st, s] of [["pd", "governo", "attento", 1], ["fdi", "governo", "avventato", 2], ["m5", "opposizione", "caso", 3], ["fn", "opposizione", "avventato", 4], ["fi", "governo", "attento", 5], ["pe", "opposizione", "attento", 5], ["le", "governo", "caso", 6], ["az", "opposizione", "attento", 7]] as [string, "governo" | "opposizione", Stile, number][])
    it(`${p}, ${r}, ${st}: dieci anni senza numeri impossibili`, () => { const S = gioca(P(p, r, s), st, 120, (S) => { for (const k of ORDINE) expect(Number.isFinite(cause(S, k).reduce((a, x) => a + x.v, 0))).toBe(true); expect(consenso(S)).toBeGreaterThan(3); expect(consenso(S)).toBeLessThan(85); expect(Number.isFinite(S.conti.debito + S.conti.spread + S.conti.crescita)).toBe(true); expect(Object.values(S.partiti).reduce((a, p) => a + p.camera, 0)).toBe(400); }); expect(JSON.stringify(S).length).toBeLessThan(200000); }, 60000);
});
