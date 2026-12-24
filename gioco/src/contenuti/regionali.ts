/* Chi guida le Regioni alla fine del 2026 e quando si rivota. Il calendario raccoglie in un solo mese le date vicine tra loro. */
export const PRESIDENTI: Record<string, [nome: string, partito: string, polo: string, mandati: number, dal: number]> = {
  pie: ["Alberto Cirio", "fi", "cd", 2, -43], aos: ["Renzo Testolin", "aut", "aut", 1, -27], lom: ["Attilio Fontana", "le", "cd", 2, -59], tre: ["Maurizio Fugatti", "le", "cd", 2, -51], ven: ["Alberto Stefani", "le", "cd", 1, -26],
  fri: ["Massimiliano Fedriga", "le", "cd", 2, -57], lig: ["Marco Bucci", "fi", "cd", 1, -39], emi: ["Michele de Pascale", "pd", "cl", 1, -38], tus: ["Eugenio Giani", "pd", "cl", 2, -27], umb: ["Stefania Proietti", "pd", "cl", 1, -38],
  mar: ["Francesco Acquaroli", "fdi", "cd", 2, -27], laz: ["Francesco Rocca", "fdi", "cd", 1, -59], abr: ["Marco Marsilio", "fdi", "cd", 2, -46], mol: ["Francesco Roberti", "fi", "cd", 1, -55], cam: ["Roberto Fico", "m5", "cl", 1, -26],
  apu: ["Antonio Decaro", "pd", "cl", 1, -26], bas: ["Vito Bardi", "fi", "cd", 2, -45], cal: ["Roberto Occhiuto", "fi", "cd", 2, -27], sic: ["Renato Schifani", "fi", "cd", 1, -64], sar: ["Alessandra Todde", "m5", "cl", 1, -47],
};
/** Il primo mese in cui si vota (0 è gennaio 2028); poi ogni cinque anni. */
export const TORNATE: { mese: number; regioni: string[] }[] = [
  { mese: -2, regioni: ["sic"] }, { mese: 3, regioni: ["lom", "laz", "fri", "mol"] }, { mese: 9, regioni: ["tre"] }, { mese: 14, regioni: ["sar", "abr", "bas"] },
  { mese: 17, regioni: ["pie"] }, { mese: 22, regioni: ["lig", "emi", "umb"] }, { mese: 34, regioni: ["cam", "ven", "apu", "tus", "cal", "mar", "aos"] },
];
/** Liste autonomiste locali, fuori dai due schieramenti nazionali: quota di partenza in percentuale. */
export const AUTONOMISTI: Record<string, number> = { aos: 46, tre: 30, sar: 4, sic: 9, fri: 4, ven: 4 };
export const COLORE_AUT = "#8b6b3d";
/** Candidati inventati: nomi comuni, nessun riferimento a persone vere. */
export const NOMI_CANDIDATI = ["Adele", "Bruno", "Camilla", "Dario", "Elisa", "Fulvio", "Greta", "Ivano", "Letizia", "Mirko", "Noemi", "Oscar", "Paola", "Renato", "Sabina", "Tullio", "Viola", "Walter", "Agnese", "Corrado", "Diletta", "Ennio", "Flavia", "Gerardo"];
export const COGNOMI_CANDIDATI = ["Altomare", "Barzaghi", "Calvanese", "Dallatorre", "Esposti", "Fogliani", "Gardenghi", "Iacovelli", "Lamberti", "Maranelli", "Novaresi", "Ottaviani", "Pellizzari", "Quarantini", "Ravasio", "Sorrentini", "Tedaldi", "Urbinati", "Valsecca", "Zambelli", "Bellomunno", "Cannavale", "Degradi", "Frassineti", "Grimaldello", "Mastropasqua", "Pontremolesi", "Santangeli"];
/** Le cinque circoscrizioni delle europee e i loro seggi: 76 in tutto. */
export const CIRCOSCRIZIONI: Record<string, { nome: string; seggi: number; regioni: string[] }> = {
  no: { nome: "Nord-Ovest", seggi: 20, regioni: ["pie", "aos", "lom", "lig"] }, ne: { nome: "Nord-Est", seggi: 15, regioni: ["ven", "tre", "fri", "emi"] }, ce: { nome: "Centro", seggi: 15, regioni: ["tus", "umb", "mar", "laz"] },
  su: { nome: "Sud", seggi: 18, regioni: ["abr", "mol", "cam", "apu", "bas", "cal"] }, is: { nome: "Isole", seggi: 8, regioni: ["sic", "sar"] },
};
/** Le europee del giugno 2024, l'ultimo confronto disponibile. */
export const EUROPEE_2024 = { mese: -43, voti: { fdi: 28.8, pd: 24.1, m5: 10, fi: 9.6, le: 9, av: 6.8, az: 3.4, pe: 2, iv: 1.8 } as Record<string, number>, seggi: { fdi: 24, pd: 21, m5: 8, fi: 8, le: 8, av: 6 } as Record<string, number> };
export const GRUPPI_UE: Record<string, string> = { pd: "Socialisti e Democratici", m5: "La Sinistra", av: "Verdi e La Sinistra", pe: "Renew", iv: "Renew", az: "Renew", fdi: "Conservatori", fi: "Popolari", nm: "Popolari", le: "Patrioti", fn: "Sovranisti" };
