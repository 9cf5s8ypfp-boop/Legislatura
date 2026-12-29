/* I conti pubblici: Pil, deficit, debito, spread e regole europee. */
import { LEGGI } from "../contenuti/leggi";
import { campana, somma, tra } from "./caso";
import { FORZE, effettoCrescita } from "./paese";
import { spintaRete } from "./rete";
import type { Copertura, InVigore, Stato } from "./tipi";

export const COPERTURE: Record<Copertura, { nome: string; cosa: string; tetto: number }> = {
  deficit: { nome: "A debito", cosa: "Pagano gli anni prossimi: sale lo spread e Bruxelles si insospettisce.", tetto: 0 },
  tagli: { nome: "Tagli ai ministeri", cosa: "Pagano uffici, ospedali e dipendenti pubblici. A sinistra votano no. Oltre 12 miliardi in tutto rendono poco.", tetto: 12 },
  imposte: { nome: "Imposte sui redditi", cosa: "Pagano dipendenti, pensionati e autonomi, e se ne ricordano. Oltre 18 miliardi in tutto rendono poco.", tetto: 18 },
  patrimoni: { nome: "Imposte su patrimoni e profitti", cosa: "Pagano imprese e proprietari. A destra votano no. Oltre 9 miliardi in tutto i capitali si spostano.", tetto: 9 },
  fondi: { nome: "Fondi europei", cosa: "Paga l’Europa, ma controlla ogni passo: la legge arriva più tardi. Serve un buon rapporto con Bruxelles.", tetto: 9 },
};
/** Costo annuo di una legge, in miliardi di oggi. */
export const costoLegge = (S: Stato, v: InVigore) => {
  const L = LEGGI[v.legge]!; const c = L.costo * FORZE[v.forza].costo * v.resto * (S.conti.pil / 2330) * (L.costo > 0 ? (v.rincaro ?? 1) : 1);
  /* Le entrate previste arrivano solo se gli uffici le riscuotono; le spese arrivano sempre. */
  const m = v.extra?.mld ?? 0, x = m * (S.conti.pil / 2330) * (m > 0 ? 1 : v.attuata * v.resa);
  return x + (L.costo > 0 ? c * Math.min(1, 0.25 + v.attuata) : c * v.attuata * v.resa);
};
/** Quanti miliardi sono già stati coperti con quel mezzo. */
export const coperti = (S: Stato, c: Copertura) => somma(S.vigore.filter((v) => v.copertura == c && LEGGI[v.legge]!.costo > 0).map((v) => costoLegge(S, v) * (1 - (v.quota ?? 0))));
/** Quanto di un nuovo costo viene davvero pagato. */
export function tenuta(S: Stato, c: Copertura, mld: number): number {
  if (c == "deficit") return 0;
  if (c == "fondi" && S.poteri.bruxelles < 45) return 0.3;
  const t = COPERTURE[c].tetto * (S.conti.pil / 2330), gia = coperti(S, c);
  const pieno = Math.max(0, Math.min(mld, t - gia));
  return mld <= 0 ? 1 : (pieno + (mld - pieno) * 0.35) / mld;
}
export function quadro(S: Stato) {
  const C = S.conti;
  let spesaLeggi = 0, coperte = 0;
  const per: Record<string, number> = {};
  for (const v of S.vigore) {
    const x = costoLegge(S, v); spesaLeggi += x;
    if (x > 0 && v.copertura != "deficit") per[v.copertura] = (per[v.copertura] ?? 0) + x * (1 - (v.quota ?? 0));
  }
  for (const c in per) {
    const t = COPERTURE[c as Copertura].tetto * (C.pil / 2330), x = per[c]!;
    coperte += Math.min(x, t) + Math.max(0, x - t) * 0.35;
  }
  const leggi = ((spesaLeggi - coperte) / C.pil) * 100;
  const primaria = somma(Object.values(C.spese));
  const entrate = somma(Object.values(C.entrate)) + C.altreEntrate - (C.disoccupazione - 6.4) * 0.45;
  const debito = (C.debito / C.pil) * 100;
  const interessi = (debito * C.costo) / 100;
  const deficit = primaria + leggi + C.una + interessi - entrate;
  return { primaria, leggi, spesaLeggi, coperte, entrate, interessi, deficit, debito, avanzo: entrate - primaria - leggi - C.una };
}
/** Fino a dove può arrivare il deficit prima che qualcuno presenti il conto. */
export const tettoDeficit = (S: Stato) => (S.conti.procedura >= 2 ? 2.4 : S.conti.procedura == 1 ? 2.8 : 3);

/** Lo spread che ci si può aspettare con quel deficit: rete, conti e tenuta della maggioranza. */
export function spreadAtteso(S: Stato, def = quadro(S).deficit, deb = quadro(S).debito): number {
  const C = S.conti, uniti = Math.min(...S.governo.partiti.map((p) => (p == S.io.partito ? 60 : (S.partiti[p]?.fiducia ?? 50))), 60);
  return tra(
    96 + spintaRete(S, "spread") * 3.4 + (deb > 138 ? (deb - 138) * 1.5 : (deb - 138) * 0.8) + Math.max(0, def - 3) * 24 + Math.max(0, def - 4) * 30 + Math.max(0, deb - 145) * 2.4 +
      C.procedura * 22 + Math.max(0, 45 - uniti) * 0.9 - (S.governo.tecnico ? 15 : 0), 45, 700);
}
/** Un mese di economia: ogni numero ha una meta che dipende dalla rete, e una contabilità che non perdona. */
export function muoviConti(S: Stato) {
  const C = S.conti, q = quadro(S);
  const leggi = somma(S.vigore.map(effettoCrescita));
  /* un Paese maturo non cresce al cinque per cento e non si dimezza: agli estremi ogni spinta vale meno */
  const morbido = (x: number, su: number, giu: number) => (x > 0 ? su * Math.tanh(x / su) : giu * Math.tanh(x / giu));
  const meta = 0.65 + morbido(spintaRete(S, "crescita") / 11 + Math.tanh(leggi) * 1.1 + C.impulso * 0.6 - Math.max(0, C.spread - 220) * 0.004, 1.5, 3);
  C.crescita = tra(C.crescita + (meta - C.crescita) * 0.16 + campana(S) * 0.09, -9, 5);
  C.disoccupazione = tra(C.disoccupazione + (6.4 - morbido(spintaRete(S, "lavoro") / 7, 2.6, 7) - C.disoccupazione) * 0.08 + campana(S) * 0.03, 3.2, 24);
  C.inflazione = tra(C.inflazione + (2.1 + spintaRete(S, "prezzi") / 8 + (C.entrate.iva - 7.1) * 1.2 + C.impulso * 0.25 - C.inflazione) * 0.12 + campana(S) * 0.07, -1, 14);
  C.pil *= 1 + (C.crescita + C.inflazione * 0.9) / 1200;
  C.debito += ((q.deficit / 100) * C.pil) / 12;
  C.ultimoDeficit = q.deficit;
  /* quando i conti vanno bene tutti chiedono qualcosa, e un po' alla volta lo ottengono */
  if (q.deficit < 2.4) C.altreEntrate -= (2.4 - q.deficit) * 0.02;
  C.spread = Math.max(18, C.spread + (spreadAtteso(S, q.deficit, q.debito) - C.spread) * 0.22 + campana(S) * 3);
  /* il debito si rinnova un po' alla volta: uno spread alto si paga per anni */
  const tasso = 2.25 + (S.mondo.tassi - 48) * 0.03 + C.spread / 100;
  C.costo += (tasso - C.costo) / 78;
  C.impulso *= 0.92;
  /* il Paese invecchia: pensioni e cure salgono da sole, i contributi scendono. Chi non fa nulla vede il debito crescere */
  if (S.mese < 300) { C.spese.pen += 0.06 / 12; C.spese.san += 0.02 / 12; C.altreEntrate -= 0.09 / 12; }
}
