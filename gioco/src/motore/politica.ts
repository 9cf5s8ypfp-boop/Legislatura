/* La politica: alleati, richieste, crisi, nascita dei governi, congressi, opposizione. */
import { nelGoverno, socioMinore } from "./ruolo";
import { usa } from "./agenda";
import { nomeSulTavolo, votoIngresso, votoUscita } from "./alleanze";
import { entraInLista, inLista, esceDallaLista, mosseLista, scadeLista } from "./lista";
import { insiemeAlVoto, mosseIntesa, proponiIntesa, rompeIntesa, scadeIntese } from "./intese";
import { contro, entraLegge, nuovoGoverno, scossa } from "./contro";
import { giura } from "./ministri";
import { MINISTERI, GRUPPI, VOCI } from "../contenuti/paese";
import { LEGGI } from "../contenuti/leggi";
import { COLORI_NUOVI, NUOVI } from "../contenuti/partiti";
import { CULLE, type Culla } from "../contenuti/idee";
import { EREDI, NATI, PERSONE } from "../contenuti/persone";
import { campana, caso, pesca, pescaPesata, somma, tra } from "./caso";
import { intenzioni } from "./elezioni";
import { accordo, consenso, distanza, haMaggioranza, passera, seggi, seggiGuadagnati, vicinanza } from "./parlamento";
import { peso } from "./paese";
import { scarto, spingi, valore } from "./rete";
import { contaFiducia } from "./conte";
import { unitaDaFazioni } from "./fazioni";
import { lasciaRicordo } from "./fatica";
import { spinta } from "./natura";
import { clima, inventato, ordineDi, prossimaSvolta, spingiOrdine } from "./ordine";
import { nuovoIter } from "./iter";
import { entraInVigore, progettoAltrui } from "./leggi";
import { annuncia, daFare } from "./programma";
import { daTogliere, promette, radicata, toglie } from "./pulizia";
import { attesa, lunaDiMiele } from "./svolte";
import { annunciaScomoda, ideeDi, muoviPiano } from "./piano";
import { umoreLinee } from "./dossier";
import { STORICI, type Storico } from "../contenuti/storici";
import { personeDi } from "./volti";
import type { Area, Asse, Assi, Fatto, Governo, Gruppo, Iter, Legge, Ministro, Momento, Partito, Stato, Voce } from "./tipi";

export const fatto = (S: Stato, tipo: string, p: number, dati: Fatto["dati"] = {}) => { S.fatti.push({ tipo, peso: p, dati }); };
export const nota = (S: Stato, t: string) => { S.diario.unshift({ m: S.mese, t }); S.diario.length = Math.min(S.diario.length, 160); };
export const ricorda = (S: Stato, g: Gruppo, v: number, perche: string) => { S.memorie.push({ g, v, perche }); };
/* lo stesso rimprovero ripetuto brucia ogni volta un po' meno */
export const ricordaTutti = (S: Stato, v: number, perche: string) => { const gia = v < 0 ? S.memorie.filter((m) => m.g == 'pen' && m.perche == perche).length : 0; for (const g in GRUPPI) ricorda(S, g as Gruppo, v / (1 + gia * 0.7), perche); };
export const anno = (S: Stato) => 2028 + Math.floor(S.mese / 12);
const ROMANI = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
/* secondi nomi di battesimo: «Ernesto Maria Ruffini» di cognome fa Ruffini */
export const DUE_NOMI = /^(Maria|Paolo|Carlo|Luigi|Antonio|Elena|Grazia|Vittoria|Beatrice|Pia|Pio|Francesco|Emanuele|Enrico|Luca|Battista|Franco|Piero|Marco|Rosa|Anna|Andrea|Giulia|Chiara|Laura|Michela|Teresa)$/;
export const cognome = (n: string) => { const p = n.split(" "); if (p.length > 2 && DUE_NOMI.test(p[1]!)) return p.slice(2).join(" "); return p.length > 2 && /^(De|Di|Del|Della|Lo|La|D’)/.test(p[1]!) ? p.slice(1).join(" ") : p.slice(1).join(" ") || n; };
const GIA: Record<string, number> = { "Giuseppe Conte": 2, "Giorgia Meloni": 1, "Matteo Renzi": 1 };
export function nomeGoverno(S: Stato, premier: string) {
  const n = (GIA[premier] ?? 0) + S.governi.filter((g) => g.nome.startsWith(cognome(premier) + " ")).length + 1;
  return cognome(premier) + " " + (ROMANI[n] ?? n);
}

/* ---------- Ministri ---------- */
export function candidatiMinistro(S: Stato, a: Area): Ministro[] {
  const usati = new Set(Object.values(S.ministri).map((m) => m!.nome).concat(S.governo.premier, Object.values(S.partiti).map((p) => p.leader))), o: Ministro[] = [];
  for (const p of [...S.governo.partiti, "tec"]) for (const x of personeDi(p)) {
    if (usati.has(x.nome) || anno(S) - (NATI[x.nome] ?? 1972) > 80) continue;
    o.push({ nome: x.nome, ruolo: x.ruolo, partito: p, adatto: x.aree.includes(a) || (a == "energia" && x.aree.includes("ambiente")), dal: S.mese });
  }
  return o.filter((x) => x.adatto).concat(o.filter((x) => !x.adatto).slice(0, 4)).slice(0, 24);
}
/** Ministeri che spettano a ogni partito, in proporzione ai seggi. */
export function spettano(S: Stato): Record<string, number> {
  const ps = S.governo.partiti, o: Record<string, number> = {}; for (const p of ps) o[p] = 1;
  /* uno a testa, poi ogni posto a chi ne ha meno rispetto ai propri seggi: la somma è sempre quella dei ministeri */
  for (let n = ps.length; n < MINISTERI.length && n; n++) { const p = [...ps].sort((a, b) => (S.partiti[b]?.camera ?? 0) / (o[b]! + 0.5) - (S.partiti[a]?.camera ?? 0) / (o[a]! + 0.5))[0]!; o[p]!++; }
  return o;
}
export function formaSquadra(S: Stato) {
  S.ministri = {}; const resta = spettano(S);
  for (const [a] of MINISTERI) {
    const c = candidatiMinistro(S, a), l = c.filter((x) => x.adatto && (S.governo.tecnico ? x.partito == "tec" : x.partito != "tec" && (resta[x.partito] ?? 0) > 0));
    const m = l.length ? pescaPesata(S, l.map((x) => [(resta[x.partito] ?? 1) + 0.2, x] as const))! : (c.find((x) => x.partito == "tec" && x.adatto) ?? c[0]);
    if (m) { S.ministri[a] = m; if (m.partito != "tec") resta[m.partito] = (resta[m.partito] ?? 0) - 1; }
  }
  /* la squadra ombra si è preparata per questo: entra per prima, e chi le cede il posto ne prende un altro */
  if (S.ruolo == "governo") for (const k in contro(S).ombra) { const a = k as Area, o = S.contro!.ombra[a]!, v = S.ministri[a]; if (!v || v.nome == o.nome || !S.governo.partiti.includes(o.partito)) continue; const c = candidatiMinistro(S, a).find((x) => x.nome == o.nome); if (!c) continue; if (v.partito == o.partito) { S.ministri[a] = c; continue; }
    const b = MINISTERI.map(([x]) => x).find((x) => x != a && !S.contro!.ombra[x] && S.ministri[x]?.partito == o.partito), n = b && candidatiMinistro(S, b).find((x) => x.partito == v.partito && x.adatto); if (b && n) { S.ministri[a] = c; S.ministri[b] = n; } }
}
/** Cambiare un ministro prende l'incontro del mese, e fa male a chi perde il posto. */
export function cambiaMinistro(S: Stato, a: Area, nome: string): string {
  const m = candidatiMinistro(S, a).find((x) => x.nome == nome), v = S.ministri[a], socio = socioMinore(S); if (!m || (socio && (v?.partito != S.io.partito || m.partito != S.io.partito))) return "";
  /* chi entra in un governo altrui sceglie i propri ministri: nei primi due mesi non costa l'incontro */
  if (!(socio && S.mese - S.governo.dal < 2) && !usa(S, "incontri")) return ""; S.ministri[a] = m; giura(S, a, m);
  if (v && v.partito != m.partito) { const x = S.partiti[v.partito], y = S.partiti[m.partito]; if (x) x.fiducia = tra(x.fiducia - 6, 0, 98); if (y) y.fiducia = tra(y.fiducia + 5, 0, 98); }
  nota(S, `${m.nome} è ministro al posto di ${v?.nome ?? "nessuno"}.`); return `${m.nome} giura al Quirinale.`;
}
/** Mentre il governo nasce si può cambiare chiunque senza spendere: conta solo come finisce la divisione dei posti. */
export const scambiaMinistro = (S: Stato, a: Area, nome: string): string => { const m = candidatiMinistro(S, a).find((x) => x.nome == nome); if (m) S.ministri[a] = m; return ""; };
export function chiudiSquadra(S: Stato): string {
  const prima = S.coda.find((x) => x.t == "squadra")?.prima;
  S.coda = S.coda.filter((x) => x.t != "squadra"); let t = `Il governo ${S.governo.nome} ha giurato.`; const q = spettano(S); for (const a in S.ministri) if (S.ministri[a as Area]!.nome != prima?.[a]) giura(S, a as Area, S.ministri[a as Area]!); if (prima) t = "Il rimpasto è chiuso.";
  { const io = S.partiti[S.io.partito], n = ministeriDi(S, "tec"); if (io && n) { io.unita = tra(io.unita - n * 1.5, 20, 96); for (const id of S.governo.partiti) if (id != io.id) S.partiti[id]!.fiducia = tra(S.partiti[id]!.fiducia - n, 2, 98); } }
  for (const id of S.governo.partiti) { const p = S.partiti[id], d = ministeriDi(S, id) - (q[id] ?? 0); if (!p || !d) continue; if (id == S.io.partito) p.unita = tra(p.unita + (d > 0 ? 1 : d * 2), 20, 96); else { p.fiducia = tra(p.fiducia + tra(d * 5, -16, 6), 2, 98); if (d < 0) t += ` ${p.nome} si aspettava di più.`; } }
  return t;
}
/** Cede a un alleato il ministero in cui serve meno perdere competenze. */
export function cediMinistero(S: Stato, id: string): string {
  const l = MINISTERI.map(([a]) => a).filter((a) => S.ministri[a] && S.ministri[a]!.partito != id && candidatiMinistro(S, a).some((x) => x.partito == id)), a = l.sort((x, y) => (S.ministri[x]!.partito == S.io.partito ? 0 : 1) - (S.ministri[y]!.partito == S.io.partito ? 0 : 1))[0]; if (!a) return "Non ha nessuno da indicare.";
  const m = candidatiMinistro(S, a).filter((x) => x.partito == id).sort((x, y) => +y.adatto - +x.adatto)[0]!, p = S.partiti[id]!, v = S.partiti[S.ministri[a]!.partito]; S.ministri[a] = m; p.fiducia = tra(p.fiducia + 15, 0, 98); if (v) { if (v.id == S.io.partito) v.unita = tra(v.unita - 6, 20, 96); else v.fiducia = tra(v.fiducia - 9, 2, 98); }
  return `${m.nome} va al ministero: ${p.nome} resta. ${v?.nome ?? "Chi"} ha dovuto cedere il posto.`;
}
export const ministeriDi = (S: Stato, p: string) => Object.values(S.ministri).filter((m) => m!.partito == p && !m!.interim).length;

/* ---------- Alleati ---------- */
/** Che cosa pensa un alleato di come va: lo stesso conto che muove il rapporto. */
export function umore(S: Stato, p: Partito): { v: number; motivi: { testo: string; v: number }[] } {
  const io = S.partiti[S.io.partito]!, m: { testo: string; v: number }[] = [];
  m.push({ testo: "Distanza di idee", v: 9 - distanza(p.pos, io.pos) * 2.1 });
  const t = somma(p.temi.map((k) => S.voci[k] - S.abitudine[k])) * 0.9; m.push({ testo: t >= 0 ? "I suoi temi migliorano" : "I suoi temi peggiorano", v: tra(t, -14, 12) });
  const l = somma(S.vigore.filter((v) => v.autore == "io" && S.mese - v.dal < 30).map((v) => tra(accordo(p, LEGGI[v.legge]!, v), -6, 4) * 1.5 * Math.max(0.3, 1 - (S.mese - v.dal) / 30))); m.push({ testo: l >= 0 ? "Le leggi recenti gli piacciono" : "Le leggi recenti lo mettono in difficoltà", v: tra(l, -18, 14) });
  for (const [stato, testo, x] of [["mantenuto", "Hai rispettato il patto di governo", 4], ["tradito", "Hai tradito il patto di governo", -10]] as const) { const n = (S.patti ?? []).filter((y) => y.p == p.id && y.stato == stato && S.mese - (y.chiuso ?? 0) < 36).length; if (n) m.push({ testo, v: x * Math.min(2, n) }); }
  m.push(...umoreLinee(S, p)); const C = S.coalizione;
  if (C?.temi.length && (S.governo.partiti.includes(p.id) || (p.polo && p.polo == io.polo))) { const n = p.temi.filter((k) => C.temi.includes(k)).length; m.push({ testo: n ? "La linea comune parla dei suoi temi" : "La linea comune ignora i suoi temi", v: n ? n * 2.5 : -3.5 }); }
  if (C?.nome && C.toni) { const v = tra(vicinanza(p.pos, C.toni) * 0.8, -4, 3); if (p.polo && p.polo == io.polo) m.push({ testo: `Il nome «${C.nome}» ${v > 0 ? "gli somiglia" : "non gli somiglia"}`, v }); }
  if (S.ruolo == "governo" && S.governo.partiti.includes(p.id)) {
    const d = ministeriDi(S, p.id) - (spettano(S)[p.id] ?? 1); if (d) m.push({ testo: d > 0 ? "Ha più ministeri del dovuto" : "Ha meno ministeri del dovuto", v: tra(d * 4, -12, 6) });
    m.push({ testo: "Anni di governo insieme pesano", v: -tra((S.mese - S.governo.dal) * 0.28, 0, 15) });
    const c = consenso(S); m.push({ testo: c >= 44 ? "Il governo è popolare" : "Teme di affondare con il governo", v: tra((c - 44) * 0.9, -14, 7) });
    const q = intenzioni(S)[p.id]! - p.base * 1; if (S.mese - S.governo.dal > 10 && q < -0.7) m.push({ testo: "Perde voti stando al governo", v: tra(q * 2.5, -9, 0) });
  }
  const db = S.favori.filter((f) => f.chi == p.id && f.verso < 0).length; if (db) m.push({ testo: db > 1 ? `Aspetta da te ${db} favori` : "Aspetta da te un favore", v: -3.5 * db });
  const v = tra(50 + somma(m.map((x) => x.v)), 3, 95); if (Math.abs(p.fiducia - v) > 6) m.push({ testo: p.fiducia < v ? "Torti recenti che non ha ancora perdonato" : "Ti è riconoscente per scelte recenti", v: p.fiducia - v });
  return { v, motivi: m.filter((x) => Math.abs(x.v) >= 0.5).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) };
}
export function muoviAlleati(S: Stato) {
  for (const p of Object.values(S.partiti)) {
    if (p.id == S.io.partito) continue;
    p.fiducia = tra(p.fiducia + (umore(S, p).v - p.fiducia) * 0.05 + campana(S) * 0.7, 2, 98);
    p.unita = tra(p.unita + campana(S) * 0.8, 20, 96); /* la meta la decide movimento.ts */
    p.spinta = p.spinta * 0.985 + campana(S) * 0.012;
  }
  const io = S.partiti[S.io.partito]!; io.spinta = io.spinta * 0.985 + campana(S) * 0.01; io.unita = tra(io.unita + (unitaDaFazioni(S) + S.io.leadership * 0.3 - io.unita) * 0.03, 20, 96);
  if (S.ruolo != "governo") return;
  for (const id of S.governo.partiti) {
    const p = S.partiti[id]; if (!p || id == S.io.partito) continue;
    if (p.richiesta && S.mese > p.richiesta.scade) { p.fiducia -= 13; p.richiesta = undefined; fatto(S, "richiesta_persa", 4, { p: p.nome, leader: p.leader }); nota(S, `${p.nome}: la richiesta è rimasta senza risposta.`); }
    if (!p.richiesta && S.mese - S.governo.dal > 3 && caso(S) < 0.045 + (60 - p.fiducia) * 0.0008) {
      const k = p.temi.reduce((a, b) => (S.voci[a] - S.abitudine[a] * 0.4 < S.voci[b] - S.abitudine[b] * 0.4 ? a : b));
      p.richiesta = { voce: caso(S) < 0.6 ? k : pesca(S, p.temi), scade: S.mese + 9 };
      fatto(S, "richiesta", 4, { p: p.nome, leader: p.leader, tema: VOCI[p.richiesta.voce].nome.toLowerCase() });
    }
    if (p.fiducia < 24 && !p.ultimatum && S.mese - S.governo.dal > 5) { p.ultimatum = S.mese + 2; S.coda.push({ t: "crisi", partito: id, motivo: umore(S, p).motivi.filter((x) => x.v < 0)[0]?.testo ?? "I rapporti sono al minimo" }); }
    else if (p.ultimatum && S.mese >= p.ultimatum) { p.ultimatum = undefined; if (p.fiducia < 27) esce(S, id); }
  }
}
export function esce(S: Stato, id: string) {
  const p = S.partiti[id]!, resto = S.governo.partiti.filter((x) => x != id); if (resto.length) S.governo.partiti = resto; /* se era rimasto solo, il governo cade e resta in carica per gli affari correnti */ p.ultimatum = undefined; p.richiesta = undefined; p.polo = null;
  for (const a in S.ministri) if (S.ministri[a as Area]!.partito == id) { const c = candidatiMinistro(S, a as Area).find((x) => x.adatto && x.partito != id); if (c) S.ministri[a as Area] = c; }
  fatto(S, "uscita", 9, { p: p.nome, leader: p.leader }); nota(S, `${p.nome} lascia la maggioranza.`);
  ricordaTutti(S, -2.5, "La maggioranza ha perso un pezzo"); S.conti.spread += 18;
  if (!resto.length || !haMaggioranza(S)) cade(S, `${p.nome} ha lasciato la maggioranza e i numeri non ci sono più.`);
}
export function cade(S: Stato, motivo: string) {
  if (S.coda.some((x) => x.t == "formazione")) return; S.tentativi = []; delete S.tavolo;
  S.governi.push({ nome: S.governo.nome, dal: S.governo.dal, al: S.mese });
  fatto(S, "caduta", 10, { gov: S.governo.nome, motivo }); nota(S, `Cade il governo ${S.governo.nome}.`);
  S.conti.spread += 35; S.iter = S.iter.filter((i) => i.via == "costituzionale" && i.fase != "cantiere");
  S.coda.push({ t: "formazione", motivo });
}

/* ---------- Nascita di un governo ---------- */
/** Due partiti governano insieme solo se le idee lo permettono: veti dichiarati e distanza sui cinque assi. */
export const incompatibili = (S: Stato, a: string, b: string) => {
  const A = S.partiti[a]!, B = S.partiti[b]!, d = distanza(A.pos, B.pos);
  /* chi è entrato in una coalizione trattando ha già pagato quei veti */
  if (A.polo && A.polo == B.polo && (S.usati["adesione:" + a] !== undefined || S.usati["adesione:" + b] !== undefined)) return d > 12.5;
  if (A.idea.maiCon.includes(b) || B.idea.maiCon.includes(a)) return true;
  if (A.polo && A.polo == B.polo) return d > 10;
  if (insiemeAlVoto(S, A, B)) return d > 7.5; /* chi ha chiesto i voti insieme ha già spiegato perché */
  if (A.antisistema != B.antisistema && d > 4) return true;
  return d > 5.4;
};
/** Quanto i partiti sono disposti a venirsi incontro: di più dove il governo si decide dopo il voto, e dopo che le urne sono già andate a vuoto. */
const apertura = (S: Stato) => (S.sistema == "proporzionale" || S.sistema == "tedesco" ? 0.8 : 0) + Math.min(3, S.usati.vuote ?? 0) * 1.0;
/** Quando nessuna maggioranza nasce da sola, i partiti possono fare un passo in più: restano fuori soltanto le distanze che nessun accordo colma. */
export const inconciliabili = (S: Stato, a: string, b: string) => {
  if (!incompatibili(S, a, b)) return false; const A = S.partiti[a]!, B = S.partiti[b]!, d = distanza(A.pos, B.pos);
  return d > (A.idea.maiCon.includes(b) || B.idea.maiCon.includes(a) ? 6.4 : A.antisistema != B.antisistema ? 6 : 7.2) + apertura(S);
};
export interface Maggioranza { partiti: string[]; camera: number; senato: number; ampiezza: number; valore: number }
/** Tutte le maggioranze possibili e sensate, dalla più naturale alla più fragile. Con «largo» contano anche gli accordi politici tra coalizioni diverse, dove pesa chi porta più eletti. */
export function maggioranze(S: Stato, con?: string, o: { largo?: boolean; senza?: string } = {}): Maggioranza[] {
  const ps = Object.values(S.partiti).filter((p) => p.camera >= 2 && p.id != o.senza).sort((a, b) => b.camera - a.camera).slice(0, 12), out: Maggioranza[] = [], muro = o.largo ? inconciliabili : incompatibili, mai = ps.map((a) => ps.map((b) => a != b && muro(S, a.id, b.id)));
  const lontani = ps.map((a) => ps.map((b) => distanza(a.pos, b.pos))), casa = ps.map((p) => (p.polo ? somma(Object.values(S.partiti).filter((x) => x.polo == p.polo).map((x) => x.camera)) : p.camera)), prima = Math.max(0, ...casa);
  for (let m = 1; m < 1 << ps.length; m++) {
    const l: Partito[] = [], n: number[] = []; for (let i = 0; i < ps.length; i++) if (m & (1 << i)) { l.push(ps[i]!); n.push(i); }
    if (con && !l.some((p) => p.id == con)) continue;
    const c = somma(l.map((p) => p.camera)), s = somma(l.map((p) => p.senato)); if (c < 201 || s < 101) continue;
    if (l.some((p) => c - p.camera >= 206 && s - p.senato >= 103 && !(p.polo && l.some((q) => q != p && q.polo == p.polo)))) continue;
    let ok = true, d = 0, vera = 0, k = 0;
    for (let i = 0; i < l.length && ok; i++) for (let j = i + 1; j < l.length; j++) { const a = n[i]!, b = n[j]!, x = lontani[a]![b]!; if (mai[a]![b]) { ok = false; break; } d += x * (l[i]!.polo && l[i]!.polo == l[j]!.polo ? 0.4 : insiemeAlVoto(S, l[i]!, l[j]!) ? 0.8 : 1.25); vera += x; k++; }
    if (!ok || (o.largo && k && vera / k > 5.6 + apertura(S) * 0.7)) continue; const amp = k ? d / k : 0;
    /* in un accordo largo le coalizioni si muovono intere, e tocca a chi ha preso più seggi cercarlo */
    const intere = o.largo ? (n.some((i) => casa[i] == prima) ? 1.5 : 0) - 0.5 * ps.filter((p) => !l.includes(p) && p.polo && l.some((q) => q.polo == p.polo)).length : 0;
    out.push({ partiti: l.map((p) => p.id), camera: c, senato: s, ampiezza: amp, valore: 10 - amp * 1.6 - l.length * 0.35 + Math.min(20, c - 201) * 0.04 + intere });
  }
  return out.sort((a, b) => b.valore - a.valore).slice(0, 40);
}
/** La maggioranza politica che nascerebbe oggi: prima quella naturale, poi un accordo tra coalizioni diverse. */
export function intesaPossibile(S: Stato, senza?: string): { partiti: string[]; largo: boolean } | null {
  const m = maggioranze(S, undefined, { senza }).find((x) => x.valore > 1.5); if (m) return { partiti: m.partiti, largo: false };
  const l = maggioranze(S, undefined, { senza, largo: true })[0]; return l ? { partiti: l.partiti, largo: true } : null;
}
/** Chi governa con gli avversari di ieri lo deve spiegare: paga in voti e in unità, tanto di più quanto è lontano e se aveva promesso il contrario. */
function prezzoAccordo(S: Stato, v: string[]) {
  const l = v.map((x) => S.partiti[x]!), grandi = [...l].sort((a, b) => b.camera - a.camera), altro = grandi.find((x) => x != grandi[0] && !(x.polo && x.polo == grandi[0]!.polo)) ?? grandi[1]; if (!altro) return;
  for (const p of l) { const d = Math.max(0, ...l.map((x) => distanza(x.pos, p.pos))), rotta = l.some((x) => p.idea.maiCon.includes(x.id)); p.spinta -= tra((d - 4) * 0.01, 0, 0.04) + (rotta ? 0.03 : 0); p.unita = tra(p.unita - tra((d - 3.5) * 1.5, 0, 6) - (rotta ? 4 : 0), 20, 96); }
  fatto(S, "accordo_largo", 10, { p: grandi[0]!.nome, altro: altro.nome, leader: grandi[0]!.leader, premier: S.governo.premier }); nota(S, `${grandi[0]!.nome} e ${altro.nome}: un accordo di governo dopo essersi divisi alle elezioni.`);
}
export function insedia(S: Stato, partiti: string[], premier: string, tecnico = false) {
  const ord = tecnico ? partiti : [...partiti].sort((a, b) => (S.partiti[b]!.leader == premier ? 1 : 0) - (S.partiti[a]!.leader == premier ? 1 : 0) || S.partiti[b]!.camera - S.partiti[a]!.camera);
  const g: Governo = { nome: nomeGoverno(S, premier), premier, partiti: ord, dal: S.mese, tecnico, avvio: consenso(S) };
  const strani = new Set(ord.flatMap((a) => ord.filter((b) => b != a && incompatibili(S, a, b)).map((b) => a + b))); lasciaRicordo(S, S.governo);
  S.potere = !tecnico && !S.governo.tecnico && ord.includes(S.governo.partiti[0]!) ? Math.min(S.mese, S.potere + 14) : S.mese;
  if (S.mese - S.inizioLeg < 8 || S.mese == S.inizioLeg) S.usati.stalli = tecnico ? (S.usati.stalli ?? 0) + 1 : 0;
  S.coda = S.coda.filter((x) => x.t != "ministro" && x.t != "minore" && x.t != "piano" && x.t != "programma" && x.t != "alleato"); S.governo = g; S.ruolo = !tecnico && partiti.includes(S.io.partito) && S.partiti[S.io.partito]!.leader == premier ? "governo" : "opposizione";
  for (const p of Object.values(S.partiti)) { p.ultimatum = undefined; p.richiesta = undefined; }
  formaSquadra(S); S.iter = S.iter.filter((i) => i.fase != "cantiere");
  fatto(S, "nuovo_governo", 10, { gov: g.nome, premier, n: seggi(S, ord, "camera"), ps: ord.map((p) => S.partiti[p]!.sigla).join(", ") }); nota(S, `Giura il governo ${g.nome}.`);
  if (S.ruolo != "governo") S.favori = S.favori.filter((f) => f.verso < 0); for (const i of S.iter) i.delega = false;
  for (const k in GRUPPI) S.giudizio[k as Gruppo] = tra(S.giudizio[k as Gruppo] * 0.35 + 47 * 0.65 + vicinanza(GRUPPI[k as Gruppo].pos, media(S, ord)) * 1.2, 25, 68);
  S.memorie = S.memorie.filter((m) => m.v < -4); nuovoGoverno(S); delete S.tavolo; delete S.riserve; scadeLista(S); scadeIntese(S); lunaDiMiele(S); if (!tecnico && haMaggioranza(S, ord)) S.usati.vuote = 0;
  if (!tecnico && ord.length > 1 && ord.some((a) => ord.some((b) => strani.has(a + b)))) prezzoAccordo(S, ord);
}
export function media(S: Stato, ps: string[]) {
  const o = { e: 0, u: 0, s: 0, a: 0, d: 0 }, t = seggi(S, ps, "camera") || 1;
  for (const p of ps) for (const a in o) o[a as Asse] += (S.partiti[p]!.pos[a as Asse] * S.partiti[p]!.camera) / t;
  return o;
}
/** Chi si è presentato unito e ha vinto governa insieme: la coalizione con i numeri appena dopo il voto, senza chi ha un veto. */
export function coalizioneVincente(S: Stato): string[] | null {
  if (S.mese != S.inizioLeg || S.governo.dal == S.mese) return null;
  for (const polo of new Set(Object.values(S.partiti).map((p) => p.polo).filter(Boolean))) {
    const tutti = Object.values(S.partiti).filter((p) => p.polo == polo && p.camera > 0).sort((a, b) => b.camera - a.camera).map((p) => p.id); if (!haMaggioranza(S, tutti)) continue;
    const l: string[] = []; for (const p of tutti) if (l.every((x) => !incompatibili(S, x, p))) l.push(p);
    return haMaggioranza(S, l) ? l : tutti;
  }
  return null;
}
/** Il Quirinale prova a formare un governo senza chi gioca alla guida. Falso: si torna al voto. */
export function governoAutomatico(S: Stato): boolean {
  const v = coalizioneVincente(S); if (v) { insedia(S, v, nomeSulTavolo(S, v).c.nome); return true; }
  const m = intesaPossibile(S, S.io.partito); if (!m) return false;
  insedia(S, m.partiti, m.partiti.length > 1 ? nomeSulTavolo(S, m.partiti).c.nome : S.partiti[m.partiti[0]!]!.leader); return true;
}
/** Chi può sostenere un governo di tecnici: il gruppo più vicino che abbia i numeri. Nemici dichiarati non votano la stessa fiducia, nemmeno per un'emergenza. */
export function sostegnoTecnico(S: Stato, senza?: string): string[] | null {
  const ps = Object.values(S.partiti).filter((p) => p.id != senza && !p.antisistema && p.camera > 0), muro = (a: Partito, b: Partito) => !(a.polo && a.polo == b.polo) && distanza(a.pos, b.pos) > (a.idea.maiCon.includes(b.id) || b.idea.maiCon.includes(a.id) ? 6 : 8) + apertura(S); let meglio: string[] | null = null, m = 99;
  for (const a of ps) {
    const l = [a]; for (const b of [...ps].sort((x, y) => distanza(x.pos, a.pos) - distanza(y.pos, a.pos))) { if (haMaggioranza(S, l.map((p) => p.id))) break; if (b != a && !l.some((x) => muro(x, b))) l.push(b); }
    const ids = l.map((p) => p.id); if (!haMaggioranza(S, ids)) continue; let d = 0, n = 0; for (const x of l) for (const y of l) if (x != y) { d += distanza(x.pos, y.pos); n++; }
    if (d / Math.max(1, n) < m) { m = d / Math.max(1, n); meglio = ids; }
  }
  return meglio;
}
export function governoTecnico(S: Stato, senza?: string): boolean {
  const ps = sostegnoTecnico(S, senza); if (!ps) return false; ps.sort((a, b) => S.partiti[b]!.camera - S.partiti[a]!.camera);
  const t = (PERSONE.tec ?? []).filter((x) => x.aree.includes("conti") && anno(S) - (NATI[x.nome] ?? 1965) < 78 && !S.governi.some((g) => g.nome.startsWith(cognome(x.nome))));
  insedia(S, ps, t.length ? pesca(S, t).nome : pesca(S, NOMI[0]!) + " " + pesca(S, NOMI[1]!), true); return true;
}
/** Un governo di tecnici dura finché i partiti non trovano un accordo. Se a sostenerlo ci sono partiti che non si parlano, la ricerca comincia subito. */
export function superaTecnico(S: Stato) {
  const g = S.governo; if (!g.tecnico || S.scadenza - S.mese < 8 || S.coda.some((x) => x.t == "formazione" || x.t == "elezioni") || !intesaPossibile(S)) return;
  const nemici = g.partiti.some((a) => g.partiti.some((b) => S.partiti[a] && S.partiti[b] && !(S.partiti[a]!.polo && S.partiti[a]!.polo == S.partiti[b]!.polo) && distanza(S.partiti[a]!.pos, S.partiti[b]!.pos) > 8.5));
  if (!nemici && (S.mese - g.dal < 4 || caso(S) > 0.09)) return; fatto(S, "torna_politica", 9, { gov: g.nome, premier: g.premier }); cade(S, `I partiti che sostenevano ${g.premier} cercano un accordo politico tra loro.`);
}
/** Nessuno ha i numeri ma si è appena votato: governa il gruppo di partiti compatibili più grande, con astensioni trattate legge per legge. */
export function governoMinoranza(S: Stato, almeno = 0): boolean {
  let m: string[] = []; const muro = almeno ? inconciliabili : incompatibili;
  for (const a of Object.values(S.partiti).filter((p) => p.camera > 0 && p.id != S.io.partito)) { const l = [a.id]; for (const b of Object.values(S.partiti).filter((p) => p.camera > 0 && p.id != S.io.partito && p != a).sort((x, y) => distanza(x.pos, a.pos) - distanza(y.pos, a.pos))) if (l.every((x) => !muro(S, x, b.id))) l.push(b.id); if (seggi(S, l, "camera") > seggi(S, m, "camera")) m = l; }
  if (!m.length || seggi(S, m, "camera") < almeno) return false; const g = m.reduce((a, b) => (S.partiti[a]!.camera > S.partiti[b]!.camera ? a : b)); insedia(S, m, S.partiti[g]!.leader); S.usati.minoranza = S.mese; S.governo.minoranza = true; fatto(S, "minoranza", 8, { gov: S.governo.nome, n: seggi(S, m, "camera") }); return true;
}
/** Anticipa il voto. */
/** Lo spoglio si guarda subito dopo la decisione che lo provoca, prima di tutto il resto. */
export function accoda(S: Stato, m: Momento) { S.coda.splice(S.coda[0]?.t == "vicenda" || S.coda[0]?.t == "congresso" ? 1 : 0, 0, m); }
/** Prima del voto non c'è un Parlamento che possa lavorare. */
export const camereSciolte = (S: Stato) => S.mese >= S.scadenza;
export function scioglie(S: Stato, fra = 3) { S.scadenza = S.mese + fra; fatto(S, "scioglimento", 10, { m: fra }); nota(S, "Il Presidente scioglie le Camere: si torna al voto."); }

/* ---------- Un governo guidato da altri ---------- */
export function governoAltrui(S: Stato) {
  superaTecnico(S); if (S.coda.some((x) => x.t == "formazione")) return;
  muoviPiano(S); const g = S.governo, P = g.piano?.fase == "riforme" ? g.piano : undefined, pos = P || !g.tecnico ? ideeDi(S) : media(S, g.partiti), eta = S.mese - g.dal; if (camereSciolte(S)) return;
  /* le riforme del piano vengono prima di tutto il resto, una alla volta, sempre con il voto delle Camere */
  if (P?.leggi.length && S.scadenza - S.mese > 4 && S.iter.filter((i) => i.autore == "governo").length < 3) {
    const id = P.leggi.shift()!; if (!S.vigore.some((v) => v.legge == id) && !S.iter.some((i) => i.legge == id)) { const x = progettoAltrui(S, id, pos); if (passera(S, x) > (id == P.scomoda ? 0.12 : 0.3)) { S.iter.push(x); if (id == P.scomoda) annunciaScomoda(S, id); entraLegge(S, id); } }
  }
  const loro = S.iter.filter((i) => i.autore == "governo").length; if (caso(S) < (g.tecnico ? [P ? 0.75 : 0.5, P ? 0.4 : 0.2, 0] : [0.85, 0.5, 0.25])[Math.min(loro, 2)]! && loro < 3 && S.scadenza - S.mese > 4) {
    const l = Object.values(LEGGI).filter((L) => !L.svolta && !S.riserve?.includes(L.id) && !radicata(S, L.id) && L.sistema != S.sistema && !(L.sistema && (eta < 12 || S.usati.sistemaloro !== undefined && S.mese - S.usati.sistemaloro < 72)) && !S.vigore.some((v) => v.legge == L.id) && !S.iter.some((i) => i.legge == L.id) && !S.bocciate.some((b) => b.legge == L.id && S.mese - b.mese < 20)).map((L) => {
      const v = vicinanza(pos, L.assi); let u = 0; for (const k in L.effetti) u += Math.max(0, (52 - S.voci[k as Voce]) * L.effetti[k as Voce]!) * 0.01;
      /* le grandi riforme sono rare; quelle tecniche, senza bandiera, le fa chiunque quando servono */
      const tecnica = !L.costituzionale && v > -0.2 && somma(Object.values(L.assi).map((x) => Math.abs(x!))) <= 3;
      /* un governo di più partiti non apre i lavori con ciò che un alleato non può votare, e le leggi più grandi le prepara con calma */
      const veto = !g.tecnico && g.partiti.length > 1 && g.partiti.some((id) => accordo(S.partiti[id]!, L, { forza: "piena", resto: 1 }) < -1.2) ? 0.12 : 1, grande = L.taglia == 3 ? (eta < 10 ? 0.25 : 0.7) : 1, tema = socioMinore(S) && S.coalizione?.temi.some((k) => (L.effetti[k as Voce] ?? 0) > 2) ? 2 : 1;
      return [(L.sistema ? (g.tecnico ? 0.12 : tra(0.42 * Math.exp(0.45 * somma(g.partiti.map((id) => seggiGuadagnati(L.sistema!, S.sistema, S.partiti[id]!.base, S.partiti[id]!)))), 0.05, 1.2)) : v > 0.4 ? v * (1 + u) * (L.costituzionale ? 0.3 : 1) : tecnica ? 0.3 + u : 0) * veto * grande * tema, L] as const; });
    let L: Legge | undefined, it: Iter | undefined; /* chi governa sa contare: porta in aula ciò che può passare, salvo qualche azzardo */
    /* prima di tutto il programma: è quello che i partiti hanno firmato */
    const impegni = daFare(S); if (impegni.length && caso(S) < 0.7) for (let k = 0; k < 3 && !it; k++) { const x = pesca(S, impegni), y = progettoAltrui(S, x.id, pos); if (LEGGI[x.id]!.taglia == 3 && eta < 5) continue; if (passera(S, y) > (x.scomoda ? 0.15 : 0.35)) { L = LEGGI[x.id]!; it = y; if (x.scomoda) annuncia(S, x.id); } }
    for (let k = 0; k < 4 && !it; k++) { L = pescaPesata(S, l); if (!L) break; const x = progettoAltrui(S, L.id, pos); if (passera(S, x) > 0.45 || caso(S) < 0.1) it = x; }
    if (L && it) { S.iter.push(it); if (L.sistema) S.usati.sistemaloro = S.mese; } if (L && it) entraLegge(S, L.id);
  }
  /* un partito nato dalla rabbia, se arriva al governo in un Paese spaventato, prova a cambiare le regole */
  const primo = S.partiti[g.partiti[0] ?? ""]; if (primo && !g.tecnico && inventato(primo) && primo.antisistema && eta > 3 && clima(S) > 46 && caso(S) < 0.06) { const l = prossimaSvolta(S, primo); if (l) { S.iter.push({ ...nuovoIter(S, l), fase: "commissione", autore: "governo", prep: { clima: 6, paese: 8, uffici: 8 } }); entraLegge(S, l); fatto(S, "svolta_proposta", 9, { p: primo.nome, leader: primo.leader, legge: LEGGI[l]!.nome }); } }
  /* chi governa non fa solo leggi nuove: toglie anche quelle contrarie alle sue idee, una alla volta e con il voto delle Camere */
  if (!g.tecnico && !g.toglie && eta >= 1) g.toglie = promette(S).map((t) => (t.abroga ? "-" : "") + t.legge);
  if (!g.tecnico && eta >= 2 && S.scadenza - S.mese > 4 && !S.iter.some((i) => i.autore == "governo" && toglie(i)) && caso(S) < (eta < 26 ? 0.4 : 0.18)) {
    const c = daTogliere(S).map((t) => [t.peso ** 1.5, t] as const);
    for (let k = 0; k < 4; k++) { const t = pescaPesata(S, c); if (!t) break; const it = t.abroga ? { ...nuovoIter(S, t.legge, { abroga: true }), fase: "commissione" as const, autore: "governo" as const } : progettoAltrui(S, t.legge, pos); if (passera(S, it) < 0.4) continue; S.iter.push(it); entraLegge(S, t.legge); break; }
  }
  /* due Parlamenti di fila senza maggioranza: i partiti cambiano le regole per tornare a vincere */
  if (g.tecnico && eta > 5 && (S.usati.stalli ?? 0) >= 2 && caso(S) < 0.09 && !S.regole.length) {
    const id = pescaPesata(S, Object.values(LEGGI).filter((L) => L.sistema && L.sistema != S.sistema && ["sindaco", "doppioturno", "mattarellum"].includes(L.sistema)).map((L) => [L.sistema == "sindaco" ? 3 : 2, L] as const));
    if (id) { S.vigore = S.vigore.filter((v) => !LEGGI[v.legge]!.sistema); entraInVigore(S, progettoAltrui(S, id.id, pos), 1); S.sistema = id.sistema!; S.usati.stalli = 0; fatto(S, "riforma_voto", 9, { legge: id.nome, gov: g.nome }); nota(S, `Nuova legge elettorale: ${id.nome}.`); S.coda.push({ t: "avviso", titolo: "Si cambia il modo di votare", testo: `Due Parlamenti di fila senza una maggioranza: i partiti approvano «${id.nome}». ${id.cosa ?? ""} Cambia chi conviene avere alleato, e dove.` }); }
  }
  /* la tenuta di una maggioranza altrui */
  const rischio = 0.002 + Math.max(0, 40 - consenso(S)) * 0.0013 + (haMaggioranza(S) ? 0 : S.governo.minoranza && eta < 30 ? 0.01 : 0.035) + Math.max(0, S.conti.spread - 250) * 0.0002 + (g.partiti.length > 4 ? 0.003 : 0) + (g.tecnico ? 0.012 + Math.max(0, eta - 14) * 0.02 : 0) + scossa(S);
  if (eta > 7 && S.scadenza - S.mese > 5 && caso(S) < rischio) cade(S, g.tecnico ? "Il governo tecnico ha finito il suo compito e i partiti si sfilano." : "Gli alleati non si parlano più da settimane.");
}

/* ---------- Partiti che cambiano ---------- */
const NOMI = [["Giulia", "Marco", "Chiara", "Davide", "Francesca", "Andrea", "Marta", "Lorenzo", "Sara", "Tommaso"], ["Bertazzi", "Colonnelli", "Ferrantini", "Morandelli", "Santacroce", "Vergani", "Lovisetto", "Tarquini", "Abbrescia", "Cusimano", "Pellegrinetti", "Dalmasso"]];
export function nuovoLeader(S: Stato, p: Partito): string {
  const usati = new Set(Object.values(S.partiti).map((x) => x.leader));
  const c = (EREDI[p.id] ?? []).filter((n) => !usati.has(n) && !S.usati["ex:" + n] && anno(S) - (NATI[n] ?? 1974) < 72);
  return c.length ? c[Math.min(c.length - 1, Math.floor(caso(S) * Math.min(5, c.length)))]! : pesca(S, NOMI[0]!) + " " + pesca(S, NOMI[1]!);
}
export function cambiaLeader(S: Stato, p: Partito, motivo: string, nuovo?: string) {
  const v = p.leader; S.usati["ex:" + v] = S.mese; p.leader = nuovo ?? nuovoLeader(S, p); p.spinta += 0.05 + caso(S) * 0.06; p.unita = tra(p.unita - 5, 20, 96); p.fiducia = tra(p.fiducia * 0.5 + 25, 5, 90);
  fatto(S, "leader", 6, { p: p.nome, vecchio: v, nuovo: p.leader, motivo }); nota(S, `${p.leader} guida ora ${p.nome} al posto di ${v}.`);
}
export function muoviPartiti(S: Stato) {
  /* più un partito è grande, più è difficile trovare voti nuovi: vale per tutti, al governo e all'opposizione */
  const quote = intenzioni(S); for (const p of Object.values(S.partiti)) { const oltre = (quote[p.id] ?? 0) - 26; if (oltre > 0) p.spinta -= oltre * 0.0029; }
  const q = intenzioni(S);
  for (const p of Object.values(S.partiti)) {
    if (p.id == S.io.partito || attesa(S, p.id)) continue;
    const eta = anno(S) - (NATI[p.leader] ?? 1974);
    if (S.mese - p.nato > 18 && p.leader != S.governo.premier && S.mese > 6 && caso(S) < 0.0015 + (eta > 72 ? 0.03 : 0) + (q[p.id]! < p.base * 0.7 ? 0.018 : 0)) cambiaLeader(S, p, eta > 72 ? "passaggio di generazione" : "sondaggi in calo");
  }
  const vivi = Object.values(S.partiti);
  /* un movimento nasce dove una corrente è forte e nessuno la rappresenta davvero */
  if (vivi.length < 17) for (const c of CULLE) {
    const v = valore(S, c.nodo), forza = scarto(S, c.nodo); if (forza < 4 || S.usati["culla:" + c.nodo] && S.mese - S.usati["culla:" + c.nodo]! < 48) continue;
    const spazio = Math.min(...vivi.map((p) => distanza(p.pos, c.pos) + (S.governo.partiti.includes(p.id) ? 1.5 : 0)));
    if (spazio < 1.6) continue; /* c'è già chi dice le stesse cose */
    if (caso(S) < (forza - 3) * 0.003 * (v > 65 ? 1.6 : 1) * tra(spazio / 2.5, 0.4, 2) * Math.exp(0.6 * spinta(S, "scissione"))) { nasceDa(S, c); break; }
  }
  /* di rado qualcuno rimette in piedi un partito della storia d'Italia */
  if (vivi.length < 19) for (const x of STORICI) { if (S.partiti[x.id] || S.usati["storico:" + x.id]) continue; const f = scarto(S, x.culla[0]) * x.culla[1]; if (caso(S) < 0.00003 + Math.max(0, f) * 0.000022) { rinasce(S, x); break; } }
  /* il divieto di ricostituire il partito fascista: XII disposizione finale e legge Scelba. Vale finché i giudici sono liberi */
  const nero = S.partiti.msi; if (nero && nero.id != S.io.partito && (S.ordine?.g.giudici ?? 70) > 40 && S.mese - nero.nato > 9 && caso(S) < 0.012 + Math.max(0, -nero.unita + 60) * 0.0003) sciogliePerLegge(S, nero);
  ricompone(S, vivi, q);
  /* chi non ha voti né seggi si scioglie */
  for (const p of vivi) if (p.id != S.io.partito && !inLista(S, p.id) && q[p.id]! < 0.55 && !p.camera && S.mese - p.nato > 24 && caso(S) < 0.05) { togli(S, p.id); fatto(S, "sciolto", 3, { p: p.nome }); }
}
/** Quando il voto si avvicina la legge elettorale premia chi sta insieme: i pezzi sparsi tornano verso il blocco più vicino. */
function ricompone(S: Stato, vivi: Partito[], q: Record<string, number>) {
  const manca = S.scadenza - S.mese, unione = spinta(S, "unione"); if (manca > 14 || manca < 1) return; const u: Record<string, Partito[]> = {}; for (const p of vivi) if (S.partiti[p.id]) (u[p.polo ?? "solo:" + p.id] ??= []).push(p);
  const peso = (l: Partito[]) => somma(l.map((p) => q[p.id] ?? 0)), l = Object.values(u).filter((x) => peso(x) > 1.2).sort((a, b) => peso(b) - peso(a)), testa = (x: Partito[]) => [...x].sort((a, b) => (q[b.id] ?? 0) - (q[a.id] ?? 0))[0]!;
  /* chi sta in un piccolo fronte può anche tornare a casa da solo */
  for (const x of [...l, ...l.filter((x) => x.length > 1 && peso(x) < 20 && !x.some((p) => p.id == S.io.partito)).flatMap((x) => x.map((p) => [p]))]) { const io = x.some((p) => p.id == S.io.partito); if (peso(x) > 34 || (!io && x.some((p) => inLista(S, p.id))) || (io && x.length == 1) || x.some((p) => S.mese - (S.usati["addio:" + p.id] ?? -99) < 26) || caso(S) > 0.06 * Math.exp(0.9 * unione)) continue;
    const vicini = l.filter((y) => y != x && peso(y) > 9 && !y.some((k) => x.includes(k)) && x.every((p) => y.every((k) => Math.min(q[k.id] ?? 0, q[p.id] ?? 0) < 2 || (!p.idea.maiCon.includes(k.id) && !k.idea.maiCon.includes(p.id))))).map((y) => ({ y, d: somma(y.map((k) => distanza(testa(x).pos, k.pos) * (q[k.id] ?? 0.1))) / (peso(y) || 1) + (S.partiti[testa(x).id]!.antisistema != testa(y).antisistema ? 1 : 0) })).filter((k) => k.d < 4.8 + unione * 0.9).sort((a, b) => a.d - b.d)[0]; if (!vicini) continue;
    const y = vicini.y, mia = [...x, ...y].some((p) => p.id == S.io.partito), entra = io ? y : x; if (mia && testa(entra).fiducia < 34) continue;
    const polo = (io ? x[0]!.polo : y[0]!.polo) ?? (io ? y[0]!.polo : x[0]!.polo) ?? "polo:" + testa(y).id; for (const p of [...x, ...y]) p.polo = polo;
    fatto(S, "ritorno_polo", mia ? 7 : 5, { p: testa(entra).nome, altro: testa(io ? x : y).nome, leader: testa(entra).leader }); if (mia) nota(S, `${testa(entra).nome} torna in coalizione prima del voto.`); return;
  }
}
export function rinasce(S: Stato, x: Storico) {
  S.usati["storico:" + x.id] = S.mese; const f = Math.max(0, scarto(S, x.culla[0]) * x.culla[1]), guida = (x.guida ?? []).find((n) => anno(S) - (NATI[n] ?? 1965) < 76 && !Object.values(S.partiti).some((p) => p.leader == n));
  const n = crea(S, x.nome, { ...x.pos }, 0.9 + caso(S) * 1.5 + f * 0.07, { id: x.id, sigla: x.sigla, colore: x.colore, antisistema: x.anti, temi: x.temi, aree: x.aree, spinta: 0.18, storico: x.id, fiducia: 45, idea: { corrente: x.corrente, vuole: x.vuole, mai: x.mai, maiCon: Object.values(S.partiti).filter((p) => distanza(p.pos, x.pos) > 6).map((p) => p.id), ala: ["Nostalgici", 0.3, { u: -2, s: 2 }], vive: x.vive } });
  if (guida) { n.leader = guida; for (const k in S.ministri) if (S.ministri[k as Area]!.nome == guida) { const c = candidatiMinistro(S, k as Area).find((y) => y.adatto && y.nome != guida); if (c) S.ministri[k as Area] = c; } }
  fatto(S, "rinascita", 9, { nuovo: n.nome, leader: n.leader, perche: x.perche, anni: x.anni }); nota(S, `Torna un nome della storia: ${n.nome}.`); S.coda.push({ t: "avviso", titolo: "Torna un simbolo della storia", testo: `${n.nome} si ripresenta: ${x.perche}. ${x.storia}` });
}
/** Un partito esce di scena: con lui cadono gli emendamenti e le richieste che aveva lasciato aperti. */
export function togli(S: Stato, id: string) {
  delete S.partiti[id];
  for (const it of S.iter) if (it.emendamento?.partito == id) { it.emendamento = undefined; S.coda = S.coda.filter((m) => m.t != "emendamento" || m.legge != it.legge); }
  S.coda = S.coda.filter((m) => m.t != "crisi" || m.partito != id);
}
function sciogliePerLegge(S: Stato, p: Partito) {
  const erede = Object.values(S.partiti).filter((x) => x != p).sort((a, b) => distanza(a.pos, p.pos) - distanza(b.pos, p.pos))[0]!; erede.base += p.base * 0.5; erede.camera += p.camera; erede.senato += p.senato; togli(S, p.id); if (S.governo.partiti.includes(p.id)) { S.governo.partiti = S.governo.partiti.filter((x) => x != p.id); if (!S.governo.partiti.length) S.governo.partiti = [erede.id]; }
  for (const a in S.ministri) if (S.ministri[a as Area]!.partito == p.id) { const c = candidatiMinistro(S, a as Area).find((x) => x.adatto && x.partito != p.id); if (c) S.ministri[a as Area] = c; }
  spingi(S, "polar", 4); spingi(S, "rabbia", 3); fatto(S, "sciolto_legge", 9, { p: p.nome, erede: erede.nome }); nota(S, `${p.nome} è sciolto: per i giudici ricostituiva il partito fascista.`); if (S.governo.partiti.length && !haMaggioranza(S)) cade(S, "Lo scioglimento di un partito toglie i numeri alla maggioranza.");
}
export function crea(S: Stato, nome: string, pos: Partito["pos"], base: number, x: Partial<Partito>): Partito {
  const id = x.id ?? "n" + S.mese + Math.floor(caso(S) * 90 + 10), n: Partito = { id, nome, sigla: nome.split(" ").filter((w) => w.length > 2).map((w) => w[0]!.toUpperCase()).join("").slice(0, 3) || nome.slice(0, 3), colore: COLORI_NUOVI[Object.keys(S.partiti).length % COLORI_NUOVI.length]!, pos, polo: null, antisistema: false, temi: ["fiducia", "salari", "uffici"], aree: [1, 1, 1], idea: { corrente: "Civismo", vuole: [], mai: [], maiCon: [], ala: ["Moderati", 0.3, { e: 1 }], vive: {} }, leader: "", spinta: 0.12, unita: 74, fiducia: 45, camera: 0, senato: 0, base, nato: S.mese, ...x };
  /* due partiti non possono avere la stessa sigla */
  if (Object.values(S.partiti).some((p) => p.sigla == n.sigla)) n.sigla = nome.replace(/[^A-Za-zÀ-ù ]/g, "").split(" ").filter((w) => w.length > 2).map((w, i) => (i ? w[0]!.toUpperCase() : w.slice(0, 2))).join("").slice(0, 4);
  n.leader = nuovoLeader(S, n); S.partiti[id] = n; return n;
}
const nomeLibero = (S: Stato, k: keyof typeof NUOVI) => NUOVI[k].filter((n) => !Object.values(S.partiti).some((p) => p.nome == n) && !S.usati["nome:" + n])[0];
export function scinde(S: Stato, p: Partito, x?: { quota: number; capo: string; assi: Assi; nome: string }, perche = "due idee diverse di partito") {
  const teso = S.correnti.polar > 52, d = x ? versoDi(p, x.assi) : p.pos.s > 2 ? (teso || caso(S) < 0.5 ? "destra" : "centro") : p.pos.e < 0 ? (teso || caso(S) < 0.5 ? "sinistra" : "centro") : "centro", nome = nomeLibero(S, d) ?? x?.nome; if (!nome) return;
  S.usati["nome:" + nome] = 1; const quota = x?.quota ?? 0.14 + caso(S) * 0.14, dir = x ? x.assi : d == "sinistra" ? { e: -4, s: -2, d: -2 } : d == "destra" ? { u: -4, s: 2.5 } : { e: 3, u: 2 };
  const pos = { ...p.pos }; for (const a in dir) pos[a as Asse] = tra(pos[a as Asse] + (dir as unknown as Record<string, number>)[a]!, -10, 10);
  const n = crea(S, nome, pos, p.base * quota, { idea: { ...structuredClone(p.idea), corrente: d == "centro" ? "Riformismo" : p.idea.corrente + ", ala radicale", maiCon: d == "centro" ? [] : [...p.idea.maiCon], mai: d == "centro" ? p.idea.mai.slice(0, 3) : [...p.idea.mai] }, temi: [...p.temi], aree: [...p.aree], antisistema: p.antisistema, camera: Math.round(p.camera * quota), senato: Math.round(p.senato * quota), fiducia: Math.max(15, p.fiducia - 18), spinta: p.spinta + 0.15 }); if (x) n.leader = x.capo;
  p.base *= 1 - quota; p.camera -= n.camera; p.senato -= n.senato; p.unita = tra(p.unita + 22, 20, 90);
  fatto(S, "scissione", 9, { p: p.nome, nuovo: n.nome, leader: n.leader, n: n.camera, perche }); nota(S, `Scissione in ${p.nome}: nasce ${n.nome}. Il motivo: ${perche}.`);
  if (S.governo.partiti.includes(p.id) && !S.governo.minoranza && !haMaggioranza(S)) { if (S.ruolo == "governo" && n.fiducia > 40 && haMaggioranza(S, [...S.governo.partiti, n.id])) S.governo.partiti.push(n.id); else cade(S, `La scissione in ${p.nome} toglie i numeri alla maggioranza.`); }
}
/** Da che parte va chi se ne va: conta la direzione delle sue idee rispetto al partito. */
const versoDi = (p: Partito, a: Assi) => { const v = (a.s ?? 0) + (a.e ?? 0) * 0.8 - (a.u ?? 0) * 0.5; return p.pos.s > 0 ? (v > 0 ? "destra" : "centro") : v < 0 ? "sinistra" : "centro"; };
/** Un partito nuovo prende idee, elettori e linee rosse dalla corrente che lo ha generato. */
export function nasceDa(S: Stato, c: Culla) {
  const nome = c.nomi.find((n) => !S.usati["nome:" + n]); if (!nome) return; S.usati["nome:" + nome] = 1; S.usati["culla:" + c.nodo] = S.mese;
  const pos = { ...c.pos }; for (const a in pos) pos[a as Asse] = tra(pos[a as Asse] + campana(S) * 0.8, -10, 10);
  const lontani = Object.values(S.partiti).filter((p) => distanza(p.pos, pos) > 6).map((p) => p.id);
  const n = crea(S, nome, pos, 1.4 + caso(S) * 2.2 + Math.max(0, scarto(S, c.nodo)) * 0.06, { antisistema: c.anti, spinta: 0.2, fiducia: S.ruolo == "governo" ? 18 : 35, temi: Object.keys(VOCI).sort((a, b) => S.voci[a as Voce] - S.abitudine[a as Voce] - (S.voci[b as Voce] - S.abitudine[b as Voce])).slice(0, 3) as Voce[],
    idea: { corrente: c.corrente, vuole: c.vuole, mai: c.mai, maiCon: lontani, ala: ["Pragmatici", 0.25, { e: pos.e > 0 ? -2 : 2 }], vive: c.vive } });
  fatto(S, "nascita", 9, { nuovo: n.nome, leader: n.leader, idea: c.corrente.toLowerCase(), perche: c.perche }); nota(S, `Nasce ${n.nome}: ${c.perche}.`);
}

/* ---------- Azioni di chi gioca ---------- */
export interface Azione { id: string; nome: string; cosa: string; tipo: "leggi" | "urgenza" | "incontri" | "libera"; no?: string }
export function azioniAlleato(S: Stato, p: Partito): Azione[] {
  const dentro = S.governo.partiti.includes(p.id) && S.ruolo == "governo", io = S.partiti[S.io.partito]!;
  const veto = Object.values(S.partiti).find((x) => x != io && x != p && io.polo && x.polo == io.polo && incompatibili(S, x.id, p.id));
  const l: Azione[] = [{ id: "vertice", nome: "Fai un vertice", cosa: `Fiducia +${Math.round(tra(8 - distanza(p.pos, io.pos) * 0.6, 2, 7))}.`, tipo: "incontri", no: S.usati["vertice:" + p.id] && S.mese - S.usati["vertice:" + p.id]! < 3 ? "Vi siete visti da poco" : undefined }];
  /* chi corre da solo può chiedere posto in una coalizione che esiste già: si tratta con chi la guida */
  const ostili = muriDi(S, p), delPolo = Object.values(S.partiti).filter((x) => io.polo && x.polo == io.polo), voto = delPolo.length > 1 && p.polo != io.polo ? votoIngresso(S, p) : undefined, via = votoUscita(S, p); l.push(...mosseLista(S, p), ...mosseIntesa(S, p));
  const C = p.polo && p.polo != io.polo && !dentro && capofila(S, p.polo) == p && p.base > io.base ? Object.values(S.partiti).filter((x) => x.polo == p.polo && x != p) : undefined, muri = C?.filter((x) => incompatibili(S, x.id, io.id)) ?? [], serve = 45 + Math.min(3, muri.length) * 5;
  if (C && !(io.polo && Object.values(S.partiti).some((x) => x != io && x.polo == io.polo))) l.push({ id: "aderisci", nome: "Chiedi di entrare nella sua coalizione", cosa: `Alle elezioni correrai con ${[p, ...C].map((x) => x.nome).join(", ").replace(/, ([^,]*)$/, " e $1")}. Potrai chiedere le primarie. ${muri.length ? `${muri.map((x) => x.nome).join(" e ")} ${muri.length > 1 ? "si oppongono" : "si oppone"}: serve più fiducia, e il prezzo sarà più alto. ` : ""}Una parte dei tuoi elettori non capirà: unità −${6 + muri.length * 3}.`, tipo: "incontri", no: incompatibili(S, io.id, p.id) ? "Le idee sono troppo lontane" : S.scadenza - S.mese < 1 ? "È troppo tardi" : p.fiducia < serve ? `Serve un rapporto di ${serve}, ora è ${Math.round(p.fiducia)}` : undefined });
  if (dentro) l.push({ id: "caccia", nome: "Mettilo fuori dal governo", cosa: haMaggioranza(S, S.governo.partiti.filter((x) => x != p.id)) ? "Hai i numeri anche senza." : "Senza i suoi voti il governo cade.", tipo: "incontri" });
  else {
    if (S.ruolo == "governo") l.push({ id: "entra", nome: "Invitalo nella maggioranza", cosa: "Porta i suoi voti, chiede ministeri. Gli alleati lontani da lui si irritano.", tipo: "incontri", no: p.camera < 1 ? "Non ha deputati" : S.governo.partiti.some((x) => incompatibili(S, x, p.id)) ? "Un tuo alleato metterebbe il veto" : p.fiducia < 50 ? `Serve un rapporto di 50, ora è ${Math.round(p.fiducia)}` : undefined });
    if (p.polo != io.polo || !io.polo) l.push({ id: "coalizione", nome: io.polo && delPolo.length > 1 ? "Invitalo nella coalizione" : "Proponi una coalizione", cosa: "Un progetto comune: programma, guida e regole, prima e dopo il voto." + (voto ? ` ${voto.testo}.` : "") + (p.antisistema && !io.antisistema ? " È una forza antisistema: porta voti, ma allontana una parte dei moderati." : "") + (ostili.length ? ` Dovrebbe stare con ${ostili.map((x) => x.nome).join(", ").replace(/, ([^,]*)$/, " e $1")}, lontani dalle sue idee: chiede un rapporto molto più solido, e una parte dei suoi elettori non lo seguirà.` : veto ? ` ${veto.nome} non lo sopporta: potrebbe andarsene.` : ""), tipo: "incontri", no: incompatibili(S, io.id, p.id) ? "Le idee sono troppo lontane" : p.fiducia < 48 + ostili.length * 8 ? `Serve un rapporto di ${48 + ostili.length * 8}, ora è ${Math.round(p.fiducia)}` : voto && !voto.passa ? `La coalizione dice no. ${voto.testo}` : undefined });
    else if (capofila(S, io.polo) == p && p.base > io.base) l.push({ id: "lascia", nome: "Esci dalla sua coalizione", cosa: `Alle elezioni correrai per conto tuo. I vecchi alleati: fiducia −12. Da soli serve il 3% per entrare in Parlamento.`, tipo: "libera", no: S.scadenza - S.mese < 1 ? "È troppo tardi" : undefined });
    else l.push({ id: "rompi", nome: "Chiedi che esca dalla coalizione", cosa: `Decidono tutti. ${via.testo}. Se passa, alle elezioni correrà da solo.`, tipo: "libera", no: via.passa ? undefined : `La coalizione dice no. ${via.testo}` });
  }
  return l;
}
/** Chi, nella tua coalizione, è troppo lontano da un partito che vorresti portare dentro. I più pesanti, al massimo tre. */
const muriDi = (S: Stato, p: Partito): Partito[] => { const io = S.partiti[S.io.partito]!; return io.polo && p.polo != io.polo ? Object.values(S.partiti).filter((x) => x != io && x != p && x.polo == io.polo && x.base > 1.5 && incompatibili(S, x.id, p.id)).sort((a, b) => b.base - a.base).slice(0, 3) : []; };
/** Il partito più grande di una coalizione. */
export const capofila = (S: Stato, polo: string): Partito | undefined => Object.values(S.partiti).filter((x) => x.polo == polo).sort((a, b) => b.base - a.base)[0];
/** `gratis`: la risposta a un ultimatum non passa dall'agenda. */
export function agisciAlleato(S: Stato, id: string, az: string, gratis = false): string {
  const p = S.partiti[id]!, a = azioniAlleato(S, p).find((x) => x.id == az), io = S.partiti[S.io.partito]!; if (!a || a.no) return ""; const resa = gratis || a.tipo == "libera" ? 1 : usa(S, a.tipo); if (!resa) return "";
  if (az == "vertice") { const v = tra(8 - distanza(p.pos, io.pos) * 0.6, 2, 7) * resa; p.fiducia = tra(p.fiducia + v, 0, 98); S.usati["vertice:" + id] = S.mese; return `Il rapporto con ${p.nome} sale di ${Math.round(v)} punti.`; }
  if (az == "caccia") { esce(S, id); p.fiducia = 10; return `${p.nome} è fuori dal governo.`; }
  if (az == "entra") {
    S.governo.partiti.push(id); p.polo = io.polo; for (const x of S.governo.partiti) if (x != id && x != S.io.partito) S.partiti[x]!.fiducia -= Math.max(0, distanza(S.partiti[x]!.pos, p.pos) - 3) * 3;
    fatto(S, "ingresso", 8, { p: p.nome, leader: p.leader }); nota(S, `${p.nome} entra nella maggioranza.`); ricordaTutti(S, -1.2, "Una maggioranza diversa da quella votata"); return `${p.nome} entra nella maggioranza e aspetta i suoi ministeri.`;
  }
  if (az == "coalizione") { const muri = muriDi(S, p).length; p.spinta -= muri * 0.14; io.spinta -= muri * 0.012; p.unita = tra(p.unita - muri * 5, 20, 96); if (!io.polo) io.polo = "polo:" + io.id; p.polo = io.polo; for (const x of Object.values(S.partiti)) if (x.polo == io.polo && x.id != id && x.id != io.id) { x.fiducia -= Math.max(0, distanza(x.pos, p.pos) - 3) * 2.5; if (x.fiducia < 18) { x.polo = null; fatto(S, "addio_polo", 6, { p: x.nome, altro: p.nome }); } } fatto(S, "alleanza", 6, { p: p.nome, io: io.nome }); return `${p.nome} è nella coalizione. Ora si può scrivere un programma comune.`; }
  if (az == "aderisci") { const n = Object.values(S.partiti).filter((x) => x.polo == p.polo && incompatibili(S, x.id, io.id)); io.polo = p.polo; S.usati["adesione:" + io.id] = S.mese; io.unita = tra(io.unita - 6 - n.length * 3, 20, 96); io.spinta -= 0.02 + n.length * 0.01; for (const x of n) x.fiducia = tra(x.fiducia - 5, 2, 98); for (const x of Object.values(S.partiti)) if (x.polo == io.polo && x != io) x.fiducia = tra(x.fiducia - Math.max(0, distanza(x.pos, io.pos) - 3) * 2, 2, 98); fatto(S, "alleanza", 6, { p: p.nome, io: io.nome }); return `Siete nella stessa coalizione. Adesso si può discutere anche di chi la guida.`; }
  if (az == "lista") return entraInLista(S, p); if (az == "nolista") return esceDallaLista(S, p); if (az == "intesa") return proponiIntesa(S, p); if (az == "nointesa") return rompeIntesa(S, p);
  if (az == "rompi") { p.polo = null; p.fiducia -= 20; return `${p.nome} correrà da solo.`; }
  return "";
}

/* ---------- Opposizione ---------- */
export function mosse(S: Stato): Azione[] {
  const gia = (k: string, n: number) => (S.usati[k] !== undefined && S.mese - S.usati[k]! < n ? `Di nuovo tra ${n - (S.mese - S.usati[k]!)} mesi` : undefined);
  const peggio = (Object.keys(VOCI) as Voce[]).sort((a, b) => S.voci[a] - S.abitudine[a] - (S.voci[b] - S.abitudine[b]))[0]!;
  if (S.ordine && S.ordine.livello == 0) return [
    { id: "clandestina", nome: "Tieni viva la rete clandestina", cosa: "Case sicure, fogli stampati di notte, messaggi a mano. La resistenza cresce poco, ma non si spegne.", tipo: "incontri", no: gia("clandestina", 2) },
    { id: "fronte", nome: "Costruisci un fronte di tutte le opposizioni", cosa: "Cattolici, socialisti, liberali, comunisti contrari al regime: nella storia ha funzionato quando nessuno chiedeva la tessera.", tipo: "incontri", no: gia("fronte", 12) },
    { id: "estero", nome: "Porta il caso all’estero", cosa: "Parlamenti e giornali stranieri. Vale quanto valgono i vicini ancora liberi.", tipo: "incontri", no: gia("estero", 8) },
    { id: "sciopero", nome: "Lancia uno sciopero generale", cosa: "È l’arma più forte e la più pericolosa. Un Paese che non è già stanco resta al lavoro.", tipo: "incontri", no: gia("sciopero", 14) },
  ];
  const minaccia = S.ordine && (S.ordine.livello < 3 || S.iter.some((i) => LEGGI[i.legge]!.svolta) || S.vigore.some((v) => LEGGI[v.legge]!.svolta));
  return ([
    { id: "piazza", nome: "Porta il tema in piazza", cosa: `Oggi il punto debole del governo è: ${VOCI[peggio].nome.toLowerCase()}. Se la gente non sente il problema, la piazza resta vuota.`, tipo: "incontri", no: gia("piazza", 4) },
    { id: "proposta", nome: "Presenta una proposta alternativa", cosa: "Scegli una legge dal catalogo: entra nel programma. Al governo la dovrai mantenere.", tipo: "leggi", no: gia("proposta", 3) ?? (S.programma.length > 5 ? "Il programma ha già sei proposte" : undefined) },
    { id: "sfiducia", nome: "Mozione di sfiducia", cosa: "Se la maggioranza è spaccata il governo cade. Se fallisce, lo rafforzi.", tipo: "leggi", no: camereSciolte(S) ? "Le Camere sono sciolte" : gia("sfiducia", 9) },
    ...(minaccia ? [{ id: "difendi", nome: "Difendi le istituzioni", cosa: "Costituzionalisti, piazze, alleati insoliti. Rafforza le garanzie e rallenta le leggi che le toccano.", tipo: "incontri", no: gia("difendi", 4) }] : []),
    { id: "territori", nome: "Gira i territori", cosa: "Rafforza il partito e la tua guida. Un circolo alla volta.", tipo: "incontri", no: gia("territori", 3) },
  ] as (Azione | undefined)[]).filter((x) => x != null);
}
export function giocaMossa(S: Stato, id: string, arg?: string): string {
  const a = mosse(S).find((x) => x.id == id); if (!a || a.no) return ""; const resa = a.tipo == "libera" ? 1 : usa(S, a.tipo); if (!resa) return ""; S.usati[id] = S.mese;
  const io = S.partiti[S.io.partito]!;
  if (id == "difendi") { for (const k of ["giudici", "parola", "camere", "piazza"] as const) spingiOrdine(S, k, 4); for (const i of S.iter) if (LEGGI[i.legge]!.svolta && i.autore != "io") { i.ostacoli++; i.mesi -= 1; } io.spinta += 0.02; return "La piazza è mista: bandiere che non si vedevano insieme da anni."; }
  if (["clandestina", "fronte", "estero", "sciopero"].includes(id)) { const o = ordineDi(S), stanco = Math.max(0, 48 - consenso(S)), v = id == "clandestina" ? 3 : id == "fronte" ? 9 : id == "estero" ? 3 + ["ger", "fra", "gbr", "spa", "pol"].filter((k) => (S.regimi?.[k]?.l ?? 3) >= 2).length : 4 + stanco * 0.7; o.resistenza = tra(o.resistenza + v, 0, 100);
    if (caso(S) < (id == "sciopero" ? 0.4 : 0.15)) { S.io.leadership = tra(S.io.leadership - 6, 3, 97); io.unita = tra(io.unita - 5, 20, 96); return "La resistenza cresce, ma nella notte arrivano gli arresti."; } S.io.leadership = tra(S.io.leadership + 3, 3, 97); return "Un passo avanti. Nessun giornale ne parla, tutti lo sanno."; }
  if (id == "piazza") {
    const k = (Object.keys(VOCI) as Voce[]).sort((x, y) => S.voci[x] - S.abitudine[x] - (S.voci[y] - S.abitudine[y]))[0]!, d = S.abitudine[k] - S.voci[k], mio = io.temi.includes(k) ? 1.4 : 1;
    if (d > 0.8 || S.voci[k] < 38) { io.spinta += (0.012 + d * 0.003) * mio * resa; for (const g in GRUPPI) if (GRUPPI[g as Gruppo].guarda[k]) ricorda(S, g as Gruppo, -3.2 * mio, "La protesta su " + VOCI[k].nome.toLowerCase()); spingi(S, "polar", 2); fatto(S, "piazza_ok", 7, { io: io.nome, tema: VOCI[k].nome.toLowerCase() }); return "La piazza è piena: il problema è sentito e il governo perde consensi."; }
    io.spinta -= 0.01; fatto(S, "piazza_ko", 5, { io: io.nome, tema: VOCI[k].nome.toLowerCase() }); return "Piazza mezza vuota: su questo tema il Paese non sta peggio di prima.";
  }
  if (id == "proposta" && arg && !S.programma.includes(arg)) { S.programma.push(arg); const L = LEGGI[arg]!; let t = 0; for (const g in L.gruppi) t += L.gruppi[g as Gruppo]! * GRUPPI[g as Gruppo].peso; io.spinta += tra(0.004 + t * 0.006, -0.01, 0.02); fatto(S, "proposta", 5, { io: io.nome, legge: L.nome }); return `«${L.nome}» entra nel tuo programma.`; }
  if (id == "territori") { io.spinta += 0.005 * resa; S.io.leadership = tra(S.io.leadership + 3.5 * resa, 0, 100); io.unita = tra(io.unita + 5 * resa, 0, 96); return "Assemblee piene e nuovi iscritti: il partito è più unito."; }
  return "";
}
/** Giudizio complessivo del progetto personale su una voce: quanta strada è stata fatta. */
export const resaLeggi = (S: Stato) => somma(S.vigore.filter((v) => v.autore == "io").map(peso));
