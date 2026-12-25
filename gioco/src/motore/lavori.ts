/* I lavori ordinari del Parlamento scorrono da soli: si leggono in Aula, non costano mosse e non aprono finestre. */
import { DECRETI, MATERIE_RATIFICA, PAESI_RATIFICA, PROPOSTE } from "../contenuti/lavori";
import { caso, pesca, pescaPesata, tra } from "./caso";
import { haMaggioranza } from "./parlamento";
import { lineaMinistro } from "./ministri";
import { spingi } from "./rete";
import type { Area, Lavoro, Partito, Stato, Voce } from "./tipi";

const FERMO = 13;
const libero = (S: Stato, t: string) => { const x = S.usati["lav:" + t]; return x === undefined || S.mese - x >= FERMO; };
/** Si lavora di più sui temi che bruciano. */
const sceglie = (S: Stato, l: [Voce, string][], davanti: Partial<Record<Voce, number>> = {}) => pescaPesata(S, l.filter(([, t]) => libero(S, t)).map((x) => [(davanti[x[0]] ?? 1) * Math.exp(tra(S.abitudine[x[0]] - S.voci[x[0]] + (50 - S.voci[x[0]]) * 0.4, -12, 16) / 9), x] as const));
const registro = (S: Stato) => { const L = (S.lavori ??= { righe: [], leggi: 0, decreti: 0, proposte: 0, leg: S.legislatura }); if (L.leg != S.legislatura) Object.assign(L, { righe: [], leggi: 0, decreti: 0, proposte: 0, leg: S.legislatura }); return L; };
/** Una legge importante, tua o di altri, arriva in fondo: entra nello stesso conto. */
export const contaApprovata = (S: Stato) => { registro(S).leggi++; };
/** Quanti decreti arrivano in un mese: dipende da chi governa, da quanto è unito e da quante cose bruciano. */
export function ritmoDecreti(S: Stato): number {
  const n = S.governo.partiti.length, emergenze = Object.keys(S.voci).filter((k) => S.voci[k as Voce] - S.abitudine[k as Voce] < -4).length;
  return tra(2.75 + (n < 3 ? 0.35 : n > 4 ? -0.25 : 0) + (S.governo.tecnico ? 0.2 : 0) + Math.min(0.6, emergenze * 0.15) - (haMaggioranza(S) ? 0 : 0.8), 1.4, 3.8);
}
export function lavoriDelMese(S: Stato) {
  for (const it of S.iter) if (it.fase != "cantiere" && !it.contata) { it.contata = true; registro(S).proposte++; }
  if (S.mese >= S.scadenza || S.mese - S.governo.dal < 1) return;
  /* i ministri portano in Consiglio soprattutto ciò che la loro linea mette davanti */
  const davanti: Partial<Record<Voce, number>> = {}; for (const a in S.ministri) { const l = lineaMinistro(S, a as Area); if (l) { davanti[l.su] = 2.5; davanti[l.giu] ??= 0.6; } }
  const L = registro(S), estate = ((S.mese % 12) + 12) % 12 == 7, solido = haMaggioranza(S), metti = (x: Omit<Lavoro, "m">) => { S.usati["lav:" + x.t] = S.mese; L.righe.unshift({ m: S.mese, ...x }); L.proposte++; if (x.si) L.leggi++; };
  for (let i = 0, n = estate ? 1 : Math.floor(ritmoDecreti(S) + caso(S)); i < n; i++) { const d = sceglie(S, DECRETI, davanti); if (!d) break; const si = caso(S) < (solido ? 0.95 : 0.74); metti({ t: d[1], tipo: "decreto", si, k: d[0] }); if (si) { L.decreti++; spingi(S, d[0], 0.04); } }
  if (!estate && caso(S) < 0.6) { const t = `Accordo con ${pesca(S, PAESI_RATIFICA)} ${pesca(S, MATERIE_RATIFICA)}`; if (libero(S, t)) metti({ t, tipo: "ratifica", si: true }); }
  for (let i = 0, n = estate ? 0 : Math.floor(1 + caso(S) * 1.4); i < n; i++) {
    const p = sceglie(S, PROPOSTE); if (!p) break;
    /* la presenta chi tiene a quel tema; se viene da chi governa arriva più spesso in fondo */
    const chi: Partito | undefined = pescaPesata(S, Object.values(S.partiti).filter((x) => x.camera > 3 && x.id != S.io.partito).map((x) => [Math.sqrt(x.camera) * (x.temi.includes(p[0]) ? 4 : 1), x] as const)); if (!chi) break;
    const si = caso(S) < (S.governo.partiti.includes(chi.id) ? 0.6 : 0.22) * (solido ? 1 : 0.8); metti({ t: p[1], tipo: "proposta", si, k: p[0], p: chi.id }); if (si) { spingi(S, p[0], 0.03); chi.spinta += 0.001; }
  }
  L.righe = L.righe.slice(0, 40);
}
