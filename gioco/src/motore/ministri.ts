/* Che cosa cambia con un ministro invece di un altro: esperienza, idee del suo partito, fiducia dei mercati. */
import { POTERI } from "../contenuti/paese";
import { LINEE_MINISTRI, type LineaMinistro } from "../contenuti/linee-ministri";
import { VOCI } from "../contenuti/paese";
import { distanza, vicinanza } from "./parlamento";
import { socioMinore } from "./ruolo";
import type { Area, Asse, Ministro, Potere, Stato } from "./tipi";
import { spingi } from "./rete";
import { tra } from "./caso";

/** Per ogni ministero, l'asse che conta e chi si rallegra quando il ministro sta dalla parte positiva di quell'asse. */
const LETTURA: Partial<Record<Area, [Asse, Partial<Record<Potere, number>>]>> = {
  conti: ["e", { patrimoni: 5, imprese: 4, sindacati: -5 }], lavoro: ["e", { sindacati: -8, imprese: 6 }], sanita: ["e", { sindacati: -4, patrimoni: 3 }],
  scuola: ["s", { movimenti: -6, chiesa: 4 }], sicurezza: ["s", { movimenti: -6, magistratura: -5, regioni: 3 }], energia: ["a", { movimenti: 6, imprese: -5 }],
  imprese: ["e", { imprese: 7, sindacati: -5 }], casa: ["e", { patrimoni: 5, movimenti: -5 }], famiglia: ["s", { chiesa: 6, movimenti: -6 }],
  difesa: ["u", { bruxelles: 5, quirinale: 4 }], europa: ["u", { bruxelles: 8, quirinale: 3 }], istituzioni: ["u", { quirinale: 6, regioni: -3 }],
};
const PRIMA = /ministr|sottosegretar|president|sindac|assessor|economist|professor|rettor|ragioniere|direttor|ambasciator|general|prefett|magistrat/i;
export interface PesoMinistro { uffici: number; poteri: Partial<Record<Potere, number>>; spread: number }
export const esperto = (m: Pick<Ministro, "ruolo">) => PRIMA.test(m.ruolo);
/** Quanto spinge gli uffici: competenza nella materia ed esperienza di governo. */
export const spintaUffici = (m: Pick<Ministro, "adatto" | "ruolo">) => (m.adatto ? 4 : -7) + (esperto(m) ? 5 : 0);
export function pesoMinistro(S: Stato, a: Area, m: Ministro): PesoMinistro {
  const p = S.partiti[m.partito], o: PesoMinistro = { uffici: spintaUffici(m), poteri: {}, spread: 0 }, l = LETTURA[a];
  if (p && l) for (const k in l[1]) { const v = Math.round((l[1][k as Potere]! * p.pos[l[0]]) / 8); if (Math.abs(v) >= 1) o.poteri[k as Potere] = v; }
  if (a == "conti") o.spread = !p ? -14 : (p.antisistema ? 22 : p.pos.u < -6 || p.pos.e < -6 ? 11 : p.pos.u > 5 && p.pos.e > 0 ? -5 : 0) - (esperto(m) && m.adatto ? 7 : 0);
  if (a == "europa" && p && p.pos.u < -3) o.spread = 6;
  return o;
}
export function giura(S: Stato, a: Area, m: Ministro) {
  const x = pesoMinistro(S, a, m); if (x.spread) S.conti.spread = Math.max(20, S.conti.spread + x.spread);
  for (const k in x.poteri) { const v = x.poteri[k as Potere]!; S.poteri[k as Potere] = tra(S.poteri[k as Potere] + v * 0.6, 3, 97); spingi(S, k as Potere, v * 0.4); }
}
/** In parole, per chi sceglie. */
export function frasiMinistro(S: Stato, a: Area, m: Ministro): { bene: boolean; t: string }[] {
  const x = pesoMinistro(S, a, m), o: { bene: boolean; t: string }[] = [];
  o.push(x.uffici >= 7 ? { bene: true, t: "Uffici molto più rapidi" } : x.uffici > 0 ? { bene: true, t: "Conosce la materia" } : { bene: false, t: "Uffici più lenti" });
  if (x.spread) o.push({ bene: x.spread < 0, t: x.spread < 0 ? "mercati più calmi" : "mercati nervosi" });
  for (const [k, v] of Object.entries(x.poteri).sort((p, q) => Math.abs(q[1]!) - Math.abs(p[1]!)).slice(0, 2)) o.push({ bene: v! > 0, t: `${POTERI[k as Potere].nome} ${v! > 0 ? "+" : "−"}${Math.abs(v!)}` });
  return o;
}

/* ---------- La linea del ministro ---------- */
/** La linea che un ministro sceglierebbe da sé, per le idee del suo partito. Un tecnico segue il governo. */
function lineaNaturale(S: Stato, a: Area, m: Ministro): LineaMinistro | undefined {
  const pos = (S.partiti[m.partito] ?? S.partiti[S.governo.partiti[0] ?? ""])?.pos, l = LINEE_MINISTRI[a]; if (!l || !pos) return l?.[0];
  return [...l].sort((x, y) => vicinanza(pos, y.assi) - vicinanza(pos, x.assi))[0];
}
export const lineaMinistro = (S: Stato, a: Area): LineaMinistro | undefined => { const m = S.ministri[a]; return m ? (LINEE_MINISTRI[a]?.find((x) => x.id == m.linea) ?? lineaNaturale(S, a, m)) : undefined; };
/** Quanto una linea pesa al ministro che la deve seguire: sotto zero la segue controvoglia. */
const convinzione = (S: Stato, m: Ministro, l: LineaMinistro) => { const p = S.partiti[m.partito]; return p ? vicinanza(p.pos, l.assi) : 0; };
export const controvoglia = (S: Stato, a: Area, l = lineaMinistro(S, a)) => { const m = S.ministri[a]; return !!m && !!l && convinzione(S, m, l) < -0.8; };
/** Chi guida il governo parla con tutti i ministri, un alleato solo con i propri. */
export const puoiDare = (S: Stato, a: Area) => !!S.ministri[a] && (S.ruolo == "governo" || (socioMinore(S) && S.ministri[a]!.partito == S.io.partito));
export function cambiaLinea(S: Stato, a: Area, id: string): string {
  const m = S.ministri[a], l = LINEE_MINISTRI[a]?.find((x) => x.id == id); if (!m || !l || !puoiDare(S, a) || lineaMinistro(S, a)?.id == id) return "";
  const k = "linea:" + a, da = S.mese - (S.usati[k] ?? -99); if (da < 6) return `Una linea ha bisogno di tempo: si può cambiare tra ${6 - da} mesi.`;
  S.usati[k] = S.mese; m.linea = id; const p = S.partiti[m.partito];
  if (p && p.id != S.io.partito && convinzione(S, m, l) < -0.8) { p.fiducia = tra(p.fiducia - 5, 2, 98); return `${m.nome} obbedisce, ma ${p.nome} non è d’accordo: fiducia −5.`; }
  return `${m.nome} metterà davanti ${VOCI[l.su].nome.toLowerCase()}.`;
}
/** Due voti in chiaro: quanto conosce la materia e quanto va d'accordo con chi guida il governo. */
export function doti(S: Stato, a: Area, m: Ministro): { esperienza: number; sintonia: number } {
  const capo = S.partiti[S.governo.partiti[0] ?? ""], p = S.partiti[m.partito];
  return { esperienza: (m.adatto ? 55 : 25) + (esperto(m) ? 30 : 0) + (LINEE_MINISTRI[a] ? 5 : 0), sintonia: Math.round(!p || !capo ? 60 : p == capo ? 82 : tra(95 - distanza(p.pos, capo.pos) * 6 + (p.id == S.io.partito ? 0 : (p.fiducia - 50) * 0.5), 8, 90)) };
}
/** Ogni mese la linea sposta un poco le cose: ciò che sta davanti sale, ciò che sta dietro scende della stessa misura. */
export function muoviLinee(S: Stato) {
  if (S.mese >= S.scadenza) return;
  for (const k in S.ministri) { const a = k as Area, m = S.ministri[a], l = lineaMinistro(S, a); if (!m || !l) continue; const no = controvoglia(S, a, l), x = 0.1 * (0.5 + (m.adatto ? 0.35 : 0) + (esperto(m) ? 0.35 : 0)) * (no ? 0.5 : 1); spingi(S, l.su, x); spingi(S, l.giu, -0.1); const p = S.partiti[m.partito]; if (no && m.linea && p && p.id != S.io.partito) p.fiducia = tra(p.fiducia - 0.3, 2, 98); }
}
