/* Quanto lo Stato riesce a fare ciò che decide, ministero per ministero. Gli uffici imparano, si rafforzano con soldi, persone, strumenti digitali e ministri che restano;
   si indeboliscono solo per motivi precisi: tagli, troppe riforme insieme nella stessa materia, cambi continui alla guida. */
import { LEGGI } from "../contenuti/leggi";
import { MINISTERI, SPESE } from "../contenuti/paese";
import { somma, tra } from "./caso";
import { impegna, libero } from "./margine";
import { spintaUffici } from "./ministri";
import { nota } from "./politica";
import { spingi } from "./rete";
import { nelGoverno } from "./ruolo";
import type { Area, Stato, Ufficio, VoceSpesa } from "./tipi";

export const ministeroDi = (a: Area): Area => MINISTERI.find((m) => m[2].includes(a))?.[0] ?? "istituzioni";
/** Da dove si parte nel 2027: ministeri abituati a grandi programmi e altri che aspettano personale da anni. Stime di gioco. */
const VIA: Partial<Record<Area, number>> = { conti: 54, difesa: 53, europa: 50, scuola: 47, sicurezza: 45, energia: 46, lavoro: 46, imprese: 47, sanita: 45, casa: 43, famiglia: 43, istituzioni: 45 };
const PAGA: Partial<Record<Area, VoceSpesa>> = { sanita: "san", scuola: "scu", lavoro: "wel", famiglia: "wel", casa: "inv", energia: "inv", difesa: "dif", sicurezza: "sic", imprese: "imp" };
/** Quante riforme alla volta può mettere in pratica un ministero. */
export const INSIEME = 2;
export const uffici = (S: Stato): Partial<Record<Area, Ufficio>> => (S.ministeri ??= Object.fromEntries(MINISTERI.map(([a]) => [a, { v: tra(VIA[a]! + (S.voci.uffici - 44) * 0.6 + tra((S.mese + 8) / 12, 0, 8) * 0.8, 30, 70), pratica: tra((S.mese + 8) / 12, 0, 6), rinforzo: 0, chi: S.ministri[a]?.nome }])));
const cantieri = (S: Stato, a: Area) => S.vigore.filter((v) => v.dal > -8 && v.attuata < 0.95 && LEGGI[v.legge]!.mesi > 3 && ministeroDi(LEGGI[v.legge]!.area) == a).reduce((t, v) => t + (LEGGI[v.legge]!.taglia == 3 ? 1.5 : LEGGI[v.legge]!.taglia == 2 ? 1 : 0.5), 0);
export interface Causa { testo: string; v: number }
/** Dove vanno gli uffici di un ministero, e perché. */
export function causeUfficio(S: Stato, a: Area): Causa[] {
  const U = uffici(S)[a]!, o: Causa[] = [], k = PAGA[a], C = S.conti, alt = C.spese.alt - SPESE.alt.via, sua = k ? C.spese[k] - SPESE[k].via : 0, lavori = cantieri(S, a), m = S.ministri[a], anni = m ? (S.mese - m.dal) / 12 : 0;
  o.push({ testo: "Il lavoro fatto negli anni resta: gli uffici imparano", v: U.pratica }); if (Math.abs(alt) > 0.08) o.push({ testo: alt > 0 ? "Più soldi per ministeri e personale" : "Tagli a ministeri e personale", v: tra(alt * 7, -9, 9) }); if (Math.abs(sua) > 0.08) o.push({ testo: sua > 0 ? `Più soldi per «${SPESE[k!].nome.toLowerCase()}»` : `Meno soldi per «${SPESE[k!].nome.toLowerCase()}»`, v: tra(sua * 5, -6, 6) });
  if (m && anni > 0.9) o.push({ testo: "Lo stesso ministro da tempo", v: tra(anni * 1.6, 0, 5) }); if (U.cambi && U.cambi > 0.4) o.push({ testo: "Troppi cambi alla guida del ministero", v: -tra(U.cambi * 2.2, 0, 8) });
  const dig = (S.voci.digitale - 42) * 0.22; if (Math.abs(dig) > 0.6) o.push({ testo: dig > 0 ? "Strumenti digitali che funzionano" : "Programmi vecchi e dati che non si parlano", v: tra(dig, -4, 5) }); const gen = (S.voci.uffici - 44) * 0.45; if (Math.abs(gen) > 0.6) o.push({ testo: gen > 0 ? "Riforme della pubblica amministrazione" : "Tutta la pubblica amministrazione è in affanno", v: tra(gen, -7, 9) });
  if (lavori > INSIEME) o.push({ testo: "Troppe riforme insieme da mettere in pratica", v: -tra((lavori - INSIEME) * 2.6, 0, 9) }); if (U.rinforzo > 0.4) o.push({ testo: "Le assunzioni che hai deciso", v: U.rinforzo }); return o.sort((x, y) => Math.abs(y.v) - Math.abs(x.v));
}
export const metaUfficio = (S: Stato, a: Area) => tra(VIA[a]! + somma(causeUfficio(S, a).map((x) => x.v)), 22, 82);
/** Quanto gli uffici sanno fare in una materia: conta anche il ministro. Chi strafà stanca i propri, non quelli di un governo altrui. */
export function capacita(S: Stato, area: Area): number {
  const a = ministeroDi(area), m = nelGoverno(S) ? S.ministri[a] : undefined; return uffici(S)[a]!.v + (m ? spintaUffici(m) * 0.7 : 2) - (S.ruolo == "governo" ? S.agenda.stanchi * 0.8 : 0);
}
export function muoviUffici(S: Stato) {
  const T = uffici(S);
  for (const [a] of MINISTERI) {
    const U = T[a]!, m = S.ministri[a]; U.cambi = (U.cambi ?? 0) * 0.95; if (m && U.chi && m.nome != U.chi) { U.cambi += S.governo.dal >= S.mese - 1 ? 0.5 : 1; U.pratica = Math.max(0, U.pratica - 0.3); } U.chi = m?.nome ?? U.chi; U.rinforzo *= 0.985;
    const troppo = cantieri(S, a) > INSIEME + 1.5, tagli = S.conti.spese.alt < SPESE.alt.via - 0.35; if (!troppo && !tagli) U.pratica = Math.min(9, U.pratica + 0.075); U.v += (metaUfficio(S, a) - U.v) * 0.07;
  }
  const media = somma(Object.values(T).map((x) => x!.v)) / MINISTERI.length; spingi(S, "uffici", tra((media - 47) * 0.05 + (media - 3 - S.voci.uffici) * 0.07, -0.6, 0.8));
}

/* ---------- Rafforzare un ministero ---------- */
export const RINFORZO = 0.7;
export function nonPuoiRafforzare(S: Stato, a: Area): string {
  if (S.ruolo != "governo") return "Decide chi guida il governo"; const x = S.usati["rinforzo:" + a]; if (x !== undefined && S.mese - x < 10) return `Assunzioni in corso: si riparla tra ${10 - (S.mese - x)} mesi`; return libero(S) < RINFORZO ? "I soldi dell’anno sono finiti" : "";
}
/** Un piano di assunzioni: costa soldi dell'anno e si sente dopo qualche mese. */
export function rafforza(S: Stato, a: Area): string { if (nonPuoiRafforzare(S, a)) return ""; S.usati["rinforzo:" + a] = S.mese; impegna(S, RINFORZO); S.conti.una += (RINFORZO / S.conti.pil) * 100; const U = uffici(S)[a]!; U.rinforzo = Math.min(11, U.rinforzo + 5.5); U.v += 1; const n = MINISTERI.find((x) => x[0] == a)![1]; nota(S, `Assunzioni al ministero: ${n}.`); return `Partono i concorsi: ${n}. I primi risultati tra qualche mese.`; }
/** Che cosa conviene fare per questa materia, in una frase. */
export function rimedio(S: Stato, area: Area): string {
  const a = ministeroDi(area), l = causeUfficio(S, a), male = l.filter((x) => x.v < 0)[0], m = S.ministri[a]; if (male) return { Troppe: "Lascia finire le riforme già approvate, o assumi", Troppi: "Tieni lo stesso ministro per qualche anno", Tagli: "Rimetti soldi ai ministeri con la manovra", Meno: "Rimetti soldi con la manovra", Programmi: "Investi nel digitale", Tutta: "Una legge sulla pubblica amministrazione aiuta tutti i ministeri" }[male.testo.split(" ")[0]!] ?? "Assumi, o prepara i decreti attuativi";
  return m && spintaUffici(m) < 0 ? "Scegli un ministro che conosca la materia" : "Assumi, prepara i decreti attuativi, o aspetta: con il tempo gli uffici imparano";
}
/** Le grandi riforme entrano in vigore a pezzi. */
export const tappaRiforma = (attuata: number) => (attuata < 0.34 ? 1 : attuata < 0.7 ? 2 : attuata < 0.98 ? 3 : 0);
