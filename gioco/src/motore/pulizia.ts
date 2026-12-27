/* Governare è anche togliere: i governi guidati da altri aboliscono, correggono o rimettono le leggi secondo le loro idee, sempre con un voto delle Camere. */
import { LEGGI } from "../contenuti/leggi";
import { EREDITATE, EREDITA_ID } from "../contenuti/leggi/ereditate";
import { sorte } from "./eredita";
import { nomeIter } from "./iter";
import { accordo } from "./parlamento";
import type { Iter, Legge, Stato, Voce } from "./tipi";

export interface Taglio { legge: string; /** vero se si toglie una legge approvata durante la partita */ abroga: boolean; peso: number }
const PIENA = { forza: "piena", resto: 1 } as const;

/** Diritti ormai entrati nella vita del Paese: si toccano solo se chi guida il governo l'ha scritto tra le sue battaglie. */
const RADICATE = ["unioni", "l194", "biotest"];
export const radicata = (S: Stato, id: string) => RADICATE.some((x) => id == "no_" + x) && !S.partiti[S.governo.partiti[0] ?? ""]?.idea.vuole.includes(id);

/** Che cosa vuole togliere chi governa: prima ciò che è più lontano dalle sue idee, mai ciò che un alleato non può votare. */
export function daTogliere(S: Stato): Taglio[] {
  const g = S.governo, ps = g.partiti.map((id) => S.partiti[id]).filter((p) => !!p), temi = S.coalizione?.temi ?? [], miei = g.partiti.includes(S.io.partito), o: Taglio[] = [];
  const seggi = ps.reduce((t, p) => t + p.camera + 1, 0);
  const voglia = (L: Legge, abroga: boolean) => {
    let v = 0; for (const p of ps) { const a = accordo(p, L, { ...PIENA, abroga }); if (a < -1) return 0; v += (a * (p.camera + 1)) / seggi; }
    if (v < 0.7) return 0;
    /* il programma comune e le battaglie di un partito passano davanti */
    if (ps.some((p) => (abroga ? p.idea.mai : p.idea.vuole).includes(L.id))) v *= 1.6;
    if (miei && (temi.some((k) => (L.effetti[k as Voce] ?? 0) * (abroga ? -1 : 1) > 1) || S.programma.includes(L.id))) v *= 1.5;
    return v * (g.toglie?.includes((abroga ? "-" : "") + L.id) ? 3 : 1);
  };
  const libera = (id: string) => !S.riserve?.includes(id) && !S.iter.some((i) => i.legge == id) && !S.bocciate.some((b) => b.legge == id && S.mese - b.mese < 14);
  const sua = (id: string) => S.vigore.some((v) => v.legge == id && v.autore != "io" && v.dal >= g.dal);
  for (const e of EREDITATE) {
    const s = sorte(S, e).s; if (s == "cancellata" || s == "sostituita" || sua("mod_" + e.id)) continue;
    for (const id of s == "corretta" ? ["no_" + e.id] : ["no_" + e.id, "mod_" + e.id]) {
      const L = LEGGI[id]; if (!L || !libera(id) || L.costituzionale || radicata(S, id)) continue;
      const v = voglia(L, false) * (e.anno < 2010 ? 0.5 : 1) * (id.startsWith("mod_") ? 0.6 : 1); if (v > 0) o.push({ legge: id, abroga: false, peso: v });
    }
  }
  for (const x of S.vigore) {
    const L = LEGGI[x.legge]!; if (x.dal >= g.dal || (x.autore == "io" && miei) || L.costituzionale || L.sistema || L.svolta || !libera(x.legge)) continue;
    /* rimettere una vecchia legge appena tolta divide più che toglierne una */
    const v = voglia(L, true) * (EREDITA_ID[x.legge.replace(/^(no|mod)_/, "")] ? 0.7 : 1); if (v > 0) o.push({ legge: x.legge, abroga: true, peso: v });
  }
  return o.sort((a, b) => b.peso - a.peso);
}
/** Le abolizioni promesse al giuramento: una legge sola per argomento, le più sentite. */
export function promette(S: Stato): Taglio[] {
  const viste = new Set<string>(), o: Taglio[] = [];
  for (const t of daTogliere(S)) { const base = t.legge.replace(/^(no|mod)_/, ""); if (viste.has(base) || t.peso < 1.4) continue; viste.add(base); o.push(t); if (o.length == 5) break; }
  return o;
}
/** Un disegno di legge che toglie o corregge qualcosa che è già in vigore. */
export const toglie = (it: Iter) => !!it.abroga || /^(no|mod)_/.test(it.legge);
export const nomeTaglio = (t: Taglio) => nomeIter({ legge: t.legge, abroga: t.abroga });
