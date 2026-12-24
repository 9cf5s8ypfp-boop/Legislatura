/* Riforme aggiunte dopo la prima prova: idee già discusse in Italia o sperimentate altrove, da ogni parte politica. */
import { accordo, base, paese, prima, scheda as L, spread, uffici } from "./formule";
export const NUOVE = [
  /* Economia e lavoro */
  L("irpef3", "conti", 2, "Meno Irpef per il ceto medio", {
    cosa: "Aliquota ridotta tra 28 e 60 mila euro di reddito.",
    spiega: "In Italia chi guadagna più di 35 mila euro lordi è circa un contribuente su sei, ma versa oltre metà dell’Irpef. Dal 2024 le aliquote sono tre. Ridurre quella intermedia costa molto perché la fascia è affollata, e aiuta poco chi guadagna poco.",
    rischio: "I redditi bassi si accorgono di non essere stati invitati.", assi: { e: 3 }, costo: 4.5, mesi: 3, effetti: { salari: 3, industria: 1 }, crescita: 0.07, gruppi: { imp: 6, ipr: 2, pub: 3, pre: -3, ope: -1 }, pre: [spread(160)], contro: ["flattax"] }),
  L("ivasanita", "conti", 1, "Iva zero su pane, latte e pannolini", {
    cosa: "Niente Iva su un paniere di prodotti essenziali.",
    spiega: "Nel 2023 il taglio dell’Iva sui prodotti per l’infanzia finì in parte nei margini dei negozi: i prezzi scesero meno dell’imposta. La Spagna l’ha azzerata sugli alimenti di base durante l’inflazione, con controlli sui prezzi.",
    rischio: "Lo sconto si perde lungo la strada, prima della cassa.", assi: { e: -1 }, costo: 2, mesi: 2, effetti: { salari: 2, nascite: 1 }, gruppi: { pre: 4, pen: 3, ope: 2, ipr: -1 }, poteri: { bruxelles: -3 }, pre: [spread(180)] }),
  L("rendita", "conti", 2, "Stesse tasse su lavoro e rendite finanziarie", {
    cosa: "Dividendi e guadagni di Borsa tassati come gli stipendi.",
    spiega: "Oggi le rendite pagano il 26 per cento, i titoli di Stato il 12,5, mentre un lavoratore dipendente arriva al 43. Chi vuole unificare parla di equità; chi è contrario ricorda che i capitali si spostano con un clic.",
    rischio: "I grandi patrimoni traslocano in una settimana.", assi: { e: -6 }, costo: -3, mesi: 6, effetti: { fiducia: 1, industria: -3 }, gruppi: { ipr: -6, ope: 3, pre: 3, pen: -2 }, poteri: { patrimoni: -11, sindacati: 5 }, pre: [spread(150), accordo("bruxelles", 48)], contro: ["flattax"] }),
  L("scalamobile", "lavoro", 2, "Stipendi agganciati ai prezzi", {
    cosa: "Aumenti automatici quando sale l’inflazione.",
    spiega: "La scala mobile esisteva fino al 1992: proteggeva gli stipendi ma, secondo molti, alimentava l’inflazione. Nel 1985 un referendum sul suo taglio divise la sinistra. In Belgio esiste ancora.",
    rischio: "Prezzi e stipendi si rincorrono.", assi: { e: -6 }, costo: 1.8, mesi: 4, effetti: { salari: 6, industria: -4 }, crescita: -0.03, gruppi: { ope: 7, imp: 4, pub: 3, aut: -5, ipr: -5 }, poteri: { sindacati: 9, imprese: -10, bruxelles: -4 }, pre: [accordo("sindacati", 48), spread(150)] }),
  L("appalti", "lavoro", 1, "Stesso lavoro, stesso stipendio negli appalti", {
    cosa: "Chi lavora in appalto è pagato come chi è assunto dall’azienda principale.",
    spiega: "Nei magazzini e nelle pulizie la stessa mansione può valere 7 o 12 euro l’ora, secondo chi firma il contratto. Una regola simile esisteva fino al 2003 ed è tornata in parte nel 2024.",
    rischio: "Alcune aziende riportano il lavoro in casa, altre lo tagliano.", assi: { e: -5 }, costo: 0.2, mesi: 6, effetti: { salari: 3, giustizia: 1, industria: -2 }, gruppi: { pre: 6, ope: 4, aut: -4, ipr: -3 }, poteri: { sindacati: 6, imprese: -6 }, pre: [uffici(47)] }),
  L("stagisti", "lavoro", 1, "Basta tirocini gratis", {
    cosa: "Vietati gli stage non pagati fuori dagli studi.",
    spiega: "La Francia li ha limitati nel 2014, il Parlamento europeo chiede la stessa regola per tutti. In Italia i tirocini attivati ogni anno sono circa trecentomila e uno su tre non porta a un contratto.",
    rischio: "I piccoli studi smettono di prendere ragazzi.", assi: { e: -4 }, costo: 0.1, mesi: 3, effetti: { giovani: 3, industria: -1 }, gruppi: { gio: 6, aut: -4 }, poteri: { sindacati: 3, imprese: -3 }, pre: [uffici(44)] }),
  L("rientro", "lavoro", 1, "Sconti fiscali a chi torna dall’estero", {
    cosa: "Metà delle tasse per cinque anni a chi rientra con un lavoro qualificato.",
    spiega: "La norma esiste dal 2015 ed è stata ristretta nel 2024 perché costava e attirava anche calciatori. Porta indietro persone preparate, ma chi non è mai partito paga il doppio per lo stesso lavoro.",
    rischio: "Chi è rimasto si sente preso in giro.", assi: { e: 2 }, costo: 0.8, mesi: 8, effetti: { giovani: 3, industria: 1, digitale: 1 }, gruppi: { gio: 2, ipr: 3, imp: -2 }, pre: [spread(180)] }),
  L("bancapubblica", "imprese", 2, "Una banca pubblica per le piccole imprese", {
    cosa: "Prestiti a tassi bassi garantiti dallo Stato, con sportelli nelle province abbandonate dalle banche.",
    spiega: "In dieci anni ha chiuso un terzo degli sportelli bancari italiani e tremila Comuni non ne hanno più. La Germania ha la KfW, la Francia Bpifrance. L’Italia ha avuto l’Iri e il Mediocredito, con successi e clientele.",
    rischio: "I prestiti vanno agli amici degli amici.", assi: { e: -5 }, costo: 1.2, mesi: 18, effetti: { industria: 4, sud: 3, fiducia: -1 }, crescita: 0.05, gruppi: { aut: 5, ipr: -2 }, poteri: { patrimoni: -5, regioni: 3 }, pre: [uffici(52), accordo("bruxelles", 47)] }),
  L("fusioni", "imprese", 1, "Premi alle imprese che si uniscono", {
    cosa: "Sconti fiscali a chi si fonde o entra in una rete di imprese.",
    spiega: "Il 95 per cento delle imprese italiane ha meno di dieci dipendenti: spesso sono ottime ma troppo piccole per esportare o fare ricerca. Le reti d’impresa esistono dal 2009.",
    rischio: "Le fusioni tagliano gli uffici doppi, cioè le persone.", assi: { e: 4 }, costo: 0.6, mesi: 14, effetti: { industria: 4, digitale: 1 }, crescita: 0.06, gruppi: { ipr: 4, imp: -2, aut: 1 }, poteri: { imprese: 5, sindacati: -2 }, pre: [spread(170)] }),
  L("poste", "imprese", 1, "Uffici postali tuttofare nei piccoli paesi", {
    cosa: "Certificati, farmaci e servizi bancari allo sportello postale.",
    spiega: "Il progetto Polis finanziato con fondi europei va già in questa direzione in settemila Comuni. Nei paesi senza banca né farmacia, l’ufficio postale è l’ultimo servizio rimasto.",
    rischio: "Farmacie e tabaccai protestano per la concorrenza.", assi: { e: -2 }, costo: 0.3, mesi: 10, effetti: { uffici: 2, sud: 2, nascite: 1 }, gruppi: { pen: 5, aut: -3 }, poteri: { regioni: 4 }, pre: [uffici(44)] }),
  L("turismotassa", "imprese", 1, "Contributo d’ingresso nelle città d’arte", {
    cosa: "I Comuni possono far pagare chi visita e non dorme in città.",
    spiega: "Venezia lo prova dal 2024 nei giorni di punta: ha incassato qualche milione, ma i visitatori non sono diminuiti in modo netto. L’idea è che chi consuma una città contribuisca a mantenerla.",
    rischio: "Le città diventano un museo con la biglietteria.", assi: { e: -2, a: 2 }, costo: -0.2, mesi: 5, effetti: { casa: 1, territorio: 1 }, gruppi: { aut: -4, pen: 1 }, poteri: { regioni: 4, imprese: -4 }, pre: [accordo("regioni", 44)] }),
  L("spiagge", "imprese", 1, "Gare per spiagge e mercati", {
    cosa: "Concessioni balneari assegnate con gare vere e limiti di durata.",
    spiega: "L’Europa lo chiede dal 2006 con la direttiva Bolkestein e l’Italia rimanda da allora. Lo Stato incassa poco più di cento milioni l’anno da settemila chilometri di costa.",
    rischio: "Le famiglie che gestiscono lidi da generazioni bloccano i porti.", assi: { e: 6, u: 4 }, costo: -0.4, mesi: 12, effetti: { fiducia: 2, territorio: 1 }, gruppi: { aut: -6, gio: 2 }, poteri: { bruxelles: 10, imprese: -2 }, pre: [uffici(48), paese(45)] }),
  /* Sanità e famiglia */
  L("prevenzione", "sanita", 1, "Un controllo gratuito all’anno per tutti", {
    cosa: "Dopo i quarant’anni una visita completa, con invito a casa.",
    spiega: "Gli screening per tumori esistono ma al Sud vi partecipa meno di metà degli invitati. Un euro speso in prevenzione ne fa risparmiare diversi in cure, ma il risparmio arriva dopo anni.",
    rischio: "Più esami, più file, finché non ci sono più medici.", assi: { e: -3 }, costo: 1.3, mesi: 18, effetti: { sanita: 4 }, gruppi: { pen: 4, ope: 2, pub: -1 }, poteri: { regioni: -2 }, pre: [base("sanita", 45), accordo("regioni", 46)] }),
  L("dentista", "sanita", 2, "Dentista e occhiali nel servizio pubblico", {
    cosa: "Cure dentali e lenti pagate dallo Stato sotto una soglia di reddito.",
    spiega: "In Italia il 90 per cento delle cure dentali è pagato di tasca propria: è la prima cura a cui si rinuncia quando mancano i soldi. In Germania le casse mutue ne coprono buona parte.",
    rischio: "Costa più di quanto si dice in campagna elettorale.", assi: { e: -5 }, costo: 3, mesi: 14, effetti: { sanita: 4, salari: 1 }, gruppi: { pre: 6, pen: 4, ope: 3, aut: -4, ipr: -2 }, poteri: { sindacati: 3 }, pre: [spread(150), base("sanita", 46)] }),
  L("farmacie", "sanita", 1, "Ambulatori in farmacia", {
    cosa: "Vaccini, analisi semplici e telemedicina in farmacia.",
    spiega: "Durante la pandemia le farmacie fecero milioni di vaccini e tamponi. Allargare i servizi alleggerisce i pronto soccorso, ma i medici di famiglia temono di perdere un pezzo del loro lavoro.",
    rischio: "I medici parlano di medicina da banco.", assi: { e: 3 }, costo: 0.3, mesi: 6, effetti: { sanita: 2 }, gruppi: { pen: 3, pub: -3 }, poteri: { imprese: 3 }, pre: [accordo("regioni", 44)] }),
  L("libreprof", "sanita", 1, "Stop alle visite a pagamento finché c’è la fila", {
    cosa: "I medici ospedalieri non fanno visite private se le attese superano il limite.",
    spiega: "Oggi in molti ospedali la stessa visita si fa tra otto mesi gratis o dopodomani a pagamento. La legge limita già l’attività privata, ma quasi nessuno controlla.",
    rischio: "I medici più richiesti lasciano l’ospedale.", assi: { e: -6 }, costo: 0.2, mesi: 6, effetti: { sanita: 2, fiducia: 2 }, gruppi: { pub: -5, pre: 5, pen: 4 }, poteri: { sindacati: -2, movimenti: 4 }, pre: [accordo("regioni", 50), uffici(49)], contro: ["privatosan"] }),
  L("badanti", "famiglia", 1, "Detrarre lo stipendio di badanti e babysitter", {
    cosa: "Chi assume in regola scala tutta la spesa dalle tasse.",
    spiega: "Oltre metà dei lavoratori domestici è in nero: più di un milione di persone. La Francia rimborsa metà della spesa e ha fatto emergere quasi tutti.",
    rischio: "Aiuta chi paga abbastanza tasse da poterle detrarre.", assi: { e: 2, s: 1 }, costo: 1.6, mesi: 8, effetti: { nascite: 2, giustizia: 1, salari: 1 }, gruppi: { imp: 4, pen: 4, ipr: 3, pre: -1 }, poteri: { chiesa: 3 }, pre: [spread(170)] }),
  L("affidofam", "famiglia", 1, "Adozioni più brevi, anche per chi è solo", {
    cosa: "Dodici mesi al massimo per dire sì o no; possibilità per i single.",
    spiega: "Oggi servono in media tre o quattro anni. Nel 2025 la Corte costituzionale ha aperto ai single le adozioni internazionali. Chi è contrario teme controlli frettolosi.",
    rischio: "Una parte del mondo cattolico promette battaglia.", assi: { s: -4 }, costo: 0.1, mesi: 10, effetti: { nascite: 2, giustizia: 1 }, gruppi: { gio: 2, imp: 2, pen: -2 }, poteri: { chiesa: -7, movimenti: 4 }, pre: [uffici(47)] }),
  L("casefamiglia", "famiglia", 1, "Mille euro a ogni nuovo nato, ogni anno, fino a diciotto", {
    cosa: "Un conto a nome del bambino, che si apre alla maggiore età.",
    spiega: "L’hanno provato il Regno Unito nel 2005 e alcuni Stati americani. L’idea piace a sinistra perché dà a tutti un punto di partenza, a destra perché premia le nascite.",
    rischio: "Il beneficio arriva tra diciotto anni, il conto subito.", assi: { e: -1, s: 2 }, costo: 2.4, mesi: 12, effetti: { nascite: 3, giovani: 2 }, gruppi: { imp: 3, pre: 3, pen: -2 }, poteri: { chiesa: 4 }, pre: [spread(150)] }),
  /* Scuola e cultura */
  L("telefoniscuola", "scuola", 1, "Scuola senza telefoni, dalla prima all’ultima ora", {
    cosa: "Telefoni negli armadietti fino al diploma.",
    spiega: "Dal 2024 è vietato fino alle medie, dal 2025 anche alle superiori. Una legge lo renderebbe stabile e pagherebbe gli armadietti. Gli studi mostrano effetti positivi, ma piccoli.",
    rischio: "I ragazzi trovano il modo entro il mercoledì.", assi: { s: 3 }, costo: 0.1, mesi: 3, effetti: { scuola: 2, giovani: 1 }, gruppi: { pen: 3, pub: 2, gio: -4 }, poteri: { piattaforme: -4 }, pre: [] }),
  L("estatescuola", "scuola", 2, "Scuole aperte d’estate", {
    cosa: "Attività gratuite a giugno e luglio, meno compiti a casa.",
    spiega: "Le vacanze italiane sono tra le più lunghe d’Europa: per i figli di chi non può pagare centri estivi si perde fino a un mese di apprendimento. Gli edifici però sono caldi e gli insegnanti chiedono chi li paga.",
    rischio: "Trentotto gradi in aula e nessun condizionatore.", assi: { e: -2 }, costo: 1.1, mesi: 10, effetti: { scuola: 3, nascite: 1, salari: 1 }, gruppi: { imp: 5, ope: 3, pub: -4 }, poteri: { imprese: -2, sindacati: -2 }, pre: [base("scuola", 46), uffici(48)] }),
  L("latino", "scuola", 1, "Ritorno ai classici e alla storia nazionale", {
    cosa: "Più ore di storia d’Italia, latino facoltativo alle medie, poesie a memoria.",
    spiega: "Le nuove indicazioni per le scuole pubblicate nel 2025 vanno in questa direzione. Chi le difende parla di radici, chi le critica di nostalgia.",
    rischio: "Gli insegnanti discutono di programmi invece che di stipendi.", assi: { s: 5, u: -2 }, costo: 0.1, mesi: 12, effetti: { scuola: 1, giovani: -1 }, gruppi: { pen: 4, gio: -3 }, poteri: { chiesa: 3 }, correnti: { identita: -2 }, pre: [] }),
  L("bibliocard", "scuola", 1, "Mille biblioteche di quartiere", {
    cosa: "Spazi aperti fino a mezzanotte per studiare, leggere, incontrarsi.",
    spiega: "In Finlandia le biblioteche sono il luogo pubblico più frequentato. In Italia quattro persone su dieci leggono almeno un libro l’anno, al Sud meno di tre.",
    rischio: "Senza personale restano belle stanze chiuse.", assi: { e: -3, s: -1 }, costo: 0.4, mesi: 20, effetti: { scuola: 2, giovani: 2, sicurezza: 1, dialogo: 1 }, gruppi: { gio: 4, pub: 2, aut: -1 }, poteri: { regioni: 3 }, pre: [uffici(47), accordo("regioni", 45)] }),
  L("musicastrada", "scuola", 1, "Sostegno ai cinema e ai teatri di provincia", {
    cosa: "Biglietti a tre euro e meno tasse per le sale sotto i 50 mila abitanti.",
    spiega: "In vent’anni ha chiuso una sala di provincia su tre. Una sala aperta tiene acceso anche il bar di fronte. I fondi al cinema sono stati spesso criticati per come vengono assegnati.",
    rischio: "Fioriscono i film che nessuno vede.", assi: { e: -2 }, costo: 0.3, mesi: 8, effetti: { giovani: 1, dialogo: 1, sud: 1 }, gruppi: { gio: 2, pen: 2, ipr: -1 }, pre: [spread(200)] }),
  /* Sicurezza e giustizia */
  L("bodycam", "sicurezza", 1, "Telecamere sulle divise e numeri sui caschi", {
    cosa: "Ogni intervento di polizia è registrato, ogni agente riconoscibile.",
    spiega: "Quasi tutti i Paesi europei identificano gli agenti in ordine pubblico. Dopo il G8 di Genova del 2001 la Corte europea ha condannato l’Italia. I sindacati di polizia chiedono che le telecamere tutelino anche loro.",
    rischio: "Gli agenti si sentono sorvegliati.", assi: { s: -5 }, costo: 0.2, mesi: 8, effetti: { fiducia: 2, giustizia: 1, sicurezza: -1 }, gruppi: { gio: 4, pub: -2, pen: -2 }, poteri: { movimenti: 6, magistratura: 3 }, pre: [uffici(45)] }),
  L("esercitostrade", "sicurezza", 1, "Esercito fisso nelle stazioni e nelle periferie", {
    cosa: "Diecimila militari di pattuglia in modo permanente.",
    spiega: "L’operazione Strade Sicure esiste dal 2008. Rassicura, dicono i sondaggi; i generali ricordano che un soldato di guardia a una stazione non si addestra.",
    rischio: "I reati si spostano di due strade.", assi: { s: 6, d: 2 }, costo: 0.5, mesi: 2, effetti: { sicurezza: 3, difesa: -2 }, gruppi: { pen: 4, aut: 3, gio: -3 }, poteri: { movimenti: -5 }, pre: [] }),
  L("cyber", "sicurezza", 1, "Una squadra contro le truffe online", {
    cosa: "Duemila specialisti e blocco dei bonifici sospetti entro un’ora.",
    spiega: "Le truffe digitali crescono ogni anno e colpiscono soprattutto gli anziani. Nel Regno Unito le banche devono rimborsare le vittime.",
    rischio: "Qualche bonifico vero resta bloccato di venerdì sera.", assi: { s: 1 }, costo: 0.3, mesi: 9, effetti: { sicurezza: 2, digitale: 2 }, gruppi: { pen: 5, imp: 1 }, poteri: { patrimoni: -3, piattaforme: -3 }, pre: [uffici(48)] }),
  L("beniconfiscati", "giustizia", 1, "Beni confiscati assegnati in sei mesi", {
    cosa: "Case e aziende tolte alle mafie subito a Comuni e cooperative.",
    spiega: "La legge Rognoni-La Torre è del 1982, quella sul riuso sociale del 1996, nata da un milione di firme. Migliaia di immobili però restano vuoti per anni.",
    rischio: "Le aziende confiscate senza clienti falliscono lo stesso.", assi: { e: -2 }, costo: 0.2, mesi: 12, effetti: { giustizia: 2, sud: 3, fiducia: 1 }, gruppi: { gio: 2, pre: 2, aut: -1 }, poteri: { magistratura: 5, chiesa: 3 }, pre: [uffici(49)] }),
  L("carcerilavoro", "giustizia", 1, "Lavoro vero in carcere", {
    cosa: "Sgravi totali alle imprese che assumono detenuti.",
    spiega: "Torna a commettere reati circa il 70 per cento di chi esce senza lavoro, meno del 5 di chi ha lavorato per imprese vere, secondo i dati del Cnel. Oggi lavora per imprese esterne un detenuto su venti.",
    rischio: "Fuori c’è chi un lavoro non lo trova.", assi: { s: -3 }, costo: 0.2, mesi: 14, effetti: { giustizia: 3, sicurezza: 1 }, gruppi: { ope: -2, gio: 1 }, poteri: { chiesa: 4, imprese: 2 }, pre: [uffici(46)] }),
  L("minoriadulti", "giustizia", 1, "Reati gravi: sedicenni processati come adulti", {
    cosa: "Niente sconti di pena per violenza e omicidio dai sedici anni.",
    spiega: "Il processo minorile italiano, del 1988, punta sul recupero ed è studiato all’estero. Dopo il decreto Caivano del 2023 gli istituti minorili si sono riempiti.",
    rischio: "Le celle dei minori sono già piene.", assi: { s: 7 }, costo: 0.2, mesi: 4, effetti: { sicurezza: 2, giovani: -3 }, corte: 0.3, gruppi: { pen: 5, ope: 3, gio: -4 }, poteri: { magistratura: -7, chiesa: -5 }, pre: [paese(50)] }),
  /* Migranti */
  L("italiano", "migranti", 1, "Italiano obbligatorio e gratuito per chi arriva", {
    cosa: "Trecento ore di corso; il permesso si rinnova se si frequenta.",
    spiega: "La Germania offre seicento ore. In Italia i corsi dei centri per adulti hanno liste d’attesa di mesi. Piace a chi chiede integrazione e a chi chiede doveri.",
    rischio: "Mancano aule e insegnanti prima ancora degli alunni.", assi: { s: 1 }, costo: 0.5, mesi: 12, effetti: { migranti: 4, scuola: 1, dialogo: 1 }, gruppi: { pub: 2, ope: 1, aut: -1 }, poteri: { chiesa: 3, regioni: 2 }, pre: [uffici(47)] }),
  L("corridoi", "migranti", 1, "Corridoi umanitari dallo Stato", {
    cosa: "Diecimila persone l’anno in aereo, con visto, scelte dalle Nazioni Unite.",
    spiega: "Dal 2016 la Comunità di Sant’Egidio e le chiese ne hanno portate oltre settemila, a proprie spese. È il contrario di un gommone: si sa chi arriva, quando e dove andrà.",
    rischio: "La destra dirà che si va a prenderli a casa.", assi: { s: -5, u: 2 }, costo: 0.3, mesi: 8, effetti: { migranti: 2 }, gruppi: { gio: 3, ope: -3, aut: -2 }, poteri: { chiesa: 9 }, correnti: { identita: 5 }, pre: [accordo("chiesa", 44)] }),
  L("prioritaita", "migranti", 1, "Case popolari e nidi: prima chi vive qui da dieci anni", {
    cosa: "Punteggio più alto per gli anni di residenza.",
    spiega: "Alcune Regioni ci hanno provato e la Corte costituzionale ha bocciato le soglie troppo alte. Con un punteggio graduale la norma può reggere. Chi la difende parla di chi ha pagato le tasse per anni.",
    rischio: "La Corte potrebbe fermarla di nuovo.", assi: { s: 6, u: -3 }, costo: 0, mesi: 4, effetti: { casa: 1, migranti: -2 }, corte: 0.45, gruppi: { ope: 5, pen: 4, pre: -3, gio: -2 }, poteri: { chiesa: -5, magistratura: -4 }, pre: [paese(48)] }),
  /* Ambiente, energia, territorio */
  L("plastica", "ambiente", 1, "Vuoto a rendere", {
    cosa: "Dieci centesimi per ogni bottiglia riportata in negozio.",
    spiega: "In Germania torna indietro il 98 per cento delle bottiglie. In Italia si faceva fino agli anni Ottanta con il vetro. I supermercati devono comprare le macchine.",
    rischio: "I piccoli negozi non sanno dove metterle.", assi: { a: 5 }, costo: 0.1, mesi: 10, effetti: { territorio: 3 }, gruppi: { gio: 3, aut: -3, pen: 1 }, poteri: { imprese: -4, movimenti: 4 }, pre: [] }),
  L("alberi", "ambiente", 1, "Dieci milioni di alberi in città", {
    cosa: "Viali, scuole e parcheggi ombreggiati entro cinque anni.",
    spiega: "Un quartiere alberato d’estate può essere tre gradi più fresco. Milano e altre città hanno iniziato, ma molti alberi piantati sono morti di sete il primo anno.",
    rischio: "Piantare è facile. Annaffiare no.", assi: { a: 4 }, costo: 0.4, mesi: 30, effetti: { territorio: 3, sanita: 1 }, gruppi: { gio: 3, pen: 2, aut: -2 }, poteri: { regioni: 3, movimenti: 3 }, pre: [accordo("regioni", 44)] }),
  L("caccia", "ambiente", 1, "Più caccia contro cinghiali e lupi", {
    cosa: "Stagione più lunga e aree più ampie.",
    spiega: "I cinghiali in Italia sono forse un milione e mezzo e causano danni per decine di milioni. I cacciatori sono scesi a circa cinquecentomila. Gli ecologi ricordano che la caccia da sola non ha ridotto il numero dei cinghiali.",
    rischio: "Bruxelles apre un’altra procedura.", assi: { a: -6, s: 2 }, costo: 0, mesi: 4, effetti: { territorio: -2, industria: 1 }, gruppi: { aut: 5, pen: 1, gio: -5 }, poteri: { bruxelles: -5, movimenti: -7 }, correnti: { ecologia: 3 }, pre: [] }),
  L("carnesint", "ambiente", 1, "Bollino «fatto a mano, coltivato qui»", {
    cosa: "Etichette obbligatorie sull’origine di tutti gli ingredienti.",
    spiega: "Il falso made in Italy vale decine di miliardi nel mondo. L’Italia ha già etichette per latte, pasta e pomodoro; Bruxelles teme che proteggano i mercati nazionali.",
    rischio: "Le industrie che importano grano fanno ricorso.", assi: { u: -4, a: 1 }, costo: 0.1, mesi: 6, effetti: { industria: 1, territorio: 1 }, gruppi: { aut: 5, pen: 2, ipr: -2 }, poteri: { bruxelles: -5 }, pre: [accordo("imprese", 42)] }),
  L("solaretetti", "energia", 1, "Pannelli obbligatori sui tetti nuovi e sui capannoni", {
    cosa: "Ogni grande edificio produce almeno metà dell’energia che usa.",
    spiega: "I capannoni italiani hanno abbastanza tetto da coprire una buona parte dei consumi industriali, senza togliere un metro ai campi. In Europa l’obbligo arriva comunque entro il 2030.",
    rischio: "Costi in più per chi costruisce adesso.", assi: { a: 6, e: -2 }, costo: 0.3, mesi: 24, effetti: { energia: 4, territorio: 1 }, gruppi: { gio: 3, ipr: -3, aut: -2 }, poteri: { bruxelles: 4, imprese: -4 }, pre: [uffici(47)] }),
  L("benzina", "energia", 1, "Taglio delle accise sulla benzina", {
    cosa: "Venticinque centesimi in meno al litro.",
    spiega: "Tra le accise storiche ci sono quelle per la guerra d’Etiopia e per il Vajont, anche se oggi sono un’unica voce. Il taglio del 2022 costò un miliardo al mese e aiutò di più chi aveva auto grandi.",
    rischio: "Costa ogni giorno, e il giorno in cui finisce è un disastro.", assi: { e: 2, a: -5 }, costo: 5, mesi: 1, effetti: { salari: 2, energia: 1, territorio: -2 }, gruppi: { aut: 7, ope: 5, pre: 2, gio: -1 }, poteri: { bruxelles: -4 }, pre: [spread(140)] }),
  /* Istituzioni */
  L("roma", "istituzioni", 2, "Poteri speciali a Roma capitale", {
    cosa: "Leggi proprie e più soldi per la città.",
    spiega: "Parigi, Londra, Berlino e Madrid hanno statuti speciali. Roma ha un’estensione pari a quella delle altre otto maggiori città italiane messe insieme, e le competenze di un Comune qualsiasi.",
    rischio: "Milano e Napoli chiedono lo stesso.", assi: { s: 1 }, costo: 0.8, mesi: 16, costituzionale: true, effetti: { uffici: 2, territorio: 1 }, gruppi: { pub: 2, ope: -1 }, poteri: { regioni: -6 }, pre: [accordo("regioni", 48)] }),
  L("province", "istituzioni", 2, "Ritorno delle Province elette", {
    cosa: "Si torna a votare per presidente e consiglio provinciale.",
    spiega: "La legge Delrio del 2014 le svuotò in attesa di cancellarle; il referendum del 2016 le salvò. Da allora gestiscono strade e scuole con pochi soldi e senza voto dei cittadini.",
    rischio: "Duemila poltrone in più, dicono i titoli.", assi: { e: -1 }, costo: 0.5, mesi: 14, effetti: { uffici: 3, territorio: 1, fiducia: -2 }, gruppi: { pub: 3, ipr: -2, pen: 1 }, poteri: { regioni: 6 }, pre: [uffici(46)] }),
  L("sorteggio", "istituzioni", 2, "Assemblee di cittadini estratti a sorte", {
    cosa: "Cento persone comuni discutono le leggi più divisive e consegnano un parere al Parlamento.",
    spiega: "In Irlanda un’assemblea così preparò i referendum su matrimonio e aborto. Ad Atene quasi tutte le cariche erano sorteggiate. Il parere non obbliga, ma ignorarlo costa.",
    rischio: "Il Parlamento si sente scavalcato.", assi: { s: -2 }, costo: 0.1, mesi: 12, effetti: { fiducia: 4, dialogo: 4, uffici: -1 }, gruppi: { gio: 3, pen: -1 }, poteri: { quirinale: -2, movimenti: 5, stampa: 2 }, correnti: { rabbia: -3, polar: -2 }, pre: [paese(47)] }),
  L("votoestero", "istituzioni", 1, "Voto elettronico e a distanza", {
    cosa: "Chi studia o lavora lontano vota da dove si trova, anche online.",
    spiega: "Quasi cinque milioni di italiani vivono, studiano o lavorano lontano dal seggio. L’Estonia vota online dal 2005. Gli esperti di sicurezza informatica restano prudenti.",
    rischio: "Un solo sospetto di manomissione, e nessuno crede più al risultato.", assi: { s: -1 }, costo: 0.2, mesi: 18, effetti: { fiducia: 2, giovani: 2, digitale: 2 }, gruppi: { gio: 5, pen: -2 }, pre: [prima("digitalepa"), uffici(50)] }),
  L("limitemandati", "istituzioni", 2, "Due mandati e poi a casa", {
    cosa: "Nessuno può restare in Parlamento più di dieci anni.",
    spiega: "È una regola nata con il Movimento 5 Stelle, che poi l’ha allentata per sé. Porta ricambio, ma anche deputati che imparano il mestiere quando è ora di uscire.",
    rischio: "Metà dei tuoi alleati vota contro il proprio futuro.", assi: { s: -1 }, costo: 0, mesi: 2, costituzionale: true, effetti: { fiducia: 4, uffici: -2 }, gruppi: { gio: 3, ope: 3 }, poteri: { stampa: 3 }, correnti: { rabbia: -5 }, pre: [paese(50)] }),
  L("fondipartiti", "istituzioni", 1, "Ritorno del finanziamento pubblico ai partiti", {
    cosa: "Soldi dello Stato in base ai voti, con bilanci controllati.",
    spiega: "Abolito nel 2013 dopo anni di scandali; oggi resta il due per mille. In quasi tutta Europa esiste. Senza, i partiti dipendono da chi può permettersi di finanziarli.",
    rischio: "È la legge più facile da odiare.", assi: { e: -3 }, costo: 0.2, mesi: 6, effetti: { fiducia: -4, dialogo: 2 }, gruppi: { aut: -4, ope: -3 }, poteri: { patrimoni: -8 }, correnti: { rabbia: 5 }, pre: [paese(46)] }),
  /* Europa e difesa */
  L("esercitoue", "difesa", 3, "Un esercito europeo", {
    cosa: "Reparti comuni, un solo comando, acquisti insieme.",
    spiega: "Il trattato del 1952 lo prevedeva, fu la Francia a bocciarlo nel 1954. I Ventisette spendono molto, ma con sistemi d’arma diversi che spesso non si parlano.",
    rischio: "Chi decide quando sparare?", assi: { u: 9, d: 3 }, costo: 1.5, mesi: 30, effetti: { difesa: 7 }, gruppi: { ipr: 2, ope: -3, gio: -1 }, poteri: { bruxelles: 12, imprese: 3 }, correnti: { identita: 5 }, pre: [accordo("bruxelles", 55), paese(50)], contro: ["sovranita"] }),
  L("sanzioni", "difesa", 1, "Fine delle sanzioni alla Russia", {
    cosa: "L’Italia blocca in Europa il rinnovo e riapre al gas russo.",
    spiega: "Le sanzioni si rinnovano ogni sei mesi all’unanimità: basta un Paese per fermarle. Prima del 2022 il gas russo era il 40 per cento delle importazioni italiane.",
    rischio: "Gli alleati smettono di passarti le informazioni.", assi: { u: -8, d: -5 }, costo: -0.6, mesi: 4, effetti: { energia: 4, industria: 2, difesa: -5 }, gruppi: { aut: 3, ipr: -2, ope: 2 }, poteri: { bruxelles: -16, quirinale: -10, imprese: 2 }, correnti: { pace: -3, polar: 4 }, pre: [paese(50)] }),
  L("ambasciate", "europa", 1, "Uno sportello Italia in ogni capitale africana", {
    cosa: "Scuole tecniche, visti rapidi e uffici per le imprese.",
    spiega: "L’Africa avrà due miliardi e mezzo di abitanti nel 2050. La Turchia ha aperto oltre trenta ambasciate in vent’anni. L’Italia parte da buoni rapporti e pochi uffici.",
    rischio: "I risultati si vedranno quando governerà qualcun altro.", assi: { u: 2, d: -1 }, costo: 0.4, mesi: 30, effetti: { migranti: 3, industria: 2 }, gruppi: { ipr: 3, ope: -1 }, poteri: { chiesa: 4, imprese: 4 }, pre: [uffici(47)] }),
];
