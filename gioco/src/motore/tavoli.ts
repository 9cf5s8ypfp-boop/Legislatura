/* I tavoli del mondo: Consiglio europeo e Nato. Chi governa vota, tratta o blocca; chi è fuori dice la sua e guarda come vota l'Italia.
   Quanto l'Italia conta dipende dai conti, dalle promesse mantenute, da chi governa negli altri Paesi. */
import { ATTI, BLOCCHI, ITALIA, TEMI_NATO, TEMI_UE, type Blocco, type TemaUe } from "../contenuti/tavoli";
import { SPESE } from "../contenuti/paese";
import { caso, pescaPesata, somma, tra } from "./caso";
import { muovi } from "./contro";
import { fuoriNato, fuoriUe, lineaOra } from "./dossier";
import { consenso, vicinanza } from "./parlamento";
import { fatto, media, nota } from "./politica";
import { spingi } from "./rete";
import { applica } from "./vicende";
import type { Assi, Effetto, EsitoTavolo, Nodo, Partito, Posizione, Stato } from "./tipi";

export const tavoliDi = (S: Stato) => (S.tavoli ??= { nato: 0, ue: 0, fatti: [], recepire: [] });
export type Ragione = { testo: string; v: number };
const totale = (l: Ragione[]) => tra(50 + somma(l.map((x) => x.v)), 3, 97), chiare = (l: Ragione[]) => l.filter((x) => Math.abs(x.v) >= 1).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
const LINEA_UE: Record<string, number> = { interesse: 0, federale: 7, sociale: 1, sovrana: -9, disobbedire: -18, fuori: -38 }, LINEA_NATO: Record<string, number> = { realistico: -2, cinque: 10, europea: 4, nucleare: -8, comando: -17 };
/** Quanto conta l'Italia tra i governi europei, e perché. */
export function pesoUe(S: Stato): { v: number; motivi: Ragione[] } {
  const C = S.conti, eta = S.mese - S.governo.dal, capi = ["ger", "fra", "spa", "pol"].map((k) => S.leaderMondo[k]?.or ?? 2), io = media(S, S.governo.partiti), mio = io.s, vicini = capi.filter((o) => Math.abs(o - mio) < 4.5).length;
  const m: Ragione[] = [{ testo: S.poteri.bruxelles >= 50 ? "A Bruxelles si fidano del governo" : "A Bruxelles si fidano poco del governo", v: (S.poteri.bruxelles - 50) * 0.42 }, { testo: C.procedura ? "C’è una procedura aperta sui conti" : C.spread < 130 ? "I conti non spaventano nessuno" : "I mercati guardano l’Italia con ansia", v: C.procedura * -7 + tra((130 - C.spread) * 0.07, -11, 5) },
    { testo: consenso(S) >= 44 ? "Chi governa a Roma ha consenso" : "Chi governa a Roma è debole in casa", v: tra((consenso(S) - 44) * 0.45, -8, 7) }, { testo: eta > 14 ? "Il governo dura, e gli altri lo sanno" : "Il governo è appena arrivato", v: tra((eta - 14) * 0.35, -5, 7) },
    { testo: `La linea dell’Italia: «${lineaOra(S, "ue").nome}»`, v: LINEA_UE[lineaOra(S, "ue").id] ?? 0 }, { testo: vicini > 1 ? `${vicini} dei quattro governi più grandi la pensano in modo simile` : "Tra i governi più grandi hai pochi amici", v: (vicini - 1.5) * 4 }, { testo: (S.tavoli?.ue ?? 0) >= 0 ? "Ai tavoli l’Italia ha mantenuto gli impegni" : "Ai tavoli l’Italia ha bloccato o disatteso", v: S.tavoli?.ue ?? 0 }];
  return { v: totale(m), motivi: chiare(m) };
}
export function pesoNato(S: Stato): { v: number; motivi: Ragione[] } {
  const x = S.conti.spese.dif, m: Ragione[] = [{ testo: x >= SPESE.dif.via + 0.2 ? "La spesa per la difesa sale" : x < SPESE.dif.via - 0.1 ? "La spesa per la difesa è scesa" : "La spesa per la difesa è ferma, gli altri la aumentano", v: tra((x - SPESE.dif.via - 0.15) * 10, -13, 16) },
    { testo: `La linea dell’Italia: «${lineaOra(S, "nato").nome}»`, v: LINEA_NATO[lineaOra(S, "nato").id] ?? 0 }, { testo: (S.tavoli?.nato ?? 0) >= 0 ? "Quando serviva, l’Italia c’era" : "Gli alleati ricordano i no dell’Italia", v: S.tavoli?.nato ?? 0 }];
  return { v: totale(m), motivi: chiare(m) };
}

/* ---------- Il Consiglio ---------- */
/** Dalle idee di un governo alla sua posizione: gli estremi, da ogni parte, si fidano meno di Bruxelles. */
const daOr = (o: number): Posizione => ({ e: o * 0.65, s: o * 0.85, a: -o * 0.65, d: 3 + (Math.abs(o) > 7 ? -3 : 0), u: o > 6 ? 5 - (o - 3) * 1.7 : o < -7 ? 0 : 6 - Math.abs(o - 1) * 0.5 });
export function guidaDi(S: Stato, b: Blocco): number { const v = S.leaderMondo[b]?.or; if (v !== undefined) return v; const m = (["ger", "fra", "spa", "pol"] as const).reduce((t, k) => t + (S.leaderMondo[k]?.or ?? 4) - BLOCCHI[k].or, 0) / 4; return tra(BLOCCHI[b].or + m * 0.6 + 1.6 * Math.sin((S.mese + BLOCCHI[b].abitanti * 9) / 19), -9, 9); }
export const umoreBlocco = (S: Stato, T: TemaUe, b: Blocco) => vicinanza(daOr(guidaDi(S, b)), T.assi) + (T.interessi?.[b] ?? 0);
/** All'unanimità chi è tiepido cede: conta solo chi è contrario davvero. */
const cede = (T: TemaUe) => (T.unanime ? -0.9 : -0.1);
export function conta(S: Stato, T: TemaUe, italia: boolean, spinta = 0): EsitoTavolo {
  const voti = (Object.keys(BLOCCHI) as Blocco[]).map((b) => ({ id: b, nome: BLOCCHI[b].nome, stati: BLOCCHI[b].stati, abitanti: BLOCCHI[b].abitanti, si: umoreBlocco(S, T, b) + spinta > cede(T) })); voti.push({ id: "ita" as Blocco, nome: "Italia", ...ITALIA, si: italia });
  const si = voti.filter((x) => x.si), stati = somma(si.map((x) => x.stati)), abitanti = somma(si.map((x) => x.abitanti)); return { passa: T.unanime ? stati == 27 : stati >= 15 && abitanti >= 65, testo: "", voti, stati, abitanti };
}
export const temaUe = (id: string) => TEMI_UE.find((x) => x.id == id)!; export const temaNato = (id: string) => TEMI_NATO.find((x) => x.id == id)!;
export type VotoUe = "si" | "tratta" | "no";
export function scelteUe(S: Stato, T: TemaUe): { id: VotoUe; nome: string; cosa: string }[] {
  const g = S.ruolo == "governo"; return g ? [
    { id: "si", nome: "Sostieni la proposta", cosa: "L’Italia vota sì e prova a convincere gli incerti. Bruxelles apprezza." },
    { id: "tratta", nome: `Tratta: «${T.strappa.testo}»`, cosa: pesoUe(S).v > 55 ? "Oggi l’Italia ha il peso per farsi ascoltare." : pesoUe(S).v > 40 ? "Può riuscire, ma serve l’aiuto di altri governi." : "Oggi l’Italia pesa poco: è facile tornare a mani vuote." },
    { id: "no", nome: T.unanime ? "Metti il veto" : "Vota no", cosa: T.unanime ? "Basta il tuo no e la proposta muore. Gli altri se lo ricorderanno quando chiederai tu." : "Se gli altri hanno i numeri passa lo stesso, ma la tua contrarietà resta scritta." },
  ] : [{ id: "si", nome: "Chiedi al governo di votare sì", cosa: "La responsabilità resta di chi governa." }, { id: "tratta", nome: `Chiedi una condizione: «${T.strappa.testo}»`, cosa: "Una richiesta concreta vale più di uno slogan, e si sente meno." }, { id: "no", nome: T.unanime ? "Chiedi il veto" : "Chiedi di votare no", cosa: "Si sente di più. Chi crede nell’accordo ti considera meno affidabile." }];
}
/** Che cosa pensano gli alleati di una scelta. */
export const alleatiSu = (S: Stato, assi: Assi, segno = 1) => Object.values(S.partiti).filter((p) => p.id != S.io.partito && (S.governo.partiti.includes(S.io.partito) ? S.governo.partiti.includes(p.id) : p.polo && p.polo == S.partiti[S.io.partito]!.polo)).map((p: Partito) => ({ p, v: vicinanza(p.pos, assi) * segno })).filter((x) => Math.abs(x.v) > 0.6);
const mezzo = (a: Assi, k: number): Assi => Object.fromEntries(Object.entries(a).map(([x, v]) => [x, v! * k]));
function comeVotaIlGoverno(S: Stato, T: TemaUe): VotoUe { const v = vicinanza(media(S, S.governo.partiti), T.assi); return v < -0.7 ? "no" : v > 0.8 ? "si" : "tratta"; }
function decide(S: Stato, T: TemaUe, x: VotoUe): EsitoTavolo {
  const W = tavoliDi(S), p = pesoUe(S).v, r = conta(S, T, x != "no", x == "no" ? -0.15 : (p - 40) * (x == "tratta" ? 0.012 : 0.009)), riesce = x == "tratta" && r.passa && caso(S) < tra(0.08 + p * 0.0095, 0.05, 0.9), gov = S.ruolo == "governo";
  if (r.passa) applica(S, { ...T.si, gruppi: gov ? T.si.gruppi : undefined }, T.titolo); else if (T.no) applica(S, T.no, T.titolo); if (riesce) applica(S, { ...T.strappa.eff, gruppi: gov ? T.strappa.eff.gruppi : undefined }, T.titolo);
  const solo = x == "no" && T.unanime && r.stati == 26; if (x == "no") { W.ue -= T.unanime ? (solo ? 8 : 3.5) : 1.5; spingi(S, "bruxelles", T.unanime ? (solo ? -7 : -3) : -1.5); } else { W.ue += x == "si" ? 2.5 : riesce ? 0.5 : 1; spingi(S, "bruxelles", x == "si" ? 2.5 : 0.5); }
  const contro = r.voti!.filter((v) => !v.si && v.id != "ita").map((v) => v.nome), chi = contro.slice(0, 3).join(", ").replace(/, ([^,]*)$/, " e $1");
  r.testo = r.passa ? (riesce ? `Passa, e nel testo c’è anche la richiesta italiana: ${T.strappa.testo[0]!.toLowerCase() + T.strappa.testo.slice(1)}.` : x == "tratta" ? "Passa, ma la richiesta italiana resta in una nota a fondo pagina." : x == "no" ? "Passa lo stesso, senza l’Italia." : "Passa, con il voto dell’Italia.") : solo ? "La ferma il veto italiano. Alla conferenza stampa le sedie accanto a quella di Roma restano vuote." : contro.length ? `Non passa: si ${contro.length > 1 ? "oppongono" : "oppone"} ${chi}.` : "Non passa: mancano i numeri.";
  W.fatti = [{ org: "ue" as const, id: T.id, mese: S.mese, esito: r.testo }, ...W.fatti].slice(0, 12); fatto(S, "consiglio", gov ? 7 : 5, { titolo: T.titolo, esito: r.testo, stati: r.stati!, abitanti: Math.round(r.abitanti!), leader: S.governo.premier, voto: x == "no" ? (T.unanime ? "mette il veto" : "vota no") : "vota sì", nodo: T.nodo }); nota(S, `Consiglio europeo, ${T.titolo[0]!.toLowerCase() + T.titolo.slice(1)}: ${r.passa ? "approvato" : "respinto"}.`); return r;
}
/** Le parole di chi sta all'opposizione, o in un governo guidato da altri. */
function parla(S: Stato, assi: Assi, segno: number, forte: boolean) {
  const io = S.partiti[S.io.partito]!, v = vicinanza(io.pos, assi) * segno; muovi(S, forte ? 3.5 : 2, forte ? 0 : 2); io.unita = tra(io.unita + tra(v, -3, 1.5) * 0.7, 20, 96); io.spinta += tra(v * 0.003, -0.012, 0.008);
  for (const { p, v } of alleatiSu(S, assi, segno)) p.fiducia = tra(p.fiducia + tra(v, -3, 3) * 0.9, 2, 98);
}
export function votaTavolo(S: Stato, id: string, x: VotoUe): EsitoTavolo {
  const T = temaUe(id), segno = x == "no" ? -1 : x == "si" ? 1 : 0.5, io = S.partiti[S.io.partito]!; if (S.ruolo != "governo") { parla(S, T.assi, segno, x == "no"); const suo = comeVotaIlGoverno(S, T), r = decide(S, T, suo); r.testo = `Il governo ${suo == "no" ? (T.unanime ? "mette il veto" : "vota no") : suo == "si" ? "vota sì" : "prova a trattare"}. ${r.testo}`; return r; }
  for (const { p, v } of alleatiSu(S, T.assi, segno)) p.fiducia = tra(p.fiducia + tra(v, -3, 3) * 1.3, 2, 98); io.unita = tra(io.unita + tra(vicinanza(io.pos, T.assi) * segno, -3, 1.5) * 0.8, 20, 96); return decide(S, T, x);
}

/* ---------- La Nato ---------- */
const ridotto = (e: Effetto, k: number): Effetto => ({ poteri: Object.fromEntries(Object.entries(e.poteri ?? {}).map(([x, v]) => [x, v! * k])), correnti: Object.fromEntries(Object.entries(e.correnti ?? {}).map(([x, v]) => [x, v! * k])) });
function agisceNato(S: Stato, T: ReturnType<typeof temaNato>, i: number): string {
  const x = T.scelte[i]!, W = tavoliDi(S); applica(S, S.ruolo == "governo" ? x.eff : { ...x.eff, gruppi: undefined }, T.titolo); W.nato = tra(W.nato + x.peso, -34, 30); W.fatti = [{ org: "nato" as const, id: T.id, mese: S.mese, esito: x.dopo }, ...W.fatti].slice(0, 12);
  fatto(S, "nato", 7, { titolo: T.titolo, scelta: x.n[0]!.toLowerCase() + x.n.slice(1), leader: S.governo.premier, dopo: x.dopo, nodo: T.nodo }); nota(S, `Nato, ${x.n[0]!.toLowerCase() + x.n.slice(1)}.`); return x.dopo;
}
export function scegliNato(S: Stato, id: string, i: number): string {
  const T = temaNato(id), x = T.scelte[i]!, io = S.partiti[S.io.partito]!; if (S.ruolo != "governo") { parla(S, x.assi, 1, Math.abs(x.peso) > 8); applica(S, ridotto(x.eff, 0.25), T.titolo); const j = T.scelte.map((y, k) => [vicinanza(media(S, S.governo.partiti), y.assi), k] as const).sort((a, b) => b[0] - a[0])[0]![1], d = agisceNato(S, T, j); return j == i ? `Il governo fa come chiedevi. ${d}` : `Il governo sceglie altro: ${T.scelte[j]!.n[0]!.toLowerCase() + T.scelte[j]!.n.slice(1)}. ${d}`; }
  for (const { p, v } of alleatiSu(S, x.assi)) p.fiducia = tra(p.fiducia + tra(v, -3, 3) * 1.4, 2, 98); io.unita = tra(io.unita + tra(vicinanza(io.pos, x.assi), -3, 1.5) * 0.8, 20, 96); return agisceNato(S, T, i);
}

/* ---------- Le leggi europee da applicare in Italia ---------- */
export type Applica = "piena" | "minimo" | "no";
export const effettoAtto = (id: string, corretto?: boolean, k = 1): Effetto => { const e = ATTI.find((x) => x.id == id)!.eff, s = (o?: Partial<Record<string, number>>, male = 1) => o && Object.fromEntries(Object.entries(o).map(([a, v]) => [a, v! * k * (corretto && v! < 0 ? 0.45 : 1) * male])); return { voci: s(e.voci), poteri: s(e.poteri), mondo: s(e.mondo), correnti: s(e.correnti), gruppi: s(e.gruppi), una: e.una === undefined ? undefined : e.una * k } as Effetto; };
export function recepisci(S: Stato, m: { id: string; corretto?: boolean }, x: Applica): string {
  const A = ATTI.find((y) => y.id == m.id)!, W = tavoliDi(S), gov = S.ruolo == "governo", io = S.partiti[S.io.partito]!; W.recepire = W.recepire.filter((y) => y.id != m.id); if (x != "no") applica(S, { ...effettoAtto(m.id, m.corretto, x == "piena" ? 1.1 : 0.5), ...(gov ? {} : { gruppi: undefined }) }, A.titolo);
  if (gov) { const s = x == "no" ? -0.8 : x == "piena" ? 0.8 : 0.2; for (const { p, v } of alleatiSu(S, A.assi, s)) p.fiducia = tra(p.fiducia + tra(v, -3, 3), 2, 98); io.unita = tra(io.unita + tra(vicinanza(io.pos, A.assi) * s, -2, 1) * 0.7, 20, 96); }
  if (x == "piena") { W.ue += 1.5; spingi(S, "bruxelles", 2); return "La legge europea vale in Italia per intero."; } if (x == "minimo") return "Vale il minimo richiesto. A Bruxelles leggono con attenzione anche i commi mancanti.";
  W.ue -= 4; spingi(S, "bruxelles", -4); S.conti.una += (0.4 / S.conti.pil) * 100; fatto(S, "infrazione", 5, { titolo: A.titolo, leader: S.governo.premier, nodo: "bruxelles" }); return "Parte la procedura di infrazione. La prima multa vale 400 milioni.";
}

/* ---------- Ogni mese ---------- */
const pronto = (S: Stato) => S.coda.length < 4 && S.scadenza - S.mese > 1 && S.mese < S.scadenza && !S.coda.some((x) => ["formazione", "elezioni", "tavolo", "guerra", "campagna"].includes(x.t)) && S.ordine?.livello != 0;
const libero = (S: Stato, k: string, n: number) => S.mese - (S.usati[k] ?? -999) >= n;
function scegliTema(S: Stato): TemaUe | undefined { return pescaPesata(S, TEMI_UE.filter((T) => libero(S, "tavolo:" + T.id, 44) && (!T.quando || T.quando(S))).map((T) => [1 + (T.id == "bilancio" && S.mese < 4 ? 6 : 0) + (T.id == "debito" && S.conti.spread > 170 ? 1.5 : 0) + (T.id == "conti" && S.conti.procedura ? 1.5 : 0) + (T.id == "asilo" && S.voci.migranti < 45 ? 1 : 0), T] as const)); }
export function muoviTavoli(S: Stato) {
  const W = tavoliDi(S), m = ((S.mese % 12) + 12) % 12, gov = S.ruolo == "governo"; W.nato = tra(W.nato * 0.982, -34, 30); W.ue = tra(W.ue * 0.982, -24, 20);
  if (!fuoriNato(S)) { const p = pesoNato(S).v; spingi(S, "difesa", (p - 50) * 0.004); if (p < 34 && (S.leaderMondo.usa?.or ?? 0) > 5) spingi(S, "dazi", 0.12);
    const vertice = m == 6 && libero(S, "vertice", 20), chiama = !vertice && S.mese - (S.usati.natoChiama ?? -99) > 20 && caso(S) < 0.045; if ((vertice || chiama) && pronto(S) && S.mese - S.governo.dal > 0) { const T = pescaPesata(S, TEMI_NATO.filter((T) => !!T.vertice == vertice && libero(S, "tavolo:" + T.id, vertice ? 20 : 50) && (!T.quando || T.quando(S))).map((T) => [1, T] as const)); if (T) { S.usati["tavolo:" + T.id] = S.mese; S.usati[vertice ? "vertice" : "natoChiama"] = S.mese; S.coda.push({ t: "tavolo", org: "nato", id: T.id }); } } }
  if (fuoriUe(S)) { spingi(S, "bruxelles", -1.2); spingi(S, "industria", -0.05); return; }
  const p = pesoUe(S).v; spingi(S, "spread", (46 - p) * 0.012);
  if ((m == 2 || m == 10) && S.mese - S.governo.dal > 0) { const T = scegliTema(S); if (T) { if (pronto(S) && (gov || m == 10)) { S.usati["tavolo:" + T.id] = S.mese; S.coda.push({ t: "tavolo", org: "ue", id: T.id }); } else if (S.mese < S.scadenza) { S.usati["tavolo:" + T.id] = S.mese; decide(S, T, comeVotaIlGoverno(S, T)); } } }
  /* le direttive approvate a Strasburgo arrivano a Roma dopo qualche mese */
  const R = W.recepire[0]; if (R && S.mese - R.mese >= 7) { if (gov) { if (pronto(S) && !S.coda.some((x) => x.t == "recepire")) S.coda.push({ t: "recepire", id: R.id, corretto: R.corretto }); } else { const v = vicinanza(media(S, S.governo.partiti), ATTI.find((x) => x.id == R.id)!.assi); recepisci(S, R, v > 0.5 ? "piena" : v > -1.2 ? "minimo" : "no"); } }
  if (m == 11 && S.mese > 0) fondi(S, p); scudo(S); uscita(S);
}
/** A dicembre arriva la rata dei fondi: dipende da come vanno i rapporti e dallo stato della democrazia. */
function fondi(S: Stato, p: number) {
  const fermi = S.conti.procedura >= 2 || (S.ordine?.livello ?? 3) <= 1 || ["disobbedire", "fuori"].includes(lineaOra(S, "ue").id), mld = fermi ? 0 : tra(1.2 + (p - 50) * 0.06, 0.3, 3.2); S.conti.una += ((fermi ? 2.2 : 1.2 - mld) / S.conti.pil) * 100; spingi(S, "sud", fermi ? -2 : (mld - 1.2) * 0.8);
  fatto(S, fermi ? "fondi_fermi" : "fondi", fermi ? 7 : 4, { mld: mld.toFixed(1).replace(".", ","), perche: S.conti.procedura >= 2 ? "la procedura sui conti" : (S.ordine?.livello ?? 3) <= 1 ? "il giudizio sullo Stato di diritto" : "lo scontro con Bruxelles", leader: S.governo.premier, nodo: "sud" });
}
/** Quando i mercati si spaventano la Banca centrale può comprare titoli, ma non per tutti. */
function scudo(S: Stato) {
  const C = S.conti; if (C.spread < 235 || !libero(S, "scudo", 14)) return; S.usati.scudo = S.mese; const si = C.procedura < 2 && S.poteri.bruxelles > 40 && !["disobbedire", "fuori"].includes(lineaOra(S, "ue").id); if (si) { C.spread -= 28; spingi(S, "spread", -26); } else spingi(S, "spread", 14);
  fatto(S, si ? "scudo" : "scudo_no", 7, { spread: Math.round(C.spread), nodo: "spread" });
}
/** L'articolo 50: due anni di trattativa, poi l'Italia è fuori. */
function uscita(S: Stato) {
  if (S.linee?.ue?.id != "fuori") return; const n = S.mese - S.linee.ue.dal; for (const [k, v] of [["spread", 1.5], ["industria", -0.22], ["bruxelles", -1], ["fiducia", -0.08]] as [Nodo, number][]) spingi(S, k, v); if (n == 12) fatto(S, "uscita_meta", 8, { leader: S.governo.premier, nodo: "bruxelles" }); if (n < 24) return;
  S.usati.fuoriUe = S.mese; S.poteri.bruxelles = 8; applica(S, { voci: { industria: -7, giovani: -4, salari: -4, migranti: 2 }, correnti: { identita: -7, polar: 7 }, poteri: { imprese: -10, quirinale: -8 }, mondo: { dazi: 6 }, spread: 70, una: 9 }, "L’uscita dall’Unione europea"); fatto(S, "uscita_fine", 10, { leader: S.governo.premier, nodo: "bruxelles" }); nota(S, "L’Italia non è più nell’Unione europea.");
}
export const assiRidotti = mezzo;
