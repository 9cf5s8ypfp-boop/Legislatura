/* Un governo rimasto con un partito solo: se quel partito se ne va, il governo cade ma il mese continua. */
import { expect, it } from "vitest";
import { nuovaPartita } from "../src/motore/partita";
import { esce } from "../src/motore/politica";
import { gioca } from "./robot";
it("l'ultimo partito lascia il governo e la partita continua", () => {
  for (const [io, solo] of [["av", "av"], ["m5", "pd"], ["fdi", "pd"]] as const) {
    const S = nuovaPartita({ partito: io, seme: 21, obiettivi: ["scuola"] as never }); gioca(S, "medio", 6); if (S.ruolo == "governo") S.ruolo = "opposizione"; S.governo.partiti = [solo]; S.governo.tecnico = false; S.coda = S.coda.filter((x) => x.t != "formazione");
    esce(S, solo); expect(S.governo.partiti.length).toBeGreaterThan(0); expect(S.coda.some((x) => x.t == "formazione")).toBe(true); gioca(S, "medio", S.mese + 12); for (const p of S.governo.partiti) expect(S.partiti[p]).toBeTruthy();
  }
}, 40000);
