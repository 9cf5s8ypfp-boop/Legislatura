/* L'alleanza elettorale di chi gioca: una lista comune sulla scheda. Vale per il voto e basta: insieme si supera la soglia, poi ognuno decide se e con chi governare. */
import { somma, tra } from "./caso";
import { distanza } from "./parlamento";
import { fatto, nota, type Azione } from "./politica";
import type { Partito, Stato } from "./tipi";

const io_ = (S: Stato) => S.partiti[S.io.partito]!, elenco = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
export const inLista = (S: Stato, id: string) => !!S.lista?.con.includes(id);
export const dellaLista = (S: Stato): Partito[] => (S.lista?.con ?? []).map((x) => S.partiti[x]!).filter(Boolean);
/** Con chi si presenta un partito: chi è in lista con chi gioca, e non ha un'altra coalizione, corre dalla sua parte. */
export const poloVoto = (S: Stato, p: Partito): string => { const k = casa(S, p); return S.intese?.find((x) => x.con.includes(k))?.id ?? k; };
/** La sua coalizione, prima dei patti che valgono solo per il voto. */
export const casa = (S: Stato, p: Partito): string => p.polo ?? (inLista(S, p.id) ? (S.partiti[S.lista!.con[0]!]?.polo ?? "lista:" + S.lista!.con[0]) : "solo:" + p.id);
export const nomeLista = (S: Stato) => dellaLista(S).map((p) => p.sigla).join(" · ");
/** Una lista mista di moderati e di chi è contro il sistema lascia dubbi agli uni e agli altri. */
export const listaMista = (S: Stato) => { const l = dellaLista(S); return l.some((p) => p.antisistema) && l.some((p) => !p.antisistema); };

/** Quanto rapporto serve: per stare sulla stessa scheda bastano meno idee in comune che per governare insieme. */
export const serveLista = (S: Stato, p: Partito) => Math.round(38 + Math.max(0, distanza(p.pos, io_(S).pos) - 2) * 5);
function noLista(S: Stato, p: Partito): string | undefined {
  const io = io_(S), d = distanza(p.pos, io.pos), altro = (inLista(S, io.id) ? dellaLista(S) : []).find((x) => x != io && (distanza(x.pos, p.pos) > 5.5 || x.idea.maiCon.includes(p.id) || p.idea.maiCon.includes(x.id))), serve = serveLista(S, p);
  return p.polo && p.polo != io.polo ? "Corre già con un’altra coalizione" : d > 5.2 || p.idea.maiCon.includes(io.id) || io.idea.maiCon.includes(p.id) ? "Le idee sono troppo lontane anche per una lista sola" : altro ? `${altro.nome} non lo vuole in lista` : S.scadenza - S.mese < 1 ? "È troppo tardi" : p.fiducia < serve ? `Serve un rapporto di ${serve}, ora è ${Math.round(p.fiducia)}` : undefined;
}
/** Chi, in coalizione, storce il naso se in lista entra un partito che la coalizione non ha scelto. */
const contrariati = (S: Stato, p: Partito) => { const io = io_(S); return p.polo || !io.polo ? [] : Object.values(S.partiti).filter((x) => x != io && x.polo == io.polo && !inLista(S, x.id) && distanza(x.pos, p.pos) > 4.4); };
export function mosseLista(S: Stato, p: Partito): Azione[] {
  if (p.id == S.io.partito) return []; if (inLista(S, p.id) && !inLista(S, S.io.partito)) return []; if (inLista(S, p.id)) return [{ id: "nolista", nome: "Togli il patto per il voto", cosa: "Alle elezioni ognuno torna sulla scheda con il suo simbolo. Fiducia −8.", tipo: "libera" }];
  const c = contrariati(S, p); return [{ id: "lista", nome: "Proponi un’alleanza elettorale", cosa: `Una lista comune alle prossime elezioni: i voti si sommano per superare la soglia. Dopo il voto ognuno decide per sé.${p.antisistema != io_(S).antisistema ? " Qualche elettore, da una parte e dall’altra, non capirà." : ""}${c.length ? ` ${elenco(c.map((x) => x.nome))}: fiducia −4.` : ""}`, tipo: "incontri", no: noLista(S, p) }];
}
export function entraInLista(S: Stato, p: Partito): string {
  const io = io_(S); for (const x of contrariati(S, p)) x.fiducia = tra(x.fiducia - 4, 2, 98); if (!inLista(S, io.id)) S.lista = { con: [io.id], dal: S.mese }; S.lista!.con.push(p.id); S.lista!.dal = S.mese; p.fiducia = tra(p.fiducia + 3, 2, 98);
  fatto(S, "lista", 7, { io: io.nome, p: p.nome, tutti: elenco(dellaLista(S).map((x) => x.nome)) }); nota(S, `Alleanza elettorale con ${p.nome}.`); return `Alle prossime elezioni ${elenco(dellaLista(S).filter((x) => x != io).map((x) => x.nome))} ${S.lista!.con.length > 2 ? "saranno" : "sarà"} sulla scheda con te.`;
}
export function esceDallaLista(S: Stato, p: Partito): string { togliDa(S, p.id); p.fiducia = tra(p.fiducia - 8, 2, 98); return `${p.nome} tornerà sulla scheda con il suo simbolo.`; }
function togliDa(S: Stato, id: string) { if (!S.lista) return; S.lista.con = S.lista.con.filter((x) => x != id); if (S.lista.con.length < 2) delete S.lista; }
/** Ogni mese: chi non c'è più, chi ha scelto un'altra coalizione o non si fida più lascia la lista. */
export function muoviLista(S: Stato) {
  if (!S.lista) return; const io = io_(S); /* la lista di altri, che chi gioca ha lasciato, va avanti senza di lui */ if (!S.lista.con.includes(io.id)) { for (const id of [...S.lista.con]) if (!S.partiti[id]) togliDa(S, id); return; }
  for (const id of [...S.lista.con]) { if (id == io.id) continue; const p = S.partiti[id]; if (p && !(p.polo && p.polo != io.polo) && p.fiducia >= 20) continue; togliDa(S, id); if (p) { fatto(S, "lista_rotta", 6, { io: io.nome, p: p.nome, leader: p.leader }); nota(S, `${p.nome} esce dall’alleanza elettorale.`); } }
}
/** Nato il governo dopo il voto, il patto ha finito il suo compito. */
export function scadeLista(S: Stato) {
  if (!S.lista || S.mese - S.inizioLeg > 8 || S.lista.dal >= S.inizioLeg) return; const l = dellaLista(S).filter((p) => p.id != S.io.partito); delete S.lista; if (l.length) { fatto(S, "lista_finita", 5, { io: io_(S).nome, altri: elenco(l.map((p) => p.nome)) }); nota(S, `L’alleanza elettorale con ${elenco(l.map((p) => p.nome))} finisce dopo il voto.`); }
}
/** Le liste di un blocco: ogni partito è una lista, chi ha un patto per il voto ne forma una sola. */
export const listeDi = (S: Stato, partiti: string[]): string[][] => { if (["tedesco", "proporzionale"].includes(S.sistema) && partiti.length > 1 && S.intese?.some((x) => x.id == poloVoto(S, S.partiti[partiti[0]!]!))) return [partiti]; const c = partiti.filter((p) => inLista(S, p)); return [...(c.length > 1 ? [c] : c.map((p) => [p])), ...partiti.filter((p) => !inLista(S, p)).map((p) => [p])]; };
export const votiLista = (S: Stato, q: Record<string, number>) => somma(dellaLista(S).map((p) => q[p.id] ?? 0));
