import { describe, expect, it } from "vitest";
import { intenzioni } from "../src/motore/elezioni";
import { carica, nuovaPartita } from "../src/motore/partita";
import { insedia } from "../src/motore/politica";
import { DATE, dopoCongresso, muoviSvolte, ORIGINI, scegliMeta } from "../src/motore/svolte";
import { congresso } from "../src/motore/tempo";
import type { Stato } from "../src/motore/tipi";
import { gioca } from "./robot";

function a(mese: number, io = "fi", gov = ["fdi", "le", "fi"]): Stato { const S = nuovaPartita({ partito: io, seme: 21, obiettivi: [] }); for (const p of Object.values(S.partiti)) { p.camera = { pd: 110, m5: 60, av: 30, fdi: 100, fi: 50, le: 50 }[p.id] ?? 0; p.senato = Math.round(p.camera / 2); } S.mese = mese; S.scadenza = 52; S.inizioLeg = -8; S.coda = []; insedia(S, gov, S.partiti[gov[0]!]!.leader); S.coda = []; return S; }
const tutti = (S: Stato) => Object.values(S.partiti).reduce((t, p) => t + p.camera, 0);
describe("le svolte del 2030 e del 2031", () => {
  it("nell'aprile 2030 Conte perde il Movimento e vince la corrente delle origini", () => {
    const S = a(DATE.m5 - 1); muoviSvolte(S); expect(S.partiti.m5!.leader).toBe("Giuseppe Conte"); S.mese++; const e = S.partiti.m5!.pos.e; muoviSvolte(S);
    expect(S.partiti.m5!.leader).toBe("Alessandro Di Battista"); expect(S.partiti.m5!.idea.corrente).toBe(ORIGINI); expect(S.partiti.m5!.pos.e).toBeLessThan(e); expect(S.coda[0]!.t).toBe("avviso"); expect(S.partiti.pd!.leader).toBe("Elly Schlein"); const n = S.coda.length; S.mese++; muoviSvolte(S); expect(S.coda).toHaveLength(n);
  });
  it("nell'aprile 2031 Salis guida il Pd con molti voti e Schlein fonda un partito nello stesso campo", () => {
    const S = a(DATE.pd), q = intenzioni(S).pd!, n = tutti(S); muoviSvolte(S); const s = S.partiti.schlein!; expect(S.partiti.pd!.leader).toBe("Silvia Salis"); expect(intenzioni(S).pd!).toBeGreaterThan(Math.min(q + 4, 27)); expect(s.leader).toBe("Elly Schlein"); expect(s.polo).toBe(S.partiti.pd!.polo); expect(tutti(S)).toBe(n); expect(s.camera).toBeGreaterThan(10);
  });
  it("chi perde il partito lascia anche Palazzo Chigi", () => { const S = a(DATE.m5, "fi", ["m5", "pd", "av"]); muoviSvolte(S); expect(S.coda.map((m) => m.t)).toEqual(["avviso", "formazione"]); });
  it("chi guida il partito si gioca la sfida al congresso", () => {
    let vinti = 0, persi = 0; for (const [io, k] of [["m5", "m5"], ["pd", "pd"]] as const) for (let i = 0; i < 30; i++) {
      const S = a(DATE[k], io), capo = S.partiti[io]!.leader; muoviSvolte(S); const m = S.coda.find((x) => x.t == "congresso")!; expect(m).toBeTruthy(); if (m.t != "congresso") return; S.caso = i * 991 + 5; congresso(S, true, m.sfidante); const ora = S.partiti[io]!.leader;
      if (ora == capo) { vinti++; expect(S.partiti.schlein).toBeUndefined(); } else { persi++; expect(ora).toBe(io == "m5" ? "Alessandro Di Battista" : "Silvia Salis"); expect(S.io.nome).toBe(ora); expect(!!S.partiti.schlein).toBe(io == "pd"); }
    } expect(vinti).toBeGreaterThan(8); expect(persi).toBeGreaterThan(8); expect(dopoCongresso(a(5, "m5"), "Pacifisti", "x")).toBe("");
  });
  it("le partite già avanti trovano i fatti come storia avvenuta, una volta sola", () => {
    const S = a(46), X = carica(JSON.stringify(S))!; expect(X.partiti.m5!.leader).toBe("Alessandro Di Battista"); expect(X.partiti.pd!.leader).toBe("Silvia Salis"); expect(X.diario.find((d) => d.t.startsWith("Alessandro Di Battista guida ora"))!.m).toBe(DATE.m5); const Y = carica(JSON.stringify(X))!; expect(Y.coda).toHaveLength(X.coda.length); expect(Object.keys(Y.partiti)).toHaveLength(Object.keys(X.partiti).length);
    const T = carica(JSON.stringify(a(26)))!; expect(T.partiti.m5!.leader).toBe("Giuseppe Conte");
  });
  it("chi è fermo a marzo 2030 lo vede ad aprile, con qualunque partito", () => {
    for (const io of ["tuo", "av", "fdi", "pp"]) { const S = nuovaPartita(io == "tuo" ? { partito: "tuo", fonda: { idee: "diritti", nome: "Libere Tutte", leader: "Ada Prova", colore: "" }, seme: 7, obiettivi: [] } : { partito: io, seme: 7, obiettivi: [] }); gioca(S, "medio", 26); const X = carica(JSON.stringify(S))!; const c = X.partiti.m5; gioca(X, "medio", 29); if (c) expect(X.usati["svolta:m5"]).toBeLessThan(30); gioca(X, "medio", 60); }
  });
});
describe("Alleanza Verdi e Sinistra si divide prima delle politiche", () => {
  it("Sinistra Italiana parte dal 6%, i Verdi Italiani dal 5%, e i punti li perde solo Fratelli d'Italia", () => {
    const S = a(47); S.usati["svolta:m5"] = 27; S.usati["svolta:pd"] = 39; muoviSvolte(S); expect(S.partiti.verdi).toBeUndefined(); S.mese = 48; const q = intenzioni(S), n = tutti(S); muoviSvolte(S); const d = intenzioni(S);
    expect(d.av!).toBeCloseTo(6, 0); expect(d.verdi!).toBeCloseTo(5, 0); expect(S.partiti.av!.nome).toBe("Sinistra Italiana"); expect(S.partiti.verdi!.nome).toBe("Verdi Italiani"); for (const k in q) if (k != "av" && k != "fdi") expect(Math.abs(d[k]! - q[k]!)).toBeLessThan(0.25); expect(d.fdi!).toBeLessThan(q.fdi!); expect(tutti(S)).toBe(n);
  });
  it("non succede al voto del 2027, e chi guida l'alleanza sceglie una metà", () => {
    const P = a(-2, "av"); P.scadenza = 1; muoviSvolte(P); expect(P.partiti.verdi).toBeUndefined();
    const S = a(49, "av"); muoviSvolte(S); const m = S.coda.find((x) => x.t == "avviso" && x.bivio)!; expect(m).toBeTruthy(); S.coda = [m]; scegliMeta(S, "verdi"); expect(S.io.partito).toBe("verdi"); expect(S.fazioni!.length).toBeGreaterThan(1); S.coda = []; gioca(S, "attento", 80); expect(S.mese).toBe(80);
  });
});
