/* La coalizione di chi gioca: il nome, la linea comune, le regole tra alleati, e tutto ciò che si può chiedere a un partito della maggioranza.
   Si può tentare qualunque cosa. Gli alleati però hanno idee loro: ogni mossa sposta fiducia, voti e unità, e il prezzo si vede prima. */
import { dire } from "./dire";
import { aiuta, debiti, deve, prezzoDi, usa } from "./agenda";
import { LEGGI } from "../contenuti/leggi";
import { GRUPPI, VOCI } from "../contenuti/paese";
import { EREDI, NATI } from "../contenuti/persone";
import { campana, caso, somma, tra } from "./caso";
import { accordo, distanza, vicinanza } from "./parlamento";
import { agisciAlleato, azioniAlleato, cambiaLeader, candidatiMinistro, cediMinistero, fatto, nota, ricorda, type Azione } from "./politica";
import { conta, type Conta } from "./alleanze";
import { nomeLista } from "./lista";
import { spingi } from "./rete";
import { giocaMovimento, lasciaCoalizione, mosseMovimento } from "./movimento";
import type { Asse, Assi, Coalizione, Gruppo, Partito, Stato, Voce } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const;
export const coal = (S: Stato): Coalizione => (S.coalizione ??= { temi: [], stile: "libera" });
/** Chi sta con te: la maggioranza se governi, altrimenti la coalizione elettorale. */
export function membri(S: Stato): Partito[] {
  const io = S.partiti[S.io.partito]!, dentro = new Set(S.ruolo == "governo" ? S.governo.partiti : []);
  return Object.values(S.partiti).filter((p) => p == io || dentro.has(p.id) || (io.polo && p.polo == io.polo)).sort((a, b) => +(b == io) - +(a == io) || b.camera - a.camera || b.base - a.base);
}
const alleati = (S: Stato) => membri(S).filter((p) => p.id != S.io.partito);
/** Campo largo e Centrodestra sono i nomi di partenza; quello scelto da chi gioca li sostituisce ovunque. */
export const nomeDelPolo = (S: Stato, polo?: string | null): string | undefined => (polo && polo == S.partiti[S.io.partito]?.polo && S.coalizione?.nome ? S.coalizione.nome : polo == "cl" ? "Campo largo" : polo == "cd" ? "Centrodestra" : polo && polo == S.divisi?.b ? "Destra radicale" : polo?.startsWith("lista:") ? nomeLista(S) : poloNuovo(S, polo));
/** Un polo nato durante la partita prende il nome dalle idee di chi lo forma, non da chi lo ha aperto. */
const poloNuovo = (S: Stato, polo?: string | null): string | undefined => {
  const l = polo && /^(polo|fronte):/.test(polo) ? Object.values(S.partiti).filter((p) => p.polo == polo) : []; if (l.length < 2) return; const t = somma(l.map((p) => p.base)), m = (k: Asse) => somma(l.map((p) => p.pos[k] * p.base)) / t, x = m("e") * 0.5 + m("s") * 0.5;
  return x < -6 ? "Fronte della sinistra" : x < -2.5 ? "Alleanza progressista" : m("u") < -4 ? (x > 3 ? "Polo sovranista" : "Fronte popolare") : x > 4.5 ? "Polo conservatore" : "Polo di centro";
};
export const nomeCoalizione = (S: Stato) => S.coalizione?.nome || (alleati(S).length ? (nomeDelPolo(S, S.partiti[S.io.partito]!.polo) ?? "La tua coalizione") : S.partiti[S.io.partito]!.nome);

/* ---------- Il nome ---------- */
const PAROLE: [RegExp, Assi, string][] = [
  [/sinistr|social|comunis|compagn/i, { e: -4, s: -2 }, "suona di sinistra"], [/lavor|operai|salari/i, { e: -3 }, "parla a chi lavora"], [/progress|futur|nuov|cambiam|domani/i, { s: -2, u: 1 }, "promette cambiamento"], [/verd|ecolog|clima|terra/i, { a: 5 }, "mette davanti l’ambiente"],
  [/europ/i, { u: 5 }, "guarda all’Europa"], [/nazion|patri|sovran|prima l/i, { u: -4, s: 3 }, "suona nazionale"], [/destr|conservat|tradizion/i, { s: 4, e: 2 }, "suona di destra"], [/libert|liber[ai]/i, { e: 4 }, "parla di libertà"],
  [/ordin|sicur/i, { s: 4 }, "promette ordine"], [/famigli|crist|cattol/i, { s: 3 }, "parla alle famiglie"], [/popol/i, { e: -1, u: -2 }, "suona popolare"], [/riform|centro|moderat|civic/i, { e: 2, u: 2 }, "parla ai moderati"], [/pace/i, { d: -5 }, "mette davanti la pace"], [/diritti|uguagl/i, { s: -4, e: -1 }, "parla di diritti"],
];
/** Gli equilibri della coalizione: chi c'è, chi la guida, chi ha più peso. Finché restano questi, il nome è quello. */
const equilibri = (S: Stato) => { const l = membri(S), grande = [...l].sort((a, b) => b.base * Math.exp(b.spinta) - a.base * Math.exp(a.spinta))[0]!; return { chi: l.map((p) => p.id).sort().join(), leader: l.filter((p) => p.base > 3 || p.id == S.io.partito).map((p) => p.leader).sort().join(), grande: grande.id }; };
/** La prima volta il nome si cambia liberamente. Poi solo quando qualcosa si muove: un partito entra o esce, cambia una guida, cambia chi pesa di più. */
export function puoiRinominare(S: Stato): { si: boolean; perche: string } {
  const c = S.coalizione; if (alleati(S).length < 1 && !S.partiti[S.io.partito]!.polo) return { si: false, perche: "Prima serve almeno un alleato." }; if (!c?.nome) return { si: true, perche: "Puoi cambiarlo una volta liberamente. Poi solo quando cambiano gli equilibri." };
  const a = c.equilibri, b = equilibri(S); if (!a) return { si: true, perche: "Gli equilibri sono cambiati: puoi scegliere un nome nuovo." };
  const v = a.chi.split(","), n = b.chi.split(","), entra = n.find((x) => !v.includes(x)), esce = v.find((x) => !n.includes(x)), nome = (x: string) => S.partiti[x]?.nome ?? "un alleato";
  if (entra) return { si: true, perche: `È entrato ${nome(entra)}: puoi scegliere un nome nuovo.` }; if (esce) return { si: true, perche: `È uscito ${nome(esce)}: puoi scegliere un nome nuovo.` };
  if (a.leader != b.leader) return { si: true, perche: "È cambiata la guida di un partito: puoi scegliere un nome nuovo." }; if (a.grande != b.grande) return { si: true, perche: `Ora il partito più forte è ${nome(b.grande)}: puoi scegliere un nome nuovo.` };
  return { si: false, perche: "Potrai cambiarlo quando entra o esce un partito, o cambia una guida." };
}
export const pulisci = (t: string) => t.replace(/[<>{}]/g, "").replace(/\s+/g, " ").trim().slice(0, 34);
/** Che cosa comunica un nome e a chi piace: si legge mentre lo scrivi, prima di confermare. */
export function leggiNome(S: Stato, t: string) {
  const c = coal(S), toni: Assi = {}, dice: string[] = []; for (const [r, a, d] of PAROLE) if (r.test(t)) { dice.push(d); for (const k in a) toni[k as Asse] = (toni[k as Asse] ?? 0) + a[k as Asse]!; }
  const vicino = S.scadenza - S.mese < 6 && S.mese < S.scadenza, confuso = c.nome ? 0.006 + (vicino ? 0.012 : 0) : 0;
  const gruppi = (Object.keys(GRUPPI) as Gruppo[]).map((g) => ({ g, v: tra(vicinanza(GRUPPI[g].pos, toni) * 0.5, -1.5, 1.5) })).filter((x) => Math.abs(x.v) > 0.35).sort((a, b) => b.v - a.v);
  const reazioni = alleati(S).map((p) => ({ p, v: tra(vicinanza(p.pos, toni) * 1.6, -7, 4) })).filter((x) => Math.abs(x.v) > 0.8);
  const voto = conta(S, membri(S), (p) => tra(vicinanza(p.pos, toni) * 1.6, -7, 4) + (p.fiducia - 36) * 0.09);
  return { toni, dice, gruppi, reazioni, confuso, voto, no: !puoiRinominare(S).si ? puoiRinominare(S).perche : !pulisci(t) ? "Scrivi un nome" : pulisci(t) == nomeCoalizione(S) ? "È già questo" : !voto.passa ? "La coalizione dice no" : "" };
}
export function rinomina(S: Stato, t: string): string {
  const l = leggiNome(S, t); if (l.no) return l.no; const c = coal(S), nome = pulisci(t), prima = c.nome, vecchio = nomeCoalizione(S); c.nome = nome; c.equilibri = equilibri(S); c.dal = S.mese; c.cambi = (c.cambi ?? 0) + 1; c.toni = l.toni;
  for (const x of l.reazioni) x.p.fiducia = tra(x.p.fiducia + x.v, 2, 98); for (const x of l.gruppi) ricorda(S, x.g, x.v, "Il nome «" + nome + "»");
  for (const p of membri(S)) p.spinta += (prima ? 0 : 0.012) - l.confuso;
  fatto(S, "nome_coalizione", 5, { nome, prima: `«${vecchio}»`, leader: S.partiti[S.io.partito]!.leader }); nota(S, `La coalizione si chiama ora «${nome}».`); return `Da oggi siete «${nome}».`;
}

/* ---------- La linea comune ---------- */
export function leggiTemi(S: Stato, temi: Voce[]) { return alleati(S).map((p) => { const n = p.temi.filter((k) => temi.includes(k)).length; return { p, n, v: n ? n * 5 : -5 }; }); }
/** Il programma si vota: chi non ci trova niente di suo lo accetta solo se si fida molto. */
export const votoTemi = (S: Stato, temi: Voce[]): Conta => conta(S, membri(S), (p) => (p.temi.some((k) => temi.includes(k)) ? 6 : -5) + (p.fiducia - 48) * 0.3);
export const votoStile = (S: Stato, s: Coalizione["stile"]): Conta => conta(S, membri(S), (p) => (s == "disciplina" ? -5 : 5) + (p.fiducia - 46) * 0.3);
export function scegliTemi(S: Stato, temi: Voce[]): string {
  const c = coal(S); if (!temi.length || !votoTemi(S, temi).passa || !usa(S, "incontri")) return ""; const recente = c.temiDal !== undefined && S.mese - c.temiDal < 14;
  for (const x of leggiTemi(S, temi)) x.p.fiducia = tra(x.p.fiducia + x.v - (recente ? 4 : 0), 2, 98); c.temi = temi.slice(0, 3); c.temiDal = S.mese; c.livelli = Object.fromEntries(c.temi.map((k) => [k, S.voci[k]]));
  const n = c.temi.map((k) => VOCI[k].nome.toLowerCase()).join(", "); fatto(S, "linea_comune", 5, { nome: nomeCoalizione(S), temi: n }); nota(S, `Linea comune: ${n}.`); return "La linea comune è firmata. Tra un anno qualcuno farà i conti.";
}
/* ---------- Le regole ---------- */
export const STILI: Record<Coalizione["stile"], { nome: string; cosa: string }> = {
  libera: { nome: "Ognuno vota come crede", cosa: "Gli alleati sono più tranquilli, le tue leggi più esposte." },
  collegiale: { nome: "Si decide insieme", cosa: "Vertice fisso ogni mese: più fiducia, ma ogni legge parte con un mese di ritardo." },
  disciplina: { nome: "Disciplina di coalizione", cosa: "In aula votano più compatti. La fiducia si consuma ogni mese, di più tra chi è lontano da te." },
};
export function scegliStile(S: Stato, s: Coalizione["stile"]): string { const c = coal(S); if (c.stile == s || (c.stileDal !== undefined && S.mese - c.stileDal < 6) || !votoStile(S, s).passa) return ""; if (!usa(S, "incontri")) return ""; c.stile = s; c.stileDal = S.mese; for (const p of alleati(S)) p.fiducia = tra(p.fiducia + (s == "disciplina" ? -5 : 3), 2, 98); return STILI[s].nome + ": la regola vale da oggi."; }
/** Quanto un alleato vota compatto in più, su una certa legge. Letto dall'aula. */
export function compattezza(S: Stato, p: Partito, legge: string): number { if (p.id == S.io.partito || S.ruolo != "governo" || !S.governo.partiti.includes(p.id)) return 0; return (S.compatti?.some((x) => x.p == p.id && x.legge == legge) ? 1 : 0) + (S.coalizione?.stile == "disciplina" ? 0.35 : 0); }

export function muoviCoalizione(S: Stato) {
  const c = S.coalizione; S.compatti = S.compatti?.filter((x) => S.iter.some((i) => i.legge == x.legge)); if (!c) return; const io = S.partiti[S.io.partito]!, l = alleati(S);
  if (c.stile == "disciplina") for (const p of l) p.fiducia = tra(p.fiducia - 0.25 - distanza(p.pos, io.pos) * 0.09, 2, 98); else if (c.stile == "collegiale") for (const p of l) p.fiducia = tra(p.fiducia + 0.35, 2, 98);
  /* la linea comune si giudica ogni dodici mesi: tema per tema, sui fatti */
  if (c.temi.length && c.temiDal !== undefined && S.mese > c.temiDal && (S.mese - c.temiDal) % 12 == 0 && S.ruolo == "governo") {
    const d = somma(c.temi.map((k) => S.voci[k] - (c.livelli?.[k] ?? S.voci[k]))) / c.temi.length, bene = d > 0.8; for (const p of [io, ...l]) p.spinta += tra(d * 0.006, -0.03, 0.03); for (const p of l) p.fiducia = tra(p.fiducia + tra(d * 2, -7, 7), 2, 98);
    if (Math.abs(d) > 0.8) fatto(S, bene ? "linea_ok" : "linea_ko", 6, { nome: nomeCoalizione(S), temi: c.temi.map((k) => VOCI[k].nome.toLowerCase()).join(", "), nodo: c.temi[0]! }); c.livelli = Object.fromEntries(c.temi.map((k) => [k, S.voci[k]]));
  }
}

/* ---------- Trattare con un partito ---------- */
/** La legge che gli sta più a cuore e che puoi promettere senza rompere con i tuoi. */
export function propostaDi(S: Stato, p: Partito): string | undefined {
  const io = S.partiti[S.io.partito]!; return p.idea.vuole.filter((l) => LEGGI[l] && !LEGGI[l]!.svolta && !LEGGI[l]!.sistema && !LEGGI[l]!.costituzionale && !S.vigore.some((v) => v.legge == l) && !S.patti?.some((x) => x.legge == l && x.stato == "aperto")).sort((a, b) => accordo(p, LEGGI[b]!, piena) + accordo(io, LEGGI[b]!, piena) * 0.6 - accordo(p, LEGGI[a]!, piena) - accordo(io, LEGGI[a]!, piena) * 0.6)[0];
}
const ASSE: Record<Asse, [string, string]> = { e: ["economia, verso lo Stato", "economia, verso il mercato"], u: ["Europa, verso la sovranità", "Europa, verso l’integrazione"], s: ["società, verso i diritti civili", "società, verso ordine e tradizione"], a: ["ambiente, verso l’industria", "ambiente, verso l’ecologia"], d: ["difesa, verso il disarmo", "difesa, verso la deterrenza"] };
/** Il tema su cui le sue idee sono più lontane dalle tue. */
export const distacco = (S: Stato, p: Partito): Asse => { const io = S.partiti[S.io.partito]!.pos; return (Object.keys(io) as Asse[]).reduce((a, b) => (Math.abs(io[a] - p.pos[a]) >= Math.abs(io[b] - p.pos[b]) ? a : b)); };
export const eredeVicino = (S: Stato, p: Partito) => { const via = new Set(Object.values(S.partiti).map((x) => x.leader)); return (EREDI[p.id] ?? []).find((n) => !via.has(n) && !S.usati["ex:" + n] && 2028 + S.mese / 12 - (NATI[n] ?? 1974) < 72); };
const riesceLeader = (p: Partito) => tra(0.08 + (70 - p.unita) * 0.012 + (p.fiducia - 50) * 0.004 - Math.max(0, p.spinta) * 0.8, 0.04, 0.7);
/** Tutto ciò che puoi fare con un alleato, con il prezzo davanti. */
export function mosseAlleato(S: Stato, p: Partito): Azione[] {
  const io = S.partiti[S.io.partito]!, gov = S.ruolo == "governo" && S.governo.partiti.includes(p.id), polo = !!io.polo && io.polo == p.polo, l = [...azioniAlleato(S, p), ...mosseMovimento(S, p)], da = (k: string, n: number) => { const x = S.usati[k + ":" + p.id]; return x !== undefined && S.mese - x < n ? `Già fatto: serve aspettare ${n - (S.mese - x)} mesi` : undefined; };
  if (gov) {
    const chi = Object.keys(S.ministri).length > 0 && Object.keys(S.ministri).some((a) => S.ministri[a as never] && (S.ministri[a as never] as { partito: string }).partito != p.id && candidatiMinistro(S, a as never).some((x) => x.partito == p.id));
    l.push({ id: "ministero", nome: "Offri un ministero", cosa: `Fiducia +15 e ${debiti(S, p.id).length ? "siete pari" : "ti deve un favore"}. Chi cede il posto se la prende con te.`, tipo: "incontri", no: da("ministero", 12) ?? (chi ? undefined : "Non ha nessuno da indicare") });
    const it = S.iter.find((i) => i.autore == "io" && i.fase != "cantiere" && i.fase != "referendum" && !S.compatti?.some((x) => x.p == p.id && x.legge == i.legge));
    if (it) { const a = accordo(p, LEGGI[it.legge]!, it); l.push({ id: "compatto", nome: "Chiedi un voto compatto", cosa: `Su «${LEGGI[it.legge]!.nome}» votano tutti con te. ${a < -1 ? "Non gli piace: fiducia −9" : "Fiducia −3"}, ${prezzoDi(S, p.id)}.`, tipo: "leggi", no: p.idea.mai.includes(it.legge) ? "Per loro è una linea rossa" : p.fiducia < 38 ? `Serve fiducia 38, ora è ${Math.round(p.fiducia)}` : undefined }); }
  }
  if (gov || polo) {
    const q = propostaDi(S, p); if (q && S.ruolo == "governo") l.push({ id: "accogli", nome: "Accogli una sua proposta", cosa: `Prometti «${LEGGI[q]!.nome}» entro venti mesi. Fiducia +10 subito, −22 se non arriva.${accordo(io, LEGGI[q]!, piena) < -0.5 ? " Una parte dei tuoi protesta." : ""}`, tipo: "incontri", no: da("accogli", 8) });
    const a = distacco(S, p), verso = io.pos[a] > p.pos[a] ? 1 : 0, lontano = Math.abs(io.pos[a] - p.pos[a]) > 1.5;
    if (lontano) l.push({ id: "avvicina", nome: "Portalo sulla tua linea", cosa: `Sposta le sue idee su ${ASSE[a][verso]}. Voterà più spesso con te, ma perde unità ed elettori, e ${prezzoDi(S, p.id)}.`, tipo: "incontri", no: da("avvicina", 14) ?? (p.fiducia < 56 ? `Serve fiducia 56, ora è ${Math.round(p.fiducia)}` : undefined) });
    const e = eredeVicino(S, p); if (e) l.push({ id: "leader", nome: "Sostieni un’altra guida", cosa: `Lavori perché ${e} prenda il posto di ${p.leader}. Un cambio oggi è ${dire(riesceLeader(p))}; se si scopre, fiducia −24.`, tipo: "incontri", no: da("leader", 24) ?? (p.leader == S.governo.premier ? "Guida il governo" : undefined) });
  }
  return l;
}
export function trattaCon(S: Stato, id: string, az: string): string {
  const p = S.partiti[id]!, a = mosseAlleato(S, p).find((x) => x.id == az), io = S.partiti[S.io.partito]!; if (!a || a.no) return "";
  if (["accolti", "soffia", "fondi"].includes(az)) return giocaMovimento(S, id, az); if (az == "lascia") return lasciaCoalizione(S);
  if (!["ministero", "compatto", "accogli", "avvicina", "leader"].includes(az)) return agisciAlleato(S, id, az);
  const itc = S.iter.find((i) => i.autore == "io" && i.fase != "cantiere"); if (a.tipo != "libera" && !usa(S, a.tipo, itc?.legge)) return ""; S.usati[az + ":" + id] = S.mese;
  if (az == "ministero") { aiuta(S, id, "un ministero in più"); return cediMinistero(S, id); }
  if (az == "compatto" || az == "avvicina") deve(S, id, az == "compatto" ? "un voto compatto in aula" : "il cambio di linea");
  if (az == "compatto") { const it = S.iter.find((i) => i.autore == "io" && i.fase != "cantiere" && i.fase != "referendum" && !S.compatti?.some((x) => x.p == id && x.legge == i.legge))!, no = accordo(p, LEGGI[it.legge]!, it) < -1; (S.compatti ??= []).push({ p: id, legge: it.legge }); p.fiducia = tra(p.fiducia - (no ? 9 : 3), 2, 98); if (no) { p.unita = tra(p.unita - 4, 20, 96); p.spinta -= 0.015; } return `${p.nome} voterà compatto su «${LEGGI[it.legge]!.nome}».`; }
  if (az == "accogli") { const q = propostaDi(S, p)!; (S.patti ??= []).push({ p: id, tipo: "fai", legge: q, dal: S.mese, entro: S.mese + 20, stato: "aperto" }); p.fiducia = tra(p.fiducia + 10, 2, 98); if (accordo(io, LEGGI[q]!, piena) < -0.5) io.unita = tra(io.unita - 4, 20, 96); for (const x of alleati(S)) if (x != p && accordo(x, LEGGI[q]!, piena) < -1.5) x.fiducia = tra(x.fiducia - 4, 2, 98); return `Promesso: «${LEGGI[q]!.nome}» entro venti mesi.`; }
  if (az == "avvicina") { const k = distacco(S, p), d = io.pos[k] - p.pos[k]; p.pos[k] += Math.sign(d) * Math.min(1.6, Math.abs(d) * 0.4); p.unita = tra(p.unita - 8, 20, 96); p.fiducia = tra(p.fiducia - 3, 2, 98); p.spinta -= 0.03; fatto(S, "avvicinato", 5, { p: p.nome, leader: p.leader, tema: ASSE[k][d > 0 ? 1 : 0] }); return `${p.nome} si sposta su ${ASSE[k][d > 0 ? 1 : 0]}. Non tutti nel partito applaudono.`; }
  const e = eredeVicino(S, p)!; if (caso(S) < riesceLeader(p)) { cambiaLeader(S, p, "una spinta arrivata anche da fuori", e); p.fiducia = tra(58 + campana(S) * 5, 40, 80); p.unita = tra(p.unita - 7, 20, 96); return `${e} guida ora ${p.nome}. Sa a chi deve dire grazie, e qualcun altro sa con chi prendersela.`; }
  p.fiducia = tra(p.fiducia - 24, 2, 98); p.unita = tra(p.unita + 6, 20, 96); spingi(S, "polar", 2); fatto(S, "ingerenza", 7, { p: p.nome, leader: p.leader, io: io.nome }); return `${p.leader} resta, e ha capito da dove arrivava la spinta.`;
}
