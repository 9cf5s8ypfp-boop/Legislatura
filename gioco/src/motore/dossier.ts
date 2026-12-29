/* Israele-Palestina, Nato e Unione europea: la linea che scegli, come la giudicano partiti ed elettori, come va avanti la storia fuori dai nostri confini. */
import { quale, usa as spendi } from "./agenda";
import { DOSSIER, type Linea, type Tappa } from "../contenuti/dossier";
import { caso, pescaPesata, tra } from "./caso";
import { vicinanza } from "./parlamento";
import { fatto, nota } from "./politica";
import { spingi, valore } from "./rete";
import { applica } from "./vicende";
import type { Gruppo, IdDossier, Nodo, Partito, Stato } from "./tipi";

export const IDS = Object.keys(DOSSIER) as IdDossier[];
export const NOMI_TEMA: Record<IdDossier, string> = { palestina: "Israele e Palestina", nato: "la Nato", ue: "l’Unione europea" };
export const lineeIniziali = (): NonNullable<Stato["linee"]> => Object.fromEntries(IDS.map((d) => [d, { id: DOSSIER[d].inizio.linea, dal: -99 }])) as NonNullable<Stato["linee"]>;
export const tappeIniziali = (): NonNullable<Stato["tappe"]> => Object.fromEntries(IDS.map((d) => [d, { id: DOSSIER[d].inizio.tappa, dal: -14 }])) as NonNullable<Stato["tappe"]>;
/** Le partite cominciate prima ricevono i temi nuovi senza perdere le scelte fatte. */
export function temiMancanti(S: Stato) { S.linee = { ...lineeIniziali(), ...S.linee }; S.tappe = { ...tappeIniziali(), ...S.tappe }; }
export const fuoriUe = (S: Stato) => S.usati.fuoriUe !== undefined;
export const lineaOra = (S: Stato, d: IdDossier): Linea => DOSSIER[d].linee.find((l) => l.id == S.linee?.[d]?.id) ?? DOSSIER[d].linee[0]!;
export const tappaOra = (S: Stato, d: IdDossier): Tappa => DOSSIER[d].tappe.find((t) => t.id == S.tappe?.[d]?.id) ?? DOSSIER[d].tappe[0]!;
export const fuoriNato = (S: Stato) => S.vigore.some((v) => v.legge == "uscitanato" && v.attuata > 0.9);
/** Da -3 a 3. Per i partiti di oggi vale la posizione pubblica; per quelli nati nel gioco decidono le idee. */
export const giudizioPartito = (p: Partito, l: Linea) => l.piace[p.id] ?? tra(vicinanza(p.pos, l.assi) * 1.2, -3, 3);
/** Gli alleati giudicano la linea dell'Italia se la decidi tu, altrimenti quello che il tuo partito dice. */
export function umoreLinee(S: Stato, p: Partito): { testo: string; v: number }[] {
  if (S.ruolo != "governo" || !S.linee) { const mie = S.posizioni?.[S.io.partito]; if (!mie || p.id == S.io.partito) return []; return IDS.filter((d) => mie[d]).map((d) => ({ d, v: giudizioPartito(p, DOSSIER[d].linee.find((l) => l.id == mie[d]!.id)!) * 1.3 })).filter((x) => Math.abs(x.v) > 0.8).map((x) => ({ testo: `${x.v > 0 ? "La pensa come voi su" : "La pensa in un altro modo su"} ${NOMI_TEMA[x.d]}`, v: x.v })); }
  return IDS.map((d) => ({ d, v: giudizioPartito(p, lineaOra(S, d)) * (S.linee![d].dal > S.governo.dal - 1 ? 2.2 : 0.9) })).filter((x) => Math.abs(x.v) > 0.8).map((x) => ({ testo: `${x.v > 0 ? "Condivide" : "Non condivide"} la linea su ${NOMI_TEMA[x.d]}`, v: x.v }));
}
export const giudizioLinee = (S: Stato, g: Gruppo) => IDS.map((d) => ({ nome: "Linea su " + NOMI_TEMA[d], v: (lineaOra(S, d).gruppi[g] ?? 0) * 0.7, perche: "«" + lineaOra(S, d).nome + "»" }));

/** Ci sono strappi che una maggioranza deve poter reggere, chiunque li chieda. */
export function nonSiPuo(S: Stato, d: IdDossier, l: Linea): string {
  if (d == "nato" && fuoriNato(S)) return "L’Italia non è più nella Nato"; if (d == "ue" && fuoriUe(S)) return "L’Italia non è più nell’Unione";
  if (d == "ue" && S.linee?.ue?.id == "fuori" && S.mese - S.linee.ue.dal > 18) return "La trattativa è quasi finita: non si torna indietro da soli";
  if (l.id == "fuori") { if (valore(S, l.serve!.k) < l.serve!.min) return l.serve!.perche; const si = Object.values(S.partiti).reduce((t, p) => t + ((p.id == S.io.partito && S.posizioni?.[p.id]?.ue?.id == "fuori") || giudizioPartito(p, l) > 0.4 ? p.camera : 0), 0); if (si < 201) return `Il trattato va ratificato: alla Camera ci sono ${si} voti su 201`; }
  return "";
}
export function nonPuoi(S: Stato, d: IdDossier, l: Linea): string {
  if (S.ruolo != "governo") return "Decide chi governa";
  if (l.id == S.linee?.[d]?.id) return "È la linea di oggi";
  const no = nonSiPuo(S, d, l); if (no) return no;
  const x = S.linee?.[d]?.dal ?? -99; if (S.mese - x < 9) return `Hai cambiato linea da poco: serve aspettare ${9 - (S.mese - x)} mesi`;
  if (!quale(S, "incontri")) return "Questo mese l’agenda è piena";
  return "";
}
export function scegliLinea(S: Stato, d: IdDossier, id: string): string {
  const l = DOSSIER[d].linee.find((x) => x.id == id)!; if (nonPuoi(S, d, l)) return ""; spendi(S, "incontri"); return cambiaLinea(S, d, id);
}
/** La linea dell'Italia cambia: la sceglie chi governa, o la impone una mozione. */
export function cambiaLinea(S: Stato, d: IdDossier, id: string): string {
  const D = DOSSIER[d], l = D.linee.find((x) => x.id == id)!, gov = S.ruolo == "governo"; (S.linee ??= lineeIniziali())[d] = { id, dal: S.mese };
  const pronta = !l.serve || valore(S, l.serve.k) >= l.serve.min; applica(S, l.eff, D.titolo);
  for (const p of Object.values(S.partiti)) if (p.id != S.io.partito) p.fiducia = tra(p.fiducia + giudizioPartito(p, l) * (S.governo.partiti.includes(p.id) ? 3 : 1.2), 2, 98); else if (gov) { p.unita = tra(p.unita + giudizioPartito(p, l) * 2, 20, 96); const mia = S.posizioni?.[p.id]?.[d]; if (mia && mia.id != id && giudizioDistanza(D.linee.find((x) => x.id == mia.id)!, l) > 8) { S.io.leadership = tra(S.io.leadership - 4, 3, 97); p.unita = tra(p.unita - 4, 20, 96); } }
  if (!pronta && !gov) spingi(S, "bruxelles", -3);
  if (!pronta && gov) { spingi(S, "bruxelles", -5); spingi(S, "polar", 3); S.io.leadership = tra(S.io.leadership - 4, 3, 97); }
  const usa = S.leaderMondo.usa?.or ?? 0; if (usa > 5 && ["sanzioni", "riconosci", "nucleare", "comando"].includes(id)) { spingi(S, "dazi", id == "riconosci" ? 3 : 7); fatto(S, "gelo", 7, { leader: S.leaderMondo.usa!.nome, legge: l.nome, nodo: "usa" }); }
  fatto(S, "linea", 8, { tema: D.titolo, linea: l.nome, gov: S.governo.nome, nodo: D.nodo }); nota(S, `${D.titolo}: la linea è «${l.nome}».`);
  return pronta ? `Nuova linea: ${l.nome}.` : `${l.serve!.perche}: la linea parte in salita.`;
}
const giudizioDistanza = (a: Linea, b: Linea) => (["e", "u", "s", "a", "d"] as const).reduce((t, k) => t + Math.abs((a.assi[k] ?? 0) - (b.assi[k] ?? 0)), 0);
/** Anche gli altri governi scelgono: dopo qualche mese la linea è quella che piace di più a chi ha i voti. */
export function lineeAltrui(S: Stato) {
  if (S.ruolo == "governo" || S.governo.tecnico || S.mese - S.governo.dal < 3 || !S.linee || S.coda.some((x) => x.t == "formazione")) return;
  for (const d of IDS) {
    const x = S.linee[d]; if (S.mese - x.dal < 18 || (S.usati["valutata:" + d] ?? -99) >= S.governo.dal || caso(S) > 0.14) continue; S.usati["valutata:" + d] = S.mese;
    const g = S.governo.partiti.map((id) => S.partiti[id]!).filter(Boolean), tot = g.reduce((t, p) => t + p.camera, 0) || 1, voto = (l: Linea) => g.reduce((t, p) => t + (giudizioPartito(p, l) * p.camera) / tot, 0) + Math.min(0, ...g.map((p) => (p.camera / tot > 0.08 ? giudizioPartito(p, l) + 2 : 0)));
    const o = lineaOra(S, d), m = DOSSIER[d].linee.filter((l) => l == o || (!nonSiPuo(S, d, l) && (!l.serve || valore(S, l.serve.k) >= l.serve.min))).sort((a, b) => voto(b) - voto(a))[0]!; if (m != o && voto(m) - voto(o) > (["nucleare", "comando", "disobbedire", "fuori", "israele"].includes(m.id) ? 1.7 : 0.7)) { cambiaLinea(S, d, m.id); return; }
  }
}
/** Le spinte della storia: contano chi governa a Washington e a Gerusalemme, la tensione nella rete e, un poco, l'Italia. */
function pesoTappa(S: Stato, d: IdDossier, a: string, base: number): number {
  const usa = S.leaderMondo.usa?.or ?? 0, isr = S.leaderMondo.isr?.or ?? 0, eu = ["ger", "fra", "gbr", "spa", "pol"].reduce((t, k) => t + (S.leaderMondo[k]?.or ?? 2), 0) / 5, L = S.linee?.[d]?.id;
  if (d == "palestina") {
    if (a == "guerra" || a == "annessione") base *= tra(1 + isr * 0.09 + usa * 0.03 + (S.mondo.golfo - 50) * 0.02, 0.2, 2.6);
    if (a == "negoziato" || a == "duestati" || a == "ricostruzione") base *= tra(1 - isr * 0.07 - usa * 0.03, 0.25, 2.2) * (L == "mediazione" ? 1.45 : L == "riconosci" ? 1.12 : L == "israele" ? 0.88 : 1);
  } else if (d == "ue") {
    const cap = ["ger", "fra", "spa", "pol"].reduce((t, k) => t + (S.leaderMondo[k]?.or ?? 2), 0) / 4;
    if (a == "nazioni" || a == "stallo") base *= tra(1 + (cap - 2) * 0.12, 0.25, 2.4) * (L == "sovrana" || L == "disobbedire" ? 1.25 : 1); if (a == "rilancio" || a == "federazione" || a == "nucleo") base *= tra(1 - (cap - 2) * 0.12, 0.25, 2.2) * (L == "federale" ? 1.35 : L == "sociale" ? 1.2 : 1);
    if (a == "allarga") base *= tra(1 + (S.guerre?.ucraina?.fase == "accordo" ? 0.8 : 0), 0.4, 2); if (a == "tempesta") base *= tra((S.conti.spread - 60) / 90, 0.1, 2.6) * (S.conti.debito / S.conti.pil > 1.45 ? 1.4 : 1);
  } else {
    if (a == "ritiro") base *= tra(1 + usa * 0.12, 0.2, 2.4); if (a == "senzausa") base *= usa > 7 ? 1.6 : usa < -6 ? 0.5 : 0.1;
    if (a == "pilastro") base *= tra(1 - eu * 0.1, 0.3, 1.7) * (L == "europea" ? 1.4 : 1); if (a == "prova") base *= tra(1 + (S.mondo.est - 50) * 0.04, 0.2, 2.6); if (a == "distensione") base *= tra(1 - (S.mondo.est - 48) * 0.05, 0.1, 2.4);
  }
  return base;
}
export function muoviDossier(S: Stato) {
  if (!S.linee?.ue || !S.tappe?.ue) temiMancanti(S); lineeAltrui(S);
  for (const d of IDS) {
    if (d == "ue" && fuoriUe(S)) continue; const T = tappaOra(S, d), x = S.tappe![d]; for (const k in T.preme) spingi(S, k as Nodo, T.preme[k as Nodo]!);
    const l = lineaOra(S, d); if (l.spesa && (l.spesa < 0 || S.conti.spese.dif < 4.6)) S.conti.spese.dif = tra(S.conti.spese.dif + l.spesa / 12, 0.8, 4.8);
    if (S.mese - x.dal < (d == "palestina" ? 6 : 9)) continue; const tot = T.verso.map(([a, p]) => [pesoTappa(S, d, a, p), a] as const), p = tot.reduce((t, y) => t + y[0], 0) * (d == "palestina" ? 0.017 : 0.011); if (caso(S) > p) continue;
    const a = pescaPesata(S, tot); if (!a) continue; S.tappe![d] = { id: a, dal: S.mese, prima: [T.id, ...(x.prima ?? [])].slice(0, 12) }; const N = DOSSIER[d].tappe.find((t) => t.id == a)!;
    fatto(S, "tappa", 8, { titolo: DOSSIER[d].titolo + ": " + N.nome[0]!.toLowerCase() + N.nome.slice(1), testo: N.testo, nodo: DOSSIER[d].nodo }); nota(S, `${DOSSIER[d].titolo}: ${N.nome[0]!.toLowerCase() + N.nome.slice(1)}.`); S.coda.push({ t: "tappa", d, id: a });
  }
}
