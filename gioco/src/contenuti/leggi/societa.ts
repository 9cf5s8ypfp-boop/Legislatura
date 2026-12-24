import { accordo, base, paese, prima, scheda as L, spread, uffici } from "./formule";
export const SOCIETA = [
  /* ---------- Sanità ---------- */
  L("medici", "sanita", 2, "Piano straordinario di assunzioni in ospedale", {
    cosa: "Trentamila tra medici e infermieri in tre anni, con stipendi più alti nei reparti scoperti.",
    spiega: "I posti si possono finanziare, ma le persone vanno trovate: per formare uno specialista servono circa undici anni e molti infermieri scelgono l’estero. Per questo l’aumento degli stipendi e quello dei posti a medicina vanno insieme, e i risultati arrivano lentamente.",
    rischio: "I concorsi vanno deserti dove il bisogno è maggiore.", assi: { e: -4 }, costo: 5, mesi: 20, effetti: { sanita: 9, fiducia: 2 },
    gruppi: { pen: 5, pub: 4, ope: 2 }, poteri: { sindacati: 4, regioni: 4 }, pre: [accordo("regioni", 47), base("scuola", 46)] }),
  L("casecomunita", "sanita", 2, "Medici di famiglia nelle case di comunità", {
    cosa: "Ambulatori aperti dodici ore al giorno, con medici di base dipendenti dello Stato.",
    spiega: "Il Pnrr ha finanziato oltre mille case di comunità. Gli edifici ci sono in parte, il personale meno. Oggi i medici di famiglia sono professionisti convenzionati: farne dei dipendenti garantirebbe gli orari, ma molti preferiscono andare in pensione che cambiare contratto.",
    rischio: "Se i medici se ne vanno, i pazienti restano senza nessuno.", assi: { e: -5 }, costo: 3, mesi: 18, effetti: { sanita: 8, territorio: 0, fiducia: 2 },
    gruppi: { pen: 4, ope: 2, imp: 1, aut: -2 }, poteri: { regioni: -1, sindacati: 1 }, pre: [uffici(49), accordo("regioni", 50)] }),
  L("privatosan", "sanita", 2, "Visite nel privato pagate dallo Stato", {
    cosa: "Se l’attesa supera i tempi di legge, si va in una clinica privata senza pagare.",
    spiega: "Una norma del 1998 lo prevede già, ma pochi la conoscono e poche aziende la applicano. Riduce le code in fretta. Se però il privato paga meglio, i medici lasciano gli ospedali e nel tempo le liste pubbliche si allungano di nuovo.",
    rischio: "Nel medio periodo svuota i reparti pubblici.", assi: { e: 5 }, costo: 3.5, mesi: 5, effetti: { sanita: 5, uffici: -1, sud: -2 }, subito: { sanita: 3 },
    gruppi: { pen: 4, imp: 3, aut: 2, pub: -4, pre: 1 }, poteri: { imprese: 4, sindacati: -4, regioni: 2 }, pre: [accordo("regioni", 46)] }),
  L("salutementale", "sanita", 1, "Psicologo di base", {
    cosa: "Un ciclo di sedute gratuite su richiesta del medico di famiglia.",
    spiega: "Alcune Regioni lo hanno già introdotto. La domanda è altissima tra i giovani: il bonus psicologo riceve ogni anno molte più richieste dei fondi disponibili. La cura precoce costa meno di quella tardiva, ma il risparmio si vede dopo anni.",
    rischio: "Senza fondi adeguati nasce un’altra lista d’attesa.", assi: { e: -2, s: -2 }, costo: 0.8, mesi: 9, effetti: { sanita: 3, giovani: 3, scuola: 1 },
    gruppi: { gio: 5, imp: 2, pub: 1 }, poteri: { regioni: 1 }, pre: [accordo("regioni", 45), uffici(44)] }),
  L("ssnstato", "sanita", 3, "Sanità di nuovo allo Stato", {
    cosa: "Fine dei venti sistemi regionali: un solo servizio sanitario, stesse regole ovunque.",
    spiega: "Dal 2001 la salute è materia condivisa: lo Stato fissa i livelli di assistenza, le Regioni organizzano. Le differenze sono grandi e ogni anno centinaia di migliaia di persone si curano lontano da casa. Accentrare toglie ai territori più della metà dei loro bilanci.",
    rischio: "Per due anni nessuno sa chi decide.", assi: { e: -3, s: 2 }, costo: 2, mesi: 30, effetti: { sanita: 8, sud: 8, uffici: -4, fiducia: 2 }, subito: { sanita: -4 }, costituzionale: true,
    gruppi: { pen: 2, pub: 1, pre: 2 }, poteri: { regioni: -18, sindacati: 2 }, pre: [uffici(56), accordo("regioni", 50), paese(52)] }),
  L("finevita", "diritti", 2, "Legge sul fine vita", {
    cosa: "Regole e tempi certi per chi chiede aiuto a morire, secondo i criteri della Corte.",
    spiega: "Nel 2019 la Corte costituzionale ha stabilito che in alcune condizioni non è punibile chi aiuta un malato a morire, e ha chiesto più volte una legge. Finora hanno deciso tribunali e singole Regioni. Il punto più discusso è il ruolo del servizio sanitario pubblico.",
    rischio: "Divide i partiti al loro interno: il voto è di coscienza.", assi: { s: -7 }, costo: 0, mesi: 4, effetti: { giustizia: 3, dialogo: -2, fiducia: 1 },
    gruppi: { gio: 3, imp: 2, pub: 2, pen: -1 }, poteri: { magistratura: 5, quirinale: 2, chiesa: -11, movimenti: 4 }, correnti: { diritti: -4, polar: 2 }, pre: [paese(52), base("dialogo", 40)] }),
  /* ---------- Scuola ---------- */
  L("tempopieno", "scuola", 2, "Tempo pieno in tutte le primarie", {
    cosa: "Quaranta ore con mensa anche al Sud, dove oggi sono rare.",
    spiega: "In molte città del Nord il tempo pieno è la regola, in gran parte del Mezzogiorno è l’eccezione. Un bambino del Sud può perdere in cinque anni l’equivalente di un anno di scuola. Servono insegnanti ma soprattutto mense: senza edifici la legge non parte.",
    rischio: "Senza mense i Comuni non possono applicarla.", assi: { e: -4, s: -1 }, costo: 3, mesi: 24, effetti: { scuola: 7, sud: 6, nascite: 3, salari: 1 },
    gruppi: { ope: 3, pre: 3, pub: 3, imp: 2 }, poteri: { sindacati: 4, regioni: 2 }, pre: [accordo("regioni", 47), base("sud", 40)] }),
  L("merito", "scuola", 2, "Stipendi più alti agli insegnanti migliori", {
    cosa: "Una carriera con tre livelli e aumenti legati alla valutazione.",
    spiega: "Oggi un docente italiano guadagna in base all’anzianità. Molti Paesi premiano anche ruoli e competenze. Le difficoltà sono due: chi valuta, e il rischio che nelle scuole si smetta di collaborare. Dove ha funzionato, la valutazione era discussa prima con chi la riceveva.",
    rischio: "Senza accordo i sindacati bloccano gli scrutini.", assi: { e: 4, s: 2 }, costo: 1.8, mesi: 14, effetti: { scuola: 6, dialogo: -1 },
    gruppi: { pub: -4, imp: 3, aut: 2, ipr: 2 }, poteri: { sindacati: -7, imprese: 2 }, correnti: { conflitto: 2 }, pre: [accordo("sindacati", 50), uffici(48)] }),
  L("universita", "scuola", 2, "Università gratuita sotto i 40 mila euro di reddito", {
    cosa: "Niente tasse e borse di studio garantite a chi ne ha diritto.",
    spiega: "In Italia si laurea circa un giovane su tre, meno della media europea. Le tasse sono solo una parte del costo: l’affitto pesa di più. Per questo la misura rende poco senza alloggi per studenti.",
    rischio: "Atenei affollati se non arrivano anche docenti e aule.", assi: { e: -5 }, costo: 1.6, mesi: 8, effetti: { scuola: 5, giovani: 5, sud: 2, industria: 1 },
    gruppi: { gio: 6, pre: 2, imp: 1, aut: -1 }, poteri: { regioni: 1, movimenti: 6 }, correnti: { conflitto: -1 }, pre: [base("casa", 43), uffici(45)] }),
  L("istitutitec", "scuola", 1, "Rilancio degli istituti tecnici", {
    cosa: "Quattro anni più due di specializzazione, con laboratori condivisi con le aziende.",
    spiega: "Le imprese faticano a trovare tecnici, mentre molti diplomati non trovano un lavoro adatto. Gli Its, le scuole di specializzazione dopo il diploma, hanno tassi di occupazione molto alti ma pochi iscritti. Chi è critico teme una scuola di serie B decisa a quattordici anni.",
    rischio: "Dove non ci sono aziende, il laboratorio resta vuoto.", assi: { e: 4, s: 1 }, costo: 0.7, mesi: 16, effetti: { scuola: 3, industria: 4, giovani: 3, sud: -1 },
    gruppi: { ope: 3, ipr: 4, gio: 1, pub: -1 }, poteri: { imprese: 6, sindacati: -2 }, pre: [accordo("imprese", 49)] }),
  L("educaz", "scuola", 1, "Educazione affettiva in tutte le scuole", {
    cosa: "Un’ora a settimana dalle medie, con esperti formati.",
    spiega: "È obbligatoria nella maggior parte dei Paesi dell’Unione europea; in Italia è lasciata alle singole scuole, con il consenso delle famiglie. Chi la sostiene la collega alla prevenzione della violenza sulle donne; chi si oppone rivendica il ruolo dei genitori.",
    rischio: "Lo scontro sui programmi può durare più della legge.", assi: { s: -6 }, costo: 0.2, mesi: 10, effetti: { scuola: 2, sicurezza: 2, dialogo: -3 },
    gruppi: { gio: 3, pub: 2, pen: -2, ope: -1 }, poteri: { chiesa: -5, movimenti: 5 }, correnti: { diritti: -3, identita: 3, polar: 2 }, pre: [paese(50), base("dialogo", 41)] }),
  L("ricerca", "scuola", 2, "Un punto di Pil per la ricerca pubblica", {
    cosa: "Dottorati, laboratori e concorsi regolari ogni anno.",
    spiega: "L’Italia investe in ricerca circa l’1,3-1,4% del Pil contando i privati, contro oltre il 2% della media europea. I ricercatori italiani vincono molti fondi europei, ma spesso li spendono all’estero. Gli effetti sull’economia arrivano dopo anni, quando chi ha votato la legge non governa più.",
    rischio: "Il merito va ad altri: i frutti maturano dopo le elezioni.", assi: { e: -2, u: 3 }, costo: 6, mesi: 36, effetti: { scuola: 7, giovani: 6, digitale: 5, industria: 3 }, crescita: 0.2,
    gruppi: { gio: 3, pub: 3, ipr: 2, aut: -1 }, poteri: { bruxelles: 4, imprese: 2 }, pre: [spread(150), uffici(48)] }),
  /* ---------- Casa ---------- */
  L("casepop", "casa", 3, "Piano per duecentomila case popolari", {
    cosa: "Costruzioni nuove e recupero di quelle vuote, affitti legati al reddito.",
    spiega: "Il piano Ina-Casa, dal 1949 al 1963, costruì circa 350 mila alloggi in quattordici anni e diede lavoro a migliaia di disoccupati. Oggi in Italia le case popolari sono poche rispetto a Francia o Austria. Servono aree, progetti e Comuni capaci di gestire i cantieri.",
    rischio: "Senza uffici tecnici i cantieri si fermano al primo ricorso.", assi: { e: -7, a: -1 }, costo: 8, mesi: 40, effetti: { casa: 13, sud: 3, salari: 2, territorio: -2, giovani: 2 }, crescita: 0.12,
    gruppi: { pre: 7, gio: 4, ope: 4, ipr: -2, aut: 1 }, poteri: { regioni: 5, sindacati: 4, imprese: 2, movimenti: 6 }, correnti: { conflitto: -3, rabbia: -2 }, pre: [uffici(54), accordo("regioni", 52), spread(150)] }),
  L("affittibrevi", "casa", 1, "Limite agli affitti turistici", {
    cosa: "I Comuni possono fissare un tetto di notti e di appartamenti.",
    spiega: "Nei centri storici una parte crescente delle case va ai turisti. Barcellona ha annunciato lo stop alle licenze entro il 2028. Il limite riporta alcune case sul mercato, ma non tutte: molti proprietari preferiscono vendere o tenerle vuote.",
    rischio: "Una parte degli affitti finisce in nero.", assi: { e: -4 }, costo: 0.1, mesi: 6, effetti: { casa: 4, industria: -1, giovani: 1 },
    gruppi: { gio: 4, pre: 2, aut: -5, ipr: -2 }, poteri: { regioni: 3, imprese: -3, movimenti: 5, piattaforme: -6 }, correnti: { conflitto: -1 }, pre: [accordo("regioni", 46)], contro: ["affittoveloce"] }),
  L("affittoveloce", "casa", 1, "Sfratti rapidi e garanzia per i proprietari", {
    cosa: "Decisione del giudice in sessanta giorni e fondo che copre i mesi non pagati.",
    spiega: "Molti tengono la casa vuota per paura di non essere pagati. Tempi certi possono far tornare alloggi sul mercato. Il fondo serve a non scaricare tutto sugli inquilini in difficoltà: se è vuoto, resta solo lo sfratto.",
    rischio: "Aumentano le famiglie senza alternativa.", assi: { e: 5, s: 2 }, costo: 0.4, mesi: 6, effetti: { casa: 4, dialogo: -2, sicurezza: -1, giustizia: 1 },
    gruppi: { aut: 3, ipr: 3, pen: 2, pre: -6, gio: -1 }, poteri: { imprese: 3, sindacati: -4, movimenti: -7 }, correnti: { conflitto: 4 }, pre: [base("giustizia", 45), accordo("magistratura", 46)], contro: ["affittibrevi"] }),
  L("mutui", "casa", 1, "Garanzia pubblica sui mutui degli under 36", {
    cosa: "Lo Stato garantisce fino all’80% del prestito.",
    spiega: "Aiuta chi ha uno stipendio ma non i risparmi per l’anticipo. Il rischio è noto: se le case restano le stesse e più persone possono comprarle, i prezzi salgono e una parte dell’aiuto finisce ai venditori.",
    rischio: "Spinge in su i prezzi dove le case mancano.", assi: { e: 1 }, costo: 0.8, mesi: 4, effetti: { casa: 2, giovani: 4, nascite: 1 }, gruppi: { gio: 5, imp: 2, ipr: 1, pre: -2 }, poteri: { imprese: 2 }, pre: [spread(160)] }),
  L("ristruttura", "casa", 2, "Nuovo bonus edilizio, mirato e con tetto", {
    cosa: "Contributo per isolare le case dei redditi medio-bassi, con fondi limitati ogni anno.",
    spiega: "Il Superbonus del 110% ha rinnovato una piccola parte degli edifici con un costo ben oltre i cento miliardi. La lezione: senza un tetto e senza che chi ristruttura paghi una quota, i prezzi esplodono. Un bonus con limite di spesa evita la valanga ma scontenta chi resta fuori.",
    rischio: "I fondi finiscono in una mattina.", assi: { a: 5, e: -1 }, costo: 4, mesi: 12, effetti: { casa: 3, energia: 4, territorio: 2 }, crescita: 0.08,
    gruppi: { aut: 4, ope: 2, imp: 2, pen: 1 }, poteri: { imprese: 4, bruxelles: 3 }, pre: [uffici(48), spread(160)] }),
  /* ---------- Famiglia ---------- */
  L("nidi", "famiglia", 2, "Nidi gratuiti per tutti", {
    cosa: "Un posto al nido per un bambino su due, senza retta.",
    spiega: "L’obiettivo europeo è 45 posti ogni cento bambini; in Italia siamo intorno al 30, con forti differenze tra Nord e Sud. Dove i nidi ci sono lavorano più madri. Costruirli è la parte facile: ogni anno poi vanno pagate le educatrici.",
    rischio: "I Comuni poveri aprono il nido e non riescono a tenerlo.", assi: { e: -4, s: -2 }, costo: 3.5, mesi: 22, effetti: { nascite: 7, salari: 2, scuola: 2, sud: 2 }, crescita: 0.06,
    gruppi: { gio: 4, imp: 4, pre: 2, pen: -1 }, poteri: { regioni: 3, sindacati: 2, movimenti: 2 }, correnti: { diritti: -2 }, pre: [accordo("regioni", 48), uffici(47)] }),
  L("quoziente", "famiglia", 2, "Tasse in base al numero dei figli", {
    cosa: "Il reddito si divide per i componenti della famiglia prima di calcolare l’imposta.",
    spiega: "La Francia usa il quoziente familiare dal 1945. Aiuta soprattutto le famiglie numerose con redditi medi e alti, mentre chi guadagna poco paga già poche tasse. Può anche scoraggiare il lavoro del secondo coniuge, di solito la donna.",
    rischio: "Chi ha più bisogno riceve meno degli altri.", assi: { s: 5, e: 2 }, costo: 6, mesi: 8, effetti: { nascite: 6, salari: 1, fiducia: 1, dialogo: -1 },
    gruppi: { imp: 4, aut: 3, ipr: 2, pre: -3, gio: -1 }, poteri: { sindacati: -2, chiesa: 6 }, correnti: { diritti: 1 }, pre: [spread(150), uffici(45)] }),
  L("congedi", "famiglia", 1, "Congedo di paternità di tre mesi", {
    cosa: "Pagato al 100% e non trasferibile alla madre.",
    spiega: "In Spagna madri e padri hanno congedi uguali e pagati per intero. Se il congedo può essere ceduto, di solito lo usa solo la madre: per questo si parla di mesi «non trasferibili». Per le piccole aziende sostituire una persona per tre mesi non è semplice.",
    rischio: "Le imprese minuscole faticano a coprire i turni.", assi: { s: -4, e: -3 }, costo: 1.7, mesi: 6, effetti: { nascite: 4, salari: 1, industria: -1, dialogo: 1 },
    gruppi: { gio: 4, imp: 3, aut: -3, ipr: -2 }, poteri: { sindacati: 3, imprese: -4, movimenti: 3 }, correnti: { diritti: -3 }, pre: [accordo("imprese", 46)] }),
  L("poverta", "famiglia", 2, "Reddito contro la povertà per tutte le famiglie", {
    cosa: "Un aiuto a chi è sotto la soglia, anche senza figli o anziani in casa.",
    spiega: "In Italia oltre due milioni di famiglie vivono in povertà assoluta. Quasi tutti i Paesi europei hanno un reddito minimo universale. Il reddito di cittadinanza lo introdusse nel 2019, fu sostituito nel 2024 da un aiuto più selettivo. Il dibattito resta su controlli e inserimento al lavoro.",
    rischio: "Truffe e centri per l’impiego impreparati possono affondarla.", assi: { e: -6 }, costo: 6, mesi: 7, effetti: { salari: 4, sud: 5, sicurezza: 1, industria: -2, dialogo: -1 },
    gruppi: { pre: 9, pen: 1, gio: 2, aut: -5, ipr: -3 }, poteri: { sindacati: 4, imprese: -4, regioni: 2, chiesa: 6 }, correnti: { rabbia: -3, conflitto: -3 }, pre: [uffici(49), spread(150)] }),
  L("anziani", "famiglia", 2, "Assegno unico per chi non è autosufficiente", {
    cosa: "Fino a mille euro al mese per pagare una badante regolare.",
    spiega: "Gli anziani non autosufficienti sono circa quattro milioni e spesso se ne occupano le figlie, che lasciano il lavoro. Una legge delega del 2023 ha avviato la riforma con risorse limitate. Legare l’assegno a un contratto regolare aiuta a far emergere il lavoro nero.",
    rischio: "Le badanti regolari disponibili sono poche.", assi: { e: -4, s: 2 }, costo: 6, mesi: 10, effetti: { sanita: 4, salari: 2, nascite: 1, migranti: 1 },
    gruppi: { pen: 7, imp: 2, gio: -1, aut: -1 }, poteri: { sindacati: 4, regioni: 2, chiesa: 5 }, pre: [spread(150), uffici(47)] }),
  /* ---------- Diritti ---------- */
  L("matrimonio", "diritti", 2, "Matrimonio uguale per tutti", {
    cosa: "Le coppie dello stesso sesso possono sposarsi e adottare.",
    spiega: "Dal 2016 l’Italia riconosce le unioni civili. Il matrimonio egualitario esiste in gran parte dell’Europa occidentale. Secondo la Corte costituzionale la scelta spetta al Parlamento. Il punto più controverso resta il riconoscimento dei figli.",
    rischio: "Può spaccare la maggioranza più di una manovra.", assi: { s: -9 }, costo: 0, mesi: 3, effetti: { giustizia: 2, giovani: 3, dialogo: -4 },
    gruppi: { gio: 5, pub: 2, imp: 1, pen: -4, ope: -2 }, poteri: { bruxelles: 2, chiesa: -12, movimenti: 8 }, correnti: { diritti: -5, identita: 5, polar: 4 }, pre: [paese(54), base("dialogo", 42)] }),
  L("cittadinanza", "diritti", 2, "Cittadinanza a chi studia in Italia", {
    cosa: "Dopo dieci anni di scuola o cinque di residenza regolare.",
    spiega: "La legge attuale è del 1992 e chiede dieci anni di residenza. Nel giugno 2025 un referendum per scendere a cinque non ha raggiunto il quorum. In Italia vivono centinaia di migliaia di ragazzi nati o cresciuti qui che diventano cittadini solo da adulti.",
    rischio: "L’opposizione ne farà il tema della prossima campagna.", assi: { s: -7, u: 2 }, costo: 0, mesi: 4, effetti: { giovani: 3, scuola: 2, migranti: 3, dialogo: -4 },
    gruppi: { gio: 4, pub: 3, ope: -4, pen: -3, aut: -3 }, poteri: { magistratura: 2, chiesa: 6, movimenti: 7 }, correnti: { identita: 6, diritti: -4, polar: 3 }, pre: [paese(52), base("migranti", 47)] }),
  L("cannabis", "diritti", 1, "Cannabis legale e tassata", {
    cosa: "Vendita in negozi autorizzati, coltivazione controllata dallo Stato.",
    spiega: "Il Canada l’ha legalizzata nel 2018, la Germania ne ha permesso il possesso e la coltivazione personale nel 2024. Si tolgono affari alle mafie e si incassano imposte; resta aperta la questione della salute dei più giovani e del mercato nero, che non sparisce del tutto.",
    rischio: "Se il prezzo legale è alto, il mercato nero resta.", assi: { s: -6, e: 1 }, costo: -1.5, mesi: 9, effetti: { giustizia: 3, sicurezza: 1, sanita: -1, dialogo: -2 },
    gruppi: { gio: 5, pen: -5, ope: -1, imp: 1 }, poteri: { magistratura: 3, stampa: 1, chiesa: -6, movimenti: 4 }, correnti: { polar: 1 }, pre: [paese(50)] }),
  L("parita", "diritti", 1, "Stipendi trasparenti in azienda", {
    cosa: "Sopra i cinquanta addetti si pubblicano le paghe medie di uomini e donne.",
    spiega: "Una direttiva europea del 2023 obbliga gli Stati a introdurre la trasparenza salariale. Quando i numeri sono visibili i divari si riducono, soprattutto perché le aziende vogliono evitare una cattiva reputazione.",
    rischio: "Molto lavoro per gli uffici del personale, effetti lenti.", assi: { e: -3, s: -3, u: 1 }, costo: 0, mesi: 8, effetti: { salari: 3, fiducia: 1, industria: -1 },
    gruppi: { imp: 3, gio: 2, pub: 1, ipr: -3 }, poteri: { sindacati: 3, imprese: -4, bruxelles: 4 }, pre: [accordo("imprese", 45)] }),
  L("aborto", "diritti", 1, "Medici non obiettori garantiti in ogni provincia", {
    cosa: "Concorsi riservati dove il servizio non è assicurato.",
    spiega: "La legge 194 del 1978 permette l’obiezione di coscienza, ma obbliga gli ospedali a garantire il servizio. Oltre sei ginecologi su dieci sono obiettori e in alcune zone bisogna spostarsi. Il conflitto è tra due diritti: quello della donna e quello del medico.",
    rischio: "Ricorsi e uno scontro molto acceso.", assi: { s: -6 }, costo: 0.1, mesi: 8, effetti: { sanita: 2, dialogo: -3, giustizia: 1 }, corte: 0.1,
    gruppi: { gio: 3, pub: 1, imp: 1, pen: -2 }, poteri: { regioni: -4, chiesa: -9, movimenti: 7 }, correnti: { diritti: -3, polar: 2 }, pre: [accordo("regioni", 48)], contro: ["vita"] }),
  L("vita", "diritti", 1, "Fondo per chi sceglie di non abortire", {
    cosa: "Assegno per cinque anni e presenza delle associazioni nei consultori.",
    spiega: "La stessa legge 194 chiede di rimuovere le cause economiche che portano all’aborto. L’assegno va in quella direzione. La presenza di associazioni contrarie all’aborto nei consultori è invece contestata, perché può diventare una pressione.",
    rischio: "Proteste nelle università e davanti ai consultori.", assi: { s: 7 }, costo: 0.6, mesi: 6, effetti: { nascite: 2, dialogo: -3, sanita: -1 },
    gruppi: { pen: 3, aut: 1, gio: -5, pub: -2 }, poteri: { sindacati: -2, chiesa: 9, movimenti: -9 }, correnti: { diritti: 6, polar: 3 }, pre: [paese(48)], contro: ["aborto"] }),
];
