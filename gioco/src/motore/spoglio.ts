/* Lo spoglio: il voto è già deciso, qui si ricostruisce come arriva. Nessuna di queste funzioni cambia la partita. */
import { pezziPatto } from "./intese";
import { nomeDelPolo } from "./coalizione";
import { GRUPPI } from "../contenuti/paese";
import { LEGGI } from "../contenuti/leggi";
import { REGIONI, type Regione } from "../contenuti/regioni";
import { campana, somma, tra } from "./caso";
import { blocchi, quotaCollegi, ripartisci, votiNeiCollegi, votoGruppo, type Blocco, type Vinto , indica } from "./elezioni";
import { nazionale, PESO, postiPer, regionali, tabella, versante, voteTerritori, type Tabella, type Voti } from "./territori";
import { INTERNI, TERR } from "../contenuti/territori";
import { listeInRegione, seggiEuropei, SOGLIA_UE } from "./europee";
import type { Europee, Gruppo, Momento, Risultato, Stato, Tornata } from "./tipi";

export interface InRegione { f: number; voti: Voti; primo: string; margine: number }
export interface Passo { ora: string; scrutinate: number; exit: boolean; voti: Voti; seggi: Voti; regioni: Record<string, InRegione>; notizie: string[]; /** i voti nei collegi che hanno cominciato a contare */ luoghi: Record<string, Voti>; uni: Vinto[]; prop: Voti }

/** Un dado a parte: lo stesso spoglio si rivede sempre uguale e la partita non se ne accorge. */
const dado = (S: Stato, sale = 0) => ({ caso: (S.caso ^ (S.mese * 7919 + sale * 31337 + 77)) | 0 }) as Stato;
const morbida = (x: number) => { const y = tra(x, 0, 1); return y * y * (3 - 2 * y); };
/** Quanto è avanti lo scrutinio in una Regione quando la notte è al punto t, da 0 a 1. */
const avanzamento = (r: { da: number; a: number }, t: number) => (t >= 1 ? 1 : morbida((t - r.da) / (r.a - r.da)));
const orario = (min: number) => { const m = Math.round(min); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const percento = (v: number) => v.toFixed(1).replace(".", ",") + "%";
const punti = (v: number) => v.toFixed(1).replace(".", ",") + " punti";

/** I voti di ogni Regione: la somma dei suoi collegi. */
export const voteRegioni = (S: Stato, q: Voti): Record<string, Voti> => regionali(voteTerritori(S, q));
const capofila = (S: Stato, b: Blocco, q: Voti) => S.partiti[b.partiti.reduce((x, y) => ((q[x] ?? 0) >= (q[y] ?? 0) ? x : y))]!;
/** Il nome di uno schieramento, con l'articolo. */
export const nomeBlocco = (S: Stato, b: Blocco, q: Voti) => (b.partiti.length < 2 ? capofila(S, b, q).nome : b.id.startsWith("patto:") ? "il patto tra " + pezziPatto(S, b.id).slice(0, 3).map((k) => nomeDelPolo(S, k) ?? S.partiti[k.replace("solo:", "")]?.nome ?? "un altro schieramento").join(", ").replace(/, ([^,]*)$/, " e $1") : b.partiti.includes(S.io.partito) && S.coalizione?.nome ? S.coalizione.nome : nomeDelPolo(S, b.id) ? "il " + nomeDelPolo(S, b.id) : `l’alleanza di ${capofila(S, b, q).leader}`);
export const grande = (t: string) => t[0]!.toUpperCase() + t.slice(1);
export const coloreBlocco = (S: Stato, b: Blocco, q: Voti) => capofila(S, b, q).colore;
export const seggiDi = (b: Blocco, s: Voti) => somma(b.partiti.map((p) => s[p] ?? 0));

const PASSI = 56;
/** La notte elettorale, passo per passo: exit poll, scrutinio Regione per Regione, risultato. */
export function nottata(S: Stato, r: Risultato): Passo[] {
  const D = dado(S), ps = Object.values(S.partiti).filter((p) => r.voti[p.id]! > 0), vere = votiNeiCollegi(S, r), tot = somma(REGIONI.map((x) => x.elettori)), out: Passo[] = [];
  /* nei primi seggi, spesso piccoli, i rapporti sono diversi da quelli finali: la differenza svanisce mentre si conta */
  const verso = campana(D) * 0.13, ritmo = Object.fromEntries(REGIONI.map((x) => { const da = tra(x.da + Math.abs(campana(D)) * 0.09, 0, 0.32); return [x.id, { da, a: tra(x.a + campana(D) * 0.08, da + 0.45, 1) }]; }));
  const devia = Object.fromEntries(REGIONI.map((x) => { const paesi = verso + campana(D) * 0.07; return [x.id, Object.fromEntries(ps.map((p) => [p.id, paesi * versante(p) + campana(D) * 0.07]))]; }));
  const uninominali = quotaCollegi(r.sistema) > 0, seggi = (q: Voti, L: Record<string, Voti> = {}) => ripartisci(S, r.sistema, q, 400, uninominali ? { ...voteTerritori(S, q), ...L } : undefined, r.dado ?? 0);
  const inSeggi = (x: ReturnType<typeof seggi>) => ({ seggi: x.tot, uni: x.uni, prop: x.prop }), errore = campana(D) * 0.035, e0 = Object.fromEntries(ps.map((p) => [p.id, r.voti[p.id]! * Math.exp(errore * versante(p) + campana(D) * 0.045)])), se = somma(Object.values(e0)), exit = Object.fromEntries(Object.entries(e0).map(([p, v]) => [p, (v * 100) / se]));
  const finale = blocchi(S, r.voti), testa = (q: Voti) => blocchi(S, q)[0]!, detto = new Set<string>(), dillo = (n: string[], k: string, t: string) => { if (!detto.has(k)) { detto.add(k); n.push(t); } };
  const eb = blocchi(S, exit); out.push({ ora: "15:00", scrutinate: 0, exit: true, voti: exit, ...inSeggi(seggi(exit)), regioni: {}, luoghi: {}, notizie: [`Seggi chiusi. Per gli exit poll ${nomeBlocco(S, eb[0]!, exit)} è tra il ${Math.round(eb[0]!.voti - 2)} e il ${Math.round(eb[0]!.voti + 2)}%${eb[1] ? `, ${nomeBlocco(S, eb[1], exit)} tra il ${Math.round(eb[1].voti - 2)} e il ${Math.round(eb[1].voti + 2)}%` : ""}. Possono sbagliare.`] });
  let primo = eb[0]!.id, sopra: boolean | undefined, magg: boolean | undefined;
  for (let i = 1; i <= PASSI; i++) {
    const t = i / PASSI, notizie: string[] = [], regioni: Record<string, InRegione> = {}, luoghi: Record<string, Voti> = {}, q: Voti = Object.fromEntries(ps.map((p) => [p.id, 0])); let conta = 0;
    for (const x of REGIONI) {
      const f = avanzamento(ritmo[x.id]!, t); if (f <= 0) continue; const qui = INTERNI.filter((z) => z.reg == x.id), v: Voti = Object.fromEntries(ps.map((p) => [p.id, 0]));
      for (const z of qui) { const w = ps.map((p) => vere[z.id]![p.id]! * Math.exp(devia[x.id]![p.id]! * (1 - f))), s = somma(w); luoghi[z.id] = Object.fromEntries(ps.map((p, j) => [p.id, (w[j]! * 100) / s])); for (const p of ps) v[p.id]! += (luoghi[z.id]![p.id]! * PESO[z.id]!) / x.elettori; }
      for (const p of ps) q[p.id]! += v[p.id]! * f * x.elettori; conta += f * x.elettori; const b = blocchi(S, v); regioni[x.id] = { f, voti: v, primo: b[0]!.id, margine: b[0]!.voti - (b[1]?.voti ?? 0) };
    }
    if (!conta) { out.push({ ...out[0]!, ora: orario(15 * 60 + 40 + t * 11.4 * 60), notizie: [] }); continue; } /* nessuna Regione ha ancora cominciato: valgono gli exit poll */
    for (const p of ps) q[p.id] = q[p.id]! / conta; const fine = i == PASSI, F = conta / tot, voti = fine ? r.voti : q, conto = seggi(voti, fine ? vere : luoghi), sg = conto.tot, b = blocchi(S, voti), a = testa(voti), nome = nomeBlocco(S, a, voti), n = seggiDi(a, sg);
    if (F > 0.1) { const c = capofila(S, a, voti).nome, bene = a.id == finale[0]!.id, frasi = bene ? [`Prime Regioni: avanti ${nome}. Mancano quasi tutte le grandi città.`, `${nome} parte in testa. Una sezione su dieci dice poco, e tutti lo ricordano.`, `Primi dati veri: ${nome} davanti, ma le Regioni più popolose sono quasi vuote.`] : [`Nel comitato di ${c} partono gli applausi. È presto: si è contata una sezione su dieci.`, `Al quartier generale di ${c} qualcuno prepara già il palco. Mancano nove sezioni su dieci.`, `${c} festeggia i primi dati. I più prudenti guardano le città, che non hanno ancora finito.`]; dillo(notizie, "inizio", frasi[Math.floor(Math.abs(S.caso) % 3)]!); }
    if (F > 0.1 && !detto.has("inizio2")) { detto.add("inizio2"); primo = a.id; }
    if (F > 0.1 && a.id != primo) { primo = a.id; notizie.push(a.voti - (b[1]?.voti ?? 0) < 0.15 ? `Sorpasso per un soffio: ora è avanti ${nome}, al ${percento(a.voti)}.` : `Sorpasso: ora è avanti ${nome}, ${percento(a.voti)} contro ${percento(b[1]?.voti ?? 0)}.`); }
    if (r.sistema == "attuale" && F > 0.18) { const su = a.voti >= 42; if (sopra !== undefined && su != sopra) notizie.push(su ? `${nome} supera il 42%: scattano i 70 deputati del premio.` : `Nessuno è più sopra il 42%: senza premio, nessuna maggioranza sicura.`); sopra = su; }
    if (uninominali && F > 0.55) { const vicini = conto.uni.filter((x) => x.m < 2 && TERR[x.t]!.reg != "est" && regioni[TERR[x.t]!.reg]); if (vicini.length) dillo(notizie, "coll" + Math.floor(F * 5), `${vicini.length} collegi si giocano per meno di due punti. Uno è ${TERR[vicini[0]!.t]!.nome}, collegio ${vicini[0]!.j}.`); }
    if (F > 0.35) { const m = n >= 201; if (magg !== undefined && m != magg) notizie.push(m ? `Con questi dati ${nome} avrebbe la maggioranza: ${n} seggi.` : `La maggioranza non c’è più: ${n} seggi al primo schieramento, ne servono 201.`); magg = m; }
    if (F > 0.5) for (const p of ps) { const v = voti[p.id]!; if (Math.abs(v - 3) < 0.3 && r.sistema == "attuale" && r.prima[p.id]) dillo(notizie, "soglia" + p.id, `${p.nome} balla sulla soglia del 3%: è al ${percento(v)}.`); }
    for (const x of REGIONI) { const y = regioni[x.id]; if (y && y.f > 0.8 && y.margine > 3 && x.elettori > 2.8) dillo(notizie, "reg" + x.id, `${x.nome}: vince ${nomeBlocco(S, blocchi(S, y.voti)[0]!, y.voti)} con ${punti(y.margine)} di vantaggio.`); }
    if (F > 0.62 && r.scorso) { const giu = b.slice(0, 2).flatMap((x) => (x.partiti.length > 1 ? x.partiti : [])).map((p) => ({ p, d: voti[p]! - (r.scorso!.voti[p] ?? 0) })).sort((x, y) => x.d - y.d)[0]; if (giu && giu.d < -1.5) dillo(notizie, "alleato", `${S.partiti[giu.p]!.nome} perde ${punti(-giu.d)} sul voto scorso: gli alleati chiedono già un chiarimento.`); }
    if (t > 0.83) dillo(notizie, "mercati", n >= 201 ? "Aprono i mercati asiatici: calmi, perché una maggioranza si vede." : "Aprono i mercati asiatici: lo spread si muove, perché una maggioranza non si vede.");
    const bilico = REGIONI.filter((x) => regioni[x.id] && regioni[x.id]!.f < 1 && regioni[x.id]!.margine < 2).map((x) => x.nome); if (F > 0.78 && bilico.length) dillo(notizie, "bilico", `Ancora in bilico: ${bilico.slice(0, 4).join(", ")}.`);
    if (fine && (r.sistema == "doppioturno" || r.sistema == "sindaco") && b[2]) { const due = b.slice(0, 2), n = b.slice(2, 5).filter((x) => x.voti > 2).map((x) => ({ x, y: indica(S, x, due, voti) })).filter((k) => k.y)[0]; if (n) notizie.push(`Tra i due turni ${nomeBlocco(S, n.x, voti)} ha invitato a votare per ${nomeBlocco(S, n.y!, voti)}.`); }
    if (fine) notizie.push(eb[0]!.id == a.id ? `Scrutinio finito. Al primo posto ${nome} con il ${percento(a.voti)}.` : `Scrutinio finito. Gli exit poll avevano sbagliato: al primo posto c’è ${nome} con il ${percento(a.voti)}.`);
    out.push({ ora: orario(15 * 60 + 40 + t * 11.4 * 60), scrutinate: fine ? 100 : Math.min(99.9, F * 100), exit: false, voti, ...inSeggi(conto), regioni, luoghi: fine ? vere : luoghi, notizie: notizie.map(grande) });
  }
  return out;
}
/** Chi prende i seggi di ogni collegio, con i dati di quel momento. La somma dà sempre i seggi nazionali. */
export interface NeiCollegi extends Tabella { singoli: Record<string, Vinto[]> }
export function neiCollegi(S: Stato, sistema: string, p: { voti: Voti; luoghi: Record<string, Voti>; uni: Vinto[]; prop: Voti }): NeiCollegi {
  const base = voteTerritori(S, p.voti), V = { ...base, ...p.luoghi }, posti = postiPer(400), singoli: Record<string, Vinto[]> = {}; for (const x of p.uni) { (singoli[x.t] ??= []).push(x); posti[x.t]!--; }
  const T = somma(Object.values(p.prop)) ? tabella(V, p.prop, posti) : { seggi: {}, ultimi: [] }; for (const x of p.uni) { const y = (T.seggi[x.t] ??= {}); y[x.p] = (y[x.p] ?? 0) + 1; }
  return { ...T, singoli };
}
/** Com'è andata nei collegi dove hai concentrato la campagna. */
export function campagnaNeiCollegi(S: Stato, r: Risultato) {
  const con = votiNeiCollegi(S, r), senza = voteTerritori(S, r.partenza ?? r.voti), io = S.io.partito, bl = blocchi(S, r.voti).find((b) => b.partiti.includes(io))!, q = (v: Voti) => somma(bl.partiti.map((p) => v[p] ?? 0));
  const luoghi = (r.luoghi ?? []).map((t) => ({ t, nome: TERR[t]!.nome, prima: q(senza[t]!), dopo: q(con[t]!) })), solo: Record<string, Voti> = {}; for (const t of r.luoghi ?? []) solo[t] = con[t]!;
  return { luoghi, nazionale: q(nazionale({ ...senza, ...solo })) - q(nazionale(senza)) };
}
export interface Spiegazione { gruppi: { nome: string; v: number; testo: string }[]; regioni: { nome: string; v: number }[]; cambia: boolean }
/** Perché è andata così: i gruppi e i territori che hanno pesato di più sul tuo risultato. */
export function spiega(S: Stato, r: Risultato): Spiegazione {
  const bl = blocchi(S, r.voti), mio = bl.find((b) => b.partiti.includes(S.io.partito))!, altro = bl.find((b) => b != mio)!, quota = (v: Voti | undefined) => somma(mio.partiti.map((p) => v?.[p] ?? 0)), reg = regionali(votiNeiCollegi(S, r)), tot = somma(REGIONI.map((x) => x.elettori)), cambia = !!r.scorso;
  const gruppi = (Object.keys(GRUPPI) as Gruppo[]).map((g) => { const ora = quota(r.gruppi?.[g] ?? votoGruppo(S, g)), base = cambia ? quota(r.scorso!.gruppi[g]) : mio.voti; return { nome: GRUPPI[g].nome, v: ora - base, peso: (ora - base) * GRUPPI[g].peso, testo: `vi vota il ${percento(ora)}` }; }).sort((a, b) => b.peso - a.peso);
  const regioni = REGIONI.map((x) => ({ nome: x.nome, v: ((quota(reg[x.id]) - somma(altro.partiti.map((p) => reg[x.id]![p] ?? 0))) * x.elettori) / tot })).sort((a, b) => b.v - a.v);
  return { gruppi: [...gruppi.slice(0, 2), ...gruppi.slice(-2)], regioni: [...regioni.slice(0, 2), ...regioni.slice(-2)], cambia };
}

/* ---------- Referendum ---------- */
export interface PassoRef { ora: string; scrutinate: number; affluenza: number; si: number; regioni: Record<string, { f: number; si: number; aff: number }>; notizie: string[] }
type Ref = Extract<Momento, { t: "referendum" }>;
export function nottataReferendum(S: Stato, m: Ref): PassoRef[] {
  const D = dado(S, 3), L = LEGGI[m.legge]!, verso = tra(((L.assi.e ?? 0) + (L.assi.s ?? 0)) / 8, -1, 1) * (m.tipo == "costituzionale" || m.reale ? 1 : -1), tot = somma(REGIONI.map((r) => r.elettori)), soglia = m.tipo == "abrogativo" ? (m.soglia ?? 50) : 0, out: PassoRef[] = [];
  const aff0 = REGIONI.map((r) => [1.09, 1.05, 0.88][r.area]! * Math.exp(campana(D) * 0.03)), ka = m.affluenza / (somma(aff0.map((a, i) => a * REGIONI[i]!.elettori)) / tot), aff = aff0.map((a) => a * ka), peso = REGIONI.map((r, i) => r.elettori * aff[i]!), tp = somma(peso);
  const grezzi = REGIONI.map((r) => r.destra * verso * 1.6 + campana(D) * 0.06), sig = (x: number) => 100 / (1 + Math.exp(-x)); let lo = -8, hi = 8; for (let i = 0; i < 50; i++) { const c = (lo + hi) / 2; if (somma(grezzi.map((g, j) => sig(g + c) * peso[j]!)) / tp < m.si) lo = c; else hi = c; }
  const si = grezzi.map((g) => sig(g + lo)), notte = campana(D) * 3, devia = REGIONI.map(() => campana(D) * 3 + notte);
  for (const [ora, q] of [["domenica, 12:00", 0.24], ["domenica, 19:00", 0.58], ["domenica, 23:00", 0.76], ["lunedì, 15:00", 1]] as const) { const a = m.affluenza * q; out.push({ ora, scrutinate: 0, affluenza: a, si: 0, regioni: Object.fromEntries(REGIONI.map((r, i) => [r.id, { f: 0, si: 50, aff: aff[i]! * q }])), notizie: [q < 1 ? `Affluenza al ${percento(a)}.` : soglia ? (a > soglia ? `Quorum raggiunto: ha votato il ${percento(a)}.` : `Quorum mancato: ha votato il ${percento(a)}, serviva più del ${soglia}%. La legge resta, comunque vada il conto.`) : `Seggi chiusi. Ha votato il ${percento(a)}: qui non serve un quorum.`] }); }
  let avanti: boolean | undefined; const N = 30;
  for (let i = 1; i <= N; i++) {
    const t = i / N, regioni: PassoRef["regioni"] = {}, notizie: string[] = []; let s = 0, w = 0; REGIONI.forEach((r, j) => { const f = avanzamento(r, t); if (f <= 0) return; const v = tra(si[j]! + devia[j]! * (1 - f), 2, 98); regioni[r.id] = { f, si: v, aff: aff[j]! }; s += v * f * peso[j]!; w += f * peso[j]!; });
    const fine = i == N, v = fine ? m.si : w ? s / w : 50, ora = v > 50; if (w / tp > 0.06) { if (avanti !== undefined && ora != avanti) notizie.push(`Sorpasso: ora sono avanti i ${ora ? "sì" : "no"}.`); else if (avanti === undefined) notizie.push(`Prime sezioni: avanti i ${ora ? "sì" : "no"} con il ${percento(ora ? v : 100 - v)}.`); avanti = ora; }
    if (fine) notizie.push(`Scrutinio finito: sì al ${percento(m.si)}.`); out.push({ ora: orario(15 * 60 + 20 + t * 5 * 60), scrutinate: fine ? 100 : Math.min(99.9, (w / tp) * 100), affluenza: m.affluenza, si: v, regioni, notizie });
  }
  return out;
}

/* ---------- Regionali ---------- */
export interface PassoReg { ora: string; exit: boolean; scrutinate: number; regioni: Record<string, { f: number; voti: Voti; primo: string; margine: number }>; notizie: string[] }
export function nottataRegionali(S: Stato, T: Tornata): PassoReg[] {
  const D = dado(S, 11), N = 36, out: PassoReg[] = [], ids = T.regioni, tot = somma(ids.map((i) => REGIONI.find((r) => r.id == i)!.elettori)), nomi = (id: string, polo: string) => T.candidati[id]!.find((c) => c.polo == polo)!.nome, reg = (id: string) => REGIONI.find((r) => r.id == id)!;
  const ritmo = Object.fromEntries(ids.map((id, i) => { const da = 0.02 + (i / Math.max(1, ids.length)) * 0.2 + Math.abs(campana(D)) * 0.05; return [id, { da, a: tra(da + 0.45 + reg(id).elettori * 0.035 + campana(D) * 0.05, da + 0.35, 1) }]; })), devia = Object.fromEntries(ids.map((id) => [id, Object.fromEntries(Object.keys(T.voti![id]!).map((k) => [k, campana(D) * 0.11]))]));
  const giro = (id: string, f: number) => { const v = Object.fromEntries(Object.entries(T.voti![id]!).map(([k, x]) => [k, x * Math.exp(devia[id]![k]! * (1 - f))])), t = somma(Object.values(v)); for (const k in v) v[k] = (v[k]! * 100) / t; const o = Object.keys(v).sort((a, b) => v[b]! - v[a]!); return { f, voti: f >= 1 ? T.voti![id]! : v, primo: o[0]!, margine: v[o[0]!]! - (v[o[1]!] ?? 0) }; };
  out.push({ ora: "15:00", exit: true, scrutinate: 0, regioni: Object.fromEntries(ids.map((id) => [id, giro(id, 0)])), notizie: [`Seggi chiusi. Ha votato il ${percento(T.affluenza ?? 50)}. Exit poll: ${ids.map((id) => { const x = giro(id, 0); return x.margine < 3 ? `${reg(id).nome} in bilico` : `${reg(id).nome}, avanti ${nomi(id, x.primo)}`; }).join("; ")}.`] });
  const avanti: Record<string, string> = Object.fromEntries(ids.map((id) => [id, giro(id, 0).primo])), detto = new Set<string>();
  for (let i = 1; i <= N; i++) {
    const t = i / N, notizie: string[] = [], regioni: PassoReg["regioni"] = {}; let F = 0;
    for (const id of ids) { const x = giro(id, i == N ? 1 : avanzamento(ritmo[id]!, t)); regioni[id] = x; F += x.f * reg(id).elettori; if (x.f > 0.05 && x.primo != avanti[id]) { avanti[id] = x.primo; notizie.push(`${reg(id).nome}: sorpasso, ora è avanti ${nomi(id, x.primo)}.`); } if (!detto.has(id) && (x.f >= 1 || (x.f > 0.6 && x.margine > 5))) { detto.add(id); notizie.push(`${reg(id).nome}: vince ${nomi(id, x.primo)} con il ${percento(x.voti[x.primo]!)}. ${T.prima![id] == x.primo ? "La Regione non cambia colore." : "La Regione cambia colore."}`); } }
    out.push({ ora: orario(15 * 60 + 20 + t * 7 * 60), exit: false, scrutinate: Math.min(i == N ? 100 : 99.9, (F / tot) * 100), regioni, notizie });
  }
  return out;
}

/* ---------- Europee ---------- */
export interface PassoEu { ora: string; exit: boolean; scrutinate: number; voti: Voti; seggi: Voti; regioni: Record<string, { f: number; voti: Voti; primo: string; margine: number }>; notizie: string[] }
export function nottataEuropee(S: Stato, r: Europee): PassoEu[] {
  const D = dado(S, 17), N = 44, out: PassoEu[] = [], vere = listeInRegione(S, r), ids = r.liste.map((l) => l.id), finali = Object.fromEntries(r.liste.map((l) => [l.id, l.voti])), nome = Object.fromEntries(r.liste.map((l) => [l.id, l.nome])), tot = somma(REGIONI.map((x) => x.elettori));
  const ritmo = Object.fromEntries(REGIONI.map((x) => { const da = tra(x.da + Math.abs(campana(D)) * 0.08, 0, 0.3); return [x.id, { da, a: tra(x.a + campana(D) * 0.07, da + 0.45, 1) }]; })), verso = campana(D) * 0.1, devia = Object.fromEntries(REGIONI.map((x) => [x.id, Object.fromEntries(r.liste.map((l) => [l.id, (S.partiti[l.id] ? versante(S.partiti[l.id]!) : 0) * verso + campana(D) * 0.08]))]));
  const norma = (v: Voti): Voti => { const t = somma(Object.values(v)); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, (x * 100) / t])); }, ordine = (v: Voti) => Object.keys(v).sort((a, b) => v[b]! - v[a]!);
  const exit = norma(Object.fromEntries(ids.map((k) => [k, finali[k]! * Math.exp(campana(D) * 0.06)]))), sopra: Record<string, boolean> = {}; let primo = ordine(exit)[0]!;
  for (const k of ids) sopra[k] = exit[k]! >= SOGLIA_UE;
  out.push({ ora: "23:00", exit: true, scrutinate: 0, voti: exit, seggi: seggiEuropei(exit), regioni: {}, notizie: [`Urne chiuse, ha votato il ${percento(r.affluenza)}. Per gli exit poll la prima lista è ${nome[primo]}, intorno al ${Math.round(exit[primo]!)}%.`] });
  for (let i = 1; i <= N; i++) {
    const t = i / N, fine = i == N, notizie: string[] = [], regioni: PassoEu["regioni"] = {}, q: Voti = Object.fromEntries(ids.map((k) => [k, 0])); let F = 0;
    for (const x of REGIONI) { const f = fine ? 1 : avanzamento(ritmo[x.id]!, t); if (f <= 0) continue; const v = norma(Object.fromEntries(ids.map((k) => [k, vere[x.id]![k]! * Math.exp(devia[x.id]![k]! * (1 - f))]))), o = ordine(v); for (const k of ids) q[k]! += v[k]! * f * x.elettori; F += f * x.elettori; regioni[x.id] = { f, voti: v, primo: o[0]!, margine: v[o[0]!]! - v[o[1]!]! }; }
    if (!F) continue; for (const k of ids) q[k]! /= F; const voti = fine ? finali : q, p = ordine(voti)[0]!;
    if (F / tot > 0.08 && p != primo) { primo = p; notizie.push(`Sorpasso in testa: ora la prima lista è ${nome[p]}, ${percento(voti[p]!)}.`); }
    if (F / tot > 0.25) for (const k of ids) { const s = voti[k]! >= SOGLIA_UE; if (s != sopra[k]) { sopra[k] = s; notizie.push(s ? `${nome[k]} supera il 4%: entra a Strasburgo.` : `${nome[k]} scende sotto il 4%: senza quella soglia, zero seggi.`); } }
    if (fine) notizie.push(`Scrutinio finito. Prima lista ${nome[p]} con il ${percento(voti[p]!)}.`);
    out.push({ ora: orario(23 * 60 + 30 + t * 7 * 60), exit: false, scrutinate: fine ? 100 : Math.min(99.9, (F / tot) * 100), voti, seggi: seggiEuropei(voti), regioni, notizie });
  }
  return out;
}
