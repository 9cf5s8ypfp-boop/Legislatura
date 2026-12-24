/* Come si chiamano a schermo gli schieramenti nelle Regioni. */
import { COLORE_AUT } from "../contenuti/regionali";
import { nomeDelPolo } from "../motore/coalizione";
import type { Stato } from "../motore/tipi";
export const nomePolo = (S: Stato, polo: string) => (nomeDelPolo(S, polo) ?? (polo == "aut" ? "autonomisti" : (S.partiti[polo.replace("solo:", "")]?.nome ?? S.partiti[polo.replace("fronte:", "")]?.nome ?? "lista locale")));
/** «al Campo largo», «agli autonomisti», «a Italia Viva». */
export const aPolo = (S: Stato, polo: string) => (polo == "aut" ? "agli autonomisti" : (polo == "cl" || polo == "cd") && !(S.coalizione?.nome && S.partiti[S.io.partito]?.polo == polo) ? "al " : "a ") + (polo == "aut" ? "" : nomePolo(S, polo));
export const coloreCandidato = (S: Stato, c: { p: string }) => S.partiti[c.p]?.colore ?? COLORE_AUT;
/** Un colore per schieramento, uguale in tutte le Regioni: sulla mappa conta chi governa, non da quale partito viene. */
export const colorePolo = (S: Stato, polo: string) => (polo == "cl" ? "#d7263d" : polo == "cd" ? "#1c3f94" : polo == "aut" ? COLORE_AUT : (S.partiti[polo.replace("solo:", "")]?.colore ?? S.partiti[polo.replace("fronte:", "")]?.colore ?? "#77707a"));
/* I colori veri dei partiti sono accesi: qui si spengono quanto basta per stare con gli altri e restare leggibili. */
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), esa = (v: number[]) => "#" + v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
const luce = (v: number[]) => { const [r, g, b] = v.map((x) => { const y = x / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
const spento = (c: string, q = 0.24) => { const v = rgb(c), m = (v[0]! + v[1]! + v[2]!) / 3; return v.map((x) => x + (m - x) * q); };
const memo = new Map<string, string>(); const una = (k: string, f: () => string) => { let x = memo.get(k); if (!x) memo.set(k, (x = f())); return x; };
/** Sotto una scritta bianca. */
export const pieno = (c: string) => (c[0] != "#" ? c : una("p" + c, () => { let v = spento(c); while (1.05 / (luce(v) + 0.05) < 4.5) v = v.map((x) => x * 0.95); return esa(v); }));
/** Sulla scheda bianca: spento quanto basta per stare con gli altri, mai così chiaro da sparire. */
export const acceso = (c: string) => (c[0] != "#" ? c : una("a" + c, () => { let v = spento(c, 0.16); while (luce(v) > 0.5) v = v.map((x) => x * 0.95); return esa(v); }));
export const minus = (t: string) => t[0]!.toLowerCase() + t.slice(1);
