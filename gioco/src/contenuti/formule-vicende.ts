/* Scorciatoie per scrivere le vicende. Nei testi {citta}, {provincia}, {cognome} e {azienda} cambiano a ogni partita e a ogni ritorno. */
import type { Area, Condizione, Effetto, Nodo, Scelta, Vicenda } from "../motore/tipi";
export const s = (nome: string, esito: string, eff: Effetto, x: Partial<Scelta> = {}): Scelta => ({ nome, esito, eff, ...x });
export const v = (id: string, area: Area, nodo: Nodo, titolo: string, testo: string, scelte: Scelta[], x: Partial<Vicenda> = {}): Vicenda => ({ id, area, nodo, titolo, testo, scelte, peso: 1, ...x });
export const su = (k: string, min: number): Condizione => ({ k, min }), giu = (k: string, max: number): Condizione => ({ k, max });
/** Una puntata di una storia: dalla seconda in poi arriva solo come seguito. */
export const puntata = (storia: string, n: number, dopo?: string): Partial<Vicenda> => ({ storia, puntata: n, ...(n > 1 ? { seguito: true, dopo } : {}) });
export const NOMI_VARI: Record<string, string[]> = {
  citta: ["Torino", "Genova", "Verona", "Bologna", "Livorno", "Perugia", "Ancona", "Pescara", "Salerno", "Taranto", "Catania", "Cagliari", "Brescia", "Padova", "Foggia", "Messina", "Trieste", "Latina"],
  provincia: ["nel Cuneese", "in Polesine", "nel Bresciano", "nel Modenese", "in Maremma", "nel Reatino", "nel Casertano", "in Irpinia", "nel Foggiano", "nel Cosentino", "nell’Agrigentino", "nel Nuorese", "nel Bellunese", "nel Teramano"],
  nome: ["Teresa", "Aldo", "Miriam", "Sandro", "Noemi", "Piero", "Loredana", "Ivan", "Rosalba", "Dino", "Fatima"],
  cognome: ["Altavilla", "Bersaglio", "Cordovani", "Dessanti", "Falcinelli", "Garavello", "Lunardon", "Marchesani", "Noventa", "Passalacqua", "Rosignoli", "Sant’Elia", "Tornabene", "Vianello"],
  azienda: ["Meccanica Adriatica", "Nordest Componenti", "Italvetro", "Officine Tirrene", "Sidermare", "Tessile Valsesia", "Elettrica Padana", "Farmaceutica Pontina", "Cantieri del Golfo", "Alimentari Sannio"],
};
