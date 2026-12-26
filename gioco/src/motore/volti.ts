/* Le persone di un partito. Quelle vere vengono dai contenuti; un partito nuovo, o troppo piccolo per riempire una squadra, ha volti di fantasia sempre uguali a sé stessi. */
import { CAPI } from "../contenuti/fazioni";
import { MINISTERI } from "../contenuti/paese";
import { PERSONE, type Persona } from "../contenuti/persone";
import type { Area } from "./tipi";

const MESTIERI: Partial<Record<Area, string>> = {
  conti: "economista", lavoro: "sindacalista", imprese: "dirigente d’azienda", sanita: "specialista di sanità pubblica", scuola: "insegnante", casa: "urbanista", famiglia: "assistente sociale", sicurezza: "giurista", istituzioni: "docente di diritto costituzionale", energia: "esperienza in un’agenzia per l’ambiente", difesa: "analista di politica internazionale", europa: "esperienza al Parlamento europeo",
};
const POCHI = 8, fatti: Record<string, Persona[]> = {};
const inventa = (id: string, vere: Persona[]): Persona[] => {
  let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const prossimo = (n: number) => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 8) % n; }, aree = MINISTERI.map(([a]) => a), usati = new Set<string>(), o: Persona[] = [];
  for (const [i, a] of [...aree, ...aree].entries()) { if (i >= aree.length && o.length > 15) break; let nome = ""; do nome = `${CAPI[0][prossimo(CAPI[0].length)]} ${CAPI[1][prossimo(CAPI[1].length)]}`; while (usati.has(nome)); usati.add(nome); o.push({ nome, ruolo: MESTIERI[a] ?? "esperienza in un’amministrazione locale", aree: [a, aree[prossimo(aree.length)]!] }); }
  return [...vere, ...o];
};
export const personeDi = (id: string): Persona[] => { const v = PERSONE[id] ?? []; return v.length >= POCHI || id == "tec" ? v : (fatti[id] ??= inventa(id, v)); };
