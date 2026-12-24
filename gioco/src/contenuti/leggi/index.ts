/* L'archivio delle leggi. Per aggiungerne una basta una scheda nuova in uno di questi file. */
import type { Legge } from "../../motore/tipi";
import { ECONOMIA } from "./economia";
import { SOCIETA } from "./societa";
import { DESTRA } from "./destra";
import { GRANDI } from "./grandi";
import { NUOVE } from "./nuove";
import { OGGI } from "./oggi";
import { ELETTORALI, STATO } from "./stato";
export const ELENCO: Legge[] = [...ECONOMIA, ...SOCIETA, ...STATO, ...DESTRA, ...OGGI, ...NUOVE, ...GRANDI, ...ELETTORALI];
export const LEGGI: Record<string, Legge> = Object.fromEntries(ELENCO.map((l) => [l.id, l]));
