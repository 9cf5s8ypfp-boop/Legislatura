/* Le grandi serie: tante partite, stili diversi, ogni leader. Scrive una riga per partita: `tsx prove/serie.ts <stile> <partite> <anni> <seme> [leader,...] >> file` */
import { PROTAGONISTI } from "../src/contenuti/partiti";
import type { Stato } from "../src/motore/tipi";
import { LEGGI } from "../src/contenuti/leggi";
import { consenso } from "../src/motore/parlamento";
import { nuovaPartita } from "../src/motore/partita";
import { gioca, mosseFatte, segna, uso, type Stile } from "./robot";
import { appendFileSync, writeFileSync } from "node:fs";
const [stile, n, anni, seme, quali, file] = process.argv.slice(2), chi = quali && quali != "tutti" ? quali.split(",") : PROTAGONISTI.map((p) => p.partito);
let righe = ""; const metti = (x: unknown) => { righe += JSON.stringify(x) + "\n"; if (righe.length > 4e5) scrivi(); }, scrivi = () => { if (file) appendFileSync(file, righe); else process.stdout.write(righe); righe = ""; };
for (let i = 0; i < +n!; i++) for (const p of chi) {
  const S = nuovaPartita({ partito: p, seme: (+seme! * 100003 + i * 7919 + p.charCodeAt(0) * 31 + p.charCodeAt(1)) | 0, obiettivi: [S0(p), "sanita", "salari"] as never });
  const voti: unknown[] = []; let leg = S.legislatura, prima = { r: S.ruolo, c: 0, n: 0 }, minimo = 3, storici = 0, ultimo = consenso(S), err = ""; const da = Date.now();
  const viste = new Set<string>(), ultimaVolta: Record<string, number> = {}; const osserva = (S: Stato) => {
    for (const i of S.iter) { const k = `${i.autore}:${i.legge}:${i.presentata}`; if (!viste.has(k)) { viste.add(k); segna(i.autore == "io" ? "proposteIo" : "proposteGov", (i.abroga ? "-" : "") + i.legge); } }
    for (const v of S.vigore) { const k = `v:${v.legge}:${v.dal}`; if (!viste.has(k)) { viste.add(k); segna("approvate", v.legge); } } for (const b of S.bocciate) { const k = `b:${b.legge}:${b.mese}`; if (!viste.has(k)) { viste.add(k); segna("bocciate", b.legge); } }
    for (const a of S.accesi) if (!viste.has("a:" + a)) { viste.add("a:" + a); segna("accesi", a); }
    for (const m of S.coda) if (m.t == "vicenda" || m.t == "fuori") { segna("ripete", "tutte"); const u = ultimaVolta[m.id]; if (u !== undefined) segna("ripete", S.mese - u < 60 ? "entro5anni" : "dopo"); ultimaVolta[m.id] = S.mese; }
    segna("impegno", S.ruolo + ":" + Math.min(S.coda.length, 6)); };
  try {
    gioca(S, stile as Stile, -8 + +anni! * 12, (S) => { osserva(S);
      minimo = Math.min(minimo, S.ordine!.livello); storici = Math.max(storici, Object.values(S.partiti).filter((x) => x.storico).length); if (S.legislatura == leg) { if (S.ruolo == "governo") { prima.n++; } prima.r = S.ruolo; ultimo = consenso(S); }
      else { prima.c = Math.round(ultimo); }
    }, (S) => { if (S.legislatura != leg) { voti.push([S.mese, prima.r[0], prima.n, Math.round(ultimo), S.ruolo[0], +S.governo.partiti.includes(S.io.partito)]); leg = S.legislatura; prima = { r: S.ruolo, c: 0, n: 0 }; } });
  } catch (e) { err = String((e as Error).stack).slice(0, 300); }
  const C = S.conti, st = S.statistiche; metti({ p, st: stile, voti, app: st.approvate, boc: st.bocciate, mg: st.mesiGoverno, min: minimo, liv: S.ordine!.livello, reg: S.ordine!.storia.length, sto: storici, deb: Math.round((C.debito / C.pil) * 100), spr: Math.round(C.spread), dis: +C.disoccupazione.toFixed(1), pub: Math.round(S.ordine!.pubblico), pol: Math.round(S.correnti.polar), np: Object.keys(S.partiti).length, usa: S.regimi!.usa!.l, forti: S.vigore.filter((v) => LEGGI[v.legge]!.svolta).length, ms: Date.now() - da, err });
}
scrivi(); if (file) writeFileSync(file.replace(/\.jsonl$/, ".uso.json"), JSON.stringify({ ...uso, mosse: mosseFatte }));
function S0(p: string) { return ({ pd: "scuola", m5: "salari", av: "territorio", pe: "giustizia", iv: "industria", fdi: "sicurezza", fi: "industria", le: "migranti", fn: "migranti", az: "industria" } as Record<string, string>)[p] ?? "scuola"; }
