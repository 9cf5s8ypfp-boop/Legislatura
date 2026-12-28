/* Le elezioni regionali: chi si candida, chi vince, che cosa cambia a Roma. Un solo turno, vince chi ha un voto in più. */
import { aiuta } from "./agenda";
import { AUTONOMISTI, COGNOMI_CANDIDATI, NOMI_CANDIDATI, PRESIDENTI, TORNATE } from "../contenuti/regionali";
import { REGIONI } from "../contenuti/regioni";
import { CANDIDATI, DI_CASA, FINE_GENERAZIONE } from "../contenuti/candidati";
import { NATI, PERSONE } from "../contenuti/persone";
import { campana, caso, pesca, somma, tra } from "./caso";
import { blocchi, intenzioni } from "./elezioni";
import { consenso } from "./parlamento";
import { fatto, nota } from "./politica";
import { spingi } from "./rete";
import { regionali, voteTerritori } from "./territori";
import type { Candidato, Presidente, Stato, Tornata } from "./tipi";

export const REG = Object.fromEntries(REGIONI.map((r) => [r.id, r]));
const TOT = somma(REGIONI.map((r) => r.elettori));
export const presidentiIniziali = (): Record<string, Presidente> => Object.fromEntries(Object.entries(PRESIDENTI).map(([k, [nome, p, polo, mandati, dal]]) => [k, { nome, p, polo, mandati, dal }]));
/** Le Regioni che votano in quel mese. */
export const votanoIn = (m: number): string[] => TORNATE.filter((t) => m >= t.mese && (m - t.mese) % 60 == 0).flatMap((t) => t.regioni);
/** Il prossimo voto di una Regione. */
export function prossimoVoto(S: Stato, id: string): number { const t = TORNATE.find((t) => t.regioni.includes(id))!; let m = t.mese; while (m <= S.mese) m += 60; return m; }
const lato = (S: Stato, p: string) => S.partiti[p]?.polo ?? "solo:" + p;
/** Quanta parte del Paese vive in Regioni guidate da chi governa a Roma: 0-1. */
export function regioniAmiche(S: Stato): number { const g = S.governo.partiti; return somma(REGIONI.filter((r) => { const x = S.regioni?.[r.id]; return x && (g.includes(x.p) || g.some((p) => S.partiti[p]?.polo && S.partiti[p]!.polo == x.polo)); }).map((r) => r.elettori)) / TOT; }
/** Ogni mese: presidenti amici tengono più calmi i rapporti tra Stato e Regioni, presidenti avversari li tendono. */
export function pesoRegioni(S: Stato) { if (S.regioni) spingi(S, "regioni", (regioniAmiche(S) - 0.5) * 0.9); }

/** Un nome vero, finché ce ne sono: prima chi fa politica in quella Regione, poi i politici nazionali del partito, infine la fantasia. */
const liberi = (S: Stato) => {
  const via = new Set([...Object.values(S.regioni!).map((x) => x.nome), ...Object.values(S.partiti).map((x) => x.leader), ...Object.values(S.ministri).map((m) => m!.nome), ...Object.values(S.tornata?.candidati ?? {}).flat().map((x) => x.nome)]), oggi = 2028 + S.mese / 12, libero = (n: string) => !via.has(n) && !S.usati["reg:" + n] && oggi - (NATI[n] ?? 1968) < 74;
  return libero;
};
/** Chi fa politica in quella Regione per quel partito: prima i nomi locali, poi i nazionali che vengono da lì. */
const delPosto = (S: Stato, id: string, p: string, libero = liberi(S)) => S.mese < FINE_GENERAZIONE ? [...(CANDIDATI[id] ?? []).filter((x) => x.p == p), ...(PERSONE[p] ?? []).filter((x) => DI_CASA[x.nome] == id)].map((x) => x.nome).filter(libero) : [];
const ALTROVE = new Set([...Object.values(CANDIDATI).flat().map((x) => x.nome), ...Object.keys(DI_CASA)]);
function nomeNuovo(S: Stato, id: string, p: string): string {
  const libero = liberi(S), n = delPosto(S, id, p, libero)[0] ?? (p != "aut" ? pescaVero(S, p, (x) => libero(x) && !ALTROVE.has(x)) : undefined) ?? inventa(S); S.usati["reg:" + n] = S.mese; return n;
}
const pescaVero = (S: Stato, p: string, libero: (n: string) => boolean) => { const l = (PERSONE[p] ?? []).filter((x) => libero(x.nome)); return l.length ? pesca(S, l).nome : undefined; };
const inventa = (S: Stato) => { for (let i = 0; i < 20; i++) { const n = pesca(S, NOMI_CANDIDATI) + " " + pesca(S, COGNOMI_CANDIDATI); if (!Object.values(S.regioni!).some((p) => p.nome == n)) return n; } return "Lista civica"; };
/** La forza di partenza di ogni schieramento in ogni Regione, prima delle candidature. */
function forze(S: Stato) { const q = intenzioni(S), V = regionali(voteTerritori(S, q)); return { q, V }; }
export function preparaTornata(S: Stato, mese: number, ids: string[]) {
  const { V } = forze(S), T: Tornata = { mese, regioni: ids, candidati: {} }, presi: Record<string, number> = {};
  for (const id of ids) {
    const u = S.regioni![id]!, l: Candidato[] = [];
    /* nella coalizione pesa chi ha più voti lì, chi ha già avuto altre Regioni aspetta, e serve un nome del posto */
    const titolo = (x: string) => ((V[id]![x] ?? 0) / (1 + (presi[x] ?? 0) * 1.4)) * (delPosto(S, id, x).length ? 1 : 0.4);
    for (const b of blocchi(S, V[id]!, true).filter((b) => b.voti > 5)) {
      if (u.polo == b.id && u.mandati < 2 && S.partiti[u.p] && caso(S) < 0.82) { l.push({ nome: u.nome, p: u.p, polo: b.id, uscente: true }); presi[u.p] = (presi[u.p] ?? 0) + 1; continue; }
      const p = b.partiti.filter((x) => V[id]![x]! > 1.5 || b.partiti.length == 1).reduce((x, y) => (titolo(x) >= titolo(y) ? x : y), b.partiti[0]!); presi[p] = (presi[p] ?? 0) + 1;
      l.push({ nome: nomeNuovo(S, id, p), p, polo: b.id, uscente: false });
    }
    if (AUTONOMISTI[id]! > 3) { const suo = u.polo == "aut" && u.mandati < 2; l.push({ nome: suo ? u.nome : nomeNuovo(S, id, "aut"), p: "aut", polo: "aut", uscente: suo }); }
    T.candidati[id] = l;
  }
  S.tornata = T; S.coda.push({ t: "candidature" });
}
export const mioCandidato = (S: Stato, id: string) => S.tornata?.candidati[id]?.find((c) => c.polo == lato(S, S.io.partito));
/** Cambia il partito che esprime il candidato: chi lo perde se ne ricorda, chi lo riceve anche. */
export function cambiaCandidato(S: Stato, id: string, p: string): string {
  const c = mioCandidato(S, id), nuovo = S.partiti[p]; if (!c || !nuovo || c.p == p) return "";
  const v = S.partiti[c.p]; if (v && v.id != S.io.partito) v.fiducia = tra(v.fiducia - (c.uscente ? 12 : 7), 2, 98); else if (v) v.unita = tra(v.unita - 4, 20, 96);
  if (p != S.io.partito) { nuovo.fiducia = tra(nuovo.fiducia + 5, 2, 98); aiuta(S, p, "il candidato in " + REG[id]!.nome); } c.p = p; c.uscente = false; c.nome = nomeNuovo(S, id, p);
  return `In ${REG[id]!.nome} si candida ${c.nome}, ${nuovo.nome}.`;
}
/** Le percentuali attese o vere di una Regione. `rumore` 0 dà la previsione. */
export function votoRegione(S: Stato, id: string, V: Record<string, Record<string, number>>, rumore = 0): Record<string, number> {
  const T = S.tornata!, C = T.candidati[id]!, b = blocchi(S, V[id]!, true), g = S.governo.partiti, c = consenso(S), o: Record<string, number> = {}, aut = (AUTONOMISTI[id] ?? 0) * (V[id] ? 1 : 1);
  for (const x of C) {
    if (x.polo == "aut") { o.aut = aut * Math.exp((x.uscente ? 0.08 : 0) + (rumore ? campana(S) * rumore : 0)); continue; }
    const B = b.find((y) => y.id == x.polo); if (!B) continue; const quota = (V[id]![x.p] ?? 0) / Math.max(1, B.voti); let e = tra(Math.log(Math.max(0.05, quota) * 2.2) * 0.035, -0.07, 0.035);
    if (x.uscente) e += 0.09; if (B.partiti.some((p) => g.includes(p))) e += tra((c - 45) * 0.004, -0.08, 0.05); else e += tra((45 - c) * 0.002, -0.03, 0.04);
    if (x.polo == lato(S, S.io.partito)) { const a = B.partiti.filter((p) => p != S.io.partito).map((p) => S.partiti[p]!.fiducia); if (a.length) e += tra((somma(a) / a.length - 52) * 0.002, -0.05, 0.04); if (T.impegno == id) e += 0.06 * (0.5 + S.io.leadership / 110); }
    o[x.polo] = B.voti * (1 - aut / 100) * Math.exp(e + (rumore ? campana(S) * rumore : 0));
  }
  const t = somma(Object.values(o)); for (const k in o) o[k] = (o[k]! * 100) / t; return o;
}
export const previsioneRegione = (S: Stato, id: string) => votoRegione(S, id, forze(S).V);
export const primo = (v: Record<string, number>) => Object.keys(v).reduce((a, b) => (v[a]! >= v[b]! ? a : b));
/** Si vota: decide le Regioni e muove Roma. */
export function votaRegioni(S: Stato) {
  const T = S.tornata; if (!T) return; const { V } = forze(S), mio = lato(S, S.io.partito), io = S.partiti[S.io.partito]!; T.voti = {}; T.vince = {}; T.prima = {}; let prese = 0, perse = 0, mie = 0, saldo = 0;
  const verso = campana(S) * 0.03;
  for (const id of T.regioni) {
    const v = votoRegione(S, id, V, 0.065); for (const k in v) if (k == mio) v[k]! *= Math.exp(verso); const t = somma(Object.values(v)); for (const k in v) v[k] = (v[k]! * 100) / t;
    const w = primo(v), c = T.candidati[id]!.find((x) => x.polo == w)!, u = S.regioni![id]!; T.voti[id] = v; T.vince[id] = w; T.prima[id] = u.polo;
    if (w == mio) { mie++; if (u.polo != mio) { prese++; saldo += REG[id]!.elettori; } } else if (u.polo == mio) { perse++; saldo -= REG[id]!.elettori; }
    S.regioni![id] = { nome: c.nome, p: c.p, polo: w, mandati: c.uscente ? u.mandati + 1 : 1, dal: S.mese };
    if (S.partiti[c.p]) S.partiti[c.p]!.spinta += 0.006 + REG[id]!.elettori * 0.0015;
  }
  T.affluenza = tra(47 + (S.voci.fiducia - 41) * 0.4 + campana(S) * 2.5, 30, 72); T.dado = Math.floor(caso(S) * 1e9);
  io.spinta += tra(saldo * 0.004, -0.04, 0.04); S.io.leadership = tra(S.io.leadership + tra(saldo * 0.7 + (mie / T.regioni.length - 0.5) * 3, -9, 8), 5, 95);
  if (T.impegno) S.io.leadership = tra(S.io.leadership + (T.vince[T.impegno] == mio ? 5 : -7), 5, 95);
  /* il governo che perde le Regioni si ritrova una conferenza dei presidenti ostile */
  const g = S.governo.partiti, suo = (polo: string) => g.some((p) => lato(S, p) == polo), d = somma(T.regioni.map((id) => (+suo(T.vince![id]!) - +suo(T.prima![id]!)) * REG[id]!.elettori)); spingi(S, "regioni", tra(d * 0.9, -9, 7));
  const nomi = T.regioni.map((id) => REG[id]!.nome), vinte = T.regioni.filter((id) => T.vince![id] == mio).map((id) => REG[id]!.nome), cambiate = T.regioni.filter((id) => T.vince![id] != T.prima![id]).map((id) => REG[id]!.nome);
  fatto(S, prese > perse ? "regionali_su" : perse > prese ? "regionali_giu" : "regionali", T.regioni.length > 2 ? 9 : 7, { io: io.nome, n: T.regioni.length, mie, vinte: vinte.join(", ") || "nessuna", cambiate: cambiate.join(", ") || "nessuna", nomi: nomi.join(", "), aff: Math.round(T.affluenza), nodo: "regioni" });
  nota(S, `Regionali: ${T.regioni.map((id) => `${REG[id]!.nome} a ${S.regioni![id]!.nome}`).join(", ")}.`);
  S.coda.push({ t: "regionali", r: T }); S.tornata = undefined;
}
