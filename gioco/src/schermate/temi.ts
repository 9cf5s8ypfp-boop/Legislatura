/* Ogni tema ha un colore, scuro e spento, e un posto sulla mappa. */
import { REGIONI } from "../contenuti/regioni"; import { TERRITORI } from "../contenuti/territori"; import { NODI, valore } from "../motore/rete";
import { LEGGI } from "../contenuti/leggi"; import type { Area, Nodo, Stato, Voce } from "../motore/tipi";
export const COLORI = { aula: "#5b2a35", voto: "#1c2333", governo: "#d6d0c1", rete: "#343a4d", conti: "#2f4a5c", mondo: "#2b4152", partito: "#4a3550", giornale: "#4d5257" } as const;
/** Il colore del tempo e dei conti aperti. */
export const COLORE_AGENDA = "#33473f";
export interface Tema { nome: string; colore: string; da: string; reg?: string }
const t = (nome: string, colore: string, da: string, reg = "laz"): Tema => ({ nome, colore, da, reg });
export const TEMI: Record<Voce, Tema> = {
  sanita: t("Sanità", "#2d4b41", "dalla sanità", "cal"), scuola: t("Scuola", "#46436b", "dalla scuola", "cam"), salari: t("Salari", "#6a4930", "dai salari", "ven"), casa: t("Casa", "#80633a", "dalla casa", "lom"),
  sicurezza: t("Sicurezza", "#3b475a", "dalla sicurezza", "laz"), migranti: t("Immigrazione", "#2c5460", "dall’immigrazione", "sic"), territorio: t("Territorio", "#46572f", "dal territorio", "emi"), energia: t("Energia", "#6b521f", "dall’energia", "sar"),
  industria: t("Industria", "#40597c", "dall’industria", "apu"), giovani: t("Giovani", "#5b4067", "dai giovani", "abr"), nascite: t("Nascite", "#75424f", "dalle nascite", "lig"), giustizia: t("Giustizia", "#54402f", "dalla giustizia", "cam"),
  uffici: t("Uffici pubblici", "#4d5257", "dagli uffici pubblici", "laz"), sud: t("Mezzogiorno", "#7b4a32", "dal Mezzogiorno", "bas"), fiducia: t("Fiducia", "#5b2a35", "dalla fiducia", "laz"), dialogo: t("Dialogo", "#5a3345", "dal dialogo", "umb"),
  digitale: t("Digitale", "#2a5067", "dal digitale", "pie"), difesa: t("Difesa", "#424d38", "dalla difesa", "fri"),
};
const FAM = { paese: "#2d4b41", economia: COLORI.conti, mondo: COLORI.mondo, potere: COLORI.aula, corrente: "#46436b", gruppo: "#6a4930" } as const;
export const temaDi = (k: Nodo): Tema => TEMI[k as Voce] ?? { nome: NODI[k].nome, colore: FAM[NODI[k].famiglia], da: "da " + NODI[k].nome.toLowerCase() };
const AREA: Partial<Record<Area, Voce>> = { sanita: "sanita", scuola: "scuola", casa: "casa", sicurezza: "sicurezza", giustizia: "giustizia", migranti: "migranti", ambiente: "territorio", energia: "energia", imprese: "industria", famiglia: "nascite", digitale: "digitale", sud: "sud", difesa: "difesa", lavoro: "salari" };
export const temaArea = (a: Area): Tema => (AREA[a] ? TEMI[AREA[a]!] : { nome: "Riforme", colore: a == "conti" || a == "europa" ? COLORI.conti : COLORI.aula, da: "dalle riforme" });
export const temaLegge = (id: string) => temaArea(LEGGI[id]!.area);

/** Dove il problema morde di più: quanto ogni area si scosta dalla media nazionale (Nord, Centro, Sud). Stime di gioco, ricavate dai divari noti tra Nord e Sud. */
const DIVARIO: Partial<Record<Voce, [number, number, number]>> = { sanita: [6, 2, -9], scuola: [5, 2, -8], salari: [5, 1, -8], casa: [-6, -3, 9], sicurezza: [1, -2, -1], migranti: [3, 1, -5], territorio: [-1, 0, -2], energia: [2, 1, -4], industria: [8, 1, -10], giovani: [6, 2, -10], nascite: [2, -2, -1], giustizia: [6, 0, -7], uffici: [6, 0, -7], sud: [9, 4, -6], digitale: [4, 2, -7], fiducia: [2, 0, -3], dialogo: [1, 0, -1], difesa: [1, 0, 0] };
const grana = (a: string, b: string) => { let h = 7; for (const c of a + b) h = (h * 31 + c.charCodeAt(0)) % 997; return (h / 997 - 0.5) * 5; };
export const haMappa = (k: Nodo): k is Voce => k in DIVARIO;
export function valoreRegione(S: Stato, k: Voce, r: string): number { const R = REGIONI.find((x) => x.id == r)!, d = DIVARIO[k]?.[R.area] ?? 0; return Math.max(3, Math.min(97, valore(S, k) + d + grana(k, r) - (TEMI[k].reg == r ? 4 : 0))); }
export const mediaRegione = (S: Stato, r: string) => { const v = Object.keys(DIVARIO) as Voce[]; return v.reduce((a, k) => a + valoreRegione(S, k, r), 0) / v.length; };
export const CENTRO: Record<string, { x: number; y: number }> = Object.fromEntries(REGIONI.map((r) => { const l = TERRITORI.filter((x) => x.reg == r.id), n = l.length || 1; return [r.id, { x: l.reduce((a, x) => a + x.x, 0) / n, y: l.reduce((a, x) => a + x.y, 0) / n }]; }));
/** Il colore del tema su cui quella Regione sta peggio. */
export const coloreRegione = (S: Stato, r: string) => TEMI[(Object.keys(DIVARIO) as Voce[]).sort((a, b) => valoreRegione(S, a, r) - valoreRegione(S, b, r))[0]!].colore;
