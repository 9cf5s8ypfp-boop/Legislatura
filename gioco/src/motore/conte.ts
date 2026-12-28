/* Sfiducia e Quirinale: voti che si contano scheda per scheda. L'esito è già deciso, qui si prepara il racconto. */
import { campana, somma, tra } from "./caso";
import type { Conta, Momento, Stato } from "./tipi";

export function contaFiducia(S: Stato, chi: string, no: number): Momento {
  const passa = no < 200, p = S.partiti[chi]!; return { t: "spoglio", esito: "", conte: [{ titolo: `Mozione di sfiducia di ${p.nome}`, turno: "Appello nominale alla Camera", soglia: 200, voci: [{ nome: "Per far cadere il governo", n: 400 - no, colore: p.colore }, { nome: S.governo.minoranza ? "Contrari e astenuti" : `Con il governo ${S.governo.nome}`, n: no, colore: S.partiti[S.governo.partiti[0]!]?.colore }], esito: passa ? "La mozione passa: il governo è caduto." : "La mozione è respinta: il governo resta in carica." }] };
}
/** Per il Quirinale votano 400 deputati, 200 senatori e 58 delegati delle Regioni. Due terzi nei primi tre scrutini, poi basta la metà più uno. */
export function conteQuirinale(S: Stato, nome: string, modo: "mio" | "largo" | "stallo" | "franchi", esito: string, provato = nome): Momento {
  const D = { caso: S.caso ^ 0x5f3759 } as Stato, V = 658, gov = Math.round((somma(S.governo.partiti.map((p) => (S.partiti[p]?.camera ?? 0) + (S.partiti[p]?.senato ?? 0))) / 600) * V), r = (n: number, x: number) => Math.round(n + campana(D) * x);
  const turno = (i: number, voci: [string, number][], e: string): Conta => { const l = voci.map(([n, v]) => ({ nome: n, n: Math.round(tra(v, 3, V)) })), t = somma(l.map((x) => x.n)); return { titolo: "Si elegge il Presidente della Repubblica", turno: `${i}° scrutinio, servono ${i < 4 ? 439 : 330} voti`, soglia: i < 4 ? 438 : 329, voci: [...l, { nome: "Altri nomi, bianche e assenti", n: Math.max(0, V - t) }], esito: e }; };
  const vuoto = (i: number, a = provato): Conta => turno(i, [[a, tra(r(120, 30), 40, 300)]], "Fumata nera."), conte: Conta[] = [];
  if (modo == "largo") conte.push(turno(1, [[nome, r(330, 30)]], "Fumata nera: l’accordo c’è, ma non tutti lo hanno rispettato."), turno(2, [[nome, 540]], `${nome} è Presidente della Repubblica.`));
  else if (modo == "mio") conte.push(vuoto(1), vuoto(3), turno(4, [[nome, tra(gov - Math.abs(r(6, 5)), 334, 430)]], `${nome} è Presidente della Repubblica.`));
  else if (modo == "franchi") conte.push(vuoto(3), turno(4, [[provato, Math.min(gov, 420) - 100]], "Cento franchi tiratori: la maggioranza si è spaccata."), turno(7, [[nome, tra(r(372, 14), 336, 430)], [provato, r(60, 12)]], `${nome} è Presidente della Repubblica.`));
  else conte.push(vuoto(1, "Candidati di bandiera"), vuoto(5, "Candidati di bandiera"), turno(8, [[nome, tra(r(381, 16), 336, 430)]], `${nome} è Presidente della Repubblica.`));
  return { t: "spoglio", conte, esito };
}
