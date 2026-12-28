import { describe, expect, it } from "vitest";
import { DI, FASI, GUERRE, type Fase } from "../src/contenuti/guerre";
import { carica, nuovaPartita } from "../src/motore/partita";
import { avanti } from "../src/motore/partita";
import { durezza, IDG, guerreRecuperate, scioglieRipetute, mosse, motivo, scegliGuerra, seguita, svolta, vento } from "../src/motore/guerre";
import { NODI } from "../src/motore/rete";
import { decidi, dopoIlVoto, mossa } from "./robot";
const via = () => dopoIlVoto("pd", "governo", 77);
describe("le guerre nel mondo", () => {
  it("ogni guerra ha testi, fonti, governi veri e nodi della rete", () => {
    const S = nuovaPartita({ partito: "pd", seme: 1, obiettivi: [] });
    for (const id of IDG) { const G = GUERRE[id]!; for (const k in G.chi) { expect(S.leaderMondo[k], `${id}: ${k}`).toBeTruthy(); expect(DI[k]).toBeTruthy(); } for (const k in G.preme) expect(NODI[k as keyof typeof NODI], k).toBeTruthy(); for (const l of [G.combatte, G.ferma, G.tace, G.tratta, G.pace]) expect(l.length).toBeGreaterThan(0); if (id != "gaza") expect(G.accende.length).toBeGreaterThan(0); expect(G.fonte.url).toMatch(/^https/); }
  });
  it("le guerre stanno in un articolo solo ogni tre mesi, più gli inizi e le paci", () => {
    const S = via(); let mesi = 0, scelte = 0; const insieme: number[] = [];
    for (let i = 0; i < 60; i++) {
      mossa(S, "medio"); avanti(S); for (const m of S.coda) { if (m.t == "guerra") scelte++; if (m.t == "giornale") { const g = m.numero.filter((a) => a.sezione == "Guerre nel mondo"); expect(g.length).toBeLessThanOrEqual(1); if (g[0]) { insieme.push(S.mese); expect(g[0].testo).not.toMatch(/undefined|\{|NaN/); } if (g[0] || m.numero.some((a) => /la guerra (ri)?comincia|si spara|firmata la pace|le armi tacciono/.test(a.titolo))) mesi++; } }
      decidi(S, "medio");
    }
    insieme.slice(1).forEach((x, i) => expect(x - insieme[i]!).toBeGreaterThanOrEqual(3)); expect(insieme.length).toBeGreaterThan(9); expect(mesi).toBeLessThanOrEqual(28); expect(scelte).toBeLessThanOrEqual(5);
  });
  it("i governi del mondo spingono verso le armi o verso un tavolo", () => {
    const S = via(); S.leaderMondo.rus = { nome: "Uno Duro", or: 10, dal: -40 }; const a = vento(S, "ucraina"); expect(motivo(S, "ucraina", true)).toContain("Uno Duro");
    S.leaderMondo.rus = { nome: "Uno Mite", or: 1, dal: S.mese - 4 }; S.regimi!.rus = { ...S.regimi!.rus!, l: 2 }; expect(vento(S, "ucraina")).toBeLessThan(a); expect(motivo(S, "ucraina", false)).toContain("Uno Mite");
    /* conta quanto si è estremi, non da che parte */ S.leaderMondo.isr!.or = 9; const x = durezza(S, "isr"); S.leaderMondo.isr!.or = -9; expect(durezza(S, "isr")).toBe(x);
  });
  it("una guerra comincia, si ferma, ricomincia e finisce; ogni volta si sceglie", () => {
    const S = via(); S.coda = []; S.fatti = []; svolta(S, "taiwan", "crisi"); S.mese += 3; const asia = S.spinte.asia ?? 0; svolta(S, "taiwan", "guerra"); expect(S.spinte.asia!).toBeGreaterThan(asia); expect(S.coda.at(-1)).toMatchObject({ t: "guerra", id: "taiwan", tipo: "inizio" });
    S.coda = []; S.mese += 6; svolta(S, "taiwan", "tregua"); S.mese += 12; svolta(S, "taiwan", "guerra"); expect(S.coda.at(-1)).toMatchObject({ tipo: "ripresa" }); expect(S.guerre!.taiwan!.volte).toBe(1); S.coda = []; S.mese += 12; svolta(S, "taiwan", "accordo"); expect(S.coda.at(-1)).toMatchObject({ tipo: "fine" });
    expect(S.fatti.filter((f) => f.tipo == "guerra").length).toBe(4); for (const f of S.fatti) expect(JSON.stringify(f)).not.toMatch(/undefined|\{nome\}/);
  });
  it("tre scelte per l’Italia, con un prezzo", () => {
    for (const tipo of ["inizio", "ripresa", "fine"] as const) for (const id of IDG) { const l = mosse(via(), { id, tipo }); expect(l.length).toBe(3); break; }
    const S = via(), una = S.conti.una; scegliGuerra(S, { id: "libia", tipo: "inizio" }, "aiuta"); expect(S.conti.una).toBeGreaterThan(una); expect(S.guerre!.libia!.italia).toBe("aiuta");
    const O = dopoIlVoto("pd", "opposizione", 90), u = O.conti.una; scegliGuerra(O, { id: "libia", tipo: "inizio" }, "aiuta"); expect(O.conti.una).toBe(u);
  });
  it("una partita già cominciata riceve le guerre senza cambiare i suoi numeri", () => {
    const S = via(); S.mese = 60; const numeri = (X: typeof S) => JSON.stringify([X.mondo, X.conti, X.voci, X.spinte, X.caso]), con = carica(JSON.stringify(S))!; delete S.guerre; const T = carica(JSON.stringify(S))!; expect(Object.keys(T.guerre!)).toEqual(IDG); expect(numeri(T)).toBe(numeri(con)); for (const k of IDG) { expect(T.guerre![k]!.dal).toBeLessThanOrEqual(60); expect(FASI[T.guerre![k]!.fase as Fase]).toBeTruthy(); } expect(guerreRecuperate(T)).toEqual(guerreRecuperate(T));
  });
});

it("chi aveva risposto più volte alla stessa domanda riparte con una risposta sola", () => {
  const S = via(); S.coda = []; const m = { t: "guerra" as const, id: "libia", tipo: "inizio" as const }; S.coda.push(m); scegliGuerra(S, m, "media"); const una = structuredClone(S); for (let i = 0; i < 4; i++) scegliGuerra(S, m, "media");
  scioglieRipetute(S); expect(S.coda.some((x) => x.t == "guerra")).toBe(false); expect(S.diario.filter((d) => d.t.startsWith("Libia:")).length).toBe(1); expect(S.fatti.filter((f) => f.tipo == "guerra_italia").length).toBe(1); expect(Math.abs(S.poteri.chiesa - una.poteri.chiesa)).toBeLessThan(0.01);
});
