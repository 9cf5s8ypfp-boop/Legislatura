/* Che cosa pensano le persone di chi governa. Ogni gruppo guarda le proprie cose, si abitua ai miglioramenti e ricorda i torti. */
import { ENTRATE, GRUPPI, SPESE, VOCI } from "../contenuti/paese";
import { LEGGI } from "../contenuti/leggi";
import { campana, tra } from "./caso";
import { bisogno, peso } from "./paese";
import { media } from "./politica";
import { legamiVerso, scarto, vivo, NODI, type Causa } from "./rete";
import { giudizioLinee } from "./dossier";
import { affinita } from "./elezioni";
import type { Gruppo, Nodo, Stato, Voce, VoceEntrata, VoceSpesa } from "./tipi";

export function causeGruppo(S: Stato, g: Gruppo): Causa[] {
  const G = GRUPPI[g], C = S.conti, l: Causa[] = [], eta = S.mese - S.governo.dal;
  const metti = (nome: string, v: number, perche: string, nodo?: Nodo) => { if (Math.abs(v) > 0.15) l.push({ nome, v, perche, nodo }); };
  for (const k in G.guarda) { const w = G.guarda[k as Voce]!, v = (S.voci[k as Voce] - S.abitudine[k as Voce]) * w * 1.7 + (S.voci[k as Voce] - VOCI[k as Voce].via) * w * 0.3; metti(VOCI[k as Voce].nome, v, v > 0 ? "vede un miglioramento" : "vede un peggioramento", k as Voce); }
  metti("Prezzi", -Math.max(-1.5, C.inflazione - 2.2) * G.prezzi * 1.9, C.inflazione > 2.2 ? "la spesa costa di più" : "i prezzi sono fermi", "prezzi");
  metti("Lavoro", (6.4 - C.disoccupazione) * G.lavoro * 1.5, C.disoccupazione > 6.4 ? "si trova meno lavoro" : "si trova più lavoro", "lavoro");
  metti("Crescita", tra((C.crescita - 0.65) * 1.5, -7, 4), C.crescita > 0.65 ? "gira più denaro" : "l’economia è ferma", "crescita");
  if (C.spread > 180) metti("Allarme sui conti", -(C.spread - 180) * 0.035, "si parla di mutui e risparmi a rischio", "spread");
  let p = 0, n = 0; const q: Causa[] = [];
  for (const v of S.vigore) { let e = LEGGI[v.legge]!.gruppi[g]; if (!e || (e < 0 && v.esenti.includes(g))) continue; const x = e * (e > 0 ? peso(v) : peso(v) * 0.5 + 0.5 * v.resto) * Math.exp(-(S.mese - v.dal) / 34) * 1.25; if (x > 0) p += x; else n += x; q.push({ nome: LEGGI[v.legge]!.nome, v: x, perche: x > 0 ? "la legge lo favorisce" : "la legge gli toglie qualcosa" }); }
  const sp = p ? (15 * Math.tanh(p / 15)) / p : 1, sn = n ? (24 * Math.tanh(-n / 24)) / -n : 1; for (const x of q) metti(x.nome, x.v * (x.v > 0 ? sp : sn), x.perche);
  let sb = 0; for (const s in SPESE) sb += (SPESE[s as VoceSpesa].gruppi[g] ?? 0) * (C.spese[s as VoceSpesa] - bisogno(S, s as VoceSpesa)); for (const s in ENTRATE) sb += (ENTRATE[s as VoceEntrata].gruppi[g] ?? 0) * (C.entrate[s as VoceEntrata] - ENTRATE[s as VoceEntrata].via);
  metti("Spesa e tasse", tra(sb * 1.3, -15, 9), sb > 0 ? "riceve più di prima" : "riceve meno o paga di più");
  for (const x of legamiVerso(S, g)) metti(NODI[x.da].nome, scarto(S, x.da) * x.forza * vivo(S, x), x.perche, x.da);
  if (!S.governo.tecnico) metti("Idee del governo", tra(4.6 + affinita(media(S, S.governo.partiti), G.pos) * 8.5, -7, 5), "quanto si riconosce in chi governa");
  metti("Usura del potere", -Math.min(16, (S.mese - S.potere) * 0.056 + Math.max(0, S.mese - S.potere - 62) * 0.07), S.mese - S.potere > 62 ? "dopo un mandato intero cresce la voglia di cambiare" : "ogni governo delude una parte di chi l’ha votato");
  for (const x of giudizioLinee(S, g)) metti(x.nome, x.v, x.perche);
  if (eta < 9) metti("Luna di miele", (9 - eta) * 0.8, "i governi nuovi hanno credito");
  /* da chi parte da un partito piccolo ci si aspettava poco: per un po' il giudizio è più paziente */
  if (S.ruolo == "governo") metti("Partivi da lontano", Math.max(0, 1 - S.partiti[S.io.partito]!.base / 22) * 2.6, "da un partito piccolo ci si aspettava meno");
  /* la Lega governa Regioni e Comuni da trent'anni: se le Regioni non le sono contro, i suoi amministratori la rendono più affidabile */
  if (S.ruolo == "governo" && S.io.partito == "le") metti("I tuoi governatori", tra(1.4 + (S.poteri.regioni - 45) * 0.04, 0, 2.4), "gli amministratori locali della Lega danno fiducia, finché le Regioni sono con te", "regioni");
  if (S.ruolo == "governo") metti("La tua guida", (S.io.leadership - 50) * 0.07, "quanto ti ritengono all’altezza");
  const m: Record<string, number> = {}; for (const x of S.memorie) if (x.g == g) m[x.perche] = (m[x.perche] ?? 0) + x.v; for (const k in m) metti(k, m[k]!, m[k]! > 0 ? "se lo ricorda, per ora" : "non l’ha dimenticato");
  return l.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
/** Più il giudizio è già alto, più è difficile salire ancora. */
export const metaGruppo = (S: Stato, g: Gruppo) => { const t = causeGruppo(S, g).reduce((a, x) => a + x.v, 0); return tra(46 + (t > 0 ? 24 * Math.tanh(t / 24) : 36 * Math.tanh(t / 36)), 6, 86); };
export function muoviGiudizi(S: Stato) {
  const m = {} as Record<Gruppo, number>; for (const g in GRUPPI) m[g as Gruppo] = metaGruppo(S, g as Gruppo);
  for (const g in m) { const k = g as Gruppo; S.giudizio[k] = tra(S.giudizio[k] + (m[k] - S.giudizio[k]) * (m[k] < S.giudizio[k] ? 0.17 : 0.11) + campana(S) * 0.7, 4, 90); }
  S.memorie = S.memorie.map((x) => ({ ...x, v: x.v * (x.v < 0 ? 0.945 : 0.91) })).filter((x) => Math.abs(x.v) > 0.3);
}
