/* Quanto conta in Parlamento un partito che non governa, a tappe: fuori dalle Camere, nel gruppo misto, con un gruppo suo, con i voti decisivi, in appoggio esterno, al governo.
   Per chi ha idee radicali c'è una misura in più, la coerenza: chi rifiuta tutto cresce nella protesta e ottiene poco, chi tratta porta a casa leggi e rischia di perdere chi lo voleva puro. */
import { LEGGI } from "../contenuti/leggi";
import { VOCI } from "../contenuti/paese";
import { usa } from "./agenda";
import { campana, caso, tra } from "./caso";
import { alleatiLoro, allOpposizione, contro, crepa, leggeChiesta, leggiLoro, lim, muovi, punto, type MossaContro } from "./contro";
import { dire } from "./dire";
import { nomeCapo } from "./fazioni";
import { nomeIter, nuovoIter } from "./iter";
import { accordo, consenso, distanza, previsione, seggi } from "./parlamento";
import { cade, camereSciolte, fatto, media, nota, scinde } from "./politica";
import { socioMinore } from "./ruolo";
import type { Iter, Partito, Peso, Stato } from "./tipi";

const piena = { forza: "piena", resto: 1 } as const, io_ = (S: Stato) => S.partiti[S.io.partito]!;
/** Dalla ventesima legislatura per un gruppo alla Camera bastano 14 deputati, prima ne servivano 20. */
export const GRUPPO = 14;
export const radicale = (p: Partito) => p.antisistema || Math.abs(p.pos.e) >= 8 || Math.abs(p.pos.s) >= 9;
export const peso = (S: Stato): Peso => (S.peso ??= { puro: 62 });
export const coerenza = (S: Stato) => S.peso?.puro ?? 62;
/** Ogni compromesso costa di più a chi è cresciuto dicendo no. */
export function sporca(S: Stato, v: number) { if (!radicale(io_(S))) return; const P = peso(S); P.puro = tra(P.puro + v, 2, 98); }

/* ---------- Le tappe ---------- */
export type Tappa = "fuori" | "misto" | "gruppo" | "decisivi" | "appoggio" | "governo";
/** Il partito con cui dividi un gruppo parlamentare, se esiste ancora. */
export const compagnoDiGruppo = (S: Stato) => { const p = S.peso?.gruppo ? S.partiti[S.peso.gruppo] : undefined; return p && p.camera > 0 && !S.governo.partiti.includes(p.id) && p.camera + io_(S).camera >= GRUPPO ? p : undefined; };
export const haGruppo = (S: Stato) => io_(S).camera >= GRUPPO || !!compagnoDiGruppo(S);
/** Quanti deputati ha in più, o in meno, chi governa rispetto ai 201 che servono. */
export const scartoLoro = (S: Stato) => Math.min(seggi(S, S.governo.partiti, "camera") - 201, (seggi(S, S.governo.partiti, "senato") - 101) * 2);
/** Le leggi del governo su cui i tuoi voti possono decidere. */
export const inBilico = (S: Stato): Iter[] => { const n = io_(S).camera; return n < 3 ? [] : leggiLoro(S).filter((i) => { const p = previsione(S, i, "camera"); const d = p.si - p.serve; return d < 4 && d > -n * 0.95; }); };
/** I tuoi voti servono: il governo è senza numeri o quasi, oppure una sua legge è in bilico. */
export const serviamo = (S: Stato) => !S.governo.tecnico && io_(S).camera >= 3 && (scartoLoro(S) < 9 || inBilico(S).length > 0);
export function tappa(S: Stato): Tappa { const io = io_(S); return S.governo.partiti.includes(io.id) ? "governo" : S.peso?.appoggio ? "appoggio" : io.camera + io.senato == 0 ? "fuori" : serviamo(S) ? "decisivi" : haGruppo(S) ? "gruppo" : "misto"; }
export const mostraPeso = (S: Stato) => allOpposizione(S) || socioMinore(S);

/* ---------- Che cosa puoi fare ---------- */
const da = (S: Stato, k: string, n: number) => { const x = S.usati[k], r = x === undefined ? 0 : n - (S.mese - x); return r > 0 ? `Di nuovo tra ${r} ${r == 1 ? "mese" : "mesi"}` : undefined; };
const capo_ = (S: Stato) => S.partiti[S.governo.partiti[0]!]!;
const coe = (S: Stato, v: number) => (radicale(io_(S)) ? ` Coerenza ${v > 0 ? "+" : "−"}${Math.abs(v)}.` : "");
/** La legge del governo più lontana da te: quella su cui si pianta la bandiera. */
const bandiera = (S: Stato) => leggiLoro(S).filter((i) => !i.abroga && S.usati["simbolo:" + i.legge] === undefined).sort((a, b) => accordo(io_(S), LEGGI[a.legge]!, a) - accordo(io_(S), LEGGI[b.legge]!, b))[0];
export const vicinoDiGruppo = (S: Stato) => { const io = io_(S); return Object.values(S.partiti).filter((p) => p != io && p.camera > 0 && p.camera < 40 && !S.governo.partiti.includes(p.id) && p.camera + io.camera >= GRUPPO && !p.idea.maiCon.includes(io.id) && !io.idea.maiCon.includes(p.id) && distanza(p.pos, io.pos) < 7.5).sort((a, b) => distanza(a.pos, io.pos) - distanza(b.pos, io.pos))[0]; };
export const probScambio = (S: Stato, chiesta: string) => { const c = capo_(S); return tra(0.42 + (c.fiducia - 40) * 0.006 + accordo(c, LEGGI[chiesta]!, piena) * 0.1 + (scartoLoro(S) < 0 ? 0.25 : scartoLoro(S) < 9 ? 0.12 : 0), 0.05, 0.92); };
/** Perché l'appoggio esterno non è possibile. */
function noAppoggio(S: Stato): string | undefined { const io = io_(S), c = capo_(S); return S.governo.tecnico ? "È un governo tecnico: non tratta" : io.camera < 3 ? "Avete troppo pochi voti per pesare" : scartoLoro(S) > 14 ? "Il governo ha già i numeri: non ne ha bisogno" : c.idea.maiCon.includes(io.id) || io.idea.maiCon.includes(c.id) ? `Tra voi e ${c.nome} c’è un veto` : distanza(io.pos, media(S, S.governo.partiti)) > 8 ? "Le idee sono troppo lontane" : c.fiducia < 22 ? `Serve un rapporto di 22 con ${c.nome}, ora è ${Math.round(c.fiducia)}` : undefined; }
export function mossePeso(S: Stato): MossaContro[] {
  if (!allOpposizione(S)) return []; const io = io_(S), t = tappa(S), l: MossaContro[] = [], c = capo_(S), chiuse = camereSciolte(S) ? "Le Camere sono sciolte" : undefined, k = punto(S), male = S.abitudine[k] - S.voci[k] > 0.6 || S.voci[k] < 40, x = leggeChiesta(S);
  if (t == "fuori") return l;
  if (t == "appoggio") {
    l.push({ id: "chiedi", dove: "peso", nome: "Presenta il conto", cosa: x ? `«${LEGGI[x]!.nome}», o i vostri voti non sono più scontati. Un sì è ${dire(tra(probScambio(S, x) + 0.12, 0.05, 0.95))}. ${c.nome}: fiducia −3.` : "Una vostra legge in cambio dei vostri voti.", tipo: "leggi", no: chiuse ?? (!x ? "Non hai leggi da chiedere" : da(S, "chiedi", 6)) });
    l.push({ id: "ritira", dove: "peso", nome: "Ritira l’appoggio", cosa: `${scartoLoro(S) < 0 ? "Senza di voi il governo non ha più i numeri: può cadere." : "Il governo va avanti, più debole."} ${consenso(S) < 42 ? "È impopolare: molti capiranno." : "È ancora popolare: molti non capiranno."}${coe(S, 10)}`, tipo: "libera", no: S.mese - S.peso!.appoggio!.dal < 3 ? "È appena cominciato: aspetta qualche mese" : undefined }); return l;
  }
  l.push({ id: "denuncia", dove: "peso", nome: "Un intervento che resta", cosa: `${haGruppo(S) ? "In aula" : "Tre minuti in aula, gli altri li fa la rete"}, su ${VOCI[k].nome.toLowerCase()}. ${male ? "Il tema va male: voce +7." : "Il tema non va male: voce +2, credibilità −3."}${coe(S, 3)}`, tipo: "urgenza", no: chiuse ?? da(S, "denuncia", 4) });
  const b = bandiera(S); l.push({ id: "simbolo", dove: "peso", nome: "Un emendamento di bandiera", cosa: b ? `Su «${LEGGI[b.legge]!.nome}». Non passerà, ma gli altri dovranno votare no davanti a tutti. Voce +4.${coe(S, 4)}` : "Un testo scritto per far votare gli altri davanti a tutti.", tipo: "leggi", no: chiuse ?? (!b ? "Nessuna legge del governo in Parlamento" : da(S, "simbolo", 3)) });
  if (!haGruppo(S)) { const p = vicinoDiGruppo(S); l.push({ id: "gruppo", dove: "peso", nome: p ? `Un gruppo insieme a ${p.nome}` : "Un gruppo tutto vostro", cosa: p ? `Voi ${io.camera} deputati, loro ${p.camera}: insieme superate i ${GRUPPO} che servono. Tempi veri in aula e un posto nelle commissioni. Credibilità +5.${coe(S, -7)}` : "Tempi veri in aula e un posto nelle commissioni.", tipo: "incontri", no: chiuse ?? (!p ? `Servono ${GRUPPO} deputati, ne avete ${io.camera}, e nessuno vicino a voi può dividere un gruppo` : p.fiducia < 38 ? `Serve un rapporto di 38 con ${p.nome}, ora è ${Math.round(p.fiducia)}` : da(S, "gruppo", 6)) }); }
  const ago = inBilico(S).filter((i) => !contro(structuredClone(S)).linee[i.legge]?.patto).sort((a, y) => accordo(io, LEGGI[y.legge]!, y) - accordo(io, LEGGI[a.legge]!, a))[0];
  l.push({ id: "scambio", dove: "peso", nome: "I nostri voti, a un prezzo", cosa: ago && x ? `Votate «${nomeIter(ago)}», e il governo porta in aula «${LEGGI[x]!.nome}». Un sì è ${dire(probScambio(S, x))}. Credibilità +5.${coe(S, accordo(io, LEGGI[ago.legge]!, ago) < -1 ? -12 : -7)}` : "Votate una legge del governo, il governo porta in aula una vostra.", tipo: "leggi", no: chiuse ?? (!ago ? "Nessuna legge del governo dipende dai vostri voti" : !x ? "Non hai leggi da chiedere" : da(S, "scambio", 4)) });
  l.push({ id: "appoggio", dove: "peso", nome: "Sostenere il governo da fuori", cosa: `Votate la fiducia senza ministri. In cambio una vostra legge subito, e altre da chiedere. Credibilità +8, e ciò che il governo sbaglia peserà anche su di voi.${coe(S, -15)}`, tipo: "leggi", no: chiuse ?? noAppoggio(S) ?? (!x ? "Non hai leggi da chiedere" : da(S, "appoggio", 10)) });
  return l;
}
/** Una tua legge entra in Parlamento con la firma del governo. */
export function portano(S: Stato, legge: string) { S.iter.push({ ...nuovoIter(S, legge), fase: "commissione", autore: "governo", prep: { uffici: 10, paese: 8 } }); (contro(S).linee[legge] = { l: "accordo", dal: S.mese }); }
export function giocaPeso(S: Stato, id: string): string {
  const m = mossePeso(S).find((x) => x.id == id); if (!m || m.no) return ""; const r = m.tipo == "libera" ? 1 : usa(S, m.tipo); if (!r) return "Questo mese non hai più tempo"; S.usati[id] = S.mese; const io = io_(S), c = capo_(S), C = contro(S), x = leggeChiesta(S);
  if (id == "denuncia") { const k = punto(S), male = S.abitudine[k] - S.voci[k] > 0.6 || S.voci[k] < 40; muovi(S, (male ? 7 : 2) * r, male ? 0 : -3); sporca(S, 3); io.spinta += male ? 0.006 : 0; fatto(S, "denuncia", 6, { io: io.leader, p: io.nome, tema: VOCI[k].nome.toLowerCase() }); return male ? "Tre minuti, un milione di visualizzazioni entro sera." : "L’aula è vuota, e il tema non scalda nessuno."; }
  if (id == "simbolo") { const b = bandiera(S)!; S.usati["simbolo:" + b.legge] = S.mese; muovi(S, 4 * r, 0); sporca(S, 4); const a = alleatiLoro(S).sort((p, q) => accordo(p, LEGGI[b.legge]!, b) - accordo(q, LEGGI[b.legge]!, b))[0]; if (a && accordo(a, LEGGI[b.legge]!, b) < 0) C.crepe[a.id] = lim(crepa(S, a.id) + 6); fatto(S, "simbolo", 6, { io: io.leader, p: io.nome, legge: LEGGI[b.legge]!.nome }); return a && accordo(a, LEGGI[b.legge]!, b) < 0 ? `Respinto, come previsto. Ma ${a.nome} ha votato no guardando il pavimento.` : "Respinto, come previsto. Il filmato del voto gira già."; }
  if (id == "gruppo") { const p = vicinoDiGruppo(S)!; peso(S).gruppo = p.id; p.fiducia = lim(p.fiducia + 5); muovi(S, 1, 5); sporca(S, -7); fatto(S, "gruppo_tecnico", 6, { io: io.nome, p: p.nome, n: io.camera + p.camera }); return `${io.camera + p.camera} deputati, un solo gruppo. Da oggi avete tempi veri in aula.`; }
  if (id == "scambio") {
    const ago = inBilico(S).filter((i) => !C.linee[i.legge]?.patto).sort((a, y) => accordo(io, LEGGI[y.legge]!, y) - accordo(io, LEGGI[a.legge]!, a))[0]!, a = accordo(io, LEGGI[ago.legge]!, ago);
    if (caso(S) >= probScambio(S, x!) * (0.5 + r * 0.5)) { sporca(S, -2); muovi(S, 2, -1); return `${c.leader} fa i conti e risponde che i voti li troverà altrove.`; }
    C.linee[ago.legge] = { l: "accordo", dal: S.mese, patto: true }; portano(S, x!); muovi(S, -1, 5); sporca(S, a < -1 ? -12 : -7); io.unita = tra(io.unita - (a < -1 ? 5 : 2), 20, 96); io.spinta += 0.008; fatto(S, "scambio", 7, { io: io.leader, capo: c.leader, legge: nomeIter(ago), mia: LEGGI[x!]!.nome }); return `«${LEGGI[x!]!.nome}» arriva in Parlamento con la firma del governo.`;
  }
  if (id == "appoggio") { peso(S).appoggio = { dal: S.mese, ultima: S.mese }; portano(S, x!); S.usati.chiedi = S.mese; muovi(S, -2, 8); sporca(S, -15); io.unita = tra(io.unita - 4, 20, 96); c.fiducia = lim(c.fiducia + 10); C.linee = Object.fromEntries(Object.entries(C.linee).filter(([, v]) => v.l == "accordo")); fatto(S, "appoggio", 9, { io: io.leader, p: io.nome, gov: S.governo.nome, legge: LEGGI[x!]!.nome }); nota(S, `Sostenete da fuori il governo ${S.governo.nome}.`); return `Votate la fiducia senza ministri. «${LEGGI[x!]!.nome}» è il primo prezzo.`; }
  if (id == "chiedi") { c.fiducia = lim(c.fiducia - 3); if (caso(S) < tra(probScambio(S, x!) + 0.12, 0.05, 0.95) * r) { portano(S, x!); peso(S).appoggio!.ultima = S.mese; sporca(S, 4); muovi(S, 3, 3); io.spinta += 0.012; fatto(S, "prezzo", 6, { io: io.leader, legge: LEGGI[x!]!.nome, capo: c.leader }); return `«${LEGGI[x!]!.nome}» entra in Parlamento. I vostri possono dire che contate.`; } sporca(S, -3); io.unita = tra(io.unita - 2, 20, 96); return `${c.leader} rimanda. I vostri chiedono che cosa ci fate lì.`; }
  if (id == "ritira") { finisceAppoggio(S); const k = consenso(S), senza = scartoLoro(S) < 0; muovi(S, 9, k < 42 ? 1 : -7); sporca(S, 10); io.spinta += tra((43 - k) * 0.005, -0.04, 0.045); c.fiducia = lim(c.fiducia - 20); S.conti.spread += 8; fatto(S, "ritira_appoggio", 9, { io: io.leader, p: io.nome, gov: S.governo.nome }); nota(S, `Ritirate l’appoggio al governo ${S.governo.nome}.`); if (senza && caso(S) < 0.75) { cade(S, `${io.nome} ha ritirato l’appoggio esterno e i numeri non ci sono più.`); return ""; } return "Da oggi il governo deve contare i voti uno per uno."; }
  return "";
}
export const finisceAppoggio = (S: Stato) => { if (S.peso) delete S.peso.appoggio; };

/* ---------- Ogni mese ---------- */
export function muoviPeso(S: Stato) {
  if (S.ruolo == "governo" || S.ordine?.livello == 0) { if (S.peso) finisceAppoggio(S); return; } const io = io_(S), P = S.peso, dentro = S.governo.partiti.includes(io.id); if (P?.appoggio && dentro) finisceAppoggio(S);
  /* chi sostiene un governo da fuori ne divide la fortuna, nel bene e nel male */
  if (P?.appoggio) { io.spinta += tra((consenso(S) - 45) * 0.0004, -0.007, 0.003); if (S.mese - P.appoggio.ultima > 8) io.unita = tra(io.unita - 0.8, 20, 96); }
  if (!radicale(io)) return; const p = peso(S).puro, C = contro(S); sporca(S, dentro ? -0.7 : P?.appoggio ? -0.5 : (60 - p) * 0.02);
  if (dentro || P?.appoggio) { if (p < 34) io.unita = tra(io.unita - 0.5, 20, 96); } else if (p > 72) { C.voce = lim(C.voce + 0.5); C.credito = lim(C.credito - 0.5); io.spinta += 0.0012; }
  /* sotto una certa soglia chi era entrato per rompere tutto comincia a fare le valigie */
  if (p < 24 && io.base > 1.2 && S.mese - (S.usati.puri ?? -99) > 30 && caso(S) < (26 - p) * 0.009) {
    S.usati.puri = S.mese; const d = { e: Math.sign(io.pos.e) * 2.5, s: Math.sign(io.pos.s) * 1.5, u: io.pos.u < 0 ? -2.5 : 0 }; scinde(S, io, { quota: tra(0.1 + (30 - p) * 0.006 + campana(S) * 0.02, 0.08, 0.26), capo: nomeCapo(S), assi: d, nome: "Ritorno alle origini" }, "troppi accordi con chi avevano promesso di combattere"); sporca(S, 22);
  }
}
/** Un governo nuovo: i patti con quello di prima non valgono più. */
export const pesoNuovoGoverno = (S: Stato) => { finisceAppoggio(S); if (S.governo.partiti.includes(S.io.partito)) sporca(S, -12); };
