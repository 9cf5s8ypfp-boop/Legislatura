import { accordo, base, paese, prima, scheda as L, spread, uffici } from "./formule";
export const ECONOMIA = [
  /* ---------- Conti e tasse ---------- */
  L("cuneo", "conti", 2, "Taglio del cuneo fiscale", {
    cosa: "Meno contributi in busta paga per chi guadagna fino a 40 mila euro.",
    spiega: "Il cuneo è la differenza tra quanto un’azienda paga e quanto arriva in tasca al lavoratore. In Italia è tra i più alti d’Europa. Ridurlo alza gli stipendi netti senza toccare quelli lordi, ma i contributi mancanti li versa lo Stato: se la copertura non è stabile, ogni autunno bisogna ritrovarla.",
    rischio: "Se i prezzi corrono, l’aumento sparisce in pochi mesi.", assi: { e: 2 }, costo: 9, mesi: 3, effetti: { salari: 6, giovani: 1 }, crescita: 0.08,
    gruppi: { ope: 4, imp: 4, pub: 2, pen: -2, aut: -1 }, poteri: { sindacati: 2, imprese: 3 }, pre: [spread(170)] }),
  L("evasione", "conti", 2, "Incrocio delle banche dati contro l’evasione", {
    cosa: "Conti correnti, fatture e patrimoni letti insieme per scegliere chi controllare.",
    spiega: "Le stime ufficiali indicano per l’Italia un’evasione tra 80 e 100 miliardi l’anno. La fattura elettronica ha ridotto molto quella sull’Iva. Il passo successivo è incrociare i dati finanziari, che lo Stato già possiede ma usa poco per ragioni di riservatezza e di organici.",
    rischio: "Senza personale formato partono accertamenti sbagliati e ricorsi.", assi: { e: -3 }, costo: -7, mesi: 14, effetti: { fiducia: 4, giustizia: 2, industria: -1 },
    gruppi: { aut: -5, ipr: -2, pub: 2, imp: 2, ope: 2 }, poteri: { imprese: -4, magistratura: 2 }, correnti: { rabbia: -1 }, pre: [uffici(50), base("digitale", 40)] }),
  L("condono", "conti", 1, "Definizione agevolata delle cartelle", {
    cosa: "Chi ha debiti con il fisco paga solo una parte, a rate.",
    spiega: "Le rottamazioni fanno incassare subito somme che forse non arriverebbero mai. Il rovescio è l’aspettativa: chi sa che prima o poi arriva una sanatoria ha meno motivi per pagare in tempo. In Italia se ne è approvata una quasi in ogni legislatura.",
    rischio: "Chi paga regolarmente si sente preso in giro.", assi: { e: 3 }, costo: -2, mesi: 2, effetti: { fiducia: -4, giustizia: -3, industria: 1 },
    gruppi: { aut: 5, ipr: 1, pub: -2, imp: -2 }, poteri: { magistratura: -4, bruxelles: -3 }, correnti: { rabbia: 1 }, pre: [] }),
  L("flattax", "conti", 3, "Aliquota unica sui redditi", {
    cosa: "Una sola aliquota del 23% per famiglie e imprese, con una deduzione per i redditi bassi.",
    spiega: "La flat tax promette semplicità e più voglia di lavorare e investire. La Costituzione chiede però un sistema «informato a criteri di progressività», che va garantito con deduzioni. Quasi tutti i Paesi che l’hanno adottata sono economie dell’Est partite da un prelievo più basso del nostro.",
    rischio: "Il gettito perso è enorme: senza coperture i mercati reagiscono in fretta.", assi: { e: 9 }, costo: 38, mesi: 10, effetti: { industria: 5, sanita: -4, fiducia: -2, salari: 3 }, crescita: 0.25, corte: 0.15,
    gruppi: { ipr: 9, aut: 7, imp: 1, pre: -5, ope: -2, pub: -4, pen: -2 }, poteri: { imprese: 6, sindacati: -10, bruxelles: -8, patrimoni: 9 }, correnti: { conflitto: 4, polar: 2 }, pre: [spread(110), uffici(52), paese(50)], contro: ["patrimoniale"] }),
  L("patrimoniale", "conti", 3, "Imposta sui grandi patrimoni", {
    cosa: "Un prelievo annuo dell’1% sopra i 5 milioni di euro, casa di abitazione esclusa.",
    spiega: "La Svizzera e la Norvegia tassano la ricchezza da molto tempo; altri Paesi europei vi hanno rinunciato perché rendeva poco e spingeva i capitali fuori. Funziona se esiste un catasto aggiornato e se gli Stati si scambiano le informazioni.",
    rischio: "I capitali più mobili se ne vanno prima che la legge entri in vigore.", assi: { e: -8 }, costo: -6, mesi: 12, effetti: { dialogo: -2, industria: -4, fiducia: 2, salari: 1 },
    gruppi: { ipr: -9, aut: -3, pen: -1, pre: 4, ope: 3, gio: 3, pub: 3 }, poteri: { imprese: -10, sindacati: 5, patrimoni: -20, movimenti: 6 }, correnti: { rabbia: -3, polar: 4 }, pre: [uffici(54), accordo("bruxelles", 52), paese(54)], contro: ["flattax"] }),
  L("catasto", "conti", 2, "Riforma del catasto", {
    cosa: "Valori degli immobili aggiornati al mercato, a gettito invariato.",
    spiega: "Le rendite catastali si basano su stime che risalgono in gran parte alla fine degli anni Ottanta. Così una casa in centro può risultare meno preziosa di una in periferia. Bruxelles raccomanda da tempo l’aggiornamento; ogni governo che ci ha provato si è fermato per paura del voto.",
    rischio: "Metà dei proprietari scopre che pagherà di più.", assi: { e: -3, u: 3 }, costo: -1, mesi: 24, effetti: { fiducia: 2, casa: 2, uffici: 2 },
    gruppi: { pen: -5, ipr: -3, aut: -3, gio: 3, pre: 2 }, poteri: { bruxelles: 6, regioni: 2, patrimoni: -5 }, pre: [uffici(50), paese(48), accordo("regioni", 48)] }),
  L("spending", "conti", 2, "Revisione della spesa ministero per ministero", {
    cosa: "Ogni voce di bilancio riparte da zero: chi la vuole deve giustificarla.",
    spiega: "Il bilancio a base zero nasce nelle aziende americane degli anni Settanta. Nello Stato serve a trovare le spese che nessuno guarda più. In Italia ci hanno provato diversi commissari: le loro proposte sono state applicate in parte, perché ogni taglio ha un destinatario che protesta.",
    rischio: "Se si taglia in fretta si taglia dove è più facile, non dove serve.", assi: { e: 5 }, costo: -8, mesi: 12, effetti: { uffici: -3, sanita: -2, scuola: -1 },
    gruppi: { pub: -7, aut: 3, ipr: 3 }, poteri: { sindacati: -6, bruxelles: 5 }, pre: [uffici(48), accordo("regioni", 45)] }),
  L("webtax", "conti", 1, "Imposta sui profitti delle piattaforme", {
    cosa: "Chi vende pubblicità e servizi digitali in Italia paga qui, anche se ha sede altrove.",
    spiega: "Le grandi piattaforme spostano i ricavi dove si paga meno. L’Italia applica dal 2020 un’imposta sui servizi digitali; alzarla porta gettito ma irrita Washington, che la considera una barriera alle proprie aziende e ha minacciato dazi in risposta.",
    rischio: "Gli Stati Uniti possono rispondere con nuovi dazi.", assi: { e: -3, u: 2 }, costo: -1.5, mesi: 6, effetti: { digitale: 3, fiducia: 2, industria: -2 },
    gruppi: { aut: 2, gio: 1, ipr: -2 }, poteri: { stampa: 3, bruxelles: 1, piattaforme: -11 }, correnti: { tecno: -2 }, pre: [accordo("bruxelles", 50)] }),
  /* ---------- Lavoro ---------- */
  L("salmin", "lavoro", 2, "Salario minimo legale", {
    cosa: "Nessuna ora di lavoro sotto i 9 euro lordi, aggiornati ogni anno.",
    spiega: "In gran parte dell’Unione europea esiste un minimo di legge. L’Italia si affida ai contratti collettivi, che coprono quasi tutti ma a volte con paghe molto basse. Chi è contrario teme che il minimo diventi un massimo; chi è favorevole guarda a colf, vigilanza, ristorazione.",
    rischio: "Nelle zone deboli una parte del lavoro può finire in nero.", assi: { e: -5 }, costo: 0.6, mesi: 6, effetti: { salari: 7, sud: -1, industria: -2, dialogo: 1 },
    gruppi: { pre: 6, ope: 3, gio: 3, aut: -5, ipr: -3 }, poteri: { sindacati: 3, imprese: -6, movimenti: 3 }, correnti: { conflitto: -4 }, pre: [accordo("sindacati", 50), accordo("imprese", 46)] }),
  L("contratti", "lavoro", 2, "Stop ai contratti a termine senza motivo", {
    cosa: "Ogni contratto a tempo deve indicare una ragione concreta.",
    spiega: "Le causali obbligano l’azienda a spiegare perché non assume in modo stabile. Dal 2015 le regole sono cambiate più volte in direzioni opposte: meno vincoli e più assunzioni a termine, poi più vincoli e contratti più brevi. Conta anche l’economia: quando cresce, i contratti stabili aumentano comunque.",
    rischio: "Le imprese possono non rinnovare chi oggi lavora.", assi: { e: -6 }, costo: 0, mesi: 5, effetti: { giovani: 4, salari: 3, industria: -4 }, crescita: -0.05,
    gruppi: { pre: 4, gio: 4, ope: 2, ipr: -5, aut: -4 }, poteri: { sindacati: 6, imprese: -7, patrimoni: -3 }, correnti: { conflitto: -4 }, pre: [accordo("imprese", 48), base("industria", 46)], contro: ["flessibile"] }),
  L("flessibile", "lavoro", 2, "Contratto unico con tutele crescenti", {
    cosa: "Un solo contratto: all’inizio si interrompe facilmente, poi le protezioni aumentano.",
    spiega: "L’idea è superare la divisione tra chi è molto protetto e chi non lo è affatto. Si ispira alla «flessicurezza» danese, che però accompagna i licenziamenti facili con sussidi alti e formazione vera. Senza questa seconda gamba resta solo la prima.",
    rischio: "Se mancano formazione e sussidi, aumenta soltanto l’insicurezza.", assi: { e: 6 }, costo: 1.5, mesi: 8, effetti: { industria: 5, giovani: 2, dialogo: -3, salari: -2 }, crescita: 0.12,
    gruppi: { ipr: 6, aut: 4, gio: 1, ope: -5, pub: -1 }, poteri: { imprese: 6, sindacati: -9, patrimoni: 3 }, correnti: { conflitto: 5 }, pre: [accordo("sindacati", 48), prima("formazione")], contro: ["contratti"] }),
  L("formazione", "lavoro", 2, "Diritto alla formazione pagata", {
    cosa: "Cento ore l’anno per imparare un mestiere nuovo, a carico di Stato e imprese.",
    spiega: "Con tecnologie che cambiano in fretta, formarsi una sola volta nella vita non basta. In Italia partecipano a corsi meno adulti della media europea, soprattutto tra chi ne avrebbe più bisogno. Il punto debole sono i corsi inutili, fatti solo per incassare il contributo.",
    rischio: "Senza controlli fioriscono i corsi fantasma.", assi: { e: -2 }, costo: 3, mesi: 12, effetti: { giovani: 3, industria: 3, salari: 2, digitale: 2 }, crescita: 0.08,
    gruppi: { ope: 2, pre: 3, gio: 2, imp: 1 }, poteri: { sindacati: 4, imprese: 2 }, pre: [uffici(48), accordo("regioni", 47)] }),
  L("quattrogiorni", "lavoro", 3, "Settimana di quattro giorni", {
    cosa: "Trentadue ore a parità di paga, partendo dalle aziende sopra i cento dipendenti.",
    spiega: "Le sperimentazioni fatte in diversi Paesi raccontano meno stress e produzione quasi invariata, ma riguardano soprattutto uffici e aziende volontarie. In fabbrica, in corsia o in negozio servono più turni e più persone: lì il costo è reale.",
    rischio: "Dove i turni non si possono comprimere, salgono i prezzi.", assi: { e: -7, s: -2 }, costo: 5, mesi: 14, effetti: { salari: 4, nascite: 4, giovani: 5, industria: -7, sanita: -3 }, crescita: -0.18,
    gruppi: { ope: 4, imp: 5, gio: 5, aut: -6, ipr: -7, pen: -2 }, poteri: { sindacati: 6, imprese: -11 }, correnti: { conflitto: -2 }, pre: [accordo("imprese", 52), base("industria", 52), paese(54)] }),
  L("sicurlavoro", "lavoro", 1, "Più ispettori nei cantieri", {
    cosa: "Cinquemila ispettori in più e stop immediato a chi viola le regole.",
    spiega: "In Italia muoiono sul lavoro circa mille persone ogni anno, contando anche gli incidenti nel tragitto. I controlli raggiungono una piccola parte delle aziende. Assumere ispettori richiede concorsi e formazione: gli effetti arrivano dopo mesi.",
    rischio: "Senza concorsi rapidi gli ispettori restano sulla carta.", assi: { e: -2 }, costo: 0.5, mesi: 12, effetti: { salari: 1, giustizia: 2, fiducia: 2, industria: -1 },
    gruppi: { ope: 5, pre: 2, aut: -2 }, poteri: { sindacati: 5, imprese: -2 }, pre: [uffici(47)] }),
  L("pensioni64", "lavoro", 2, "Uscita anticipata a 64 anni", {
    cosa: "Pensione a 64 anni con 38 di contributi, senza penalità.",
    spiega: "Ogni anticipo costa due volte: più pensioni pagate e meno contributi versati. L’Italia spende per le pensioni oltre il 15% del Pil, tra i valori più alti al mondo, e la popolazione invecchia. In cambio chi fa lavori pesanti smette prima e si liberano dei posti, anche se non uno per ciascuno.",
    rischio: "Spread e Bruxelles reagiscono subito; i giovani pagheranno il conto.", assi: { e: -4, u: -4 }, costo: 9, mesi: 4, effetti: { giovani: -2, sanita: -3, scuola: -2, salari: 1 }, crescita: -0.08,
    gruppi: { ope: 6, pub: 5, pen: 3, gio: -4, ipr: -2 }, poteri: { sindacati: 6, bruxelles: -8, imprese: -3 }, pre: [spread(120)], contro: ["pensioni69"] }),
  L("pensioni69", "lavoro", 3, "Età di pensione legata alla speranza di vita, senza deroghe", {
    cosa: "Fine di quote e finestre: si lascia il lavoro tutti alla stessa età, che sale con la vita media.",
    spiega: "Con sempre meno lavoratori per ogni pensionato, i conti reggono solo lavorando più a lungo o versando di più. La riforma del 2011 legò l’età alla speranza di vita; da allora quasi ogni governo ha aggiunto eccezioni. Toglierle fa risparmiare molto, ma non tutti i mestieri si reggono a 68 anni.",
    rischio: "Piazze piene e alleati in fuga, prima ancora dei risparmi.", assi: { e: 6, u: 3 }, costo: -9, mesi: 18, effetti: { fiducia: -3, dialogo: -3, giovani: 1 },
    gruppi: { ope: -8, pen: -3, pub: -5, imp: -3, ipr: 3 }, poteri: { sindacati: -14, bruxelles: 9, imprese: 3, patrimoni: 3 }, correnti: { conflitto: 9, rabbia: 6 }, pre: [accordo("sindacati", 50), paese(46)], contro: ["pensioni64"] }),
  L("redditobase", "lavoro", 3, "Reddito di base per tutti", {
    cosa: "Cinquecento euro al mese a ogni adulto, senza condizioni.",
    spiega: "È un’antica idea che piace a sinistra come liberazione dal bisogno e a certi liberali come Stato più semplice. La Finlandia l’ha provata nel 2017-2018 su duemila disoccupati: più benessere, pochi effetti sul lavoro. Per tutti costerebbe più della sanità, a meno di cancellare altri aiuti.",
    rischio: "Il conto può travolgere i conti pubblici in pochi mesi.", assi: { e: -9 }, costo: 120, mesi: 10, effetti: { salari: 10, dialogo: 3, giovani: 3, industria: -5, sud: 6 }, crescita: -0.1,
    gruppi: { pre: 9, gio: 5, ope: 1, aut: -4, ipr: -8 }, poteri: { imprese: -10, bruxelles: -12, sindacati: 1, patrimoni: -8 }, correnti: { rabbia: -4, conflitto: -4 }, pre: [spread(80), uffici(58), paese(56), prima("patrimoniale")] }),
  /* ---------- Imprese ---------- */
  L("innovazione", "imprese", 2, "Credito d’imposta per macchine e ricerca", {
    cosa: "Chi investe in tecnologia paga meno tasse per tre anni.",
    spiega: "Gli incentivi automatici sono semplici: chi investe ottiene lo sconto. Proprio per questo il costo può sfuggire di mano, come è già successo con altri crediti d’imposta. Funzionano meglio quando le regole restano uguali per diversi anni.",
    rischio: "Molti incassano per investimenti che avrebbero fatto comunque.", assi: { e: 3 }, costo: 5, mesi: 8, effetti: { industria: 6, digitale: 4, territorio: -1 }, crescita: 0.15,
    gruppi: { ipr: 6, aut: 1, ope: 1, pub: -1 }, poteri: { imprese: 6 }, pre: [uffici(45), spread(180)] }),
  L("concorrenza", "imprese", 2, "Legge annuale sulla concorrenza", {
    cosa: "Gare per spiagge, taxi, farmacie e servizi locali.",
    spiega: "Dove pochi hanno licenze protette, i prezzi sono più alti e il servizio è scarso. Bruxelles chiede da anni gare per le concessioni balneari. Ogni categoria toccata è piccola ma compatta, mentre i vantaggi sono divisi tra milioni di consumatori che non se ne accorgono.",
    rischio: "Blocchi stradali e pressioni sugli alleati, categoria per categoria.", assi: { e: 7, u: 4 }, costo: -0.5, mesi: 10, effetti: { industria: 3, giovani: 2, energia: 1, dialogo: -2 }, crescita: 0.12,
    gruppi: { aut: -7, imp: 2, gio: 3, ipr: 2 }, poteri: { bruxelles: 8, imprese: 1, regioni: -4 }, pre: [paese(50), accordo("regioni", 47)] }),
  L("nazionalizza", "imprese", 3, "Ritorno dello Stato nelle industrie strategiche", {
    cosa: "Acciaio, reti e telecomunicazioni sotto controllo pubblico.",
    spiega: "L’Iri, nato nel 1933, arrivò a controllare gran parte dell’industria italiana e guidò il miracolo economico; negli anni Ottanta accumulò perdite enormi e fu poi smantellato. La differenza la fecero l’autonomia dei dirigenti e l’invadenza dei partiti.",
    rischio: "Se le nomine seguono i partiti, le perdite finiscono nel debito.", assi: { e: -8, u: -4 }, costo: 6, mesi: 20, effetti: { industria: 5, energia: 3, sud: 3, uffici: -3 }, corte: 0.05,
    gruppi: { ope: 5, pub: 2, ipr: -7, aut: -2 }, poteri: { sindacati: 6, imprese: -9, bruxelles: -9, patrimoni: -11 }, pre: [uffici(54), accordo("bruxelles", 54), spread(130)], contro: ["privatizza"] }),
  L("privatizza", "imprese", 2, "Vendita di quote delle aziende pubbliche", {
    cosa: "Poste, ferrovie ed energia: lo Stato scende sotto la metà.",
    spiega: "Negli anni Novanta l’Italia fece una delle più grandi campagne di privatizzazione d’Europa e ridusse il debito, ma alcuni monopoli passarono semplicemente da pubblici a privati. Si incassa una volta sola e si rinuncia ai dividendi futuri.",
    rischio: "Senza un regolatore forte restano gli stessi disservizi, con prezzi più alti.", assi: { e: 7, u: 1 }, costo: -4, mesi: 9, effetti: { industria: 2, energia: -2, fiducia: -2, sud: -2 },
    gruppi: { ipr: 5, ope: -3, pub: -3, pen: -2 }, poteri: { imprese: 5, sindacati: -7, bruxelles: 3, patrimoni: 8 }, correnti: { conflitto: 2 }, pre: [spread(190), uffici(48)], contro: ["nazionalizza"] }),
  L("artigiani", "imprese", 1, "Meno adempimenti per chi ha pochi dipendenti", {
    cosa: "Una sola dichiarazione l’anno sotto i dieci addetti.",
    spiega: "Oltre nove imprese italiane su dieci hanno meno di dieci dipendenti. Per loro la burocrazia pesa in proporzione molto più che per le grandi. Semplificare costa poco, ma riduce anche le informazioni che servono a scovare chi evade.",
    rischio: "Meno moduli può voler dire anche meno controlli.", assi: { e: 3 }, costo: 0.3, mesi: 7, effetti: { uffici: 3, industria: 2, giustizia: -2 },
    gruppi: { aut: 6, ipr: 1, pub: -1 }, poteri: { imprese: 4, sindacati: -2 }, pre: [uffici(46)] }),
  L("dazidifesa", "imprese", 2, "Preferenza ai prodotti nazionali negli appalti", {
    cosa: "Metà degli acquisti pubblici riservata a chi produce in Italia.",
    spiega: "Gli Stati Uniti hanno una legge simile dal 1933. Nel mercato unico europeo invece non si può preferire un fornitore perché nazionale: rischieremmo sanzioni e le stesse porte chiuse per le nostre aziende, che vivono di esportazioni.",
    rischio: "Procedura d’infrazione quasi certa e ritorsioni.", assi: { e: -2, u: -7 }, costo: 2, mesi: 8, effetti: { industria: 4, energia: -1, uffici: -2 },
    gruppi: { ope: 4, aut: 3, ipr: -2 }, poteri: { bruxelles: -11, imprese: -2, sindacati: 2 }, pre: [accordo("bruxelles", 56)] }),
  /* ---------- Digitale ---------- */
  L("algoritmi", "digitale", 2, "Diritti di chi lavora per un’app", {
    cosa: "Chi è guidato da un algoritmo è un dipendente, salvo prova contraria.",
    spiega: "Una direttiva europea del 2024 chiede agli Stati di rovesciare l’onere della prova: tocca alla piattaforma dimostrare che il rider è davvero autonomo. I tribunali italiani sono arrivati a conclusioni simili caso per caso. Le piattaforme avvertono che lavoreranno meno persone.",
    rischio: "Qualche piattaforma può lasciare le città più piccole.", assi: { e: -4, u: 2 }, costo: 0.2, mesi: 7, effetti: { salari: 3, digitale: 4, giovani: 2, industria: -1 },
    gruppi: { pre: 4, gio: 3, ope: 1, aut: -1, ipr: -2 }, poteri: { sindacati: 5, imprese: -3, bruxelles: 4, piattaforme: -8 }, correnti: { tecno: -2 }, pre: [accordo("sindacati", 47)] }),
  L("cloud", "digitale", 3, "Infrastruttura digitale pubblica europea", {
    cosa: "Dati dello Stato e intelligenza artificiale su server controllati in Europa.",
    spiega: "Oggi gran parte dei servizi di nuvola usati in Europa appartiene a tre aziende americane. Una legge degli Stati Uniti del 2018 permette in certi casi alle loro autorità di chiedere dati anche se conservati all’estero. Costruire un’alternativa costa molto e per anni funzionerà un po’ peggio.",
    rischio: "Un progetto troppo ambizioso senza partner diventa un cantiere infinito.", assi: { e: -3, u: 6, d: 1 }, costo: 4, mesi: 26, effetti: { digitale: 12, uffici: 4, industria: 3, difesa: 2 }, crescita: 0.08,
    gruppi: { gio: 2, pub: 2, ipr: 1 }, poteri: { bruxelles: 7, imprese: 1, piattaforme: -10 }, correnti: { tecno: -3 }, pre: [uffici(52), accordo("bruxelles", 55), base("scuola", 48)] }),
  L("sociminori", "digitale", 1, "Niente social prima dei quindici anni", {
    cosa: "Verifica dell’età obbligatoria per chi apre un profilo.",
    spiega: "L’Australia ha introdotto dal dicembre 2025 il divieto sotto i 16 anni; altri Paesi stanno seguendo. Gli studi collegano l’uso intenso dei social ad ansia e sonno peggiore, ma discutono su quanto sia causa e quanto sintomo. Il nodo pratico è controllare l’età senza schedare tutti.",
    rischio: "I ragazzi aggirano il divieto in pochi giorni.", assi: { s: 3, e: -1 }, costo: 0.1, mesi: 6, effetti: { digitale: 2, scuola: 2, dialogo: 2, giovani: -1 },
    gruppi: { pen: 3, imp: 3, gio: -4 }, poteri: { stampa: 1, bruxelles: 1, piattaforme: -7, chiesa: 3 }, correnti: { polar: -2 }, pre: [base("digitale", 42)] }),
  L("iaregole", "digitale", 2, "Contributo sull’automazione", {
    cosa: "Chi sostituisce lavoratori con macchine e programmi versa per la loro riqualificazione.",
    spiega: "È la versione moderna della «tassa sui robot». Chi la propone vuole che i guadagni della tecnologia siano divisi; chi la critica teme di punire proprio chi innova. Il problema tecnico è misurare quante persone sostituisce davvero un programma.",
    rischio: "Gli investimenti si spostano dove il contributo non c’è.", assi: { e: -6 }, costo: -2.5, mesi: 10, effetti: { digitale: 3, salari: 3, industria: -5, giovani: 1 }, crescita: -0.07,
    gruppi: { imp: 4, ope: 3, pre: 2, ipr: -6, aut: -1 }, poteri: { sindacati: 6, imprese: -8, piattaforme: -8 }, correnti: { tecno: -4, conflitto: -2 }, pre: [uffici(50), accordo("imprese", 48)] }),
  L("editoria", "digitale", 1, "Sostegno pubblico al giornalismo locale", {
    cosa: "Fondi alle redazioni che coprono i territori, con regole uguali per tutti.",
    spiega: "Dove chiudono i giornali locali i cittadini votano meno e gli amministratori vengono controllati di meno: lo mostrano diversi studi americani. Il sostegno pubblico può salvare le redazioni, oppure renderle dipendenti da chi paga.",
    rischio: "Se decide il ministro, diventa uno strumento di pressione.", assi: { e: -2 }, costo: 0.3, mesi: 6, effetti: { dialogo: 4, fiducia: 2, digitale: 1 },
    gruppi: { pub: 1, pen: 1, aut: -1 }, poteri: { stampa: 9, patrimoni: -2 }, correnti: { polar: -2 }, pre: [base("dialogo", 38)] }),
];
