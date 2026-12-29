/* Quanto conta chi sta al governo senza guidarlo: i seggi, quanto è indispensabile, il rapporto con chi guida. Chi tira troppo la corda conta meno. */
import { tra } from "./caso";
import { seEsce } from "./contro";
import { seggi } from "./parlamento";
import { fatto, nota } from "./politica";
import { socioMinore } from "./ruolo";
import type { Stato } from "./tipi";

/** Senza di te la maggioranza cade. */
export const indispensabile = (S: Stato) => socioMinore(S) && !S.governo.minoranza && !seEsce(S, S.partiti[S.io.partito]!).regge;
const altriVoti = (S: Stato) => S.mese - (S.usati.altrivoti ?? -99) < 10;
/** Da 0 a 1. */
export function pesoAlleato(S: Stato): number {
  if (!socioMinore(S)) return 0; const io = S.partiti[S.io.partito]!, capo = S.partiti[S.governo.partiti[0]!]!, tutti = seggi(S, S.governo.partiti, "camera") || 1;
  return tra((io.camera / tutti) * 0.9 + (indispensabile(S) ? 0.28 : 0.02) + (capo.fiducia - 50) * 0.003 - (S.corda ?? 0) * 0.05 - (altriVoti(S) ? 0.2 : 0), 0.03, 0.85);
}
/** Ogni pretesa si sente, anche quando va a segno. */
export function tira(S: Stato, n = 1) { S.corda = (S.corda ?? 0) + n; for (const id of S.governo.partiti) if (id != S.io.partito) S.partiti[id]!.fiducia = tra(S.partiti[id]!.fiducia - n * (id == S.governo.partiti[0] ? 2 : 1), 2, 98); }
export function muoviCorda(S: Stato, dado: number) {
  if (!S.corda) return; if (!socioMinore(S)) { delete S.corda; return; } S.corda *= 0.93; if (S.corda < 0.1) { delete S.corda; return; }
  if (S.corda > 3 && !altriVoti(S) && dado < 0.12) { S.usati.altrivoti = S.mese; const capo = S.partiti[S.governo.partiti[0]!]!; capo.fiducia = tra(capo.fiducia - 6, 2, 98); fatto(S, "altri_voti", 8, { gov: S.governo.nome, premier: S.governo.premier, io: S.partiti[S.io.partito]!.nome }); nota(S, `${S.governo.premier} cerca voti fuori dalla maggioranza per dipendere meno da voi.`); }
}
/** In parole. */
export const quantoConti = (S: Stato) => { const v = pesoAlleato(S); return (indispensabile(S) ? "Senza di voi la maggioranza cade" : "La maggioranza va avanti anche senza di voi") + (altriVoti(S) ? ", ma il premier sta cercando altri voti" : (S.corda ?? 0) > 2.5 ? ", e gli alleati sono stanchi delle vostre richieste" : v > 0.45 ? ": siete ascoltati" : ""); };
