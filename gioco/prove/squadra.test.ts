import { describe, expect, it } from "vitest";
import { LEGGI } from "../src/contenuti/leggi";
import { QUESTIONE, QUESTIONI } from "../src/contenuti/questioni";
import { VOCI } from "../src/contenuti/paese";
import { arrotonda, INDICATORI, ORDINE_IND, sePassa, valori } from "../src/motore/indicatori";
import { nuovoIter } from "../src/motore/iter";
import { impedimento } from "../src/motore/leggi";
import { candidatiMinistro } from "../src/motore/politica";
import { socioMinore } from "../src/motore/ruolo";
import { chiediPosto, attesaPosto, muoviSquadra, noRimpasto, probPosto, probResta, rimpasto, risolvi, rispostaMinistro, scelteVita, vivi, type VitaMinistro } from "../src/motore/squadra";
import type { Area, Stato } from "../src/motore/tipi";
import { dopoIlVoto, gioca } from "./robot";

const premier = (): Stato => { for (let i = 0; i < 40; i++) { try { const S = dopoIlVoto("pd", "governo", 500 + i * 7); if (S.ruolo == "governo" && S.governo.partiti.length > 1) return S; } catch { /* altro seme */ } } throw new Error("nessun premier"); };
const alleato = (): Stato => { for (let i = 0; i < 40; i++) { try { const S = dopoIlVoto("m5", "opposizione", 300 + i * 13); if (socioMinore(S)) return S; } catch { /* altro seme */ } } throw new Error("nessun alleato"); };

describe("questioni minori", () => {
  it("ogni questione ha due risposte con effetti su voci vere", () => { for (const q of QUESTIONI) { expect(q.r).toHaveLength(2); for (const r of q.r) { expect(VOCI[r.su]).toBeTruthy(); expect(VOCI[r.giu]).toBeTruthy(); expect(r.su).not.toBe(r.giu); } } });
  it("le risolvono i ministri, a meno che tu voglia decidere tutto", () => {
    const A = premier(); A.coda = []; A.minori = { decido: false, righe: [] }; for (let i = 0; i < 12; i++) { A.mese++; muoviSquadra(A); } expect(A.minori.righe.length).toBeGreaterThan(2); expect(A.coda.some((m) => m.t == "minore")).toBe(false);
    const B = premier(); B.coda = []; B.minori = { decido: true, righe: [] }; for (let i = 0; i < 12; i++) { B.mese++; muoviSquadra(B); } expect(B.coda.filter((m) => m.t == "minore")).toHaveLength(1);
  });
  it("una decisione resta scritta e la risposta del ministro è una delle due", () => { const S = premier(); S.minori = { decido: true, righe: [] }; const q = QUESTIONE[QUESTIONI[0]!.id]!; expect([0, 1]).toContain(rispostaMinistro(S, q)); risolvi(S, q.id, 1, "tu"); expect(S.minori.righe[0]).toMatchObject({ id: q.id, i: 1, chi: "" }); });
});
describe("vita dei ministri", () => {
  const S0 = premier(), a = (Object.keys(S0.ministri) as Area[]).find((x) => S0.ministri[x]!.partito != S0.io.partito)!;
  it("ogni crisi con un ministro ha scelte che si possono giocare", () => { for (const tipo of ["intervista", "dimissioni"] as VitaMinistro["tipo"][]) { const m = { t: "ministro", tipo, area: a, linea: false } as VitaMinistro, l = scelteVita(S0, m); expect(l.length).toBeGreaterThan(1); for (const x of l) { const S = structuredClone(S0); expect(vivi(S, m, x.id).length).toBeGreaterThan(3); expect(S.ministri[a]).toBeTruthy(); } } });
  it("l’interim lo tiene chi guida il governo", () => { const S = structuredClone(S0); vivi(S, { t: "ministro", tipo: "dimissioni", area: a, linea: false } as VitaMinistro, "interim"); expect(S.ministri[a]!.interim).toBeTruthy(); });
  it("la probabilità che resti è sempre incerta", () => { const p = probResta(S0, a); expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(1); });
  it("il rimpasto spetta al premier, non subito e non sempre", () => { const S = structuredClone(S0); S.mese = S.governo.dal + 2; expect(noRimpasto(S)).toBeTruthy(); S.mese = S.governo.dal + 10; expect(noRimpasto(S)).toBeUndefined(); rimpasto(S); expect(S.coda.some((m) => m.t == "squadra")).toBe(true); expect(noRimpasto(S)).toBeTruthy(); expect(noRimpasto(alleato())).toBeTruthy(); });
  it("da premier ogni ministero ha più nomi tra cui scegliere", () => { for (const x of Object.keys(S0.ministri) as Area[]) expect(candidatiMinistro(S0, x).length).toBeGreaterThan(1); });
});
describe("da alleato si tratta", () => {
  const S0 = alleato(), altrui = (Object.keys(S0.ministri) as Area[]).filter((x) => S0.ministri[x]!.partito != S0.io.partito);
  it("chi offre di più ha più probabilità", () => { for (const x of altrui) { const n = probPosto(S0, x, "niente"), f = probPosto(S0, x, "favore"); expect(f).toBeGreaterThanOrEqual(n); expect(n).toBeGreaterThanOrEqual(0); expect(f).toBeLessThanOrEqual(1); } });
  it("dopo una richiesta si aspetta, e se dicono sì il ministero è vostro", () => { let si = 0; for (let i = 0; i < 30; i++) { const S = structuredClone(S0), x = altrui[i % altrui.length]!; S.caso = 1000 + i * 77; chiediPosto(S, x, "favore"); expect(attesaPosto(S, x)).toBeGreaterThan(0); if (S.ministri[x]!.partito == S.io.partito) si++; } expect(si).toBeGreaterThan(0); expect(si).toBeLessThan(30); });
});
describe("i sei indicatori", () => {
  it("sono sei, con numeri veri per tutta una legislatura", () => { expect(ORDINE_IND).toHaveLength(6); const S = premier(); gioca(S, "medio", S.mese + 40, (S) => { const v = valori(S); for (const k of ORDINE_IND) { expect(Number.isFinite(v[k])).toBe(true); expect(Object.is(arrotonda(k, v[k]), -0)).toBe(false); } }); expect(INDICATORI.voti.nome).toBe("Voti"); });
  it("la previsione di una legge non cambia la partita", () => { const S = premier(), id = Object.keys(LEGGI).find((x) => !LEGGI[x]!.sistema && !impedimento(S, x))!, prima = JSON.stringify(S), p = sePassa(S, nuovoIter(S, id)); expect(JSON.stringify(S)).toBe(prima); for (const v of Object.values(p)) expect(Number.isFinite(v)).toBe(true); });
});
