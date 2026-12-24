/* Il mondo: chi governa gli altri Paesi, che cosa fa per coerenza con le proprie idee, come risponde alle nostre leggi. */
import { PAESI } from "../contenuti/paesi";
import { lineaDi } from "../contenuti/idee";
import { LEGGI } from "../contenuti/leggi";
import { caso, pesca, pescaPesata, tra } from "./caso";
import { anno, fatto, nota, ricorda } from "./politica";
import { spingi } from "./rete";
import type { Nodo, Stato } from "./tipi";

const DIVENTA: Record<string, [Nodo, number][]> = {
  "propone agli alleati un’imposta minima sui miliardari": [["patrimoni", -4], ["conflitto", -2]],
  "ferma le forniture di armi a Israele e chiede un cessate il fuoco": [["golfo", -7], ["pace", -3]],
  "lancia un piano pubblico per il clima e invita l’Europa a unirsi": [["ecologia", 4], ["gas", -3]],
  "apre un’indagine sul potere dei giganti tecnologici": [["bolla", -5], ["tecno", -4]],
  "chiede accordi commerciali con salari minimi e diritti sindacali": [["dazi", -5]],
  "riduce una parte dei dazi verso l’Europa": [["dazi", -8]],
  "conferma gli impegni con la Nato": [["est", -3], ["difesa", 1]],
  "cerca un accordo commerciale limitato con l’Europa": [["dazi", -4]],
  "chiede agli alleati più spesa per la difesa, senza ultimatum": [["difesa", -1.5]],
  "chiede all’Europa di pagare di più per la propria difesa": [["difesa", -2.5], ["pace", 3]],
  "allenta le regole sull’energia fossile": [["gas", -4], ["ecologia", 2]],
  "annuncia nuovi dazi sui prodotti europei": [["dazi", 10]],
  "minaccia ritorsioni contro chi tassa le piattaforme americane": [["dazi", 5], ["piattaforme", -3]],
  "sospende una parte degli aiuti a Kiev": [["est", 6], ["difesa", -2]],
  "accusa l’Europa di censurare le idee conservatrici": [["identita", 4], ["polar", 3]],
  "accelera le espulsioni di massa": [["identita", 4], ["diritti", 3]],
  "propone in Europa un’imposta sui grandi patrimoni": [["patrimoni", -2]],
  "sostiene nuovo debito comune europeo": [["bruxelles", 2], ["spread", -4]],
  "propone una difesa europea più integrata": [["difesa", 2], ["pace", 2]],
  "chiede conti in ordine a tutti": [["bruxelles", -2]],
  "chiude le frontiere e sospende le domande d’asilo": [["migranti", -2], ["identita", 3]],
  "blocca una decisione europea con il veto": [["bruxelles", -3]],
  "taglia gli aiuti all’Ucraina": [["est", 4]],
};
const GRANDI = ["ger", "fra", "gbr", "spa", "pol"];
export function muoviMondo(S: Stato) {
  for (const id in PAESI) {
    const P = PAESI[id]!, L = S.leaderMondo[id]!, dati = P.leader.find((x) => x[0] == L.nome), eta = anno(S) - (dati?.[3] ?? 1970);
    const voto = P.voto && S.mese >= P.voto[0] && (S.mese - P.voto[0]) % P.voto[1] == 0, esce = !voto && S.mese - L.dal > 8 && caso(S) < (eta > 80 ? 0.014 : eta > 74 ? 0.004 : 0.0004);
    if (voto || esce) {
      const anni = (S.mese - L.dal) / 12;
      const c = P.leader.filter((x) => x[2] > 0 && !S.usati["ex:" + x[0]] && anno(S) - x[3] < 82 && (voto || x[0] != L.nome)).map((x) => {
        let w = x[2] + 1; if (x[0] == L.nome) w *= id == "usa" && anni > 7 ? 0 : tra(1.6 - anni * 0.12, 0.2, 1.6);
        else if (voto && Math.sign(x[1]) == Math.sign(L.or) && Math.abs(L.or) > 5) w *= 0.55; /* i governi forti stancano: spesso vince l'opposto */
        else if (esce) w *= Math.exp(-Math.abs(x[1] - L.or) / 3); /* se cambia solo la persona, le idee restano vicine */
        w *= 1 + Math.max(0, S.correnti.polar - 55) * 0.02 * (Math.abs(x[1]) > 7 ? 1 : 0); return [w, x] as const; });
      const n = pescaPesata(S, c); if (!n) continue; const linea = lineaDi(n[1]).nome;
      if (n[0] == L.nome) { if (id == "usa" || GRANDI.includes(id)) fatto(S, "estero_conferma", 4, { paese: P.nome, leader: n[0], linea }); L.dal = L.dal; continue; }
      if (caso(S) < 0.75 || eta > 76) S.usati["ex:" + L.nome] = S.mese;
      fatto(S, "estero_nuovo", id == "usa" ? 9 : GRANDI.includes(id) ? 7 : 4, { paese: P.nome, leader: n[0], vecchio: L.nome, linea, cosa: P.cosa.toLowerCase(), nodo: id == "usa" ? "usa" : "vicini" });
      if (id == "usa" || GRANDI.includes(id)) nota(S, `${P.nome}: ${n[0]} al governo.`);
      S.leaderMondo[id] = { nome: n[0], or: n[1], dal: S.mese };
    }
  }
  const id = caso(S) < 0.55 ? "usa" : pesca(S, GRANDI);
  if (caso(S) < 0.13) {
    const L = S.leaderMondo[id]!, l = lineaDi(L.or), k = pesca(S, id == "usa" ? l.usa : l.altri);
    if (S.usati["linea:" + k] === undefined || S.mese - S.usati["linea:" + k]! > 30) { S.usati["linea:" + k] = S.mese; for (const [n, v] of DIVENTA[k] ?? []) spingi(S, n, v * (id == "usa" ? 1 : 0.6)); fatto(S, "estero_linea", id == "usa" ? 6 : 4, { paese: PAESI[id]!.nome, leader: L.nome, linea: l.nome, azione: k, nodo: DIVENTA[k]?.[0]?.[0] ?? (id == "usa" ? "usa" : "vicini") }); }
  }
}
/** Come reagisce Washington alle nostre leggi: dipende dalle idee di chi c'è. */
export function reazioneEstera(S: Stato, legge: string) {
  const u = S.leaderMondo.usa!, tassa = ["webtax", "ultraricchi", "patrimoniale", "algoritmi", "disinfo", "iaregole", "extraprofitti"].includes(legge), armi = ["disarmo", "palestina"].includes(legge), nome = LEGGI[legge]!.nome;
  if (tassa && u.or > 5) { spingi(S, "dazi", 8); fatto(S, "ritorsione", 7, { leader: u.nome, legge: nome, nodo: "dazi" }); }
  else if (tassa && u.or < -6) { const v = S.vigore.find((x) => x.legge == legge); if (v) v.resa = Math.min(1.1, v.resa + 0.15); spingi(S, "patrimoni", 3); fatto(S, "sponda", 6, { leader: u.nome, legge: nome, nodo: "usa" }); }
  else if (armi && u.or > 3) { spingi(S, "difesa", -4); spingi(S, "dazi", 3); ricorda(S, "ipr", -2, "Gelo con Washington"); fatto(S, "gelo", 6, { leader: u.nome, legge: nome, nodo: "usa" }); }
}
export const iniziali = (): Stato["leaderMondo"] => Object.fromEntries(Object.entries(PAESI).map(([k, P]) => [k, { nome: P.leader[0]![0], or: P.leader[0]![1], dal: -24 }]));
