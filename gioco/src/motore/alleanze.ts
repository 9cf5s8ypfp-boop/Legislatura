/* Quanto conta ognuno tra alleati. Un'alleanza elettorale è un patto per il voto; una coalizione è un progetto con programma, guida e regole.
   Chi porta più voti decide di più: chi ne porta pochi chiede una cosa precisa, dice sì o no a un nome e sceglie se entrare. */
import { garaDi } from "./primarie";
import { LEGGI } from "../contenuti/leggi";
import { MINISTERI, VOCI } from "../contenuti/paese";
import { EREDI, NATI, PERSONE } from "../contenuti/persone";
import { caso, somma, tra } from "./caso";
import { contro, muovi } from "./contro";
import { giura } from "./ministri";
import { accordo, consenso, distanza, haMaggioranza } from "./parlamento";
import { peso, portano, sporca } from "./peso";
import { anno, candidatiMinistro, coalizioneVincente, cognome, fatto, incompatibili, insedia, intesaPossibile, ministeriDi, nota } from "./politica";
import type { Area, Partito, Stato } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const, io_ = (S: Stato) => S.partiti[S.io.partito]!;
const lista = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");

/* ---------- Le decisioni comuni ---------- */
/** I voti che ognuno ha portato alle ultime elezioni; chi è nato dopo vale quanto i suoi elettori di oggi. */
export const votiPortati = (S: Stato, p: Partito) => S.ultime?.voti[p.id] ?? p.base;
export interface Conta { si: number; passa: boolean; contrari: Partito[]; testo: string }
/** Chi gioca propone, gli alleati votano: ognuno pesa per i voti che porta. Serve più della metà. */
export function conta(S: Stato, chi: Partito[], gradisce: (p: Partito) => number): Conta {
  const tot = somma(chi.map((p) => votiPortati(S, p))) || 1, contrari = chi.filter((p) => p.id != S.io.partito && gradisce(p) < 0), si = 100 - (somma(contrari.map((p) => votiPortati(S, p))) / tot) * 100, passa = si > 50;
  return { si, passa, contrari, testo: `${contrari.length ? `${lista(contrari.map((p) => p.nome))} ${contrari.length > 1 ? "votano" : "vota"} no` : "Tutti d’accordo"}: a favore il ${Math.round(si)}% dei voti della coalizione` };
}
const delPolo = (S: Stato) => { const io = io_(S); return Object.values(S.partiti).filter((p) => p == io || (io.polo && p.polo == io.polo)); };
export const votoIngresso = (S: Stato, nuovo: Partito) => conta(S, delPolo(S), (p) => 4.6 - distanza(p.pos, nuovo.pos) + (p.fiducia - 50) * 0.04 - (incompatibili(S, p.id, nuovo.id) ? 3 : 0));
export const votoUscita = (S: Stato, chi: Partito) => conta(S, delPolo(S), (p) => (p == chi ? -9 : distanza(p.pos, chi.pos) - 4.2 + (p.fiducia - 50) * 0.04 + (incompatibili(S, p.id, chi.id) ? 3 : 0)));

/* ---------- Chi va a Palazzo Chigi ---------- */
export interface Nome { nome: string; p?: string; tipo: "guida" | "ricambio" | "alleato" | "figura" }
/** I governi di quella persona finiti prima del tempo, negli ultimi sei anni. Quelli chiusi dal voto non contano. */
export const caduti = (S: Stato, nome: string) => S.governi.filter((g) => g.dal >= -8 && g.nome.startsWith(cognome(nome) + " ") && !g.voto && g.al != S.inizioLeg && S.mese - g.al < 72).length;
/** Che cosa pensa un partito di quel nome, con i motivi. Sotto 40 dice no, tra 40 e 52 potrebbe seguire chi dice no. */
export function parere(S: Stato, p: Partito, c: Nome): { v: number; motivi: { testo: string; v: number }[] } {
  const m: { testo: string; v: number }[] = [], suo = c.p ? S.partiti[c.p] : undefined, n = caduti(S, c.nome);
  if (suo == p) m.push({ testo: "È il nome del suo partito", v: c.tipo == "ricambio" ? 26 : 34 });
  else if (suo) { const d = distanza(p.pos, suo.pos); m.push(d > 2.6 ? { testo: "Le idee sono lontane", v: -(d - 2.6) * 3.4 } : { testo: "Le idee sono vicine", v: 4 }); if (p.idea.maiCon.includes(suo.id)) m.push({ testo: `Ha promesso di non governare con ${suo.nome}`, v: -16 }); }
  if (n) m.push({ testo: n > 1 ? `${n} governi caduti prima del tempo` : "Un governo caduto prima del tempo", v: -Math.min(24, 4 + n * 8) });
  if (S.governo.premier == c.nome && !S.governo.tecnico) { const k = consenso(S); if (k < 40) m.push({ testo: "Il governo uscente è impopolare", v: -Math.min(12, (40 - k) * 0.9) }); else if (k > 50) m.push({ testo: "Il governo uscente è apprezzato", v: Math.min(12, (k - 50) * 0.8) }); }
  if (S.contro?.primarie?.chi == c.nome && S.legislatura - S.contro.primarie.leg <= 1) m.push({ testo: "Ha vinto le primarie", v: 18 });
  if (c.tipo == "guida" && suo != p && suo && p.camera > suo.camera * 0.5) m.push({ testo: "Vorrebbe Palazzo Chigi per sé", v: -5 });
  if (c.tipo == "ricambio" && suo != p) m.push({ testo: "È una pagina nuova", v: 6 }); if (c.tipo == "alleato" && suo != p && suo && p.camera > suo.camera) m.push({ testo: "Guida un partito con meno voti", v: -9 }); if (c.tipo == "figura") m.push({ testo: "Non appartiene a nessun partito", v: 5 });
  return { v: tra(54 + somma(m.map((x) => x.v)), 2, 98), motivi: m.filter((x) => Math.abs(x.v) >= 2).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) };
}
/** Una persona stimata da più partiti, quando i leader non si accettano fra loro. */
function figura(S: Stato): Nome | undefined { const l = (PERSONE.tec ?? []).filter((x) => x.aree.includes("conti") && anno(S) - (NATI[x.nome] ?? 1965) < 76 && !S.governi.some((g) => g.nome.startsWith(cognome(x.nome) + " ")) && x.nome != S.governo.premier); const x = l[S.inizioLeg % Math.max(1, l.length) < 0 ? 0 : S.inizioLeg % Math.max(1, l.length)]; return x && { nome: x.nome, tipo: "figura" }; }
/** A chi tocca per primo: al partito più grande della coalizione che porta più eletti, o a chi ne ha vinto le primarie. Può essere chi gioca. */
export function capoDi(S: Stato, v: string[]): Partito {
  const io = io_(S), l = v.map((x) => S.partiti[x]!), n = (p: Partito) => (p.polo ? somma(l.filter((x) => x.polo == p.polo).map((x) => x.camera)) : p.camera), prima = Math.max(...l.map(n)), casa = l.filter((p) => n(p) == prima), g = garaDi(S, casa[0]?.polo);
  if (g && (g.polo || casa.includes(io))) { if (g.vinte) return io; const p = casa.find((x) => x.leader == g.chi); if (p) return p; }
  return casa.sort((a, b) => b.camera - a.camera || +(b == io) - +(a == io))[0]!;
}
/** Chi guida quando chi gioca ha lasciato il passo, o non toccava a lui. */
function primoDi(S: Stato, v: string[]): Partito { const c = capoDi(S, v); return c.id != S.io.partito ? c : (v.filter((x) => x != S.io.partito).map((x) => S.partiti[x]!).sort((a, b) => b.camera - a.camera)[0] ?? c); /* chi ha vinto da solo non ha nessun altro a cui lasciare la guida */ }
export function nomiPossibili(S: Stato, v: string[]): Nome[] {
  const primo = primoDi(S, v), o: Nome[] = [{ nome: primo.leader, p: primo.id, tipo: "guida" }]; if (S.regole.includes("premierato")) return o;
  const capi = new Set(Object.values(S.partiti).map((x) => x.leader)), e = (EREDI[primo.id] ?? []).find((n) => !capi.has(n) && !S.usati["ex:" + n] && anno(S) - (NATI[n] ?? 1974) < 74 && !caduti(S, n)); if (e) o.push({ nome: e, p: primo.id, tipo: "ricambio" });
  const s = v.map((x) => S.partiti[x]!).filter((x) => x != primo && x.id != S.io.partito && x.camera > primo.camera * 0.45).sort((a, b) => b.camera - a.camera)[0]; if (s) o.push({ nome: s.leader, p: s.id, tipo: "alleato" });
  const f = figura(S); if (f) o.push(f); return o;
}
/** Il nome che arriva davvero al tavolo: cade prima quello che gli alleati indispensabili non accettano. */
export function nomeSulTavolo(S: Stato, v: string[]): { c: Nome; ultimo: boolean; scartati: { nome: string; chi: string[] }[] } {
  const l = nomiPossibili(S, v), scartati: { nome: string; chi: string[] }[] = [], gia = S.tavolo?.no ?? [];
  if (S.tavolo?.passa) { const c = l.find((x) => x.nome == S.tavolo!.passa); if (c) return { c, ultimo: true, scartati }; }
  for (let i = 0; i < l.length; i++) {
    const c = l[i]!, ultimo = i == l.length - 1; if (gia.includes(c.nome) && !ultimo) continue; const no = v.filter((id) => id != S.io.partito && parere(S, S.partiti[id]!, c).v < 40);
    if (ultimo || !no.length || haMaggioranza(S, v.filter((id) => !no.includes(id)))) return { c, ultimo, scartati }; scartati.push({ nome: c.nome, chi: no });
  }
  return { c: l[0]!, ultimo: true, scartati };
}

/* ---------- Il tavolo di chi non guida ---------- */
export type Come = "ministri" | "appoggio" | "opposizione";
export type Chiesta = { t: "legge"; id: string } | { t: "riserva"; id: string } | { t: "ministero"; id: Area };
export interface TavoloAltrui { v: string[]; primo: Partito; c: Nome; ultimo: boolean; scartati: { nome: string; chi: string[] }[]; pareri: { p: Partito; v: number; motivi: { testo: string; v: number }[] }[]; /** parte dei deputati della maggioranza che sono tuoi, da 0 a 1 */ quota: number; servi: boolean; /** quante cose puoi ancora chiedere */ restano: number }
/** La maggioranza che nasce senza chi gioca alla guida, ma con i suoi eletti dentro. Niente se il primo partito è il suo, o se nessuno lo cerca. */
export function tavoloAltrui(S: Stato): TavoloAltrui | null {
  const io = io_(S), v = coalizioneVincente(S) ?? intesaPossibile(S)?.partiti; if (!v || !v.includes(io.id) || v.length < 2) return null;
  const primo = primoDi(S, v); if (!S.tavolo?.chiesto && capoDi(S, v) == io) return null;
  const n = nomeSulTavolo(S, v), quota = io.camera / Math.max(1, somma(v.map((x) => S.partiti[x]!.camera)));
  return { v, primo, ...n, pareri: v.filter((x) => x != io.id).map((x) => ({ p: S.partiti[x]!, ...parere(S, S.partiti[x]!, n.c) })).sort((a, b) => b.p.camera - a.p.camera), quota, servi: !haMaggioranza(S, v.filter((x) => x != io.id)), restano: S.tavolo?.passa ? 0 : Math.max(0, (quota < 0.1 ? 1 : quota < 0.25 ? 2 : 3) - (S.tavolo?.usate ?? 0)) };
}
/** Quanto è probabile che un alleato dica no insieme a te. */
const segue = (p: Partito, v: number) => (v < 40 ? 1 : v < 52 ? tra(0.15 + ((52 - v) / 12) * 0.7 + (p.fiducia - 50) * 0.006, 0.05, 0.95) : 0);
export const chiSegue = (T: TavoloAltrui) => T.pareri.filter((x) => x.p != T.primo && segue(x.p, x.v) > 0.45).map((x) => x.p);
function riesceNo(S: Stato, T: TavoloAltrui, con: Partito[]): number {
  const fuori = [S.io.partito, ...con.map((p) => p.id)], serve = !haMaggioranza(S, T.v.filter((x) => !fuori.includes(x))), q = somma(fuori.map((x) => S.partiti[x]!.camera)) / Math.max(1, somma(T.v.map((x) => S.partiti[x]!.camera)));
  return tra((serve ? 0.7 + con.length * 0.06 : q * 1.25 - 0.06 + con.length * 0.04) + (60 - T.primo.unita) * 0.004 + caduti(S, T.c.nome) * 0.03, 0.02, 0.94);
}
/** Tutti i modi in cui gli alleati possono schierarsi, ognuno con il suo peso. */
export function probNo(S: Stato, T: TavoloAltrui): number {
  const forse = T.pareri.filter((x) => x.p != T.primo && segue(x.p, x.v) > 0).slice(0, 7); let t = 0;
  for (let m = 0; m < 1 << forse.length; m++) t += forse.reduce((a, x, i) => a * (m & (1 << i) ? segue(x.p, x.v) : 1 - segue(x.p, x.v)), 1) * riesceNo(S, T, forse.filter((_, i) => m & (1 << i)).map((x) => x.p)); return t;
}
/** «Sì al governo, no a quel nome.» Se sei solo, il nome passa e il conto arriva a te. */
export function diNo(S: Stato): string {
  const T = tavoloAltrui(S), io = io_(S); if (!T || T.ultimo || S.tavolo?.passa) return ""; const con = T.pareri.filter((x) => x.p != T.primo && caso(S) < segue(x.p, x.v)).map((x) => x.p), t = (S.tavolo ??= { no: [], usate: 0 });
  if (caso(S) < riesceNo(S, T, con)) {
    t.no.push(T.c.nome); t.usate++; T.primo.fiducia = tra(T.primo.fiducia - 8, 2, 98); T.primo.unita = tra(T.primo.unita - 3, 20, 96); for (const p of con) p.fiducia = tra(p.fiducia + 4, 2, 98); S.io.leadership = tra(S.io.leadership + 3, 3, 97); const dopo = nomeSulTavolo(S, T.v).c.nome;
    fatto(S, "veto_ok", 9, { no: T.c.nome, nuovo: dopo, io: io.leader, p: T.primo.nome, con: con.length ? lista(con.map((x) => x.nome)) : "nessun altro" }); nota(S, `${T.c.nome} non sarà a Palazzo Chigi: il tavolo passa a ${dopo}.`); return `${con.length ? `${lista(con.map((x) => x.nome))} ${con.length > 1 ? "dicono" : "dice"} no con te` : "I tuoi voti servono, e lo sanno"}. ${T.c.nome} fa un passo indietro: ora si discute di ${dopo}.`;
  }
  t.passa = T.c.nome; t.solo = !con.length; for (const x of T.pareri) if (!con.includes(x.p)) x.p.fiducia = tra(x.p.fiducia - (con.length ? 5 : 9) - (x.p == T.primo ? 6 : 0), 2, 98); S.io.leadership = tra(S.io.leadership - 4, 3, 97);
  fatto(S, "veto_ko", 8, { no: T.c.nome, io: io.leader, p: io.nome }); nota(S, `Il no a ${T.c.nome} non basta.`); return `${con.length ? `${lista(con.map((x) => x.nome))} ${con.length > 1 ? "erano" : "era"} con te, ma non basta` : "Nessuno ti segue"}: ${T.c.nome} va avanti. Resta da decidere se ci starai.`;
}

/* ---------- Che cosa si può chiedere ---------- */
export function richiestePossibili(S: Stato, T: TavoloAltrui): { leggi: string[]; riserve: string[]; ministeri: Area[] } {
  const io = io_(S), libera = (l: string) => !!LEGGI[l] && !LEGGI[l].sistema && !LEGGI[l].svolta && !LEGGI[l].costituzionale && !S.vigore.some((v) => v.legge == l) && !S.iter.some((i) => i.legge == l), v = T.v.filter((x) => x != io.id).map((x) => S.partiti[x]!);
  const leggi = [...new Set([...S.programma, ...io.idea.vuole])].filter(libera).sort((a, b) => accordo(T.primo, LEGGI[b]!, piena) - accordo(T.primo, LEGGI[a]!, piena)).slice(0, 4);
  /* ciò che gli altri vorrebbero fare e i tuoi non reggerebbero */
  const riserve = Object.values(LEGGI).filter((L) => libera(L.id) && accordo(io, L, piena) < -1.2 && v.some((p) => p.idea.vuole.includes(L.id) || accordo(p, L, piena) > 1)).sort((a, b) => accordo(io, a, piena) - accordo(io, b, piena)).slice(0, 3).map((L) => L.id);
  const suo = (a: Area) => +MINISTERI.find((x) => x[0] == a)![2].some((k) => io.temi.some((t) => VOCI[t].area == k));
  const con = { ...S, governo: { ...S.governo, partiti: [io.id] }, ministri: {} } as Stato, ministeri = MINISTERI.map(([a]) => a).filter((a) => candidatiMinistro(con, a).some((x) => x.partito == io.id && x.adatto)).sort((a, b) => suo(b) - suo(a)).slice(0, 5);
  return { leggi, riserve, ministeri };
}
export function probRichiesta(S: Stato, T: TavoloAltrui, r: Chiesta): number {
  const base = 0.28 + (T.primo.fiducia - 45) * 0.007 + (T.servi ? 0.2 : 0) + T.quota * 0.9;
  if (r.t == "legge") return tra(base + 0.08 + accordo(T.primo, LEGGI[r.id]!, piena) * 0.08, 0.05, 0.88);
  if (r.t == "riserva") return tra(base + 0.18 - accordo(T.primo, LEGGI[r.id]!, piena) * 0.08, 0.05, 0.88);
  const pesante = r.id == "conti" || r.id == "sicurezza" || r.id == "difesa"; return tra(base - (pesante ? 0.28 : 0), 0.04, 0.95);
}

/* ---------- Dentro, a fianco o fuori ---------- */
/** La scelta finale. Con «opposizione» restituisce falso in `nasce` se gli altri da soli non hanno i numeri. */
export function decidiIngresso(S: Stato, come: Come, chieste: Chiesta[] = []): { testo: string; nasce: boolean } {
  const T = tavoloAltrui(S), io = io_(S); if (!T) return { testo: "", nasce: false }; const altri = T.v.filter((x) => x != io.id), solo = S.tavolo?.solo, nome = T.c.nome, L = chieste.slice(0, T.restano).map((r) => ({ r, ok: caso(S) < probRichiesta(S, T, r) }));
  if (come == "opposizione") {
    const insieme = !!io.polo && altri.some((x) => S.partiti[x]!.polo == io.polo); for (const x of altri) S.partiti[x]!.fiducia = tra(S.partiti[x]!.fiducia - (insieme ? 12 : 4), 2, 98);
    if (insieme) { io.polo = null; S.coalizione = undefined; io.spinta -= 0.03; io.unita = tra(io.unita - 4, 20, 96); } sporca(S, 8); muovi(S, 7, insieme ? -4 : 2); fatto(S, "resta_fuori", 8, { io: io.leader, p: io.nome, premier: nome });
    if (!haMaggioranza(S, altri)) return { testo: "", nasce: false }; insedia(S, altri, nome); return { testo: `Nasce il governo ${S.governo.nome}, senza di voi. Tu sei all’opposizione.`, nasce: true };
  }
  insedia(S, come == "ministri" ? T.v : altri, nome); T.primo.fiducia = tra(T.primo.fiducia + 5, 2, 98); let t = `Nasce il governo ${S.governo.nome}.`;
  if (come == "appoggio") { peso(S).appoggio = { dal: S.mese, ultima: S.mese }; contro(S).linee = {}; sporca(S, -10); muovi(S, 0, 4); fatto(S, "appoggio_nasce", 8, { io: io.leader, p: io.nome, gov: S.governo.nome }); t += " Votate la fiducia, senza ministri."; }
  for (const { r, ok } of L) {
    if (r.t == "legge") { if (ok) portano(S, r.id); t += ok ? ` «${LEGGI[r.id]!.nome}» entra nel programma e arriva in Parlamento.` : ` «${LEGGI[r.id]!.nome}» resta fuori dal programma.`; }
    else if (r.t == "riserva") { if (ok) (S.riserve ??= []).push(r.id); t += ok ? ` «${LEGGI[r.id]!.nome}» non si farà.` : ` Su «${LEGGI[r.id]!.nome}» nessuno promette nulla.`; }
    else { const n = MINISTERI.find((x) => x[0] == r.id)![1]; if (come != "ministri") continue; if (ok) prendi(S, r.id); t += ok ? ` ${n}: il ministero è vostro.` : ` ${n} va ad altri.`; }
  }
  /* chi ha detto no da solo si siede in fondo al tavolo */
  if (come == "ministri" && solo) { const a = (Object.keys(S.ministri) as Area[]).find((x) => S.ministri[x]!.partito == io.id), m = a && candidatiMinistro(S, a).filter((x) => x.partito == T.primo.id).sort((x, y) => +y.adatto - +x.adatto)[0]; if (a && m) { S.ministri[a] = m; giura(S, a, m); t += " Il tuo no è costato un posto."; } }
  if (L.length) fatto(S, "richiesta_tavolo", 6, { io: io.leader, p: io.nome, si: L.filter((x) => x.ok).length, n: L.length }); return { testo: t + (come == "ministri" ? ` ${ministeriDi(S, io.id) == 1 ? "Un ministro è" : ministeriDi(S, io.id) + " ministri sono"} del tuo partito.` : ""), nasce: true };
}
/** Un ministero chiesto e ottenuto; in cambio se ne lascia un altro, se c'è. */
function prendi(S: Stato, a: Area) {
  const io = io_(S), v = S.ministri[a]; if (v?.partito == io.id) return; const c = candidatiMinistro(S, a).filter((x) => x.partito == io.id).sort((x, y) => +y.adatto - +x.adatto)[0]; if (!c) return; const b = (Object.keys(S.ministri) as Area[]).find((x) => x != a && S.ministri[x]!.partito == io.id); S.ministri[a] = c; giura(S, a, c);
  if (b && v && v.partito != "tec") { const d = candidatiMinistro(S, b).filter((x) => x.partito == v.partito).sort((x, y) => +y.adatto - +x.adatto)[0]; if (d) { S.ministri[b] = d; giura(S, b, d); } }
}
