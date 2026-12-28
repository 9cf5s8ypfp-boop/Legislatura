/* Che cosa succede ai partiti se cambiano le regole del voto: i conti che fanno loro, e che può fare chi gioca. */
import { SISTEMI } from "../contenuti/sistemi";
import { LEGGI } from "../contenuti/leggi";
import { tra } from "./caso";
import { assegna, blocchi, intenzioni } from "./elezioni";
import { adattati, NATURA, type Spinta } from "./natura";
import { distanza, seggiGuadagnati } from "./parlamento";
import { fatto, nota, ricordaTutti } from "./politica";
import type { Stato } from "./tipi";

const TESTI: Record<Spinta, [string, string]> = {
  unione: ["Conviene allearsi prima del voto, anche con chi si sopporta poco.", "Conviene correre da soli e trattare dopo il voto."],
  fusione: ["I partiti piccoli cercano casa in quelli più grandi.", "Anche un partito piccolo può vivere da solo."],
  scissione: ["Chi litiga può andarsene e fondare un partito suo.", "Chi se ne va rischia di sparire: ci si pensa due volte."],
  identita: ["I partiti parlano al proprio popolo, con idee più nette.", "I partiti cercano voti al centro e smussano i toni."],
  correnti: ["I litigi restano dentro i partiti grandi, tra correnti.", "Le correnti pesano meno: chi non è d’accordo esce."],
  utile: ["Molti scelgono chi può vincere. Tra i piccoli resiste chi è forte in un territorio.", "Si vota il partito preferito, senza temere di sprecare il voto."],
  soglia: ["Chi è sotto il 5% rischia di restare fuori dal Parlamento.", ""],
};
export const come = (sistema: string): string[] => (sistema == "attuale" ? ["Chi supera il 42% prende il premio: conviene presentarsi in coalizioni larghe, o con un patto solo per il voto.", "Sotto il 3% si resta fuori, ma chi è in coalizione può salvarsi."] : (Object.entries(NATURA[sistema] ?? {}) as [Spinta, number][]).filter(([, v]) => Math.abs(v) >= 0.15).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4).map(([k, v]) => (k == "unione" && sistema == "doppioturno" ? "Al primo turno ci si conta, al secondo ci si allea: pochi patti prima del voto." : TESTI[k][v > 0 ? 0 : 1])).filter(Boolean));
export const abitudine = (S: Stato) => { const f = adattati(S); return f > 0.85 ? "I partiti ragionano ormai secondo queste regole." : f > 0.45 ? "I partiti si stanno abituando: qualcuno ha già cambiato strada." : "Le regole sono nuove: i partiti ragionano ancora con quelle di prima."; };
export interface Scenario { seggi: Record<string, number>; /** seggi in più o in meno rispetto alle regole di oggi */ diff: Record<string, number>; rischiano: string[] }
/** Con i voti e le alleanze di oggi. */
export function scenario(S: Stato, sistema: string): Scenario {
  const q = intenzioni(S), seggi = assegna(S, sistema, q, 400), ora = sistema == S.sistema ? seggi : assegna(S, S.sistema, q, 400), diff: Record<string, number> = {}; for (const p in S.partiti) diff[p] = (seggi[p] ?? 0) - (ora[p] ?? 0);
  return { seggi, diff, rischiano: Object.keys(S.partiti).filter((p) => q[p]! > 0.9 && !(seggi[p] ?? 0)).sort((a, b) => q[b]! - q[a]!) };
}
export const leggeDi = (sistema: string) => Object.values(LEGGI).find((L) => L.sistema == sistema)?.id;
export { SISTEMI };
/** Una legge elettorale nuova è approvata. Chi ci perde se ne ricorda, e chi la fa su misura rischia di unire gli avversari. */
export function contraccolpo(S: Stato, era: string, ora: string, autore: string) {
  if (era == ora) return; const mio = autore == "io", capo = S.partiti[mio ? S.io.partito : S.governo.partiti[0] ?? ""]; if (!capo) return; const q = intenzioni(S), g = (id: string) => seggiGuadagnati(ora, era, q[id] ?? 0, S.partiti[id]!), perde = Object.values(S.partiti).filter((p) => p != capo && p.camera > 2 && g(p.id) < -0.5).sort((a, b) => g(a.id) - g(b.id));
  const suo = g(capo.id), subito = S.scadenza - S.mese < 12;
  for (const p of perde) if (p.id != S.io.partito && mio) p.fiducia = tra(p.fiducia + tra(g(p.id) * 3.5, -13, -3), 2, 98);
  const fuori = perde.filter((p) => !S.governo.partiti.includes(p.id)); if (S.ruolo == "governo") S.fronte = tra(S.fronte + Math.min(18, fuori.length * 4 + (suo > 1 ? 5 : 0)), 0, 100);
  if (suo > 1 && (mio || S.ruolo != "governo")) { capo.spinta -= subito ? 0.045 : 0.02; if (mio) ricordaTutti(S, subito ? -2 : -1, "Una legge elettorale su misura"); }
  /* chi ci perde e ha un vicino nella stessa situazione comincia a parlargli */
  const [a, b] = fuori.flatMap((x, i) => fuori.slice(i + 1).filter((y) => distanza(x.pos, y.pos) < 4.6 && !x.idea.maiCon.includes(y.id) && !y.idea.maiCon.includes(x.id) && x.polo != y.polo && x.id != S.io.partito && y.id != S.io.partito).map((y) => [x, y] as const))[0] ?? [];
  if (a && b && !(NATURA[ora]!.unione < 0) && (!a.polo || !b.polo)) { const polo = a.polo ?? b.polo ?? "fronte:" + a.id; a.polo = b.polo = polo; nota(S, `${a.nome} e ${b.nome} si alleano contro la nuova legge elettorale.`); }
  fatto(S, "regole_voto", 9, { legge: SISTEMI[ora]!.nome, p: capo.nome, leader: capo.leader, come: come(ora)[0]!, chi: perde.length ? perde.slice(0, 3).map((p) => p.nome).join(", ").replace(/, ([^,]*)$/, " e $1") : "Nessuno" });
}
/** Lo schieramento di chi gioca, per leggere uno scenario in un numero solo. */
export const insieme = (S: Stato, seggi: Record<string, number>) => { const b = blocchi(S, intenzioni(S)).find((x) => x.partiti.includes(S.io.partito))!; return b.partiti.reduce((a, p) => a + (seggi[p] ?? 0), 0); };
