/* Le elezioni: dal giudizio dei gruppi ai voti, dai voti ai seggi con ogni sistema elettorale. */
import { pesoAlleato } from "./peso-alleato";
import { GRUPPI } from "../contenuti/paese";
import { INTERNI, TERR, TERRITORI } from "../contenuti/territori";
import { campana, caso, somma, tra } from "./caso";
import { distanza } from "./parlamento";
import { scarto } from "./rete";
import { nazionale, postiPer, segnoFisso, spinge, voteTerritori, type Spinte, type Voti } from "./territori";
import { lavoro, pesoAlternativa } from "./fatica";
import { vantaggio } from "./ordine";
import { votoUtile } from "./natura";
import { casa, inLista, listaMista, listeDi, poloVoto } from "./lista";
import type { Gruppo, Nodo, Partito, Posizione, Risultato, Stato, Voce } from "./tipi";

export { SISTEMI } from "../contenuti/sistemi";
export const affinita = (p: Posizione, g: Posizione) => -((p.e - g.e) ** 2 + (p.u - g.u) ** 2 * 0.7 + (p.s - g.s) ** 2 * 0.9 + (p.a - g.a) ** 2 * 0.5 + (p.d - g.d) ** 2 * 0.4) / 170;
/** Voti di ogni partito in un gruppo, prima di normalizzare. */
interface Campo { alt: number; van: number; /** voglia di cambiare: dopo il primo anno chi sta fuori si organizza, dopo un mandato intero diventa più attraente */ nuovo: number; /** da 0 a 1 in due anni di governo */ prova: number; /** leggi improvvisate e bocciate: chi governa le paga */ male: number; /** quanto conta l'alleato che gioca: chi conta di più risponde di più */ socio: number; estremi: Set<string>; onda: Record<string, number>; utile?: Record<string, number>; mista: boolean }
const campo = (S: Stato): Campo => ({ alt: pesoAlternativa(S), van: vantaggio(S), nuovo: S.governo.tecnico ? 0 : tra((S.mese - S.potere - 14) * 0.003, 0, 0.085) + tra((S.mese - S.potere - 62) * 0.0018, 0, 0.17), prova: tra((S.mese - S.potere) / 24, 0, 1), male: lavoro(S).peso, socio: pesoAlleato(S), estremi: new Set(Object.values(S.partiti).filter((p) => p.antisistema && p.polo && p.id != p.polo).map((p) => p.polo!)), onda: Object.fromEntries(Object.values(S.partiti).map((p) => [p.id, onda_(S, p)])), utile: votoUtile(S), mista: listaMista(S) });
function pesoIn(S: Stato, p: Partito, g: Gruppo, C: Campo): number {
  const g0 = S.giudizio[g] - 45, j = g0 < 0 ? -6.5 * Math.tanh(-g0 / 6.5) : g0, dentro = S.governo.partiti.includes(p.id);
  let e = 0;
  /* con il tempo a chi governa, alleati compresi, non basta la sufficienza: si viene confermati per ciò che si è fatto, non per abitudine */
  if (dentro) e = (j * (p.id == S.governo.partiti[0] ? 0.026 : 0.021) + C.prova * (j * 0.01 - 0.036)) * (S.governo.tecnico ? 0.5 : 1);
  if (dentro && C.socio && p.id == S.io.partito && j < 0) e += j * 0.01 * C.socio;
  if (!dentro) e = -j * (p.antisistema ? 0.014 : 0.006);
  if (dentro) e += C.van - C.male; /* dove le garanzie sono deboli il campo è inclinato verso chi governa */
  else { e += C.nuovo - (S.ricordi?.[p.id]?.[g] ?? 0) * 0.011; if (C.alt) e += p.id == S.io.partito ? C.alt : p.polo && p.polo == S.partiti[S.io.partito]!.polo ? C.alt * 0.6 : 0; }
  /* allearsi con una forza antisistema porta i suoi voti, ma una parte dei moderati si allontana e i più duri si sentono traditi */
  if (p.polo && C.estremi.has(p.polo)) e -= p.antisistema ? 0.2 : 0.125;
  if (C.mista && inLista(S, p.id)) e -= p.antisistema ? 0.1 : 0.06;
  if (C.utile) e += C.utile[p.id]!;
  const o = C.onda[p.id]!; e += dentro && o < 0 ? o * 0.4 : o; /* chi governa vive anche di ciò che fa, non solo delle correnti che lo hanno portato lì */
  return p.base * Math.exp(affinita(p.pos, GRUPPI[g].pos) + p.spinta + e);
}
/** Ogni partito vive di alcuni nodi della rete: se quei nodi salgono, sale anche lui. */
export const onda_ = (S: Stato, p: Partito) => { let t = 0; for (const k in p.idea.vive) t += p.idea.vive[k as Nodo]! * scarto(S, k as Nodo) * 0.055; const est = (Math.abs(p.pos.e) + Math.abs(p.pos.u) + Math.abs(p.pos.s) + Math.abs(p.pos.d)) / 4 - 5; return 0.55 * Math.tanh((t + est * (S.correnti.polar - 57) * 0.004) / 0.55); };
export function affluenza(S: Stato, g: Gruppo) { return tra(GRUPPI[g].vota + (S.voci.fiducia - 41) * 0.003 + Math.abs(S.giudizio[g] - 45) * 0.0015 + 0.02, 0.3, 0.9); }
/** Quanto pesa, al momento del voto, l'abitudine di chi vota sempre lo stesso partito. */
const CASA = 0.28;
/** Intenzioni di voto in percentuale. */
export function intenzioni(S: Stato): Record<string, number> {
  const q: Record<string, number> = {}, ps = Object.values(S.partiti);
  const C = campo(S); for (const p of ps) q[p.id] = 0;
  for (const g in GRUPPI) {
    const k = g as Gruppo, w = GRUPPI[k].peso * affluenza(S, k), l = ps.map((p) => pesoIn(S, p, k, C)), t = somma(l);
    ps.forEach((p, i) => (q[p.id]! += (w * l[i]!) / t));
  }
  const t = somma(Object.values(q)); for (const p in q) q[p] = (q[p]! / t) * 100;
  /* più si avvicinano le urne, più una parte dei delusi torna al partito di sempre */
  const w = tra((13 - (S.scadenza - S.mese)) / 12, 0, 1) * CASA, u = S.ultime?.voti; if (w > 0 && u && S.legislatura > 19) { for (const p in q) if (u[p] !== undefined) q[p] = q[p]! * (1 - w) + u[p]! * w; const z = somma(Object.values(q)); for (const p in q) q[p] = (q[p]! / z) * 100; }
  return q;
}
export function votoGruppo(S: Stato, g: Gruppo): Record<string, number> {
  const ps = Object.values(S.partiti), C = campo(S), l = ps.map((p) => pesoIn(S, p, g, C)), t = somma(l);
  return Object.fromEntries(ps.map((p, i) => [p.id, (l[i]! / t) * 100]));
}
export interface Blocco { id: string; partiti: string[]; voti: number }
/** Chi si presenta insieme. Con «soloCase» si contano le coalizioni vere, senza i patti che valgono solo per le politiche. */
export function blocchi(S: Stato, q: Record<string, number>, soloCase = false): Blocco[] {
  const m: Record<string, Blocco> = {};
  for (const p of Object.values(S.partiti)) { const k = soloCase ? casa(S, p) : poloVoto(S, p); (m[k] ??= { id: k, partiti: [], voti: 0 }).partiti.push(p.id); m[k]!.voti += q[p.id] ?? 0; }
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
    /* chi ha un patto per il voto conta come una lista sola */
    const forza = (l: string[]) => somma(l.map((p) => q[p]!)), liste = listeDi(S, b.partiti), fuori = liste.filter((l) => forza(l) < soglia).sort((x, y) => forza(y) - forza(x)), entra = (l: string[]) => l.forEach((p) => (o[p] = q[p]!));
    liste.filter((l) => forza(l) >= soglia).forEach(entra); if (ripesca && liste.length > 1 && b.voti >= 10 && fuori[0]) entra(fuori[0]);
  }
  return o;
}
const dentroBlocco = (b: Blocco, q: Record<string, number>, n: number) => riparto(Object.fromEntries(b.partiti.filter((p) => q[p]! > 0.6 || b.partiti.length == 1).map((p) => [p, q[p]!])), n);
const posBlocco = (S: Stato, b: Blocco, q: Record<string, number>): Posizione => {
  const o: Posizione = { e: 0, u: 0, s: 0, a: 0, d: 0 }, t = somma(b.partiti.map((p) => q[p]!)) || 1;
  for (const p of b.partiti) for (const a in o) o[a as keyof Posizione] += (S.partiti[p]!.pos[a as keyof Posizione] * q[p]!) / t;
  return o;
};
/** Un collegio dove passa un candidato solo: chi lo ha preso, chi è arrivato secondo e di quanto. */
export interface Vinto { t: string; j: number; b: string; p: string; m: number; b2: string }
/** Per chi invita a votare al secondo turno chi non ci è arrivato: il più vicino, se non è troppo lontano e se non si sono giurati di non stare mai insieme. */
export function indica(S: Stato, da: Blocco, tra: Blocco[], q: Voti): Blocco | undefined {
  const capo = (b: Blocco) => S.partiti[b.partiti.reduce((x, y) => (q[x]! >= q[y]! ? x : y))]!, a = capo(da), l = tra.map((b) => ({ b, c: capo(b), d: distanza(posBlocco(S, da, q), posBlocco(S, b, q)) })).sort((x, y) => x.d - y.d)[0];
  return l && l.d < 6.2 && !a.idea.maiCon.includes(l.c.id) ? l.b : undefined;
}
/** I collegi uninominali: un candidato per coalizione. Ogni collegio ha un carattere fisso (le roccaforti restano roccaforti) e un po' di caso a ogni voto. */
function collegi(S: Stato, q: Voti, V: Record<string, Voti>, dado: number, n: number, modo: "secco" | "turno" | "alternativo"): Vinto[] {
  const bl = blocchi(S, q).filter((b) => b.voti > 0.8), pos = bl.map((b) => posBlocco(S, b, q)), lato = pos.map((p) => tra((p.s + p.e) / 10, -1, 1)), posti = postiPer(n), out: Vinto[] = [];
  const passa = (da: number, vivi: number[], v: number[]) => { /* i voti di chi esce vanno ai più vicini; una parte resta a casa */
    /* tra i due turni chi è rimasto fuori indica per chi votare: se c'è un vicino, più elettori lo seguono */
    const dice = modo == "turno" ? indica(S, bl[da]!, vivi.map((i) => bl[i]!), q) : undefined, w = vivi.map((i) => Math.exp(-distanza(pos[da]!, pos[i]!) / 2.2) * (bl[i] == dice ? 1.7 : 1)), t = somma(w); vivi.forEach((i, j) => (v[i]! += (v[da]! * (dice ? 0.84 : 0.78) * w[j]!) / t)); v[da] = 0; };
  for (const t of TERRITORI) for (let c = 0; c < posti[t.id]!; c++) {
    const pende = segnoFisso(t.id + c) * 0.24, v = bl.map((b, i) => somma(b.partiti.map((p) => V[t.id]?.[p] ?? 0)) * Math.exp(pende * lato[i]! + segnoFisso(t.id + c + b.id, dado) * 0.07));
    let vivi = bl.map((_, i) => i).sort((x, y) => v[y]! - v[x]!); const tot = somma(v);
    if (modo == "turno" && v[vivi[0]!]! < tot / 2) { const fuori = vivi.slice(2); vivi = vivi.slice(0, 2); fuori.forEach((f) => passa(f, vivi, v)); }
    if (modo == "alternativo") while (vivi.length > 2 && Math.max(...vivi.map((i) => v[i]!)) < somma(vivi.map((i) => v[i]!)) / 2) { const f = vivi.reduce((x, y) => (v[x]! < v[y]! ? x : y)); vivi = vivi.filter((i) => i != f); passa(f, vivi, v); }
    vivi.sort((x, y) => v[y]! - v[x]!); const w = vivi[0]!, s = vivi[1] ?? w; out.push({ t: t.id, j: c + 1, b: bl[w]!.id, p: "", m: ((v[w]! - v[s]!) * 100) / somma(v), b2: bl[s]!.id });
  }
  /* dentro ogni coalizione i collegi si dividono in proporzione ai voti; a ciascuno tocca dove è più forte */
  for (const b of bl) { const suoi = out.filter((x) => x.b == b.id), resta = dentroBlocco(b, q, suoi.length); for (const x of suoi) { const p = Object.keys(resta).filter((k) => resta[k]! > 0).reduce((y, z) => ((V[x.t]![y] ?? 0) / q[y]! * Math.sqrt(resta[y]!) >= (V[x.t]![z] ?? 0) / q[z]! * Math.sqrt(resta[z]!) ? y : z)); x.p = p; resta[p]!--; } }
  return out;
}
function conQuota(S: Stato, q: Record<string, number>, n: number, b: Blocco, quota: number): Record<string, number> {
  const s = ammesse(S, q, 3, true), altri = Object.fromEntries(Object.entries(s).filter(([p]) => !b.partiti.includes(p)));
  const suoi = Object.values(altri).length ? quota : n;
  return somme(dentroBlocco(b, q, suoi), riparto(altri, n - suoi));
}
/** Quanti seggi, su cento, si vincono uno per uno nei collegi. */
export const quotaCollegi = (sistema: string) => ({ mattarellum: 0.75, rosatellum: 0.37, inglese: 1, doppioturno: 1, alternativo: 1 })[sistema] ?? 0;
export interface Riparto { tot: Voti; uni: Vinto[]; prop: Voti }
/** Dai voti ai seggi. Con i collegi uninominali servono anche i voti di ogni collegio e il dado di quella notte. */
export function ripartisci(S: Stato, sistema: string, q: Voti, n: number, V?: Record<string, Voti>, dado = 0): Riparto {
  if (S.regole.includes("acerbo")) { const prop = conQuota(S, q, n, blocchi(S, q)[0]!, Math.ceil((n * 2) / 3)); return { tot: prop, uni: [], prop }; }
  const u = Math.round(n * quotaCollegi(sistema));
  if (u) {
    const uni = collegi(S, q, V ?? voteTerritori(S, q), dado, u, sistema == "doppioturno" ? "turno" : sistema == "alternativo" ? "alternativo" : "secco"), vinti: Voti = {}; for (const x of uni) vinti[x.p] = (vinti[x.p] ?? 0) + 1;
    const prop = u < n ? riparto(ammesse(S, q, sistema == "mattarellum" ? 4 : 3), n - u) : {}; return { tot: somme(vinti, prop), uni, prop };
  }
  const prop = proporzionali(S, sistema, q, n); return { tot: prop, uni: [], prop };
}
export const assegna = (S: Stato, sistema: string, q: Voti, n: number) => ripartisci(S, sistema, q, n).tot;
function proporzionali(S: Stato, sistema: string, q: Voti, n: number): Voti {
  const bl = blocchi(S, q);
  switch (sistema) {
    case "proporzionale": return riparto(ammesse(S, q, 0.9), n);
    case "tedesco": return riparto(ammesse(S, q, 5), n);
    case "sindaco": {
      let v = bl[0]!;
      if (v.voti < 50 && bl[1]) { const [a, b] = [bl[0]!, bl[1]], pa = posBlocco(S, a, q), pb = posBlocco(S, b, q); let va = a.voti, vb = b.voti;
        for (const x of bl.slice(2)) { const px = posBlocco(S, x, q), dice = indica(S, x, [a, b], q), da = Math.exp(-distanza(px, pa) / 2.2) * (dice == a ? 1.7 : 1), db = Math.exp(-distanza(px, pb) / 2.2) * (dice == b ? 1.7 : 1); va += (x.voti * 0.7 * da) / (da + db); vb += (x.voti * 0.7 * db) / (da + db); }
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
/** I collegi in bilico visti da uno schieramento: dove pochi voti spostano un seggio o la vittoria. */
export function inBilico(S: Stato, V: Record<string, Voti>, blocco: string): { t: string; d: number }[] {
  return INTERNI.map((t) => { const b = blocchi(S, V[t.id]!), io = b.find((x) => x.id == blocco), altro = b.find((x) => x.id != blocco); return { t: t.id, d: (io?.voti ?? 0) - (altro?.voti ?? 0) }; }).sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
}
/** Quanto rende concentrarsi: più collegi si scelgono, meno resta per ciascuno. Un tema sentito sul posto vale di più. */
export const MAX_LUOGHI = 5;
export const spintaLuogo = (S: Stato, t: string, quanti: number, tema?: Voce) => (0.26 / Math.max(1, quanti) ** 0.6) * (0.6 + S.partiti[S.io.partito]!.unita / 160) * (tema && TERR[t]!.temi.includes(tema) ? 1.4 : 1);
function spinteCampagna(S: Stato, V: Record<string, Voti>): Spinte {
  const o: Spinte = {}, io = S.partiti[S.io.partito]!, metti = (t: string, ps: string[], v: number) => { const x = (o[t] ??= {}); for (const p of ps) x[p] = (x[p] ?? 0) + v; };
  for (const b of blocchi(S, nazionale(V)).filter((b) => b.voti > 12)) {
    const mio = b.partiti.includes(io.id), l = mio ? S.campagna?.luoghi : undefined;
    if (l?.length) for (const t of l) { const v = spintaLuogo(S, t, l.length, S.campagna?.tema); metti(t, b.partiti.filter((p) => p != io.id), v * 0.6); metti(t, [io.id], v); }
    else { const c = inBilico(S, V, b.id).slice(0, 14); for (let i = 0; i < 4 && c.length; i++) { const x = c.splice(Math.floor(caso(S) * c.length), 1)[0]!; metti(x.t, b.partiti, 0.09); } }
  }
  return o;
}
/** I voti di ogni collegio in un'elezione già avvenuta. */
export const votiNeiCollegi = (S: Stato, r: Risultato) => spinge(voteTerritori(S, r.partenza ?? r.voti), r.spinte ?? {});
export function elezioni(S: Stato): Risultato {
  const att = intenzioni(S), q: Voti = {};
  for (const p in att) q[p] = att[p]! * Math.exp(campana(S) * (att[p]! < 5 ? 0.09 : 0.055));
  const t = somma(Object.values(q)); for (const p in q) q[p] = (q[p]! / t) * 100;
  const V0 = voteTerritori(S, q), spinte = spinteCampagna(S, V0), V = spinge(V0, spinte), voti = nazionale(V), dado = Math.floor(caso(S) * 1e9);
  const camera = ripartisci(S, S.sistema, voti, 400, V, dado).tot, senato = ripartisci(S, S.sistema, voti, 200, V, dado).tot;
  const prima = Object.fromEntries(Object.values(S.partiti).map((p) => [p.id, p.camera]));
  for (const p of Object.values(S.partiti)) { p.camera = camera[p.id] ?? 0; p.senato = senato[p.id] ?? 0; }
  let a = 0; for (const g in GRUPPI) a += GRUPPI[g as Gruppo].peso * affluenza(S, g as Gruppo);
  return { mese: S.mese, voti, camera, senato, affluenza: a * 100, sistema: S.sistema, prima, partenza: q, spinte, dado, luoghi: S.campagna?.luoghi };
}
