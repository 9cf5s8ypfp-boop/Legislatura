/* Le leggi elettorali che si possono scegliere. */
export const SISTEMI: Record<string, { nome: string; anni: string; cosa: string }> = {
  attuale: { nome: "Premio sopra il 42%", anni: "legge del 2026", cosa: "Proporzionale con sbarramento al 3%. Chi supera il 42% in entrambe le Camere riceve 70 deputati e 35 senatori in più." },
  proporzionale: { nome: "Proporzionale puro", anni: "1948-1993", cosa: "Un voto, un peso. Quasi tutti entrano, i governi si fanno dopo." },
  tedesco: { nome: "Proporzionale con soglia al 5%", anni: "Germania", cosa: "Seggi in proporzione ai voti, ma solo sopra il 5%." },
  mattarellum: { nome: "Mattarellum", anni: "1993-2005", cosa: "Tre quarti dei seggi nei collegi, un quarto proporzionale." },
  rosatellum: { nome: "Rosatellum", anni: "2017-2026", cosa: "Poco più di un terzo dei seggi nei collegi, il resto proporzionale." },
  inglese: { nome: "Uninominale secco", anni: "Regno Unito", cosa: "In ogni collegio vince chi ha un voto in più." },
  doppioturno: { nome: "Doppio turno", anni: "Francia", cosa: "Collegi con ballottaggio tra i primi due." },
  alternativo: { nome: "Voto alternativo", anni: "Australia", cosa: "L’elettore ordina i candidati: contano anche le seconde scelte." },
  sindaco: { nome: "Sindaco d’Italia", anni: "dai Comuni", cosa: "Due turni nazionali. Chi vince prende il 55% dei seggi." },
};
