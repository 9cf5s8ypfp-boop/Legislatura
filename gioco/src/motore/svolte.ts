/* Fatti che succedono in ogni partita, a una data precisa: nell'aprile 2030 il Movimento 5 Stelle cambia guida e linea, nell'aprile 2031 tocca al Partito Democratico. Chi guida uno dei due partiti può provare a vincere la sfida. */
import { GRUPPI } from "../contenuti/paese";
import { tra } from "./caso";
import { intenzioni } from "./elezioni";
import { cade, cambiaLeader, camereSciolte, crea, fatto, nota } from "./politica";
import type { Asse, Assi, Gruppo, Partito, Stato } from "./tipi";

export const DATE = { m5: 27, pd: 39 } as const;
type Quale = keyof typeof DATE;
export const ORIGINI = "Movimento delle origini", CIVICI = "Sindaci e civici";
const SFIDA: Record<Quale, { corrente: string; capo: string; assi: Assi; cosa: string }> = {
  m5: { corrente: ORIGINI, capo: "Virginia Raggi", assi: { u: -3, e: -2.5, s: -1.5, d: -1 }, cosa: "due mandati, beni comuni e nessun potere ai capi" },
  pd: { corrente: CIVICI, capo: "Silvia Salis", assi: { e: 1.5, s: 1 }, cosa: "amministrare bene, unire e parlare a chi non vota più" },
};
export const fatta = (S: Stato, k: Quale) => S.usati["svolta:" + k] !== undefined;
/** Fino alla data la guida di quei due partiti non cambia per caso. */
export const attesa = (S: Stato, id: string) => (id == "m5" || id == "pd") && !fatta(S, id);

const sposta = (p: Partito, assi: Assi) => { for (const a in assi) p.pos[a as Asse] = tra(p.pos[a as Asse] + assi[a as Asse]!, -10, 10); };
/** Ridistribuisce i voti: chi arriva ne prende soprattutto a chi gli è vicino e all'astensione, poco agli avversari. */
function porta(S: Stato, p: Partito, quota: number, nuovo: Partito | undefined, prima: Record<string, number>) {
  const altri = Object.values(S.partiti).filter((x) => x != p && x != nuovo), lontano = (x: Partito) => x.polo != p.polo && x.pos.s - p.pos.s > 6, T: Record<string, number> = {}, vicini: Partito[] = [];
  const destra = altri.filter(lontano).reduce((t, x) => t + prima[x.id]!, 0) || 1; let resto = 100;
  for (const x of altri) { if (lontano(x)) T[x.id] = prima[x.id]! * (1 - Math.min(0.1, 2.5 / destra)); else if (x.id == S.io.partito) T[x.id] = prima[x.id]! * 0.95; else { vicini.push(x); continue; } resto -= T[x.id]!; }
  const loro = vicini.reduce((t, x) => t + prima[x.id]!, 0), s = nuovo ? 4 : 0, minimo = loro * 0.58; T[p.id] = Math.max(prima[p.id]! - s, Math.min(quota, resto - s - minimo)); if (nuovo) T[nuovo.id] = s;
  const k = Math.max(0.3, (resto - s - T[p.id]!) / (loro || 1)); for (const x of vicini) T[x.id] = prima[x.id]! * k;
  for (let i = 0; i < 16; i++) { const q = intenzioni(S); for (const x of Object.values(S.partiti)) x.base *= tra(T[x.id]! / Math.max(0.05, q[x.id]!), 0.5, 2) ** 0.8; }
}
const libero = (S: Stato, nome: string, p: Partito) => !Object.values(S.partiti).some((x) => x != p && x.leader == nome);

/** Il partito prende le idee di chi ha vinto. */
function vira(S: Stato, k: Quale, vecchio: string) {
  const p = S.partiti[k]!, mio = S.io.partito == k; sposta(p, SFIDA[k].assi);
  if (k == "m5") {
    p.idea = { ...p.idea, corrente: ORIGINI, ala: ["Contiani", 0.3, { u: 3, e: 2, d: 1 }] };
    fatto(S, "svolta_m5", 10, { nuovo: p.leader, vecchio }); return `${vecchio} perde la guida del Movimento 5 Stelle. Al voto degli iscritti vince ${p.leader}, con la corrente delle origini: è l’ala più a sinistra, e ora è la più forte del partito. Chi stava con ${vecchio} resta in minoranza.`;
  }
  p.idea = { ...p.idea, corrente: "Centrosinistra civico", ala: ["Sinistra del lavoro", 0.3, { e: -3, d: -2 }] };
  const q = intenzioni(S), n = esceSchlein(S, p), ora = q[k]!; porta(S, p, tra(ora + (mio ? 6 : 11), mio ? 23 : 26, Math.max(ora, 34)), n, q); p.unita = tra(p.unita + 14, 20, 90); p.fiducia = tra(Math.max(p.fiducia, 50), 5, 90);
  if (S.governo.partiti.includes(k)) entusiasmo(S, 5); fatto(S, "svolta_pd", 10, { nuovo: p.leader, vecchio });
  return `${p.leader} vince le primarie e guida il Partito Democratico al posto di ${vecchio}. I sondaggi lo danno al ${Math.round(intenzioni(S)[k]!)}%.${n ? ` Elly Schlein lascia il partito e fonda ${n.nome}, nel centrosinistra${n.camera ? `: la seguono ${n.camera} deputati` : ""}.` : ""}`;
}
/** Chi ha perso le primarie se ne va con una parte degli eletti e resta nello stesso campo. */
function esceSchlein(S: Stato, p: Partito): Partito | undefined {
  if (!libero(S, "Elly Schlein", p) || p.leader == "Elly Schlein") return;
  const q = 0.17, n = crea(S, "Alternativa Progressista", { ...p.pos }, p.base * q, { id: "schlein", colore: "#b0427a", polo: p.polo, temi: ["salari", "sanita", "casa"], aree: [...p.aree], camera: Math.round(p.camera * q), senato: Math.round(p.senato * q), fiducia: p.fiducia, unita: 78, spinta: 0.05,
    idea: { ...structuredClone(p.idea), corrente: "Socialdemocrazia ecologista", ala: ["Movimentisti", 0.25, { e: -2, s: -2 }] } });
  sposta(n, { e: -3, s: -2 }); n.leader = "Elly Schlein"; p.base *= 1 - q; p.camera -= n.camera; p.senato -= n.senato;
  if (S.governo.partiti.includes(p.id) && !S.governo.tecnico) S.governo.partiti.push(n.id);
  nota(S, `Elly Schlein lascia il Partito Democratico e fonda ${n.nome}.`); return n;
}
const entusiasmo = (S: Stato, v: number) => { for (const g in GRUPPI) S.giudizio[g as Gruppo] = tra(S.giudizio[g as Gruppo] + v, 5, 92); };
/** Il consenso personale di Silvia Salis: vale quando arriva a Palazzo Chigi, e con gli anni si consuma. */
export function lunaDiMiele(S: Stato) { if (S.governo.premier == SFIDA.pd.capo && S.usati["svolta:pd"] !== undefined && S.partiti.pd?.leader == SFIDA.pd.capo) entusiasmo(S, Math.max(0, 7 - (S.mese - S.usati["svolta:pd"]!) * 0.08)); }

/** In aprile, ogni partita. Se la data è passata da tempo il fatto entra come storia già avvenuta. */
export function muoviSvolte(S: Stato, storia = false) {
  for (const k of ["m5", "pd"] as const) {
    const p = S.partiti[k]; if (fatta(S, k) || S.mese < DATE[k] || !p) continue; const tardi = S.mese > DATE[k] + 1;
    if (S.io.partito == k) { if (!storia && !camereSciolte(S) && !S.coda.some((m) => m.t == "congresso" || m.t == "formazione")) sfida(S, k); continue; }
    const premier = !S.governo.tecnico && S.governo.premier == p.leader, x = SFIDA[k];
    if (storia ? !tardi || premier : S.coda.some((m) => m.t == "formazione") || (k == "pd" && camereSciolte(S))) continue;
    S.usati["svolta:" + k] = storia ? DATE[k] : S.mese; const vecchio = p.leader, gia = vecchio == x.capo;
    const u = p.unita; if (!gia) cambiaLeader(S, p, k == "m5" ? "ha vinto la corrente delle origini" : "l’hanno deciso le primarie", libero(S, x.capo, p) ? x.capo : undefined); p.unita = u;
    if (storia) { const d = S.diario.find((y) => y.t.startsWith(p.leader + " guida ora")); if (d) d.m = DATE[k]; }
    const testo = gia && k == "pd" ? vira(S, k, "Elly Schlein") : vira(S, k, vecchio); delete S.tavolo;
    if (storia) S.diario.sort((a, b) => b.m - a.m);
    const m = { t: "avviso" as const, titolo: k == "m5" ? (vecchio == "Giuseppe Conte" ? "Conte perde il Movimento" : "Il Movimento torna alle origini") : `${p.leader} alla guida del Pd`, testo: (storia ? `È successo nell’aprile del ${k == "m5" ? 2030 : 2031}. ` : "") + testo };
    S.coda.unshift(m);
    /* chi perde il partito perde anche Palazzo Chigi */
    if (premier && !gia && !camereSciolte(S)) cade(S, `${vecchio} non guida più ${p.nome} e lascia Palazzo Chigi.`);
  }
}
/** Se il partito lo guida chi gioca, la sfida passa dal congresso e si può vincere. */
function sfida(S: Stato, k: Quale) {
  const x = SFIDA[k]; S.usati["svolta:" + k] = S.usati.congresso = S.mese; if (S.partiti[k]!.leader == x.capo) return;
  const l = (S.fazioni ??= []), f = l.find((y) => y.nome == x.corrente); if (f) { f.peso = Math.max(f.peso, 30); if (libero(S, x.capo, S.partiti[k]!)) f.capo = x.capo; } else l.push({ nome: x.corrente, capo: x.capo, peso: 28, base: 24, assi: { ...x.assi }, cosa: x.cosa, umore: 24, posti: 0 });
  S.coda.push({ t: "congresso", sfidante: x.corrente });
}
export const eSfida = (S: Stato, corrente?: string) => (["m5", "pd"] as const).find((k) => k == S.io.partito && corrente == SFIDA[k].corrente && S.usati["svolta:" + k] == S.usati.congresso);
/** Dopo un congresso perso contro quella corrente, il partito cambia strada davvero. */
export function dopoCongresso(S: Stato, corrente: string | undefined, vecchio: string): string { const k = eSfida(S, corrente); if (!k) return ""; const t = vira(S, k, vecchio); S.io.leadership = k == "pd" ? 72 : 60; return t; }
