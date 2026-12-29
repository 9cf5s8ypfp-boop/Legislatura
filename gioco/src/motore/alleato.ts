/* Le occasioni di un alleato di governo: chiedere un posto nella manovra, e una verifica per riscrivere l'accordo. */
import { LEGGI } from "../contenuti/leggi";
import { MINISTERI, VOCI } from "../contenuti/paese";
import { caso, tra } from "./caso";
import { tettoDeficit } from "./conti";
import { accordo } from "./parlamento";
import { indispensabile, pesoAlleato, tira } from "./peso-alleato";
import { camereSciolte, candidatiMinistro, fatto, nota } from "./politica";
import { chiediPunto, levaPunto, nomePunto, nonVoluta, richiedibili } from "./programma";
import { spingi } from "./rete";
import { socioMinore } from "./ruolo";
import { giura } from "./ministri";
import type { Area, Stato, Voce, VoceSpesa } from "./tipi";

export interface Pretesa { id: string; nome: string; cosa: string; prob: number }
const CAPITOLO: Partial<Record<Voce, VoceSpesa>> = { sanita: "san", scuola: "scu", giovani: "scu", salari: "wel", casa: "wel", nascite: "wel", sud: "inv", territorio: "inv", energia: "inv", industria: "imp", digitale: "imp", difesa: "dif", sicurezza: "sic", migranti: "sic", giustizia: "sic", uffici: "alt" };
const mio = (S: Stato) => S.partiti[S.io.partito]!, capo = (S: Stato) => S.partiti[S.governo.partiti[0]!]!;
/** Il tema con il suo articolo: «4 miliardi per il Mezzogiorno». */
const PER: Partial<Record<Voce, string>> = { sanita: "la sanità", scuola: "la scuola e la ricerca", giovani: "i giovani", salari: "i salari", casa: "la casa", nascite: "le nascite", sud: "il Mezzogiorno", territorio: "il territorio", energia: "l’energia", industria: "l’industria", digitale: "il digitale", difesa: "la difesa", sicurezza: "la sicurezza", migranti: "l’accoglienza e i controlli", giustizia: "la giustizia", uffici: "gli uffici pubblici" };
/** I temi per cui ha senso chiedere soldi: i vostri, e quelli che stanno peggio. Più armi le chiede solo chi le vuole. */
const temi = (S: Stato): Voce[] => (Object.keys(CAPITOLO) as Voce[]).filter((k) => k != "difesa" || mio(S).pos.d > 2).map((k) => ({ k, v: S.voci[k] - (mio(S).temi.includes(k) ? 14 : 0) })).sort((a, b) => a.v - b.v).slice(0, 3).map((x) => x.k);
export const miliardi = (S: Stato) => Math.round(tra(1 + pesoAlleato(S) * 6, 1, 5) * (S.conti.pil / 2330));
export function pretese(S: Stato, tipo: "manovra" | "verifica"): Pretesa[] {
  if (!socioMinore(S)) return []; const p = pesoAlleato(S), rosso = Math.max(0, S.conti.ultimoDeficit - tettoDeficit(S)), soldi = (q: number) => tra(0.3 + p - q * 0.06 - rosso * 0.2, 0.05, 0.92), m = miliardi(S);
  if (tipo == "manovra") return [...temi(S).map((k) => ({ id: "soldi:" + k, nome: `${m == 1 ? "Un miliardo" : `${m} miliardi`} per ${PER[k]}`, cosa: mio(S).temi.includes(k) ? "È un vostro tema: gli elettori lo noteranno." : "Il Paese ne ha bisogno, anche se non è la vostra bandiera.", prob: soldi(m) })), { id: "rigore", nome: "Meno deficit", cosa: "Chiedete conti più prudenti. I mercati apprezzano, i vostri un po’ meno.", prob: tra(0.35 + p, 0.1, 0.92) }, { id: "niente", nome: "Votatela così com’è", cosa: "Il rapporto con chi guida il governo migliora.", prob: 1 }];
  const o: Pretesa[] = richiedibili(S).slice(0, 3).map(({ L, p }) => ({ id: "legge:" + L.id, nome: `«${L.nome}» nel programma`, cosa: L.cosa, prob: p })), via = nonVoluta(S), a = posto(S);
  if (via) o.push({ id: "via:" + via.id, nome: `Fuori dal programma: ${nomePunto(via)}`, cosa: "È lontana dalle vostre idee. Chi l’ha voluta non la prenderà bene.", prob: tra(0.15 + p, 0.05, 0.9) });
  if (a) o.push({ id: "posto:" + a, nome: `Il ministero ${MINISTERI.find((x) => x[0] == a)![1]}`, cosa: `Oggi lo guida ${S.ministri[a]!.nome}. Entrerebbe una persona vostra.`, prob: tra(p + 0.05 - (a == "conti" ? 0.2 : 0), 0.03, 0.85) });
  return o;
}
/** Il ministero che vi interessa di più, tra quelli di chi guida. */
function posto(S: Stato): Area | undefined { const l = (Object.keys(S.ministri) as Area[]).filter((a) => S.ministri[a]!.partito == capo(S).id && candidatiMinistro(S, a).some((c) => c.partito == S.io.partito)), v = (a: Area) => mio(S).temi.filter((k) => VOCI[k].area == a).length * 2 + (a == "conti" ? 1.5 : 0); return l.sort((a, b) => v(b) - v(a))[0]; }
export function chiediAlleato(S: Stato, tipo: "manovra" | "verifica", id: string): string {
  const x = pretese(S, tipo).find((y) => y.id == id), io = mio(S), C = capo(S); if (!x) return "Non è più il momento."; const [che, arg] = id.split(":") as [string, string];
  if (che == "niente") { C.fiducia = tra(C.fiducia + 3, 2, 98); return "La votate senza chiedere nulla. Il premier se ne ricorderà."; }
  if (che == "legge") { const t = chiediPunto(S, arg); return t; }
  tira(S, che == "posto" ? 1.6 : che == "rigore" ? 0.3 : 0.7); const si = caso(S) < x.prob;
  if (!si) { io.spinta -= 0.004; if (tipo == "verifica") S.io.leadership = tra(S.io.leadership - 1.5, 3, 97); return `${S.governo.premier} dice no.${indispensabile(S) ? " Senza di voi però il governo non ha i numeri: potete insistere, o staccare la spina." : ""}`; }
  io.spinta += 0.009; if (tipo == "verifica") fatto(S, "verifica_si", 7, { io: io.nome, leader: io.leader, premier: S.governo.premier, cosa: x.nome[0]!.toLowerCase() + x.nome.slice(1) });
  if (che == "soldi") { const k = arg as Voce, v = CAPITOLO[k]!, q = (miliardi(S) / S.conti.pil) * 100; if (S.manovra) S.manovra.spese[v] += q; else S.conti.spese[v] += q; spingi(S, k, 1.5 + miliardi(S) * 0.4); nota(S, `Nella manovra entrano fondi per ${PER[k]}, chiesti da ${io.nome}.`); return `Ottenuto: ${x.nome}. Il vostro nome è su quella riga della manovra.`; }
  if (che == "rigore") { if (S.manovra) S.manovra.spese.alt -= 0.12; S.conti.spread -= 5; io.spinta -= 0.006; return "La manovra diventa più prudente."; }
  if (che == "via") { levaPunto(S, arg); return `Fuori dal programma: ${LEGGI[arg]!.nome}. ${accordo(C, LEGGI[arg]!, { forza: "piena", resto: 1 }) > 1 ? "Chi l’aveva voluta non dimentica." : ""}`; }
  const a = arg as Area, n = candidatiMinistro(S, a).filter((c) => c.partito == io.id).sort((p, q) => +q.adatto - +p.adatto)[0]; if (!n) return "Non avete nessuno da indicare."; const era = S.ministri[a]!.nome; S.ministri[a] = n; giura(S, a, n); C.fiducia = tra(C.fiducia - 3, 2, 98); nota(S, `${n.nome} prende il posto di ${era}.`); return `Accordo fatto: ${n.nome} entra al posto di ${era}.`;
}
/** A ottobre, mentre si scrive la manovra. */
export function sedetiAlTavolo(S: Stato) { if (socioMinore(S) && pesoAlleato(S) > 0.16 && !camereSciolte(S) && S.mese - S.governo.dal > 1 && !S.coda.some((m) => m.t == "alleato")) S.coda.push({ t: "alleato", tipo: "manovra" }); }
