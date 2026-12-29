/* Posizioni del partito, Nato, Consiglio europeo, Parlamento europeo, uffici: regole e coerenza. */
import { describe, expect, it } from "vitest";
import { DOSSIER } from "../src/contenuti/dossier"; import { ATTI, TEMI_NATO, TEMI_UE } from "../src/contenuti/tavoli";
import { capacita } from "../src/motore/uffici"; import { IDS, lineaOra } from "../src/motore/dossier"; import { avanti, carica } from "../src/motore/partita"; import { nonPuoiDire, prendiPosizione, posizione } from "../src/motore/posizioni";
import { composizione, contaPe, italiani, miei, nonPuoiGruppo, opzioniGruppo, scegliGruppo, votaPe } from "../src/motore/strasburgo"; import { conta, pesoNato, pesoUe, recepisci, scegliNato, tavoliDi, temaUe, votaTavolo } from "../src/motore/tavoli";
import { decidi, dopoIlVoto, mossa } from "./robot";
const gov = () => dopoIlVoto("pd", "governo", 77), opp = () => dopoIlVoto("pd", "opposizione", 90);
describe("il partito e il mondo", () => {
  it("la posizione è del partito, la linea resta dell’Italia", () => { const S = opp(), era = lineaOra(S, "ue").id; for (const d of IDS) { expect(prendiPosizione(S, d, DOSSIER[d].linee[0]!.id)).toBeTruthy(); expect(posizione(S, d).id).toBe(DOSSIER[d].linee[0]!.id); expect(nonPuoiDire(S, d, DOSSIER[d].linee[1]!.id)).toContain("appena"); } expect(lineaOra(S, "ue").id).toBe(era); });
  it("cambiare idea costa credito", () => { const S = opp(); prendiPosizione(S, "ue", "federale"); S.mese += 8; const l = S.io.leadership; const t = prendiPosizione(S, "ue", "fuori"); if (t) expect(S.io.leadership).toBeLessThan(l); });
});
describe("i tavoli", () => {
  it("il veto ferma solo ciò che chiede l’unanimità", () => { const S = gov(); for (const T of TEMI_UE) { const r = conta(S, T, false); if (T.unanime) expect(r.passa, T.id).toBe(false); expect(r.voti!.reduce((t, v) => t + v.stati, 0)).toBe(27); expect(r.voti!.reduce((t, v) => t + v.abitanti, 0)).toBeCloseTo(100, 0); } });
  it("ogni scelta lascia un testo e numeri sani", () => { for (const X of [gov, opp]) { for (const T of TEMI_UE) for (const v of ["si", "tratta", "no"] as const) { const S = X(); expect(votaTavolo(S, T.id, v).testo).toBeTruthy(); expect(JSON.stringify(S)).not.toContain("null,null"); } for (const T of TEMI_NATO) T.scelte.forEach((_, i) => expect(scegliNato(X(), T.id, i)).toBeTruthy()); } });
  it("bloccare fa pesare meno, applicare le leggi europee evita la multa", () => { const S = gov(), p = pesoUe(S).v; for (let i = 0; i < 3; i++) votaTavolo(S, temaUe("bilancio").id, "no"); expect(pesoUe(S).v).toBeLessThan(p); expect(pesoNato(S).v).toBeGreaterThan(2); const una = S.conti.una; tavoliDi(S).recepire.push({ id: "natura", mese: S.mese }); recepisci(S, { id: "natura" }, "no"); expect(S.conti.una).toBeGreaterThan(una); expect(S.tavoli!.recepire.length).toBe(0); });
});
describe("il Parlamento europeo", () => {
  it("i seggi sono sempre 720, 76 italiani, e ogni voto torna", () => { const S = opp(); expect(composizione(S).reduce((t, g) => t + g.tot, 0)).toBe(720); expect(Object.values(italiani(S)).reduce((a, b) => a + b, 0)).toBe(75) /* più quello della Svp, contato tra gli altri */; for (const A of ATTI) for (const v of ["si", "no", "astieni", null] as const) { const r = contaPe(S, A, v); expect(r.si + r.no + r.ast).toBeLessThanOrEqual(720); expect(r.si + r.no + r.ast).toBeGreaterThan(640); expect(r.gruppi.every((g) => g.si >= 0 && g.no >= 0 && g.ast >= 0)).toBe(true); } });
  it("si vota anche dall’opposizione e si cambia gruppo solo se vicini", () => { const S = opp(); expect(miei(S)).toBeGreaterThan(0); expect(votaPe(S, "salario", "si").testo).toMatch(/sì/); const o = opzioniGruppo(S).find((x) => !nonPuoiGruppo(S, x.id)); if (o) { expect(scegliGruppo(S, o.id)).toBeTruthy(); expect(composizione(S).reduce((t, g) => t + g.tot, 0)).toBe(720); } expect(nonPuoiGruppo(S, "esn")).toBeTruthy(); });
});
describe("uffici e Paesi nuovi", () => {
  it("chi investe trova uffici migliori dopo anni", () => { const S = gov(); for (const k of ["sanita", "scuola"] as const) expect(capacita(S, k)).toBeGreaterThan(20); });
  it("una partita vecchia riceve temi, Cuba e le due Coree", () => {
    const S = opp(); S.mese = 60; for (const k of ["cub", "kor", "prk"]) { delete S.leaderMondo[k]; delete S.estero![k]; delete S.regimi![k]; } delete S.guerre!.cuba; delete S.pe; delete S.tavoli; delete S.ministeri; delete (S.linee as Record<string, unknown>).ue; delete (S.tappe as Record<string, unknown>).ue;
    const T = carica(JSON.stringify(S))!; expect(T.guerre!.cuba).toBeTruthy(); expect(T.leaderMondo.kor!.nome).not.toBe("Lee Jae-myung"); expect(T.leaderMondo.cub!.nome).not.toBe("Miguel Díaz-Canel"); expect(T.estero!.kor!.prossimo).toBeGreaterThan(60); expect(T.linee!.ue).toBeTruthy(); for (let i = 0; i < 24; i++) { avanti(T); decidi(T, "medio"); mossa(T, "medio"); } expect(Object.values(T.voci).every(Number.isFinite)).toBe(true);
  });
});
