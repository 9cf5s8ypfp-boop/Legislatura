/* Le elezioni europee: 76 seggi, ogni lista per conto suo, sbarramento al 4%. Non cambiano il Parlamento, ma cambiano i rapporti di forza. */
import { CIRCOSCRIZIONI, GRUPPI_UE } from "../contenuti/regionali";
import { campana, caso, somma, tra } from "./caso";
import { intenzioni, riparto } from "./elezioni";
import { consenso, distanza } from "./parlamento";
import { cambiaLeader, fatto, media, nota } from "./politica";
import { spingi } from "./rete";
import { regionali, tabella, voteTerritori, type Voti } from "./territori";
import { REG } from "./regionali";
import type { Europee, Partito, Stato } from "./tipi";

/** Giugno 2029, poi ogni cinque anni. */
export const EUROPEE_DAL = 17, SEGGI_UE = 76, SOGLIA_UE = 4;
export const europeeIn = (m: number) => m >= EUROPEE_DAL && (m - EUROPEE_DAL) % 60 == 0;
export const prossimeEuropee = (S: Stato) => { let m = EUROPEE_DAL; while (m <= S.mese) m += 60; return m; };
export const gruppoUe = (p: Partito) => GRUPPI_UE[p.id] ?? (p.pos.s > 6 && p.pos.u < -4 ? "Patrioti" : p.pos.e < -6 ? "La Sinistra" : p.pos.a > 6 ? "Verdi" : p.pos.e < -1 ? "Socialisti e Democratici" : p.pos.s > 1 ? "Popolari" : "Renew");
export const LINEE: Record<string, { nome: string; cosa: string }> = {
  integra: { nome: "Più Europa", cosa: "Difesa, debito e regole in comune. Funziona se il tuo partito ci crede davvero. Bruxelles apprezza." },
  italia: { nome: "Prima l’Italia in Europa", cosa: "Contro i vincoli e per gli interessi nazionali. Funziona se è da sempre la vostra linea." },
  giudizio: { nome: "Un voto sul governo", cosa: "Di Europa si parla poco: conta quanto è popolare chi governa a Roma, nel bene e nel male." },
};
/** Con chi puoi fare una lista comune: serve a chi rischia di restare sotto il 4%. */
export function compagni(S: Stato): Partito[] { const q = intenzioni(S), io = S.partiti[S.io.partito]!; return Object.values(S.partiti).filter((p) => p != io && q[p.id]! > 0.8 && (q[p.id]! < 5 || q[io.id]! < 5) && (q[p.id]! < 9 || q[io.id]! < 9) && distanza(p.pos, io.pos) < 4.6 && !p.idea.maiCon.includes(io.id) && !io.idea.maiCon.includes(p.id)).sort((a, b) => distanza(a.pos, io.pos) - distanza(b.pos, io.pos)).slice(0, 3); }
export const accettaLista = (S: Stato, p: Partito) => p.fiducia >= 42;
export function preparaEuropee(S: Stato, linea: string, capolista: boolean, insieme?: string): string {
  const io = S.partiti[S.io.partito]!; S.campagnaEuropea = { linea, capolista, insieme };
  if (linea == "integra") { spingi(S, "bruxelles", 3); if (io.pos.u < 0) io.unita = tra(io.unita - 6, 20, 96); } if (linea == "italia") { spingi(S, "bruxelles", -3); if (io.pos.u > 4) io.unita = tra(io.unita - 6, 20, 96); } if (linea == "giudizio") spingi(S, "polar", 3);
  const x = insieme && S.partiti[insieme]; if (x) x.fiducia = tra(x.fiducia + 6, 2, 98); fatto(S, "verso_europee", 5, { io: io.nome, linea: LINEE[linea]!.nome.toLowerCase(), nodo: "bruxelles" });
  return x ? `Lista comune con ${x.nome}.` : "Le liste sono depositate.";
}
/** Le liste: i piccoli vicini tra loro si uniscono per superare lo sbarramento. */
function liste(S: Stato, q: Voti): string[][] {
  const l: string[][] = Object.keys(q).map((p) => [p]), voti = (x: string[]) => somma(x.map((p) => q[p]!)), io = S.io.partito, C = S.campagnaEuropea;
  const unisci = (a: string[], b: string[]) => { a.push(...b); l.splice(l.indexOf(b), 1); };
  if (C?.insieme && q[C.insieme]) unisci(l.find((x) => x[0] == io)!, l.find((x) => x[0] == C.insieme)!);
  for (let giro = 0; giro < 4; giro++) {
    let m: [string[], string[], number] | undefined;
    for (const a of l) for (const b of l) { if (a == b || a.includes(io) || b.includes(io) || voti(a) >= SOGLIA_UE * 1.05 || voti(b) >= SOGLIA_UE * 1.6 || voti(a) < 0.6 || voti(b) < 0.6 || a.length + b.length > 4) continue; const ok = a.every((x) => b.every((y) => { const X = S.partiti[x]!, Y = S.partiti[y]!; return distanza(X.pos, Y.pos) < 3.8 && !X.idea.maiCon.includes(y) && !Y.idea.maiCon.includes(x); })), d = distanza(S.partiti[a[0]!]!.pos, S.partiti[b[0]!]!.pos); if (ok && (!m || d < m[2])) m = [a, b, d]; }
    if (!m) break; unisci(m[0], m[1]);
  }
  return l.map((x) => x.sort((a, b) => q[b]! - q[a]!));
}
export const seggiEuropei = (v: Voti) => riparto(Object.fromEntries(Object.entries(v).filter(([, x]) => x >= SOGLIA_UE)), SEGGI_UE);
/** I voti di ogni lista in ogni Regione. */
export function listeInRegione(S: Stato, r: Europee): Record<string, Voti> {
  const q: Voti = {}; for (const l of r.liste) { const t = somma(l.partiti.map((p) => S.partiti[p]?.base ?? 1)) || 1; for (const p of l.partiti) if (S.partiti[p]) q[p] = (l.voti * S.partiti[p]!.base) / t; }
  const V = regionali(voteTerritori(S, q)); return Object.fromEntries(Object.entries(V).map(([k, v]) => [k, Object.fromEntries(r.liste.map((l) => [l.id, somma(l.partiti.map((p) => v[p] ?? 0))]))]));
}
export function votaEuropee(S: Stato) {
  const att = intenzioni(S), io = S.partiti[S.io.partito]!, C = S.campagnaEuropea ?? { linea: "giudizio", capolista: false }, c = consenso(S), g = S.governo.partiti, q: Voti = {}, prima = S.europa;
  for (const p of Object.values(S.partiti)) {
    let e = g.includes(p.id) ? tra((c - 47) * 0.006, -0.16, 0.07) : tra((47 - c) * 0.003, -0.03, 0.07); if (att[p.id]! < 8) e += 0.05; if (p.antisistema) e += 0.06;
    if (p == io) { if (C.linea == "integra") e += tra((p.pos.u - 2) * 0.012, -0.08, 0.07); if (C.linea == "italia") e += tra((-p.pos.u - 1) * 0.011, -0.09, 0.07); if (C.linea == "giudizio") e += tra((g.includes(p.id) ? c - 46 : 46 - c) * 0.008, -0.08, 0.09); if (C.capolista) e += 0.02 + (S.io.leadership - 45) * 0.0016; }
    else e += campana(S) * 0.02; q[p.id] = att[p.id]! * Math.exp(e + campana(S) * (att[p.id]! < 5 ? 0.1 : 0.06));
  }
  const t = somma(Object.values(q)); for (const p in q) q[p] = (q[p]! * 100) / t;
  const L = liste(S, q), nome = (x: string[]) => (x.length < 2 ? S.partiti[x[0]!]!.nome : x.map((p) => S.partiti[p]!.sigla).join(", ").replace(/, ([^,]*)$/, " e $1")), voti: Voti = {}; for (const x of L) voti[x[0]!] = somma(x.map((p) => q[p]!)) * (x.length > 1 ? 0.94 : 1); const tt = somma(Object.values(voti)); for (const k in voti) voti[k] = (voti[k]! * 100) / tt;
  const seggi = seggiEuropei(voti), r: Europee = { mese: S.mese, liste: L.map((x) => ({ id: x[0]!, nome: nome(x), partiti: x, voti: voti[x[0]!]!, seggi: seggi[x[0]!] ?? 0, attesi: somma(x.map((p) => att[p]!)) })).sort((a, b) => b.voti - a.voti), circoscrizioni: {}, affluenza: tra(48 + (S.voci.fiducia - 41) * 0.35 + campana(S) * 2.5, 30, 72), dado: Math.floor(caso(S) * 1e9), esiti: [] };
  r.circoscrizioni = inCircoscrizioni(S, r);
  conseguenze(S, r, C.capolista, prima); S.europa = { mese: S.mese, voti, seggi }; S.campagnaEuropea = undefined; S.coda.push({ t: "europee", r });
}
export function inCircoscrizioni(S: Stato, r: Europee): Record<string, Voti> {
  const V = listeInRegione(S, r), C: Record<string, Voti> = {}; for (const [k, x] of Object.entries(CIRCOSCRIZIONI)) { const w = somma(x.regioni.map((i) => REG[i]!.elettori)); C[k] = Object.fromEntries(r.liste.map((l) => [l.id, somma(x.regioni.map((i) => V[i]![l.id]! * REG[i]!.elettori)) / w])); }
  return tabella(C, Object.fromEntries(r.liste.map((l) => [l.id, l.seggi])), Object.fromEntries(Object.entries(CIRCOSCRIZIONI).map(([k, x]) => [k, x.seggi]))).seggi;
}
function conseguenze(S: Stato, r: Europee, capolista: boolean, prima: Stato["europa"]) {
  const io = S.partiti[S.io.partito]!, mia = r.liste.find((l) => l.partiti.includes(io.id))!, dico = (t: string) => r.esiti.push(t), g = S.governo.partiti;
  /* si confronta con l'ultimo voto vero, non con i sondaggi: è così che lo leggono i giornali */
  const rif = somma(mia.partiti.map((p) => S.ultime?.voti[p] ?? prima?.voti[p] ?? 0)), d = mia.voti - rif, lead = tra(d * 1.3 * (capolista ? 1.7 : 1) + (mia.seggi ? 0 : -8), -14, 11); S.io.leadership = tra(S.io.leadership + lead, 5, 95);
  dico(`${mia.nome}: ${d >= 0 ? "più" : "meno"} ${Math.abs(d).toFixed(1).replace(".", ",")} punti rispetto alle ultime politiche. La tua guida del partito ${lead >= 1 ? "si rafforza" : lead <= -1 ? "si indebolisce" : "resta com’era"}.`);
  if (!mia.seggi) dico(`Sotto il 4%: nessun eletto a Strasburgo.`);
  for (const l of r.liste) for (const p of l.partiti) { const P = S.partiti[p]!, x = l.voti - l.attesi; P.spinta += tra(x * 0.012, -0.05, 0.05); }
  const capo = g[0] && S.partiti[g[0]] ? r.liste.find((l) => l.partiti.includes(g[0]!)) : undefined;
  if (capo) { const base = somma(capo.partiti.map((p) => S.ultime?.voti[p] ?? 0)), x = capo.voti - base; if (x < -3) { spingi(S, "polar", 2); S.fronte = tra(S.fronte + 6, 0, 100); if (S.ruolo == "governo") { S.io.leadership = tra(S.io.leadership - 3, 3, 97); for (const p of g) if (p != io.id) S.partiti[p]!.fiducia = tra(S.partiti[p]!.fiducia - 5, 2, 98); dico("Il partito del presidente del Consiglio arretra: gli alleati alzano il prezzo e l’opposizione chiede di votare."); } else dico("Il partito del presidente del Consiglio arretra: nella maggioranza cominciano i conti."); } else if (x > 2 && S.ruolo == "governo") { S.io.leadership = tra(S.io.leadership + 3, 3, 97); dico("Il voto premia chi governa: nei prossimi mesi avrai più forza politica."); } }
  /* il sorpasso dentro la coalizione */
  if (io.polo) { const altri = r.liste.filter((l) => !l.partiti.includes(io.id) && S.partiti[l.id]!.polo == io.polo).sort((a, b) => b.voti - a.voti)[0]; if (altri) { const era = (S.ultime?.voti[altri.id] ?? 0) > (S.ultime?.voti[io.id] ?? 0), ora = altri.voti > mia.voti; if (!era && ora) { S.io.leadership = tra(S.io.leadership - 6, 5, 95); dico(`${altri.nome} vi sorpassa: ora chiede di guidare la coalizione.`); } else if (era && !ora) { S.io.leadership = tra(S.io.leadership + 5, 5, 95); dico(`Avete sorpassato ${altri.nome}: la guida della coalizione torna in discussione, a vostro favore.`); } } }
  for (const l of r.liste) { const P = S.partiti[l.id]!, rifp = somma(l.partiti.map((p) => S.ultime?.voti[p] ?? 0)); if (P != io && P.leader != S.governo.premier && rifp > 3 && l.voti < rifp * 0.68 && caso(S) < 0.4) { const v = P.leader; cambiaLeader(S, P, "sconfitta alle europee"); dico(`${v} lascia la guida di ${P.nome}. Arriva ${P.leader}.`); } }
  const u = media(S, g).u; spingi(S, "bruxelles", tra(u * 0.5, -5, 5)); if (S.ruolo == "governo") S.arrivi.push({ id: "commissario", mese: S.mese + 2 });
  const primo = r.liste[0]!; fatto(S, "europee", 9, { p: primo.nome, voti: primo.voti.toFixed(1).replace(".", ","), seggi: primo.seggi, io: mia.nome, miei: mia.seggi, mv: mia.voti.toFixed(1).replace(".", ","), aff: Math.round(r.affluenza), nodo: "bruxelles" }); nota(S, `Europee: ${primo.nome} prima con il ${primo.voti.toFixed(1).replace(".", ",")}%. ${mia.nome} al ${mia.voti.toFixed(1).replace(".", ",")}%, ${mia.seggi} seggi.`);
}
