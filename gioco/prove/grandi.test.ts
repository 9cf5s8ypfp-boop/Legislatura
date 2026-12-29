/* Grandi riforme, programmazione quinquennale, programmi di governo, peso degli alleati. */
import { describe, expect, it } from "vitest";
import { LEGGI, ELENCO } from "../src/contenuti/leggi";
import { SCELTE_RIFORME } from "../src/contenuti/scelte-riforme";
import { aRegime, effettoCrescita, effettoVoce, grande } from "../src/motore/paese";
import { carica } from "../src/motore/partita";
import { avviaPiano, chiudiPiano, decidiRiforma, leggePiano, muoviRiforme, probIndica, rispondiVerifica, scelteVerifica } from "../src/motore/riforme";
import { componi, nasceProgramma, statoPunto } from "../src/motore/programma";
import { conPremier } from "../src/motore/premier";
import { insedia, media } from "../src/motore/politica";
import { pesoAlleato, tira } from "../src/motore/peso-alleato";
import { chiediAlleato, pretese } from "../src/motore/alleato";
import { gradimento } from "../src/motore/leggi";
import type { InVigore, Stato, Voce } from "../src/motore/tipi";
import { dopoIlVoto, gioca } from "./robot";

const legge = (S: Stato, id: string, resa = 1, autore: "io" | "governo" = "io"): InVigore => { const v = { legge: id, forza: "piena", attuata: 0.6, resa, dal: S.mese, autore, copertura: "deficit", resto: 1, mancanti: [], esenti: [] } as unknown as InVigore; S.vigore.push(v); return v; };
const socio = () => { for (let i = 0; i < 12; i++) { const S = dopoIlVoto("m5", "governo", 900 + i * 31); if (S.partiti.pd && S.partiti.pd.camera + S.partiti.m5!.camera > 0) { insedia(S, ["pd", "m5", ...(S.partiti.av ? ["av"] : [])], S.partiti.pd.leader); S.mese += 3; S.coda = []; return S; } } throw new Error("nessuna partita"); };

describe("grandi riforme", () => {
  it("hanno sempre un effetto grande, e fatte male fanno danni", () => {
    for (const L of ELENCO.filter(grande)) { const m = Math.max(...Object.keys(L.effetti).map((k) => Math.abs(aRegime(L, k as Voce)))); expect(m, L.id).toBeGreaterThan(L.effetti && Object.values(L.effetti).every((x) => Math.abs(x!) < 5) ? 2 : 7); }
    const v = { legge: "piano", forza: "piena", attuata: 1, resa: 1, resto: 1 } as InVigore; expect(effettoVoce(v, "sud")).toBeGreaterThan(8); expect(effettoCrescita(v)).toBeGreaterThan(0.15); expect(effettoVoce({ ...v, resa: 0.25 }, "sud")).toBeLessThan(0); expect(effettoVoce({ ...v, resa: 0.25 }, "uffici")).toBeLessThan(effettoVoce(v, "uffici"));
  });
  it("ognuna ha la sua scelta, con vantaggi e prezzi", () => {
    for (const L of ELENCO.filter(grande)) { if (L.id == "piano") continue; const D = SCELTE_RIFORME[L.id]; expect(D, L.id).toBeTruthy(); expect(D!.o.length).toBeGreaterThan(1); expect(new Set(D!.o.map((o) => o.n)).size).toBe(D!.o.length); } for (const id in SCELTE_RIFORME) expect(LEGGI[id], id).toBeTruthy();
  });
  it("il momento arriva una volta sola, e la scelta cambia il Paese", () => {
    const S = dopoIlVoto("pd", "governo", 77); S.coda = []; const v = legge(S, "ferrovie"); muoviRiforme(S); expect(S.coda[0]).toEqual({ t: "riforma", legge: "ferrovie" }); const prima = effettoVoce(v, "industria"); decidiRiforma(S, { t: "riforma", legge: "ferrovie" }, 2, "io"); expect(effettoVoce(v, "industria")).toBeGreaterThan(prima); expect(v.scelta?.chi).toBe("tu"); S.coda = []; S.mese += 6; muoviRiforme(S); expect(S.coda.some((m) => m.t == "riforma")).toBe(false);
  });
  it("chi ha firmato la legge da alleato è più ascoltato di chi sta fuori", () => {
    const S = socio(), a = legge(S, "casepop", 1, "io"), b = { ...a, autore: "governo" as const }; expect(probIndica(S, a, 0)).toBeGreaterThan(probIndica(S, b, 0)); const F = structuredClone(S); F.governo.partiti = F.governo.partiti.filter((p) => p != F.io.partito); expect(probIndica(F, b, 0)).toBeLessThan(probIndica(S, b, 0));
  });
});
describe("piano quinquennale", () => {
  it("si avvia, si verifica ogni anno, si chiude al quinto", () => {
    const S = dopoIlVoto("pd", "governo", 81); S.coda = []; const v = legge(S, "piano"); S.scadenza = S.mese + 200; muoviRiforme(S); expect(S.coda[0]).toEqual({ t: "quinquennio", passo: "avvio" }); avviaPiano(S, { priorita: ["casa", "sanita"], soldi: 1, dove: "periferie" }); S.coda = []; let ver = 0, fine = 0; v.attuata = 1;
    for (let i = 0; i < 62; i++) { S.mese++; muoviRiforme(S); for (const m of S.coda) if (m.t == "quinquennio") { if (m.passo == "verifica") { ver++; const l = scelteVerifica(S).filter((x) => !x.no); rispondiVerifica(S, l[ver % l.length]!); } if (m.passo == "bilancio") { fine++; chiudiPiano(S, "consolida"); } } S.coda = []; }
    expect(ver).toBe(4); expect(fine).toBe(1); expect(leggePiano(S)!.quinq!.chiuso).toBeDefined(); expect(Object.keys(v.extra!.voci).length).toBeGreaterThan(1);
  });
  it("più priorità, meno forza; uffici deboli, meno risultati", () => {
    const corri = (n: Voce[], u: number) => { const S = dopoIlVoto("pd", "governo", 83); const v = legge(S, "piano"); for (const a in S.ministeri) S.ministeri[a as never] = { ...(S.ministeri[a as never] as object), v: u } as never; avviaPiano(S, { priorita: n, soldi: 1, dove: "tutti" }); for (let i = 0; i < 40; i++) { S.mese++; muoviRiforme(S); S.coda = []; } return v.extra!.voci.casa!; };
    expect(corri(["casa"], 55)).toBeGreaterThan(corri(["casa", "sanita", "scuola"], 55)); expect(corri(["casa"], 55)).toBeGreaterThan(corri(["casa"], 36) * 1.5);
  });
});
describe("programma di governo", () => {
  it("ogni governo politico ne ha uno, con una misura impopolare", () => {
    let scomode = 0; for (const [p, i] of [["pd", 1], ["fdi", 2], ["m5", 3], ["fi", 4]] as const) { const S = dopoIlVoto(p, "opposizione", 500 + i * 17); S.mese += 2; S.coda = []; if (S.governo.tecnico) continue; delete S.governo.programma; nasceProgramma(S); const P = S.governo.programma!; expect(P.punti.length).toBeGreaterThan(2); for (const x of P.punti) { expect(LEGGI[x.id]).toBeTruthy(); if (x.scomoda) { scomode++; expect(gradimento(LEGGI[x.id]!)).toBeLessThan(0); } } }
    expect(scomode).toBeGreaterThan(1);
  });
  it("un premier moderato sposta il programma verso il centro", () => {
    const S = socio(), m = media(S, S.governo.partiti); S.governo.premier = "Ernesto Maria Ruffini"; const r = conPremier(S, m); expect(Math.abs(r.e)).toBeLessThan(Math.abs(m.e)); expect(componi(S).punti.length).toBeGreaterThan(2);
  });
  it("guida davvero ciò che arriva in aula", () => {
    let fatte = 0, tot = 0; for (let i = 0; i < 5; i++) { const S = dopoIlVoto("fdi", "opposizione", 1300 + i * 7); gioca(S, "medio", S.mese + 20); const P = S.governo.programma; if (!P) continue; tot += P.punti.length; fatte += P.punti.filter((x) => statoPunto(S, x) != "da fare").length; } expect(tot).toBeGreaterThan(5); expect(fatte / tot).toBeGreaterThan(0.25);
  });
});
describe("alleato di governo", () => {
  it("conta per i seggi, e meno se tira la corda", () => { const S = socio(), a = pesoAlleato(S); expect(a).toBeGreaterThan(0.05); tira(S, 3); expect(pesoAlleato(S)).toBeLessThan(a); });
  it("chiede nella manovra e nella verifica, e ogni risposta è un testo", () => { for (const t of ["manovra", "verifica"] as const) for (const x of pretese(socio(), t)) { const S = socio(); nasceProgramma(S); expect(chiediAlleato(S, t, x.id).length).toBeGreaterThan(5); } });
});
it("una partita salvata prima di queste regole continua", () => { const S = dopoIlVoto("m5", "opposizione", 41); gioca(S, "medio", S.mese + 14); delete S.governo.programma; delete S.corda; for (const v of S.vigore) { delete v.extra; delete v.scelta; delete v.quinq; } const T = carica(JSON.stringify(S))!; expect(T).toBeTruthy(); gioca(T, "medio", T.mese + 30); expect(T.mese).toBeGreaterThan(S.mese); });
