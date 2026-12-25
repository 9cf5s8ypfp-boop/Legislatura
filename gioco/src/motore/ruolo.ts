/* Chi è il giocatore rispetto al governo: lo guida, ne fa parte senza guidarlo, oppure sta fuori. */
import type { Stato } from "./tipi";
/** Il tuo partito è nella squadra di governo, che lo guidi tu o un altro. */
export const nelGoverno = (S: Stato) => S.governo.partiti.includes(S.io.partito);
/** Sei nella maggioranza, ma il governo lo guida un altro. */
export const socioMinore = (S: Stato) => S.ruolo == "opposizione" && nelGoverno(S) && S.ordine?.livello != 0;
