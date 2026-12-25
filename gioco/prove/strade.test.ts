/* Le strade aperte ai partiti piccoli, e il logoramento di chi governa da sempre. */
import { describe, expect, it } from "vitest";
import { seggiEsteri } from "../src/motore/estere";
import { incompatibili, agisciAlleato, azioniAlleato } from "../src/motore/politica";
import { nuovaPartita } from "../src/motore/partita";
import { compromesso, opzioniGoverno } from "../src/motore/tempo";
import { probPrimarie } from "../src/motore/contro";
import { LEGGI } from "../src/contenuti/leggi";
import { svolteAperte } from "../src/motore/ordine";
import type { Stato } from "../src/motore/tipi";

const parte = (partito: string): Stato => { const S = nuovaPartita({ partito, obiettivi: [], seme: 4 }); S.scadenza = S.mese + 30; return S; };
describe("entrare in una coalizione", () => {
  it("Azione può chiederlo al Pd, ma prima deve conquistarne la fiducia", () => {
    const S = parte("az"), a = () => azioniAlleato(S, S.partiti.pd!).find((x) => x.id == "aderisci")!; S.partiti.pd!.fiducia = 30; expect(a().no).toMatch(/Serve un rapporto/);
    S.partiti.pd!.fiducia = 90; expect(a().no).toBeUndefined(); const unita = S.partiti.az!.unita; expect(agisciAlleato(S, "pd", "aderisci")).not.toBe(""); expect(S.partiti.az!.polo).toBe(S.partiti.pd!.polo); expect(S.partiti.az!.unita).toBeLessThan(unita); expect(incompatibili(S, "az", "m5")).toBe(false);
  });
  it("chi è già in una coalizione non la vede, e le idee opposte la chiudono", () => { const iv = parte("iv"), fn = parte("fn"); expect(azioniAlleato(iv, iv.partiti.fdi!).some((x) => x.id == "aderisci")).toBe(false); expect(azioniAlleato(fn, fn.partiti.pd!).find((x) => x.id == "aderisci")!.no).toMatch(/idee/); });
  it("alle primarie un partito piccolo parte sfavorito", () => { const S = parte("az"); S.partiti.az!.polo = "cl"; S.io.leadership = 50; expect(probPrimarie(S)).toBeLessThan(0.3); });
});
describe("il nome di compromesso", () => {
  const pronto = (leadership: number, quirinale: number) => { const S = parte("az"); S.partiti.az!.camera = 16; S.partiti.pd!.camera = 110; S.partiti.fi!.camera = 90; S.io.leadership = leadership; S.poteri.quirinale = quirinale; return S; };
  it("conta la stima, non i seggi", () => { const forte = pronto(82, 75), debole = pronto(48, 45), g = (S: Stato) => compromesso(S, [S.partiti.pd!, S.partiti.fi!]); expect(g(forte)).toBeGreaterThan(0.1); expect(g(debole)).toBe(0); expect(g(forte)).toBeLessThanOrEqual(0.17); });
  it("ogni rifiuto dimezza la possibilità, e una forza antisistema non è un compromesso", () => { const S = pronto(72, 60), l = [S.partiti.pd!, S.partiti.fi!], prima = compromesso(S, l); S.tentativi = ["a"]; expect(compromesso(S, l)).toBeCloseTo(prima / 2, 5); S.tentativi = []; S.partiti.az!.antisistema = true; expect(compromesso(S, l)).toBe(0); });
  it("se la maggioranza si rompe, un partito piccolo può proporre un governo di unità, e nasce con chi non governerebbe insieme", () => {
    const S = pronto(85, 80); S.mese += 1; S.contro && (S.contro.credito = 70); for (const p of Object.values(S.partiti)) p.fiducia = 70; const o = opzioniGoverno(S).find((o) => o.motivi.some((m) => m.includes("unità"))); expect(o).toBeDefined(); expect(o!.guida).toBeLessThan(0.2); expect(o!.camera).toBeGreaterThan(200); expect(o!.partiti).not.toContain("fn");
  });
  it("le opzioni restano probabilità", () => { for (const o of opzioniGoverno(pronto(82, 75))) { expect(o.prob).toBeGreaterThanOrEqual(0); expect(o.prob).toBeLessThanOrEqual(1); } });
});
it("in Giappone il primo partito è premiato, ma sotto il 25% può perdere", () => { const g = seggiEsteri("gia", { ldp: 24, cra: 27, ppo: 13, ish: 9, san: 9, mir: 8, jcp: 5 }); expect(g.cra).toBeGreaterThan(g.ldp!); });
it("anche a sinistra una legge elettorale può aprire la strada a un regime, e solo in un Paese spaventato", () => {
  const S = parte("av"), p = S.partiti.av!; expect(LEGGI.frontenazionale!.regola).toBe(LEGGI.acerbo!.regola); expect(svolteAperte(S, p)).not.toContain("frontenazionale");
  Object.assign(S.correnti, { polar: 85, rabbia: 80, conflitto: 80 }); expect(svolteAperte(S, p)).toContain("frontenazionale"); expect(svolteAperte(S, S.partiti.fdi!)).not.toContain("frontenazionale");
});
