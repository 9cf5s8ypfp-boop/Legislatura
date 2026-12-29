/* Il piano di un governo in crisi. Quando il Pil scende o i conti saltano, chi governa non può restare fermo: annuncia un piano, porta un decreto in Parlamento e poi le riforme.
   Ogni partito risponde a modo suo: chi taglia e chi tassa, chi abbassa le imposte e chi apre cantieri. In tutti i casi qualcuno paga, e se lo ricorda alle urne. */
import { LEGGI } from "../contenuti/leggi";
import { ENTRATE, GRUPPI, SPESE } from "../contenuti/paese";
import { campana, caso, somma, tra } from "./caso";
import { tettoDeficit } from "./conti";
import { crepa, muovi } from "./contro";
import { consigliaCopertura, gradimento, mancanti } from "./leggi";
import { accordo, vicinanza } from "./parlamento";
import { cade, fatto, media, nota, ricorda } from "./politica";
import { conPremier } from "./premier";
import { radicata } from "./pulizia";
import { spingi } from "./rete";
import { nuovoIter } from "./iter";
import { nelGoverno } from "./ruolo";
import type { Asse, Assi, Gruppo, Legge, Partito, Piano, Posizione, Stato, VoceEntrata, VoceSpesa } from "./tipi";

export type Risposta = "appoggia" | "contratta" | "astieniti" | "attacca";
export const NOMI_PIANO: Record<Piano["tipo"], { nome: string; scopo: string; decreto: string }> = {
  conti: { nome: "Piano per risanare i conti", scopo: "riportare sotto controllo deficit e spread", decreto: "Decreto sui conti" },
  crescita: { nome: "Piano per la crescita", scopo: "far ripartire il Pil", decreto: "Decreto crescita" },
  entrambi: { nome: "Piano d’emergenza", scopo: "far ripartire il Pil e rimettere in ordine i conti", decreto: "Decreto d’emergenza" },
};
/** Che cosa non va, guardando i numeri che guardano tutti: Pil, deficit e spread. */
export function malanno(S: Stato): Piano["tipo"] | undefined {
  const C = S.conti, giu = C.crescita < -0.1 || (C.crescita < 0.3 && (C.media ?? 1) < 0.25 && S.mese - S.governo.dal > 5), rossi = C.ultimoDeficit > tettoDeficit(S) + 0.3 || C.spread > 205; return giu && rossi ? "entrambi" : giu ? "crescita" : rossi ? "conti" : undefined;
}
/** I tecnici non hanno elettori da accontentare: guardano ai conti, all’Europa e alla concorrenza, ma devono farsi votare da chi li sostiene. */
export function ideeDi(S: Stato): Posizione {
  const m = media(S, S.governo.partiti); if (!S.governo.tecnico) return conPremier(S, m); const t: Posizione = { e: 2.5, u: 7, s: 0, a: 1, d: 1 }; for (const a in t) t[a as Asse] = t[a as Asse] * 0.65 + m[a as Asse] * 0.35; return t;
}
/** Quanto una legge serve al piano, a parte le idee. */
const giova = (L: Legge, tipo: Piano["tipo"]) => (tipo == "conti" ? Math.min(0, L.crescita ?? 0) * 14 : (L.crescita ?? 0) * 14 + ((L.effetti.industria ?? 0) + (L.effetti.uffici ?? 0) * 0.7) * 0.06 - Math.max(0, L.costo - 6) * 0.1) + (tipo == "crescita" ? 0 : tra(-L.costo * 0.28, -1.5, 1.6));
/** Le riforme del piano: quelle che servono, coerenti con le idee di chi governa, una per materia. */
export function riforme(S: Stato, tipo: Piano["tipo"], pos = ideeDi(S), n = 4): string[] {
  const area = new Set<string>(), o: string[] = [], T = S.governo.tecnico, soci = S.governo.partiti.map((p) => S.partiti[p]!).filter((p) => p.camera > 15);
  const l = Object.values(LEGGI).filter((L) => !L.svolta && !L.sistema && !L.costituzionale && !L.regola && L.area != "difesa" && !/^(no|mod)_/.test(L.id) && !(T && Object.values(L.assi).some((x) => Math.abs(x!) > 8)) && (T || !soci.some((p) => p.idea.mai.includes(L.id))) && !radicata(S, L.id) && !S.riserve?.includes(L.id) && !S.vigore.some((v) => v.legge == L.id) && !S.iter.some((i) => i.legge == L.id) && !S.bocciate.some((b) => b.legge == L.id && S.mese - b.mese < 20)).map((L) => { const g = giova(L, tipo), v = vicinanza(pos, L.assi); return { L, g, v, p: g + v * 0.7 + (consigliaCopertura(S, L.id, "piena", pos, "governo") == "deficit" && L.costo > 2 ? -0.6 : 0) }; }).filter((x) => x.g > 0.45 && x.v > (T ? -0.5 : 0) && (T || vicinanza(pos, { e: x.L.assi.e ?? 0 }) > -0.3)).sort((a, b) => b.p - a.p);
  for (const { L } of l) { if (area.has(L.area) || o.some((k) => L.contro?.includes(k) || LEGGI[k]!.contro?.includes(L.id))) continue; area.add(L.area); o.push(L.id); if (o.length >= n) break; } return o;
}
/** La riforma che fa crescere ma costa voti: vicina alle idee di chi guida, difficile da spiegare al Paese e ad almeno una parte della maggioranza. */
export function riformaScomoda(S: Stato, gia: string[] = []): string | undefined {
  const g = S.governo, primo = S.partiti[g.partiti[0] ?? ""]; if (!primo) return; const pos = g.tecnico ? ideeDi(S) : conPremier(S, primo.pos);
  return Object.values(LEGGI).filter((L) => (L.crescita ?? 0) >= 0.05 && gradimento(L) < 0.1 && L.costo < 8 && !L.svolta && !L.sistema && !L.costituzionale && !L.regola && !/^(no|mod)_/.test(L.id) && !gia.includes(L.id) && !gia.some((k) => L.contro?.includes(k) || LEGGI[k]!.contro?.includes(L.id)) && (g.tecnico || !primo.idea.mai.includes(L.id)) && !radicata(S, L.id) && !S.riserve?.includes(L.id) && !S.vigore.some((v) => v.legge == L.id) && !S.iter.some((i) => i.legge == L.id) && !S.bocciate.some((b) => b.legge == L.id && S.mese - b.mese < 20))
    .map((L) => ({ L, v: vicinanza(pos, L.assi) })).filter(({ L, v }) => v > -0.4 && Object.values(L.assi).every((x) => Math.abs(x!) < 8) && !mancanti(S, nuovoIter(S, L.id)).some((m) => !m.preparabile && m.chiave.startsWith("legge"))).sort((a, b) => (b.L.crescita ?? 0) * 14 + b.v * 0.5 - (a.L.crescita ?? 0) * 14 - a.v * 0.5)[0]?.L.id;
}
/** Il giorno in cui arriva in Parlamento: chi ci rimette protesta, gli alleati lontani si raffreddano. */
export function annunciaScomoda(S: Stato, id: string) {
  const g = S.governo, L = LEGGI[id]!, contrari = g.partiti.map((p) => S.partiti[p]!).filter((p) => p.id != g.partiti[0] && accordo(p, L, { forza: "piena", resto: 1 }) < 0), chi = colpiti(L); g.piano!.esito = "proposta";
  for (const p of contrari) p.fiducia = tra(p.fiducia - 8, 2, 98); for (const p of g.partiti) S.partiti[p]!.spinta -= p == g.partiti[0] ? 0.025 : 0.008;
  for (const k of chi) ricorda(S, k, -2.5, `«${L.nome}»`); spingi(S, "conflitto", 3);
  fatto(S, "scomoda", 10, { gov: g.nome, premier: g.premier, legge: L.nome, chi: chi.map((k) => GRUPPI[k].nome.toLowerCase()).join(" e ") || "una parte del Paese", alleati: contrari.length ? `Nella maggioranza non sono d’accordo: ${contrari.map((p) => p.nome).join(", ")}.` : "La maggioranza, per ora, la difende.", pil: num(S.conti.crescita), nodo: "crescita" }); nota(S, `Il governo ${g.nome} propone una riforma scomoda per la crescita: «${L.nome}».`);
}
const colpiti = (L: Legge): Gruppo[] => (Object.entries(L.gruppi) as [Gruppo, number][]).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([k]) => k);
/** Com'è finita in Parlamento. Se passa rende con il tempo; se cade, il governo ha pagato per niente. */
export function esitoScomoda(S: Stato, id: string, passa: boolean) {
  const g = S.governo, P = g.piano; if (!P || P.scomoda != id || P.esito != "proposta") return; P.esito = passa ? "passata" : "bocciata"; const d = { gov: g.nome, premier: g.premier, legge: LEGGI[id]!.nome, nodo: "crescita" };
  if (passa) { spingi(S, "crescita", 3); spingi(S, "imprese", 2); S.conti.spread -= 6; fatto(S, "scomoda_si", 9, d); return; }
  S.conti.spread += 10; S.partiti[g.partiti[0]!]!.spinta -= 0.015; for (const k in GRUPPI) ricorda(S, k as Gruppo, -0.8, "Il governo battuto sull’economia"); fatto(S, "scomoda_no", 9, d);
  if (caso(S) < 0.25) cade(S, `Il Parlamento ha bocciato «${LEGGI[id]!.nome}», la riforma su cui il governo si era impegnato.`);
}
/** Il decreto: quanto si sposta su ogni voce, in punti di Pil. La stessa crisi ha ricette opposte. */
export function ricetta(S: Stato, tipo: Piano["tipo"], pos = ideeDi(S), forza = 1, compromesso = false): Piano["mosse"] {
  const m: Piano["mosse"] = { spese: {}, entrate: {}, evasione: 0 }, s = (k: VoceSpesa, v: number) => { m.spese[k] = (m.spese[k] ?? 0) + v * forza; }, e = (k: VoceEntrata, v: number) => { m.entrate[k] = (m.entrate[k] ?? 0) + v * forza; };
  const q = tipo == "entrambi" ? 0.75 : 1, tipoIdee = S.governo.tecnico || compromesso ? "tecnico" : pos.e > 1.5 ? "destra" : pos.e < -1.5 ? "sinistra" : "centro";
  if (tipo != "crescita") {
    if (tipoIdee == "destra") { s("wel", -0.2 * q); s("pen", -0.12 * q); s("imp", -0.04 * q); m.evasione += 0.05 * q; } else if (tipoIdee == "sinistra") { e("patrimoni", 0.2 * q); e("societa", 0.08 * q); s("dif", -0.06 * q); m.evasione += 0.12 * q; }
    else { s("pen", -0.15 * q); s("wel", -0.05 * q); e("patrimoni", 0.08 * q); e("iva", 0.05 * q); m.evasione += 0.12 * q; }
  }
  if (tipo != "conti") {
    if (tipoIdee == "destra") { e("societa", -0.14 * q); e("irpef", -0.08 * q); s("imp", 0.1 * q); s("wel", -0.14 * q); s("pen", -0.06 * q); } else if (tipoIdee == "sinistra") { s("inv", 0.18 * q); s("scu", 0.05 * q); s("wel", 0.08 * q); e("patrimoni", 0.16 * q); e("societa", 0.05 * q); }
    else { s("inv", 0.17 * q); s("imp", 0.08 * q); s("pen", -0.09 * q); e("patrimoni", 0.04 * q); m.evasione += 0.08 * q; }
  }
  /* sotto un certo livello non c'è più niente da tagliare */
  for (const k in m.spese) { const v = k as VoceSpesa, giu = SPESE[v].via * 0.85 - S.conti.spese[v]; if (m.spese[v]! < 0) m.spese[v] = Math.min(0, Math.max(m.spese[v]!, giu)); }
  return m;
}
const mld = (S: Stato, v: number) => (Math.abs(v) * S.conti.pil) / 100;
export const quanti = (S: Stato, v: number) => { const x = mld(S, v); return x < 0.95 ? "meno di un miliardo" : Math.round(x) == 1 ? "un miliardo" : `${Math.round(x)} miliardi`; };
/** Le misure del decreto scritte in chiaro, dalla più grande. */
export function misure(S: Stato, P: Piano): { t: string; v: number; paga: boolean }[] {
  const o = [...Object.entries(P.mosse.spese).map(([k, v]) => ({ t: `${SPESE[k as VoceSpesa].nome}: ${quanti(S, v!)} in ${v! > 0 ? "più" : "meno"}`, v: v!, paga: v! < 0 })), ...Object.entries(P.mosse.entrate).map(([k, v]) => ({ t: `${ENTRATE[k as VoceEntrata].nome}: ${quanti(S, v!)} in ${v! > 0 ? "più" : "meno"}`, v: v!, paga: v! > 0 }))];
  if (P.mosse.evasione > 0) o.push({ t: `Lotta all’evasione e agli sprechi: ${quanti(S, P.mosse.evasione)}`, v: P.mosse.evasione, paga: false }); return o.filter((x) => Math.abs(x.v) > 0.015).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
export function chiPaga(S: Stato, P: Piano): Record<Gruppo, number> {
  const o = {} as Record<Gruppo, number>; for (const g in GRUPPI) o[g as Gruppo] = (somma(Object.entries(P.mosse.spese).map(([k, v]) => (SPESE[k as VoceSpesa].gruppi[g as Gruppo] ?? 0) * v!)) + somma(Object.entries(P.mosse.entrate).map(([k, v]) => (ENTRATE[k as VoceEntrata].gruppi[g as Gruppo] ?? 0) * v!))) * 2.6; return o;
}
/** Quanto un partito condivide la ricetta. */
export function gradisce(p: Partito, P: Piano): number {
  let t = 0; const A = (assi: Assi, v: number) => { t += vicinanza(p.pos, Object.fromEntries(Object.entries(assi).map(([a, x]) => [a, x! * Math.sign(v)]))) * Math.min(2, Math.abs(v) / 0.12); };
  for (const [k, v] of Object.entries(P.mosse.spese)) A(SPESE[k as VoceSpesa].assi, v!); for (const [k, v] of Object.entries(P.mosse.entrate)) A(ENTRATE[k as VoceEntrata].assi, v!); return t;
}
/** I voti alla Camera, partito per partito. */
export function contaPiano(S: Stato, P: Piano, tua?: Risposta, dado = 0): { si: number; no: number; ast: number } {
  /* quando la casa brucia anche una parte dell'opposizione, quella che si sente forza di governo, non affossa il decreto */
  let si = 0, no = 0, ast = 0; const grave = S.conti.spread > 230 || S.conti.crescita < -1;
  for (const p of Object.values(S.partiti)) {
    if (!p.camera) continue; const g = gradisce(p, P), dentro = S.governo.partiti.includes(p.id);
    if (p.id == S.io.partito && tua) { const c = Math.round(p.camera * (1 - Math.max(0, 70 - p.unita) * 0.006)), r = p.camera - c; if (tua == "attacca") { no += c; ast += r; } else if (tua == "astieniti") ast += p.camera; else { si += c; no += r; } continue; }
    const q = dentro ? tra(0.97 + Math.min(0, g) * 0.03 - Math.max(0, crepa(S, p.id) - 50) * 0.008 + dado * 0.02, 0.45, 1) : p.antisistema ? 0.01 : grave && g > -4 ? 0.22 : g > 2.2 ? 0.12 : 0.02, y = Math.round(p.camera * q), resto = p.camera - y, a = Math.round(resto * (dentro ? 0.4 : !p.antisistema && (g > 1.4 || (grave && g > -4)) ? 0.6 : 0.03)); si += y; ast += a; no += resto - a;
  }
  return { si, no, ast };
}
/** Un mese del piano. Vale per ogni governo guidato da altri, tecnico o politico. */
export function muoviPiano(S: Stato) {
  const g = S.governo, eta = S.mese - g.dal, P = g.piano, urne = S.scadenza - S.mese; if (urne < 2 || eta < 1) return;
  if (P && P.fase != "chiuso") {
    if (P.fase == "voto") { if (S.mese - P.dal > 1 && !S.coda.some((m) => m.t == "piano")) votaPiano(S); return; }
    if (S.mese - P.dal < 9) return; const ora = malanno(S), bene = !ora || (P.tipo == "conti" ? S.conti.spread < P.spread - 25 : S.conti.crescita > P.crescita + 0.4);
    if (!bene && S.mese - P.dal < 16) return; P.fase = "chiuso"; P.fine = S.mese; const d = { gov: g.nome, piano: NOMI_PIANO[P.tipo].nome.toLowerCase(), pil: num(S.conti.crescita), era: num(P.crescita), spread: Math.round(S.conti.spread), nodo: "crescita" };
    fatto(S, bene ? "piano_bene" : "piano_male", 8, d); nota(S, bene ? `Il piano del governo ${g.nome} dà frutti: Pil ${d.pil}%, spread ${d.spread}.` : `Il piano del governo ${g.nome} non basta: Pil ${d.pil}%, spread ${d.spread}.`);
    for (const id of g.partiti) S.partiti[id]!.spinta += bene ? 0.02 : -0.012; for (const k in GRUPPI) ricorda(S, k as Gruppo, bene ? 1.6 : -1, bene ? "L’economia si è rimessa in moto" : "I sacrifici non sono serviti"); return;
  }
  if (P && S.mese - (P.fine ?? P.dal) < 5) return; const bis = P?.riprova, tipo = bis ? P.tipo : malanno(S); if (!tipo || (!bis && eta > 1 && caso(S) > 0.55)) return; proponiPiano(S, tipo, bis ? 0.6 : 1, bis ? 1 : 0);
}
const num = (v: number) => v.toFixed(1).replace(".", ",").replace("-", "−");
export function proponiPiano(S: Stato, tipo: Piano["tipo"], forza = 1, prove = 0) {
  const pos = ideeDi(S), P: Piano = { tipo, fase: "voto", dal: S.mese, leggi: riforme(S, tipo, pos), mosse: ricetta(S, tipo, pos, forza), crescita: S.conti.crescita, spread: S.conti.spread, prove }; S.governo.piano = P;
  if (tipo != "conti") { const x = riformaScomoda(S, P.leggi); if (x) { P.scomoda = x; P.leggi = [x, ...P.leggi.slice(0, 3)]; } }
  /* chi governa conta i voti prima di andare in aula: se non bastano, alleggerisce il decreto o cerca una ricetta di compromesso */
  const vantaggio = () => { const v = contaPiano(S, P, nelGoverno(S) ? "appoggia" : "attacca"); return v.si - v.no; }; let top = { m: P.mosse, v: vantaggio() };
  for (const [f, c] of [[0.75, false], [1, true], [0.5, false], [0.6, true]] as const) { if (top.v > 6) break; P.mosse = ricetta(S, tipo, pos, forza * f, c); const v = vantaggio(); if (v > top.v) top = { m: P.mosse, v }; } P.mosse = top.m;
  const N = NOMI_PIANO[tipo], d = { gov: S.governo.nome, premier: S.governo.premier, piano: N.nome.toLowerCase(), scopo: N.scopo, pil: num(S.conti.crescita), spread: Math.round(S.conti.spread), leggi: P.leggi.slice(0, 3).map((l) => `«${LEGGI[l]!.nome}»`).join(", "), nodo: tipo == "conti" ? "spread" : "crescita" };
  fatto(S, prove ? "piano_bis" : "piano", 9, d); nota(S, `Il governo ${S.governo.nome} presenta un ${N.nome.toLowerCase()}.`); S.coda = S.coda.filter((m) => m.t != "piano"); S.coda.push({ t: "piano" });
}
export interface SceltaPiano { id: Risposta; nome: string; cosa: string; no?: string }
export function scelteRisposta(S: Stato): SceltaPiano[] {
  const P = S.governo.piano; if (!P) return []; const io = S.partiti[S.io.partito]!, dentro = nelGoverno(S), g = gradisce(io, P), lontano = g < -1.5, vicino = g > 1.5, con = contaPiano(S, P, "appoggia"), senza = contaPiano(S, P, "attacca"), pesa = con.si > con.no && senza.si <= senza.no;
  const l: SceltaPiano[] = [{ id: "appoggia", nome: dentro ? "Votalo compatti" : "Votalo per responsabilità", cosa: `${lontano ? "È lontano dalle vostre idee: una parte dei vostri non capirà." : vicino ? "Somiglia a quello che chiedete voi." : "È un compromesso."} ${dentro ? "Il premier ne terrà conto." : "Sembrate pronti a governare, ma i costi del decreto saranno anche vostri."}` }];
  l.push({ id: "contratta", nome: "Il vostro sì in cambio di una modifica", cosa: `Chiedete di alleggerire il conto per chi vi vota. ${pesa ? "I vostri voti servono: possono dirvi di sì." : "I voti li hanno anche senza di voi: possono dirvi di no."}`, no: io.camera < 1 ? "Non avete deputati" : undefined });
  if (!dentro) l.push({ id: "astieniti", nome: "Astenetevi", cosa: "Non lo affossate e non lo firmate. Nessuno vi ringrazierà." });
  l.push({ id: "attacca", nome: dentro ? "Votate contro il vostro governo" : "Fatene una battaglia", cosa: dentro ? "Se cade il decreto può cadere anche il governo. Chi paga il conto si ricorderà di voi." : `Chi paga il conto vi ascolta. ${pesa ? "Senza i vostri voti il decreto può cadere." : "Il decreto ha i numeri anche senza di voi."} Se poi l’economia riparte, avrete avuto torto.` }); return l;
}
/** Chi, tra i tuoi elettori, paga di più. */
const tuoColpito = (S: Stato, P: Piano): Gruppo => { const c = chiPaga(S, P), v = S.ultime?.gruppi, io = S.io.partito; return (Object.keys(GRUPPI) as Gruppo[]).sort((a, b) => c[a] * (0.4 + (v?.[a]?.[io] ?? 5) * 0.05) - c[b] * (0.4 + (v?.[b]?.[io] ?? 5) * 0.05))[0]!; };
export function rispondiPiano(S: Stato, id: Risposta): string {
  const P = S.governo.piano; if (!P || P.fase != "voto") return "Il decreto non c’è più."; const io = S.partiti[S.io.partito]!, dentro = nelGoverno(S), g = gradisce(io, P), chi = tuoColpito(S, P); let extra = "";
  if (id == "contratta") {
    const a = contaPiano(S, P, "appoggia"), b = contaPiano(S, P, "attacca"), serve = a.si > a.no && b.si <= b.no, si = caso(S) < tra((serve ? 0.75 : dentro ? 0.45 : 0.18) + io.camera / 600, 0.1, 0.92);
    if (si) { for (const k in P.mosse.spese) if ((SPESE[k as VoceSpesa].gruppi[chi] ?? 0) > 1 && P.mosse.spese[k as VoceSpesa]! < 0) P.mosse.spese[k as VoceSpesa]! *= 0.35; for (const k in P.mosse.entrate) if ((ENTRATE[k as VoceEntrata].gruppi[chi] ?? 0) < -1 && P.mosse.entrate[k as VoceEntrata]! > 0) P.mosse.entrate[k as VoceEntrata]! *= 0.35; ricorda(S, chi, 2, `${io.nome} ha alleggerito il decreto`); io.spinta += 0.018; S.io.leadership = tra(S.io.leadership + 2, 0, 100); extra = `Il governo accetta: il conto per ${GRUPPI[chi].nome.toLowerCase()} si riduce.`; id = "appoggia"; }
    else { extra = "Il governo rifiuta la modifica, e voi votate contro."; id = "attacca"; }
  }
  if (id == "appoggia") { io.spinta -= tra(0.012 - g * 0.004, 0, 0.04); if (g < -1.5) io.unita = tra(io.unita - Math.min(5, -g), 20, 96); if (dentro) for (const p of S.governo.partiti) if (p != io.id) S.partiti[p]!.fiducia = tra(S.partiti[p]!.fiducia + 3, 2, 98); if (!dentro) muovi(S, -2, 5); }
  if (id == "astieniti") muovi(S, -2, 1);
  if (id == "attacca") { io.spinta += tra(0.014 - Math.max(0, g) * 0.006, -0.02, 0.02); if (dentro) for (const p of S.governo.partiti) if (p != io.id) S.partiti[p]!.fiducia = tra(S.partiti[p]!.fiducia - 9, 2, 98); if (!dentro) muovi(S, 6, g > 1 ? -4 : -1); spingi(S, "conflitto", 2); }
  P.tua = id; return `${extra ? extra + " " : ""}${votaPiano(S)}`;
}
/** Il voto: se passa, i soldi si spostano subito; se non passa, il governo ci riprova più piano o cade. */
export function votaPiano(S: Stato): string {
  const g = S.governo, P = g.piano!, N = NOMI_PIANO[P.tipo], v = contaPiano(S, P, P.tua, campana(S)), passa = v.si > v.no, C = S.conti; S.coda = S.coda.filter((m) => m.t != "piano"); P.voto = v;
  if (!passa) {
    fatto(S, "piano_no", 9, { gov: g.nome, si: v.si, no: v.no, nodo: "spread" }); nota(S, `La Camera respinge il ${N.decreto.toLowerCase()}: ${v.si} sì, ${v.no} no.`); C.spread += 16; for (const id of g.partiti) S.partiti[id]!.spinta -= 0.015; for (const k in GRUPPI) ricorda(S, k as Gruppo, -1, "Il governo battuto sull’economia"); P.fase = "chiuso"; P.fine = S.mese;
    if (P.prove && caso(S) < 0.4) { cade(S, "La Camera ha respinto due volte la risposta alla crisi."); return `Respinto di nuovo: ${v.si} sì, ${v.no} no. Il governo cade.`; }
    if (P.prove) return `Respinto di nuovo: ${v.si} sì, ${v.no} no. Il governo resta in piedi, senza una risposta alla crisi.`; P.fine = S.mese - 2; P.riprova = true; return `Respinto: ${v.si} sì, ${v.no} no. Il governo dovrà riscriverlo.`;
  }
  for (const [k, x] of Object.entries(P.mosse.spese)) C.spese[k as VoceSpesa] += x!; for (const [k, x] of Object.entries(P.mosse.entrate)) C.entrate[k as VoceEntrata] += x!; C.altreEntrate += P.mosse.evasione;
  const stretta = somma(Object.values(P.mosse.entrate) as number[]) - somma(Object.values(P.mosse.spese) as number[]); C.impulso += tra(-stretta, -1, 1) * 0.5 + (P.tipo == "conti" ? 0 : 0.45); C.spread -= P.tipo == "crescita" ? 6 : 18;
  if (P.tipo != "conti") { spingi(S, "crescita", 4); spingi(S, "industria", 4); spingi(S, "imprese", 3); } if (P.tipo != "crescita") { spingi(S, "bruxelles", 4); spingi(S, "spread", -6); }
  /* il prezzo: chi paga se ne ricorda, chi ha votato sì lo sconta, chi sta fuori raccoglie */
  const costo = chiPaga(S, P); let conto = 0; for (const [k, x] of Object.entries(costo)) { if (Math.abs(x) > 0.5) ricorda(S, k as Gruppo, tra(x * 1.5, -6, 4), x > 0 ? N.nome : `Il conto del ${N.decreto.toLowerCase()}`); if (x < 0) conto -= x * GRUPPI[k as Gruppo].peso; }
  if (conto > 0.35) { spingi(S, "conflitto", tra(conto * 5, 1, 7)); spingi(S, "rabbia", tra(conto * 2.5, 0, 4)); }
  for (const p of Object.values(S.partiti)) if (g.partiti.includes(p.id)) p.spinta -= p.id == S.io.partito ? 0.006 : tra(0.012 + conto * 0.02 - gradisce(p, P) * 0.002, 0.005, 0.04); else if (p.id != S.io.partito && p.antisistema) p.spinta += 0.012;
  P.fase = "riforme"; P.dal = S.mese; const capo = (Object.keys(costo) as Gruppo[]).sort((a, b) => costo[a] - costo[b])[0]!;
  fatto(S, "piano_si", 9, { gov: g.nome, si: v.si, no: v.no, misura: misure(S, P)[0]?.t ?? "", chi: GRUPPI[capo].nome.toLowerCase(), nodo: P.tipo == "conti" ? "deficit" : "crescita" }); nota(S, `Approvato il ${N.decreto.toLowerCase()}: ${v.si} sì, ${v.no} no.`); return `Approvato: ${v.si} sì, ${v.no} no. Ora tocca alle riforme.`;
}
