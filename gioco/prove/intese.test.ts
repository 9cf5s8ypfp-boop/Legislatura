import { describe, expect, it } from "vitest";
import { tavoloAltrui } from "../src/motore/alleanze";
import { blocchi, intenzioni } from "../src/motore/elezioni";
import { muoviIntese, PATTI, proposta, rispondiIntesa } from "../src/motore/intese";
import { casa, poloVoto } from "../src/motore/lista";
import { distanza, haMaggioranza } from "../src/motore/parlamento";
import { carica, nuovaPartita } from "../src/motore/partita";
import { governoTecnico, incompatibili, inconciliabili, insedia, intesaPossibile, sostegnoTecnico, superaTecnico } from "../src/motore/politica";
import { rinuncia, scegli, unMese } from "../src/motore/tempo";
import type { Stato } from "../src/motore/tipi";

/** Un Parlamento diviso in quattro: nessuna maggioranza naturale, ma due coalizioni di sinistra insieme i numeri li hanno. */
function diviso(camera: Record<string, number> = { pd: 101, iv: 5, m5: 62, av: 26, tuo: 31, fdi: 53, fi: 32, le: 21, fn: 69 }): Stato {
  const S = nuovaPartita({ partito: "tuo", fonda: { idee: "diritti", nome: "Libere Tutte", leader: "Ada Prova", colore: "" }, seme: 7, obiettivi: [] }); S.mese = S.inizioLeg = 52; S.scadenza = 112; S.legislatura = 21; S.governo.dal = 40; S.tentativi = []; S.governi = [];
  for (const p of Object.values(S.partiti)) { p.camera = camera[p.id] ?? 0; p.senato = Math.round(p.camera / 2); p.fiducia = 55; p.polo = ["m5", "av", "tuo"].includes(p.id) ? "polo:tuo" : ["fdi", "fi", "le"].includes(p.id) ? "cd" : p.id == "pd" || p.id == "iv" ? "cl" : null; }
  const pd = S.partiti.pd!.pos, m5 = S.partiti.m5!; while (distanza(pd, m5.pos) <= 5.5) m5.pos.u -= 0.5; S.coda = [{ t: "formazione", motivo: "" }]; return S;
}
const versoIlVoto = (seme: number, sistema = "attuale", io = "az") => { const S = nuovaPartita({ partito: io, seme, obiettivi: [] }); S.mese = 46; S.inizioLeg = -7; S.scadenza = 52; S.sistema = sistema; if (sistema != "attuale") S.natura = { sis: sistema, dal: 0, da: { unione: 0, fusione: 0, scissione: 0, identita: 0, correnti: 0, utile: 0, soglia: 0 }, f: 1 }; S.coda = []; return S; };
const patti = (sistema: string) => { let n = 0; for (let i = 0; i < 14; i++) { const S = versoIlVoto(100 + i * 7919, sistema); S.partiti.m5!.polo = S.partiti.av!.polo = "polo:m5"; S.partiti.le!.polo = null; for (S.mese = 46; S.mese < 52; S.mese++) { muoviIntese(S); S.coda = []; } n += S.intese?.length ?? 0; } return n; };

describe("governi che nascono da numeri e accordi", () => {
  it("senza una maggioranza naturale trattano le coalizioni, non arriva un tecnico", () => { const S = diviso(); expect(incompatibili(S, "pd", "m5")).toBe(true); expect(inconciliabili(S, "pd", "m5")).toBe(false); const x = intesaPossibile(S)!; expect(x.largo).toBe(true); expect(x.partiti).toEqual(expect.arrayContaining(["pd", "m5"])); expect(x.partiti).not.toContain("fdi"); expect(tavoloAltrui(S)).not.toBeNull(); });
  it("chi entra in un accordo largo paga qualcosa", () => { const S = diviso(), u = S.partiti.pd!.unita; expect(rinuncia(S)).toBe(true); scegli(S, "ministri"); expect(S.governo.tecnico).toBe(false); expect(haMaggioranza(S)).toBe(true); expect(S.partiti.pd!.unita).toBeLessThan(u); expect(S.fatti.some((f) => f.tipo == "accordo_largo")).toBe(true); });
  it("un governo tecnico non mette insieme nemici dichiarati", () => { for (let i = 0; i < 6; i++) { const S = diviso({ pd: 90, iv: 20, m5: 40, av: 20, tuo: 10, fdi: 90, fi: 60, le: 50, fn: 20 }); S.partiti.fi!.camera += i * 5; S.partiti.fdi!.camera -= i * 5; const l = sostegnoTecnico(S); if (l) expect(l.includes("fdi") && (l.includes("av") || l.includes("pd"))).toBe(false); if (governoTecnico(S)) expect(S.governo.tecnico).toBe(true); } });
  it("un governo tecnico senza senso lascia presto il posto alla politica, anche riaprendo la partita", () => {
    let S = diviso(); S.coda = []; insedia(S, ["pd", "iv", "fdi", "fi", "le"], "Una Persona Terza", true); S.fatti = []; S = carica(JSON.stringify(S))!; S.coda = []; unMese(S); expect(S.coda.some((x) => x.t == "formazione")).toBe(true); expect(tavoloAltrui(S)!.v).toEqual(expect.arrayContaining(["pd", "m5", "tuo"]));
  });
  it("vicino alla fine della legislatura nessuno riapre la trattativa", () => { const S = diviso(); S.coda = []; insedia(S, ["pd", "fdi", "le"], "Una Persona Terza", true); S.mese = 107; superaTecnico(S); expect(S.coda.length).toBe(0); });
});
describe("patti solo per il voto", () => {
  it("contano insieme alle elezioni, ma le coalizioni restano distinte", () => {
    const S = versoIlVoto(3), q = intenzioni(S), prima = blocchi(S, q).length; S.partiti.fn!.polo = null; S.intese = [{ id: "patto:fdi", con: ["cd", casa(S, S.partiti.fn!)], dal: 46 }]; expect(blocchi(S, q).length).toBe(prima - 1); expect(poloVoto(S, S.partiti.fn!)).toBe(poloVoto(S, S.partiti.fdi!)); expect(S.partiti.fn!.polo).toBeNull(); expect(blocchi(S, q, true).length).toBe(prima);
  });
  it("finiscono con la nascita del governo", () => { const S = diviso(); S.intese = [{ id: "patto:pd", con: ["cl", "polo:tuo"], dal: 49 }]; rinuncia(S); scegli(S, "ministri"); expect(S.intese).toBeUndefined(); });
  it("quando cambia la legge elettorale si rifanno da capo", () => { const S = versoIlVoto(5, "doppioturno"); S.intese = [{ id: "patto:fdi", con: ["cd", "solo:fn"], dal: 40 }]; S.natura!.dal = 44; S.mese = 45; S.scadenza = 80; muoviIntese(S); expect(S.intese).toBeUndefined(); });
  it("con i collegi se ne fanno molti, con il doppio turno e il proporzionale pochi", () => { const collegi = patti("mattarellum"), turno = patti("doppioturno"), prop = patti("proporzionale"); expect(collegi).toBeGreaterThan(turno * 2); expect(collegi).toBeGreaterThan(prop * 2); expect(Object.keys(PATTI)).toContain("attuale"); });
  it("a chi gioca si chiede, e la sua coalizione può dire no", () => {
    const S = diviso(); S.mese = 108; S.coda = []; const P = proposta(S, "pd")!; expect(P.insieme).toBeGreaterThan(P.mia.voti); const m = { t: "intesa" as const, con: "pd" }; const T = structuredClone(S);
    expect(rispondiIntesa(T, m, false)).toContain("Dite no"); expect(T.intese).toBeUndefined(); const U = structuredClone(S); for (const k of ["m5", "av"]) { U.partiti[k]!.fiducia = 2; U.partiti[k]!.idea.maiCon.push("pd"); U.partiti[k]!.pos.u = -10; } expect(rispondiIntesa(U, m, true)).toContain("non ti segue"); if (P.passa) { rispondiIntesa(S, m, true); expect(poloVoto(S, S.partiti.tuo!)).toBe(poloVoto(S, S.partiti.pd!)); expect(S.partiti.tuo!.polo).toBe("polo:tuo"); }
  });
});
