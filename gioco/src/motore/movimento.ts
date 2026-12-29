/* I partiti si muovono: si dividono, si uniscono, cambiano casa e alleati. Mai a caso: dietro ogni mossa ci sono idee, sondaggi, sconfitte o convivenze difficili.
   Gli estremi si rompono e nascono più spesso del centro. Chi gioca può approfittarne o provocarlo, pagando ogni volta un prezzo. */
import { caso, pescaPesata, somma, tra } from "./caso";
import { usa } from "./agenda";
import { intenzioni, onda_ } from "./elezioni";
import { iniziaFazioni } from "./fazioni";
import { consenso, distanza, haMaggioranza } from "./parlamento";
import { cade, cambiaLeader, capofila, crea, esce, fatto, incompatibili, nota, nuovoLeader, scinde, togli, type Azione } from "./politica";
import { inLista } from "./lista";
import { spinta } from "./natura";
import { scarto, spingi } from "./rete";
import type { Asse, Assi, Partito, Posizione, Stato } from "./tipi";

const io_ = (S: Stato) => S.partiti[S.io.partito]!;
const quanto = (S: Stato, k: string) => S.mese - (S.usati[k] ?? -999);
const lista = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
/** Da 0.7 al centro a 1.6 agli estremi: più le idee sono radicali, più facile è rompere per un principio. */
const radicale = (p: Partito) => tra(0.45 + (Math.abs(p.pos.e) + Math.abs(p.pos.s) + Math.abs(p.pos.u)) / 21 + (p.antisistema ? 0.2 : 0), 0.7, 1.6);
const spostata = (p: Posizione, a: Assi): Posizione => { const o = { ...p }; for (const k in a) o[k as Asse] = tra(o[k as Asse] + a[k as Asse]!, -10, 10); return o; };
/** Il partito più vicino a chi se ne va. */
const casaVicina = (S: Stato, da: Partito, pos: Posizione, max: number) => Object.values(S.partiti).filter((x) => x != da && distanza(x.pos, pos) < max && distanza(x.pos, pos) < distanza(da.pos, pos) + 1.2).sort((a, b) => distanza(a.pos, pos) - distanza(b.pos, pos))[0];

/* ---------- Perché un partito è inquieto ---------- */
export function tensioni(S: Stato, p: Partito, q = intenzioni(S)): { testo: string; v: number }[] {
  const o: { testo: string; v: number }[] = [], gov = S.governo.partiti.includes(p.id) && !S.governo.tecnico, c = consenso(S), prima = S.ultime?.voti[p.id], ora = q[p.id] ?? 0, scelta = quanto(S, "sconfitta:" + p.id);
  if (gov && c < 43) o.push({ testo: "Governa e il governo è impopolare", v: Math.min(16, (43 - c) * 1.3) });
  if (gov && p.antisistema) o.push({ testo: "Era contro il sistema, adesso governa", v: 9 });
  if (scelta < 18) o.push({ testo: "Ha perso le elezioni e cerca un colpevole", v: 17 * (1 - scelta / 24) });
  if (prima && ora < prima * 0.88) o.push({ testo: "I sondaggi scendono", v: Math.min(18, ((prima - ora) / prima) * 48) });
  const muri = p.polo ? Object.values(S.partiti).filter((x) => x != p && x.polo == p.polo && x.base > 1.5 && (p.idea.maiCon.includes(x.id) || distanza(x.pos, p.pos) > 9)) : [];
  if (muri.length) o.push({ testo: `Molti non sopportano ${muri[0]!.nome} come alleato`, v: Math.min(13, 6 + muri.length * 3) });
  if (quanto(S, "guida:" + p.id) < 14) o.push({ testo: "Una nuova guida che non tutti riconoscono", v: 7 });
  const po = scarto(S, "polar"); if (po > 3 && radicale(p) > 1.05) o.push({ testo: "In un Paese così diviso, l’ala più dura vuole più coraggio", v: Math.min(9, po * 0.7) });
  if (p.idea.ala[1] > 0.33 && ora > 4) o.push({ testo: `La corrente «${p.idea.ala[0]}» pesa e spinge altrove`, v: p.idea.ala[1] * 15 });
  const co = spinta(S, "correnti"); if (co > 0.15 && ora > 9) o.push({ testo: "Con questa legge elettorale le correnti restano dentro, e litigano", v: co * 8 });
  return o.sort((a, b) => b.v - a.v);
}
export const motivoTensione = (S: Stato, p: Partito) => { const m = tensioni(S, p)[0]?.testo; return m ? m[0]!.toLowerCase() + m.slice(1) : "due idee diverse di partito"; };

/* ---------- Ogni mese ---------- */
export function muoviMovimento(S: Stato) {
  radica(S); if (S.mese < -5) return; const q = intenzioni(S), io = io_(S), altri = () => Object.values(S.partiti).filter((p) => p != io);
  for (const p of altri()) p.unita = tra(p.unita + (73 - somma(tensioni(S, p, q).map((x) => x.v)) * radicale(p) - p.unita) * 0.05, 20, 96);
  if (S.coda.some((x) => x.t == "formazione") || S.ordine?.livello == 0) return;
  divide(S, q, altri()); cambiaCasa(S, q, altri()); lasciaPolo(S, q, altri()); governanoInsieme(S); terziPoli(S, q, altri()); fondono(S, q, altri()); dopoSconfitta(S, altri());
}
/** Le scissioni: chi è diviso perde l'ala che non si riconosce più. Se una casa vicina c'è già, va lì; altrimenti ne fonda una. */
function divide(S: Stato, q: Record<string, number>, l: Partito[]) {
  for (const p of l) {
    if (p.unita > 56 || q[p.id]! < 3.2 || S.mese - p.nato < 24 || quanto(S, "divisa:" + p.id) < 34 || quanto(S, "divisione") < (S.usati.divisione === undefined ? 0 : 14) || (p.pos.s > 3 && quanto(S, "divisione:destra") < 30) || (p.pos.e < -3 && quanto(S, "divisione:sinistra") < 30) || caso(S) > (59 - p.unita) * 0.0034 * radicale(p) * Math.exp(1.5 * spinta(S, "scissione"))) continue;
    rompe(S, p); return;
  }
}
function rompe(S: Stato, p: Partito): string {
  const perche = motivoTensione(S, p), ala = p.idea.ala, casa = casaVicina(S, p, spostata(p.pos, ala[2]), 3.4), tanti = Object.keys(S.partiti).length > 17; S.usati["divisa:" + p.id] = S.mese; S.usati.divisione = S.mese; if (p.pos.s > 3) S.usati["divisione:destra"] = S.mese; if (p.pos.e < -3) S.usati["divisione:sinistra"] = S.mese;
  if (casa && (tanti || caso(S) < 0.35)) {
    const quota = tra(ala[1] * 0.45, 0.06, 0.2), n = sposta(S, p, casa, quota); p.unita = tra(p.unita + 18, 20, 90); fatto(S, "ala_passa", 8, { p: p.nome, ala: ala[0], casa: casa.nome, leader: casa.leader, n, perche }); nota(S, `Un pezzo di ${p.nome} passa con ${casa.nome}: ${perche}.`); return casa.nome;
  }
  if (tanti) return ""; const prima = new Set(Object.keys(S.partiti)); scinde(S, p, undefined, perche); const n = Object.values(S.partiti).find((x) => !prima.has(x.id)); if (n) n.polo = distanza(n.pos, p.pos) < 3 && caso(S) < 0.35 ? p.polo : null; return n?.nome ?? "";
}
/** Elettori ed eletti che cambiano partito. Restituisce quanti parlamentari si spostano. */
function sposta(S: Stato, da: Partito, a: Partito, quota: number): number {
  const c = Math.min(da.camera, Math.round(da.camera * quota)), s = Math.min(da.senato, Math.round(da.senato * quota)); da.camera -= c; a.camera += c; da.senato -= s; a.senato += s; a.base += da.base * quota * 0.8; da.base *= 1 - quota;
  if (S.governo.partiti.includes(da.id) && !S.governo.partiti.includes(a.id) && !S.governo.minoranza && !haMaggioranza(S)) cade(S, `I passaggi da ${da.nome} a ${a.nome} tolgono i numeri alla maggioranza.`); return c + s;
}
/** Deputati che cambiano casacca: vanno dove le idee sono vicine e i sondaggi salgono. Anche verso chi gioca, anche via da chi gioca. */
function cambiaCasa(S: Stato, q: Record<string, number>, l: Partito[]) {
  if (S.mese >= S.scadenza || quanto(S, "casacca") < 3) return; const io = io_(S), sale = (p: Partito) => { const a = S.ultime?.voti[p.id]; return a ? tra((q[p.id]! - a) / Math.max(1.5, a), -0.6, 1) : 0.3; };
  const p = pescaPesata(S, [...l, ...(io.unita < 48 ? [io] : [])].filter((x) => x.camera > 7).map((x) => [Math.max(0, 58 - x.unita) * (x == io ? 0.6 : 1), x] as const)); if (!p || caso(S) > 0.03 + (58 - p.unita) * 0.006) return;
  const a = pescaPesata(S, Object.values(S.partiti).filter((x) => x != p && distanza(x.pos, p.pos) < 5 && !(x == io && incompatibili(S, io.id, p.id))).map((x) => [Math.max(0, 5.4 - distanza(x.pos, p.pos)) * Math.max(0.1, 0.7 + sale(x) * 2), x] as const)); if (!a) return;
  const n = Math.min(p.camera - 2, 1 + Math.floor(caso(S) * (p.camera > 30 ? 5 : 2))); p.camera -= n; a.camera += n; S.usati.casacca = S.mese; p.unita = tra(p.unita + 2, 20, 96); const mio = p == io || a == io;
  fatto(S, "casacca", mio ? 7 : 4, { p: p.nome, casa: a.nome, n: n == 1 ? "Un deputato" : `${n} deputati`, va: n == 1 ? "passa" : "passano", perche: motivoTensione(S, p) }); if (mio) nota(S, `${n == 1 ? "Un deputato passa" : `${n} deputati passano`} da ${p.nome} a ${a.nome}.`);
  if (S.governo.partiti.includes(p.id) && !S.governo.partiti.includes(a.id) && !S.governo.minoranza && !haMaggioranza(S)) cade(S, `Il passaggio di ${n} deputati da ${p.nome} a ${a.nome} toglie i numeri alla maggioranza.`);
}
/** Le coalizioni si consumano: dopo una sconfitta, per un alleato indigesto, o perché uno governa e l'altro no. */
export function attriti(S: Stato, p: Partito): { testo: string; v: number }[] {
  const capo = p.polo ? capofila(S, p.polo) : undefined; if (!capo) return []; const o: { testo: string; v: number }[] = [], l = Object.values(S.partiti).filter((x) => x.polo == p.polo && x != p); if (!l.length) return [];
  const ostile = l.filter((x) => x.base > 1.5 && (p.idea.maiCon.includes(x.id) || x.idea.maiCon.includes(p.id))).sort((a, b) => b.base - a.base)[0], d = distanza(p.pos, capo == p ? l[0]!.pos : capo.pos), g = (x: Partito) => S.governo.partiti.includes(x.id) && !S.governo.tecnico, da = quanto(S, "sconfitta:" + p.id);
  if (d > 3) o.push({ testo: "Le idee sono lontane", v: (d - 3) * 4 }); if (ostile) o.push({ testo: `Con ${ostile.nome} non si parlano`, v: 11 });
  if (g(capo) != g(p) && S.mese - S.governo.dal > 4) o.push({ testo: "Uno governa e l’altro no", v: 16 }); if (g(p) && capo == p && l.every((x) => !g(x))) o.push({ testo: "Governa con altri partiti", v: 6 });
  if (da < 20) o.push({ testo: "La sconfitta ha lasciato rancori", v: 15 * (1 - da / 26) });
  if (capo == io_(S) || p.polo == io_(S).polo) o.push({ testo: "Il rapporto con te", v: tra((50 - p.fiducia) * 0.8, -26, 26) });
  if (g(p) && l.some(g)) o.push({ testo: "Governano insieme", v: -26 + tra((42 - consenso(S)) * 1.1, 0, 14) }); const un = spinta(S, "unione"); if (un < -0.12) o.push({ testo: "La legge elettorale premia chi corre da solo", v: -un * 13 }); else if (un > 0.12) o.push({ testo: "La legge elettorale premia chi sta insieme", v: -un * 11 }); return o.sort((a, b) => b.v - a.v);
}
function lasciaPolo(S: Stato, q: Record<string, number>, l: Partito[]) {
  if (S.scadenza - S.mese < 7) return;
  for (const p of l) { if (!p.polo || q[p.id]! < 0.9 || quanto(S, "addio:" + p.id) < 20) continue; const m = attriti(S, p), v = somma(m.map((x) => x.v)); if (v < 12 || caso(S) > (v - 10) * 0.0019 * radicale(p)) continue; const capo = capofila(S, p.polo)!, suoi = Object.values(S.partiti).filter((x) => x.polo == p.polo && x != p), mio = p.polo == io_(S).polo;
    /* se è il più grande a rompere, sono gli altri a restare senza casa: tengono il nome, lui corre da solo */
    p.polo = null; S.usati["addio:" + p.id] = S.mese; if (mio) p.fiducia = tra(p.fiducia - 6, 2, 98); const perche = m[0]!.testo[0]!.toLowerCase() + m[0]!.testo.slice(1);
    fatto(S, "strappo_polo", mio ? 9 : 7, { p: p.nome, leader: p.leader, altro: capo == p ? lista(suoi.slice(0, 2).map((x) => x.nome)) : capo.nome, perche }); nota(S, `${p.nome} rompe la coalizione: ${perche}.`); if (suoi.length == 1 && suoi[0] != io_(S)) suoi[0]!.polo = null; return; }
}
/** Due coalizioni che fino al voto hanno deciso di stare divise. */
export const separati = (S: Stato, a: Partito, b: Partito) => !!S.divisi && a.polo != b.polo && [a, b].every((p) => p.polo == S.divisi!.a || p.polo == S.divisi!.b);
/** Chi governa insieme da un pezzo finisce per presentarsi insieme. */
function governanoInsieme(S: Stato) {
  if (S.governo.tecnico || S.mese - S.governo.dal < 14 || caso(S) > 0.03 * Math.exp(0.9 * spinta(S, "unione"))) return; const g = S.governo.partiti.map((id) => S.partiti[id]!).filter(Boolean), capo = g[0]; if (!capo || g.some((p) => p == io_(S) && p != capo)) return;
  const p = g.find((x) => x != capo && x != io_(S) && (!x.polo || x.polo != capo.polo) && !separati(S, x, capo) && distanza(x.pos, capo.pos) < 5.2 && (capo != io_(S) || x.fiducia > 52)); if (!p) return;
  if (!capo.polo) capo.polo = "polo:" + capo.id; p.polo = capo.polo; fatto(S, "polo_governo", 7, { p: p.nome, capo: capo.nome, leader: capo.leader, gov: S.governo.nome }); nota(S, `${p.nome} e ${capo.nome}: dal governo comune a una coalizione comune.`);
}
/** Poli nuovi, fuori da quelli di partenza: si cercano partiti vicini rimasti senza casa. */
function terziPoli(S: Stato, q: Record<string, number>, l: Partito[]) {
  const vicino = (S.scadenza - S.mese < 16 ? 2.2 : quanto(S, "voto") < 14 ? 1.5 : 1) * Math.exp(0.9 * spinta(S, "unione"));
  for (const a of l) { if (a.polo || inLista(S, a.id) || q[a.id]! < 0.8) continue; for (const b of l) { if (a == b || q[b.id]! < 0.8 || (b.polo && (["cl", "cd"].includes(b.polo) || b.polo == io_(S).polo)) || a.idea.maiCon.includes(b.id) || b.idea.maiCon.includes(a.id)) continue; const d = distanza(a.pos, b.pos); if (d > 4.4 || caso(S) > (4.8 - d) * 0.0055 * vicino) continue;
    const nuovo = !b.polo, fronte = (b.polo ??= "fronte:" + b.id); a.polo = fronte; fatto(S, nuovo ? "fronte" : "fronte_cresce", 7, { a: a.nome, b: b.nome, idea: a.idea.corrente.toLowerCase(), leader: a.leader }); nota(S, nuovo ? `${a.nome} e ${b.nome} si alleano.` : `${a.nome} si unisce a ${b.nome}.`); return; } }
}
/** Due partiti diventano uno. Restano il nome e la guida del più grande; una parte degli elettori non segue. */
export function fonde(S: Stato, a: Partito, b: Partito, resa = 0.8) {
  const tot = a.base + b.base * resa, w = (b.base * resa) / tot; for (const k in a.pos) a.pos[k as Asse] = a.pos[k as Asse] * (1 - w) + b.pos[k as Asse] * w; a.base = tot; a.camera += b.camera; a.senato += b.senato; a.unita = tra(a.unita - 5 - w * 14, 20, 96); a.idea.maiCon = a.idea.maiCon.filter((x) => x != b.id);
  for (const x of b.idea.vuole.slice(0, 3)) if (!a.idea.vuole.includes(x) && !a.idea.mai.includes(x)) a.idea.vuole.push(x); a.idea.ala = [`Ex ${b.nome}`.slice(0, 34), tra(w, 0.08, 0.45), Object.fromEntries((Object.keys(a.pos) as Asse[]).map((k) => [k, tra(b.pos[k] - a.pos[k], -5, 5)]).filter(([, v]) => Math.abs(v as number) > 0.8)) as Assi];
  for (const k in S.ministri) { const m = S.ministri[k as never] as { partito: string }; if (m.partito == b.id) m.partito = a.id; } for (const r of Object.values(S.regioni ?? {})) if (r.p == b.id) r.p = a.id; for (const f of S.favori) if (f.chi == b.id) f.chi = a.id; S.favori = S.favori.filter((f) => f.chi != S.io.partito);
  S.patti = S.patti?.filter((x) => x.p != b.id); if (S.ultime) { S.ultime.voti[a.id] = (S.ultime.voti[a.id] ?? 0) + (S.ultime.voti[b.id] ?? 0); delete S.ultime.voti[b.id]; }
  if (S.governo.partiti.includes(b.id)) S.governo.partiti = S.governo.partiti.flatMap((x) => (x == b.id ? (S.governo.partiti.includes(a.id) ? [] : [a.id]) : [x])); togli(S, b.id);
}
function fondono(S: Stato, q: Record<string, number>, l: Partito[]) {
  if (S.mese >= S.scadenza) return; const fu = spinta(S, "fusione"), piccolo = 3.6 + Math.max(0, spinta(S, "soglia")) * 1.8 + Math.max(0, fu) * 3.4, urge = Math.exp(1.2 * fu) * (quanto(S, "voto") < 16 ? 3 : 1) * (S.scadenza - S.mese < 14 ? 2 : 1);
  /* due partiti che dicono le stesse cose finiscono per diventare uno: gli elettori non li distinguono più */
  for (const b of l) { if (q[b.id]! > 9 || S.mese - b.nato < 12 || b.leader == S.governo.premier || inLista(S, b.id)) continue; const a = l.find((x) => x != b && q[x.id]! >= q[b.id]! && distanza(x.pos, b.pos) < 0.9 && !x.idea.maiCon.includes(b.id) && !b.idea.maiCon.includes(x.id)); if (!a || caso(S) > 0.07) continue; fatto(S, "fusione", 8, { a: a.nome, b: b.nome, leader: a.leader, altro: b.leader }); nota(S, `${b.nome} confluisce in ${a.nome}.`); fonde(S, a, b); return; }
  for (const b of l) { if (q[b.id]! > piccolo || S.mese - b.nato < 10 || b.leader == S.governo.premier || inLista(S, b.id)) continue; const a = l.filter((x) => x != b && q[x.id]! > q[b.id]! && distanza(x.pos, b.pos) < 3 + Math.max(0, fu) && !x.idea.maiCon.includes(b.id) && !b.idea.maiCon.includes(x.id) && S.governo.partiti.includes(x.id) == S.governo.partiti.includes(b.id)).sort((x, y) => distanza(x.pos, b.pos) - distanza(y.pos, b.pos))[0];
    if (!a || caso(S) > (3.4 + Math.max(0, fu) - distanza(a.pos, b.pos)) * 0.0011 * urge * (q[b.id]! < 1.5 ? 1.6 : 1)) continue; fatto(S, "fusione", 8, { a: a.nome, b: b.nome, leader: a.leader, altro: b.leader }); nota(S, `${b.nome} confluisce in ${a.nome}.`); fonde(S, a, b); return; }
}
/** Chi ha perso cambia guida. */
function dopoSconfitta(S: Stato, l: Partito[]) { for (const p of l) { const d = quanto(S, "sconfitta:" + p.id); if (d < 1 || d > 8 || p.leader == S.governo.premier || quanto(S, "guida:" + p.id) < 30 || caso(S) > 0.042 + (p.unita < 55 ? 0.03 : 0)) continue; S.usati["guida:" + p.id] = S.mese; cambiaLeader(S, p, "dopo la sconfitta alle elezioni"); return; } }
/** La sera del voto si vede chi ha perso: da qui partono i mesi del rimescolamento. */
export function segnaSconfitte(S: Stato, prima: Record<string, number> | undefined, voti: Record<string, number>, vincente: string[]) {
  S.usati.voto = S.mese; for (const p of Object.values(S.partiti)) if (!vincente.includes(p.id) && (voti[p.id] ?? 0) > 1.2 && ((prima?.[p.id] && voti[p.id]! < prima[p.id]! * 0.92) || p.polo)) S.usati["sconfitta:" + p.id] = S.mese;
}

/* ---------- Crescere partendo da poco ---------- */
/** Un partito piccolo non cresce da solo: conta quanto si sente, quanto è credibile, se il momento parla delle sue idee. Vale finché resta sotto il 16%. */
export function radici(S: Stato, q = intenzioni(S)[S.io.partito]!): { motivi: { testo: string; v: number }[]; v: number } {
  const io = io_(S), C = S.contro, m: { testo: string; v: number }[] = []; if (S.governo.partiti.includes(io.id) || !C || q > 16) return { motivi: [], v: 0 };
  m.push({ testo: C.voce > 40 ? "La tua voce si sente" : "Pochi ti sentono: servono piazze e battaglie", v: (C.voce - 40) * 0.075 }); m.push({ testo: C.credito > 40 ? "Sei considerato credibile" : "Molti non ti vedono come un’alternativa seria", v: (C.credito - 40) * 0.05 });
  m.push({ testo: onda_(S, io) >= 0 ? "Il momento parla delle tue idee" : "Il momento parla d’altro", v: tra(onda_(S, io) * 4, -1.2, 1.6) }); m.push({ testo: S.io.leadership >= 50 ? "La tua guida è solida" : "La tua guida è debole", v: (S.io.leadership - 50) * 0.03 }); m.push({ testo: io.unita >= 55 ? "Il partito è unito" : "Il partito litiga", v: (io.unita - 55) * 0.018 });
  const s = 44 - consenso(S); m.push({ testo: s > 0 ? "Il governo scontenta molti" : "Il governo è popolare", v: tra(s * 0.09, -0.7, 1.1) });
  if (io.polo == "cl" || io.polo == "cd" || Object.values(S.partiti).some((x) => x.polo && x.polo == io.polo && x.base > io.base * 2)) m.push({ testo: "Nella coalizione parla soprattutto il partito più grande", v: -1.1 });
  const t = somma(m.map((x) => x.v)); return { motivi: m.filter((x) => Math.abs(x.v) > 0.12).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), v: tra(t * (t > 0 ? 0.72 : 1), -2.2, 4) * tra((16 - q) / 11, 0.1, 1) };
}
function radica(S: Stato) { if (S.mese < 0) return; const r = radici(S); if (r.v) io_(S).base = Math.max(0.35, io_(S).base * (1 + r.v / 100)); }

/* ---------- Che cosa può fare chi gioca ---------- */
const posAla = (p: Partito) => spostata(p.pos, p.idea.ala[2]);
const inquieto = (p: Partito) => p.unita < 60;
export function mosseMovimento(S: Stato, p: Partito): Azione[] {
  const io = io_(S), l: Azione[] = [], da = (k: string, n: number) => (quanto(S, k + ":" + p.id) < n ? `Di nuovo tra ${n - quanto(S, k + ":" + p.id)} mesi` : undefined), insieme = S.governo.partiti.includes(io.id) && S.governo.partiti.includes(p.id), chiuse = S.mese >= S.scadenza ? "Le Camere sono sciolte" : undefined;
  if (p == io) return l; const vuole = Math.round(60 - Math.max(0, spinta(S, "fusione")) * 12), d = distanza(posAla(p), io.pos), n = accolti(p);
  if (p.camera > 5) l.push({ id: "accolti", nome: "Accogli chi se ne va", cosa: `La corrente «${p.idea.ala[0]}» è scontenta: ${n == 1 ? "un deputato può" : `circa ${n} deputati possono`} passare con te, con una parte dei loro elettori. ${p.nome}: fiducia −${insieme ? 24 : 15}. I tuoi storcono il naso: unità −${d > 3 ? 6 : 3}.`, tipo: "incontri", no: chiuse ?? da("accolti", 12) ?? (d > 5.2 ? "Le loro idee sono troppo lontane dalle tue" : !inquieto(p) ? "Per ora nessuno vuole andarsene" : undefined) });
  if (p.base > 2) l.push({ id: "soffia", nome: "Dai voce ai suoi scontenti", cosa: `Oggi ${p.nome} è ${p.unita < 48 ? "vicino a spaccarsi" : p.unita < 60 ? "diviso" : "abbastanza unito"}. Unità −${Math.round(tra(13 - distanza(p.pos, io.pos), 5, 11))}. Se si scopre che ci sei tu, fiducia −22 e passi per chi trama nell’ombra.`, tipo: "incontri", no: chiuse ?? da("soffia", 7) });
  if (p.base < io.base) l.push({ id: "fondi", nome: "Proponi di diventare un partito solo", cosa: `Porta ${p.camera ? `${p.camera} deputati e ` : ""}la maggior parte dei suoi elettori. Le tue idee si spostano un po’ verso le sue e il tuo partito si agita: unità −${Math.round(5 + (p.base / (io.base + p.base)) * 14)}.`, tipo: "incontri", no: chiuse ?? (p.leader == S.governo.premier ? "Guida il governo" : p.idea.maiCon.includes(io.id) || io.idea.maiCon.includes(p.id) || distanza(p.pos, io.pos) > 4.6 ? "Le idee sono troppo lontane" : p.fiducia < vuole ? `Serve un rapporto di ${vuole}, ora è ${Math.round(p.fiducia)}` : da("fondi", 10)) });
  return l;
}
const accolti = (p: Partito) => Math.max(1, Math.round(tra(p.camera * (0.03 + Math.max(0, 60 - p.unita) * 0.004), 1, 14)));
export function giocaMovimento(S: Stato, id: string, az: string): string {
  const p = S.partiti[id]!, a = mosseMovimento(S, p).find((x) => x.id == az), io = io_(S); if (!a || a.no) return ""; const r = usa(S, "incontri"); if (!r) return "Questo mese non hai più tempo"; S.usati[az + ":" + id] = S.mese;
  if (az == "accolti") { const n = Math.max(1, Math.round(accolti(p) * r)), lontani = distanza(posAla(p), io.pos) > 3, q = n / Math.max(12, p.camera), s = Math.min(p.senato, Math.round(n / 2)), insieme = S.governo.partiti.includes(io.id) && S.governo.partiti.includes(p.id); p.camera -= n; io.camera += n; p.senato -= s; io.senato += s; io.base += p.base * q * 0.5; p.base *= 1 - q * 0.6; p.unita = tra(p.unita + 5, 20, 96); p.fiducia = tra(p.fiducia - (insieme ? 24 : 15), 2, 98); io.unita = tra(io.unita - (lontani ? 6 : 3), 20, 96);
    fatto(S, "accolti", 8, { io: io.nome, leader: io.leader, p: p.nome, altro: p.leader, n: n == 1 ? "Un deputato" : `${n} deputati` }); nota(S, `${n == 1 ? "Un deputato" : `${n} deputati`} di ${p.nome} ${n == 1 ? "passa" : "passano"} con te.`); if (S.governo.partiti.includes(p.id) && !S.governo.partiti.includes(io.id) && !S.governo.minoranza && !haMaggioranza(S)) cade(S, `I deputati passati da ${p.nome} a ${io.nome} tolgono i numeri alla maggioranza.`); return `${n == 1 ? "Un deputato entra" : `${n} deputati entrano`} nel tuo gruppo. ${p.leader} ti ha tolto il saluto.`; }
  if (az == "soffia") { p.unita = tra(p.unita - tra(13 - distanza(p.pos, io.pos), 5, 11) * r, 20, 96); if (caso(S) < 0.32) { p.fiducia = tra(p.fiducia - 22, 2, 98); p.unita = tra(p.unita + 5, 20, 96); if (S.contro) S.contro.credito = tra(S.contro.credito - 5, 2, 98); io.spinta -= 0.006; fatto(S, "trama", 7, { io: io.leader, p: p.nome, leader: p.leader }); return `${p.leader} mostra i messaggi in televisione. Il tuo nome c’è.`; }
    if (p.unita < 40 && quanto(S, "divisa:" + p.id) > 20 && caso(S) < (46 - p.unita) * 0.028) { const n = rompe(S, p); if (n) return `${p.nome} si spacca. Una parte va con ${n}.`; } return "Qualche intervista in più, una riunione finita male. Il partito è meno unito di ieri."; }
  if (caso(S) < tra(0.45 + (p.fiducia - 60) * 0.018 + (p.base < 2 ? 0.15 : 0) + spinta(S, "fusione") * 0.18, 0.2, 0.95) * r) { fatto(S, "fusione", 9, { a: io.nome, b: p.nome, leader: io.leader, altro: p.leader }); nota(S, `${p.nome} confluisce in ${io.nome}.`); fonde(S, io, p, 0.75); return "Da oggi siete un partito solo. Il difficile è convincere gli iscritti."; }
  p.fiducia = tra(p.fiducia - 5, 2, 98); return `${p.leader} ringrazia e dice di no: il suo simbolo resta sulla scheda.`;
}
/** Uscire dalla coalizione di un altro. */
export function lasciaCoalizione(S: Stato): string { const io = io_(S), capo = io.polo ? capofila(S, io.polo) : undefined, suoi = Object.values(S.partiti).filter((x) => x != io && x.polo && x.polo == io.polo); if (!io.polo || !suoi.length) return ""; io.polo = null; if (suoi.length == 1) suoi[0]!.polo = null; for (const x of suoi) x.fiducia = tra(x.fiducia - 12, 2, 98); io.unita = tra(io.unita - 4, 20, 96); if (S.coalizione) S.coalizione = undefined; fatto(S, "strappo_polo", 9, { p: io.nome, leader: io.leader, altro: (capo && capo != io ? capo : suoi[0]!).nome, perche: "vuole una strada propria" }); nota(S, `${io.nome} lascia la coalizione.`); return "Da oggi siete soli, e liberi di scegliere con chi stare."; }

/* ---------- Fondare un partito a partita in corso ---------- */
export type Rotta = "stessa" | "radicale" | "centro";
export const ROTTE: Record<Rotta, { nome: string; cosa: string }> = {
  stessa: { nome: "Le stesse idee, un altro modo", cosa: "Ti segue chi si fida di te." }, radicale: { nome: "Più radicale", cosa: "Idee più nette. Meno eletti all’inizio, più spazio nelle piazze." }, centro: { nome: "Più al centro", cosa: "Parli anche agli altri. I più convinti restano dove sono." },
};
export const quotaTua = (S: Stato, r: Rotta) => tra(0.1 + (S.io.leadership - 40) * 0.006 - (r == "stessa" ? 0 : 0.03), 0.05, 0.42);
export const puoiFondare = (S: Stato): string => (S.ruolo == "governo" ? "Guidi il governo: non puoi lasciare il partito adesso" : S.mese >= S.scadenza ? "Le Camere sono sciolte: prima si vota" : S.scadenza - S.mese < 3 ? "È troppo tardi per presentare una lista nuova" : S.ordine?.livello == 0 ? "I partiti nuovi sono vietati" : quanto(S, "fondato") < 30 ? "Ne hai appena fondato uno" : "");
export const pulisciNome = (t: string) => t.replace(/[<>{}]/g, "").replace(/\s+/g, " ").trim().slice(0, 34);
export function fondaPartito(S: Stato, nome: string, rotta: Rotta): string {
  const n = pulisciNome(nome); if (!n || puoiFondare(S) || Object.values(S.partiti).some((p) => p.nome.toLowerCase() == n.toLowerCase())) return ""; const v = io_(S), quota = quotaTua(S, rotta), pos = { ...v.pos }; if (S.governo.partiti.includes(v.id)) esce(S, v.id);
  if (rotta != "stessa") for (const k of ["e", "s", "u"] as Asse[]) pos[k] = tra(pos[k] * (rotta == "radicale" ? 1.3 : 0.45) + (rotta == "radicale" ? Math.sign(pos[k]) : 0), -10, 10);
  const x = crea(S, n, pos, v.base * quota, { idea: { ...structuredClone(v.idea), maiCon: rotta == "centro" ? [] : [...v.idea.maiCon] }, temi: [...v.temi], aree: [...v.aree], antisistema: rotta == "radicale" ? v.antisistema || Math.abs(pos.e) + Math.abs(pos.s) > 16 : rotta == "stessa" && v.antisistema, camera: Math.round(v.camera * quota), senato: Math.round(v.senato * quota), spinta: v.spinta + 0.12, unita: 72 });
  x.leader = v.leader; v.base *= 1 - quota; v.camera -= x.camera; v.senato -= x.senato; v.leader = nuovoLeader(S, v); v.unita = tra(v.unita - 6, 20, 96); v.fiducia = 14; for (const p of Object.values(S.partiti)) if (p != x && p != v) p.fiducia = tra(p.fiducia * 0.5 + tra(60 - distanza(p.pos, pos) * 5, 5, 70) * 0.5, 5, 80);
  S.io.partito = x.id; S.usati.fondato = S.mese; S.coalizione = undefined; S.ruolo = "opposizione"; iniziaFazioni(S); if (S.contro) { S.contro.ombra = {}; S.contro.voce = tra(S.contro.voce + 16, 2, 92); S.contro.primarie = undefined; } spingi(S, "polar", 1); fatto(S, "fondato", 10, { io: x.leader, nuovo: x.nome, p: v.nome, leader: v.leader, n: x.camera }); nota(S, `Lasci ${v.nome} e fondi ${x.nome}.`);
  return `${x.nome} nasce con ${x.camera} deputati e ${x.senato} senatori. ${v.leader} guida ora ${v.nome}, e non ti cerca.`;
}
