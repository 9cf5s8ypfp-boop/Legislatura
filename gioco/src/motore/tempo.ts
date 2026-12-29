/* Il tempo: un mese alla volta. Qui si vede l'ordine in cui si muove tutto. */
import { LEGGI } from "../contenuti/leggi";
import { PROGRAMMI } from "../contenuti/programmi";
import { garaDi } from "./primarie";
import { GRUPPI, VOCI } from "../contenuti/paese";
import { QUIRINALE } from "../contenuti/partiti";
import { campana, caso, pesca, somma, tra } from "./caso";
import { muoviConti } from "./conti";
import { blocchi, elezioni, intenzioni, MAX_LUOGHI, votoGruppo } from "./elezioni";
import { muoviGiudizi } from "./giudizio";
import { avanzaIter } from "./iter";
import { attua } from "./leggi";
import { apriMargine } from "./margine";
import { entraManovra, manovraAltrui, spinteObbligate } from "./manovra";
import { muoviMondo } from "./mondo";
import { contromosse, muoviOpposizione, versoLeUrne } from "./opposizione";
import { capoDi, caduti, decidiIngresso, tavoloAltrui, type Chiesta, type Come } from "./alleanze";
import { muoviIntese } from "./intese";
import { muoviLista, poloVoto } from "./lista";
import { consenso, distanza, haMaggioranza } from "./parlamento";
import { ricorda, accoda, cambiaLeader, coalizioneVincente, fatto, governoAltrui, governoAutomatico, governoMinoranza, governoTecnico, incompatibili, insedia, maggioranze, muoviAlleati, muoviPartiti, nota, ricordaTutti, scioglie, type Maggioranza } from "./politica";
import { conteQuirinale } from "./conte";
import { legame, muoviRete, spingi } from "./rete";
import { muoviFazioni, nomeCapo, smorza, versoGuida } from "./fazioni";
import { firma, firmera, muoviPatti, tavoli, tuttoSi, type Risposte, type Tavolo } from "./trattativa";
import { foto, racconta } from "./racconto";
import { pescaVicenda, settimane } from "./vicende";
import { giornale } from "./notizie";
import { imprevisto, sbiadisci } from "./fatica";
import { muoviOrdine, plebiscito } from "./ordine";
import { muoviDossier } from "./dossier";
import { muoviGuerre } from "./guerre";
import { muoviUffici } from "./uffici";
import { muoviPosizioni } from "./posizioni";
import { muoviTavoli } from "./tavoli";
import { muoviStrasburgo } from "./strasburgo";
import { muoviSegni } from "./segno";
import { sedetiAlTavolo } from "./alleato";
import { muoviCorda } from "./peso-alleato";
import { muoviProgramma } from "./programma";
import { muoviRiforme } from "./riforme";
import { lavoraMinistri, muoviFavori, nuovoMese } from "./agenda";
import { muoviCoalizione } from "./coalizione";
import { allOpposizione, muoviContro, pescaFuori } from "./contro";
import { muoviMovimento, segnaSconfitte } from "./movimento";
import { muoviNatura } from "./natura";
import { europeeIn, votaEuropee } from "./europee";
import { lavoriDelMese } from "./lavori";
import { muoviLinee } from "./ministri";
import { muoviSquadra } from "./squadra";
import { nelGoverno, socioMinore } from "./ruolo";
import { muoviPeso } from "./peso";
import { dividiDestra } from "./correzioni";
import { chiedeIlVoto, dopoCongresso, eSfida, muoviSvolte } from "./svolte";
import { pesoRegioni, preparaTornata, votaRegioni, votanoIn } from "./regionali";
import type { Conta, Gruppo, Momento, Partito, Obiettivo, Quote, Risultato, Stato, Voce } from "./tipi";

export function unMese(S: Stato) {
  S.mese++; nuovoMese(S); const m = ((S.mese % 12) + 12) % 12, gov = S.ruolo == "governo", prima = { ...S.voci };
  if (m == 0) entraManovra(S); apriMargine(S);
  for (const n of muoviRete(S)) { const [t, c] = n.split(/:(.*)/), l = legame(c!); if (l && t != "spento" && (t == "nuovo" || caso(S) < 0.25)) fatto(S, "legame", t == "nuovo" ? 5 : 3, { t: t!, da: l.da, a: l.a, perche: l.perche, nodo: l.a }); }
  muoviConti(S); muoviUffici(S); attua(S); muoviGiudizi(S); avanzaIter(S); pesoRegioni(S); muoviAlleati(S); muoviPatti(S); lavoraMinistri(S); muoviPartiti(S); muoviNatura(S); muoviMovimento(S); muoviFazioni(S); muoviMondo(S); muoviOrdine(S); muoviDossier(S); muoviGuerre(S); muoviSegni(S); muoviRiforme(S); muoviProgramma(S); if (S.corda) muoviCorda(S, caso(S)); muoviPosizioni(S); muoviCoalizione(S); muoviLista(S); muoviIntese(S); sbiadisci(S);
  if (gov) { S.statistiche.mesiGoverno++; if (S.mese - S.governo.dal > 1) { muoviOpposizione(S); contromosse(S); versoLeUrne(S); } } else { if (nelGoverno(S)) S.statistiche.mesiAlleato = (S.statistiche.mesiAlleato ?? 0) + 1; governoAltrui(S); attaccaTe(S); } muoviContro(S); muoviPeso(S);
  const io = S.partiti[S.io.partito]!;
  S.io.leadership = tra(S.io.leadership + (versoGuida(S) - S.io.leadership) * 0.025 + campana(S) * 0.3, 3, 97); smorza(S);
  if (S.io.leadership < 20 && !S.coda.length && S.mese - (S.usati.congresso ?? -99) > 24 && caso(S) < 0.25) { S.usati.congresso = S.mese; S.coda.push({ t: "congresso" }); }
  calendario(S, m, gov); muoviSvolte(S); chiedeIlVoto(S); dividiDestra(S); muoviTavoli(S); muoviStrasburgo(S);
  if (S.mese % 3 == 0 || caso(S) < 0.34) for (const k in prima) { const d = S.voci[k as Voce] - (S.storiaVoci?.[k as Voce] ?? S.voci[k as Voce]); if (Math.abs(d) > 3.2) { fatto(S, d > 0 ? "voce_su" : "voce_giu", 5, { tema: VOCI[k as Voce].nome, cosa: VOCI[k as Voce].cosa.toLowerCase(), nodo: k, area: VOCI[k as Voce].area }); (S.storiaVoci ??= {})[k as Voce] = S.voci[k as Voce]; } }
  if (!S.storiaVoci) S.storiaVoci = { ...S.voci };
  if (!S.coda.some((x) => x.t == "formazione" || x.t == "elezioni" || x.t == "vicenda" || x.t == "fazione" || x.t == "patto" || x.t == "spoglio") && S.coda.length < 2 && S.scadenza - S.mese > 1 && caso(S) < (S.mese - (S.usati.vicenda ?? -9) > 1 ? (gov ? (S.mese - S.governo.dal == 1 ? 1 : 0.72) : 0.5) : gov ? 0.3 : 0.18)) { const f = socioMinore(S) || (allOpposizione(S) && caso(S) < 0.72) ? pescaFuori(S) : undefined, v = f ? undefined : pescaVicenda(S); if (f) { S.usati.vicenda = S.mese; S.coda.push({ t: "fuori", ...f }); } if (v) { S.usati.vicenda = S.mese; S.coda.push({ t: "vicenda", id: v }); } }
  const q = intenzioni(S), C = S.conti; S.storia.push({ m: S.mese, c: +consenso(S).toFixed(1), g: +C.crescita.toFixed(2), l: +C.disoccupazione.toFixed(2), i: +C.inflazione.toFixed(2), d: +((C.debito / C.pil) * 100).toFixed(1), s: Math.round(C.spread), def: +C.ultimoDeficit.toFixed(2), q: Object.fromEntries(Object.entries(q).map(([k, v]) => [k, +v.toFixed(1)])) });
  if (S.mese % 12 == 0) S.storia = S.storia.filter((x) => S.mese - x.m < 60 || x.m % 6 == 0); /* gli anni lontani si riassumono */
  muoviLinee(S); muoviSquadra(S); lavoriDelMese(S); muoviFavori(S); giornale(S);
}
function attaccaTe(S: Stato) {
  if (S.ordine?.livello != 0 || S.governo.tecnico || S.governo.partiti.includes(S.io.partito) || caso(S) > 0.07) return; const io = S.partiti[S.io.partito]!, c = consenso(S); io.spinta -= 0.012 + Math.max(0, c - 42) * 0.002; spingi(S, "polar", 1.5);
  fatto(S, "attacco_gov", 5, { leader: S.governo.premier, io: io.nome });
}
function calendario(S: Stato, m: number, gov: boolean) {
  const C = S.conti;
  if (m == 9 && !S.manovra) { spinteObbligate(S); if (gov) S.coda.push({ t: "manovra" }); else { manovraAltrui(S); sedetiAlTavolo(S); } }
  if (m == 5) {
    if (C.ultimoDeficit > (C.procedura ? 3 : 3.05)) { if (gov) S.coda.push({ t: "vicenda", id: "europa" }); else { C.procedura = Math.min(3, C.procedura + 1); fatto(S, "procedura", 6, { nodo: "deficit", n: C.ultimoDeficit.toFixed(1).replace(".", ",") }); } if (gov && C.procedura >= 1) C.procedura = Math.min(3, C.procedura + 1); else if (gov) C.procedura = 1; }
    else if (C.procedura) { C.procedura--; if (!C.procedura) { fatto(S, "procedura_fine", 7, { nodo: "deficit" }); ricordaTutti(S, 1, "Fine della procedura europea"); } }
  }
  if (C.procedura == 3 && m % 3 == 0) { C.una += 0.05; spingi(S, "sud", -1.5); spingi(S, "bruxelles", -2); }
  if (m == 0 && S.mese > 2) S.coda.push({ t: "pagella", anno: 2027 + S.mese / 12, fine: false });
  if (S.mese >= S.presidente.dal + 84) { if (gov) { if (!S.coda.some((x) => x.t == "vicenda" && x.id == "quirinale")) S.coda.push({ t: "vicenda", id: "quirinale" }); } else eleggeAltri(S); }
  /* Regioni ed Europa hanno un calendario loro: il mese prima si decide, poi si vota */
  if (S.tornata && S.mese >= S.tornata.mese) votaRegioni(S);
  if (europeeIn(S.mese)) votaEuropee(S);
  const tocca = votanoIn(S.mese + 1); if (tocca.length) preparaTornata(S, S.mese + 1, tocca);
  if (europeeIn(S.mese + 1)) S.coda.push({ t: "versoeuropa" });
  const lista = S.regole.includes("listaunica");
  if (S.scadenza - S.mese == 3 && !lista) S.coda.push({ t: "campagna" }); if (S.scadenza - S.mese == 1 && !lista) imprevisto(S);
  if (S.mese >= S.scadenza) { if (lista) plebiscito(S); else vota(S); }
}
function eleggeAltri(S: Stato) { const l = QUIRINALE.filter((x) => x[1] == "c" && 2028 + S.mese / 12 - x[2] < 80 && x[0] != S.presidente.nome && !S.usati["ex:" + x[0]]), n = l.length ? pesca(S, l)[0] : S.presidente.nome; S.usati["ex:" + n] = S.mese; accoda(S, conteQuirinale(S, n, "largo", "")); S.presidente = { nome: n, dal: S.mese }; S.poteri.quirinale = 52; fatto(S, "presidente", 8, { leader: n, nodo: "quirinale" }); }

/* ---------- Campagna e voto ---------- */
export const TONI: Record<string, { nome: string; cosa: string }> = {
  proposte: { nome: "Proposte e numeri", cosa: "Convince i moderati se hai risultati da mostrare. Scalda poco." },
  piazza: { nome: "Comizi e volontari", cosa: "Riporta alle urne i tuoi. Serve un partito unito." },
  scontro: { nome: "Scontro frontale", cosa: "Compatta i tuoi e i tuoi avversari. Dopo il voto trovare accordi sarà più duro." },
};
/** Un tema parla a qualcuno e lascia freddi gli altri. E se è anche il terreno di un avversario, lo porti in primo piano. */
export function platea(S: Stato, k: Voce): { pro: Gruppo[]; freddi: Gruppo[]; rivali: Partito[] } {
  const g = (Object.keys(GRUPPI) as Gruppo[]).sort((a, b) => (GRUPPI[b].guarda[k] ?? 0) - (GRUPPI[a].guarda[k] ?? 0)), io = S.partiti[S.io.partito]!;
  return { pro: g.filter((x) => (GRUPPI[x].guarda[k] ?? 0) >= 0.2).slice(0, 3), freddi: g.filter((x) => !GRUPPI[x].guarda[k]).filter((_, i, l) => (i + k.length * 3) % l.length < 2), rivali: Object.values(S.partiti).filter((p) => p != io && !(p.polo && p.polo == io.polo) && p.temi.includes(k) && p.base > 2).sort((a, b) => b.base - a.base).slice(0, 2) };
}
/** Un tema su cui il programma della coalizione ha già impegni precisi: si parla con qualcosa in mano. Vale al primo voto. */
export const nelProgramma = (S: Stato, k: Voce) => { const p = S.partiti[S.io.partito]!.polo; return S.legislatura == 19 && (p == "cl" || p == "cd") && PROGRAMMI[p].impegni.some((x) => x.base != "dedotto" && (LEGGI[x.legge]!.effetti[k] ?? 0) >= 4); };
export function campagna(S: Stato, tema: Voce, tono: string, luoghi: string[] = []): string {
  const io = S.partiti[S.io.partito]!, gov = S.governo.partiti.includes(io.id), d = S.voci[tema] - S.abitudine[tema], mio = io.temi.includes(tema) ? 1.35 : 1; let v = (gov ? tra(d * 0.011, -0.05, 0.05) : tra(-d * 0.011, -0.04, 0.06)) * mio;
  if (nelProgramma(S, tema)) v += 0.008;
  if (tono == "proposte") v += tra(S.obiettivi.length ? somma(S.obiettivi.map((o) => progresso(S, o))) / S.obiettivi.length / 500 : 0, -0.02, 0.03) - (S.correnti.polar - 57) * 0.001;
  if (tono == "piazza") v += (io.unita - 60) * 0.0022;
  if (tono == "scontro") { v += 0.02 + (Math.abs(io.pos.s) > 5 || Math.abs(io.pos.e) > 6 ? 0.015 : -0.02); spingi(S, "polar", 7); S.fronte = tra(S.fronte + 10, 0, 100); for (const p of Object.values(S.partiti)) if (p.polo != io.polo && !S.governo.partiti.includes(p.id)) p.spinta += 0.015; }
  { const x = platea(S, tema); for (const g of x.pro) ricorda(S, g, 2.2, `In campagna avete parlato di ${VOCI[tema].nome.toLowerCase()}`); for (const g of x.freddi) ricorda(S, g, -1.6, "La campagna parlava d’altro"); for (const p of x.rivali) p.spinta += 0.022; if (S.usati["tema:" + tema] !== undefined) v -= 0.02; S.usati["tema:" + tema] = S.mese; }
  v += campana(S) * 0.02; io.spinta += v; for (const p of Object.values(S.partiti)) if (p != io && p.polo && p.polo == io.polo) p.spinta += v * 0.5;
  /* anche gli altri fanno campagna: i grandi schieramenti non restano a guardare, a partire da chi ti sta di fronte */
  for (const b of blocchi(S, intenzioni(S)).filter((b) => b.voti > 25)) { const r = 0.024 + campana(S) * 0.018, sfida = S.legislatura == 19 && !b.partiti.includes(io.id) ? 0.022 : 0; for (const p of b.partiti) if (p != io.id) S.partiti[p]!.spinta += b.partiti.includes(io.id) ? r * 0.7 : r + sfida + (gov ? Math.max(0, S.fronte - 42) * 0.0032 : 0); }
  /* poi tre settimane di fatti che nessuno ha messo in programma */
  if (S.coda[0]?.t == "campagna") S.coda.splice(1, 0, ...settimane(S).map((id): Momento => ({ t: "vicenda", id })));
  S.campagna = { tema, tono, alleati: [], punti: v * 100, luoghi: luoghi.slice(0, MAX_LUOGHI) }; fatto(S, "campagna", 6, { io: io.nome, tema: VOCI[tema].nome.toLowerCase(), nodo: tema });
  return v > 0.02 ? "La campagna funziona: il tema è credibile e i sondaggi salgono." : v > -0.01 ? "Una campagna normale. Gli indecisi restano indecisi." : "La campagna non convince: su questo tema il Paese non ti crede.";
}
export function vota(S: Stato) {
  const primo = S.legislatura == 19, gov = S.ruolo == "governo", gruppi = Object.fromEntries((Object.keys(GRUPPI) as Gruppo[]).map((g) => [g, Object.fromEntries(Object.entries(votoGruppo(S, g)).map(([p, v]) => [p, +v.toFixed(1)]))])) as Quote, r: Risultato = { ...elezioni(S), gruppi, scorso: S.ultime }, io = S.partiti[S.io.partito]!, capitolo = primo ? undefined : racconta(S); S.legislatura++; S.inizioLeg = S.mese; S.scadenza = S.mese + 60; S.campagna = null; S.iter = S.iter.filter((i) => i.fase == "cantiere"); S.coda = S.coda.filter((x) => !["crisi", "emendamento", "formazione", "vicenda", "campagna", "fazione", "patto", "battaglia", "fuori", "ministro", "minore", "piano", "intesa", "programma", "alleato"].includes(x.t));
  const mio = poloVoto(S, io), b = blocchi(S, r.voti), vinto = b[0]!.id == mio && somma(b[0]!.partiti.map((p) => S.partiti[p]!.camera)) >= 201; if (vinto) S.statistiche.vittorie++; else S.statistiche.sconfitte++;
  S.io.leadership = tra(S.io.leadership + (vinto ? 14 : gov ? -18 : -7), 5, 95); if (S.governi.at(-1)?.dal != S.governo.dal) S.governi.push({ nome: S.governo.nome, dal: S.governo.dal, al: S.mese, voto: true });
  segnaSconfitte(S, S.ultime?.voti, r.voti, b[0]!.partiti); S.ultime = { voti: r.voti, gruppi }; S.fatti = S.fatti.filter((f) => f.tipo != "campagna");
  muoviNatura(S, true); S.coda.push({ t: "elezioni", r }); if (capitolo) { capitolo.parti.push({ t: "Poi si votò", x: `${b[0]!.partiti.length > 1 ? "La coalizione formata da " + b[0]!.partiti.map((p) => S.partiti[p]!.nome).join(", ").replace(/, ([^,]*)$/, " e $1") : S.partiti[b[0]!.partiti[0]!]!.nome} arrivò in testa con il ${b[0]!.voti.toFixed(1).replace(".", ",")} per cento, e votò il ${r.affluenza.toFixed(0)} per cento degli elettori. ${vinto ? "Il Paese aveva scelto di continuare questa storia con te." : gov ? "Chi aveva governato consegnò le chiavi. Come sempre, qualcuno disse che la storia avrebbe dato ragione agli sconfitti." : "Tu restavi in campo, con un’altra occasione da costruire."}` }); (S.capitoli ??= []).push(capitolo); S.coda.push({ t: "racconto", c: capitolo }); }
   S.tentativi = []; delete S.tavolo; S.coda.push({ t: "formazione", motivo: "Le nuove Camere si sono insediate." }); nota(S, `Elezioni: ${b[0]!.partiti.map((p) => S.partiti[p]!.sigla).join(", ")} in testa con il ${b[0]!.voti.toFixed(1).replace(".", ",")}%.`);
  const primi = b[0]!.partiti.filter((p) => S.partiti[p]!.camera > 0), n = somma(primi.map((p) => S.partiti[p]!.camera)), g = primi.reduce((x, y) => (S.partiti[x]!.camera > S.partiti[y]!.camera ? x : y), primi[0] ?? io.id);
  fatto(S, n >= 201 ? "voto_vinto" : "voto_stallo", 10, { p: S.partiti[g]!.nome, leader: S.partiti[g]!.leader, n, voti: b[0]!.voti.toFixed(1).replace(".", ","), aff: r.affluenza.toFixed(1).replace(".", ",") });
  for (const p of Object.values(S.partiti)) p.spinta *= 0.6; S.fronte = 38;
  S.ritratto = foto(S);
  if (primo) S.abitudine = { ...S.voci }; /* il bilancio del governo uscente si chiude con il voto */
}

/* ---------- Formare un governo ---------- */
export interface Opzione extends Maggioranza { id: string; prob: number; ostacolo?: string; motivi: string[]; /** disponibilità di ogni alleato prima della trattativa */ basi: Record<string, number>; /** quanto conta avere meno seggi di un alleato che vuole Palazzo Chigi */ guida: number; tavoli: Tavolo[] }
/** Quanto è probabile che un alleato con più seggi lasci Palazzo Chigi a te: contano i seggi, la tua guida e come sono finiti i tuoi governi. */
function davanti(S: Stato, primo: Partito, uscente: boolean): number { const io = S.partiti[S.io.partito]!, r = io.camera / Math.max(1, primo.camera); return tra((0.05 + r * 0.8 + (S.io.leadership - 50) * 0.012 * tra(0.1 + (r - 0.1) * 3.5, 0.1, 1)) * 0.5 ** S.tentativi.length + (uscente ? 0.3 : 0) - (io.antisistema && !uscente ? 0.44 : 0) - caduti(S, io.leader) * 0.09, 0.02, uscente ? 0.94 : 0.9); }
export function opzioniGoverno(S: Stato): Opzione[] {
  if (S.tavolo?.chiesto) return []; /* la guida l'hai già chiesta, o l'hai lasciata */
  const io = S.partiti[S.io.partito]!, v = coalizioneVincente(S);
  /* chi ha vinto con la propria coalizione non deve ricominciare a trattare: resta da decidere chi la guida */
  if (v?.includes(io.id)) {
    const primo = S.partiti[v.find((p) => p != io.id) ?? io.id]!, gara = garaDi(S), tocca = gara ? gara.vinte : primo.camera <= io.camera, uscente = S.ruolo == "governo" && !S.governo.tecnico && S.mese - S.governo.dal > 6, cadute = caduti(S, io.leader), terzo = tocca || gara ? 0 : compromesso(S, v.filter((p) => p != io.id).map((p) => S.partiti[p]!)), prob = tocca ? 1 : gara ? 0.12 : Math.max(terzo, davanti(S, primo, uscente));
    const ts = tavoli(S, v), basi = Object.fromEntries(ts.map((t) => [t.p, tra(0.98 + (S.partiti[t.p]!.fiducia - 55) * 0.004 - cadute * 0.05, 0.8, 1.05)]));
    const altre = tocca ? altreMaggioranze(S, v) : [];
    return [{ partiti: v, basi, guida: prob, tavoli: ts, camera: somma(v.map((p) => S.partiti[p]!.camera)), senato: somma(v.map((p) => S.partiti[p]!.senato)), ampiezza: 0, valore: 10, id: v.join("+"), prob: probabilita({ basi, guida: prob, tavoli: ts }, tuttoSi(ts)), motivi: [...Object.values(S.partiti).filter((p) => p.polo && p.polo == io.polo && p.camera > 0 && !v.includes(p.id)).map((p) => `${p.nome} resta fuori: un alleato ha messo il veto.`), ...(tocca ? (gara && primo.camera > io.camera ? ["Hai vinto le primarie: la guida tocca a te."] : []) : [`${gara ? "Le primarie le ha vinte un altro" : `${primo.nome} ha più seggi di te`}. Se la spunta, il premier è ${primo.leader} e tu resti nella maggioranza.${uscente && !gara ? " Arrivi però da Palazzo Chigi e hai vinto: cambiare premier sarebbe difficile da spiegare." : ""}`]), ...(io.antisistema && !uscente && !tocca ? ["Sei una forza antisistema: agli alleati moderati costa di più accettarti come premier."] : []), ...(cadute ? [cadute > 1 ? `Gli alleati ricordano ${cadute} tuoi governi caduti prima del tempo.` : "Gli alleati ricordano il tuo governo caduto prima del tempo."] : []), ...(terzo > 0 && terzo == prob ? [COMPROMESSO] : [])] }, ...altre];
  }
  return aperte(S);
}
/** Chi ha vinto può anche allargare, o rompere la coalizione e cercarne un'altra: gli elettori e gli esclusi se ne ricordano. */
function altreMaggioranze(S: Stato, v: string[]): Opzione[] {
  return aperte(S).filter((o) => !o.ostacolo && o.partiti.join() != v.join()).map((o) => { const fuori = v.filter((p) => !o.partiti.includes(p)), dentro = o.partiti.filter((p) => !v.includes(p)); return { ...o, motivi: [fuori.length ? `${fuori.map((p) => S.partiti[p]!.nome).join(" e ")} ${fuori.length > 1 ? "restano" : "resta"} fuori: non te lo perdonerà.` : `${dentro.map((p) => S.partiti[p]!.nome).join(" e ")} in più: numeri larghi, ma un tavolo in più da accontentare.`, ...(dentro.length && fuori.length ? ["Una parte di chi ti ha votato si sentirà tradita."] : []), ...o.motivi] }; }).slice(0, 3);
}
/** Il nome di compromesso: quando i grandi non si accettano fra loro, Palazzo Chigi può andare a chi guida un partito piccolo. Successe nel 1981 con Giovanni Spadolini.
    Servono una figura stimata, il Quirinale dalla propria parte e più di un partito grande al tavolo. Ogni tentativo fallito brucia metà della possibilità. */
export function compromesso(S: Stato, altri: Partito[]): number {
  const io = S.partiti[S.io.partito]!; if (io.antisistema) return 0; const grandi = altri.filter((p) => p.camera > io.camera * 1.15).sort((a, b) => b.camera - a.camera); if (!grandi.length || io.camera < 4) return 0;
  const rivali = grandi[1] ? tra((grandi[1].camera / grandi[0]!.camera) * 0.12, 0, 0.12) : -0.08, credito = socioMinore(S) ? 0.01 : S.ruolo == "opposizione" ? ((S.contro?.credito ?? 34) - 45) * 0.004 : 0.03;
  return tra(((S.io.leadership - 56) * 0.011 + (S.poteri.quirinale - 50) * 0.006 + credito + rivali + (grandi[0]!.fiducia - 50) * 0.004) * 0.5 ** S.tentativi.length, 0, 0.42) * 0.4 * tra(io.camera / 16, 0.3, 1); /* con pochissimi eletti serve ancora più fortuna */
}
/** Il governo di unità: nessuno ha vinto o la maggioranza si è rotta, e i partiti che accetterebbero un tecnico possono accettare chi guida un partito piccolo. */
function unita(S: Stato): Maggioranza | undefined {
  const io = S.partiti[S.io.partito]!; if (io.antisistema || io.camera < 4 || coalizioneVincente(S)) return;
  const l = Object.values(S.partiti).filter((p) => p == io || (!p.antisistema && p.camera > 0 && Math.abs(p.pos.e) < 8 && Math.abs(p.pos.u) < 9 && distanza(p.pos, io.pos) < 7.2)).sort((a, b) => b.camera - a.camera), ids = l.map((p) => p.id);
  if (l[0] == io || l[0]!.camera < io.camera * 2 || !l.some((a) => l.some((b) => incompatibili(S, a.id, b.id))) || !haMaggioranza(S, ids)) return;
  /* resta fuori chi non serve ai numeri, a partire dal più lontano */
  for (const p of [...l].sort((a, b) => distanza(b.pos, io.pos) - distanza(a.pos, io.pos))) { const senza = ids.filter((x) => x != p.id); if (p != io && haMaggioranza(S, senza) && senza.some((x) => S.partiti[x]!.camera > io.camera * 2)) ids.splice(ids.indexOf(p.id), 1); }
  return { partiti: ids, camera: somma(ids.map((p) => S.partiti[p]!.camera)), senato: somma(ids.map((p) => S.partiti[p]!.senato)), ampiezza: 6, valore: 0 };
}
/** In un accordo tra coalizioni diverse tratta chi le guida: gli alleati minori lo seguono, e l'alternativa è tornare al voto. */
const sforzo = (p: Partito, altri: Partito[]) => (altri.some((x) => x != p && x.polo && x.polo == p.polo && x.camera > p.camera) ? 0.3 : 0.12);
const COMPROMESSO = "Il partito più grande vuole Palazzo Chigi. Puoi essere il nome di compromesso, come Spadolini nel 1981: contano la tua leadership, il Quirinale e la rivalità fra i grandi.";
function aperte(S: Stato): Opzione[] {
  const io = S.partiti[S.io.partito]!, U = unita(S);
  const nate = maggioranze(S, io.id), larghe = nate.some((x) => x.valore > 1.5) ? [] : maggioranze(S, io.id, { largo: true }).filter((x) => !nate.some((y) => y.partiti.join() == x.partiti.join())).slice(0, 4);
  return [...(U ? [U] : []), ...nate, ...larghe].map((m) => {
    const altri = m.partiti.filter((p) => p != io.id).map((p) => S.partiti[p]!), grande = Math.max(0, ...altri.map((p) => p.camera)), polo = !!io.polo && altri.every((p) => p.polo == io.polo), motivi: string[] = [], basi: Record<string, number> = {}, ts = tavoli(S, m.partiti);
    for (const p of altri) { const d = distanza(p.pos, io.pos), x = m == U ? tra(0.94 + (p.fiducia - 45) * 0.004 - Math.max(0, d - 4) * 0.03, 0.5, 0.99) : tra(0.62 + (p.fiducia - 45) * 0.012 - Math.max(0, d - 3) * 0.12 + (polo ? 0.3 : 0), 0.04, 0.99) + (larghe.includes(m) ? sforzo(p, altri) : 0); if (x < 0.5) motivi.push(`${p.nome}: ${d > 4 ? "idee lontane" : "non si fida"}`); basi[p.id] = Math.min(0.99, x); }
    let terzo = 0;
    const tocca = grande > io.camera * 1.15 && larghe.includes(m) && capoDi(S, m.partiti) == io, sopra = !tocca && grande > io.camera * 1.15, casa = sopra && polo && S.io.leadership >= 42 ? davanti(S, altri.find((p) => p.camera == grande)!, false) : 0, ostacolo = sopra && (terzo = Math.max(casa, compromesso(S, altri))) < 0.04 ? "Il partito più grande vuole Palazzo Chigi. Per essere il nome di compromesso servono più leadership e un Quirinale amico" : undefined, guida = tocca ? 0.8 : terzo >= 0.04 ? terzo : 1; if (guida < 1) motivi.push(tocca ? "Un partito ha più seggi di te, ma la tua coalizione è la più grande e la guidi tu." : terzo == casa ? "Un alleato ha più seggi di te e vuole Palazzo Chigi." : COMPROMESSO); if (larghe.includes(m)) motivi.push("Un accordo tra partiti che si sono presentati divisi: costa voti e unità a tutti."); if (m == U) motivi.push("Un governo di unità, con partiti che non si amano: durerà finché conviene a tutti.");
    return { ...m, id: m.partiti.join("+"), basi, guida, tavoli: ts, prob: ostacolo ? 0 : probabilita({ basi, guida, tavoli: ts }, tuttoSi(ts)), ostacolo, motivi }; }).filter((o) => !S.tentativi.includes(o.id)).sort((a, b) => b.prob - a.prob).slice(0, 4);
}
/** Il prodotto di tutti i sì: basta un alleato che non firma e il governo non nasce. */
export const probabilita = (o: Pick<Opzione, "basi" | "guida" | "tavoli">, ris: Risposte) => o.tavoli.reduce((t, x) => t * firmera(o.basi[x.p] ?? 0.5, x, ris[x.p]), o.guida);
export function provaGoverno(S: Stato, o: Opzione, ris: Risposte = tuttoSi(o.tavoli)): { ok: boolean; testo: string; aperta?: boolean } {
  const io = S.partiti[S.io.partito]!, vinta = coalizioneVincente(S); if (!o.ostacolo && caso(S) < probabilita(o, ris)) { if (vinta?.includes(io.id)) { const fuori = vinta.filter((p) => !o.partiti.includes(p)); for (const p of fuori) { S.partiti[p]!.fiducia = tra(S.partiti[p]!.fiducia - 30, 2, 98); S.partiti[p]!.polo = null; } if (fuori.length) { ricordaTutti(S, -2, "La coalizione votata non è quella che governa"); io.unita = tra(io.unita - 6, 20, 96); } } for (const p of o.partiti) if (p != io.id) S.partiti[p]!.fiducia = tra(S.partiti[p]!.fiducia * 0.6 + 26, 38, 85); chiudiCrisi(S); insedia(S, o.partiti, io.leader); firma(S, o.tavoli, ris); S.coda.unshift({ t: "squadra" }); return { ok: true, testo: `Nasce il governo ${S.governo.nome}.` }; }
  const freddo = [...o.tavoli].sort((a, b) => firmera(o.basi[a.p]!, a, ris[a.p]) - firmera(o.basi[b.p]!, b, ris[b.p]))[0], chi = freddo ? S.partiti[freddo.p]!.nome : "un alleato";
  if (coalizioneVincente(S)?.includes(io.id)) { S.tentativi.push("tavolo"); S.io.leadership = tra(S.io.leadership - 3, 3, 97); if (S.tentativi.length < 2 && o.guida == 1) return { ok: false, aperta: true, testo: `${chi} lascia il tavolo. Hai un’altra possibilità, poi sceglieranno un altro nome.` }; if (rinuncia(S)) return { ok: false, aperta: true, testo: "Gli alleati scelgono un altro nome. Resta da decidere che cosa farai tu." }; return { ok: false, testo: "Gli alleati scelgono un altro nome. " + posto(S) }; }
  S.tentativi.push(o.id); S.io.leadership = tra(S.io.leadership - 4, 3, 97); if (S.tentativi.length >= 3) { if (rinuncia(S)) return { ok: false, aperta: true, testo: "Tre tentativi falliti. Ora il nome lo fa un altro." }; return { ok: false, testo: "Tre tentativi falliti: il Quirinale affida l’incarico ad altri." }; }
  return { ok: false, aperta: true, testo: `La trattativa si rompe: ${chi} non firma.` };
}
/** Dove si trova chi gioca quando a formare il governo è stato un altro. */
export const posto = (S: Stato) => `Nasce il governo ${S.governo.nome}. ${S.governo.partiti.includes(S.io.partito) ? "Il tuo partito è nella maggioranza, ma non la guidi tu." : "Tu sei all’opposizione."}`;
const chiudiCrisi = (S: Stato) => { S.coda = S.coda.filter((x) => x.t != "formazione"); };
/** Lasciare la guida non vuol dire entrare per forza: se la maggioranza ha bisogno dei tuoi eletti, si apre il tavolo e scegli tu. Vero se il tavolo è aperto. */
export function rinuncia(S: Stato): boolean { (S.tavolo ??= { no: [], usate: 0 }).chiesto = true; if (tavoloAltrui(S)) return true; senzaDiTe(S); return false; }
/** La scelta di chi non guida: ministri, appoggio esterno o opposizione. */
export function scegli(S: Stato, come: Come, chieste: Chiesta[] = []): string {
  const r = decidiIngresso(S, come, chieste); if (r.nasce) { chiudiCrisi(S); return r.testo; } if (come != "opposizione") return ""; senzaDiTe(S, true); return S.coda.some((x) => x.t == "campagna") ? "Senza di voi nessuno ha i numeri: si torna al voto." : posto(S);
}
/** Con «rifiuta» chi gioca ha appena detto no: i suoi voti non sostengono nemmeno un governo di tecnici. */
function senzaDiTe(S: Stato, rifiuta = false) {
  chiudiCrisi(S); delete S.tavolo; const appena = S.mese == S.inizioLeg, premierato = S.regole.includes("premierato") && !appena;
  if (governoAutomatico(S)) return; const giovane = S.mese - S.inizioLeg < 18 && ((S.usati.minoranza ?? -99) < S.inizioLeg || S.mese - S.usati.minoranza! > 9); /* un governo di minoranza caduto subito non si riprova */
  /* un governo politico di minoranza, se è abbastanza grande, viene prima dei tecnici */
  if (giovane && governoMinoranza(S, 185)) return; if (!premierato && S.scadenza - S.mese > 8 && governoTecnico(S, rifiuta ? S.io.partito : undefined)) return;
  if (giovane && governoMinoranza(S, 130)) return;
  /* nessuna maggioranza: si torna a votare, intanto resta chi c'era per gli affari correnti */
  if (S.ruolo == "governo" && !haMaggioranza(S)) S.ruolo = "opposizione"; S.usati.vuote = (S.usati.vuote ?? 0) + 1; scioglie(S, 4); S.coda.push({ t: "campagna" });
}
export function congresso(S: Stato, resto: boolean, sfidante?: string): string {
  const f = S.fazioni?.find((x) => x.nome == sfidante);
  const io = S.partiti[S.io.partito]!; if (resto) { io.unita = tra(io.unita - 4, 20, 96); const vince = caso(S) < 0.45 + (io.unita - 50) * 0.01 - (f ? (f.peso - 20) * 0.008 : 0), scarto = 0.6 + caso(S) * 7, si = vince ? 50 + scarto : 50 - scarto, erede = f ? f.capo : vince ? "Lista degli sfidanti" : "Chi ti sfida";
    const conta: Conta = { titolo: "Il congresso: " + io.nome, turno: "Voto degli iscritti, in percentuale", soglia: 50, voci: [{ nome: io.leader, n: +si.toFixed(1), colore: io.colore }, { nome: erede, n: +(100 - si).toFixed(1) }], esito: vince ? "Resti alla guida." : "Il partito cambia guida." };
    accoda(S, { t: "spoglio", conte: [conta], esito: "" }); if (vince) { if (f) { f.peso = tra(f.peso - 7, 4, 42); f.umore = tra(f.umore + 6, 2, 98); } S.io.leadership = 44; io.unita = tra(io.unita - 6, 20, 96); return "Hai vinto il congresso di misura. Gli sconfitti non se ne vanno, aspettano."; } }
  const v = S.governo.premier == io.leader, vecchio = io.leader; cambiaLeader(S, io, "congresso", f && (resto || eSfida(S, sfidante)) ? f.capo : undefined); for (const x of S.fazioni ?? []) x.umore = tra(x.umore * 0.5 + (x == f ? 45 : 26), 5, 95); if (f && io.leader == f.capo) f.capo = nomeCapo(S); S.io.nome = io.leader; S.io.leadership = 54; io.unita = tra(io.unita + 8, 20, 96); if (v) { S.governo.premier = io.leader; }
  const svolta = dopoCongresso(S, sfidante, vecchio); if (svolta) return svolta;
  return `${io.leader} guida ora il partito. Tocca a chi viene dopo guadagnarsi la fiducia degli elettori.`;
}

/* ---------- Obiettivi, pagelle, eredità ---------- */
export const valoreObiettivo = (S: Stato, k: Obiettivo["voce"]) => (k == "debito" ? (S.conti.debito / S.conti.pil) * 100 : k == "lavoro" ? S.conti.disoccupazione : k == "crescita" ? S.conti.crescita : S.voci[k]);
/** Quanta strada è stata fatta: 100 è un risultato pieno, sotto zero si è tornati indietro. */
export function progresso(S: Stato, o: Obiettivo): number { const v = valoreObiettivo(S, o.voce) - o.da; return Math.round(tra(o.voce == "debito" ? (-v / 6) * 100 : o.voce == "lavoro" ? (-v / 1.5) * 100 : o.voce == "crescita" ? (v / 0.8) * 100 : (v / 11) * 100, -100, 100)); }
export const voto10 = (S: Stato) => { const o = S.obiettivi.length ? somma(S.obiettivi.map((x) => progresso(S, x))) / S.obiettivi.length : 0, c = consenso(S) - S.governo.avvio, conti = (S.conti.ultimoDeficit > 3 ? -8 : 4) + (S.conti.spread > 180 ? -8 : 0); return Math.round(tra(5.6 + o * 0.028 + c * 0.05 + conti * 0.06, 2, 9.8) * 2) / 2; };
