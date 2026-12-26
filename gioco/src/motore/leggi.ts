/* Le leggi: quanto costano, che cosa manca, quanto rendono. Niente è vietato, ma tutto ha un prezzo visibile prima. */
import { LEGGI } from "../contenuti/leggi";
import { POTERI, VOCI, MINISTERI, GRUPPI } from "../contenuti/paese";
import { DETTO } from "../contenuti/favori";
import { caso, tra } from "./caso";
import { costoLegge, quadro, tenuta, tettoDeficit } from "./conti";
import { allarga, impegna, libero, presentaConto, usaMargine } from "./margine";
import { accordo } from "./parlamento";
import { superata } from "./eredita";
import { FORZE } from "./paese";
import { clima } from "./ordine";
import { affanno } from "./fatica";
import type { Area, Copertura, Forza, Gruppo, InVigore, Iter, Legge, Partito, Stato, Via, Voce } from "./tipi";

export const VIE: Record<Via, { nome: string; cosa: string }> = {
  ordinaria: { nome: "Disegno di legge", cosa: "Commissione, Camera e Senato: circa quattro mesi. Gli alleati possono chiedere modifiche." },
  decreto: { nome: "Decreto-legge", cosa: "Vale subito, ma il Parlamento deve convertirlo in due mesi. Serve una vera urgenza." },
  delega: { nome: "Legge delega", cosa: "Il Parlamento fissa i principi, poi il governo scrive i dettagli. Più lenta, scritta meglio." },
  costituzionale: { nome: "Riforma costituzionale", cosa: "Quattro voti in Parlamento e, senza i due terzi, il referendum." },
};
import { spintaUffici } from "./ministri";
import { nelGoverno, socioMinore } from "./ruolo";
export const ministeroDi = (a: Area): Area => MINISTERI.find((m) => m[2].includes(a))?.[0] ?? "istituzioni";
/** Quanto gli uffici sanno fare in una materia: conta anche il ministro. */
export function capacita(S: Stato, a: Area): number {
  const m = nelGoverno(S) ? S.ministri[ministeroDi(a)] : undefined;
  return S.voci.uffici + (m ? spintaUffici(m) : 0) - Math.max(0, S.vigore.filter((v) => v.attuata < 0.95).length - 5) * 1.6 - S.agenda.stanchi * 2.2;
}
/** Quanto una legge risponde a un'emergenza vera. */
export function urgenza(S: Stato, L: Legge): number {
  let u = 0;
  for (const k in L.effetti) { const e = L.effetti[k as Voce]!; if (e > 2) u = Math.max(u, (50 - S.voci[k as Voce]) * 2.6 + e * 2 - (S.spinte[k] ?? 0) * 3); }
  return tra(u + (L.taglia == 3 ? -20 : L.taglia == 1 ? 8 : 0) - L.mesi * 0.5, 0, 100);
}
/** Quanto la legge piace nel Paese: -10 / +10. */
export function gradimento(L: Legge, forza: Forza = "piena"): number {
  let t = 0; for (const g in L.gruppi) t += L.gruppi[g as Gruppo]! * GRUPPI[g as Gruppo].peso;
  return t * FORZE[forza].assi;
}
export interface Requisito { chiave: string; nome: string; ok: boolean; vale: number; serve: number; come: string; conseguenza: string; preparabile: boolean }
type Bozza = Pick<Iter, "legge" | "forza" | "via" | "copertura" | "prep"> & { abroga?: boolean; resto?: number; autore?: Iter["autore"]; fase?: Iter["fase"]; margine?: number };

/** Quello che manca fuori dai conti. Ogni mancanza si paga in un modo diverso: miliardi e mesi, oppure voti. */
function terreno(S: Stato, b: Bozza): Requisito[] {
  const L = LEGGI[b.legge]!, r: Requisito[] = [], f = FORZE[b.forza], P = b.prep;
  if (b.abroga) return r;
  /* una riforma grande chiede di più a tutti: agli uffici, alle parti sociali, al Paese. Una svolta di potere no: le basta un Paese abbastanza spaventato */
  const g = L.svolta ? 0 : [0, 1, 4, 6][L.taglia]!, paura = L.svolta ? Math.max(0, clima(S) - 46) * 0.5 : 0, pre = L.taglia > 1 && !L.sistema && !L.svolta && !L.pre.some((x) => x.t == "uffici") ? [...L.pre, { t: "uffici" as const, v: L.taglia == 3 ? 50 : 47 }] : L.pre;
  for (const x of pre) {
    if (x.t == "uffici") { const s = x.v + g + f.soglia - (b.via == "delega" ? 8 : 0), v = capacita(S, L.area) + (P.uffici ?? 0); r.push({ chiave: "uffici", nome: "Uffici pronti", ok: v >= s, vale: v, serve: s, come: "Prepara i decreti attuativi, scegli un ministro adatto, investi nei ministeri", conseguenza: "Costa di più e parte in ritardo", preparabile: true }); }
    if (x.t == "potere") { const s = x.v + g + f.soglia * 0.7, v = S.poteri[x.k] + (P["potere:" + x.k] ?? 0); r.push({ chiave: "potere:" + x.k, nome: "Accordo con " + DETTO[x.k][0], ok: v >= s, vale: v, serve: s, come: "Apri un tavolo prima di andare in aula", conseguenza: x.k == "sindacati" ? "Scioperi e modifiche in aula" : x.k == "regioni" ? "Ricorsi e applicazione a macchia di leopardo" : x.k == "bruxelles" ? "Procedura di infrazione e fondi fermi" : x.k == "magistratura" ? "Ricorsi e giudici che la applicano a fatica" : x.k == "quirinale" ? "Rinvio alle Camere" : x.k == "imprese" ? "Investimenti fermi e pressione sugli alleati" : "Una campagna contro di te", preparabile: true }); }
    if (x.t == "voce") { const s = x.v + f.soglia * 0.5, v = S.voci[x.k] + (P["voce:" + x.k] ?? 0); r.push({ chiave: "voce:" + x.k, nome: VOCI[x.k].nome + ", basi solide", ok: v >= s, vale: v, serve: s, come: "Migliora prima questa voce, oppure prova la legge in poche province", conseguenza: "Costa di più e rende meno", preparabile: true }); }
    if (x.t == "paese") { const s = x.v + g + f.soglia * 0.6, v = 48 + gradimento(L, b.forza) * 9 + (S.voci.fiducia - 41) * 0.4 - (S.correnti.polar - 57) * 0.15 + paura + (P.paese ?? 0); r.push({ chiave: "paese", nome: "Paese convinto", ok: v >= s, vale: v, serve: s, come: "Spiega la legge nelle piazze e in televisione", conseguenza: "Proteste, e il consenso scende", preparabile: true }); }
    if (x.t == "clima") { const v = clima(S) + (P.clima ?? 0); r.push({ chiave: "clima", nome: "Un Paese pronto alla svolta", ok: v >= x.v, vale: v, serve: x.v, come: "Una campagna sulla paura scalda il Paese, e alza polarizzazione e rabbia", conseguenza: "Il Paese reagisce: argini, piazze e alleati si mettono di traverso", preparabile: true }); }
    if (x.t == "spread") r.push({ chiave: "spread", nome: "Mercati tranquilli", ok: S.conti.spread <= x.v, vale: S.conti.spread, serve: x.v, come: "Riduci il deficit e tieni unita la maggioranza", conseguenza: "Lo spread sale ancora", preparabile: false });
    if (x.t == "legge") { const c = S.vigore.find((v) => v.legge == x.k); r.push({ chiave: "legge:" + x.k, nome: "Prima: " + (LEGGI[x.k]?.nome ?? x.k), ok: !!c && c.attuata > 0.5, vale: c ? c.attuata * 100 : 0, serve: 50, come: "Approva e fai funzionare prima quella legge", conseguenza: "Manca il pezzo su cui poggia: funziona a metà", preparabile: false }); }
  }
  if (b.via == "decreto") { const u = urgenza(S, L) + (S.poteri.quirinale - 55) * 0.5; r.push({ chiave: "urgenza", nome: "Urgenza riconosciuta", ok: u >= 40, vale: u, serve: 40, come: "Usa un disegno di legge, oppure aspetta che il problema sia evidente", conseguenza: "Il Presidente può rifiutare la firma", preparabile: false }); }
  return r;
}
/** Uffici impreparati e basi deboli: la stessa legge costa di più e arriva più tardi. */
function attriti(man: Requisito[]): { rincaro: number; lentezza: number } {
  let rincaro = 1, lentezza = 1;
  for (const m of man) {
    if (m.chiave == "uffici") { rincaro += tra((m.serve - m.vale) * 0.014, 0.05, 0.4); lentezza += tra((m.serve - m.vale) * 0.045, 0.2, 1.1); }
    else if (m.chiave.startsWith("voce")) { rincaro += 0.15; lentezza += 0.2; }
    else if (m.chiave == "potere:regioni" || m.chiave == "potere:magistratura") lentezza += 0.35;
    else if (m.chiave.startsWith("legge")) lentezza += 0.5;
  }
  return { rincaro: Math.min(1.6, rincaro), lentezza: Math.min(2.6, lentezza) };
}
export interface Conto { /** costo pieno, in miliardi l'anno */ costo: number; /** di cui per gli uffici impreparati */ extra: number; /** pagati dal margine dell'anno */ margine: number; /** da trovare altrove */ resto: number; /** quanto della parte da trovare resta scoperto */ scoperto: number; /** deficit se la legge parte così, e limite */ deficit: number; limite: number; ok: boolean; rincaro: number; lentezza: number }
/** Il conto di una legge: prima paga il margine dell'anno, poi chi hai scelto. */
export function conto(S: Stato, b: Bozza, man = terreno(S, b).filter((x) => !x.ok)): Conto {
  const L = LEGGI[b.legge]!, k = S.conti.pil / 2330, a = attriti(man), limite = tettoDeficit(S);
  const base = b.abroga ? 0 : L.costo * FORZE[b.forza].costo * (b.resto ?? 1) * k, r = { ...a, costo: base, extra: 0, margine: 0, resto: 0, scoperto: 0, deficit: 0, limite, ok: true };
  if (base <= 0) return r;
  r.costo = base * a.rincaro; r.extra = r.costo - base;
  /* riscrivere una legge in vigore libera i soldi che costava prima */
  const prima = S.vigore.find((v) => v.legge == b.legge), gia = prima && (!b.fase || b.fase == "cantiere") ? Math.max(0, costoLegge(S, prima)) : 0;
  const cassa = !usaMargine(S, b.autore) ? 0 : b.fase && b.fase != "cantiere" ? (b.margine ?? 0) : libero(S, b.legge);
  r.margine = Math.min(r.costo, cassa + gia); r.resto = Math.max(0, r.costo - r.margine);
  const q = quadro(S), t = tenuta(S, b.copertura, r.resto); r.scoperto = r.resto < 0.1 ? 0 : r.resto * (1 - t); r.deficit = q.deficit + ((r.margine + r.scoperto) / S.conti.pil) * 100;
  if (b.copertura == "fondi") r.lentezza += 0.35 * (r.resto / r.costo); r.ok = r.resto < 0.3 || (b.copertura == "deficit" ? r.deficit <= limite : t > 0.75); return r;
}
export function requisiti(S: Stato, b: Bozza): Requisito[] {
  const r = terreno(S, b); if (b.abroga || LEGGI[b.legge]!.costo <= 0) return r; const c = conto(S, b, r.filter((x) => !x.ok));
  if (c.resto >= 0.3) r.unshift({ chiave: "soldi", nome: "Soldi trovati", ok: c.ok, vale: Math.round((c.costo - c.scoperto) * 10) / 10, serve: Math.round(c.costo * 10) / 10, come: b.copertura == "deficit" ? "Falla pagare a qualcuno, scrivila più prudente o aspetta gennaio" : "Questa fonte è già spremuta: scegline un’altra", conseguenza: "Sale lo spread, il Quirinale può rinviarla, chi tiene ai conti vota no", preparabile: false });
  return r;
}
export const mancanti = (S: Stato, b: Bozza) => requisiti(S, b).filter((x) => !x.ok);
/** Le leggi che non costano soldi costano rapporti: chi non le vuole tra i tuoi, e quanto dividono il Paese. */
export function prezzoPolitico(S: Stato, b: Bozza): { alleati: { p: Partito; v: number }[]; divide: number } {
  const L = LEGGI[b.legge]!; if (L.costo > 0.4 || b.abroga || b.autore == "governo" || !nelGoverno(S)) return { alleati: [], divide: 0 };
  const it = { forza: b.forza, resto: b.resto ?? 1 }, alleati = S.governo.partiti.filter((p) => p != S.io.partito && S.partiti[p]).map((p) => ({ p: S.partiti[p]!, v: accordo(S.partiti[p]!, L, it) })).filter((x) => x.v < 0.2).map((x) => ({ p: x.p, v: -Math.round(tra(1.5 - x.v * 1.5, 1, 7)) }));
  return { alleati, divide: Math.round(tra((Math.abs(L.assi.s ?? 0) + Math.abs(L.assi.d ?? 0) * 0.5 + Math.abs(L.assi.e ?? 0) * 0.4) * FORZE[b.forza].assi * 0.3, 0, 4) * 10) / 10 };
}

/** Quanto funzionerà la legge una volta approvata. */
export function resaPrevista(S: Stato, b: Bozza): number {
  const L = LEGGI[b.legge]!; let v = 1;
  for (const m of mancanti(S, b)) {
    if (m.chiave == "uffici") v -= tra((m.serve - m.vale) * 0.016, 0.08, 0.32);
    else if (m.chiave.startsWith("voce")) v -= 0.18;
    else if (m.chiave.startsWith("legge")) v -= 0.35;
    else if (m.chiave == "potere:regioni" || m.chiave == "potere:bruxelles" || m.chiave == "potere:magistratura") v -= 0.18;
    else if (m.chiave.startsWith("potere")) v -= 0.1;
    else if (m.chiave == "paese") v -= 0.05;
    else if (m.chiave == "clima") v -= 0.25;
  }
  if (b.via == "delega") v += 0.1;
  if (b.via == "decreto") v -= 0.08;
  if (L.taglia == 3) v -= 0.04;
  if (!b.abroga) v -= Math.min(0.6, affanno(S) * 0.09); /* chi corre troppo si trova uffici e Camere senza fiato */
  return tra(v + (capacita(S, L.area) - 45) * 0.004, 0.15, 1.1);
}
/** Quanto avanza una precondizione con una mossa. */
export function guadagnoPrep(S: Stato, chiave: string): number {
  if (chiave.startsWith("potere:")) return 8 + (S.poteri[chiave.slice(7) as keyof Stato["poteri"]] > 40 ? 3 : 0);
  if (chiave == "uffici") return 9;
  if (chiave == "clima") return 8;
  if (chiave == "paese") return 8 + (S.poteri.stampa - 45) * 0.08;
  return 6;
}
export const attivaLegge = (S: Stato, id: string) => S.vigore.find((v) => v.legge == id);
/** Perché una legge non si può nemmeno presentare: solo ostacoli di fatto. */
export function impedimento(S: Stato, id: string, abroga = false, riscrivi = false): string {
  const L = LEGGI[id]!;
  if (S.mese >= S.scadenza) return "Le Camere sono sciolte: prima si vota";
  if (abroga) return attivaLegge(S, id) ? (S.iter.some((i) => i.legge == id) ? "È già in Parlamento" : "") : "Non è in vigore";
  if (S.iter.some((i) => i.legge == id)) return "È già in Parlamento";
  if (attivaLegge(S, id) && !riscrivi) return "È già in vigore";
  const finita = superata(S, id); if (finita) return finita;
  const io = S.partiti[S.io.partito]!; if (S.ruolo != "governo" && io.camera + io.senato == 0) { if (abroga) return "Non hai eletti in Parlamento: puoi raccogliere firme per un referendum"; const da = S.mese - (S.usati.popolare ?? -99); if (L.costituzionale || L.sistema) return "Senza eletti si può presentare solo una legge ordinaria di iniziativa popolare"; if (da < 8 && !S.iter.some((i) => i.autore == "io")) return `Una raccolta di firme alla volta: di nuovo tra ${8 - da} mesi`; }
  if (socioMinore(S)) { if (S.iter.filter((i) => i.autore == "io" && i.legge != id).length > 1) return "Hai già due proposte aperte: gli altri posti in calendario li decide chi guida il governo"; }
  else if (S.ruolo != "governo" && S.iter.some((i) => i.autore == "io" && i.legge != id)) return "Hai già una proposta in Parlamento: chi è in minoranza ha poco spazio in calendario";
  if (L.sistema && L.sistema == S.sistema) return "È già il sistema in vigore";
  const b = S.bocciate.find((x) => x.legge == id && S.mese - x.mese < 10);
  if (b) return "Bocciata da poco: le Camere non la riesaminano prima di " + (10 - (S.mese - b.mese)) + " mesi";
  return "";
}
/** Decreti e deleghe sono strumenti del governo: dall'opposizione resta il disegno di legge. */
export const vieAmmesse = (L: Legge, abroga = false, gov = true): Via[] => (L.costituzionale ? ["costituzionale"] : L.sistema || abroga || !gov ? ["ordinaria"] : L.taglia == 3 ? ["ordinaria", "delega"] : ["ordinaria", "decreto", "delega"]);

export function consigliaCopertura(S: Stato, id: string, forza: Forza, pos = S.partiti[S.io.partito]!.pos, autore: Iter["autore"] = "io"): Copertura {
  const L = LEGGI[id]!; if (L.costo <= 0) return "deficit"; const c = conto(S, { legge: id, forza, via: "ordinaria", copertura: "deficit", prep: {}, autore }).resto; if (c < 0.3) return "deficit";
  const l: [Copertura, number][] = [["tagli", pos.e * 0.8], ["imposte", -pos.e * 0.5 - 2], ["patrimoni", -pos.e], ["fondi", pos.u * 0.5 + 1]];
  const ok = l.filter(([k]) => tenuta(S, k, c) > 0.9).sort((a, b) => b[1] - a[1]);
  return ok[0]?.[0] ?? "deficit";
}
/** La legge di un governo che non è il tuo: anche loro cercano i soldi e preparano il terreno, non sempre fino in fondo. */
export function progettoAltrui(S: Stato, id: string, pos: Partito["pos"]): Iter {
  const it: Iter = { legge: id, forza: "piena", via: "ordinaria", copertura: consigliaCopertura(S, id, "piena", pos, "governo"), fase: "commissione", mesi: 0, prep: {}, concessioni: {}, esenti: [], ostacoli: 0, resto: 1, fiducia: caso(S) < 0.35, autore: "governo", presentata: S.mese };
  for (const m of mancanti(S, it)) if (m.preparabile && caso(S) < 0.8) it.prep[m.chiave as keyof Iter["prep"]] = m.serve - m.vale + 1;
  return it;
}
export function entraInVigore(S: Stato, it: Iter, avvio = 0.05): InVigore {
  const man = mancanti(S, it).map((m) => m.chiave), c = conto(S, it);
  const L = LEGGI[it.legge]!, resa = resaPrevista(S, it);
  if (L.contro) { for (const v of S.vigore) if (L.contro.includes(v.legge)) allarga(S, costoLegge(S, v)); S.vigore = S.vigore.filter((v) => !L.contro!.includes(v.legge)); }
  /* riscrivere una legge che c'è già: il testo nuovo riparte da quello che gli uffici hanno già fatto */
  const prima = S.vigore.find((v) => v.legge == it.legge), liberati = prima ? Math.max(0, costoLegge(S, prima)) : 0; if (prima) { avvio = Math.max(avvio, prima.attuata * 0.6); S.vigore = S.vigore.filter((v) => v != prima); }
  const v: InVigore = { gov: S.governo.nome, legge: it.legge, forza: it.forza, attuata: avvio, resa, dal: S.mese, autore: it.autore, copertura: it.copertura, resto: it.resto, mancanti: man, esenti: it.esenti, quota: c.costo > 0 ? c.margine / c.costo : 0, daMargine: c.margine, rincaro: c.rincaro, lentezza: c.lentezza };
  S.vigore.push(v); it.margine = c.margine; impegna(S, Math.max(0, c.margine - liberati)); if (L.costo < 0) allarga(S, -c.costo * resa); presentaConto(S, it, c.resto);
  return v;
}
/** I decreti attuativi: la legge entra poco alla volta nella vita delle persone. */
export function attua(S: Stato) {
  for (const v of S.vigore) {
    /* se gli uffici si riprendono, anche una legge applicata male comincia a funzionare */
    if (v.resa < 0.95 && S.mese - v.dal > 3 && S.mese - v.dal <= 84 && (S.ruolo != "governo" || v.autore == "io")) { const p = resaPrevista(S, { legge: v.legge, forza: v.forza, via: "ordinaria", copertura: v.copertura, prep: {} } as never); if (p > v.resa) v.resa = Math.min(p, v.resa + 0.02); }
    const L = LEGGI[v.legge]!; if (v.attuata >= 1) { if (S.mese - v.dal > 84) v.resa = Math.max(Math.min(v.resa, 0.4), v.resa * 0.9965); continue; } /* le leggi invecchiano: dopo sette anni rendono un po' meno ogni mese, finché non si riscrivono */
    v.attuata = Math.min(1, v.attuata + (1 / Math.max(2, L.mesi * (v.lentezza ?? 1))) * tra(capacita(S, L.area) / 48, 0.45, 1.5) * (S.governo.tecnico ? 1.1 : 1));
  }
}
