/* Riforme delle culture di destra e di centrodestra: liberale, conservatrice, cattolica, sociale, federalista, sovranista. */
import { accordo, base, paese, prima, scheda as L, spread, uffici } from "./formule";
export const DESTRA = [
  L("primacasa", "casa", 1, "Prima casa intoccabile", {
    cosa: "Nessuna imposta e nessun pignoramento sull’abitazione principale.",
    spiega: "Nel 2008 il governo Berlusconi cancellò del tutto l’Ici sulla prima casa; l’Imu del governo Monti la riportò, poi fu tolta di nuovo. In Italia circa tre famiglie su quattro possiedono la casa in cui vivono, per questo è una delle tasse più odiate. Gli economisti fanno notare che tassare gli immobili frena la crescita meno che tassare il lavoro.",
    rischio: "I Comuni perdono risorse e tagliano i servizi.", assi: { e: 4, s: 2 }, costo: 3, mesi: 2, effetti: { casa: 2, uffici: -2, fiducia: 1 }, gruppi: { pen: 4, aut: 3, imp: 2, gio: -2, pre: -2 }, poteri: { regioni: -6, patrimoni: 4 }, pre: [spread(170), accordo("regioni", 45)], contro: ["catasto"] }),
  L("successioni", "conti", 1, "Abolizione dell’imposta di successione", {
    cosa: "Eredità e donazioni senza tasse, qualunque sia l’importo.",
    spiega: "Il governo Berlusconi la abolì nel 2001; il governo Prodi la reintrodusse nel 2006 con franchigie molto alte. In Italia rende circa un miliardo l’anno, in Francia oltre quindici. Per i liberali è una doppia tassa sul risparmio, per altri è l’unico modo di non decidere tutto alla nascita. Luigi Einaudi, liberale, era favorevole a tassare le grandi eredità.",
    rischio: "Le distanze tra chi eredita e chi no si allargano.", assi: { e: 6, s: 1 }, costo: 1, mesi: 2, effetti: { giovani: -2, fiducia: -1, industria: 1 }, gruppi: { ipr: 5, aut: 2, pen: 1, pre: -3, gio: -2 }, poteri: { patrimoni: 10, sindacati: -3 }, correnti: { rabbia: 1 }, pre: [spread(180)], contro: ["ultraricchi"] }),
  L("irap", "conti", 2, "Fine dell’Irap", {
    cosa: "Cancellata l’imposta regionale sulle attività produttive.",
    spiega: "L’Irap, nata nel 1997, si paga in parte anche quando un’impresa è in perdita: per questo il centrodestra promette da vent’anni di abolirla. Dal 2022 non la pagano più le persone fisiche. Il problema è che finanzia la sanità: chi la toglie deve dire con che cosa la sostituisce.",
    rischio: "Un buco nella sanità se la copertura è solo annunciata.", assi: { e: 7 }, costo: 15, mesi: 6, effetti: { industria: 6, sanita: -4 }, crescita: 0.16, gruppi: { ipr: 7, aut: 3, pub: -3, pen: -2 }, poteri: { imprese: 9, regioni: -9, sindacati: -4, patrimoni: 3 }, pre: [spread(130), accordo("regioni", 48)] }),
  L("flatautonomi", "conti", 1, "Flat tax per gli autonomi fino a 100 mila euro", {
    cosa: "Aliquota del 15% per partite Iva sotto la nuova soglia.",
    spiega: "Il regime forfettario esiste dal 2015 e la soglia è salita fino a 85 mila euro nel 2023. È semplice, ma crea un’ingiustizia tra chi guadagna uguale: un dipendente con lo stesso reddito paga molto di più. E spinge alcune aziende a trasformare dipendenti in finte partite Iva.",
    rischio: "I dipendenti chiederanno perché loro no.", assi: { e: 5 }, costo: 1.6, mesi: 2, effetti: { industria: 1, salari: -1, giustizia: -1 }, gruppi: { aut: 7, imp: -2, ope: -2, pub: -2 }, poteri: { imprese: 2, sindacati: -4, bruxelles: -3 }, pre: [spread(180), accordo("bruxelles", 50)] }),
  L("togliatti", "imprese", 2, "Tutto è permesso, salvo ciò che è vietato", {
    cosa: "Chi apre un’attività comincia subito; i controlli arrivano dopo.",
    spiega: "È una vecchia bandiera liberale: nel 2010 il governo Berlusconi propose di scriverla nell’articolo 41 della Costituzione, senza riuscirci. La segnalazione certificata di inizio attività va già in quella direzione. Funziona se i controlli successivi esistono davvero.",
    rischio: "Senza ispettori diventa un liberi tutti.", assi: { e: 8 }, costo: 0.1, mesi: 10, effetti: { industria: 5, uffici: 2, territorio: -4, giustizia: -2 }, crescita: 0.1, gruppi: { aut: 6, ipr: 5, ope: -2, pub: -2 }, poteri: { imprese: 8, regioni: -3, sindacati: -5 }, pre: [uffici(51), base("giustizia", 44)] }),
  L("deregola", "imprese", 3, "Grande deregolamentazione", {
    cosa: "Per ogni regola nuova se ne cancellano due; zone franche con tasse minime.",
    spiega: "È il programma di Reagan e Thatcher negli anni Ottanta: meno Stato perché l’economia si liberi. Portò crescita e finanza forte, e anche disuguaglianze più alte e regioni industriali svuotate. La versione di Milei in Argentina, dal 2023, è partita da un’economia in condizioni molto diverse dalla nostra.",
    rischio: "Le crisi finanziarie nascono spesso dove nessuno controllava.", assi: { e: 10, a: -4 }, costo: 3, mesi: 14, effetti: { industria: 8, territorio: -5, salari: -3, digitale: -3 }, crescita: 0.24, gruppi: { ipr: 9, aut: 6, ope: -6, pre: -5, pub: -4 }, poteri: { imprese: 9, patrimoni: 9, piattaforme: 8, sindacati: -13 }, correnti: { conflitto: 6, tecno: 5, rabbia: 2 }, pre: [uffici(50), paese(50), prima("togliatti")], contro: ["nazionalizza"] }),
  L("legittima", "sicurezza", 1, "La difesa è sempre legittima", {
    cosa: "Chi reagisce a un’aggressione in casa o in negozio non viene processato.",
    spiega: "Una riforma del 2019 ha già allargato la legittima difesa in casa, ma un giudice deve comunque accertare i fatti. Il presidente Mattarella, firmandola, ricordò che resta necessaria una reale necessità di difendersi. Togliere anche l’indagine è probabilmente incostituzionale.",
    rischio: "La Corte può cancellarla; più armi in circolazione.", assi: { s: 8 }, costo: 0, mesi: 2, effetti: { sicurezza: 1, giustizia: -4 }, corte: 0.35, gruppi: { aut: 5, pen: 3, ope: 2, gio: -3, pub: -2 }, poteri: { magistratura: -8, quirinale: -7 }, correnti: { polar: 3, identita: 1 }, pre: [accordo("quirinale", 54), base("giustizia", 45)] }),
  L("remigrazione", "migranti", 3, "Piano di remigrazione", {
    cosa: "Rientri incentivati e forzati, cittadinanza dopo vent’anni, stop ai decreti flussi.",
    spiega: "La parola viene dai movimenti identitari austriaci e tedeschi ed è entrata nel dibattito italiano con Futuro Nazionale. I sostenitori parlano di rientri per chi non si integra; i critici ricordano che la Costituzione e il diritto europeo vietano espulsioni collettive e trattamenti diversi tra cittadini. Agricoltura, cantieri e assistenza dipendono molto dal lavoro straniero.",
    rischio: "Corte, Europa e imprese contro; tensioni nelle città.", assi: { s: 10, u: -8 }, costo: 3, mesi: 18, effetti: { migranti: 2, industria: -6, sanita: -4, giustizia: -4, territorio: -1 }, crescita: -0.22, corte: 0.6, gruppi: { ope: 3, aut: 0, pen: 1, gio: -8, ipr: -6, pub: -6, imp: -4 }, poteri: { bruxelles: -16, magistratura: -14, chiesa: -14, quirinale: -14, imprese: -8, movimenti: -14 }, correnti: { polar: 9, identita: 7, diritti: 6, conflitto: 5 }, pre: [paese(56), accordo("quirinale", 58), uffici(56)], contro: ["flussi", "accoglienza", "cittadinanza", "iusscholae"] }),
  L("navale", "migranti", 2, "Blocco navale davanti alla Libia", {
    cosa: "Navi militari fermano le partenze, d’accordo con Tripoli.",
    spiega: "Un blocco navale senza il consenso dello Stato costiero è, per il diritto internazionale, un atto di guerra. Con un accordo diventa una missione comune, come quella con l’Albania negli anni Novanta. L’Italia è stata condannata nel 2012 dalla Corte europea dei diritti dell’uomo per respingimenti in mare verso la Libia.",
    rischio: "Un naufragio durante un’operazione può travolgere il governo.", assi: { s: 9, u: -4, d: 3 }, costo: 1.2, mesi: 5, effetti: { migranti: 7, difesa: 1, giustizia: -3 }, corte: 0.25, gruppi: { ope: 5, pen: 4, aut: 4, gio: -6, pub: -3 }, poteri: { magistratura: -7, bruxelles: -8, chiesa: -12, movimenti: -8, quirinale: -6 }, correnti: { polar: 5, identita: -2, diritti: 3 }, pre: [accordo("bruxelles", 55), base("difesa", 49)], contro: ["accoglienza"] }),
  L("iusscholae", "migranti", 2, "Cittadinanza alla fine del percorso scolastico", {
    cosa: "Italiano chi ha completato dieci anni di scuola con profitto.",
    spiega: "È la proposta avanzata da Forza Italia: non basta nascere o vivere qui, bisogna aver studiato. È più stretta delle proposte di sinistra e per questo potrebbe raccogliere voti da entrambe le parti. Lega e Fratelli d’Italia la considerano un cedimento.",
    rischio: "Può rompere il centrodestra più dell’opposizione.", assi: { s: -3, u: 1 }, costo: 0, mesi: 4, effetti: { giovani: 2, scuola: 2, migranti: 3 }, gruppi: { gio: 3, pub: 2, imp: 1, ope: -2, pen: -1, aut: -1 }, poteri: { chiesa: 8, movimenti: 3, imprese: 2 }, correnti: { identita: 3, diritti: -2 }, pre: [paese(49), base("scuola", 45)], contro: ["cittadinanza", "remigrazione"] }),
  L("castrazione", "sicurezza", 1, "Trattamento farmacologico per i violentatori", {
    cosa: "Sconto di pena a chi accetta farmaci che riducono l’impulso sessuale.",
    spiega: "La Lega la propone da anni. In alcuni Paesi esiste su base volontaria. I medici ricordano che la violenza sessuale nasce spesso dal desiderio di potere, non solo dall’impulso, e che il farmaco funziona finché lo si prende. Se obbligatorio, contrasta con l’articolo 32 della Costituzione sui trattamenti sanitari.",
    rischio: "Un simbolo che sposta l’attenzione dalla prevenzione.", assi: { s: 8 }, costo: 0.1, mesi: 6, effetti: { sicurezza: 1, giustizia: -2 }, corte: 0.35, gruppi: { pen: 3, ope: 2, aut: 2, gio: -2, pub: -2 }, poteri: { magistratura: -5, chiesa: -4 }, correnti: { polar: 2, diritti: 2 }, pre: [base("giustizia", 46)] }),
  L("disciplina", "scuola", 1, "Voto in condotta, grembiule e maestro di riferimento", {
    cosa: "Bocciatura con meno di sei in condotta e autorità restituita ai docenti.",
    spiega: "La riforma Gelmini del 2008 riportò il voto in condotta e il maestro prevalente nelle elementari, insieme a forti tagli. Dal 2024 il cinque in condotta porta alla bocciatura. Per i conservatori la scuola educa anche con le regole; per i critici la punizione allontana proprio chi ha più bisogno di restare.",
    rischio: "Aumentano gli abbandoni nei quartieri difficili.", assi: { s: 6 }, costo: -0.2, mesi: 6, effetti: { scuola: 2, sicurezza: 1, giovani: -2, sud: -1 }, gruppi: { pen: 4, aut: 2, ope: 2, gio: -6, pub: 0 }, poteri: { movimenti: -6, sindacati: -2 }, correnti: { diritti: 1 }, pre: [base("scuola", 47)] }),
  L("buonoscuola", "scuola", 2, "Buono scuola e libertà di scelta", {
    cosa: "Ogni famiglia riceve un buono da spendere in scuole statali o paritarie.",
    spiega: "L’idea è di Milton Friedman (1955) ed è cara al mondo cattolico: lo Stato paga l’istruzione ma non deve per forza gestirla. La legge 62 del 2000 riconosce le paritarie. In Svezia, dove il sistema è molto diffuso, i risultati e le differenze sociali sono oggetto di un dibattito acceso.",
    rischio: "Le scuole migliori scelgono gli alunni, non il contrario.", assi: { e: 6, s: 4 }, costo: 2.5, mesi: 12, effetti: { scuola: 2, dialogo: -2, sud: -3, nascite: 1 }, corte: 0.12, gruppi: { imp: 2, aut: 3, ipr: 4, pub: -5, pre: -2 }, poteri: { chiesa: 11, sindacati: -7, movimenti: -5 }, pre: [spread(160), accordo("sindacati", 47)] }),
  L("sussidiarieta", "famiglia", 2, "Sussidiarietà: servizi affidati al terzo settore", {
    cosa: "Associazioni, parrocchie e cooperative gestiscono servizi pagati dallo Stato.",
    spiega: "Il principio nasce nella dottrina sociale della Chiesa (Quadragesimo anno, 1931) ed è in Costituzione dal 2001: faccia chi è più vicino, lo Stato intervenga solo se serve. Arriva dove l’ufficio pubblico non arriva. Funziona meno dove il volontariato è debole, cioè spesso dove c’è più bisogno.",
    rischio: "Lavoro povero mascherato da volontariato.", assi: { e: 4, s: 3 }, costo: 1, mesi: 12, effetti: { dialogo: 3, sanita: 2, nascite: 2, uffici: -1, sud: -1 }, gruppi: { pen: 3, imp: 1, pub: -4 }, poteri: { chiesa: 12, regioni: 4, sindacati: -5 }, pre: [accordo("chiesa", 50), accordo("regioni", 46)] }),
  L("maternita", "famiglia", 2, "Reddito di maternità", {
    cosa: "Mille euro al mese per i primi anni a chi resta a casa con i figli.",
    spiega: "È una proposta del cattolicesimo conservatore, con esempi nell’Ungheria di Orbán, dove gli incentivi hanno alzato le nascite per qualche anno prima di un nuovo calo. Dà valore al lavoro di cura; può però allontanare le donne dall’occupazione, che in Italia è già tra le più basse d’Europa.",
    rischio: "Più figli forse, meno lavoro femminile quasi certo.", assi: { s: 7, e: -2 }, costo: 6, mesi: 5, effetti: { nascite: 7, salari: 1, industria: -2, giovani: -1 }, crescita: -0.05, gruppi: { pre: 3, ope: 3, pen: 2, gio: -2, pub: -1, imp: -1 }, poteri: { chiesa: 9, imprese: -4, sindacati: -2 }, correnti: { diritti: 4 }, pre: [spread(140), uffici(46)] }),
  L("partecipazione", "lavoro", 2, "Lavoratori nei consigli d’amministrazione", {
    cosa: "Utili e decisioni condivisi nelle aziende sopra i duecento addetti.",
    spiega: "È il punto in cui destra sociale e cattolici si incontrano: capitale e lavoro alleati, non nemici. L’articolo 46 della Costituzione la prevede dal 1948. In Germania la cogestione è obbligatoria nelle grandi aziende; in Italia una legge del 2025, promossa dalla Cisl, l’ha resa possibile su base volontaria.",
    rischio: "Le aziende spostano altrove le decisioni che contano.", assi: { e: -2, s: 3 }, costo: 0.4, mesi: 14, effetti: { salari: 3, industria: 2, dialogo: 3 }, gruppi: { ope: 5, imp: 2, ipr: -4 }, poteri: { sindacati: 4, imprese: -5, chiesa: 5 }, correnti: { conflitto: -4 }, pre: [accordo("sindacati", 50), accordo("imprese", 50)] }),
  L("quota41", "lavoro", 2, "Pensione con 41 anni di contributi", {
    cosa: "Chi ha lavorato 41 anni smette, a qualunque età.",
    spiega: "È una storica richiesta della Lega e compare anche nel programma di Futuro Nazionale. Piace a chi ha iniziato presto a lavorare, soprattutto nelle fabbriche del Nord. Il costo cresce negli anni, e ne beneficiano poco le donne e il Mezzogiorno, che hanno carriere più interrotte.",
    rischio: "Bruxelles e i mercati fanno i conti prima di te.", assi: { e: -2, u: -4, s: 1 }, costo: 6, mesi: 4, effetti: { giovani: -1, salari: 1, sanita: -2, sud: -1 }, crescita: -0.05, gruppi: { ope: 7, aut: 2, pen: 2, gio: -3, ipr: -1 }, poteri: { sindacati: 5, bruxelles: -7, imprese: -2 }, pre: [spread(135)], contro: ["pensioni69"] }),
  L("straordinari", "lavoro", 1, "Straordinari e premi senza tasse", {
    cosa: "Imposta zero su premi, straordinari e lavoro notturno.",
    spiega: "La detassazione degli straordinari fu uno dei primi atti del governo Berlusconi nel 2008. Premia chi lavora di più e si vede subito in busta paga. Può però spingere le aziende a far fare più ore a chi c’è già, invece di assumere.",
    rischio: "Meno assunzioni, più ore a chi un lavoro ce l’ha.", assi: { e: 4 }, costo: 2.4, mesi: 2, effetti: { salari: 3, giovani: -1, industria: 2 }, gruppi: { ope: 5, imp: 1, pre: -2, pub: 1 }, poteri: { imprese: 5, sindacati: -2 }, correnti: { conflitto: -2 }, pre: [spread(170)] }),
  L("golden", "imprese", 1, "Scudo per le aziende strategiche", {
    cosa: "Lo Stato può bloccare la vendita di banche, reti e cibo italiano a stranieri.",
    spiega: "Il «golden power» esiste dal 2012 e dal 2020 è stato molto allargato. È uno strumento sovranista che ormai usano tutti i governi europei. L’Unione però lo contesta quando serve a proteggere interessi di partito o banche amiche, invece della sicurezza.",
    rischio: "Meno investitori stranieri, uno scontro con Bruxelles.", assi: { u: -5, e: -3 }, costo: 0, mesi: 4, effetti: { industria: 2, digitale: 2, difesa: 1 }, crescita: -0.03, gruppi: { ope: 2, aut: 1, ipr: -1 }, poteri: { bruxelles: -6, patrimoni: -4, piattaforme: -3 }, pre: [accordo("bruxelles", 48)] }),
  L("bavaglio", "giustizia", 1, "Limiti alle intercettazioni", {
    cosa: "Quarantacinque giorni al massimo e divieto di pubblicare gli ascolti.",
    spiega: "Per i garantisti, da Forza Italia in giù, si finisce sui giornali prima ancora di essere processati. Per i magistrati e per una parte di Fratelli d’Italia senza ascolti lunghi non si colpiscono mafia e corruzione. Un limite di 45 giorni, con eccezioni, è stato approvato nel 2025.",
    rischio: "Un’inchiesta importante si ferma e tutti danno la colpa a te.", assi: { e: 3, s: 1 }, costo: 0, mesi: 3, effetti: { giustizia: 1, sicurezza: -2, fiducia: -2 }, gruppi: { ipr: 4, aut: 1, pub: -2, ope: -1 }, poteri: { magistratura: -10, stampa: -9, patrimoni: 4 }, pre: [accordo("magistratura", 46), paese(48)] }),
  L("respgiudici", "giustizia", 2, "Responsabilità civile diretta dei giudici", {
    cosa: "Chi sbaglia una condanna per colpa grave paga di persona.",
    spiega: "Nel 1987 oltre l’80% dei votanti approvò il referendum nato dal caso di Enzo Tortora, arrestato e condannato ingiustamente. Le leggi del 1988 e del 2015 prevedono che paghi lo Stato e poi si rivalga. La responsabilità diretta può rendere i giudici più prudenti, anche con i potenti.",
    rischio: "Magistrati che evitano le cause scomode.", assi: { s: 3, e: 3 }, costo: 0.1, mesi: 6, effetti: { giustizia: 1, fiducia: 1 }, corte: 0.2, gruppi: { aut: 3, ipr: 3, pen: 1, pub: -2 }, poteri: { magistratura: -14, quirinale: -4 }, correnti: { polar: 2 }, pre: [accordo("magistratura", 48), paese(50)] }),
  L("presidenzialismo", "istituzioni", 3, "Presidente della Repubblica eletto dal popolo", {
    cosa: "Un capo dello Stato con poteri di governo, sul modello francese.",
    spiega: "La destra italiana lo chiede da Almirante in poi; De Gaulle lo ottenne in Francia nel 1962 con un referendum. Dà una guida chiara e un responsabile unico. Il nostro Presidente oggi è un arbitro: trasformarlo in un giocatore lascerebbe vuoto quel posto.",
    rischio: "Metà del Paese non avrebbe più un garante.", assi: { s: 6 }, costo: 0.1, mesi: 4, effetti: { fiducia: 1, uffici: 2 }, costituzionale: true, regola: "premierato", gruppi: { aut: 3, pen: 2, ope: 1, pub: -3, gio: -2 }, poteri: { quirinale: -20, magistratura: -6, stampa: -3 }, correnti: { polar: 6 }, pre: [paese(56), accordo("quirinale", 55)], contro: ["premierato"] }),
  L("devolution", "istituzioni", 3, "Senato federale e più poteri alle Regioni", {
    cosa: "Scuola, sanità e polizia locale alle Regioni, con un Senato dei territori.",
    spiega: "La riforma del centrodestra del 2005 fu respinta dal referendum del giugno 2006 con oltre il 61% di no. Viene dal federalismo di Carlo Cattaneo e, più di recente, da Gianfranco Miglio. Avvicina le decisioni ai cittadini, ma i territori partono da punti molto diversi.",
    rischio: "Il Sud vota no in massa al referendum.", assi: { e: 4, s: 4 }, costo: 1.5, mesi: 24, effetti: { sud: -8, uffici: 3, industria: 2, sanita: -1 }, costituzionale: true, gruppi: { aut: 4, ipr: 3, pre: -5, pub: -4 }, poteri: { regioni: 8, quirinale: -4, sindacati: -6 }, correnti: { polar: 3 }, pre: [prima("lep"), paese(54)], contro: ["ssnstato"] }),
  L("fedfiscale", "istituzioni", 2, "Federalismo fiscale", {
    cosa: "Le Regioni tengono una parte delle tasse e rispondono di come le spendono.",
    spiega: "La legge 42 del 2009 lo prevede: basta trasferimenti basati sulla spesa passata, si passa ai costi standard con un fondo per chi ha meno. In gran parte è rimasto sulla carta. Senza quel fondo le Regioni ricche ringraziano e le altre tagliano.",
    rischio: "Se il fondo per le aree povere è vuoto, si apre una frattura.", assi: { e: 4 }, costo: 1, mesi: 20, effetti: { uffici: 5, sud: -4, industria: 1, fiducia: 1 }, gruppi: { aut: 3, ipr: 2, pre: -3 }, poteri: { regioni: 4, bruxelles: 2 }, pre: [uffici(51), accordo("regioni", 50)] }),
  L("pontestretto", "sud", 3, "Ponte sullo Stretto", {
    cosa: "Campata unica tra Calabria e Sicilia, con strade e ferrovie di collegamento.",
    spiega: "Se ne parla dall’Ottocento; il progetto del 2011 è stato ripreso nel 2023 con un costo stimato di oltre 13 miliardi. Nell’ottobre 2025 la Corte dei conti ha negato il visto di legittimità. Per chi lo sostiene unirebbe la Sicilia all’Europa, per chi si oppone servono prima treni, acquedotti e messa in sicurezza.",
    rischio: "Corte dei conti, terremoti, ricorsi: può non aprire mai.", assi: { a: -7, e: 1 }, costo: 2.5, mesi: 84, effetti: { sud: 8, industria: 3, territorio: -5 }, crescita: 0.08, corte: 0.12, gruppi: { ope: 3, ipr: 4, gio: -3, pub: -1 }, poteri: { imprese: 6, magistratura: -5, movimenti: -7, bruxelles: -3, regioni: 1 }, correnti: { ecologia: 4 }, pre: [accordo("bruxelles", 53), uffici(56), spread(130)] }),
  L("riscatto", "casa", 1, "Riscatto delle case popolari", {
    cosa: "Chi ci vive da dieci anni può comprarla con le rate dell’affitto.",
    spiega: "Il «diritto all’acquisto» di Margaret Thatcher, dal 1980, trasformò circa due milioni di inquilini in proprietari. In Italia lo fece il piano Fanfani e lo rilanciò Berlusconi. Chi compra è soddisfatto; ma se non si costruisce altro, le case popolari finiscono, come è successo in Gran Bretagna.",
    rischio: "Tra vent’anni non ci saranno più alloggi per i poveri.", assi: { e: 5, s: 2 }, costo: -0.6, mesi: 10, effetti: { casa: 3, fiducia: 1, sud: 1 }, gruppi: { ope: 4, pre: 1, pen: 3, gio: -2 }, poteri: { regioni: 1, sindacati: -2 }, correnti: { conflitto: -1 }, pre: [accordo("regioni", 46)] }),
  L("mutuotricolore", "casa", 2, "Mutuo tricolore per le famiglie con figli", {
    cosa: "Lo Stato cancella una parte del mutuo a ogni figlio di cittadini italiani.",
    spiega: "Una misura simile esiste in Ungheria dal 2019. Unisce casa e natalità, due problemi veri. Riservarla ai soli cittadini italiani si scontra però con le regole europee sulla parità di trattamento e con sentenze già emesse dalla Corte costituzionale su aiuti simili.",
    rischio: "La clausola sulla cittadinanza cade in tribunale.", assi: { s: 8, u: -4, e: -1 }, costo: 4, mesi: 8, effetti: { nascite: 4, casa: 3, migranti: -1 }, corte: 0.3, gruppi: { ope: 4, imp: 2, gio: 2, pre: -2 }, poteri: { bruxelles: -7, chiesa: 1, magistratura: -4 }, correnti: { identita: 2 }, pre: [spread(140), accordo("quirinale", 50)] }),
  L("rai", "digitale", 1, "Vendita di due reti Rai", {
    cosa: "Una sola rete pubblica senza pubblicità, le altre sul mercato.",
    spiega: "Nel 1995 gli italiani votarono a favore dell’ingresso dei privati nella Rai, ma non accadde. Dall’agosto 2025 il regolamento europeo sulla libertà dei media chiede reti pubbliche indipendenti dai governi. Vendere toglie ai partiti un terreno di conquista, ma il mercato televisivo ha pochi compratori.",
    rischio: "Le compra chi ha già molto potere.", assi: { e: 7, s: 0 }, costo: -0.5, mesi: 14, effetti: { digitale: 1, dialogo: 1, fiducia: 1 }, gruppi: { aut: 3, ipr: 3, pen: -4, pub: -3 }, poteri: { stampa: -8, patrimoni: 7, piattaforme: 3 }, pre: [paese(49), accordo("stampa", 46)] }),
  L("concordato", "conti", 1, "Concordato preventivo con le partite Iva", {
    cosa: "Fisco e autonomo si accordano prima sulle tasse dei due anni successivi.",
    spiega: "Introdotto nel 2024, ha raccolto meno adesioni del previsto. L’idea è un fisco amico: tu mi dai una cifra certa, io non ti controllo. Conviene soprattutto a chi sa di guadagnare più di quanto gli viene proposto, e questo è il suo limite.",
    rischio: "Aderisce solo chi ci guadagna, e lo Stato incassa meno.", assi: { e: 4 }, costo: 0.8, mesi: 6, effetti: { uffici: 1, giustizia: -2, industria: 1 }, gruppi: { aut: 5, pub: -2, imp: -1 }, poteri: { imprese: 3, magistratura: -2 }, pre: [uffici(45)], contro: ["evasione"] }),
  L("municipi", "istituzioni", 1, "Autonomia ai Comuni sotto i 5 mila abitanti", {
    cosa: "Meno vincoli e una quota fissa di Iva ai piccoli Comuni.",
    spiega: "Per Luigi Sturzo il Comune era la prima cellula della libertà, da difendere dallo Stato centralista. In Italia quasi sette Comuni su dieci hanno meno di 5 mila abitanti e molti perdono popolazione. Più autonomia aiuta chi ha ancora energie; altrove manca chi possa usarla.",
    rischio: "Molti uffici hanno una sola persona, part time.", assi: { e: 1, s: 2 }, costo: 1.2, mesi: 10, effetti: { territorio: 3, sud: 2, fiducia: 3, uffici: -1 }, gruppi: { pen: 3, aut: 2, ope: 1 }, poteri: { regioni: 6, chiesa: 2 }, correnti: { rabbia: -2 }, pre: [spread(180)] }),
  /* sanità, salari, territorio, giovani, Sud e giustizia visti da destra e dal centrodestra */
  L("fondicategoria", "sanita", 2, "Un fondo sanitario per ogni lavoratore", {
    cosa: "Ogni contratto nazionale deve offrire visite ed esami pagati da un fondo di categoria.",
    spiega: "Milioni di lavoratori hanno già un fondo sanitario previsto dal contratto, soprattutto nelle grandi aziende del Nord. Chi lo sostiene dice che accorcia le file e aiuta chi lavora. Chi lo critica ricorda che lo sconto fiscale lo pagano tutti e che disoccupati e pensionati restano fuori: è la strada delle mutue, da cui l’Italia uscì nel 1978 con il Servizio sanitario nazionale.",
    rischio: "Chi non ha un contratto stabile aspetta più di prima.", assi: { e: 4, s: 2 }, costo: 1.6, mesi: 14, effetti: { sanita: 5, fiducia: 1, giovani: -1 }, gruppi: { ope: 3, imp: 4, ipr: 1, pen: -3, pre: -3 }, poteri: { imprese: 3, patrimoni: 3, sindacati: 1, regioni: -2 }, pre: [spread(170), accordo("sindacati", 40)], contro: ["ssnstato"] }),
  L("ospedaletti", "sanita", 2, "Di nuovo aperti i piccoli ospedali", {
    cosa: "Pronto soccorso e reparti di base riaperti dove l’ospedale più vicino è lontano un’ora.",
    spiega: "Dal 2015 un decreto fissa quanti abitanti e quanti interventi servono per tenere aperto un reparto. Molti piccoli ospedali sono diventati ambulatori. I medici spiegano che dove si opera poco si sbaglia di più; i sindaci rispondono che in montagna un’ora d’ambulanza può costare la vita. Servono tutte e due le cose: strutture vicine e reparti specializzati.",
    rischio: "Reparti aperti sulla carta, senza medici che ci vogliano andare.", assi: { s: 4, u: -1 }, costo: 2.6, mesi: 24, effetti: { sanita: 6, territorio: 1, uffici: -1 }, gruppi: { pen: 5, ope: 2, aut: 2, gio: 1, imp: -1 }, poteri: { regioni: 4, chiesa: 1, bruxelles: -2 }, correnti: { rabbia: -1 }, pre: [spread(160), uffici(48), accordo("regioni", 46)] }),
  L("carismi", "sanita", 1, "Ospedali e fondazioni religiose nella rete pubblica", {
    cosa: "Chi cura senza scopo di lucro riceve fondi stabili e regole uguali agli ospedali dello Stato.",
    spiega: "Il Gemelli di Roma e la Casa Sollievo della Sofferenza, fondata da Padre Pio, curano già per conto del servizio pubblico. La dottrina sociale della Chiesa la chiama sussidiarietà: lo Stato non fa tutto, sostiene chi sa fare. I contrari chiedono che ogni servizio garantito per legge sia davvero offerto da chi riceve denaro pubblico.",
    rischio: "Alcune prestazioni previste dalla legge non si trovano dappertutto.", assi: { s: 5, e: 2 }, costo: 0.9, mesi: 10, effetti: { sanita: 4, fiducia: 1 }, gruppi: { pen: 3, aut: 1, gio: -2, pub: -2 }, poteri: { chiesa: 8, regioni: 2, sindacati: -3, movimenti: -4 }, pre: [spread(190)] }),
  L("aumentiliberi", "lavoro", 1, "Aumenti di stipendio quasi senza tasse", {
    cosa: "Imposta del cinque per cento sugli aumenti decisi dai rinnovi dei contratti, per tutti.",
    spiega: "La legge di bilancio per il 2026 ha introdotto un’imposta ridotta sugli aumenti, ma solo sotto una soglia di reddito. Allargarla mette soldi in busta paga subito e spinge a rinnovare i contratti scaduti. Non aiuta però chi ha un contratto fermo da anni, e due persone con lo stesso stipendio possono pagare tasse diverse.",
    rischio: "Premia chi ha già un contratto forte.", assi: { e: 4, s: 1 }, costo: 3.6, mesi: 6, effetti: { salari: 5, industria: 1, giustizia: -2 }, gruppi: { ope: 4, imp: 4, ipr: 1, pre: -3, pen: -2 }, poteri: { sindacati: 2, imprese: 4 }, pre: [spread(150)] }),
  L("aziendali", "lavoro", 2, "Lo stipendio si decide anche in azienda", {
    cosa: "I contratti aziendali possono cambiare orari e paga rispetto a quello nazionale.",
    spiega: "Nel 2011 un articolo scritto dal ministro Sacconi permise agli accordi aziendali di derogare a leggi e contratti nazionali. In Germania le aziende possono farlo dagli anni Novanta, con il consenso dei sindacati. Dove l’impresa va bene si guadagna di più; dove il sindacato è debole la deroga può andare verso il basso.",
    rischio: "Le buste paga del Sud restano indietro.", assi: { e: 6, s: 1 }, costo: 0.4, mesi: 8, effetti: { salari: 4, industria: 4, sud: -2 }, crescita: 0.05, gruppi: { ipr: 6, aut: 2, imp: 1, ope: -3, pre: -2 }, poteri: { imprese: 8, sindacati: -9 }, correnti: { conflitto: 3 }, pre: [accordo("sindacati", 42), paese(47)] }),
  L("custodi", "ambiente", 1, "Agricoltori custodi di boschi e fiumi", {
    cosa: "Contratti a chi lavora la terra per pulire argini, sentieri e boschi.",
    spiega: "Una legge del 2024 riconosce la figura dell’agricoltore custode dell’ambiente e del territorio, con pochi soldi. In montagna, dove i campi sono stati abbandonati, l’acqua scende più in fretta e le frane aumentano. Pagare chi resta costa meno che riparare. Gli ecologisti chiedono controlli: pulire un fiume non vuol dire spogliarlo.",
    rischio: "Tagli sbagliati dove nessuno controlla.", assi: { s: 3, a: -1, e: 1 }, costo: 0.8, mesi: 12, effetti: { territorio: 5, sud: 1, giovani: 1 }, gruppi: { aut: 5, pen: 2, ope: 1, pub: -1 }, poteri: { regioni: 4, movimenti: -2 }, pre: [accordo("regioni", 45)] }),
  L("modellogenova", "ambiente", 2, "Dighe e argini con le regole del ponte di Genova", {
    cosa: "Un commissario con poteri speciali per le opere contro alluvioni e siccità.",
    spiega: "Il ponte San Giorgio di Genova aprì nell’agosto 2020, due anni dopo il crollo del Morandi, grazie a un commissario che poteva superare quasi tutte le norme sugli appalti. Molti vorrebbero usare lo stesso metodo per dighe e casse di espansione ferme da decenni. Il rischio è saltare anche i controlli che servono, su ambiente e infiltrazioni.",
    rischio: "Più velocità e meno occhi sugli appalti.", assi: { a: -4, e: 2, s: 2 }, costo: 2.4, mesi: 30, effetti: { territorio: 8, industria: 2, giustizia: -2 }, crescita: 0.04, gruppi: { ope: 3, ipr: 3, aut: 3, gio: -2 }, poteri: { imprese: 5, regioni: -2, magistratura: -4, movimenti: -5 }, pre: [spread(160), uffici(50)] }),
  L("polizzacasa", "ambiente", 1, "Assicurazione contro terremoti e alluvioni su ogni casa", {
    cosa: "Una polizza obbligatoria, con sconto fiscale e fondo pubblico per i danni più grandi.",
    spiega: "Per le imprese l’obbligo è già legge dal 2024. Per le case, in Italia, assicurarsi è raro: dopo ogni disastro paga lo Stato, in ritardo. In Francia dal 1982 una quota uguale per tutti è compresa nelle polizze. Per i favorevoli rende i rimborsi certi, per i contrari è una tassa sulla casa con un altro nome.",
    rischio: "Chi non può pagare la polizza resta senza aiuto.", assi: { e: 6, u: 1 }, costo: 0.5, mesi: 12, effetti: { territorio: 5, casa: -2, fiducia: -1 }, gruppi: { ipr: 2, imp: 1, pen: -4, aut: -2, pre: -2 }, poteri: { patrimoni: 6, bruxelles: 2 }, pre: [paese(48)] }),
  L("primianni", "lavoro", 2, "I primi anni di lavoro quasi senza tasse", {
    cosa: "Fino a 35 anni l’Irpef è ridotta e sale un po’ alla volta.",
    spiega: "Il Portogallo ha una misura simile dal 2020 e nel 2025 l’ha allargata a chi ha fino a 35 anni, per dieci anni di lavoro. Serve a non far partire i giovani. Gli economisti sono divisi: chi guadagna poco paga già poche tasse, quindi l’aiuto va soprattutto a chi ha uno stipendio alto, e tra chi emigra pesano anche carriera e affitti.",
    rischio: "A 36 anni lo stipendio cala da un mese all’altro.", assi: { e: 5, s: 1 }, costo: 4, mesi: 6, effetti: { giovani: 7, salari: 2, nascite: 1 }, gruppi: { gio: 7, ipr: 2, imp: 1, pen: -3, pub: -1 }, poteri: { imprese: 3, sindacati: -2 }, pre: [spread(140)] }),
  L("apprendisti", "scuola", 2, "Metà scuola, metà mestiere", {
    cosa: "Dai sedici anni si può finire la scuola con un contratto di apprendistato in azienda.",
    spiega: "In Germania, Austria e Svizzera moltissimi ragazzi imparano così, e la disoccupazione giovanile è tra le più basse d’Europa. In Italia esiste sulla carta dal 2015, con pochi iscritti. Funziona se l’azienda insegna davvero. Chi critica teme lavoro mal pagato e scelte definitive fatte troppo presto, spesso dai figli di chi ha meno.",
    rischio: "Ragazzi usati come manodopera, infortuni compresi.", assi: { e: 3, s: 3 }, costo: 1.2, mesi: 20, effetti: { giovani: 6, industria: 3, scuola: -1 }, crescita: 0.03, gruppi: { aut: 4, ipr: 4, ope: 2, gio: -1, pub: -2 }, poteri: { imprese: 6, sindacati: -3, movimenti: -4 }, pre: [accordo("imprese", 45), uffici(45)] }),
  L("bottega", "lavoro", 1, "Prestito d’onore per aprire bottega", {
    cosa: "Fino a centomila euro, metà a fondo perduto, a chi apre un’attività prima dei quarant’anni.",
    spiega: "Dal 2017 «Resto al Sud» finanzia così chi apre un’impresa nelle regioni meridionali. Artigiani e commercianti anziani chiudono senza trovare a chi lasciare il mestiere. Molte attività nuove però non superano i primi anni: per questo contano l’accompagnamento e un consulente, non solo l’assegno.",
    rischio: "Negozi aperti con l’aiuto e chiusi quando finisce.", assi: { e: 3, s: 2 }, costo: 1.1, mesi: 10, effetti: { giovani: 4, sud: 4, industria: 1 }, gruppi: { gio: 4, aut: 4, pre: 1, pub: -1, imp: -1 }, poteri: { imprese: 2, regioni: 1 }, pre: [spread(180)] }),
  L("zonaunica", "sud", 2, "Sud zona economica speciale, un solo permesso", {
    cosa: "Un’autorizzazione sola e un credito d’imposta stabile per chi investe nel Mezzogiorno.",
    spiega: "Dal 2024 le otto regioni del Sud sono una sola zona economica speciale, prima c’erano tante aree attorno ai porti; nel 2025 si sono aggiunte Marche e Umbria. L’autorizzazione unica è piaciuta alle imprese, mentre il credito d’imposta è stato finanziato per pochi anni alla volta. Renderlo stabile dà certezza a chi investe. Chi critica dice che senza strade, acqua e scuole gli sconti si fermano ai soliti distretti.",
    rischio: "Bruxelles può contestare gli sconti.", assi: { e: 4, s: 1 }, costo: 2.4, mesi: 14, effetti: { sud: 8, industria: 3, territorio: -2 }, crescita: 0.05, gruppi: { ipr: 5, ope: 3, aut: 2, gio: 1, pub: -2 }, poteri: { imprese: 6, regioni: -2, bruxelles: -2 }, pre: [spread(150), accordo("bruxelles", 46)] }),
  L("caivano", "sud", 1, "Un commissario nelle periferie più difficili", {
    cosa: "Polizia, scuole aperte, palestre e sgomberi decisi da una persona sola, quartiere per quartiere.",
    spiega: "Dopo le violenze del 2023 a Caivano il governo mandò un commissario, più polizia e soldi per scuola e sport, poi estese il metodo ad altri quartieri. Lo stesso decreto rese più facile il carcere per i minori. Per i sostenitori lo Stato è tornato dove mancava. Per i critici le opere restano solo se restano anche insegnanti e assistenti sociali.",
    rischio: "Finita l’attenzione, tutto torna come prima.", assi: { s: 5, e: -1 }, costo: 0.9, mesi: 12, effetti: { sud: 5, sicurezza: 3, giovani: 2 }, gruppi: { pen: 3, ope: 3, pre: 1, gio: -1 }, poteri: { chiesa: 3, regioni: -2, movimenti: -4 }, pre: [spread(190)] }),
  L("conciliare", "giustizia", 2, "Prima il mediatore, poi il giudice", {
    cosa: "Per liti di lavoro, condominio e contratti si passa da un mediatore pagato in parte dallo Stato.",
    spiega: "La mediazione obbligatoria esiste dal 2010 per alcune materie e quando le parti si presentano davvero spesso si trova un accordo. Allargarla toglie cause ai tribunali senza assumere giudici. Gli avvocati temono un passaggio in più da pagare, e chi è più debole può accettare un accordo povero pur di chiudere.",
    rischio: "Per molti sarà solo un modulo in più.", assi: { e: 3, s: 2 }, costo: 0.3, mesi: 10, effetti: { giustizia: 6, industria: 1 }, crescita: 0.03, gruppi: { ipr: 3, aut: 3, imp: 1, pre: -2, ope: -1 }, poteri: { imprese: 3, magistratura: 1, bruxelles: 2, sindacati: -2 }, pre: [uffici(44)] }),
  L("tribunalini", "giustizia", 1, "Riaprire i tribunali di provincia", {
    cosa: "Tornano una trentina di sedi chiuse, con giudici in servizio alcuni giorni la settimana.",
    spiega: "La riforma del 2012 chiuse circa trenta tribunali piccoli e oltre duecento sedi staccate, per risparmiare e avere giudici specializzati. Sindaci e avvocati dicono che la giustizia si è allontanata dai cittadini. Il ministero ha i conti dalla sua: una sede piccola con pochi giudici si blocca appena uno manca.",
    rischio: "Gli stessi giudici divisi tra più palazzi.", assi: { s: 4 }, costo: 0.7, mesi: 16, effetti: { giustizia: 4, territorio: 2, uffici: -2 }, gruppi: { aut: 3, pen: 2, ope: 1, pub: 1, ipr: -1 }, poteri: { regioni: 4, magistratura: -2, bruxelles: -2 }, pre: [uffici(46), spread(190)] }),
  L("minimemille", "lavoro", 2, "Pensioni minime a mille euro", {
    cosa: "Nessuna pensione sotto i mille euro al mese per tredici mesi.",
    spiega: "Nel 2002 il governo Berlusconi portò le minime a un milione di lire, circa 516 euro; mille euro è una promessa di Forza Italia da anni. La versione completa costa molti miliardi e aiuta anche chi ha versato poco e vive in una famiglia ricca. Una versione legata al reddito costa meno, ma non è più per tutti.",
    rischio: "Chi ha versato per una vita prende poco più di chi non l’ha fatto.", assi: { s: 3, e: 1 }, costo: 8, mesi: 5, effetti: { fiducia: 3, sud: 2, giovani: -3 }, gruppi: { pen: 9, pre: 1, gio: -4, imp: -2, ipr: -2 }, poteri: { chiesa: 3, bruxelles: -5, sindacati: 1 }, correnti: { rabbia: -2 }, pre: [spread(130)] }),
];
