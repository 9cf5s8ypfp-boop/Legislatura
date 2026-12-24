/* I collegi. Confini e seggi sono quelli dei 49 collegi plurinominali della Camera (tabelle del decreto legislativo 177 del 2020),
   più la Valle d'Aosta e l'Estero: 392 seggi in Italia e 8 fuori. I nomi li semplificano, l'inclinazione politica è una stima di gioco.
   pende: quanto il collegio è più a destra (+) o a sinistra (-) della sua Regione. temi: di che cosa si parla lì. */
import type { Voce } from "../motore/tipi";
export interface Territorio { id: string; nome: string; reg: string; seggi: number; pende: number; temi: [Voce, Voce]; x: number; y: number }
const X = (lon: number) => (lon - 6.63) * 51.3, Y = (lat: number) => (47.09 - lat) * 68.9;
const t = (id: string, nome: string, reg: string, seggi: number, pende: number, a: Voce, b: Voce, lon: number, lat: number): Territorio => ({ id, nome, reg, seggi, pende, temi: [a, b], x: X(lon), y: Y(lat) });
export const TERRITORI: Territorio[] = [
  t("pie1", "Torino", "pie", 8, -0.24, "industria", "casa", 7.72, 45.08), t("pie2", "Cintura di Torino e Canavese", "pie", 7, 0, "salari", "industria", 7.25, 45.3), t("pie3", "Novara, Vercelli, Biella e Verbania", "pie", 6, 0.14, "industria", "sanita", 8.35, 45.7), t("pie4", "Cuneo, Asti e Alessandria", "pie", 8, 0.16, "territorio", "sanita", 8.1, 44.65),
  t("aos1", "Valle d’Aosta", "aos", 1, 0, "energia", "uffici", 7.4, 45.75),
  t("lom1", "Milano", "lom", 13, -0.34, "casa", "sicurezza", 9.18, 45.42), t("lom2", "Monza e hinterland milanese", "lom", 12, -0.04, "salari", "sicurezza", 9.3, 45.68), t("lom3", "Varese", "lom", 6, 0.12, "industria", "migranti", 8.8, 45.86), t("lom4", "Como, Lecco e Sondrio", "lom", 8, 0.16, "salari", "territorio", 9.6, 46.12), t("lom5", "Bergamo", "lom", 6, 0.18, "industria", "sanita", 9.85, 45.78), t("lom6", "Brescia", "lom", 8, 0.16, "industria", "sicurezza", 10.25, 45.6), t("lom7", "Pavia, Lodi, Cremona e Mantova", "lom", 11, 0.1, "territorio", "sanita", 9.95, 45.18),
  t("tre1", "Trento e Bolzano", "tre", 7, 0, "uffici", "territorio", 11.3, 46.45),
  t("ven1", "Venezia, Treviso e Belluno", "ven", 13, -0.03, "casa", "industria", 12.25, 45.85), t("ven2", "Padova e Rovigo", "ven", 7, -0.1, "sanita", "scuola", 11.85, 45.3), t("ven3", "Vicenza", "ven", 6, 0.1, "industria", "energia", 11.5, 45.68), t("ven4", "Verona", "ven", 6, 0.08, "sicurezza", "salari", 11.0, 45.45),
  t("fri1", "Trieste, Udine e Pordenone", "fri", 8, 0, "migranti", "industria", 13.2, 46.1),
  t("lig1", "Genova e la Liguria", "lig", 10, 0, "territorio", "sanita", 8.95, 44.45),
  t("emi1", "Piacenza, Parma e Reggio", "emi", 8, 0.12, "industria", "salari", 10.2, 44.72), t("emi2", "Bologna e Modena", "emi", 11, -0.16, "casa", "scuola", 11.2, 44.5), t("emi3", "Romagna e Ferrara", "emi", 10, 0.08, "territorio", "salari", 12.0, 44.45),
  t("tus1", "Lucca, Massa, Pistoia e Prato", "tus", 8, 0.16, "industria", "sicurezza", 10.55, 43.98), t("tus2", "Livorno, Siena, Arezzo e Grosseto", "tus", 8, 0.06, "salari", "uffici", 11.35, 43.05), t("tus3", "Firenze e Pisa", "tus", 8, -0.22, "casa", "scuola", 11.05, 43.68),
  t("umb1", "Perugia e Terni", "umb", 6, 0, "sanita", "industria", 12.5, 42.95), t("mar1", "Ancona e le Marche", "mar", 10, 0, "sanita", "industria", 13.2, 43.45),
  t("laz1", "Roma nord e centro", "laz", 8, -0.16, "casa", "uffici", 12.42, 41.98), t("laz2", "Roma est", "laz", 8, -0.1, "sicurezza", "casa", 12.75, 41.9), t("laz3", "Roma sud, litorale e Castelli", "laz", 8, 0.02, "sicurezza", "uffici", 12.5, 41.65), t("laz4", "Viterbo, Rieti e Civitavecchia", "laz", 5, 0.14, "sanita", "territorio", 12.1, 42.35), t("laz5", "Latina e Frosinone", "laz", 7, 0.2, "industria", "sanita", 13.3, 41.55),
  t("abr1", "L’Aquila, Pescara, Chieti e Teramo", "abr", 9, 0, "territorio", "sanita", 13.95, 42.25), t("mol1", "Campobasso e Isernia", "mol", 2, 0, "sanita", "nascite", 14.6, 41.68),
  t("cam1", "Napoli", "cam", 9, -0.12, "salari", "sicurezza", 14.22, 40.88), t("cam2", "Area vesuviana e Campi Flegrei", "cam", 11, -0.04, "sicurezza", "territorio", 14.5, 40.78), t("cam3", "Caserta e Benevento", "cam", 8, 0.12, "sicurezza", "sud", 14.4, 41.2), t("cam4", "Salerno e Avellino", "cam", 10, 0.06, "sud", "nascite", 15.15, 40.6),
  t("apu1", "Foggia e Barletta", "apu", 7, 0.04, "sicurezza", "sud", 15.6, 41.5), t("apu2", "Bari", "apu", 6, -0.1, "sud", "giovani", 16.8, 41.08), t("apu3", "Murgia e Taranto", "apu", 6, 0.02, "industria", "territorio", 16.95, 40.65), t("apu4", "Brindisi e Lecce", "apu", 8, 0.02, "giovani", "energia", 18.05, 40.4),
  t("bas1", "Potenza e Matera", "bas", 4, 0, "nascite", "energia", 16.1, 40.5), t("cal1", "Calabria", "cal", 13, 0, "sanita", "giustizia", 16.45, 39.0),
  t("sic1", "Palermo", "sic", 8, -0.02, "giustizia", "salari", 13.4, 37.95), t("sic2", "Trapani, Agrigento e Caltanissetta", "sic", 7, 0.02, "sud", "migranti", 13.3, 37.5), t("sic3", "Messina ed Enna", "sic", 5, 0.04, "sud", "territorio", 14.75, 37.85), t("sic4", "Catania", "sic", 6, 0.05, "giovani", "sicurezza", 14.95, 37.5), t("sic5", "Siracusa e Ragusa", "sic", 6, -0.06, "industria", "migranti", 14.85, 37.05),
  t("sar1", "Cagliari, Sassari e Nuoro", "sar", 11, 0, "energia", "sanita", 9.05, 40.0),
  t("est1", "Italiani all’estero", "est", 8, -0.2, "giovani", "uffici", 0, 0),
];
export const TERR = Object.fromEntries(TERRITORI.map((x) => [x.id, x])) as Record<string, Territorio>;
/** I 392 collegi sul territorio nazionale votano insieme agli altri; l'Estero conta a parte. */
export const INTERNI = TERRITORI.filter((x) => x.reg != "est");
