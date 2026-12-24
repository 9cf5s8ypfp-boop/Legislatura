/* I Paesi che contano per l'Italia. leader: nome, orientamento (-10 sinistra, +10 destra), peso, anno di nascita. Chi guida dopo un voto si decide in urne.ts; qui resta chi guida a maggio 2027. */
export interface Paese { nome: string; cosa: string; leader: [string, number, number, number][] }
export const PAESI: Record<string, Paese> = {
  usa: {"nome": "Stati Uniti", "cosa": "Dazi, Nato e armi a Kiev", "leader": [["Donald Trump", 9, 0, 1946]]},
  ger: {"nome": "Germania", "cosa": "Il primo cliente dell’industria italiana", "leader": [["Friedrich Merz", 4, 60, 1955]]},
  fra: {"nome": "Francia", "cosa": "L’alleato e il rivale in Europa", "leader": [["Marine Le Pen", 9, 57, 1968]]},
  gbr: {"nome": "Regno Unito", "cosa": "Difesa, finanza e rotta di molti giovani", "leader": [["Andy Burnham", -4, 40, 1970]]},
  ucr: {"nome": "Ucraina", "cosa": "La guerra, e un giorno la ricostruzione", "leader": [["Volodymyr Zelensky", 1, 30, 1978]]},
  rus: {"nome": "Russia", "cosa": "Guerra, gas e disinformazione", "leader": [["Vladimir Putin", 10, 80, 1952]]},
  cin: {"nome": "Cina", "cosa": "Chip, terre rare e auto elettriche", "leader": [["Xi Jinping", -2, 80, 1953]]},
  isr: {"nome": "Israele", "cosa": "Gaza, Libano e lo scontro con Teheran", "leader": [["Gadi Eisenkot", 1, 28, 1960]]},
  ira: {"nome": "Iran", "cosa": "Lo Stretto di Hormuz", "leader": [["Mojtaba Khamenei", 9, 60, 1969]]},
  gol: {"nome": "Arabia Saudita e Golfo", "cosa": "Petrolio, gas e fondi d’investimento", "leader": [["Mohammed bin Salman", 5, 90, 1985], ["Khalid bin Salman", 5, 10, 1988]]},
  tur: {"nome": "Turchia", "cosa": "Migranti, droni e Mar Nero", "leader": [["Recep Tayyip Erdoğan", 7, 34, 1954]]},
  lib: {"nome": "Libia", "cosa": "Partenze e petrolio, tra Tripoli e Bengasi", "leader": [["Abdulhamid Dbeibah e la famiglia Haftar", 4, 60, 1959], ["Saddam Haftar", 7, 20, 1991], ["Mohamed al-Menfi", 1, 14, 1976]]},
  alg: {"nome": "Algeria", "cosa": "Il primo fornitore di gas via tubo", "leader": [["Abdelmadjid Tebboune", 3, 50, 1945]]},
  spa: {"nome": "Spagna", "cosa": "Mediterraneo, energia e voti a Bruxelles", "leader": [["Alberto Núñez Feijóo", 5, 44, 1961]]},
  pol: {"nome": "Polonia", "cosa": "Il fianco orientale e la spesa militare", "leader": [["Donald Tusk", 1, 30, 1957]]},
  bra: {"nome": "Brasile", "cosa": "Agricoltura, materie prime e America Latina", "leader": [["Lula da Silva", -6, 0, 1945]]},
  ind: {"nome": "India", "cosa": "Il mercato che cresce di più", "leader": [["Narendra Modi", 6, 45, 1950]]},
  gia: {"nome": "Giappone", "cosa": "Tecnologia, chip e difesa del Pacifico", "leader": [["Sanae Takaichi", 7, 40, 1961]]},
  egi: {"nome": "Egitto", "cosa": "Gas, Suez e controllo delle partenze", "leader": [["Abdel Fattah al-Sisi", 5, 55, 1954]]},
};