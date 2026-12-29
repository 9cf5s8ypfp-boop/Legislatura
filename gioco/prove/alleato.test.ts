import { describe, expect, it } from "vitest";
import { LINEE_MINISTRI } from "../src/contenuti/linee-ministri";
import { MINISTERI } from "../src/contenuti/paese";
import { cambiaLinea, doti, lineaMinistro } from "../src/motore/ministri";
import { LEGGI } from "../src/contenuti/leggi";
import { ministroPer, soci } from "../src/motore/agenda";
import { reazioni, reagisci, tattiche, leggiLoro } from "../src/motore/contro";
import { accorda } from "../src/motore/estere";
import { inAula, nuovoIter } from "../src/motore/iter";
import { impedimento, ministeroDi } from "../src/motore/leggi";
import { cambiaMinistro, candidatiMinistro } from "../src/motore/politica";
import { socioMinore } from "../src/motore/ruolo";
import { indispensabile } from "../src/motore/peso-alleato";
import { pescaVicenda } from "../src/motore/vicende";
import { VICENDE } from "../src/contenuti/vicende";
import type { Area, Stato } from "../src/motore/tipi";
import { dopoIlVoto, gioca } from "./robot";

const alleato = (): Stato => { for (let i = 0; i < 40; i++) { let S: Stato; try { S = dopoIlVoto("m5", "opposizione", 300 + i * 13); } catch { continue; } if (socioMinore(S)) return S; } throw new Error("nessun alleato"); };
describe("alleato di governo", () => {
  const S0 = alleato();
  it("può avere due proposte aperte, tre se è indispensabile", () => {
    const S = structuredClone(S0), l = Object.keys(LEGGI).filter((id) => !LEGGI[id]!.sistema && !LEGGI[id]!.costituzionale && !impedimento(S, id)).slice(0, 4);
    for (const id of l.slice(0, 2)) inAula(S, nuovoIter(S, id)); expect(S.iter.filter((i) => i.autore == "io")).toHaveLength(2); if (indispensabile(S)) { expect(impedimento(S, l[2]!)).toBe(""); inAula(S, nuovoIter(S, l[2]!)); expect(impedimento(S, l[3]!)).toContain("abbastanza proposte"); } else expect(impedimento(S, l[2]!)).toContain("abbastanza proposte");
  });
  it("sceglie solo i propri ministri, e può affidare leggi solo a loro", () => {
    const S = structuredClone(S0), mio = Object.entries(S.ministri).find(([, m]) => m?.partito == S.io.partito)!, altro = Object.entries(S.ministri).find(([, m]) => m && m.partito != S.io.partito)!;
    const c = candidatiMinistro(S, mio[0] as Area).find((x) => x.partito == S.io.partito)!; expect(cambiaMinistro(S, mio[0] as Area, c.nome)).toContain("giura");
    const d = candidatiMinistro(S, altro[0] as Area).find((x) => x.partito == S.io.partito)!; expect(cambiaMinistro(S, altro[0] as Area, d.nome)).toBe("");
    for (const id in LEGGI) { const m = ministroPer(S, id); if (m) { expect(m.partito).toBe(S.io.partito); expect(S.ministri[ministeroDi(LEGGI[id]!.area)]).toBe(m); } }
    expect(soci(S).map((p) => p.id)).toEqual(expect.arrayContaining(S.governo.partiti.filter((p) => p != S.io.partito)));
  });
  it("non vive storie da opposizione e non attacca il proprio governo", () => {
    const S = structuredClone(S0); for (let i = 0; i < 60; i++) { const v = pescaVicenda(S); if (v) expect(VICENDE.find((x) => x.id == v)!.ruolo).not.toBe("opposizione"); }
    const m = { id: VICENDE.find((v) => !v.ruolo && v.scelte.length > 1)!.id, i: 0 }; expect(reazioni(S, m).map((x) => x.id)).toEqual(["difendi", "distanze", "taci"]); expect(reagisci(S, m, "difendi").length).toBeGreaterThan(10);
    for (const i of leggiLoro(S)) expect(tattiche(S, i).map((t) => t.id)).not.toContain("ostruzionismo");
  });
});
describe("lavori del Parlamento", () => {
  it("in sette mesi si propongono circa trenta leggi e se ne approvano almeno ventitré, in media", () => {
    let p = 0, a = 0, n = 0; for (const [chi, r] of [["pd", "governo"], ["fdi", "governo"], ["m5", "opposizione"], ["le", "opposizione"]] as const) for (let k = 0; k < 3; k++) { const S = dopoIlVoto(chi, r, 40 + k * 97), leg = S.legislatura; gioca(S, "medio", S.mese + 7); if (S.legislatura != leg) continue; p += S.lavori!.proposte; a += S.lavori!.leggi; n++; }
    expect(p / n).toBeGreaterThan(28); expect(p / n).toBeLessThan(40); expect(a / n).toBeGreaterThan(22);
  }, 30000);
});
it("in Polonia e in Russia il cognome segue il nome", () => {
  expect(accorda("pol", "Paweł", "Kalinowska")).toBe("Paweł Kalinowski"); expect(accorda("pol", "Zofia", "Zieliński")).toBe("Zofia Zielińska"); expect(accorda("rus", "Pavel", "Orlova")).toBe("Pavel Orlov"); expect(accorda("rus", "Alina", "Gusev")).toBe("Alina Guseva"); expect(accorda("rus", "Nikita", "Belov")).toBe("Nikita Belov");
});
describe("la linea dei ministri", () => {
  it("ogni ministero ha una linea, si cambia una volta ogni sei mesi e un alleato contrario se la prende", () => {
    const S = dopoIlVoto("pd", "governo", 11); for (const [a] of MINISTERI) expect(lineaMinistro(S, a)).toBeDefined();
    const a = MINISTERI.map(([x]) => x).find((x) => LINEE_MINISTRI[x]!.length > 1)!, altra = LINEE_MINISTRI[a]!.find((l) => l.id != lineaMinistro(S, a)!.id)!; expect(cambiaLinea(S, a, altra.id)).not.toBe(""); expect(lineaMinistro(S, a)!.id).toBe(altra.id);
    expect(cambiaLinea(S, a, LINEE_MINISTRI[a]!.find((l) => l.id != altra.id)!.id)).toContain("bisogno di tempo");
    for (const [x] of MINISTERI) { const d = doti(S, x, S.ministri[x]!); for (const v of Object.values(d)) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(100); } }
  });
});
