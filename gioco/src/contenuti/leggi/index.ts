/* L'archivio delle leggi. Per aggiungerne una basta una scheda nuova in uno di questi file. */
import type { Legge } from "../../motore/tipi";
import { ECONOMIA } from "./economia";
import { SOCIETA } from "./societa";
import { DESTRA } from "./destra";
import { GRANDI } from "./grandi";
import { NUOVE } from "./nuove";
import { OGGI } from "./oggi";
import { EREDITATE, SULLE_VECCHIE } from "./ereditate";
import { ELETTORALI, STATO } from "./stato";
export const ELENCO: Legge[] = [...ECONOMIA, ...SOCIETA, ...STATO, ...DESTRA, ...OGGI, ...NUOVE, ...GRANDI, ...SULLE_VECCHIE, ...ELETTORALI];
export const LEGGI: Record<string, Legge> = Object.fromEntries(ELENCO.map((l) => [l.id, l]));
/* una legge nuova che prende il posto di una vecchia cancella anche le correzioni fatte a quella vecchia */
for (const e of EREDITATE) for (const s of e.sostituita ?? []) { if (!LEGGI[s]) throw new Error("Legge sconosciuta: " + s); if (e.mod) (LEGGI[s]!.contro ??= []).push("mod_" + e.id); }
