/* Le grandi serie: tante partite, stili diversi, ogni leader. Scrive una riga per partita: `tsx prove/serie.ts <stile> <partite> <anni> <seme> [leader,...] >> file` */
import { PROTAGONISTI } from "../src/contenuti/partiti";
import { LEGGI } from "../src/contenuti/leggi";
import { consenso } from "../src/motore/parlamento";
import { nuovaPartita } from "../src/motore/partita";
import { gioca, type Stile } from "./robot";
import { appendFileSync } from "node:fs";
const [stile, n, anni, seme, quali, file] = process.argv.slice(2), chi = quali && quali != "tutti" ? quali.split(",") : PROTAGONISTI.map((p) => p.partito);
let righe = ""; const metti = (x: unknown) => { righe += JSON.stringify(x) + "\n"; if (righe.length > 4e5) scrivi(); }, scrivi = () => { if (file) appendFileSync(file, righe); else process.stdout.write(righe); righe = ""; };
for (let i = 0; i < +n!; i++) for (const p of chi) {
  const S = nuovaPartita({ partito: p, seme: (+seme! * 100003 + i * 7919 + p.charCodeAt(0) * 31 + p.charCodeAt(1)) | 0, obiettivi: [S0(p), "sanita", "salari"] as never });
  const voti: unknown[] = []; let leg = S.legislatura, prima = { r: S.ruolo, c: 0, n: 0 }, minimo = 3, storici = 0, ultimo = consenso(S), err = ""; const da = Date.now();
  try {
    gioca(S, stile as Stile, -8 + +anni! * 12, (S) => {
      minimo = Math.min(minimo, S.ordine!.livello); storici = Math.max(storici, Object.values(S.partiti).filter((x) => x.storico).length); if (S.legislatura == leg) { if (S.ruolo == "governo") { prima.n++; } prima.r = S.ruolo; ultimo = consenso(S); }
      else { prima.c = Math.round(ultimo); }
    }, (S) => { if (S.legislatura != leg) { voti.push([S.mese, prima.r[0], prima.n, Math.round(ultimo), S.ruolo[0], +S.governo.partiti.includes(S.io.partito)]); leg = S.legislatura; prima = { r: S.ruolo, c: 0, n: 0 }; } });
  } catch (e) { err = String((e as Error).stack).slice(0, 300); }
  const C = S.conti, st = S.statistiche; metti({ p, st: stile, voti, app: st.approvate, boc: st.bocciate, mg: st.mesiGoverno, min: minimo, liv: S.ordine!.livello, reg: S.ordine!.storia.length, sto: storici, deb: Math.round((C.debito / C.pil) * 100), spr: Math.round(C.spread), dis: +C.disoccupazione.toFixed(1), pub: Math.round(S.ordine!.pubblico), pol: Math.round(S.correnti.polar), np: Object.keys(S.partiti).length, usa: S.regimi!.usa!.l, forti: S.vigore.filter((v) => LEGGI[v.legge]!.svolta).length, ms: Date.now() - da, err });
}
scrivi();
function S0(p: string) { return ({ pd: "scuola", m5: "salari", av: "territorio", pe: "giustizia", iv: "industria", fdi: "sicurezza", fi: "industria", le: "migranti", fn: "migranti", az: "industria" } as Record<string, string>)[p] ?? "scuola"; }
