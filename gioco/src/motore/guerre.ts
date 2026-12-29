/* Le guerre del mondo: nascono, si fermano, ricominciano, qualche volta finiscono. Decidono soprattutto i governi degli altri Paesi, poi la tensione che c'è già. */
import { DI, FASI, GESTI, GUERRE, SENZA_CAUSA, type Fase } from "../contenuti/guerre";
import { caso, pescaPesata, tra } from "./caso";
import { vicinanza } from "./parlamento";
import { fatto, nota } from "./politica";
import { spingi } from "./rete";
import { applica } from "./vicende";
import type { Assi, Effetto, Nodo, Stato, StatoGuerra } from "./tipi";

export const IDG = Object.keys(GUERRE);
export const SI_SPARA: Fase[] = ["guerra", "stallo"];
/** Le guerre che meritano un racconto continuo: finché c'è una guerra, o qualcosa che può diventarla. */
export const seguita = (g: StatoGuerra) => g.fase != "calma" && g.fase != "accordo";
/* A maggio 2027 queste guerre durano da tempo: i mesi contano da allora. */
const DAL: Record<string, number> = { ucraina: -71, iran: -23, yemen: -17, gaza: -27, sudan: -57, libano: -14, libia: -20, cuba: -13 };
/* Gaza segue il dossier su Israele e Palestina: una storia sola, raccontata nello stesso modo. */
const DA_GAZA: Record<string, Fase> = { guerra: "guerra", tregua: "tregua", ricostruzione: "tregua", annessione: "stallo", negoziato: "trattativa", duestati: "accordo", unico: "stallo" };
export const guerreIniziali = (mese = -8): NonNullable<Stato["guerre"]> => Object.fromEntries(IDG.map((id, i) => [id, { fase: GUERRE[id]!.via, dal: DAL[id] ?? mese, inizio: DAL[id] ?? mese, ultima: mese - 1 - (i % 3), volte: seguita({ fase: GUERRE[id]!.via } as StatoGuerra) ? 1 : 0 }]));

/** Quanto è dura una guida: contano le posizioni estreme, da una parte e dall'altra, e i poteri senza elezioni libere. */
export function durezza(S: Stato, id: string): number {
  const L = S.leaderMondo[id]; if (!L) return 0; const x = Math.abs(L.or) - 4; if (S.regimi?.[id]?.l !== 0) return tra(x, -4, 6);
  /* dove non si vota conta il carattere di chi comanda: resta lo stesso finché resta lui */
  let h = 0; for (const c of L.nome) h = (h * 31 + c.charCodeAt(0)) % 997; return tra(Math.max(x + 2, L.dal < -7 ? 2 : (h % 7) - 2), -4, 6);
}
const nuovo = (S: Stato, id: string) => { const L = S.leaderMondo[id]; return !!L && L.dal > -8 && S.mese >= L.dal && S.mese - L.dal < 12; };
/** Da circa 0,4 a 2,5: sopra 1 il mondo spinge verso le armi, sotto 1 verso un tavolo. */
export function vento(S: Stato, id: string): number {
  const G = GUERRE[id]!; let x = (S.mondo[G.nodo] - 50) * 0.012; for (const k in G.chi) x += G.chi[k]! * durezza(S, k) * 0.11;
  if (id == "baltici" && ["senzausa", "ritiro"].includes(S.tappe?.nato?.id ?? "")) x += 0.45;
  return tra(Math.exp(x + (S.guerre?.[id]?.spinta ?? 0) * 0.45), 0.35, 2.6);
}
/** Chi ha pesato di più, in parole: prima un governo appena cambiato, poi la guida che spinge di più, infine la tensione. */
export function motivo(S: Stato, id: string, versoArmi: boolean, rientra = false): string {
  const G = GUERRE[id]!, chi = Object.keys(G.chi).filter((k) => S.leaderMondo[k]), forza = (k: string) => G.chi[k]! * durezza(S, k) * (versoArmi ? 1 : -1), n = (k: string) => S.leaderMondo[k]!.nome, m = (k: string) => S.mese - S.leaderMondo[k]!.dal, plurale = (k: string) => / e la /.test(n(k));
  const fresco = chi.filter((k) => nuovo(S, k) && Math.abs(G.chi[k]!) >= 0.2).sort((a, b) => forza(b) - forza(a))[0];
  if (fresco && forza(fresco) > -0.4) return `Alla guida ${DI[fresco]} c’è ${n(fresco)} ${m(fresco) < 2 ? "da poche settimane" : `da ${m(fresco)} mesi`}: è cambiato il governo ed è cambiata la linea${versoArmi ? ", che ora è più dura" : ", e si è aperto uno spazio per parlare"}.`;
  const primo = chi.sort((a, b) => forza(b) - forza(a))[0];
  if (primo && forza(primo) > 0.35) return versoArmi ? `${n(primo)}, alla guida ${DI[primo]}, ${plurale(primo) ? "tengono" : "tiene"} una linea dura e gli altri governi non ${plurale(primo) ? "li" : "lo"} fermano.` : `${n(primo)}, alla guida ${DI[primo]}, ${plurale(primo) ? "preferiscono" : "preferisce"} trattare, e chi combatte ha perso una sponda.`;
  if (rientra) return "Nessuno aveva davvero interesse ad arrivare fino in fondo, e le telefonate tra i governi sono bastate.";
  const l = SENZA_CAUSA[versoArmi ? "armi" : "tavolo"]; return l[(id.length + Math.floor((S.mese + 8) / 3)) % l.length]!;
}

const conta = (S: Stato) => IDG.filter((k) => S.guerre![k]!.fase == "guerra").length;
/** Le strade possibili da ogni fase, con la probabilità di un mese. */
function strade(S: Stato, id: string): [number, Fase][] {
  const g = S.guerre![id]!, G = GUERRE[id]!, d = vento(S, id), p = 1 / d, affollato = conta(S) > 3 ? 0.4 : 1, mossa = Object.keys(G.chi).some((k) => nuovo(S, k) && Math.abs(G.chi[k]!) >= 0.25) ? 1.5 : 1, noi = (g.italia == "media" ? 1.25 : 1) * (G.breve ?? 1) * tra(1 + (S.mese - g.inizio - 36) / 120, 1, 1.9);
  const v = ({
    calma: [[G.rischio * d * 1.6, "crisi"]],
    crisi: [[(0.022 + G.rischio * 2.6) * d * affollato, "guerra"], [0.07 * p, "calma"]],
    guerra: [[0.05, "stallo"], [0.042 * p * noi * (1 + Math.abs(g.linea ?? 0) / 80), "tregua"]],
    stallo: [[0.034 * d * affollato, "guerra"], [0.058 * p * noi, "tregua"]],
    tregua: [[0.026 * d * affollato * (0.5 + (g.linea ?? 30) / 60), "guerra"], [0.052 * p * noi, "trattativa"]],
    trattativa: [[(g.linea ?? 1) >= 4 ? 0.24 * p : 0.008 * p, "accordo"], [0.02 * d, "guerra"], [0.02 * d, "tregua"]],
    accordo: [[S.mese - g.dal > 18 ? 0.0022 * d : 0, "crisi"]],
  } as Record<Fase, [number, Fase][]>)[g.fase];
  return v.map(([x, a]) => [x * mossa, a]);
}
/** In parole, che cosa può succedere da qui. */
export function rotta(S: Stato, id: string): string {
  if (id == "gaza" || !seguita(S.guerre![id]!)) return ""; const s = strade(S, id), armi = s.filter((x) => x[1] == "guerra" || x[1] == "crisi").reduce((t, x) => t + x[0], 0), pace = s.filter((x) => ["tregua", "trattativa", "accordo", "calma"].includes(x[1])).reduce((t, x) => t + x[0], 0);
  if (S.guerre![id]!.fase == "guerra") { const l = pace > 0.055 ? ["Le pressioni per una tregua crescono.", "Si parla di tregua, per ora a bassa voce."] : ["Per ora nessuno vuole fermarsi.", "Una tregua, oggi, non è vicina.", "Nessuna data per un incontro."]; return l[Math.floor((S.mese + 8) / 2) % l.length]!; } return armi > pace * 1.25 ? "Il rischio di nuovi combattimenti è alto." : pace > armi * 1.25 ? "I segnali vanno verso un accordo." : "Può andare in tutte e due le direzioni.";
}

const FATTORE: Record<Fase, number> = { calma: 0, crisi: 0.35, guerra: 1, stallo: 0.55, tregua: 0.12, trattativa: -0.1, accordo: -0.2 };
const TITOLI: Record<string, string[]> = {
  crisi: ["{nome}, torna la paura", "{nome}: incidenti e minacce, si tratta di notte"], guerra: ["{nome}, la guerra comincia", "{nome}, si spara"], ripresa: ["{nome}, la guerra ricomincia", "{nome}: la tregua è finita"], stallo: ["{nome}, il fronte si ferma ma la guerra no"], tregua: ["{nome}, le armi tacciono", "{nome}: c’è una tregua"], trattativa: ["{nome}, comincia una trattativa vera"], accordo: ["{nome}, firmata la pace"], calma: ["{nome}, la crisi rientra"],
};
const CRISI = ["Navi, aerei e soldati si muovono più del solito. Le ambasciate consigliano di non partire.", "Un incidente, due versioni opposte e molte telefonate. Nessuno vuole fare la prima mossa indietro."], CALMA = ["Le truppe tornano nelle caserme e gli ambasciatori nei loro uffici. Non è una soluzione, è un sollievo."];
/** Che cosa è cambiato dall'ultimo articolo: chi avanza, quante volte si viola la tregua, quanti punti sono chiusi. */
export function evoluzione(S: Stato, id: string): string {
  const g = S.guerre![id]!, [A, B] = GUERRE[id]!.parti, x = g.linea ?? 0, d = x - (g.era ?? x), M = (t: string) => t[0]!.toUpperCase() + t.slice(1);
  if (g.fase == "guerra") return Math.abs(d) < 6 ? "Negli ultimi mesi il fronte si è spostato di poco." : `Negli ultimi mesi ${d > 0 ? A : B} hanno migliorato le loro posizioni${Math.abs(x) > 45 && x > 0 == d > 0 ? " e adesso possono dettare le condizioni" : Math.abs(x) > 25 && x > 0 != d > 0 ? ", ma restano in svantaggio" : ""}.`;
  if (g.fase == "stallo" && id == "gaza") return "Gli insediamenti crescono e la trattativa non riparte.";
  if (g.fase == "stallo") return Math.abs(x) > 25 ? `${M(x > 0 ? A : B)} tengono le posizioni migliori, ma non hanno la forza di andare avanti.` : "Nessuno guadagna terreno e le scorte di munizioni si assottigliano.";
  if (g.fase == "tregua") return d > 6 ? "Le violazioni della tregua sono in aumento." : d < -6 ? "Le violazioni della tregua sono in calo." : x > 50 ? "Le violazioni della tregua restano molte." : "Le violazioni della tregua restano poche.";
  if (g.fase == "trattativa") return `I punti chiusi sono ${x} su 5${d > 0 ? `, ${d == 1 ? "uno" : d} in più dell’ultima volta` : d < 0 ? ", meno di prima: si è riaperto ciò che sembrava deciso" : g.era === undefined ? "" : ", come l’ultima volta"}.`;
  return d > 6 ? "Gli incidenti sono più frequenti di tre mesi fa." : d < -6 ? "Gli incidenti sono diminuiti." : "Gli incidenti non aumentano, ma non finiscono.";
}
const EUROPEI = ["ger", "fra", "gbr", "pol", "tur"];
/** Un governo del mondo fa la sua mossa, e la mossa conta nei mesi dopo. */
function gesto(S: Stato, id: string): string {
  const G = GUERRE[id]!, g = S.guerre![id]!, l = [...Object.entries(G.chi).map(([k, v]) => [Math.abs(v) * (nuovo(S, k) ? 2.5 : 1), k] as [number, string]), ...EUROPEI.filter((k) => !(k in G.chi)).map((k) => [0.07, k] as [number, string])].filter(([, k]) => S.leaderMondo[k] && !/ e la /.test(S.leaderMondo[k]!.nome) && S.usati["gm:" + id] !== EUROPEI.concat(Object.keys(DI)).indexOf(k)), k = pescaPesata(S, l); if (!k) return "";
  S.usati["gm:" + id] = EUROPEI.concat(Object.keys(DI)).indexOf(k); const armi = caso(S) < 1 / (1 + Math.exp(-durezza(S, k) * 0.45 * Math.sign(G.chi[k] ?? 1))), tipo = armi ? "armi" : "tavolo"; g.spinta = tra((g.spinta ?? 0) + (armi ? 1 : -1) * (k in G.chi ? 0.7 : 0.3), -1.2, 1.2);
  return `${S.leaderMondo[k]!.nome}, ${nuovo(S, k) ? "da poco " : ""}alla guida ${DI[k]}, ${pagina(S, id + tipo, GESTI[tipo])}.`;
}
/** Da quando si combatte senza pause: si torna indietro fino all'ultima tregua. */
const daQuando = (g: StatoGuerra) => { let x = SI_SPARA.includes(g.fase) ? g.dal : Infinity; for (const y of g.prima ?? []) { if (!SI_SPARA.includes(y.f)) break; x = y.dal; } return x == Infinity ? g.dal : x; };
/** La storia va avanti ogni mese, anche quando i giornali non ne parlano. */
function scorre(S: Stato, id: string) {
  const g = S.guerre![id]!; g.spinta = (g.spinta ?? 0) * 0.86; const x = g.linea ?? inizioLinea(g.fase);
  g.linea = g.fase == "trattativa" ? tra(x + (caso(S) < 0.27 / vento(S, id) ? 1 : caso(S) < 0.07 * vento(S, id) ? -1 : 0), 0, 5) : g.fase == "guerra" ? tra(x * 0.98 + (caso(S) - 0.5) * 17, -100, 100) : g.fase == "stallo" ? tra(x + (caso(S) - 0.5) * 4, -100, 100) : tra(x + (caso(S) - 0.5) * 16 + (vento(S, id) - 1) * 2.5 + (35 - x) * 0.05, 2, 98);
}
const inizioLinea = (f: Fase) => (f == "trattativa" ? 1 : f == "tregua" || f == "crisi" ? 35 : 0);
const pagina = (S: Stato, k: string, l: string[]) => { const u = "gt:" + k, i = S.usati[u] === undefined ? Math.floor(caso(S) * l.length) : (S.usati[u]! + 1) % l.length; S.usati[u] = i; return l[i] ?? ""; };
export const testoFase = (S: Stato, id: string, f: Fase, punto = false) => { const G = GUERRE[id]!, l = f == "guerra" ? (punto || !G.accende.length ? G.combatte : G.accende) : f == "stallo" ? G.ferma : f == "tregua" ? G.tace : f == "trattativa" ? G.tratta : f == "accordo" ? G.pace : f == "crisi" ? CRISI : CALMA; return pagina(S, id + f, l); };
const da = (S: Stato, x: number) => { const m = Math.max(1, S.mese - x), a = Math.floor(m / 12); return a >= 2 ? `${a} anni` : m >= 12 ? "più di un anno" : m == 1 ? "un mese" : `${m} mesi`; };
/** Come arriva fino a noi: si dice ogni tanto, non in ogni articolo. */
const effetto = (S: Stato, id: string, f: Fase) => { const G = GUERRE[id]!, k = !SI_SPARA.includes(f) ? "" : G.preme.gas && S.mondo.gas > 55 ? "gas" : G.preme.migranti && S.mondo.sahel > 56 ? "sbarchi" : ""; if (!k || S.mese - (S.usati["gi:" + k] ?? -99) < 8) return ""; S.usati["gi:" + k] = S.mese; return k == "gas" ? " In Italia si sente già sulle bollette." : " In Italia aumentano gli sbarchi."; };

/** Una svolta: cambia la fase, si sente sul Paese, finisce in prima pagina. */
export function svolta(S: Stato, id: string, a: Fase) {
  const g = S.guerre![id]!, G = GUERRE[id]!, prima = g.fase, ripresa = a == "guerra" && (prima == "tregua" || prima == "trattativa"), inizio = a == "guerra" && prima == "crisi", versoArmi = ["guerra", "crisi", "stallo"].includes(a), perche = motivo(S, id, versoArmi, a == "calma");
  g.prima = [{ f: prima, dal: g.dal }, ...(g.prima ?? [])].slice(0, 10); const combatteva = daQuando(g); g.fase = a; g.dal = S.mese; g.ultima = S.mese; if (!(prima == "guerra" && a == "stallo") && !(prima == "stallo" && a == "guerra")) g.linea = inizioLinea(a); g.era = g.linea; g.perche = perche; if (inizio) { g.inizio = S.mese; g.volte++; }
  if (inizio || ripresa) { for (const k in G.preme) spingi(S, k as Nodo, G.preme[k as Nodo]! * 5); if (id == "taiwan" || id == "iran") S.conti.crescita -= 0.25; }
  if (a == "tregua" || a == "accordo") for (const k in G.preme) spingi(S, k as Nodo, G.preme[k as Nodo]! * (a == "accordo" ? -6 : -3.5));
  const chiave = ripresa ? "ripresa" : a, grande = inizio || ripresa || a == "accordo" || (a == "tregua" && prima != "trattativa");
  const testo = testoFase(S, id, a) + (ripresa ? ` La tregua era durata ${da(S, g.prima[0]!.dal)}.` : a == "tregua" && prima != "trattativa" ? ` Si combatteva da ${da(S, combatteva)}.` : ""); g.testo = testo;
  /* in prima pagina vanno una guerra che comincia o finisce; una tregua o una ripresa solo dove si decide anche il prezzo del gas o la sicurezza europea. Il resto entra nel riepilogo */
  const notizia = inizio || a == "accordo" || ((ripresa || (a == "tregua" && prima != "trattativa")) && ["ucraina", "iran", "taiwan"].includes(id) && S.mese - (S.usati.guerreInsieme ?? -99) > 1); if (notizia) S.usati.guerreInsieme = S.mese;
  if (notizia) fatto(S, "guerra", inizio || ripresa ? 9 : a == "accordo" ? 8 : 6, { id, titolo: pagina(S, "t" + chiave, TITOLI[chiave]!).replace("{nome}", G.nome), testo, perche, nodo: G.nodo });
  if (grande) nota(S, `${G.nome}: ${inizio ? "comincia la guerra" : ripresa ? "la guerra ricomincia" : a == "accordo" ? "firmata la pace" : "le armi tacciono"}.`);
  if (id == "ucraina" && S.estero?.ucr && (ripresa || a == "guerra") && S.estero.ucr.prossimo - S.mese > 2) S.estero.ucr.prossimo = 9999;
  mediato(S, id, a);
  if ((inizio || ripresa || a == "accordo") && S.mese - (S.usati.guerraScelta ?? -99) > 11 && !S.coda.some((x) => x.t == "guerra")) { S.usati.guerraScelta = S.mese; S.coda.push({ t: "guerra", id, tipo: inizio ? "inizio" : ripresa ? "ripresa" : "fine" }); }
}
/** Chi si è offerto di mediare ci ha messo la faccia: raccoglie se le armi tacciono, paga se non succede niente. */
function mediato(S: Stato, id: string, a: Fase) {
  const g = S.guerre![id]!; if (g.italia != "media" || !g.scelta || S.ruolo != "governo") return;
  if (a == "tregua" || a == "accordo") { applica(S, { poteri: { quirinale: 3, bruxelles: 3 }, consenso: 1.2 }, `la mediazione su ${G(id)}`); fatto(S, "guerra_mediata", 7, { luogo: G(id), leader: S.governo.premier, perche: "Il governo si era offerto di mediare e una parte del lavoro è stata fatta a Roma.", nodo: GUERRE[id]!.nodo }); g.italia = undefined; }
}
const G = (id: string) => GUERRE[id]!.nome;

export function muoviGuerre(S: Stato) {
  if (!S.guerre) S.guerre = guerreIniziali(S.mese); const T = S.guerre;
  /* Gaza: la fase la decide il dossier */
  const z = DA_GAZA[S.tappe?.palestina?.id ?? "tregua"] ?? "tregua", gz = T.gaza!; if (gz.fase != z) { gz.prima = [{ f: gz.fase, dal: gz.dal }, ...(gz.prima ?? [])].slice(0, 10); if (z == "guerra" && !SI_SPARA.includes(gz.fase)) { gz.volte++; gz.inizio = S.mese; } gz.fase = z; gz.dal = S.mese; gz.linea = gz.era = inizioLinea(z); gz.ultima = S.mese; gz.perche = motivo(S, "gaza", SI_SPARA.includes(z)); }
  for (const id of IDG) {
    const g = T[id]!, G = GUERRE[id]!; if (seguita(g)) scorre(S, id);
    /* la partenza è già nei numeri del Paese: preme solo ciò che è cambiato da allora */
    const f = FATTORE[g.fase] * (["accordo", "trattativa"].includes(g.fase) && S.mese - g.dal > 14 ? 0 : 1) - FATTORE[G.via] * (g.fase == G.via && !g.prima ? 1 : tra(1 - (S.mese + 8) / 60, 0, 1)); if (id != "gaza" && Math.abs(f) > 0.02) for (const k in G.preme) spingi(S, k as Nodo, G.preme[k as Nodo]! * f);
    if (id == "gaza") continue;
    if (g.italia == "media" && SI_SPARA.includes(g.fase) && g.scelta && S.mese - g.scelta == 9 && S.ruolo == "governo") { g.italia = undefined; S.io.leadership = tra(S.io.leadership - 2, 3, 97); fatto(S, "guerra_fallita", 6, { luogo: G.nome, leader: S.governo.premier, perche: "Nove mesi di incontri senza una tregua. " + motivo(S, id, true), nodo: G.nodo }); }
    /* una svolta alla volta: il mondo ha il suo passo */
    if (S.mese - g.dal < (g.fase == "crisi" || (G.breve ?? 1) > 2 ? 2 : g.fase == "accordo" ? 18 : 3) || S.mese - (S.usati.guerra ?? -99) < 2) continue;
    const s = strade(S, id), p = s.reduce((t, x) => t + x[0], 0); if (caso(S) >= p) continue; const a = pescaPesata(S, s); if (a) { svolta(S, id, a); if (a != "stallo" && a != "crisi" && a != "calma") S.usati.guerra = S.mese; }
  }
  /* il punto sulle guerre: un solo articolo ogni tre mesi, con tutte. Quello che è successo a ognuna resta nella sua pagina */
  if (S.mese - (S.usati.guerreInsieme ?? S.mese - 3 + (((S.mese % 3) + 3) % 3)) < 3) return; S.usati.guerreInsieme = S.mese; const aperte = IDG.filter((k) => seguita(T[k]!)); if (!aperte.length) return;
  for (const id of aperte) {
    const g = T[id]!, armi = SI_SPARA.includes(g.fase) || g.fase == "crisi", testo = testoFase(S, id, g.fase, true), chiave = `gt:${id}${g.fase}:${S.usati["gt:" + id + g.fase]}`, fresco = S.usati[chiave] === undefined || S.mese - S.usati[chiave]! > 14; if (fresco) S.usati[chiave] = S.mese;
    g.ultima = S.mese; const dopo = evoluzione(S, id), mossa = gesto(S, id), r = rotta(S, id); g.perche = motivo(S, id, armi);
    const tempo = id == "gaza" ? "" : `${g.fase == "tregua" ? "Le armi tacciono da" : g.fase == "trattativa" ? "Si tratta da" : g.fase == "crisi" ? "La crisi è aperta da" : "Si combatte da"} ${da(S, SI_SPARA.includes(g.fase) ? daQuando(g) : g.dal)}.`; g.testo = [fresco ? testo : "", dopo, mossa, tempo, r].filter(Boolean).join(" ");
  }
  /* si racconta quella che si è mossa di più, le altre in una riga */
  const mosso = (k: string) => { const g = T[k]!; return (S.mese - g.dal < 3 ? 60 : 0) + Math.abs((g.linea ?? 0) - (g.era ?? g.linea ?? 0)) + (S.mese - (S.usati["gp:" + k] ?? -20)) * 2 + ({ ucraina: 12, gaza: 12 }[k] ?? 0); }, primo = [...aperte].sort((a, b) => mosso(b) - mosso(a))[0]!, g = T[primo]!; S.usati["gp:" + primo] = S.mese;
  const altre = (f: Fase[], d: string) => { const l = aperte.filter((k) => k != primo && f.includes(T[k]!.fase)).map(G); return l.length ? `${d} ${l.join(", ").replace(/, ([^,]*)$/, " e $1")}.` : ""; };
  const testo = [`${GUERRE[primo]!.nome}. ${evoluzione(S, primo)} ${rotta(S, primo)}`.trim(), altre(["guerra", "stallo"], "Si combatte ancora:"), altre(["tregua"], "Tregua:"), altre(["trattativa"], "Si tratta:"), altre(["crisi"], "Tensione alta:")].filter(Boolean).join(" ") + effetto(S, primo, g.fase); for (const k of aperte) T[k]!.era = T[k]!.linea;
  fatto(S, "guerra_punto", 3, { id: primo, titolo: ["Le guerre nel mondo, tre mesi dopo", "Dove si combatte e dove si tratta", "La mappa delle guerre"][Math.floor((S.mese + 9) / 3) % 3]!, testo, nodo: GUERRE[primo]!.nodo });
}

/** Una partita già cominciata: si ricostruisce che cosa è successo nel mondo dal maggio 2027 a oggi, senza toccare i numeri del Paese. */
export function guerreRecuperate(S: Stato): NonNullable<Stato["guerre"]> {
  const T = structuredClone(S), oggi = S.mese; T.guerre = guerreIniziali(); T.coda = []; T.fatti = []; T.ruolo = "opposizione"; delete T.usati.guerra;
  for (T.mese = -7; T.mese <= oggi; T.mese++) { if (T.mese == oggi - 3 && S.estero?.ucr && S.estero.ucr.prossimo < 9000 && SI_SPARA.includes(T.guerre.ucraina!.fase)) { const u = T.guerre.ucraina!; u.prima = [{ f: u.fase, dal: u.dal }, ...(u.prima ?? [])]; u.fase = "tregua"; u.dal = T.mese; } muoviGuerre(T); }
  IDG.forEach((id, i) => { const g = T.guerre![id]!; g.ultima = oggi - (i % 3); delete g.testo; }); return T.guerre;
}

/** Le crisi aggiunte dopo: una partita già cominciata le riceve al punto in cui sarebbero oggi. */
export function guerreMancanti(S: Stato) { const via = IDG.filter((k) => !S.guerre![k]); if (!via.length) return; const T = guerreRecuperate(S); for (const k of via) S.guerre![k] = T[k]!; S.guerre = Object.fromEntries(IDG.map((k) => [k, S.guerre![k]!])); }

/* ---------- L'Italia ---------- */
export type Posto = "aiuta" | "media" | "fuori" | "ricostruisci" | "osserva" | "niente";
export interface Mossa { id: Posto; nome: string; cosa: string; assi: Assi; eff: Effetto }
export function mosse(S: Stato, m: { id: string; tipo: "inizio" | "ripresa" | "fine" }): Mossa[] {
  const X = GUERRE[m.id]!, g = S.ruolo == "governo", umano = ["sudan", "kashmir", "cuba"].includes(m.id);
  if (m.tipo == "fine") return [
    { id: "ricostruisci", nome: g ? "Metti soldi e imprese nella ricostruzione" : "Chiedi un piano italiano per la ricostruzione", cosa: g ? "Costa 1,2 miliardi. Le imprese italiane lavorano, qualcuno dirà che servivano qui." : "Le imprese apprezzano. Chi aspetta un ospedale nuovo, meno.", assi: { u: 3 }, eff: { una: 1.2, voci: { industria: 1.6 }, poteri: { imprese: 4, bruxelles: 3 }, gruppi: { imp: 1.5, ope: -0.6 } } },
    { id: "osserva", nome: g ? "Manda soldati a sorvegliare la pace" : "Sostieni una missione di pace italiana", cosa: "Prestigio e responsabilità. Se la pace si rompe, ci sono italiani in mezzo.", assi: { d: 2, u: 2 }, eff: { una: 0.4, poteri: { quirinale: 4, bruxelles: 3, movimenti: -2 }, correnti: { pace: -1 } } },
    { id: "niente", nome: g ? "Applaudi e pensa ai problemi di casa" : "Di’ che adesso si pensi all’Italia", cosa: "Nessuna spesa. All’estero ti ascolteranno un po’ meno.", assi: { u: -3 }, eff: { poteri: { bruxelles: -3 }, gruppi: { ope: 0.6 } } },
  ];
  return [
    { id: "aiuta", nome: (g ? "Aiuta" : "Chiedi di aiutare") + `: ${X.aiuto}`, cosa: umano ? "Soldi, medici e tende. Costa 0,4 miliardi e non sposta il fronte." : g ? "Costa 0,8 miliardi. Contenti gli alleati europei, contrarie le piazze e chi ha idee pacifiste." : "Ti avvicina agli alleati europei e ti allontana dalle piazze.", assi: umano ? { u: 2, s: -2 } : { d: 6, u: 4 }, eff: umano ? { una: 0.4, poteri: { chiesa: 4, movimenti: 2 } } : { una: 0.8, voci: { difesa: 1.4 }, poteri: { bruxelles: 4, movimenti: -5, chiesa: -2 }, correnti: { pace: 2 }, gruppi: { gio: -0.8 } } },
    { id: "media", nome: g ? "Offri Roma come sede della trattativa" : "Chiedi che l’Italia faccia da mediatore", cosa: g ? "Costa poco, ma ci metti la faccia: se tra nove mesi si spara ancora, il fallimento è tuo." : "Piace a cattolici e pacifisti. Chi vuole una scelta netta la chiama prudenza.", assi: { d: -3, u: 2 }, eff: { una: 0.1, poteri: { chiesa: 4, quirinale: 2, movimenti: 2 }, correnti: { pace: -1 } } },
    { id: "fuori", nome: g ? "Resta fuori" : "Chiedi di restarne fuori", cosa: "Nessuna spesa e nessun soldato. Gli altri governi europei prendono nota.", assi: { d: -5, u: -5 }, eff: { poteri: { bruxelles: -5, quirinale: -2, movimenti: 2 }, correnti: { pace: -2 } } },
  ];
}
export const comeLaPrendono = (S: Stato, x: Mossa) => Object.values(S.partiti).filter((p) => p.id != S.io.partito && (S.ruolo == "governo" ? S.governo.partiti.includes(p.id) : p.polo && p.polo == S.partiti[S.io.partito]!.polo)).map((p) => ({ p, v: vicinanza(p.pos, x.assi) })).filter((x) => Math.abs(x.v) > 0.6);
function effettoMossa(x: Mossa, gov: boolean): Effetto { const e = structuredClone(x.eff); if (!gov) { delete e.una; delete e.voci; for (const k in e.poteri) e.poteri[k as keyof typeof e.poteri]! *= 0.4; } return e; }
/** Fino al 28 dicembre la stessa domanda tornava dopo ogni risposta: resta la prima risposta, le ripetizioni si annullano e la partita prosegue. */
export function scioglieRipetute(S: Stato) {
  const m = S.coda.find((x) => x.t == "guerra"); if (!m || m.t != "guerra" || !S.guerre?.[m.id]) return; const X = GUERRE[m.id]!, testo = (x: Mossa) => `${X.nome}: ${x.nome[0]!.toLowerCase() + x.nome.slice(1)}.`, date = S.diario.filter((d) => d.m == S.mese && mosse(S, m).some((x) => testo(x) == d.t)); if (!date.length) return;
  const prima = date.at(-1)!, togli = date.slice(0, -1), contrario = (o?: Partial<Record<string, number>>) => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, -v!]));
  for (const d of togli) { const x = mosse(S, m).find((y) => testo(y) == d.t)!, e = effettoMossa(x, S.ruolo == "governo"); applica(S, { voci: contrario(e.voci), poteri: contrario(e.poteri), correnti: contrario(e.correnti), gruppi: contrario(e.gruppi), una: e.una && -e.una, assi: contrario(x.assi) } as Effetto, X.nome); for (const { p, v } of comeLaPrendono(S, x)) p.fiducia = tra(p.fiducia - tra(v, -3, 3) * 1.4, 2, 98); }
  const id = mosse(S, m).find((x) => testo(x) == prima.t)!.id; S.guerre[m.id]!.italia = id == "aiuta" || id == "media" || id == "fuori" ? id : undefined; S.diario = S.diario.filter((d) => !togli.includes(d)); let visto = false; S.fatti = S.fatti.filter((f) => f.tipo != "guerra_italia" || (!visto && (visto = true))); S.coda = S.coda.filter((x) => x != m);
}
export function scegliGuerra(S: Stato, m: { id: string; tipo: "inizio" | "ripresa" | "fine" }, id: Posto): string {
  const x = mosse(S, m).find((y) => y.id == id)!, g = S.guerre![m.id]!, gov = S.ruolo == "governo", loro = comeLaPrendono(S, x); g.scelta = S.mese; g.italia = id == "aiuta" || id == "media" || id == "fuori" ? id : undefined;
  applica(S, { ...effettoMossa(x, gov), assi: x.assi }, GUERRE[m.id]!.nome);
  for (const { p, v } of loro) p.fiducia = tra(p.fiducia + tra(v, -3, 3) * 1.4, 2, 98);
  if (gov) fatto(S, "guerra_italia", 5, { luogo: GUERRE[m.id]!.nome, leader: S.governo.premier, scelta: x.nome[0]!.toLowerCase() + x.nome.slice(1), nodo: GUERRE[m.id]!.nodo }); nota(S, `${GUERRE[m.id]!.nome}: ${x.nome[0]!.toLowerCase() + x.nome.slice(1)}.`);
  const no = loro.filter((y) => y.v < 0).map((y) => y.p.nome), si = loro.filter((y) => y.v > 0).map((y) => y.p.nome), n = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
  return [no.length ? `Tra i tuoi alleati non ${no.length > 1 ? "sono" : "è"} d’accordo ${n(no)}.` : "", si.length ? `D’accordo ${n(si)}.` : "", { aiuta: "La posizione dell’Italia ora è chiara.", media: gov ? "Gli inviti partono da Palazzo Chigi: adesso devono rispondere gli altri." : "La proposta è sui giornali: il governo deve rispondere.", fuori: "L’Italia resta a guardare.", ricostruisci: "Le prime imprese partono in primavera.", osserva: "Il Parlamento discuterà la missione.", niente: "La notizia scivola a pagina dodici." }[id]].filter(Boolean).join(" ");
}
export const nomeFase = (f: Fase) => FASI[f].nome;
