/* Correzioni a una sola partita, chieste da chi la sta giocando. Si riconosce dal risultato già scritto: nessun'altra partita viene toccata. */
import { GRUPPI } from "../contenuti/paese";
import { blocchi, intenzioni, ripartisci } from "./elezioni";
import { segnaSconfitte } from "./movimento";
import { cambiaLeader, fatto, formaSquadra, media, nota } from "./politica";
import { vicinanza } from "./parlamento";
import { imposta, versoIlVoto } from "./svolte";
import { nazionale, spinge, voteTerritori } from "./territori";
import type { Gruppo, Risultato, Stato } from "./tipi";

/** Voto del maggio 2032: la destra scende due punti sotto il centrosinistra. Chi non è nell'elenco resta com'era. */
const VOTO_2032 = { fdi: 13, le: 6.32, fn: 11.4, n3751: 5.4, m5: 12.7, av: 5.6, tuo: 4.1 } as Record<string, number>, IMPRONTA = 19.688279398715984;
const normale = (q: Record<string, number>, a = 100) => { const t = Object.values(q).reduce((x, y) => x + y, 0); return Object.fromEntries(Object.entries(q).map(([k, v]) => [k, (v / t) * a])); };
const virgola = (n: number) => n.toFixed(1).replace(".", ",");

/** La stessa partita, dopo: M5S più alto, a spese di Forza Italia e Lega. */
const RITOCCO = { m5: 2.5, fi: -1.3, le: -1.2 } as Record<string, number>, SEGNO = "ritocco:m5", FERME = { iv: 1.1549588445968857, pe: 1.0793091170438385, verdi: 3.5445887863764685 } as Record<string, number>;

/** La prima richiesta: il risultato cambia prima che nascano le trattative. */
export function correggiVoto(S: Stato): boolean {
  const vecchi = S.ultime?.voti; if (S.mese != 52 || !vecchi || Math.abs((vecchi.fdi ?? 0) - IMPRONTA) > 1e-9 || !S.ultime?.gruppi || Object.keys(VOTO_2032).some((p) => !S.partiti[p]) || !S.coda.some((x) => x.t == "formazione") || S.tentativi.length || S.tavolo) return false;
  const T = { ...vecchi, ...VOTO_2032 }; T.pp! += 100 - Object.values(T).reduce((x, y) => x + y, 0); riscrivi(S, T); return true;
}
/** La seconda, una volta sola: se lo spoglio è ancora da vedere cambia il voto, altrimenti cambiano i sondaggi e i seggi restano. */
export function alzaMovimento(S: Stato): boolean {
  const v = S.ultime?.voti; if (!v || S.usati[SEGNO] !== undefined || Object.keys(FERME).some((k) => Math.abs((v[k] ?? 0) - FERME[k]!) > 1e-3) || Object.keys(RITOCCO).some((p) => !S.partiti[p])) return false; S.usati[SEGNO] = S.mese;
  const da = S.coda.some((x) => x.t == "elezioni") && S.ultime?.gruppi && !S.tentativi.length && !S.tavolo, q = da ? v : intenzioni(S), T = { ...q }; let presi = 0;
  for (const p in RITOCCO) if (p != "m5") { const x = Math.min(-RITOCCO[p]!, q[p]! * 0.5); T[p]! -= x; presi += x; } T.m5! += presi; if (da) riscrivi(S, T); else imposta(S, T); return true;
}
/** Febbraio 2029: caduto il governo Schlein I era già nato il Salis I. Si torna un passo indietro: Schlein resta per gli affari correnti e si va alle urne. */
const NATO_SUBITO = 44.327774094989906, URNE = "ritocco:urne";
export function tornaAlVoto(S: Stato): boolean {
  const g = S.governo, prima = S.governi.at(-1); if (S.usati[URNE] !== undefined || g.nome != "Salis I" || S.io.partito != "pp" || g.dal != 13 || Math.abs(g.avvio - NATO_SUBITO) > 0.5 || S.mese - g.dal > 3 || prima?.nome != "Schlein I" || prima.dal != -8) return false; S.usati[URNE] = S.mese;
  /* se il giuramento è appena stato letto, il giornale di quel giorno e i progetti del governo nuovo non servono più */
  S.coda = S.coda.filter((m) => !["giornale", "piano", "crisi", "battaglia", "formazione"].includes(m.t)); S.iter = S.iter.filter((i) => i.autore != "governo");
  const partiti = [...g.partiti, ...(S.partiti.pe?.polo == S.partiti.pd!.polo && !g.partiti.includes("pe") ? ["pe"] : [])], ideale = media(S, g.partiti), sondaggi = intenzioni(S);
  /* il giudizio torna quello di prima del giuramento, i sondaggi restano quelli già letti */
  for (const k of Object.keys(GRUPPI) as Gruppo[]) S.giudizio[k] = Math.min(75, Math.max(15, (S.giudizio[k] - 7 - 47 * 0.65 - vicinanza(GRUPPI[k].pos, ideale) * 1.2) / 0.35));
  S.governo = { nome: "Schlein I", premier: "Elly Schlein", partiti, dal: prima.dal, tecnico: false, avvio: 47 }; S.potere = prima.dal; S.ruolo = "opposizione"; formaSquadra(S);
  for (const p of partiti) delete S.ricordi?.[p];
  S.diario = S.diario.filter((d) => d.t != "Giura il governo Salis I."); S.fatti = S.fatti.filter((f) => f.tipo != "nuovo_governo"); versoIlVoto(S, 5); imposta(S, sondaggi); return true;
}
/** Dopo l'arrivo di Di Battista la destra si divide: da una parte Fratelli d'Italia con i due partiti più radicali, dall'altra il centrodestra con una Lega moderata. Solo in quella partita, fino al prossimo voto. */
const DESTRA = "ritocco:destra", FRONTE = "fronte:fdi";
export function dividiDestra(S: Stato, apre = false): boolean {
  if (S.divisi) {
    if (S.divisi.leg != S.legislatura) delete S.divisi; else for (const p of Object.values(S.partiti)) if (p.polo == S.divisi.a || p.polo == S.divisi.b) S.usati["addio:" + p.id] = S.mese;
    return false;
  }
  const sua = S.usati[URNE] !== undefined || S.governi.some((g) => g.nome == "Schlein I" && g.dal == -8 && g.al == 13), fdi = S.partiti.fdi; if (!apre || !sua || !fdi || S.usati[DESTRA] !== undefined || S.usati["svolta:m5"] === undefined || S.coda.some((x) => x.t == "elezioni")) return false;
  S.usati[DESTRA] = S.mese; const io = S.io.partito, q = intenzioni(S), tutti = Object.values(S.partiti).filter((p) => p.id != io), radicali = tutti.filter((p) => p == fdi || p.id == "fn" || /^fronte identitario$/i.test(p.nome)), moderati = tutti.filter((p) => !radicali.includes(p) && (p.polo == "cd" || (!p.polo && !p.antisistema && p.pos.s > 2 && p.pos.e > 0)));
  for (const [l, polo] of [[radicali, FRONTE], [moderati, "cd"]] as const) for (const p of l) { p.polo = polo; p.idea.maiCon = p.idea.maiCon.filter((x) => !l.some((y) => y.id == x)); S.usati["adesione:" + p.id] = S.usati["addio:" + p.id] = S.mese; }
  S.intese = S.intese?.filter((x) => !x.con.includes("cd") && !x.con.includes(FRONTE)); if (!S.intese?.length) delete S.intese;
  const le = S.partiti.le, zaia = "Luca Zaia"; let lega = "";
  if (le && le.id != io) {
    const era = le.leader, f = le.fiducia; if (era != zaia && !Object.values(S.partiti).some((p) => p.leader == zaia)) { cambiaLeader(S, le, "vince la linea dei governatori", zaia); le.fiducia = f; } delete S.usati["ex:" + zaia];
    le.pos = { e: 5, u: 1, s: 5, a: -4, d: 3 }; le.idea = { ...le.idea, corrente: "Autonomismo moderato", vuole: LEGA, mai: le.idea.mai.filter((x) => !LEGA.includes(x)), ala: ["Identitari", 0.3, { s: 4, u: -5 }] };
    lega = ` La Lega${le.leader == zaia ? ", con Luca Zaia," : ""} sceglie una linea più moderata e resta nel centrodestra${moderati.length > 1 ? ` con ${elenco(moderati.filter((p) => p != le).map((p) => p.nome))}` : ""}.`;
  }
  delete S.tavolo; imposta(S, q); S.divisi = { a: "cd", b: FRONTE, leg: S.legislatura };
  const soci = elenco(radicali.map((p) => p.nome)); fatto(S, "destra_divisa", 10, { leader: fdi.leader, soci }); nota(S, "La destra si divide in due coalizioni.");
  let i = 0; while (S.coda[i]?.t == "avviso") i++; S.coda.splice(i, 0, { t: "avviso", titolo: "La destra si divide in due", testo: `${soci} formano una coalizione di destra radicale, guidata da ${fdi.leader}.${lega} Al prossimo voto si presentano separati.` }); return true;
}
const elenco = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
const LEGA = ["autonomia", "irap", "concorrenza", "municipi", "aziendali", "modellogenova", "ferrovie", "deregola", "fusioni", "custodi"];
/** Riscrive il risultato del voto: voti, collegi, seggi e tutto ciò che ne dipende. */
function riscrivi(S: Stato, T: Record<string, number>) {
  const vecchi = S.ultime!.voti;
  const e = S.coda.find((x) => x.t == "elezioni"), r: Risultato | undefined = e?.t == "elezioni" ? e.r : undefined, sp = r?.spinte ?? {};
  /* si cerca il voto di partenza che, con la campagna nei collegi già fatta, porta proprio a quei numeri */
  let q = { ...T }; for (let i = 0; i < 60; i++) { const v = nazionale(spinge(voteTerritori(S, q), sp)); q = normale(Object.fromEntries(Object.keys(q).map((k) => [k, (q[k]! * T[k]!) / v[k]!]))); }
  const V = spinge(voteTerritori(S, q), sp), voti = nazionale(V), dado = r?.dado ?? 0, camera = ripartisci(S, S.sistema, voti, 400, V, dado).tot, senato = ripartisci(S, S.sistema, voti, 200, V, dado).tot;
  const gruppi = Object.fromEntries((Object.keys(GRUPPI) as Gruppo[]).map((g) => [g, Object.fromEntries(Object.entries(normale(Object.fromEntries(Object.entries(S.ultime!.gruppi![g] ?? {}).map(([k, v]) => [k, (v * voti[k]!) / vecchi[k]!])))).map(([k, v]) => [k, +v.toFixed(1)]))])) as NonNullable<Risultato["gruppi"]>;
  /* anche i sondaggi dopo il voto partono dai numeri nuovi */
  const ora = intenzioni(S), prima = blocchi(S, vecchi)[0]!, seggiPrima = prima.partiti.reduce((t, p) => t + S.partiti[p]!.camera, 0); S.ultime = { voti, gruppi }; imposta(S, normale(Object.fromEntries(Object.keys(ora).map((k) => [k, (ora[k]! * voti[k]!) / vecchi[k]!]))));
  for (const p of Object.values(S.partiti)) { p.camera = camera[p.id] ?? 0; p.senato = senato[p.id] ?? 0; }
  if (r) Object.assign(r, { voti, partenza: q, camera, senato, gruppi });
  /* chi ha perso, i titoli e il capitolo raccontano il risultato nuovo */
  const b = blocchi(S, voti)[0]!, nomi = (l: string[], come: "nome" | "sigla") => l.map((p) => S.partiti[p]![come]).join(", "), seggi = b.partiti.reduce((t, p) => t + S.partiti[p]!.camera, 0), grande = [...b.partiti].sort((x, y) => S.partiti[y]!.camera - S.partiti[x]!.camera)[0]!, ex = [...prima.partiti].sort((x, y) => vecchi[y]! - vecchi[x]!)[0]!;
  for (const k in S.usati) if (k.startsWith("sconfitta:") && S.usati[k] == S.mese) delete S.usati[k]; if (r) segnaSconfitte(S, r.scorso?.voti, voti, b.partiti);
  const conE = (t: string) => t.replace(/, ([^,]*)$/, " e $1"), cambia = (t: string) => t.replace(`Prima ${S.partiti[ex]!.nome}`, `Prima il ${S.partiti[grande]!.nome}`).replace(conE(nomi(prima.partiti, "nome")), conE(nomi(b.partiti, "nome"))).replace(nomi(prima.partiti, "sigla"), nomi(b.partiti, "sigla")).replace(virgola(prima.voti), virgola(b.voti)).replace(`${seggiPrima} deputati`, `${seggi} deputati`);
  for (const d of S.diario) if (d.m == S.mese && d.t.startsWith("Elezioni:")) d.t = cambia(d.t);
  for (const x of S.coda) { if (x.t == "giornale") for (const a of x.numero) if (a.sezione == "Il voto") { a.titolo = cambia(a.titolo); a.testo = cambia(a.testo); } if (x.t == "racconto") for (const p of x.c.parti) if (p.t == "Poi si votò") p.x = cambia(p.x); }
  for (const p of S.capitoli?.at(-1)?.parti ?? []) if (p.t == "Poi si votò") p.x = cambia(p.x);
}
