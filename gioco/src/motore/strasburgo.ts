/* Il Parlamento europeo: 720 seggi, 76 italiani. I partiti siedono nei gruppi, non nelle delegazioni nazionali; chi ha eletti vota, corregge, cambia gruppo. */
import { EUROPEE_2024 } from "../contenuti/regionali";
import { ATTI, GRUPPI_PE, type Atto, type GruppoPe } from "../contenuti/tavoli";
import { campana, caso, pescaPesata, somma, tra } from "./caso";
import { muovi } from "./contro";
import { fuoriUe } from "./dossier";
import { gruppoUe } from "./europee";
import { distanza, vicinanza } from "./parlamento";
import { fatto, nota } from "./politica";
import { spingi } from "./rete";
import { alleatiSu, effettoAtto, tavoliDi } from "./tavoli";
import { applica } from "./vicende";
import type { Assi, EsitoPe, Partito, Stato } from "./tipi";

export const IDG_PE = Object.keys(GRUPPI_PE) as GruppoPe[];
const NOME: Record<string, GruppoPe> = { ...Object.fromEntries(IDG_PE.map((k) => [GRUPPI_PE[k].nome, k])), "Verdi e La Sinistra": "ver" };
export const peDi = (S: Stato) => (S.pe ??= { altri: Object.fromEntries(IDG_PE.map((k) => [k, GRUPPI_PE[k].altri])), scelti: {}, dal: -43, storia: [] });
export const gruppoDi = (S: Stato, id: string): GruppoPe => (S.pe?.scelti[id] as GruppoPe) ?? (S.partiti[id] ? (NOME[gruppoUe(S.partiti[id]!)] ?? "ni") : "ni");
/** I seggi italiani, partito per partito. Nel febbraio 2026 un eletto della Lega ha fondato Futuro Nazionale. */
export function italiani(S: Stato): Record<string, number> { const s = { ...(S.europa?.seggi ?? EUROPEE_2024.seggi) }; if ((S.europa?.mese ?? -43) < 0 && s.le && S.partiti.fn) { s.le--; s.fn = (s.fn ?? 0) + 1; } return Object.fromEntries(Object.entries(s).filter(([, n]) => n > 0)); }
export const miei = (S: Stato) => (fuoriUe(S) ? 0 : (italiani(S)[S.io.partito] ?? 0));
export interface Riga { id: GruppoPe; tot: number; altri: number; it: Record<string, number> }
export function composizione(S: Stato): Riga[] {
  const P = peDi(S), r = Object.fromEntries(IDG_PE.map((k) => [k, { id: k, tot: P.altri[k] ?? 0, altri: P.altri[k] ?? 0, it: {} as Record<string, number> }])) as Record<GruppoPe, Riga>; if (fuoriUe(S)) return IDG_PE.map((k) => r[k]);
  for (const [p, n] of Object.entries(italiani(S))) { const g = gruppoDi(S, p), sin = p == "av" && !P.scelti.av ? Math.round(n / 3) : 0; r[g].it[p] = n - sin; r[g].tot += n - sin; if (sin) { r.sin.it[p] = sin; r.sin.tot += sin; } } return IDG_PE.map((k) => r[k]);
}
/** Dopo ogni voto europeo cambiano anche i seggi degli altri: contano i governi e l'aria che tira nel continente. */
export function rinnovaPe(S: Stato) {
  const P = peDi(S), cap = ["ger", "fra", "spa", "pol"].reduce((t, k) => t + (S.leaderMondo[k]?.or ?? 4), 0) / 4, w = tra((cap - 2.5) * 0.07, -0.25, 0.3), LATO: Record<GruppoPe, number> = { sin: -0.7, ver: -0.8, sd: -0.5, ren: -0.5, ppe: 0, ecr: 0.7, pat: 0.9, esn: 1.4, ni: 0 };
  const x = IDG_PE.map((k) => [k, (P.altri[k] || 5) * Math.exp(LATO[k] * w + campana(S) * 0.09)] as const), t = somma(x.map((y) => y[1])), n = 720 - somma(Object.values(S.europa?.seggi ?? {})); P.altri = Object.fromEntries(x.map(([k, v]) => [k, Math.round((v * n) / t)])); P.altri.ppe! += n - somma(Object.values(P.altri)); P.dal = S.mese;
}

/* ---------- Il gruppo ---------- */
export function opzioniGruppo(S: Stato): { id: GruppoPe; no: string; d: number }[] {
  const io = S.partiti[S.io.partito]!; return IDG_PE.filter((k) => k != "ni").map((k) => { const d = distanza(io.pos, GRUPPI_PE[k].pos); return { id: k, d, no: d > 6.2 ? "Vi considerano troppo lontani" : "" }; }).sort((a, b) => a.d - b.d).slice(0, 5);
}
export function nonPuoiGruppo(S: Stato, id: GruppoPe): string { if (gruppoDi(S, S.io.partito) == id) return "Sedete già qui"; const o = opzioniGruppo(S).find((x) => x.id == id); if (!o || o.no) return o?.no ?? "Troppo lontani"; const x = S.usati.gruppoPe; return x !== undefined && S.mese - x < 12 ? `Avete cambiato da poco: tra ${12 - (S.mese - x)} mesi` : ""; }
export function scegliGruppo(S: Stato, id: GruppoPe): string {
  const io = S.partiti[S.io.partito]!, era = gruppoDi(S, io.id), P = peDi(S); if (era == id) { P.scelti[io.id] = id; return `Restate con ${GRUPPI_PE[id].nome}.`; } if (nonPuoiGruppo(S, id)) return ""; const d = distanza(io.pos, GRUPPI_PE[id].pos), prima = distanza(io.pos, GRUPPI_PE[era].pos); P.scelti[io.id] = id; S.usati.gruppoPe = S.mese;
  io.unita = tra(io.unita + tra((prima - d) * 1.6 - 1, -6, 3), 20, 96); io.pos.u = tra(io.pos.u + tra((GRUPPI_PE[id].pos.u - io.pos.u) * 0.06, -0.6, 0.6), -10, 10); spingi(S, "bruxelles", tra(GRUPPI_PE[id].pos.u * 0.25, -2, 2));
  for (const p of Object.values(S.partiti)) if (p != io && gruppoDi(S, p.id) == id) p.fiducia = tra(p.fiducia + 3, 2, 98); fatto(S, "gruppo_pe", 6, { p: io.nome, leader: io.leader, da: GRUPPI_PE[era].nome, a: GRUPPI_PE[id].nome, n: miei(S), nodo: "bruxelles" }); nota(S, `A Strasburgo ${io.nome} passa da ${GRUPPI_PE[era].nome} a ${GRUPPI_PE[id].nome}.`); return `I vostri ${miei(S)} eletti ora siedono con ${GRUPPI_PE[id].nome}.`;
}

/* ---------- I voti ---------- */
/** Bilancio, fondi e risoluzioni non hanno bisogno di una legge italiana. */
const DIRETTI = ["bilancio", "famiglia", "aborto"];
export type VotoPe = "si" | "no" | "astieni" | "correggi";
export const atto = (id: string): Atto => ATTI.find((x) => x.id == id)!;
const parte = (v: number) => tra(1 / (1 + Math.exp(-1.7 * v)), 0.04, 0.96), ridotti = (a: Assi): Assi => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v! * 0.55]));
/** Quanto pesa la tua delegazione dentro il suo gruppo. */
export const quota = (S: Stato) => { const g = composizione(S).find((x) => x.id == gruppoDi(S, S.io.partito))!; return g.tot ? miei(S) / g.tot : 0; };
export const probCorreggi = (S: Stato) => { const g = composizione(S).find((x) => x.id == gruppoDi(S, S.io.partito))!; return tra(0.06 + g.tot / 520 + miei(S) / 90, 0.05, 0.8); };
export function contaPe(S: Stato, A: Atto, x: VotoPe | null, corretto = false, dado: number[] = []): EsitoPe {
  const assi = corretto ? ridotti(A.assi) : A.assi, mio = gruppoDi(S, S.io.partito), segno = x == "no" ? -1 : x == "astieni" || !x ? 0 : 1, q = x ? quota(S) : 0, n = x ? miei(S) : 0, C = composizione(S);
  const gruppi = C.map((g, i) => { const v = vicinanza(GRUPPI_PE[g.id].pos, assi) + (g.id == mio ? segno * q * 2.2 : 0) + (dado[i] ?? 0), io = g.id == mio ? Math.min(n, g.it[S.io.partito] ?? 0) : 0, pr = Math.round((g.tot - io) * 0.94), ast = Math.round(pr * (g.id == "ni" ? 0.12 : 0.05)), si = Math.round((pr - ast) * (g.id == "ni" ? 0.3 + parte(v) * 0.4 : parte(v))); return { id: g.id as string, si: si + (segno > 0 ? io : 0), no: pr - ast - si + (segno < 0 ? io : 0), ast: ast + (segno ? 0 : io) }; });
  const si = somma(gruppi.map((g) => g.si)), no = somma(gruppi.map((g) => g.no)); return { passa: si > no, si, no, ast: somma(gruppi.map((g) => g.ast)), gruppi, tuo: x ?? "", testo: "" };
}
export function votaPe(S: Stato, id: string, x: VotoPe | null): EsitoPe {
  const A = atto(id), io = S.partiti[S.io.partito]!, corretto = x == "correggi" && caso(S) < probCorreggi(S), r = contaPe(S, A, x, corretto, IDG_PE.map(() => campana(S) * 0.75)), P = peDi(S), W = tavoliDi(S);
  if (x) {
    const segno = x == "no" ? -1 : x == "si" ? 1 : x == "correggi" ? 0.6 : 0, v = vicinanza(io.pos, A.assi) * segno, vinta = segno && r.passa == segno > 0; io.unita = tra(io.unita + tra(v, -3, 1.5) * 0.7 - (segno ? 0 : 0.6), 20, 96); io.spinta += tra(v * 0.003, -0.012, 0.008); muovi(S, segno ? 1.5 : 0, vinta ? 2.5 : corretto ? 3 : 0.5);
    for (const { p, v } of alleatiSu(S, A.assi, segno)) p.fiducia = tra(p.fiducia + tra(v, -3, 3) * 0.7, 2, 98); const margine = Math.abs(r.si - r.no);
    r.testo = `${r.passa ? "Approvata" : "Respinta"}: ${r.si} sì, ${r.no} no, ${r.ast} astenuti. ${corretto ? `Il vostro emendamento è dentro: ${A.correggi[0]!.toLowerCase() + A.correggi.slice(1)}.` : x == "correggi" ? "Il vostro emendamento non ha trovato i voti." : margine <= miei(S) * 2 && segno ? "I vostri voti sono stati decisivi." : ""}`.trim();
  } else r.testo = `${r.passa ? "Approvata" : "Respinta"}: ${r.si} sì, ${r.no} no.`;
  if (r.passa) { if (DIRETTI.includes(id)) applica(S, { ...effettoAtto(id, corretto), gruppi: undefined }, A.titolo); else W.recepire.push({ id, mese: S.mese, corretto }); } P.storia = [{ id, mese: S.mese, si: r.si, no: r.no, passa: r.passa, tuo: x ?? undefined }, ...P.storia].slice(0, 12); fatto(S, "strasburgo", x ? 6 : 4, { titolo: A.titolo, testo: A.testo, si: r.si, no: r.no, esito: r.passa ? "Il testo passa. Ora tocca ai governi, poi ai Parlamenti nazionali" : "Il testo torna in commissione", nodo: A.nodo }); return r;
}
export function muoviStrasburgo(S: Stato) {
  if (fuoriUe(S)) return; const P = peDi(S), m = ((S.mese % 12) + 12) % 12;
  if (S.europa && S.europa.mese > 0 && P.dal < S.europa.mese) { rinnovaPe(S); if (miei(S)) S.coda.push({ t: "strasburgo", tipo: "gruppo", id: "" }); return; }
  if ((m != 1 && m != 8) || S.ordine?.livello == 0 || S.scadenza - S.mese < 2) return; const A = pescaPesata(S, ATTI.filter((x) => S.mese - (S.usati["atto:" + x.id] ?? -999) > 62).map((x) => [1, x] as const)); if (!A) return; S.usati["atto:" + A.id] = S.mese;
  if (miei(S) && S.coda.length < 4 && !S.coda.some((x) => ["formazione", "elezioni"].includes(x.t))) S.coda.push({ t: "strasburgo", tipo: "voto", id: A.id }); else votaPe(S, A.id, null);
}
export const pePartito = (S: Stato, p: Partito) => italiani(S)[p.id] ?? 0;
