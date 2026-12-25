/* La linea politica di ogni ministero: che cosa mette avanti e che cosa, per forza, resta indietro. */
import type { Area, Assi, Voce } from "../motore/tipi";
export interface LineaMinistro { id: string; nome: string; su: Voce; giu: Voce; assi: Assi }
const l = (id: string, nome: string, su: Voce, giu: Voce, assi: Assi): LineaMinistro => ({ id, nome, su, giu, assi });
export const LINEE_MINISTRI: Partial<Record<Area, LineaMinistro[]>> = {
  conti: [l("servizi", "Più soldi ai servizi", "sanita", "industria", { e: -5 }), l("tasse", "Meno tasse", "industria", "sanita", { e: 6 }), l("spesa", "Spesa sotto controllo", "fiducia", "salari", { e: 3 })],
  lavoro: [l("tutele", "Salari e tutele", "salari", "industria", { e: -6 }), l("assunzioni", "Assunzioni più facili", "giovani", "salari", { e: 5 })],
  sanita: [l("pubblico", "Prima gli ospedali pubblici", "sanita", "industria", { e: -5 }), l("privati", "Accordi con i privati", "sanita", "fiducia", { e: 5 })],
  scuola: [l("inclusione", "Nessuno resta indietro", "giovani", "industria", { s: -4 }), l("merito", "Merito e disciplina", "scuola", "dialogo", { s: 4 })],
  sicurezza: [l("ordine", "Più polizia nelle strade", "sicurezza", "dialogo", { s: 5 }), l("tribunali", "Tribunali più veloci", "giustizia", "sicurezza", { s: -4 }), l("frontiere", "Prima le frontiere", "migranti", "dialogo", { s: 7 })],
  energia: [l("clima", "Transizione più veloce", "territorio", "industria", { a: 6 }), l("bollette", "Bollette basse subito", "energia", "territorio", { a: -4 })],
  imprese: [l("fabbriche", "Difendere le fabbriche", "industria", "territorio", { a: -3 }), l("tecnologia", "Tecnologia italiana", "digitale", "industria", { u: -2 })],
  casa: [l("popolari", "Case a prezzi accessibili", "casa", "territorio", { e: -5 }), l("sud", "Cantieri al Sud", "sud", "casa", { e: 1 })],
  famiglia: [l("nascite", "Prima le nascite", "nascite", "dialogo", { s: 5 }), l("parita", "Pari opportunità", "giovani", "nascite", { s: -5 })],
  difesa: [l("alleanze", "Alleanze e forze armate", "difesa", "dialogo", { d: 5 }), l("diplomazia", "Prima la diplomazia", "dialogo", "difesa", { d: -5 })],
  europa: [l("fondi", "Fondi europei spesi bene", "sud", "fiducia", { u: 4 }), l("nazionale", "Interesse nazionale", "fiducia", "uffici", { u: -5 })],
  istituzioni: [l("uffici", "Uffici più veloci", "uffici", "dialogo", { e: 2 }), l("ascolto", "Ascolto di Comuni e cittadini", "fiducia", "uffici", { e: -2 })],
};
