/* Persone reali con ruoli pubblici. Nel gioco non si attribuiscono loro frasi o scandali inventati. */
import type { Area } from "../motore/tipi";
export interface Persona { nome: string; ruolo: string; aree: Area[] }
const leggi = (s: string): Persona[] => s.split(";").map((x) => { const [nome, ruolo, aree] = x.split("|"); return { nome: nome!, ruolo: ruolo!, aree: aree!.split(" ") as Area[] }; });
export const PERSONE: Record<string, Persona[]> = {
  pd: leggi(`Antonio Misiani|già viceministro dell’Economia|conti imprese;Andrea Orlando|già ministro della Giustizia e del Lavoro|sicurezza lavoro;Debora Serracchiani|già presidente del Friuli-Venezia Giulia|sicurezza istituzioni;Peppe Provenzano|già ministro per il Sud|difesa europa;Lorenzo Guerini|già ministro della Difesa|difesa;Roberto Speranza|già ministro della Salute|sanita;Marina Sereni|già viceministra degli Esteri|sanita difesa;Maria Cecilia Guerra|già sottosegretaria all’Economia|lavoro conti;Annalisa Corrado|eurodeputata, ingegnera|energia;Irene Manzi|deputata, segue la scuola|scuola;Pierfrancesco Majorino|già eurodeputato e assessore a Milano|casa famiglia;Francesco Boccia|già ministro per gli Affari regionali|istituzioni conti;Chiara Braga|deputata, esperta di ambiente|energia istituzioni;Dario Nardella|già sindaco di Firenze|casa imprese europa;Vincenzo Amendola|già ministro per gli Affari europei|europa difesa;Cecilia D’Elia|senatrice, segue i diritti delle donne|famiglia scuola;Simona Malpezzi|senatrice, insegnante|scuola istituzioni;Graziano Delrio|già ministro delle Infrastrutture|imprese famiglia;Alessandro Zan|eurodeputato|sicurezza famiglia;Paola De Micheli|già ministra delle Infrastrutture|imprese;Giorgio Gori|già sindaco di Bergamo|imprese europa;Nicola Zingaretti|eurodeputato, già presidente del Lazio|sanita istituzioni;Anna Ascani|già vicepresidente della Camera|scuola imprese;Arturo Scotto|deputato, segue il lavoro|lavoro difesa;Marco Furfaro|deputato, segue il welfare|famiglia sanita;Beatrice Lorenzin|già ministra della Salute|sanita;Lia Quartapelle|deputata, segue gli esteri|difesa europa;Alessandro Alfieri|senatore, segue le riforme|difesa istituzioni;Antonio Nicita|senatore, economista|conti imprese;Cristina Tajani|senatrice, già assessora a Milano|lavoro imprese;Matteo Mauri|già viceministro dell’Interno|sicurezza;Walter Verini|senatore, segue la giustizia|sicurezza;Marco Simiani|deputato, segue l’ambiente|energia;Virginio Merola|già sindaco di Bologna|conti casa;Silvia Roggiani|deputata, segue il bilancio|conti europa;Andrea Casu|deputato, segue i trasporti|imprese casa;Sandra Zampa|già sottosegretaria alla Salute|sanita famiglia;Rachele Scarpa|deputata|scuola lavoro;Pina Picierno|vicepresidente del Parlamento europeo|europa difesa;Brando Benifei|eurodeputato|europa imprese;Irene Tinagli|eurodeputata, economista|europa conti;Matteo Ricci|eurodeputato, già sindaco di Pesaro|casa istituzioni;Camilla Laureti|eurodeputata, segue l’agricoltura|energia europa;Matteo Lepore|sindaco di Bologna|casa scuola;Gaetano Manfredi|sindaco di Napoli, già ministro dell’Università|scuola casa imprese;Federico Fornaro|deputato|istituzioni`),
  m5: leggi(`Stefano Patuanelli|già ministro dello Sviluppo economico e dell’Agricoltura|imprese energia;Chiara Appendino|già sindaca di Torino|casa imprese;Pasquale Tridico|già presidente dell’Inps|lavoro famiglia europa;Mario Turco|già sottosegretario alla Presidenza|conti;Sergio Costa|già ministro dell’Ambiente|energia;Federico Cafiero De Raho|già procuratore nazionale antimafia|sicurezza;Barbara Floridia|già sottosegretaria all’Istruzione|scuola istituzioni;Riccardo Ricciardi|deputato|difesa istituzioni;Alessandra Maiorino|senatrice|famiglia istituzioni;Andrea Quartini|deputato, medico|sanita;Vittoria Baldino|deputata|istituzioni lavoro;Agostino Santillo|deputato, ingegnere|casa imprese;Roberto Scarpinato|senatore, già magistrato|sicurezza;Valentina Barzotti|deputata, segue il lavoro|lavoro;Roberto Fico|presidente della Campania, già presidente della Camera|istituzioni famiglia;Alessandra Todde|presidente della Sardegna, già viceministra dello Sviluppo economico|imprese energia;Francesco Silvestri|deputato|istituzioni difesa;Michele Gubitosa|deputato, imprenditore|imprese lavoro;Gilda Sportiello|deputata|famiglia sanita;Marianna Ricciardi|deputata, medica|sanita;Anna Laura Orrico|già sottosegretaria alla Cultura|scuola;Antonio Caso|deputato, segue la scuola|scuola;Stefania Ascari|deputata, avvocata|sicurezza famiglia;Valentina D’Orso|deputata, segue la giustizia|sicurezza istituzioni;Dario Carotenuto|deputato, segue il lavoro|lavoro;Daniela Torto|deputata, segue il bilancio|conti;Gianmauro Dell’Olio|senatore, segue il bilancio|conti europa;Ettore Licheri|senatore|europa difesa;Elisa Pirro|senatrice, segue la sanità|sanita;Enrico Cappelletti|deputato, segue l’energia|energia imprese;Dario Tamburrano|eurodeputato, segue l’energia|energia europa;Carolina Morace|eurodeputata, già calciatrice|europa famiglia;Arnaldo Lomuti|deputato, segue la difesa|difesa sicurezza`),
  av: leggi(`Angelo Bonelli|deputato, portavoce dei Verdi|energia;Elisabetta Piccolotti|deputata, segue la scuola|scuola;Marco Grimaldi|deputato|conti lavoro;Luana Zanella|deputata|sanita famiglia;Peppe De Cristofaro|già sottosegretario all’Istruzione|scuola istituzioni;Ignazio Marino|già sindaco di Roma, chirurgo|sanita casa;Francesca Ghirra|deputata|imprese casa;Tino Magni|senatore, già sindacalista|lavoro;Ilaria Cucchi|senatrice|sicurezza famiglia;Franco Mari|deputato, già sindacalista|lavoro famiglia;Benedetta Scuderi|eurodeputata|europa energia;Cristina Guarda|eurodeputata, agricoltrice|energia europa;Devis Dori|deputato, segue la giustizia|sicurezza istituzioni;Filiberto Zaratti|deputato|casa energia;Ilaria Salis|eurodeputata|casa sicurezza;Mimmo Lucano|eurodeputato, già sindaco di Riace|famiglia casa;Leoluca Orlando|eurodeputato, già sindaco di Palermo|istituzioni sicurezza;Aurora Floridia|senatrice|difesa europa;Giovanni Mori|ingegnere, già portavoce italiano di Fridays for Future|energia imprese`),
  pe: leggi(`Benedetto Della Vedova|già sottosegretario agli Esteri|difesa europa conti;Riccardo Magi|deputato|istituzioni sicurezza;Matteo Hallissey|presidente del partito nel 2026|scuola famiglia;Valerio Federico|dirigente radicale, già tesoriere del partito|conti istituzioni;Emma Bonino|già ministra degli Esteri|difesa europa;Antonella Soldo|dirigente del partito|sicurezza famiglia`),
  fdi: leggi(`Guido Crosetto|ministro della Difesa dal 2022|difesa imprese;Carlo Nordio|ministro della Giustizia dal 2022|sicurezza;Adolfo Urso|ministro delle Imprese dal 2022|imprese;Francesco Lollobrigida|ministro dell’Agricoltura dal 2022|imprese energia;Tommaso Foti|ministro per gli Affari europei|europa;Luca Ciriani|ministro per i Rapporti con il Parlamento|istituzioni;Eugenia Roccella|ministra per la Famiglia|famiglia;Nello Musumeci|ministro per la Protezione civile|energia;Gianmarco Mazzi|ministro del Turismo dal 2026|imprese scuola;Maurizio Leo|viceministro dell’Economia|conti;Edmondo Cirielli|viceministro degli Esteri|difesa;Marcello Gemmato|sottosegretario alla Salute|sanita;Wanda Ferro|sottosegretaria all’Interno|sicurezza;Paola Frassinetti|sottosegretaria all’Istruzione|scuola;Walter Rizzetto|deputato, segue il lavoro|lavoro;Isabella Rauti|sottosegretaria alla Difesa|difesa famiglia;Marco Osnato|deputato, segue il fisco|conti;Ylenja Lucaselli|deputata, segue il bilancio|conti europa;Galeazzo Bignami|deputato, già viceministro|imprese casa istituzioni;Carlo Fidanza|eurodeputato|europa;Augusta Montaruli|deputata|scuola istituzioni;Lucio Malan|senatore|istituzioni;Giovanni Donzelli|deputato, responsabile dell’organizzazione|istituzioni sicurezza;Arianna Meloni|responsabile della segreteria politica|istituzioni famiglia;Fabio Rampelli|vicepresidente della Camera|casa istituzioni;Giulio Terzi di Sant’Agata|già ministro degli Esteri|difesa europa;Guido Liris|senatore, segue il bilancio|conti sanita;Franco Zaffini|senatore, segue sanità e lavoro|sanita lavoro;Alberto Balboni|senatore, segue gli affari costituzionali|istituzioni;Marta Schifone|deputata, segue il lavoro|lavoro;Maria Carolina Varchi|deputata, avvocata|sicurezza;Sara Kelany|deputata, segue l’immigrazione|sicurezza difesa;Federico Mollicone|deputato, segue la cultura|scuola;Giangiacomo Calovini|deputato, segue gli esteri|difesa;Luca De Carlo|senatore, segue l’agricoltura|energia imprese;Nicola Procaccini|eurodeputato, già sindaco di Terracina|energia europa;Elena Donazzan|eurodeputata, già assessora in Veneto|lavoro scuola;Stefano Cavedagna|eurodeputato|europa sicurezza;Fabio Roscani|deputato, presidente di Gioventù Nazionale|scuola lavoro;Grazia Di Maggio|deputata|lavoro imprese;Francesco Acquaroli|presidente delle Marche|sanita casa;Marco Marsilio|presidente dell’Abruzzo|casa energia;Chiara Colosimo|presidente della commissione Antimafia|sicurezza`),
  le: leggi(`Giancarlo Giorgetti|ministro dell’Economia dal 2022|conti imprese;Matteo Salvini|ministro delle Infrastrutture dal 2022|imprese sicurezza;Roberto Calderoli|ministro per gli Affari regionali|istituzioni;Giuseppe Valditara|ministro dell’Istruzione dal 2022|scuola;Alessandra Locatelli|ministra per le Disabilità|famiglia;Claudio Durigon|sottosegretario al Lavoro|lavoro;Edoardo Rixi|viceministro delle Infrastrutture|imprese casa;Nicola Molteni|sottosegretario all’Interno|sicurezza;Vannia Gava|viceministra dell’Ambiente|energia;Federico Freni|sottosegretario all’Economia|conti;Giulia Bongiorno|già ministra della Pubblica amministrazione|sicurezza istituzioni;Massimiliano Romeo|senatore|istituzioni;Riccardo Molinari|deputato|istituzioni casa;Luca Zaia|già presidente del Veneto|sanita imprese;Silvia Sardone|eurodeputata|europa sicurezza;Massimiliano Fedriga|presidente del Friuli-Venezia Giulia|sanita istituzioni;Alberto Stefani|presidente del Veneto|istituzioni casa;Lorenzo Fontana|presidente della Camera dal 2022|famiglia istituzioni;Gian Marco Centinaio|già ministro dell’Agricoltura|energia imprese;Erika Stefani|già ministra per gli Affari regionali|istituzioni famiglia;Alberto Bagnai|deputato, economista|conti europa;Claudio Borghi|senatore, segue il bilancio|conti europa;Igor Iezzi|deputato, segue gli affari costituzionali|istituzioni sicurezza;Jacopo Morrone|già sottosegretario alla Giustizia|sicurezza;Simona Bordonali|deputata, già assessora in Lombardia|sicurezza;Laura Cavandoli|deputata, segue il fisco|conti famiglia;Elena Murelli|senatrice, segue sanità e lavoro|sanita lavoro;Paolo Formentini|deputato, segue gli esteri|difesa;Elena Maccanti|deputata, segue i trasporti|imprese;Andrea Crippa|deputato, già vicesegretario|lavoro difesa;Susanna Ceccardi|eurodeputata, già sindaca di Cascina|casa europa;Paolo Borchia|eurodeputato, segue l’energia|energia europa;Isabella Tovaglieri|eurodeputata|imprese europa;Luca Toccalini|deputato, già coordinatore della Lega Giovani|scuola lavoro;Tilde Minasi|senatrice|famiglia casa`),
  fi: leggi(`Antonio Tajani|ministro degli Esteri dal 2022|difesa europa;Gilberto Pichetto Fratin|ministro dell’Ambiente dal 2022|energia;Anna Maria Bernini|ministra dell’Università dal 2022|scuola;Elisabetta Casellati|ministra per le Riforme|istituzioni;Paolo Zangrillo|ministro per la Pubblica amministrazione|istituzioni lavoro;Francesco Paolo Sisto|viceministro della Giustizia|sicurezza;Valentino Valentini|viceministro delle Imprese|imprese difesa;Letizia Moratti|già ministra dell’Istruzione, eurodeputata|sanita scuola europa;Giorgio Mulè|vicepresidente della Camera|difesa istituzioni;Deborah Bergamini|deputata|difesa europa;Stefania Craxi|senatrice, già sottosegretaria agli Esteri|difesa;Maurizio Gasparri|già ministro delle Comunicazioni|sicurezza istituzioni;Licia Ronzulli|senatrice, già infermiera|sanita famiglia;Alessandro Cattaneo|già sindaco di Pavia|casa imprese;Flavio Tosi|già sindaco di Verona, eurodeputato|casa europa;Matilde Siracusano|sottosegretaria ai Rapporti con il Parlamento|istituzioni famiglia;Roberto Occhiuto|presidente della Calabria|sanita imprese;Alberto Cirio|presidente del Piemonte|imprese europa;Raffaele Nevi|deputato, segue l’agricoltura|energia;Enrico Costa|già ministro per gli Affari regionali|sicurezza istituzioni;Luca Squeri|deputato, segue l’energia|energia;Erica Mazzetti|deputata, segue le costruzioni|casa imprese;Paolo Emilio Russo|deputato|istituzioni europa;Ugo Cappellacci|già presidente della Sardegna|sanita;Maria Tripodi|sottosegretaria agli Esteri|difesa;Matteo Perego di Cremnago|sottosegretario alla Difesa|difesa imprese;Dario Damiani|senatore, segue il bilancio|conti;Pierantonio Zanettin|senatore, avvocato|sicurezza;Giusi Princi|eurodeputata, già vicepresidente della Calabria|scuola europa;Massimiliano Salini|eurodeputato|europa imprese;Fulvio Martusciello|eurodeputato|europa;Tullio Ferrante|sottosegretario alle Infrastrutture|imprese;Rosaria Tassinari|deputata|lavoro famiglia;Simone Leoni|segretario di Forza Italia Giovani|scuola famiglia lavoro`),
  fn: leggi(`Roberto Vannacci|eurodeputato, già generale|difesa sicurezza;Edoardo Ziello|deputato|sicurezza istituzioni;Rossano Sasso|deputato, già sottosegretario all’Istruzione|scuola;Laura Ravetto|già deputata|sicurezza europa;Emanuele Pozzolo|deputato|sicurezza;Domenico Furgiuele|deputato|imprese casa;Gianangelo Bof|deputato|energia istituzioni;Davide Bergamini|deputato, agricoltore|energia lavoro;Massimiliano Simoni|coordinatore nazionale del partito|istituzioni scuola`),
  az: leggi(`Carlo Calenda|già ministro dello Sviluppo economico|imprese conti;Elena Bonetti|già ministra per la Famiglia|famiglia scuola;Giulia Pastorella|deputata, segue il digitale|imprese europa;Matteo Richetti|deputato|sanita istituzioni;Ettore Rosato|deputato, già vicepresidente della Camera|istituzioni sicurezza;Marco Lombardo|senatore|difesa europa;Fabrizio Benzoni|deputato|imprese energia;Antonio D’Alessio|deputato, segue lavoro e giustizia|lavoro sicurezza;Valentina Grippo|deputata, segue la cultura|scuola;Daniela Ruffino|deputata|casa istituzioni`),
  iv: leggi(`Matteo Renzi|già presidente del Consiglio|difesa istituzioni europa;Maria Elena Boschi|già ministra per le Riforme|istituzioni famiglia;Raffaella Paita|senatrice, già assessora in Liguria|imprese casa;Davide Faraone|già sottosegretario alla Salute|sanita scuola;Enrico Borghi|senatore|difesa sicurezza;Silvia Fregolent|senatrice|conti energia;Maria Chiara Gadda|deputata, segue agricoltura e terzo settore|famiglia energia;Ivan Scalfarotto|già sottosegretario agli Esteri e all’Interno|difesa sicurezza famiglia;Roberto Giachetti|deputato, già vicepresidente della Camera|sicurezza istituzioni;Marianna Madia|già ministra della Pubblica amministrazione|istituzioni lavoro;Mauro Del Barba|deputato|conti imprese`),
  nm: leggi(`Maurizio Lupi|già ministro delle Infrastrutture|imprese casa;Mara Carfagna|già ministra per il Sud|famiglia europa;Mariastella Gelmini|già ministra dell’Istruzione|scuola istituzioni;Saverio Romano|già ministro dell’Agricoltura|energia imprese;Ilaria Cavo|deputata, già assessora in Liguria|scuola famiglia;Martina Semenzato|deputata|famiglia lavoro;Lorenzo Cesa|segretario dell’Udc|difesa istituzioni;Antonio De Poli|senatore, Udc|famiglia sanita`),
  sn: leggi(`Cateno De Luca|già sindaco di Messina e di Taormina|casa istituzioni imprese;Laura Castelli|già viceministra dell’Economia|conti`),
  pc: leggi(`Alessandro Onorato|assessore a Roma|casa imprese scuola`),
  pp: leggi(`Giuliano Granato|portavoce nazionale|lavoro;Viola Carofalo|ricercatrice universitaria|scuola famiglia;Marta Collot|insegnante, già portavoce|scuola sanita`),
  dp: leggi(`Marco Rizzo|già eurodeputato|lavoro difesa;Francesco Toscano|presidente del partito|istituzioni scuola`),
  sc: leggi(`Alessandro Di Battista|già deputato, scrittore|difesa istituzioni`),
  tec: leggi(`Orazio Schillaci|medico, ministro della Salute dal 2022|sanita;Marina Calderone|consulente del lavoro, ministra del Lavoro dal 2022|lavoro;Matteo Piantedosi|prefetto, ministro dell’Interno dal 2022|sicurezza;Alessandro Giuli|giornalista, ministro della Cultura dal 2024|scuola;Andrea Abodi|dirigente sportivo, ministro per lo Sport dal 2022|scuola imprese;Fabio Panetta|governatore della Banca d’Italia|conti europa;Daniele Franco|già ministro dell’Economia|conti;Vittorio Colao|manager, già ministro dell’Innovazione|imprese;Roberto Cingolani|fisico, già ministro della Transizione ecologica|energia imprese;Marta Cartabia|giurista, già presidente della Corte costituzionale|sicurezza istituzioni;Luciana Lamorgese|prefetta, già ministra dell’Interno|sicurezza;Patrizio Bianchi|economista, già ministro dell’Istruzione|scuola;Enrico Giovannini|statistico, già ministro delle Infrastrutture|imprese casa energia;Cristina Messa|medica, già ministra dell’Università|scuola sanita;Carlo Cottarelli|economista, già senatore|conti europa;Tito Boeri|economista, già presidente dell’Inps|lavoro famiglia;Elsa Fornero|economista, già ministra del Lavoro|lavoro famiglia;Franco Locatelli|medico, già presidente del Consiglio superiore di sanità|sanita;Giovanni Melillo|magistrato, procuratore nazionale antimafia|sicurezza;Giampiero Massolo|diplomatico, già segretario generale della Farnesina|difesa;Elisabetta Belloni|diplomatica, già direttrice del Dis|difesa sicurezza;Francesca Bria|economista dell’innovazione|imprese europa;Ernesto Maria Ruffini|già direttore dell’Agenzia delle Entrate|conti istituzioni;Elena Cattaneo|scienziata, senatrice a vita|scuola sanita;Fabrizio Barca|economista, già ministro per la Coesione territoriale|europa casa`),
};
/** Chi può guidare ogni partito, in ordine: il primo è il leader attuale. */
/** I nomi dei Verdi quando correranno da soli. */
const DEI_VERDI = ["Angelo Bonelli", "Luana Zanella", "Benedetta Scuderi", "Cristina Guarda", "Devis Dori", "Filiberto Zaratti", "Leoluca Orlando", "Francesca Ghirra"];
PERSONE.verdi = PERSONE.av!.filter((x) => DEI_VERDI.includes(x.nome));
export const EREDI: Record<string, string[]> = {
 "verdi": ["Angelo Bonelli", "Benedetta Scuderi", "Luca Boccoli", "Giovanni Mori", "Cristina Guarda"],
 "pd": [
  "Elly Schlein",
  "Stefano Bonaccini",
  "Antonio Decaro",
  "Silvia Salis",
  "Gaetano Manfredi",
  "Matteo Ricci",
  "Peppe Provenzano",
  "Lorenzo Guerini",
  "Pina Picierno",
  "Marco Furfaro",
  "Matteo Lepore",
  "Anna Ascani",
  "Brando Benifei",
  "Giorgio Gori",
  "Rachele Scarpa",
  "Virginia Libero"
 ],
 "m5": [
  "Giuseppe Conte",
  "Chiara Appendino",
  "Roberto Fico",
  "Alessandra Todde",
  "Stefano Patuanelli",
  "Pasquale Tridico",
  "Riccardo Ricciardi",
  "Vittoria Baldino",
  "Gilda Sportiello",
  "Francesco Silvestri"
 ],
 "av": [
  "Nicola Fratoianni",
  "Elisabetta Piccolotti",
  "Marco Grimaldi",
  "Ilaria Salis",
  "Benedetta Scuderi",
  "Giovanni Mori",
  "Luca Boccoli"
 ],
 "pe": [
  "Riccardo Magi",
  "Benedetto Della Vedova",
  "Matteo Hallissey",
  "Antonella Soldo"
 ],
 "iv": [
  "Matteo Renzi",
  "Raffaella Paita",
  "Maria Elena Boschi",
  "Maria Chiara Gadda",
  "Davide Faraone",
  "Silvia Fregolent"
 ],
 "fdi": [
  "Giorgia Meloni",
  "Guido Crosetto",
  "Francesco Lollobrigida",
  "Arianna Meloni",
  "Giovanni Donzelli",
  "Carlo Fidanza",
  "Galeazzo Bignami",
  "Chiara Colosimo",
  "Marco Marsilio",
  "Francesco Acquaroli",
  "Nicola Procaccini",
  "Fabio Roscani",
  "Augusta Montaruli",
  "Grazia Di Maggio",
  "Stefano Cavedagna"
 ],
 "fi": [
  "Antonio Tajani",
  "Roberto Occhiuto",
  "Alberto Cirio",
  "Giorgio Mulè",
  "Alessandro Cattaneo",
  "Deborah Bergamini",
  "Matteo Perego di Cremnago",
  "Matilde Siracusano",
  "Giusi Princi",
  "Simone Leoni"
 ],
 "le": [
  "Matteo Salvini",
  "Massimiliano Fedriga",
  "Luca Zaia",
  "Alberto Stefani",
  "Giancarlo Giorgetti",
  "Riccardo Molinari",
  "Lorenzo Fontana",
  "Silvia Sardone",
  "Susanna Ceccardi",
  "Andrea Crippa",
  "Luca Toccalini",
  "Alessandro Verri"
 ],
 "nm": [
  "Maurizio Lupi",
  "Mara Carfagna",
  "Mariastella Gelmini",
  "Saverio Romano",
  "Ilaria Cavo"
 ],
 "fn": [
  "Roberto Vannacci",
  "Edoardo Ziello",
  "Rossano Sasso",
  "Emanuele Pozzolo",
  "Massimiliano Simoni"
 ],
 "az": [
  "Carlo Calenda",
  "Elena Bonetti",
  "Giulia Pastorella",
  "Matteo Richetti",
  "Fabrizio Benzoni",
  "Marco Zannino"
 ],
 "sn": [
  "Cateno De Luca",
  "Laura Castelli"
 ],
 "pc": [
  "Alessandro Onorato",
  "Ernesto Maria Ruffini"
 ],
 "pp": [
  "Giuliano Granato",
  "Viola Carofalo",
  "Marta Collot"
 ],
 "dp": [
  "Marco Rizzo",
  "Francesco Toscano"
 ],
 "sc": [
  "Alessandro Di Battista"
 ]
};
export const NATI: Record<string, number> = {"Antonio Tajani": 1953, "Letizia Moratti": 1949, "Attilio Fontana": 1952, "Anna Maria Furlan": 1954, "Tino Magni": 1955, "Ignazio Marino": 1955, "Carlo Nordio": 1947, "Adolfo Urso": 1957, "Nello Musumeci": 1955, "Tommaso Foti": 1960, "Eugenia Roccella": 1953, "Gilberto Pichetto Fratin": 1954, "Elisabetta Casellati": 1946, "Paolo Zangrillo": 1961, "Maurizio Gasparri": 1956, "Stefania Craxi": 1960, "Lucio Malan": 1953, "Maurizio Leo": 1955, "Roberto Calderoli": 1956, "Emma Bonino": 1948, "Leoluca Orlando": 1947, "Roberto Scarpinato": 1952, "Federico Cafiero De Raho": 1951, "Marina Sereni": 1960, "Maria Cecilia Guerra": 1955, "Virginio Merola": 1955, "Sandra Zampa": 1954, "Giulio Terzi di Sant’Agata": 1952, "Fabio Rampelli": 1960, "Roberto Giachetti": 1961, "Maurizio Lupi": 1959, "Lorenzo Cesa": 1951, "Antonio De Poli": 1960, "Elsa Fornero": 1948, "Daniele Franco": 1953, "Luciana Lamorgese": 1953, "Patrizio Bianchi": 1952, "Enrico Giovannini": 1957, "Carlo Cottarelli": 1954, "Franco Locatelli": 1954, "Giampiero Massolo": 1954, "Fabio Panetta": 1959, "Tito Boeri": 1958, "Fabrizio Barca": 1954, "Elisabetta Belloni": 1958, "Marco Rizzo": 1959, "Giuseppe Conte": 1964, "Gaetano Manfredi": 1964, "Giorgio Gori": 1960, "Graziano Delrio": 1960, "Angelo Bonelli": 1962, "Benedetto Della Vedova": 1962, "Nicola Zingaretti": 1965, "Guido Crosetto": 1963, "Giancarlo Giorgetti": 1966, "Lorenzo Guerini": 1966, "Stefano Bonaccini": 1967, "Roberto Vannacci": 1968, "Luca Zaia": 1968, "Marco Marsilio": 1968, "Roberto Occhiuto": 1969, "Alessandra Todde": 1969, "Antonio Decaro": 1970, "Nicola Fratoianni": 1972, "Alberto Cirio": 1972, "Francesco Lollobrigida": 1972, "Cateno De Luca": 1972, "Matteo Salvini": 1973, "Carlo Calenda": 1973, "Matteo Ricci": 1974, "Roberto Fico": 1974, "Francesco Acquaroli": 1974, "Matteo Richetti": 1974, "Elena Bonetti": 1974, "Stefano Patuanelli": 1974, "Matteo Renzi": 1975, "Mara Carfagna": 1975, "Giovanni Donzelli": 1975, "Arianna Meloni": 1975, "Pasquale Tridico": 1975, "Dario Nardella": 1975, "Riccardo Magi": 1976, "Carlo Fidanza": 1976, "Nicola Procaccini": 1976, "Giorgia Meloni": 1977, "Alessandro Di Battista": 1978, "Alessandro Cattaneo": 1979, "Francesco Toscano": 1979, "Massimiliano Fedriga": 1980, "Alessandro Onorato": 1980, "Matteo Lepore": 1980, "Marco Furfaro": 1980, "Viola Carofalo": 1980, "Marianna Madia": 1980, "Lorenzo Fontana": 1980, "Maria Elena Boschi": 1981, "Pina Picierno": 1981, "Fabrizio Benzoni": 1981, "Peppe Provenzano": 1982, "Elisabetta Piccolotti": 1982, "Riccardo Ricciardi": 1982, "Silvia Sardone": 1982, "Riccardo Molinari": 1983, "Chiara Appendino": 1984, "Ilaria Salis": 1984, "Elly Schlein": 1985, "Silvia Salis": 1985, "Emanuele Pozzolo": 1985, "Giuliano Granato": 1985, "Matilde Siracusano": 1985, "Chiara Colosimo": 1986, "Brando Benifei": 1986, "Giulia Pastorella": 1986, "Andrea Crippa": 1986, "Anna Ascani": 1987, "Susanna Ceccardi": 1987, "Gilda Sportiello": 1987, "Isabella Tovaglieri": 1987, "Vittoria Baldino": 1988, "Stefano Cavedagna": 1989, "Fabio Roscani": 1990, "Luca Toccalini": 1990, "Benedetta Scuderi": 1991, "Alberto Stefani": 1992, "Edoardo Ziello": 1992, "Marta Collot": 1993, "Grazia Di Maggio": 1994, "Giovanni Mori": 1995, "Alessandro Verri": 1995, "Rachele Scarpa": 1997, "Luca Boccoli": 1998, "Virginia Libero": 1999, "Simone Leoni": 2000, "Matteo Hallissey": 2002, "Marco Zannino": 1998};
