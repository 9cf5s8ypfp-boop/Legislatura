/* Le elezioni: dal giudizio dei gruppi ai voti, dai voti ai seggi con ogni sistema elettorale. */
import { GRUPPI } from "../contenuti/paese";
import { campana, somma, tra } from "./caso";
import { distanza } from "./parlamento";
import { scarto } from "./rete";
import type { Gruppo, Nodo, Partito, Posizione, Risultato, Stato } from "./tipi";

export const SISTEMI: Record<string, { nome: string; anni: string; cosa: string }> = {
  attuale: { nome: "Premio sopra il 42%", anni: "legge del 2026", cosa: "Proporzionale con sbarramento al 3%. Chi supera il 42% in entrambe le Camere riceve 70 deputati e 35 senatori in più." },
  proporzionale: { nome: "Proporzionale puro", anni: "1948-1993", cosa: "Un voto, un peso. Quasi tutti entrano, i governi si fanno dopo." },
  tedesco: { nome: "Proporzionale con soglia al 5%", anni: "Germania", cosa: "Seggi in proporzione ai voti, ma solo sopra il 5%." },
  mattarellum: { nome: "Mattarellum", anni: "1993-2005", cosa: "Tre quarti dei seggi nei collegi, un quarto proporzionale." },
  rosatellum: { nome: "Rosatellum", anni: "2017-2026", cosa: "Poco più di un terzo dei seggi nei collegi, il resto proporzionale." },
  inglese: { nome: "Uninominale secco", anni: "Regno Unito", cosa: "In ogni collegio vince chi ha un voto in più." },
  doppioturno: { nome: "Doppio turno", anni: "Francia", cosa: "Collegi con ballottaggio tra i primi due." },
  alternativo: { nome: "Voto alternativo", anni: "Australia", cosa: "L’elettore ordina i candidati: contano anche le seconde scelte." },
  sindaco: { nome: "Sindaco d’Italia", anni: "dai Comuni", cosa: "Due turni nazionali. Chi vince prende il 55% dei seggi." },
};
export const affinita = (p: Posizione, g: Posizione) => -((p.e - g.e) ** 2 + (p.u - g.u) ** 2 * 0.7 + (p.s - g.s) ** 2 * 0.9 + (p.a - g.a) ** 2 * 0.5 + (p.d - g.d) ** 2 * 0.4) / 170;
/** Voti di ogni partito in un gruppo, prima di normalizzare. */
function pesoIn(S: Stato, p: Partito, g: Gruppo): number {
  const j = S.giudizio[g] - 45, dentro = S.governo.partiti.includes(p.id);
  let e = 0;
  if (dentro) e = j * (p.id == S.governo.partiti[0] ? 0.027 : 0.017) * (S.governo.tecnico ? 0.5 : 1);
  else e = -j * (p.antisistema ? 0.014 : 0.006);
  e += onda_(S, p);
  return p.base * Math.exp(affinita(p.pos, GRUPPI[g].pos) + p.spinta + e);
}
/** Ogni partito vive di alcuni nodi della rete: se quei nodi salgono, sale anche lui. */
export const onda_ = (S: Stato, p: Partito) => { let t = 0; for (const k in p.idea.vive) t += p.idea.vive[k as Nodo]! * scarto(S, k as Nodo) * 0.055; const est = (Math.abs(p.pos.e) + Math.abs(p.pos.u) + Math.abs(p.pos.s) + Math.abs(p.pos.d)) / 4 - 5; return 0.55 * Math.tanh((t + est * (S.correnti.polar - 57) * 0.004) / 0.55); };
export function affluenza(S: Stato, g: Gruppo) { return tra(GRUPPI[g].vota + (S.voci.fiducia - 41) * 0.003 + Math.abs(S.giudizio[g] - 45) * 0.0015 + 0.02, 0.3, 0.9); }
/** Intenzioni di voto in percentuale. */
export function intenzioni(S: Stato): Record<string, number> {
  const q: Record<string, number> = {}, ps = Object.values(S.partiti);
  for (const p of ps) q[p.id] = 0;
  for (const g in GRUPPI) {
    const k = g as Gruppo, w = GRUPPI[k].peso * affluenza(S, k), l = ps.map((p) => pesoIn(S, p, k)), t = somma(l);
    ps.forEach((p, i) => (q[p.id]! += (w * l[i]!) / t));
  }
  const t = somma(Object.values(q)); for (const p in q) q[p] = (q[p]! / t) * 100;
  return q;
}
export function votoGruppo(S: Stato, g: Gruppo): Record<string, number> {
  const ps = Object.values(S.partiti), l = ps.map((p) => pesoIn(S, p, g)), t = somma(l);
  return Object.fromEntries(ps.map((p, i) => [p.id, (l[i]! / t) * 100]));
}
export interface Blocco { id: string; partiti: string[]; voti: number }
export function blocchi(S: Stato, q: Record<string, number>): Blocco[] {
  const m: Record<string, Blocco> = {};
  for (const p of Object.values(S.partiti)) { const k = p.polo ?? "solo:" + p.id; (m[k] ??= { id: k, partiti: [], voti: 0 }).partiti.push(p.id); m[k]!.voti += q[p.id] ?? 0; }
  return Object.values(m).sort((a, b) => b.voti - a.voti);
}
/** Assegna n seggi in proporzione ai pesi, con i resti più alti. */
export function riparto(w: Record<string, number>, n: number): Record<string, number> {
  const t = somma(Object.values(w)), o: Record<string, number> = {}; if (t <= 0) return o;
  const r: [string, number][] = []; let dati = 0;
  for (const k in w) { const x = (w[k]! / t) * n; o[k] = Math.floor(x); dati += o[k]!; r.push([k, x - o[k]!]); }
  r.sort((a, b) => b[1] - a[1]); for (let i = 0; dati < n; i++, dati++) o[r[i % r.length]![0]]!++;
  return o;
}
const somme = (...l: Record<string, number>[]) => { const o: Record<string, number> = {}; for (const x of l) for (const k in x) o[k] = (o[k] ?? 0) + x[k]!; return o; };
/** Le liste che superano le soglie: 3% da sole; in coalizione si salva anche la prima delle escluse. */
function ammesse(S: Stato, q: Record<string, number>, soglia: number, ripesca = false): Record<string, number> {
  const o: Record<string, number> = {};
  for (const b of blocchi(S, q)) {
    const dentro = b.partiti.filter((p) => q[p]! >= soglia), fuori = b.partiti.filter((p) => q[p]! < soglia).sort((x, y) => q[y]! - q[x]!);
    dentro.forEach((p) => (o[p] = q[p]!));
    if (ripesca && b.partiti.length > 1 && b.voti >= 10 && fuori[0]) o[fuori[0]] = q[fuori[0]]!;
  }
  return o;
}
const dentroBlocco = (b: Blocco, q: Record<string, number>, n: number) => riparto(Object.fromEntries(b.partiti.filter((p) => q[p]! > 0.6 || b.partiti.length == 1).map((p) => [p, q[p]!])), n);
const AREE_SEGGI: [number, number][] = [[0, 0.45], [1, 0.2], [2, 0.35]];
const posBlocco = (S: Stato, b: Blocco, q: Record<string, number>): Posizione => {
  const o: Posizione = { e: 0, u: 0, s: 0, a: 0, d: 0 }, t = somma(b.partiti.map((p) => q[p]!)) || 1;
  for (const p of b.partiti) for (const a in o) o[a as keyof Posizione] += (S.partiti[p]!.pos[a as keyof Posizione] * q[p]!) / t;
  return o;
};
/** I collegi: un candidato per coalizione. Le differenze locali spostano i risultati. */
function collegi(S: Stato, q: Record<string, number>, n: number, modo: "secco" | "turno" | "alternativo"): Record<string, number> {
  const bl = blocchi(S, q).filter((b) => b.voti > 0.8), pos = bl.map((b) => posBlocco(S, b, q)), vinti = bl.map(() => 0);
  const passa = (da: number, vivi: number[], v: number[]) => { /* i voti di chi esce vanno ai più vicini; una parte resta a casa */
    const w = vivi.map((i) => Math.exp(-distanza(pos[da]!, pos[i]!) / 2.2)), t = somma(w); vivi.forEach((i, j) => (v[i]! += (v[da]! * 0.78 * w[j]!) / t)); v[da] = 0; };
  for (const [a, quota] of AREE_SEGGI) for (let c = 0; c < Math.round(n * quota); c++) {
    const v = bl.map((b) => somma(b.partiti.map((p) => q[p]! * (S.partiti[p]!.aree[a as 0 | 1 | 2] ?? 1))) * Math.exp(campana(S) * 0.24));
    let vivi = bl.map((_, i) => i).sort((x, y) => v[y]! - v[x]!); const tot = somma(v);
    if (modo == "turno" && v[vivi[0]!]! < tot / 2) { const fuori = vivi.slice(2); vivi = vivi.slice(0, 2); fuori.forEach((f) => passa(f, vivi, v)); }
    if (modo == "alternativo") while (vivi.length > 2 && Math.max(...vivi.map((i) => v[i]!)) < somma(vivi.map((i) => v[i]!)) / 2) { const f = vivi.reduce((x, y) => (v[x]! < v[y]! ? x : y)); vivi = vivi.filter((i) => i != f); passa(f, vivi, v); }
    vinti[vivi.reduce((x, y) => (v[x]! > v[y]! ? x : y))]!++;
  }
  return somme(...bl.map((b, i) => dentroBlocco(b, q, vinti[i]!)));
}
function conQuota(S: Stato, q: Record<string, number>, n: number, b: Blocco, quota: number): Record<string, number> {
  const s = ammesse(S, q, 3, true), altri = Object.fromEntries(Object.entries(s).filter(([p]) => !b.partiti.includes(p)));
  const suoi = Object.values(altri).length ? quota : n;
  return somme(dentroBlocco(b, q, suoi), riparto(altri, n - suoi));
}
export function assegna(S: Stato, sistema: string, q: Record<string, number>, n: number): Record<string, number> {
  const bl = blocchi(S, q);
  switch (sistema) {
    case "proporzionale": return riparto(ammesse(S, q, 0.9), n);
    case "tedesco": return riparto(ammesse(S, q, 5), n);
    case "mattarellum": { const u = Math.round(n * 0.75); return aggiusta(somme(collegi(S, q, u, "secco"), riparto(ammesse(S, q, 4), n - u)), n); }
    case "rosatellum": { const u = Math.round(n * 0.37); return aggiusta(somme(collegi(S, q, u, "secco"), riparto(ammesse(S, q, 3), n - u)), n); }
    case "inglese": return aggiusta(collegi(S, q, n, "secco"), n);
    case "doppioturno": return aggiusta(collegi(S, q, n, "turno"), n);
    case "alternativo": return aggiusta(collegi(S, q, n, "alternativo"), n);
    case "sindaco": {
      let v = bl[0]!;
      if (v.voti < 50 && bl[1]) { const [a, b] = [bl[0]!, bl[1]], pa = posBlocco(S, a, q), pb = posBlocco(S, b, q); let va = a.voti, vb = b.voti;
        for (const x of bl.slice(2)) { const px = posBlocco(S, x, q), da = Math.exp(-distanza(px, pa) / 2.2), db = Math.exp(-distanza(px, pb) / 2.2); va += (x.voti * 0.7 * da) / (da + db); vb += (x.voti * 0.7 * db) / (da + db); }
        v = va >= vb ? a : b; }
      return conQuota(S, q, n, v, Math.ceil(n * 0.55));
    }
    default: {
      const s = ammesse(S, q, 3, true), b = bl[0]!, premio = n == 400 ? 70 : 35, tetto = n == 400 ? 220 : 113;
      if (b.voti < 42) return riparto(s, n);
      const base = riparto(s, n - premio), suoi = Math.min(tetto, somma(b.partiti.map((p) => base[p] ?? 0)) + premio);
      return conQuota(S, q, n, b, Math.max(suoi, Math.round((b.voti / 100) * n)));
    }
  }
}
/** I collegi arrotondati per area possono fare uno o due seggi in più o in meno. */
function aggiusta(o: Record<string, number>, n: number) {
  let d = n - somma(Object.values(o)); while (d != 0) { const k = Object.keys(o).reduce((a, b) => (o[a]! > o[b]! ? a : b)); o[k]! += Math.sign(d); d -= Math.sign(d); } return o;
}
export function elezioni(S: Stato): Risultato {
  const att = intenzioni(S), q: Record<string, number> = {};
  for (const p in att) q[p] = att[p]! * Math.exp(campana(S) * (att[p]! < 5 ? 0.09 : 0.055));
  const t = somma(Object.values(q)); for (const p in q) q[p] = (q[p]! / t) * 100;
  const camera = assegna(S, S.sistema, q, 400), senato = assegna(S, S.sistema, q, 200);
  const prima = Object.fromEntries(Object.values(S.partiti).map((p) => [p.id, p.camera]));
  for (const p of Object.values(S.partiti)) { p.camera = camera[p.id] ?? 0; p.senato = senato[p.id] ?? 0; }
  let a = 0; for (const g in GRUPPI) a += GRUPPI[g as Gruppo].peso * affluenza(S, g as Gruppo);
  return { mese: S.mese, voti: q, camera, senato, affluenza: a * 100, sistema: S.sistema, prima };
}
