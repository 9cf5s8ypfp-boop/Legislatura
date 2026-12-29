/* Fatti che succedono in ogni partita, a una data precisa: nell'aprile 2030 il Movimento 5 Stelle cambia guida e linea, nell'aprile 2031 tocca al Partito Democratico. Chi guida uno dei due partiti può provare a vincere la sfida. */
import { GRUPPI } from "../contenuti/paese";
import { caso, tra } from "./caso";
import { intenzioni } from "./elezioni";
import { iniziaFazioni } from "./fazioni";
import { cade, cambiaLeader, camereSciolte, crea, fatto, nota, scioglie } from "./politica";
import type { Asse, Assi, Gruppo, Momento, Partito, Stato } from "./tipi";

export const DATE = { m5: 27, pd: 39 } as const;
type Quale = keyof typeof DATE;
export const ORIGINI = "Movimento delle origini", CIVICI = "Sindaci e civici";
const SFIDA: Record<Quale, { corrente: string; capo: string; assi: Assi; cosa: string }> = {
  m5: { corrente: ORIGINI, capo: "Alessandro Di Battista", assi: { u: -5, e: -4, s: -1.5, d: -1.5 }, cosa: "due mandati, beni comuni e nessun potere ai capi" },
  pd: { corrente: CIVICI, capo: "Silvia Salis", assi: { e: 1.5, s: 1 }, cosa: "amministrare bene, unire e parlare a chi non vota più" },
};
export const fatta = (S: Stato, k: Quale) => S.usati["svolta:" + k] !== undefined;
/** Fino alla data la guida di quei due partiti non cambia per caso. */
export const attesa = (S: Stato, id: string) => (id == "m5" || id == "pd") && !fatta(S, id);

const sposta = (p: Partito, assi: Assi) => { for (const a in assi) p.pos[a as Asse] = tra(p.pos[a as Asse] + assi[a as Asse]!, -10, 10); };
/** Il campo di centrodestra: chi è conservatore o liberale in economia. */
const aDestra = (p: Partito) => p.pos.s > 2 && p.pos.e > 0;
/** Ridistribuisce i voti: chi arriva ne prende soprattutto agli alleati, un po' a chi sta fuori dalle coalizioni, poco agli avversari. */
function porta(S: Stato, p: Partito, quota: number, nuovo: Partito | undefined, prima: Record<string, number>) {
  const altri = Object.values(S.partiti).filter((x) => x != p && x != nuovo), T = { ...prima }, s = nuovo ? 4 : 0, serve = Math.max(0, quota + s - prima[p.id]!);
  /* quanto può perdere ognuno, al massimo */
  const lontano = (x: Partito) => x.polo != p.polo && x.pos.s - p.pos.s > 6, somma = (l: Partito[]) => l.reduce((t, x) => t + prima[x.id]!, 0) || 1, destra = somma(altri.filter(lontano)), fuori = somma(altri.filter((x) => !lontano(x) && (!x.polo || x.polo != p.polo)));
  const cede = (x: Partito) => prima[x.id]! * (lontano(x) ? Math.min(0.08, (p.id == "m5" ? 0.6 : 1.5) / destra) : x.id == S.io.partito ? 0.05 : !x.polo || x.polo != p.polo ? Math.min(0.35, 3.5 / fuori) : x.id == "m5" ? 0.24 : x.id == "pd" ? 0.2 : 0.38);
  const tot = altri.reduce((t, x) => t + cede(x), 0), k = Math.min(1, serve / (tot || 1)); let presi = 0; for (const x of altri) { const v = cede(x) * k; T[x.id] = prima[x.id]! - v; presi += v; if (aDestra(x)) S.usati.daRiprendere = (S.usati.daRiprendere ?? 0) + v; }
  T[p.id] = prima[p.id]! + presi - s; if (nuovo) T[nuovo.id] = s; imposta(S, T);
}
/** Sposta i consensi finché le intenzioni di voto sono quelle volute. */
export function imposta(S: Stato, T: Record<string, number>) { for (let i = 0; i < 20; i++) { const q = intenzioni(S); for (const x of Object.values(S.partiti)) x.base *= tra(T[x.id]! / Math.max(0.05, q[x.id]!), 0.5, 2) ** 0.8; } }
/** Chi escludeva il partito di prima esclude anche quello che ne nasce. */
const stessiMuri = (S: Stato, da: string, a: string) => { for (const x of Object.values(S.partiti)) if (x.idea.maiCon.includes(da) && !x.idea.maiCon.includes(a)) x.idea.maiCon.push(a); };
const libero = (S: Stato, nome: string, p: Partito) => !Object.values(S.partiti).some((x) => x != p && x.leader == nome);

/** Il partito prende le idee di chi ha vinto. */
function vira(S: Stato, k: Quale, vecchio: string) {
  const p = S.partiti[k]!, mio = S.io.partito == k; sposta(p, SFIDA[k].assi);
  if (k == "m5") {
    p.idea = { ...p.idea, corrente: ORIGINI, ala: ["Contiani", 0.3, { u: 3, e: 2, d: 1 }] };
    const q = intenzioni(S), ora = q.m5!; porta(S, p, tra(ora + (mio ? 3 : 5), mio ? 11 : 14, Math.max(ora, 21)), undefined, q); p.unita = tra(p.unita + 6, 20, 90);
    fatto(S, "svolta_m5", 10, { nuovo: p.leader, vecchio }); return `${vecchio} perde la guida del Movimento 5 Stelle. Al voto degli iscritti vince ${p.leader}, con la corrente delle origini: il partito diventa più radicale, contro il riarmo e i vincoli di Bruxelles. I sondaggi lo danno al ${Math.round(intenzioni(S).m5!)}%. Chi stava con ${vecchio} resta in minoranza.`;
  }
  p.idea = { ...p.idea, corrente: "Centrosinistra civico", ala: ["Sinistra del lavoro", 0.3, { e: -3, d: -2 }] };
  const q = intenzioni(S), n = esceSchlein(S, p), ora = q[k]!; porta(S, p, tra(ora + (mio ? 6 : 11), mio ? 23 : 26, Math.max(ora, 34)), n, q); p.unita = tra(p.unita + 14, 20, 90); p.fiducia = tra(Math.max(p.fiducia, 50), 5, 90);
  if (S.governo.partiti.includes(k)) entusiasmo(S, 5); fatto(S, "svolta_pd", 10, { nuovo: p.leader, vecchio });
  return `${p.leader} vince le primarie e guida il Partito Democratico al posto di ${vecchio}. I sondaggi lo danno al ${Math.round(intenzioni(S)[k]!)}%.${n ? ` Elly Schlein lascia il partito e fonda ${n.nome}, nel centrosinistra${n.camera ? `: la seguono ${n.camera} deputati` : ""}.` : ""}`;
}
/** Chi ha perso le primarie se ne va con una parte degli eletti e resta nello stesso campo. */
function esceSchlein(S: Stato, p: Partito): Partito | undefined {
  if (!libero(S, "Elly Schlein", p) || p.leader == "Elly Schlein") return;
  const q = 0.17, n = crea(S, "Alternativa Progressista", { ...p.pos }, p.base * q, { id: "schlein", colore: "#b0427a", polo: p.polo, temi: ["salari", "sanita", "casa"], aree: [...p.aree], camera: Math.round(p.camera * q), senato: Math.round(p.senato * q), fiducia: p.fiducia, unita: 78, spinta: 0.05,
    idea: { ...structuredClone(p.idea), corrente: "Socialdemocrazia ecologista", ala: ["Movimentisti", 0.25, { e: -2, s: -2 }] } });
  stessiMuri(S, p.id, n.id); sposta(n, { e: -3, s: -2 }); n.leader = "Elly Schlein"; p.base *= 1 - q; p.camera -= n.camera; p.senato -= n.senato;
  if (S.governo.partiti.includes(p.id) && !S.governo.tecnico) S.governo.partiti.push(n.id);
  nota(S, `Elly Schlein lascia il Partito Democratico e fonda ${n.nome}.`); return n;
}
const entusiasmo = (S: Stato, v: number) => { for (const g in GRUPPI) S.giudizio[g as Gruppo] = tra(S.giudizio[g as Gruppo] + v, 5, 92); };
/** Il consenso personale di Silvia Salis: vale quando arriva a Palazzo Chigi, e con gli anni si consuma. */
export function lunaDiMiele(S: Stato) {
  /* arrivare a Palazzo Chigi senza passare dalle urne non porta entusiasmo: porta sospetti, anche tra gli alleati */
  if (S.governo.premier == SFIDA.pd.capo && S.mese != S.inizioLeg && S.usati["svolta:pd"] !== undefined && S.mese - S.usati["svolta:pd"]! < 6 && !S.governo.tecnico) { entusiasmo(S, -4); for (const p of S.governo.partiti) if (p != "pd") S.partiti[p]!.fiducia = tra(S.partiti[p]!.fiducia - 9, 2, 98); return; }
  if (S.governo.premier == SFIDA.pd.capo && S.usati["svolta:pd"] !== undefined && S.partiti.pd?.leader == SFIDA.pd.capo) entusiasmo(S, Math.max(0, 7 - (S.mese - S.usati["svolta:pd"]!) * 0.08)); }

/** Caduto il governo Schlein, il Partito Democratico ha una guida nuova e sondaggi più alti dei suoi seggi: può preferire le urne a un governo nato in Parlamento. */
export function chiedeIlVoto(S: Stato): boolean {
  const p = S.partiti.pd; if (!p || S.usati["svolta:pd"] !== S.mese || p.leader != SFIDA.pd.capo || S.io.partito == "pd" || S.governo.premier != "Elly Schlein" || camereSciolte(S) || S.scadenza - S.mese < 7 || !S.coda.some((m) => m.t == "formazione")) return false;
  const cresce = intenzioni(S).pd! - (S.ultime?.voti.pd ?? 0); if (caso(S) > tra(0.45 + cresce * 0.03, 0.3, 0.8)) return false; versoIlVoto(S, cresce); return true;
}
/** Le Camere si sciolgono; chi c'era resta per gli affari correnti. */
export function versoIlVoto(S: Stato, cresce: number) {
  S.coda = S.coda.filter((m) => m.t != "formazione" && m.t != "campagna"); S.tentativi = []; delete S.tavolo; scioglie(S, 3);
  S.coda.push({ t: "avviso", titolo: "Si torna a votare", testo: `${SFIDA.pd.capo} rinuncia a un governo nato in Parlamento${cresce > 1 ? ", con i sondaggi in salita," : ""} e chiede le urne. Gli alleati non trovano un altro nome. Il Presidente scioglie le Camere: il governo ${S.governo.nome} resta solo per gli affari correnti.` }, { t: "campagna" });
}
/** Se un governo Schlein cade prima dell'aprile 2031, il partito non aspetta: arrivano subito Salis e la fine dell'alleanza rossoverde. */
const caduta = (S: Stato) => S.mese <= DATE.pd + 1 && S.diario.some((d) => d.m <= S.mese && d.t.startsWith("Cade il governo Schlein"));
/** Gli annunci si leggono in ordine, prima di tutto il resto. */
const annuncia = (S: Stato, m: Extract<Momento, { t: "avviso" }>) => { let i = 0; while (S.coda[i]?.t == "avviso") i++; S.coda.splice(i, 0, m); };

/** In aprile, ogni partita. Se la data è passata da tempo il fatto entra come storia già avvenuta. */
export function muoviSvolte(S: Stato, storia = false) {
  if (!storia) rimonta(S); const ora = caduta(S);
  /* le partite che avevano già visto un'altra guida dopo quel congresso */
  const m = S.partiti.m5; if (storia && m && fatta(S, "m5") && m.leader == "Virginia Raggi" && libero(S, SFIDA.m5.capo, m)) { m.leader = SFIDA.m5.capo; if (S.io.partito == "m5") S.io.nome = m.leader; if (S.governo.premier == "Virginia Raggi") S.governo.premier = m.leader; sposta(m, { u: -2, e: -1.5, d: -0.5 }); const q = intenzioni(S); porta(S, m, tra(q.m5! + 5, 14, Math.max(q.m5!, 21)), undefined, q); nota(S, `${m.leader} guida ora ${m.nome}.`); }
  for (const k of ["m5", "pd"] as const) {
    const p = S.partiti[k]; const subito = k == "pd" && ora; if (fatta(S, k) || (S.mese < DATE[k] && !subito) || !p) continue; const tardi = S.mese > DATE[k] + 1;
    if (S.io.partito == k) { if (!storia && !camereSciolte(S) && !S.coda.some((m) => m.t == "congresso" || m.t == "formazione")) sfida(S, k); continue; }
    const premier = !S.governo.tecnico && S.governo.premier == p.leader, x = SFIDA[k];
    if (subito ? camereSciolte(S) : storia ? !tardi || premier : S.coda.some((m) => m.t == "formazione") || (k == "pd" && camereSciolte(S))) continue; const passato = storia && !subito;
    S.usati["svolta:" + k] = passato ? DATE[k] : S.mese; const vecchio = p.leader, gia = vecchio == x.capo;
    const u = p.unita; if (!gia) cambiaLeader(S, p, k == "m5" ? "ha vinto la corrente delle origini" : "l’hanno deciso le primarie", libero(S, x.capo, p) ? x.capo : undefined); p.unita = u;
    if (passato) { const d = S.diario.find((y) => y.t.startsWith(p.leader + " guida ora")); if (d) d.m = DATE[k]; }
    const testo = gia && k == "pd" ? vira(S, k, "Elly Schlein") : vira(S, k, vecchio); delete S.tavolo;
    if (passato) S.diario.sort((a, b) => b.m - a.m);
    const m = { t: "avviso" as const, titolo: k == "m5" ? (vecchio == "Giuseppe Conte" ? "Conte perde il Movimento" : "Il Movimento torna alle origini") : `${p.leader} alla guida del Pd`, testo: (passato ? `È successo nell’aprile del ${k == "m5" ? 2030 : 2031}. ` : "") + testo };
    annuncia(S, m);
    /* chi perde il partito perde anche Palazzo Chigi */
    if (premier && !gia && !camereSciolte(S)) cade(S, `${vecchio} non guida più ${p.nome} e lascia Palazzo Chigi.`);
  }
  if (!storia || ora) dividiAvs(S, ora); arrivaAppendino(S, storia);
}

/* ---------- Alternativa Progressista cambia guida ---------- */
export const CIVILE = "Chiara Appendino";
const DIRITTI = ["matrimonio", "carbontax", "finevita", "rinnovabili", "consenso", "suolo", "cittadinanza", "treni", "parita", "comunitaen", "aborto", "plastica", "congedi", "alberi", "dissesto", "no_atomo", "mod_l194", "educaz", "nonnati", "femminicidio"];
/** Con Di Battista alla guida del Movimento chi è più moderato se ne va: Appendino entra in Alternativa Progressista e la guida, Schlein esce di scena. Il partito vive di diritti civili e ambiente. */
function arrivaAppendino(S: Stato, storia: boolean) {
  const p = S.partiti.schlein, m = S.partiti.m5, vecchio = p?.leader ?? ""; if (!p || !m || S.usati["svolta:ap"] !== undefined || m.leader != SFIDA.m5.capo || !libero(S, CIVILE, p) || S.governo.premier == vecchio || S.coda.some((x) => x.t == "elezioni") || (!storia && p.nato >= S.mese)) return;
  S.usati["svolta:ap"] = S.mese; const prima = intenzioni(S), f = p.fiducia, passano = Math.min(prima.m5! * 0.14, 1.6);
  if (vecchio != CIVILE) cambiaLeader(S, p, "è arrivata dal Movimento 5 Stelle", CIVILE); p.fiducia = f; p.unita = tra(p.unita + 5, 20, 90); S.usati["ex:Elly Schlein"] = S.mese; delete S.usati["ex:" + CIVILE];
  p.pos = { e: -4, u: 6, s: -9, a: 8, d: -4 }; p.temi = ["territorio", "energia", "giovani"]; p.aree = [1.12, 1.05, 0.82];
  p.idea = { ...p.idea, corrente: "Diritti civili ed ecologia", vuole: DIRITTI, mai: p.idea.mai.filter((l) => !DIRITTI.includes(l)), ala: ["Ecologisti pragmatici", 0.3, { e: 3, u: 1 }], vive: { diritti: 0.4, ecologia: 0.4 } };
  /* la segue una piccola parte degli eletti e degli elettori; tutti gli altri restano dove sono */
  const c = Math.round(m.camera * 0.12), s = Math.round(m.senato * 0.12); m.camera -= c; p.camera += c; m.senato -= s; p.senato += s; m.unita = tra(m.unita + 2, 20, 96);
  imposta(S, { ...prima, m5: prima.m5! - passano, schlein: prima.schlein! + passano });
  for (const a in S.ministri) { const x = S.ministri[a as keyof typeof S.ministri]!; if (x.nome == CIVILE && S.governo.partiti.includes("schlein")) x.partito = "schlein"; }
  if (S.io.partito == "schlein") { S.io.nome = p.leader; correnti(S); } delete S.tavolo;
  fatto(S, "svolta_ap", 10, { nuovo: CIVILE, vecchio, p: p.nome }); nota(S, `${CIVILE} lascia il ${m.nome} ed entra in ${p.nome}.`);
  annuncia(S, { t: "avviso", titolo: `${CIVILE} guida ${p.nome}`, testo: `Con ${m.leader} il Movimento ha preso una strada che ${CIVILE}, più moderata, non condivide. Entra in ${p.nome} e ne prende la guida${c ? `: la ${c == 1 ? "segue un deputato" : `seguono ${c} deputati`}` : ""}.${vecchio == "Elly Schlein" ? " Elly Schlein lascia la politica di primo piano." : ""} Il partito punta tutto su diritti civili e ambiente. I sondaggi lo danno al ${Math.round(intenzioni(S).schlein!)}%.` });
}
/** Se il partito lo guida chi gioca, la sfida passa dal congresso e si può vincere. */
function sfida(S: Stato, k: Quale) {
  const x = SFIDA[k]; S.usati["svolta:" + k] = S.usati.congresso = S.mese; if (S.partiti[k]!.leader == x.capo) return;
  const l = (S.fazioni ??= []), f = l.find((y) => y.nome == x.corrente); if (f) { f.peso = Math.max(f.peso, 30); if (libero(S, x.capo, S.partiti[k]!)) f.capo = x.capo; } else l.push({ nome: x.corrente, capo: x.capo, peso: 28, base: 24, assi: { ...x.assi }, cosa: x.cosa, umore: 24, posti: 0 });
  S.coda.push({ t: "congresso", sfidante: x.corrente });
}
export const eSfida = (S: Stato, corrente?: string) => (["m5", "pd"] as const).find((k) => k == S.io.partito && corrente == SFIDA[k].corrente && S.usati["svolta:" + k] == S.usati.congresso);
/** Dopo un congresso perso contro quella corrente, il partito cambia strada davvero. */
export function dopoCongresso(S: Stato, corrente: string | undefined, vecchio: string): string { const k = eSfida(S, corrente); if (!k) return ""; const t = vira(S, k, vecchio); S.io.leadership = k == "pd" ? 72 : 60; return t; }

/* ---------- Alleanza Verdi e Sinistra si divide ---------- */
const QUOTE = { av: 6, verdi: 5 } as const;
const VERDI = ["alberi", "plastica", "suolo", "treni", "dentista", "bodycam", "ultraricchi", "disarmo", "palestina", "cittadinanza", "accoglienza", "educaz", "consenso", "casepop", "no_atomo", "no_sicurezza25", "no_albania"], SINISTRA = ["patrimoniale", "scalamobile", "rendita", "quattrogiorni", "casepop", "contratti", "libreprof", "dentista", "ultraricchi", "disarmo", "palestina", "stopfondi", "cittadinanza", "accoglienza", "no_jobsact", "no_sicurezza25", "no_sicurezza26", "no_bossifini", "no_albania", "no_atomo"];
/** Alle prime politiche dopo l'aprile 2030 la lista comune finisce: Sinistra Italiana e Verdi Italiani corrono ognuno col suo simbolo. */
function dividiAvs(S: Stato, ora: boolean) {
  const p = S.partiti.av, manca = S.scadenza - S.mese; if (!p || S.usati["svolta:av"] !== undefined || (!ora && S.mese <= DATE.m5) || manca < 1 || (!ora && manca > 4)) return;
  S.usati["svolta:av"] = S.mese; const prima = intenzioni(S), k = QUOTE.verdi / (QUOTE.av + QUOTE.verdi), vecchio = p.nome, m5 = S.partiti.m5?.pos ?? { e: -6.5, u: -3, s: -5, a: 4, d: -9 }, pp = S.partiti.pp?.pos ?? { e: -10, u: -5, s: -8, a: 6, d: -10 };
  const v = crea(S, "Verdi Italiani", { ...p.pos }, p.base * k, { id: "verdi", sigla: "VI", colore: p.colore, polo: p.polo, temi: ["territorio", "energia", "casa"], aree: [...p.aree], camera: Math.round(p.camera * k), senato: Math.round(p.senato * k), fiducia: p.fiducia, unita: 74, spinta: 0,
    idea: { ...structuredClone(p.idea), corrente: "Ecosocialismo", vuole: VERDI, ala: ["Verdi europei", 0.35, { u: 3, e: 2 }], vive: { ecologia: 0.4, pace: 0.2, diritti: 0.15 } } });
  sposta(v, { e: 1, u: 1, a: 1, d: 2 }); if (libero(S, "Angelo Bonelli", v) && S.usati["ex:Angelo Bonelli"] === undefined) v.leader = "Angelo Bonelli"; stessiMuri(S, "av", "verdi");
  p.base *= 1 - k; p.camera -= v.camera; p.senato -= v.senato; p.nome = "Sinistra Italiana"; p.sigla = "SI"; p.colore = "#9c2a4a"; p.temi = ["salari", "casa", "sanita"]; p.spinta = 0; for (const a in p.pos) p.pos[a as Asse] = (m5[a as Asse] + pp[a as Asse]) / 2;
  p.idea = { ...p.idea, corrente: "Socialismo del lavoro", vuole: SINISTRA, ala: ["Sinistra sociale", 0.3, { e: -2, d: -1 }], vive: { conflitto: 0.3, pace: 0.25, salari: -0.2 } };
  if (S.governo.partiti.includes("av")) S.governo.partiti.push("verdi"); if (S.lista?.con.includes("av")) S.lista.con.push("verdi");
  if (S.ultime?.voti.av !== undefined) { S.ultime.voti.verdi = S.ultime.voti.av * k; S.ultime.voti.av *= 1 - k; }
  /* i punti che mancano li perde solo Fratelli d'Italia: tutti gli altri restano dove sono */
  const T = { ...prima }, tot = prima.av!, voglio = QUOTE.av + QUOTE.verdi, tolti = tra(voglio - tot, 0, (prima.fdi ?? 0) * 0.4), nuovo = tot + tolti; if (tolti) T.fdi! -= tolti; S.usati.daRiprendere = (S.usati.daRiprendere ?? 0) + tolti; T.av = nuovo * (1 - k); T.verdi = nuovo * k; imposta(S, T);
  fatto(S, "svolta_av", 10, { vecchio, uno: p.nome, due: v.nome, leader: p.leader, altro: v.leader }); nota(S, `${vecchio} si divide: nascono ${p.nome} e ${v.nome}.`); delete S.tavolo;
  const mio = S.io.partito == "av"; if (mio) correnti(S);
  annuncia(S, { t: "avviso", titolo: `${vecchio} si divide`, bivio: mio, testo: `Alle elezioni ognuno va col suo simbolo. ${p.nome}, con ${p.leader}, si mette tra il Movimento 5 Stelle e Potere al Popolo: parte dal ${Math.round(T.av)}%. ${v.nome}, con ${v.leader}, sceglie l’ecosocialismo e parte dal ${Math.round(T.verdi)}%.${mio ? " Tu da che parte stai?" : ""}` });
}
/** Chi vota a destra si mobilita: nei mesi di campagna quel campo recupera quasi tutto quello che ha perso. */
function rimonta(S: Stato) {
  const manca = S.scadenza - S.mese; if (!S.usati.daRiprendere || manca < 1 || manca > 3) return; const q = intenzioni(S), l = Object.values(S.partiti).filter(aDestra), tot = l.reduce((t, p) => t + q[p.id]!, 0), capo = S.partiti[S.governo.partiti[0] ?? ""], /* chi governa ha qualcosa da difendere, e i suoi vanno a votare di più */ alla = !S.governo.tecnico && !!capo && aDestra(capo), /* al primo mandato la destra è ancora unita e vicina: recupera di più */ primo = S.legislatura == 20 && S.contro?.primarie?.polo == "cl", torna = Math.min((S.usati.daRiprendere ?? 0) * (alla ? (primo ? 0.4 : 0.36) : primo ? 0.285 : 0.265), alla ? (primo ? 4.7 : 4.2) : primo ? 3.3 : 3.1); if (!tot || tot > 60) return;
  const T: Record<string, number> = {}; for (const k in q) T[k] = q[k]! * (aDestra(S.partiti[k]!) ? 1 + torna / tot : 1 - torna / (100 - tot)); imposta(S, T); if (manca == 1) delete S.usati.daRiprendere;
}
/** Le correnti di prima non hanno più senso nel partito nuovo. */
function correnti(S: Stato) { delete S.fazioni; iniziaFazioni(S); if (S.io.partito == "av") S.fazioni = S.fazioni!.filter((f) => f.nome != "Verdi europei"); }
/** Chi guidava la vecchia alleanza sceglie con quale delle due metà continuare. */
export function scegliMeta(S: Stato, id: "av" | "verdi"): string {
  const m = S.coda[0]; if (m?.t == "avviso") delete m.bivio; if (id == "verdi" && S.partiti.verdi && S.ruolo != "governo") { S.io.partito = "verdi"; S.io.nome = S.partiti.verdi.leader; correnti(S); if (S.lista && !S.lista.con.includes("verdi")) delete S.lista; }
  return `Guidi ${S.partiti[S.io.partito]!.nome}.`;
}
