/* Le vicende: quando arrivano, che cosa cambia con ogni risposta. */
import { VICENDE } from "../contenuti/vicende";
import { QUIRINALE } from "../contenuti/partiti";
import { GRUPPI, POTERI, VOCI, CORRENTI, TENSIONI } from "../contenuti/paese";
import { pescaPesata, tra } from "./caso";
import { vicinanza } from "./parlamento";
import { conteQuirinale } from "./conte";
import { accoda, anno, fatto, media, nota, ricorda, ricordaTutti } from "./politica";
import { NODI, scarto, spingi, valore } from "./rete";
import type { Condizione, Effetto, Gruppo, Nodo, Potere, Scelta, Stato, Vicenda } from "./tipi";

export const vera = (S: Stato, c: Condizione) => { const v = c.k == "leadership" ? S.io.leadership : valore(S, c.k as Nodo); return v >= (c.min ?? -1e9) && v <= (c.max ?? 1e9); };
/** Le vicende che nascono dalle regole: Quirinale ed Europa. */
function quirinale(S: Stato): Vicenda {
  const pos = media(S, S.governo.partiti), lato = pos.s + pos.e > 0 ? "d" : "s", e = (x: [string, string, number]) => anno(S) - x[2] < 82 && anno(S) - x[2] >= 50 && !S.usati["ex:" + x[0]] && x[0] != S.presidente.nome;
  const mio = QUIRINALE.filter((x) => x[1] == lato && e(x))[S.mese % 3] ?? QUIRINALE.find((x) => x[1] == lato)!, com = QUIRINALE.filter((x) => x[1] == "c" && e(x))[S.mese % 3] ?? QUIRINALE[2]!, alt = QUIRINALE.filter((x) => x[1] != lato && x[1] != "c" && e(x))[0] ?? com;
  return { id: "quirinale", area: "istituzioni", nodo: "quirinale", titolo: "Si elegge il Presidente della Repubblica", testo: `Il mandato di ${S.presidente.nome} finisce. Resterà in carica sette anni: può rinviare le tue leggi, sciogliere le Camere, scegliere chi prova a formare un governo.`, peso: 0, scelte: [
    { nome: `Prova con un nome tuo: ${mio[0]}`, esito: `${mio[0]} è eletto al quarto scrutinio, con i soli voti della maggioranza.`, eff: { poteri: { quirinale: 14 }, correnti: { polar: 5 }, capitale: -14 }, prova: { k: "leadership", min: 58 }, male: { esito: `Cento franchi tiratori. Al settimo voto passa ${alt[0]}, il nome dell’opposizione.`, eff: { poteri: { quirinale: -16 }, capitale: -20, consenso: -2 } }, speciale: "pres:" + mio[0] + ":" + alt[0] },
    { nome: `Cerca un nome condiviso: ${com[0]}`, esito: `${com[0]} è eletto con 540 voti. I tuoi alleati più duri lo considerano un regalo agli avversari.`, eff: { poteri: { quirinale: 3 }, correnti: { polar: -4 }, capitale: -6 }, speciale: "pres:" + com[0] },
    { nome: "Lascia che decida il Parlamento", esito: `Dopo sei giorni di voti a vuoto viene eletto ${alt[0]}. Ti è riconoscente solo chi ti è contro.`, eff: { poteri: { quirinale: -8 }, voci: { fiducia: -2 } }, speciale: "pres:" + alt[0] },
  ] };
}
function europa(S: Stato): Vicenda {
  const p = S.conti.procedura, d = S.conti.ultimoDeficit.toFixed(1).replace(".", ",");
  return { id: "europa", area: "conti", nodo: "deficit", titolo: p >= 2 ? "Bruxelles passa alle sanzioni" : "Bruxelles apre la procedura per deficit", testo: `Il deficit è al ${d} per cento. ${p >= 2 ? "Le correzioni promesse non sono arrivate: ora si parla di multa e di fondi bloccati." : "La Commissione chiede un piano di rientro con cifre e date."}`, peso: 0, scelte: [
    { nome: "Accetta e correggi subito", esito: "Tagli per mezzo punto di Pil da luglio. I mercati si calmano, i ministeri no.", eff: { voci: { uffici: -2, sanita: -1 }, gruppi: { pub: -5, pen: -3, ipr: 2 }, poteri: { bruxelles: 8, sindacati: -7 }, spread: -18, assi: { e: 5, u: 5 } }, speciale: "correggi" },
    { nome: "Tratta più tempo", esito: "Sei mesi in più, con ispettori a Roma. Se il deficit non scende tornerà peggio.", eff: { poteri: { bruxelles: -3 }, capitale: -10, spread: 8 }, prova: { k: "bruxelles", min: 46 }, male: { esito: "La richiesta è respinta: niente sconti a chi non ha credito politico.", eff: { poteri: { bruxelles: -6 }, capitale: -10, spread: 24 } }, speciale: "rinvia" },
    { nome: "Rifiuta: decide l’Italia", esito: "I sovranisti esultano. Fondi europei congelati e aste dei titoli più care.", eff: { gruppi: { ope: 2, aut: 1, ipr: -7, imp: -4 }, poteri: { bruxelles: -16, quirinale: -9, imprese: -7 }, spread: 55, una: 2, correnti: { identita: 3 }, assi: { u: -9 } }, speciale: "sfida" },
  ] };
}
export const vicendaDi = (S: Stato, id: string): Vicenda => (id == "quirinale" ? quirinale(S) : id == "europa" ? europa(S) : VICENDE.find((v) => v.id == id)!);

export function applica(S: Stato, e: Effetto, perche: string) {
  for (const k in e.voci) spingi(S, k as Nodo, e.voci[k as keyof typeof e.voci]! * 1.2);
  for (const k in e.mondo) spingi(S, k as Nodo, e.mondo[k as keyof typeof e.mondo]!);
  for (const k in e.correnti) spingi(S, k as Nodo, e.correnti[k as keyof typeof e.correnti]!);
  for (const k in e.poteri) { const v = e.poteri[k as Potere]!; S.poteri[k as Potere] = tra(S.poteri[k as Potere] + v * 0.7, 3, 97); spingi(S, k as Nodo, v * 0.6); }
  const segno = S.ruolo == "governo" ? 1 : 0.35;
  for (const g in e.gruppi) ricorda(S, g as Gruppo, e.gruppi[g as Gruppo]! * segno, perche);
  if (e.consenso) ricordaTutti(S, e.consenso, perche);
  if (e.una) S.conti.una += (e.una / S.conti.pil) * 100;
  if (e.costo) S.conti.altreEntrate -= (e.costo / S.conti.pil) * 100;
  if (e.crescita) S.conti.crescita += e.crescita; if (e.spread) S.conti.spread = Math.max(20, S.conti.spread + e.spread);
  if (e.capitale) S.capitale = tra(S.capitale + e.capitale, 0, 100);
  if (e.assi) for (const p of Object.values(S.partiti)) {
    if (p.id == S.io.partito) { p.unita = tra(p.unita + vicinanza(p.pos, e.assi) * 1.1, 20, 96); p.spinta += vicinanza(p.pos, e.assi) * 0.003; }
    else p.fiducia = tra(p.fiducia + vicinanza(p.pos, e.assi) * (S.governo.partiti.includes(p.id) ? 1.6 : 0.8), 2, 98);
  }
}
export function rispondi(S: Stato, id: string, i: number): { ok: boolean; esito: string } {
  const V = vicendaDi(S, id), c = V.scelte[i]!, ok = !c.prova || vera(S, c.prova), r = ok ? c : c.male!;
  applica(S, r.eff, V.titolo); S.viste[id] = S.mese; if (ok && c.poi) S.arrivi.push({ id: c.poi[0], mese: S.mese + c.poi[1] });
  if (c.speciale) speciale(S, c.speciale, ok, i, r.esito); nota(S, `${V.titolo}: ${c.nome.toLowerCase()}.`); return { ok, esito: r.esito };
}
function speciale(S: Stato, k: string, ok: boolean, i: number, esito: string) {
  const io = S.partiti[S.io.partito]!;
  if (k.startsWith("pres:")) { const [, a, b] = k.split(":"), n = ok ? a! : (b ?? a!); S.usati["ex:" + n] = S.mese; accoda(S, conteQuirinale(S, n, ok ? (["mio", "largo", "stallo"] as const)[i]! : "franchi", esito, a)); S.presidente = { nome: n, dal: S.mese }; fatto(S, "presidente", 9, { leader: n, nodo: "quirinale" }); }
  if (k == "correggi") { const C = S.conti; for (const s of ["alt", "san", "inv"] as const) C.spese[s] -= 0.17; C.impulso -= 0.5; C.procedura = Math.max(1, C.procedura); C.correzione = S.mese; }
  if (k == "sfida") { S.conti.procedura = 3; } if (k == "rinvia") S.conti.procedura = ok ? Math.max(1, S.conti.procedura) : 2;
  if (k == "spinta") io.spinta += 0.035; if (k == "unita") { io.unita = tra(io.unita + 10, 0, 96); io.spinta += 0.015; }
  const vicino = Object.values(S.partiti).filter((p) => p != io && p.polo && p.polo == io.polo).sort((a, b) => a.fiducia - b.fiducia)[0];
  if (vicino && k == "trattieni") vicino.fiducia = tra(vicino.fiducia + 18, 0, 98);
  if (vicino && k == "perdi") { vicino.fiducia = 15; vicino.polo = null; fatto(S, "addio_polo", 6, { p: vicino.nome, altro: "il governo" }); }
}
/** Più un nodo è teso, più facilmente produce una vicenda. */
export function pescaVicenda(S: Stato): string | undefined {
  const a = S.arrivi.find((x) => x.mese <= S.mese); if (a) { S.arrivi = S.arrivi.filter((x) => x != a); return a.id; }
  const l = VICENDE.filter((v) => !v.seguito && (v.ruolo ?? "governo") == S.ruolo && (v.dal ?? 0) <= S.mese && (S.viste[v.id] === undefined || (v.ogni && S.mese - S.viste[v.id]! >= v.ogni)) && (v.se ?? []).every((c) => vera(S, c)))
    .map((v) => { const t = scarto(S, v.nodo) * (NODI[v.nodo].bene == 1 ? -1 : 1); return [v.peso * Math.exp(tra(t, -12, 24) / 11) * (S.viste[v.id] === undefined ? 1.6 : 1), v.id] as const; });
  return pescaPesata(S, l);
}
/** Gli effetti di una scelta in parole, divisi tra ciò che si guadagna e ciò che si paga. */
export function pesi(e: Effetto): { piu: string[]; meno: string[] } {
  const piu: string[] = [], meno: string[] = [], M = (n: string, v: number, bene = 1) => (v * bene > 0 ? piu : meno).push(n + (Math.abs(v) >= 7 ? (v > 0 ? " ▲▲" : " ▼▼") : v > 0 ? " ▲" : " ▼"));
  for (const k in e.voci) M(VOCI[k as keyof typeof VOCI].nome, e.voci[k as keyof typeof e.voci]!); for (const k in e.gruppi) M(GRUPPI[k as Gruppo].nome, e.gruppi[k as Gruppo]!); for (const k in e.poteri) M(POTERI[k as Potere].nome, e.poteri[k as Potere]!);
  for (const k in e.correnti) M(CORRENTI[k as keyof typeof CORRENTI].nome, e.correnti[k as keyof typeof e.correnti]!, -1); for (const k in e.mondo) M(TENSIONI[k as keyof typeof TENSIONI].nome, e.mondo[k as keyof typeof e.mondo]!, -1);
  const mld = (v: number) => Math.abs(v).toLocaleString("it-IT") + " mld";
  if (e.una) (e.una > 0 ? meno : piu).push(`${e.una > 0 ? "Costa" : "Incassa"} ${mld(e.una)} una volta`); if (e.costo) (e.costo > 0 ? meno : piu).push(`${e.costo > 0 ? "Costa" : "Incassa"} ${mld(e.costo)} l’anno`);
  if (e.capitale) (e.capitale < 0 ? meno : piu).push(`Forza politica ${e.capitale > 0 ? "+" : "−"}${Math.abs(e.capitale)}`); if (e.spread) (e.spread > 0 ? meno : piu).push(`Spread ${e.spread > 0 ? "+" : "−"}${Math.abs(e.spread)}`);
  if (e.crescita) M("Crescita", e.crescita); if (e.consenso) M("Consenso", e.consenso); return { piu, meno };
}
/** Come la prendono gli alleati. */
export const alleatiSu = (S: Stato, c: Scelta) => (!c.eff.assi ? [] : S.governo.partiti.filter((p) => p != S.io.partito && S.partiti[p]).map((p) => ({ p: S.partiti[p]!, v: vicinanza(S.partiti[p]!.pos, c.eff.assi!) })).filter((x) => Math.abs(x.v) > 0.5));
