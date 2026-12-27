import { describe, expect, it } from "vitest";
import { sorte } from "../src/motore/eredita";
import { EREDITA_ID } from "../src/contenuti/leggi/ereditate";
import { approva, avanzaIter, nomeIter, nuovoIter } from "../src/motore/iter";
import { entraInVigore } from "../src/motore/leggi";
import { tattiche } from "../src/motore/contro";
import { nuovaPartita } from "../src/motore/partita";
import { governoAltrui, insedia } from "../src/motore/politica";
import { daTogliere, nomeTaglio, promette, toglie } from "../src/motore/pulizia";
import type { Stato } from "../src/motore/tipi";

const SINISTRA = ["pd", "m5", "av"], DESTRA = ["fdi", "fi", "le"];
/** Un governo di altri, con i numeri per fare quello che promette. */
function governo(ps: string[], io: string): Stato {
  const S = nuovaPartita({ partito: io, seme: 11, obiettivi: [] }); S.mese = S.inizioLeg = 10; S.scadenza = 70; S.coda = [];
  const quote = [120, 70, 50]; for (const p of Object.values(S.partiti)) { p.camera = 0; p.senato = 0; } ps.forEach((id, i) => { S.partiti[id]!.camera = quote[i]!; S.partiti[id]!.senato = quote[i]! / 2; }); const n = S.partiti[io]!; n.camera = 160; n.senato = 80;
  insedia(S, ps, S.partiti[ps[0]!]!.leader); S.coda = []; return S;
}
const ids = (S: Stato) => daTogliere(S).map((t) => (t.abroga ? "-" : "") + t.legge);
describe("i governi tolgono le leggi contrarie alle loro idee", () => {
  it("la sinistra vuole togliere i decreti sicurezza e il decreto Cutro, la destra no", () => {
    const s = ids(governo(SINISTRA, "fdi")), d = ids(governo(DESTRA, "pd")); for (const x of ["no_sicurezza25", "no_sicurezza26", "no_cutro"]) { expect(s).toContain(x); expect(d).not.toContain(x); }
  });
  it("la destra toglie le leggi della sinistra e rimette quelle cancellate", () => {
    const S = governo(DESTRA, "pd"); for (const l of ["no_sicurezza25", "patrimoniale", "cittadinanza"]) entraInVigore(S, { ...nuovoIter(S, l), autore: "governo" }).dal = 0;
    const d = ids(S); expect(d).toContain("-no_sicurezza25"); expect(d).toContain("-patrimoniale"); expect(ids(governo(SINISTRA, "fdi")).some((x) => x == "-patrimoniale")).toBe(false);
    const it = { ...nuovoIter(S, "no_sicurezza25", { abroga: true }), autore: "governo" as const }; S.iter = [it]; expect(nomeIter(it)).toBe("Rimettere in vigore: Decreto sicurezza del 2025"); expect(sorte(S, EREDITA_ID.sicurezza25!).s).toBe("cancellata"); approva(S, it); expect(sorte(S, EREDITA_ID.sicurezza25!).s).toBe("vigore");
  });
  it("la legge 194 e le unioni civili si toccano solo se è una battaglia dichiarata di chi guida", () => { const S = governo(DESTRA, "pd"); expect(ids(S)).not.toContain("no_l194"); S.partiti.fdi!.idea = { ...S.partiti.fdi!.idea, vuole: ["no_l194"] }; expect(ids(S)).toContain("no_l194"); });
  it("non toglie ciò che ha approvato lui stesso, né ciò che un alleato ha chiesto di lasciare stare", () => {
    const S = governo(DESTRA, "pd"); entraInVigore(S, { ...nuovoIter(S, "patrimoniale"), autore: "governo" }); expect(ids(S)).not.toContain("-patrimoniale"); const T = governo(SINISTRA, "fdi"); T.riserve = ["no_cutro"]; expect(ids(T)).not.toContain("no_cutro");
  });
  it("lo promette al giuramento e poi passa dalle Camere", () => {
    let tolte = 0, inAula = 0; for (const [ps, io] of [[SINISTRA, "fdi"], [DESTRA, "pd"]] as const) for (let k = 0; k < 6; k++) {
      const S = governo([...ps], io); S.caso = 77 + k * 991; for (const l of ["patrimoniale", "no_sicurezza25"]) if (io == "pd") entraInVigore(S, { ...nuovoIter(S, l), autore: "governo" }).dal = 0;
      expect(promette(S).length).toBeGreaterThan(1); const g = S.governo; for (let m = 0; m < 30 && S.governo == g; m++) { S.mese++; governoAltrui(S); inAula += S.iter.filter((i) => toglie(i) && i.fase != "cantiere").length ? 1 : 0; avanzaIter(S); S.coda = []; }
      expect(g.toglie!.length).toBeGreaterThan(1); tolte += S.diario.filter((d) => /^(Cancellata|Torna in vigore)/.test(d.t)).length + S.vigore.filter((v) => /^(no|mod)_/.test(v.legge) && v.dal > 10).length;
    }
    expect(inAula).toBeGreaterThan(12); expect(tolte).toBeGreaterThan(18);
  });
  it("su una cancellazione non si fanno emendamenti, e il nome dice che cosa succede", () => {
    const S = governo(DESTRA, "pd"); entraInVigore(S, { ...nuovoIter(S, "patrimoniale"), autore: "governo" }).dal = 0; const it = { ...nuovoIter(S, "patrimoniale", { abroga: true }), autore: "governo" as const, fase: "commissione" as const }; S.iter = [it];
    expect(tattiche(S, it).find((t) => t.id == "emendamento")!.no).toBeTruthy(); expect(nomeTaglio({ legge: "patrimoniale", abroga: true, peso: 1 })).toMatch(/^Cancellare: /);
  });
});
