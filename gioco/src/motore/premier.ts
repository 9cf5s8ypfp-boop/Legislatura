/* Chi sta a Palazzo Chigi porta le proprie idee: se guida un partito sono quelle del partito, altrimenti il profilo è più moderato di chi l'ha indicato. */
import { personeDi } from "./volti";
import type { Asse, Posizione, Stato } from "./tipi";
/** Figure indicate come nome di compromesso, con una storia fuori dai partiti. */
const PROFILI: Record<string, Posizione> = { "Ernesto Maria Ruffini": { e: 0.5, u: 7, s: -1, a: 2, d: 2 } };
export function profiloPremier(S: Stato): Posizione {
  const n = S.governo.premier, ps = Object.values(S.partiti), capo = ps.find((p) => p.leader == n); if (capo) return capo.pos; if (PROFILI[n]) return PROFILI[n]!;
  const suo = ps.find((p) => personeDi(p.id).some((x) => x.nome == n)) ?? S.partiti[S.governo.partiti[0] ?? ""]; const o: Posizione = { e: 0, u: 2, s: 0, a: 0, d: 0 }; if (suo) for (const a in o) o[a as Asse] = suo.pos[a as Asse] * 0.5; return o;
}
/** Le idee della maggioranza corrette da chi la guida: un compromesso, non una media. */
export function conPremier(S: Stato, m: Posizione): Posizione {
  const P = profiloPremier(S), q = Object.values(S.partiti).some((p) => p.leader == S.governo.premier) ? 0.2 : 0.4, o = { ...m }; for (const a in o) o[a as Asse] = m[a as Asse] * (1 - q) + P[a as Asse] * q; return o;
}
/** In parole, per chi legge il programma. */
export function chiE(S: Stato): string {
  const g = S.governo, p = Object.values(S.partiti).find((x) => x.leader == g.premier); if (p) return `${g.premier} guida ${p.nome}: il programma parte da lì.`; const e = profiloPremier(S).e; return `${g.premier} non guida nessun partito${Math.abs(e) < 2 ? " e ha un profilo moderato" : ""}: tiene insieme alleati diversi, e a ognuno chiede qualcosa.`;
}
