import { describe, expect, it } from "vitest";
import { SISTEMI } from "../src/contenuti/sistemi";
import { intenzioni } from "../src/motore/elezioni";
import { inAula, nuovoIter, approva } from "../src/motore/iter";
import { adattati, muoviNatura, NATURA, spinta } from "../src/motore/natura";
import { carica } from "../src/motore/partita";
import { come, leggeDi, scenario } from "../src/motore/scenari";
import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto, gioca } from "./robot";
const S0 = (p = "pd", r: "governo" | "opposizione" = "governo", seme = 91) => { const S = dopoIlVoto(p, r, seme); S.coda = []; return S; };
const abitua = (S: Stato, sis: string, mesi = 120) => { S.sistema = sis; for (let i = 0; i < mesi; i++) muoviNatura(S); };

describe("la legge elettorale cambia i partiti", () => {
  it("ogni sistema ha le sue spinte, una spiegazione e una legge", () => { expect(Object.keys(NATURA).sort()).toEqual(Object.keys(SISTEMI).sort()); for (const k in SISTEMI) { expect(come(k).length).toBeGreaterThan(1); if (k != "attuale") expect(leggeDi(k)).toBeTruthy(); } });
  it("con la legge di partenza non cambia nulla, anche nelle partite vecchie", () => { const S = S0(), prima = JSON.stringify(S), T = carica(prima)!; for (let i = 0; i < 24; i++) muoviNatura(T); expect(T.natura).toBeUndefined(); expect(spinta(T, "unione")).toBe(0); expect(intenzioni(T)).toEqual(intenzioni(carica(prima)!)); });
  it("l'effetto è graduale", () => { const S = S0(); abitua(S, "inglese", 3); expect(adattati(S)).toBeLessThan(0.1); abitua(S, "inglese", 24); const due = adattati(S); expect(due).toBeLessThan(0.5); muoviNatura(S, true); expect(adattati(S)).toBeGreaterThan(due + 0.1); abitua(S, "inglese", 60); expect(adattati(S)).toBeGreaterThan(0.75); });
  it("cambiando ancora si riparte dalle abitudini di prima, senza salti", () => { const S = S0(); abitua(S, "proporzionale"); const u = spinta(S, "unione"); expect(u).toBeLessThan(-0.7); S.sistema = "inglese"; muoviNatura(S); expect(Math.abs(spinta(S, "unione") - u)).toBeLessThan(0.05); abitua(S, "attuale", 300); expect(Math.abs(spinta(S, "unione"))).toBeLessThan(0.05); });
  it("nei collegi i piccoli soli perdono voti utili, nel proporzionale no", () => { const S = S0(), piccolo = Object.values(S.partiti).filter((p) => !p.polo && Math.max(...p.aree) <= 1.5 && p.base < 4)[0]!, prima = intenzioni(S)[piccolo.id]!, T = carica(JSON.stringify(S))!; abitua(S, "inglese"); abitua(T, "proporzionale"); expect(intenzioni(S)[piccolo.id]!).toBeLessThan(prima); expect(intenzioni(T)[piccolo.id]!).toBeGreaterThan(intenzioni(S)[piccolo.id]!); });
  it("le idee si spostano di poco e quelle di chi gioca restano sue", () => { const S = S0(), io = { ...S.partiti.pd!.pos }, era = Object.fromEntries(Object.values(S.partiti).map((p) => [p.id, { ...p.pos }])); abitua(S, "doppioturno", 200); expect(S.partiti.pd!.pos).toEqual(io); for (const p of Object.values(S.partiti)) { expect(Math.abs(p.pos.e - era[p.id]!.e)).toBeLessThan(1.5); expect(Math.abs(p.pos.s - era[p.id]!.s)).toBeLessThan(1.5); } });
  it("una legge su misura unisce gli avversari e resta nella memoria", () => { const S = S0(), f = S.fronte; const it = nuovoIter(S, leggeDi("inglese")!); inAula(S, it); approva(S, it); expect(S.sistema).toBe("inglese"); expect(S.fronte).toBeGreaterThan(f); expect(S.fatti.some((x) => x.tipo == "regole_voto")).toBe(true); expect(JSON.stringify(S.fatti)).not.toMatch(/undefined/); });
  it("guardare uno scenario non cambia la partita e i seggi sono sempre 400", () => { const S = S0("av", "opposizione"), prima = JSON.stringify(S); for (const k in SISTEMI) { const x = scenario(S, k); expect(Object.values(x.seggi).reduce((a, b) => a + b, 0)).toBe(400); } expect(JSON.stringify(S)).toBe(prima); });
  it("una partita lunga con ogni sistema resta sana", () => { for (const [i, k] of ["proporzionale", "tedesco", "inglese", "doppioturno"].entries()) { const S = S0(["pd", "fdi", "pp", "iv"][i]!, "opposizione", 40 + i); S.sistema = k; gioca(S, "medio", S.mese + 90, (S) => { for (const id of S.governo.partiti) expect(S.partiti[id]).toBeTruthy(); }); expect(JSON.stringify(S)).not.toMatch(/NaN/); } }, 60000);
});
