import { describe, expect, it } from "vitest";
import { LEGGI } from "../src/contenuti/leggi";
import { avanti, carica } from "../src/motore/partita";
import { coerenza, giocaPeso, haGruppo, mossePeso, sporca, tappa } from "../src/motore/peso";
import { problemi, treProposte } from "../src/motore/proposte";
import { bersagli, giudizioDa, impedito, lancia, mani, sondaggio, toni, votoDa } from "../src/motore/quesito";
import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto } from "./robot";

const contro = (p = "pp", seme = 5) => { const S = dopoIlVoto(p, "opposizione", seme); S.coda = []; return S; };
const mese = (S: Stato) => { S.coda = []; avanti(S); S.coda = S.coda.filter((x) => x.t == "quesito"); };
const primo = (S: Stato) => bersagli(S).find((b) => !b.no)!;

describe("referendum abrogativo", () => {
  it("si può chiedere su leggi vecchie e nuove, mai su quelle costituzionali o di bilancio", () => {
    const S = contro(), l = bersagli(S).filter((b) => !b.no); expect(l.some((b) => b.reale)).toBe(true);
    for (const b of l) { expect(LEGGI[b.id]!.costituzionale ?? false).toBe(false); expect(LEGGI[b.id]!.area).not.toBe("conti"); }
  });
  it("il calendario è quello vero: Corte a febbraio, voto a giugno", () => {
    for (let d = 0; d < 24; d++) { const g = giudizioDa(d), v = votoDa(d); expect(g).toBeGreaterThan(d); expect(((g % 12) + 12) % 12).toBe(1); expect(((v % 12) + 12) % 12).toBe(5); }
  });
  it("chi raccoglie da solo fa più fatica di chi si allea", () => {
    const S = contro(), T = carica(JSON.stringify(S))!, b = primo(S), aiuti = mani(S, b).filter((m) => !m.no && m.id != "regioni").slice(0, 3).map((m) => m.id);
    lancia(S, b.id, []); lancia(T, b.id, aiuti); expect(S.firme!.di).toBe("pp"); if (aiuti.length) expect(T.firme!.passo!).toBeGreaterThan(S.firme!.passo!); expect(impedito(S)).toBeTruthy();
  });
  it("arriva fino in fondo e non resta mai appeso", () => {
    const S = contro("pd", 8), b = primo(S); lancia(S, b.id, mani(S, b).filter((m) => !m.no).map((m) => m.id)); let n = 0; while (S.firme && n++ < 45) mese(S); expect(S.firme).toBeFalsy();
  });
  it("una raccolta cominciata con la versione prima continua", () => {
    const S = contro("pd", 8), b = primo(S); (S as unknown as { firme: unknown }).firme = { legge: b.id, reale: b.reale, punti: 40, di: "pd" }; const T = carica(JSON.stringify(S))!; for (let i = 0; i < 6; i++) mese(T); expect(JSON.stringify(T)).not.toMatch(/NaN/);
  });
  it("la campagna conta: un voto sul governo porta più gente alle urne, restare a casa meno", () => {
    const S = contro(), b = primo(S); lancia(S, b.id); const q = S.firme!; expect(sondaggio(S, q, "governo").aff).toBeGreaterThan(sondaggio(S, q, "merito").aff); expect(sondaggio(S, q, "casa").aff).toBeLessThan(sondaggio(S, q, "no").aff); expect(toni(S, q)).toHaveLength(3);
  });
});

describe("partiti radicali in Parlamento", () => {
  it("senza eletti si sta fuori, con pochi non si ha un gruppo", () => {
    const S = contro(), io = S.partiti.pp!; io.camera = io.senato = 0; expect(tappa(S)).toBe("fuori"); io.camera = 2; expect(haGruppo(S)).toBe(false); expect(tappa(S)).toBe("misto"); io.camera = 20; expect(haGruppo(S)).toBe(true);
  });
  it("sostenere il governo da fuori porta una legge e costa coerenza", () => {
    let trovati = 0; for (let k = 0; k < 24 && !trovati; k++) {
      const S = contro("av", 11 + k), io = S.partiti.av!; io.camera = 30; io.senato = 14; const c = S.partiti[S.governo.partiti[0]!]!; if (S.governo.partiti.includes("av")) continue; io.antisistema = true; io.pos = { ...c.pos }; io.idea = { ...io.idea, maiCon: [] }; c.idea = { ...c.idea, maiCon: [] }; for (const p of S.governo.partiti) S.partiti[p]!.camera = Math.round(S.partiti[p]!.camera * 0.7); S.partiti[S.governo.partiti[0]!]!.fiducia = 75;
      const m = mossePeso(S).find((x) => x.id == "appoggio"); if (!m || m.no) continue; trovati++;
      const prima = coerenza(S), n = S.iter.length; expect(giocaPeso(S, "appoggio")).toBeTruthy(); expect(tappa(S)).toBe("appoggio"); expect(coerenza(S)).toBeLessThan(prima); expect(S.iter.length).toBe(n + 1);
    } expect(trovati).toBe(1);
  });
  it("ogni mossa chiusa dice perché, e nessuna scrive numeri rotti", () => {
    for (const p of ["pp", "fn", "av", "pd"]) { const S = contro(p, 17); for (const m of mossePeso(S)) { expect(m.cosa.length).toBeGreaterThan(5); if (m.no) expect(giocaPeso(S, m.id)).toBe(""); expect(m.cosa + (m.no ?? "")).not.toMatch(/NaN|undefined/); } }
  });
  it("la coerenza riguarda solo i partiti radicali", () => { const S = contro("iv", 17), a = coerenza(S); sporca(S, -20); expect(coerenza(S)).toBe(a); });
});

describe("tre proposte pronte", () => {
  it("per ogni problema ci sono proposte diverse, non ancora in vigore", () => {
    for (const p of ["pd", "fdi", "pp"]) { const S = contro(p, 21); expect(problemi(S)).toHaveLength(4); for (const v of problemi(S)) { const l = treProposte(S, v); expect(l.length).toBeGreaterThan(0); expect(new Set(l.map((x) => x.L.id)).size).toBe(l.length); for (const x of l) { expect(S.vigore.some((y) => y.legge == x.L.id)).toBe(false); expect(x.L.effetti[v] ?? 0).toBeGreaterThan(0); } } }
  });
  it("la radicale è quella più vicina al partito, e guardarle non cambia la partita", () => {
    const S = contro("fdi", 21), prima = JSON.stringify(S); for (const v of problemi(S)) { const l = treProposte(S, v), r = l.find((x) => x.tono == "radicale"), q = l.find((x) => x.tono == "prudente"); if (r && q) expect(r.mia).toBeGreaterThanOrEqual(q.mia - 0.01); } expect(JSON.stringify(S)).toBe(prima);
  });
});
