import { describe, expect, it } from "vitest";
import { conta, diNo, nomeSulTavolo, parere, probNo, probRichiesta, richiestePossibili, tavoloAltrui, votoUscita } from "../src/motore/alleanze";
import { mosseAlleato, trattaCon, votoTemi } from "../src/motore/coalizione";
import { assegna, blocchi } from "../src/motore/elezioni";
import { entraInLista, poloVoto } from "../src/motore/lista";
import { governoAutomatico } from "../src/motore/politica";
import { carica, nuovaPartita } from "../src/motore/partita";
import { opzioniGoverno, provaGoverno, rinuncia, scegli } from "../src/motore/tempo";
import type { Stato } from "../src/motore/tipi";

/** Un piccolo partito in una coalizione che ha appena vinto. */
function dopoVoto(camera: Record<string, number> = { pd: 102, m5: 60, av: 29, tuo: 13, iv: 6, fdi: 94, fi: 40, le: 30, fn: 26 }): Stato {
  const S = nuovaPartita({ partito: "tuo", fonda: { idee: "diritti", nome: "Libere Tutte", leader: "Ada Prova", colore: "" }, seme: 7, obiettivi: [] }); S.mese = S.inizioLeg = 52; S.scadenza = 112; S.legislatura = 21; S.governo.dal = 43; S.governo.tecnico = true; S.tentativi = [];
  for (const p of Object.values(S.partiti)) { p.camera = camera[p.id] ?? 0; p.senato = Math.round(p.camera / 2); p.fiducia = 50; } for (const id of ["pd", "m5", "av", "tuo"]) S.partiti[id]!.polo = "polo:tuo"; S.partiti.iv!.polo = null; S.coda = [{ t: "formazione", motivo: "" }]; S.governi = [{ nome: "Schlein I", dal: -8, al: 30 }, { nome: "Schlein II", dal: 30, al: 43 }]; S.ultime = { voti: { pd: 20, m5: 12, av: 5.7, tuo: 2.5, fdi: 25 }, gruppi: {} as never }; return S;
}
describe("il tavolo di chi non guida", () => {
  it("chi porta pochi deputati chiede una cosa sola", () => { const T = tavoloAltrui(dopoVoto())!; expect(T.quota).toBeLessThan(0.1); expect(T.restano).toBe(1); });
  it("chi ha visto cadere due governi non passa se gli alleati indispensabili dicono no", () => { const S = dopoVoto(), T = tavoloAltrui(S)!; expect(T.scartati.map((x) => x.nome)).toContain("Elly Schlein"); expect(T.c.nome).not.toBe("Elly Schlein"); S.governi = []; expect(tavoloAltrui(S)!.c.nome).toBe("Elly Schlein"); });
  it("anche i governi che nascono da soli rispettano quel no", () => { const S = dopoVoto(); governoAutomatico(S); expect(S.governo.premier).not.toBe("Elly Schlein"); expect(S.governo.tecnico).toBe(false); });
  it("il no pesa se i voti servono, e da soli si paga", () => {
    const S = dopoVoto({ pd: 122, m5: 60, av: 29, tuo: 13, fdi: 84, fi: 40, le: 30, fn: 22 }); S.governi = []; for (const p of ["m5", "av"]) S.partiti[p]!.pos = { ...S.partiti.pd!.pos }; const solo = probNo(S, tavoloAltrui(S)!); const B = dopoVoto({ pd: 96, m5: 56, av: 28, tuo: 21, fdi: 100, fi: 40, le: 30, fn: 29 }); B.governi = []; const T = tavoloAltrui(B)!; expect(T.servi).toBe(true); expect(probNo(B, T)).toBeGreaterThan(solo + 0.3);
    let perso = false; for (let i = 0; i < 40 && !perso; i++) { const X = structuredClone(S); X.caso = i * 991; const f = X.partiti.pd!.fiducia; diNo(X); if (!X.tavolo?.passa) continue; perso = true; expect(X.partiti.pd!.fiducia).toBeLessThan(f); expect(tavoloAltrui(X)!.restano).toBe(0); } expect(perso).toBe(true);
  });
  it("si sceglie se entrare, sostenere da fuori o restare fuori", () => {
    const S = dopoVoto(), a = structuredClone(S), b = structuredClone(S), c = structuredClone(S); scegli(a, "ministri"); expect(a.governo.partiti).toContain("tuo"); expect(a.coda.some((m) => m.t == "formazione")).toBe(false);
    scegli(b, "appoggio"); expect(b.governo.partiti).not.toContain("tuo"); expect(b.peso?.appoggio).toBeTruthy(); scegli(c, "opposizione"); expect(c.governo.partiti).not.toContain("tuo"); expect(c.peso?.appoggio).toBeFalsy(); expect(c.partiti.tuo!.polo).toBeNull(); for (const x of [a, b, c]) { expect(x.ruolo).toBe("opposizione"); expect(x.tavolo).toBeUndefined(); }
  });
  it("chi lascia la guida non si ritrova dentro senza averlo scelto", () => { const S = dopoVoto(); expect(rinuncia(S)).toBe(true); expect(S.coda[0]!.t).toBe("formazione"); expect(S.governo.nome).toBe("Meloni"); expect(opzioniGoverno(S)).toHaveLength(0); });
  it("chi ha vinto da solo e lascia l’incarico non blocca la partita", () => { const S = dopoVoto({ tuo: 240, fdi: 100, pd: 60 }); for (const id of ["pd", "m5", "av"]) S.partiti[id]!.polo = null; expect(tavoloAltrui(S)).toBeNull(); expect(rinuncia(S)).toBe(false); expect(S.governo.partiti).toEqual(["tuo"]); expect(S.coda.some((m) => m.t == "formazione")).toBe(false); });
  it("chi chiede Palazzo Chigi e non lo ottiene torna al tavolo", () => { const S = dopoVoto(), o = opzioniGoverno(S)[0]!; expect(o.guida).toBeLessThan(0.3); o.guida = 0; const r = provaGoverno(S, o); expect(r.ok).toBe(false); expect(tavoloAltrui(S)).toBeTruthy(); });
  it("le richieste restano probabilità, e una legge ottenuta arriva in Parlamento", () => { const S = dopoVoto(), T = tavoloAltrui(S)!, R = richiestePossibili(S, T); expect(R.leggi.length).toBeGreaterThan(0); for (const id of R.leggi) { const p = probRichiesta(S, T, { t: "legge", id }); expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(1); } let ok = 0; for (let i = 0; i < 12; i++) { const X = structuredClone(S); X.caso = i * 77; scegli(X, "ministri", [{ t: "legge", id: R.leggi[0]! }]); ok += +X.iter.some((x) => x.legge == R.leggi[0]); } expect(ok).toBeGreaterThan(2); });
  it("un nome sul tavolo c’è sempre e il parere resta tra 0 e 100", () => { const S = dopoVoto(), v = tavoloAltrui(S)!.v; S.tavolo = { no: ["Elly Schlein", "Stefano Bonaccini", "Giuseppe Conte"], usate: 3 }; const n = nomeSulTavolo(S, v); expect(n.ultimo).toBe(true); for (const p of v) { const x = parere(S, S.partiti[p]!, n.c).v; expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(100); } });
});
describe("coalizione e alleanza elettorale", () => {
  it("ogni voto pesa per i voti portati", () => { const S = dopoVoto(), l = ["pd", "m5", "av", "tuo"].map((x) => S.partiti[x]!); expect(conta(S, l, (p) => (p.id == "pd" ? -1 : 1)).passa).toBe(true); expect(conta(S, l, (p) => (p.id == "pd" || p.id == "av" ? -1 : 1)).passa).toBe(false); });
  it("un partito piccolo non caccia da solo un alleato", () => { const S = dopoVoto(), m = S.partiti.m5!; expect(votoUscita(S, m).passa).toBe(false); expect(mosseAlleato(S, m).find((a) => a.id == "rompi")!.no).toContain("dice no"); expect(trattaCon(S, "m5", "rompi")).toBe(""); expect(m.polo).toBe("polo:tuo"); });
  it("un programma che non parla a nessuno non passa", () => { const S = dopoVoto(), suoi = new Set(["pd", "m5", "av"].flatMap((x) => S.partiti[x]!.temi)), altro = (Object.keys(S.voci) as (keyof typeof S.voci)[]).filter((k) => !suoi.has(k)); expect(votoTemi(S, altro.slice(0, 2)).passa).toBe(false); expect(votoTemi(S, [S.partiti.pd!.temi[0]!, S.partiti.m5!.temi[0]!, S.partiti.av!.temi[0]!]).passa).toBe(true); });
  it("la lista comune supera la soglia sommando i voti, e chi è solo per il voto resta fuori dalla coalizione", () => {
    const S = dopoVoto(); S.partiti.tuo!.polo = null; const q = Object.fromEntries(Object.keys(S.partiti).map((k) => [k, 0.1])); Object.assign(q, { fdi: 40, le: 20, pd: 34, tuo: 2.2, pp: 1.4 }); S.partiti.pp!.polo = null; expect(assegna(S, "tedesco", { ...q, tuo: 3, pp: 2.5 }, 400).pp ?? 0).toBe(0);
    expect(entraInLista(S, S.partiti.pp!)).toContain("Potere al Popolo"); expect(assegna(S, "tedesco", { ...q, tuo: 3, pp: 2.5 }, 400).pp).toBeGreaterThan(5); expect(S.partiti.pp!.polo).toBeNull(); S.partiti.tuo!.polo = "polo:tuo"; expect(poloVoto(S, S.partiti.pp!)).toBe("polo:tuo"); expect(blocchi(S, q).find((b) => b.partiti.includes("pp"))!.partiti).toContain("pd"); expect(tavoloAltrui(S)!.v).not.toContain("pp");
  });
  it("dopo il voto il patto finisce, quello nuovo no", () => { const S = dopoVoto(); S.lista = { con: ["tuo", "pp"], dal: 40 }; const X = structuredClone(S); X.lista!.dal = 52; scegli(S, "ministri"); scegli(X, "ministri"); expect(S.lista).toBeUndefined(); expect(X.lista).toBeTruthy(); });
  it("le partite cominciate seguono le idee nuove senza cambiare i voti", () => { const S = dopoVoto(); S.partiti.tuo!.pos = { e: -5, u: 5, s: -10, a: 6, d: -5 }; S.partiti.tuo!.idea.corrente = "Femminismo e diritti"; const X = carica(JSON.stringify(S))!; expect(X.partiti.tuo!.pos.e).toBe(-8); expect(X.lista!.con).toEqual(["tuo", "av", "pp"]); const Y = carica(JSON.stringify(X))!; expect(Y).toEqual(X); });
});
