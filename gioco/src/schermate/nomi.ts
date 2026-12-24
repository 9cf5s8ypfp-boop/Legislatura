/* Come si chiamano a schermo gli schieramenti nelle Regioni. */
import { COLORE_AUT } from "../contenuti/regionali";
import type { Stato } from "../motore/tipi";
export const nomePolo = (S: Stato, polo: string) => (polo == "cl" ? "centrosinistra" : polo == "cd" ? "centrodestra" : polo == "aut" ? "autonomisti" : (S.partiti[polo.replace("solo:", "")]?.nome ?? S.partiti[polo.replace("fronte:", "")]?.nome ?? "lista locale"));
export const coloreCandidato = (S: Stato, c: { p: string }) => S.partiti[c.p]?.colore ?? COLORE_AUT;
/** Un colore per schieramento, uguale in tutte le Regioni: sulla mappa conta chi governa, non da quale partito viene. */
export const colorePolo = (S: Stato, polo: string) => (polo == "cl" ? "#d7263d" : polo == "cd" ? "#1c3f94" : polo == "aut" ? COLORE_AUT : (S.partiti[polo.replace("solo:", "")]?.colore ?? S.partiti[polo.replace("fronte:", "")]?.colore ?? "#77707a"));
