import { LEGGI } from "../src/contenuti/leggi";
import { describe, expect, it } from "vitest";
import { intenzioni } from "../src/motore/elezioni";
import { carica, nuovaPartita } from "../src/motore/partita";
import { cade, insedia } from "../src/motore/politica";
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
describe("se il governo Schlein cade prima", () => {
  const caduto = (io = "tuo2") => { const S = a(37, io == "tuo2" ? "av" : io, ["pd", "m5", "av"]); S.usati["svolta:m5"] = 27; cade(S, "prova"); return S; };
  it("Salis e la divisione di Avs arrivano nello stesso mese, prima di formare il governo", () => {
    const S = caduto("fi"); muoviSvolte(S); expect(S.partiti.pd!.leader).toBe("Silvia Salis"); expect(S.partiti.verdi).toBeTruthy(); expect(S.partiti.schlein).toBeTruthy(); expect(S.coda.map((m) => m.t)).toEqual(["avviso", "avviso", "formazione"]);
    expect(S.coda.filter((m) => m.t == "formazione")).toHaveLength(1); S.mese = 39; muoviSvolte(S); expect(S.coda).toHaveLength(3);
  });
  it("succede anche riaprendo una partita con la caduta già avvenuta, pure con un governo nuovo", () => {
    const X = carica(JSON.stringify(caduto("fi")))!; expect(X.partiti.pd!.leader).toBe("Silvia Salis"); expect(X.partiti.verdi).toBeTruthy(); const S = caduto("fi"); S.coda = []; insedia(S, ["pd", "m5"], "Stefano Bonaccini"); S.coda = []; S.mese++; const Y = carica(JSON.stringify(S))!; expect(Y.partiti.pd!.leader).toBe("Silvia Salis"); expect(Y.governo.premier).toBe("Stefano Bonaccini"); gioca(Y, "medio", 60);
  });
  it("chi guida Avs sceglie la metà e poi forma il governo", () => { const X = carica(JSON.stringify(caduto()))!; const m = X.coda.find((x) => x.t == "avviso" && x.bivio); expect(m).toBeTruthy(); gioca(X, "attento", 60); });
  it("se cade un altro governo non cambia niente", () => { const S = a(37, "fi", ["fdi", "le", "fi"]); S.usati["svolta:m5"] = 27; cade(S, "prova"); muoviSvolte(S); expect(S.partiti.pd!.leader).toBe("Elly Schlein"); expect(S.partiti.verdi).toBeUndefined(); });
});
describe("Appendino e Alternativa Progressista", () => {
  const pronta = (io = "pp") => { const S = a(DATE.m5, io); S.scadenza = 200; muoviSvolte(S); S.mese = DATE.pd; S.coda = []; muoviSvolte(S); S.coda = []; return S; };
  it("lascia il Movimento, guida il partito e lo porta su diritti e ambiente, una volta sola", () => {
    const S = pronta(); expect(S.partiti.schlein!.leader).toBe("Elly Schlein"); S.mese++; const q = intenzioni(S), n = Object.values(S.partiti).reduce((t, p) => t + p.camera, 0); muoviSvolte(S); const p = S.partiti.schlein!, d = intenzioni(S);
    expect(p.leader).toBe("Chiara Appendino"); expect(p.idea.vuole.every((l) => l in LEGGI)).toBe(true); expect(p.idea.vuole).toContain("matrimonio"); expect(p.idea.vuole).toContain("carbontax"); expect(p.temi).toContain("territorio");
    expect(d.schlein!).toBeGreaterThan(q.schlein!); expect(d.m5!).toBeLessThan(q.m5!); for (const k of ["pd", "fdi", "le"]) expect(Math.abs(d[k]! - q[k]!)).toBeLessThan(0.2);
    expect(Object.values(S.partiti).reduce((t, p) => t + p.camera, 0)).toBe(n); const l = S.coda.length; muoviSvolte(S); expect(S.coda).toHaveLength(l);
  });
  it("una partita già avanti la trova alla riapertura", () => { const S = pronta(), X = carica(JSON.stringify(S))!; expect(X.partiti.schlein!.leader).toBe("Chiara Appendino"); expect(X.coda[0]!.t).toBe("avviso"); expect(carica(JSON.stringify(X))!.coda).toHaveLength(X.coda.length); });
});
