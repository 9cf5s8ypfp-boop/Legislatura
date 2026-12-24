/* Scorciatoie per scrivere le schede delle leggi in modo leggibile. */
import type { Area, Legge, Potere, Precondizione, Voce } from "../../motore/tipi";
export const uffici = (v: number): Precondizione => ({ t: "uffici", v });
export const accordo = (k: Potere, v: number): Precondizione => ({ t: "potere", k, v });
export const base = (k: Voce, v: number): Precondizione => ({ t: "voce", k, v });
export const paese = (v: number): Precondizione => ({ t: "paese", v });
export const spread = (v: number): Precondizione => ({ t: "spread", v });
export const prima = (k: string): Precondizione => ({ t: "legge", k });
export const scheda = (id: string, area: Area, taglia: 1 | 2 | 3, nome: string, x: Omit<Legge, "id" | "area" | "taglia" | "nome">): Legge => ({ id, area, taglia, nome, ...x });
