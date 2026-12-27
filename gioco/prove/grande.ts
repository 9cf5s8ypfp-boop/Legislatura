/* La serie lunga: ogni blocco gioca 100 partite con lo stesso stile e scrive solo conteggi, da sommare con gli altri blocchi. `grande <blocco> <cartella>` */
import { renameSync, writeFileSync } from "node:fs";
import { LEGGI } from "../src/contenuti/leggi";
import { PROTAGONISTI } from "../src/contenuti/partiti";
import { nuovaPartita } from "../src/motore/partita";
import type { Stato } from "../src/motore/tipi";
import { dopoIlVoto, gioca, mosseFatte, ruoloDi, segna, uso, type Stile } from "./robot";
const [b = "0", dir = "."] = process.argv.slice(2), B = +b;
/* su 20 blocchi: 8 medio, 7 attento, poi una volta ciascuno gli altri; due su dieci partono già dopo il voto */
const STILI: Stile[] = ["attento", "medio", "medio", "attento", "nulla", "medio", "attento", "medio", "caso", "attento", "medio", "attento", "svolta", "medio", "attento", "medio", "avventato", "attento", "medio", "svolta"];
const st = STILI[B % 20]!, avvio = Math.floor(B / 20) % 5 == 3 ? "governo" : Math.floor(B / 20) % 5 == 4 ? "opposizione" : "campagna";
const N: Record<string, number> = {}, errori: unknown[] = [], piu = (k: string, n = 1) => { N[k] = (N[k] ?? 0) + n; };
const fascia = (v: number, l: number[]) => l.findIndex((x) => v < x) < 0 ? l.length : l.findIndex((x) => v < x);
const OBIETTIVO: Record<string, string> = { pd: "scuola", m5: "salari", av: "territorio", pe: "giustizia", iv: "industria", fdi: "sicurezza", fi: "industria", le: "migranti", fn: "migranti", az: "industria" };
/* chi parte già a Palazzo Chigi dev'essere un partito che può arrivarci al primo voto: con le alleanze vere ai più piccoli non succede */
const GRANDI = ["pd", "m5", "av", "iv", "fdi", "fi", "le"], chi = avvio == "governo" ? GRANDI : PROTAGONISTI.map((p) => p.partito), da = Date.now();
for (let i = 0; i < 100; i++) {
  const p = chi[i % chi.length]!, seme = (7_000_003 + B * 104_729 + i * 7919) | 0; let S: Stato | undefined, passo = "inizio";
  try {
    S = avvio == "campagna" ? nuovaPartita({ partito: p, seme, obiettivi: [OBIETTIVO[p] ?? "scuola", "sanita", "salari"] as never }) : dopoIlVoto(p, avvio, seme, [OBIETTIVO[p] ?? "scuola", "sanita", "salari"] as never); passo = "partita";
    let leg = S.legislatura, prima = ruoloDi(S), mandati = 0, votiFatti = 0, minimo: number = S.ordine!.livello, f0 = { m: S.mese, p: 0, a: 0, t: 0, g: S.governo.dal, r: prima };
    const riparti = (S: Stato) => { f0 = { m: S.mese, p: S.lavori?.proposte ?? 0, a: S.lavori?.leggi ?? 0, t: S.statistiche.approvate, g: S.governo.dal, r: ruoloDi(S) }; }; riparti(S);
    gioca(S, st, avvio == "campagna" ? 148 : S.mese + 66, (S) => {
      if (S.legislatura == leg) prima = ruoloDi(S); minimo = Math.min(minimo, S.ordine!.livello);
      if (S.legislatura != leg || S.governo.dal != f0.g || ruoloDi(S) != f0.r) riparti(S);
      else if (S.mese - f0.m == 7) { const k = `sette|${st}|${f0.r}`; piu(`${k}|n`); piu(`${k}|proposte`, S.lavori!.proposte - f0.p); piu(`${k}|approvate`, S.lavori!.leggi - f0.a); piu(`${k}|tue`, S.statistiche.approvate - f0.t); if (S.lavori!.leggi - f0.a < 23) piu(`${k}|sotto23`); riparti(S); }
    }, (S) => {
      if (S.legislatura == leg) return; leg = S.legislatura; votiFatti++; const ora = ruoloDi(S);
      if (avvio == "campagna" && votiFatti == 1) piu(`primo|${st}|${p}|${ora}`);
      else { if (prima == "guida") mandati++; piu(`voto|${st}|${avvio}|${p}|${prima}${prima == "guida" ? Math.min(mandati, 2) : ""}|${ora}`); } prima = ora;
    });
    const C = S.conti; piu(`partite|${st}|${avvio}`); piu(`regime|${st}|${p}|${minimo}`); piu(`debito|${st}|${fascia((C.debito / C.pil) * 100, [110, 125, 140, 155, 175, 200])}`); piu(`spread|${st}|${fascia(C.spread, [80, 120, 180, 250, 400])}`); piu(`lavoro|${st}|${fascia(C.disoccupazione, [4, 5, 6, 7, 8, 10])}`); piu(`polar|${st}|${fascia(S.correnti.polar, [40, 50, 60, 70, 80])}`);
    piu(`bocciate|${st}`, S.statistiche.bocciate); piu(`approvate|${st}`, S.statistiche.approvate); if (S.vigore.some((v) => LEGGI[v.legge]!.svolta)) piu(`svolta|${st}|${p}`);
    for (const v of S.vigore) if (v.autore == "io") segna("approvate", v.legge); for (const x of S.bocciate) segna("bocciate", x.legge);
    if (/NaN/.test(String(C.debito) + C.spread + C.disoccupazione + S.correnti.polar) || !isFinite(C.debito)) throw new Error("numeri non validi");
  } catch (e) { piu(`errori|${passo}`); if (errori.length < 20) errori.push({ p, seme, st, avvio, mese: S?.mese, e: String((e as Error).stack).slice(0, 400) }); }
}
const f = `${dir}/b${String(B).padStart(5, "0")}.json`; writeFileSync(f + ".tmp", JSON.stringify({ B, st, avvio, ms: Date.now() - da, N, errori, uso: { ...uso, mosse: mosseFatte } })); renameSync(f + ".tmp", f);
