import { accordo, base, paese, prima, scheda as L, spread, uffici } from "./formule";
import { SISTEMI } from "../../motore/elezioni";
import type { Legge } from "../../motore/tipi";
export const STATO = [
  /* ---------- Sicurezza ---------- */
  L("agenti", "sicurezza", 2, "Ventimila agenti in più", {
    cosa: "Assunzioni in polizia, carabinieri e polizia locale, soprattutto per le strade.",
    spiega: "L’Italia ha già più agenti per abitante di molti Paesi europei, ma un’età media alta e molti impiegati negli uffici. Più pattuglie visibili riducono soprattutto la paura; sui reati conta di più dove e quando vengono mandate.",
    rischio: "Se finiscono dietro le scrivanie non cambia nulla.", assi: { s: 5 }, costo: 1.6, mesi: 18, effetti: { sicurezza: 7, fiducia: 1 },
    gruppi: { pen: 5, aut: 3, ope: 2, gio: -1 }, poteri: { regioni: 3 }, pre: [uffici(46)] }),
  L("decretosic", "sicurezza", 2, "Pene più alte per i reati di strada", {
    cosa: "Carcere più facile per furti, blocchi stradali e occupazioni.",
    spiega: "Aumentare le pene è rapido e non costa sul momento. La ricerca indica che a scoraggiare è soprattutto la probabilità di essere scoperti, non la durata della condanna. Le carceri italiane ospitano già molte più persone dei posti disponibili.",
    rischio: "Le carceri scoppiano e la Corte può cancellare alcune norme.", assi: { s: 8 }, costo: 0.4, mesi: 3, effetti: { sicurezza: 4, giustizia: -5, dialogo: -3 }, corte: 0.22,
    gruppi: { pen: 4, aut: 3, ope: 3, gio: -4, pub: -1 }, poteri: { magistratura: -8, sindacati: -3, movimenti: -10 }, correnti: { conflitto: 3, polar: 3, identita: -2 }, pre: [base("giustizia", 48), accordo("magistratura", 47)], contro: ["alternative"] }),
  L("quartieri", "sicurezza", 2, "Presìdi nei quartieri difficili", {
    cosa: "Scuola aperta la sera, educatori, luci, polizia di quartiere: tutto insieme.",
    spiega: "Il decreto Caivano del 2023 ha unito cantieri e controlli in un solo quartiere, con effetti visibili ma difficili da ripetere ovunque. Le esperienze più solide, come quella di Glasgow contro le bande, hanno trattato la violenza come un problema di salute pubblica, per anni.",
    rischio: "Quando finiscono i fondi, il quartiere torna com’era.", assi: { e: -3, s: 1 }, costo: 1.5, mesi: 26, effetti: { sicurezza: 6, scuola: 3, sud: 3, fiducia: 2 },
    gruppi: { ope: 3, pre: 3, pen: 2 }, poteri: { regioni: 5, magistratura: 2, chiesa: 5 }, correnti: { rabbia: -2 }, pre: [accordo("regioni", 50), uffici(50)] }),
  L("telecamere", "sicurezza", 1, "Riconoscimento facciale nelle stazioni", {
    cosa: "Telecamere collegate alle banche dati della polizia.",
    spiega: "Il regolamento europeo sull’intelligenza artificiale vieta quasi sempre il riconoscimento in tempo reale nei luoghi pubblici, con eccezioni per reati gravi. Può aiutare a trovare ricercati; sbaglia di più con alcune etnie e cambia il modo in cui ci si sente osservati.",
    rischio: "Garante e Bruxelles possono bloccarlo.", assi: { s: 6, u: -2 }, costo: 0.3, mesi: 8, effetti: { sicurezza: 3, digitale: -2, giustizia: -1 }, corte: 0.2,
    gruppi: { pen: 3, aut: 2, gio: -3 }, poteri: { bruxelles: -5, magistratura: -2, piattaforme: 4, movimenti: -4 }, correnti: { tecno: 2 }, pre: [accordo("bruxelles", 53), base("digitale", 45)] }),
  /* ---------- Giustizia ---------- */
  L("processi", "giustizia", 2, "Diecimila assunzioni nei tribunali", {
    cosa: "Cancellieri, giudici e l’ufficio del processo reso stabile.",
    spiega: "In Italia una causa civile arriva alla sentenza definitiva in diversi anni, tra i tempi più lunghi d’Europa. L’ufficio del processo, finanziato dal Pnrr con contratti a termine, ha ridotto gli arretrati. Senza stabilizzazioni quel lavoro si perde.",
    rischio: "Le sedi meno ambite restano scoperte.", assi: { e: -2 }, costo: 0.9, mesi: 20, effetti: { giustizia: 8, industria: 2, fiducia: 2 }, crescita: 0.05,
    gruppi: { ipr: 3, pub: 3, imp: 1 }, poteri: { magistratura: 8, bruxelles: 3, imprese: 2 }, pre: [uffici(47)] }),
  L("alternative", "giustizia", 2, "Meno carcere, più pene alternative", {
    cosa: "Lavoro utile e domiciliari controllati per pene sotto i quattro anni.",
    spiega: "La Costituzione dice che le pene devono tendere alla rieducazione. Chi sconta misure alternative torna a delinquere meno di chi esce dal carcere, anche perché i giudici scelgono i casi più adatti. Servono però operatori sociali e controlli.",
    rischio: "Un solo reato grave commesso da un beneficiario può travolgere tutto.", assi: { s: -6 }, costo: 0.5, mesi: 14, effetti: { giustizia: 7, sicurezza: -2, dialogo: -1 },
    gruppi: { pen: -5, ope: -3, aut: -2, gio: 2, pub: 2 }, poteri: { magistratura: 6, quirinale: 3, bruxelles: 2, chiesa: 6 }, correnti: { identita: 2 }, pre: [accordo("magistratura", 48), uffici(48), paese(48)], contro: ["decretosic"] }),
  L("carriere", "giustizia", 3, "Separazione delle carriere", {
    cosa: "Giudici e pubblici ministeri con concorsi e organi di governo distinti.",
    spiega: "Chi la sostiene vuole un giudice ugualmente distante da accusa e difesa; chi si oppone teme un pubblico ministero più debole di fronte alla politica. Una riforma di questo tipo, approvata dal Parlamento nel 2025, è stata sottoposta a referendum nel marzo 2026 e respinta dagli elettori.",
    rischio: "Riproporla dopo un no nelle urne costa molta credibilità.", assi: { e: 3, s: 4 }, costo: 0.1, mesi: 16, effetti: { giustizia: 1, dialogo: -4, industria: 1 }, costituzionale: true,
    gruppi: { ipr: 3, aut: 2, pub: -3, gio: -1 }, poteri: { magistratura: -16, quirinale: -4 }, pre: [accordo("magistratura", 46), paese(54)] }),
  L("anticorr", "giustizia", 1, "Registro pubblico delle lobby", {
    cosa: "Ogni incontro tra politici e portatori d’interessi va pubblicato.",
    spiega: "Il Parlamento italiano ne discute da decenni senza una legge completa. Le istituzioni europee hanno un registro comune. Non elimina le pressioni, le rende visibili. La difficoltà è definire chi è un lobbista: un sindacato, un’associazione, una grande azienda?",
    rischio: "Troppi vincoli e gli incontri si spostano al ristorante.", assi: { e: -1, s: -1 }, costo: 0, mesi: 6, effetti: { giustizia: 3, fiducia: 5, uffici: -1 },
    gruppi: { imp: 2, pub: 2, gio: 2, ipr: -3 }, poteri: { magistratura: 4, imprese: -4, stampa: 4, patrimoni: -4, movimenti: 3 }, correnti: { rabbia: -4 }, pre: [paese(47)] }),
  /* ---------- Immigrazione ---------- */
  L("flussi", "migranti", 2, "Ingressi regolari per lavoro", {
    cosa: "Permesso a chi trova un impiego, con sponsor e corsi di lingua prima della partenza.",
    spiega: "Il sistema delle quote esiste dal 1998: le domande superano di molto i posti e solo una parte finisce in un contratto. Imprese, agricoltura e famiglie chiedono lavoratori. Canali legali più larghi tolgono clienti ai trafficanti, se le pratiche sono veloci.",
    rischio: "Con uffici lenti diventa un mercato dei permessi.", assi: { s: -4, e: 2, u: 2 }, costo: 0.3, mesi: 12, effetti: { migranti: 6, industria: 3, nascite: 1, dialogo: -2 }, crescita: 0.08,
    gruppi: { ipr: 5, aut: 2, ope: -4, pen: -1, pre: -2 }, poteri: { imprese: 6, bruxelles: 2, sindacati: 1, chiesa: 4 }, correnti: { identita: 3 }, pre: [uffici(50), accordo("imprese", 47)], contro: ["blocco"] }),
  L("blocco", "migranti", 2, "Procedure di frontiera e centri all’estero", {
    cosa: "Le domande d’asilo di chi arriva da Paesi sicuri si esaminano fuori dall’Italia.",
    spiega: "I centri in Albania, aperti nel 2024, sono rimasti a lungo quasi vuoti perché i giudici non hanno convalidato i trattenimenti. Dal giugno 2026 si applicano nuove regole europee sull’asilo, che rendono più ampie le procedure di frontiera. Restano aperti i costi e i ricorsi.",
    rischio: "Un’altra serie di sentenze può svuotare i centri.", assi: { s: 8, u: -3 }, costo: 0.9, mesi: 9, effetti: { migranti: 5, giustizia: -2, dialogo: -4, fiducia: -1 }, corte: 0.2,
    gruppi: { ope: 4, pen: 4, aut: 4, gio: -4, pub: -2 }, poteri: { magistratura: -8, bruxelles: -4, chiesa: -8, movimenti: -8 }, correnti: { polar: 3, identita: -3, diritti: 2 }, pre: [accordo("bruxelles", 54), accordo("magistratura", 46)], contro: ["flussi", "accoglienza"] }),
  L("accoglienza", "migranti", 2, "Accoglienza diffusa e obbligatoria per tutti i Comuni", {
    cosa: "Piccoli gruppi ovunque invece dei grandi centri, con lingua e lavoro.",
    spiega: "I progetti gestiti dai Comuni con piccoli numeri ottengono risultati migliori dei grandi centri, dove le persone restano ferme per mesi. Oggi però la partecipazione è volontaria e molti sindaci rifiutano: renderla obbligatoria distribuisce il peso e anche le proteste.",
    rischio: "Un sindaco contrario può bloccare un’intera provincia.", assi: { s: -6, e: -2 }, costo: 1.2, mesi: 14, effetti: { migranti: 7, sicurezza: 2, dialogo: -2, sud: 1 },
    gruppi: { gio: 3, pub: 2, ope: -4, pen: -3, aut: -3 }, poteri: { regioni: -7, bruxelles: 4, magistratura: 2, chiesa: 9, movimenti: 4 }, correnti: { identita: 5 }, pre: [accordo("regioni", 52), uffici(50), paese(48)], contro: ["blocco"] }),
  L("rimpatri", "migranti", 1, "Accordi di rimpatrio con i Paesi d’origine", {
    cosa: "Aiuti e visti in cambio di riammissioni.",
    spiega: "In Europa viene rimpatriato circa uno straniero irregolare su cinque tra quelli con ordine di lasciare il territorio. Il motivo principale è che molti Paesi non riconoscono i propri cittadini. Gli accordi funzionano se offrono qualcosa in cambio; possono però dare potere a governi discutibili.",
    rischio: "Si dipende da chi può riaprire le partenze quando vuole.", assi: { s: 4, u: 1 }, costo: 0.8, mesi: 12, effetti: { migranti: 4, sicurezza: 1, giustizia: -1 },
    gruppi: { ope: 3, pen: 3, aut: 2, gio: -1 }, poteri: { bruxelles: 2, chiesa: -3 }, correnti: { identita: -3 }, pre: [accordo("bruxelles", 50), base("difesa", 44)] }),
  /* ---------- Ambiente ---------- */
  L("dissesto", "ambiente", 2, "Piano decennale contro frane e alluvioni", {
    cosa: "Fondi certi ogni anno e un solo responsabile per ogni bacino.",
    spiega: "Oltre nove Comuni italiani su dieci hanno zone a rischio di frana, alluvione o erosione. Si spende molto più per riparare che per prevenire. La prevenzione ha un difetto politico: se funziona, non succede nulla e nessuno se ne accorge.",
    rischio: "Fondi stanziati e non spesi, come in passato.", assi: { a: 5, e: -2 }, costo: 3, mesi: 32, effetti: { territorio: 12, sud: 2, industria: 1 }, crescita: 0.05,
    gruppi: { pen: 2, aut: 1, ope: 2 }, poteri: { regioni: 5, bruxelles: 2 }, correnti: { ecologia: -3 }, pre: [uffici(51), accordo("regioni", 49)] }),
  L("suolo", "ambiente", 2, "Consumo di suolo zero", {
    cosa: "Si costruisce solo dove è già costruito.",
    spiega: "In Italia si coprono di cemento circa due metri quadrati al secondo. Un terreno impermeabile non assorbe la pioggia e rende peggiori le alluvioni. Se però non si recuperano edifici esistenti, meno terreni significano case più care.",
    rischio: "Senza recupero dell’esistente salgono i prezzi delle case.", assi: { a: 8, e: -4 }, costo: 0.2, mesi: 12, effetti: { territorio: 7, casa: -4, industria: -2 },
    gruppi: { gio: 3, aut: -3, ipr: -4, pub: 1 }, poteri: { imprese: -6, regioni: -3, bruxelles: 3, movimenti: 5, patrimoni: -5 }, correnti: { ecologia: -4 }, pre: [accordo("regioni", 49), base("casa", 42)] }),
  L("acqua", "ambiente", 2, "Rete idrica nazionale", {
    cosa: "Un piano unico per tubi, invasi e riuso delle acque depurate.",
    spiega: "La rete italiana perde oltre il 40% dell’acqua immessa. Gestori piccoli e tariffe basse non bastano a sostituire le tubature. Nel 2011 un referendum fermò la gestione privata obbligatoria: chi paga gli investimenti resta la domanda aperta.",
    rischio: "Senza un aumento delle tariffe servono fondi per decenni.", assi: { a: 4, e: -2 }, costo: 2.4, mesi: 34, effetti: { territorio: 8, sud: 5, industria: 1, energia: -1 },
    gruppi: { aut: 3, ope: 2, pen: 1 }, poteri: { regioni: -2, imprese: 2, bruxelles: 3 }, pre: [uffici(51), accordo("regioni", 48)] }),
  L("treni", "ambiente", 2, "Trasporto locale a prezzo unico", {
    cosa: "Venti euro al mese per treni regionali, metro e autobus.",
    spiega: "La Germania ha iniziato con 49 euro al mese nel 2023 e poi ha aumentato il prezzo. Le persone usano di più i mezzi, ma soprattutto dove i mezzi già ci sono. In Italia la metà del problema è l’offerta: poche corse, treni vecchi, linee al Sud ancora a binario unico.",
    rischio: "Mezzi strapieni se non arrivano nuove corse.", assi: { a: 6, e: -4 }, costo: 3, mesi: 8, effetti: { territorio: 3, salari: 2, giovani: 3, energia: 1 },
    gruppi: { gio: 5, pre: 4, imp: 2, aut: -2 }, poteri: { regioni: 2, sindacati: 2, movimenti: 4 }, correnti: { ecologia: -3 }, pre: [accordo("regioni", 48), uffici(46)] }),
  L("carbontax", "ambiente", 3, "Imposta sul carbonio con restituzione alle famiglie", {
    cosa: "Chi inquina paga; l’incasso torna in parti uguali ai cittadini.",
    spiega: "La Svezia tassa il carbonio dal 1991 ed è uno dei Paesi che ha ridotto di più le emissioni. In Francia un aumento delle accise nel 2018, senza compensazioni, fece nascere i gilet gialli. La restituzione protegge i redditi bassi, ma chi vive in campagna senza autobus paga comunque di più.",
    rischio: "Se l’assegno arriva dopo l’aumento, le piazze si riempiono prima.", assi: { a: 9, u: 3, e: -1 }, costo: -1, mesi: 10, effetti: { territorio: 7, energia: -4, digitale: 1, industria: -3, dialogo: -2 }, crescita: -0.06,
    gruppi: { gio: 4, pre: 1, aut: -6, ope: -4, ipr: -3, pen: -2 }, poteri: { bruxelles: 7, imprese: -7, movimenti: 6 }, correnti: { ecologia: -6, rabbia: 6 }, pre: [paese(52), base("energia", 48), uffici(50)] }),
  /* ---------- Energia ---------- */
  L("rinnovabili", "energia", 2, "Autorizzazioni in sei mesi per sole e vento", {
    cosa: "Un solo ufficio decide; il silenzio vale come sì.",
    spiega: "Il problema italiano non sono tanto i soldi quanto i permessi: un impianto può aspettare anni tra Regioni, Comuni e soprintendenze. Più rinnovabili abbassano il prezzo nelle ore di sole; di notte servono batterie o centrali a gas. Chi vive vicino agli impianti spesso li rifiuta.",
    rischio: "Le Regioni ricorrono e tutto si ferma lo stesso.", assi: { a: 5, e: 3 }, costo: 0.3, mesi: 22, effetti: { energia: 8, industria: 3, territorio: 1, dialogo: -1 }, crescita: 0.06,
    gruppi: { ipr: 3, gio: 3, aut: 1, pen: -1 }, poteri: { regioni: -7, imprese: 4, bruxelles: 5, movimenti: 1 }, correnti: { ecologia: -4 }, pre: [accordo("regioni", 51), uffici(49)] }),
  L("nucleare", "energia", 3, "Ritorno al nucleare", {
    cosa: "Agenzia per la sicurezza, siti e primi reattori di nuova generazione.",
    spiega: "Gli italiani hanno detto no nei referendum del 1987 e del 2011. Il nucleare produce energia continua e senza emissioni dirette, ma le centrali europee recenti hanno accumulato ritardi e costi molto superiori alle previsioni. I piccoli reattori modulari sono una promessa ancora da provare su larga scala. Chi firma la legge non taglierà mai quel nastro.",
    rischio: "Dodici anni di costi prima del primo chilowattora.", assi: { a: -5, e: 1, d: 1 }, costo: 3, mesi: 72, effetti: { energia: 12, industria: 4, dialogo: -4 }, corte: 0.05,
    gruppi: { ipr: 4, aut: 1, gio: -2, pub: -2 }, poteri: { imprese: 5, regioni: -9, movimenti: -8, patrimoni: 3 }, correnti: { ecologia: 4, polar: 2 }, pre: [paese(52), uffici(56), accordo("regioni", 52), spread(130)] }),
  L("tettoenergia", "energia", 2, "Prezzo regolato dell’elettricità", {
    cosa: "Famiglie e piccole imprese pagano una tariffa fissata dallo Stato.",
    spiega: "In Europa il prezzo dell’elettricità segue spesso quello del gas, anche quando gran parte dell’energia costa meno. Un tetto protegge subito chi paga la bolletta, ma qualcuno copre la differenza: lo Stato o i produttori, che poi investono meno.",
    rischio: "Se il gas risale, il conto per lo Stato è senza limite.", assi: { e: -6, u: -2 }, costo: 5, mesi: 3, effetti: { energia: 7, salari: 2, industria: -1, territorio: -1 },
    gruppi: { pen: 4, pre: 3, aut: 4, ope: 3, ipr: -2 }, poteri: { bruxelles: -5, imprese: -3 }, pre: [spread(140), accordo("bruxelles", 50)] }),
  L("gasnazionale", "energia", 2, "Nuove estrazioni di gas in Adriatico", {
    cosa: "Permessi ai pozzi oggi fermi, gas venduto a prezzo calmierato alle fabbriche.",
    spiega: "Negli anni Novanta l’Italia estraeva circa venti miliardi di metri cubi di gas l’anno, oggi circa tre. Nuovi pozzi coprirebbero solo una parte dei consumi e per pochi anni, con il rischio di far abbassare il suolo vicino al delta del Po. In compenso si importerebbe meno.",
    rischio: "Le Regioni costiere vanno al Tar.", assi: { a: -7, u: -2 }, costo: -0.4, mesi: 26, effetti: { energia: 4, industria: 3, territorio: -5 },
    gruppi: { ipr: 4, ope: 2, gio: -4, pub: -1 }, poteri: { imprese: 5, regioni: -6, movimenti: -6 }, correnti: { ecologia: 5 }, pre: [accordo("regioni", 50), uffici(47)] }),
  L("comunitaen", "energia", 1, "Comunità energetiche in ogni Comune", {
    cosa: "Cittadini e parrocchie producono e dividono l’elettricità del quartiere.",
    spiega: "Gruppi di famiglie, imprese e Comuni installano pannelli e condividono l’energia, ricevendo un incentivo. Le regole complete sono arrivate nel 2024 e la burocrazia ne ha rallentato la nascita. Il contributo al sistema è piccolo, quello alla vita dei quartieri può essere grande.",
    rischio: "Molte domande, pochi impianti accesi.", assi: { a: 5, e: -1 }, costo: 0.6, mesi: 18, effetti: { energia: 3, dialogo: 2, territorio: 1, sud: 1 },
    gruppi: { imp: 2, gio: 2, pen: 1 }, poteri: { regioni: 4, bruxelles: 2 }, pre: [uffici(47)] }),
  /* ---------- Mezzogiorno ---------- */
  L("fiscsud", "sud", 2, "Decontribuzione piena per chi assume al Sud", {
    cosa: "Zero contributi per cinque anni sui nuovi contratti stabili.",
    spiega: "Lo sconto sui contributi al Sud è stato introdotto nel 2020 e poi ridotto, anche perché va autorizzato da Bruxelles come aiuto di Stato. Crea posti in fretta. Il dubbio è cosa succede quando finisce: se nel frattempo non sono arrivate strade, scuole e servizi, le imprese se ne vanno.",
    rischio: "Alla scadenza le assunzioni possono sparire.", assi: { e: 2 }, costo: 4.5, mesi: 6, effetti: { sud: 7, giovani: 2, industria: 1 }, crescita: 0.08,
    gruppi: { pre: 4, ope: 2, ipr: 2, aut: 1 }, poteri: { imprese: 4, regioni: 1, bruxelles: -3 }, pre: [accordo("bruxelles", 52), spread(160)] }),
  L("ferrovie", "sud", 3, "Alta velocità fino a Reggio Calabria e Palermo", {
    cosa: "Linee nuove, binari raddoppiati, treni ogni ora tra le città del Sud.",
    spiega: "Nel Mezzogiorno molte linee sono a binario unico e alcune non elettrificate. Le grandi opere accorciano le distanze ma durano più di una legislatura e i costi salgono strada facendo. Spesso conviene di più potenziare i collegamenti di tutti i giorni.",
    rischio: "Cantieri eterni e costi raddoppiati.", assi: { e: -2, a: -1 }, costo: 5, mesi: 60, effetti: { sud: 14, industria: 3, territorio: -2, giovani: 2 }, crescita: 0.15,
    gruppi: { ope: 3, pre: 3, ipr: 3 }, poteri: { regioni: 5, imprese: 4 }, pre: [uffici(55), spread(140), accordo("regioni", 48)] }),
  L("lep", "sud", 2, "Livelli essenziali garantiti e finanziati", {
    cosa: "Nidi, assistenza, trasporti: la stessa quantità minima in ogni Comune.",
    spiega: "La Costituzione li prevede dal 2001, ma non sono mai stati fissati e pagati per intero. Finché si distribuiscono i fondi in base alla spesa passata, chi aveva pochi servizi continua ad averne pochi. Garantirli costa miliardi l’anno.",
    rischio: "Scriverli senza finanziarli crea solo ricorsi.", assi: { e: -5, s: -1 }, costo: 6, mesi: 24, effetti: { sud: 9, nascite: 2, sanita: 2, fiducia: 3 },
    gruppi: { pre: 4, pub: 2, ope: 2, ipr: -1 }, poteri: { regioni: 4, sindacati: 3 }, pre: [uffici(50), spread(140), accordo("regioni", 47)] }),
  L("autonomia", "sud", 3, "Autonomia differenziata", {
    cosa: "Le Regioni che lo chiedono gestiscono da sole nuove materie, trattenendo le risorse.",
    spiega: "La Costituzione permette dal 2001 forme particolari di autonomia. La legge del 2024 è stata in parte bocciata dalla Corte costituzionale, che ha chiesto prima di garantire a tutti i livelli essenziali. Per chi la sostiene premia chi è efficiente, per chi la critica allarga le distanze.",
    rischio: "Senza livelli essenziali la Corte può fermarla di nuovo.", assi: { e: 4, s: 3 }, costo: 1, mesi: 20, effetti: { sud: -9, uffici: 3, industria: 3, dialogo: -4 }, corte: 0.35,
    gruppi: { aut: 3, ipr: 3, pre: -5, pub: -3 }, poteri: { regioni: 3, quirinale: -5, sindacati: -5, patrimoni: 2 }, correnti: { polar: 3 }, pre: [prima("lep"), uffici(52)] }),
  /* ---------- Istituzioni ---------- */
  L("concorsi", "istituzioni", 2, "Un concorso unico l’anno, tutto online", {
    cosa: "Tempi certi, prove uguali, stipendi più alti ai profili tecnici.",
    spiega: "Nei ministeri l’età media supera i cinquant’anni e molti giovani rifiutano il posto: paga bassa e città care. Un concorso annuale rende prevedibile l’ingresso. È la legge che nessuno festeggia e da cui dipende la riuscita di tutte le altre.",
    rischio: "Un ricorso può bloccare l’annata intera.", assi: { e: 1 }, costo: 1.2, mesi: 16, effetti: { uffici: 9, giovani: 2, fiducia: 1 },
    gruppi: { gio: 3, pub: 2 }, poteri: { sindacati: 2, regioni: 3 }, pre: [spread(200)] }),
  L("codici", "istituzioni", 2, "Mille leggi in meno", {
    cosa: "Testi unici per materia e cancellazione delle norme superate.",
    spiega: "Nessuno sa con esattezza quante leggi siano in vigore in Italia. Raccoglierle in codici chiari aiuta cittadini, giudici e uffici. Nel 2010 si annunciò l’abrogazione di centinaia di migliaia di atti: molti erano già morti, e la complessità rimase.",
    rischio: "Cancellando in fretta si aprono buchi che i giudici devono colmare.", assi: { e: 3 }, costo: 0.1, mesi: 20, effetti: { uffici: 6, giustizia: 3, industria: 2 },
    gruppi: { aut: 4, ipr: 3, pub: -1 }, poteri: { imprese: 4, magistratura: 1 }, pre: [uffici(50), accordo("magistratura", 45)] }),
  L("digitalepa", "istituzioni", 2, "Lo Stato chiede ogni dato una volta sola", {
    cosa: "Uffici collegati: niente certificati che la pubblica amministrazione ha già.",
    spiega: "L’Estonia ha costruito dal 2001 un sistema che collega tutti i registri pubblici. In Italia Spid e l’app IO hanno cambiato le abitudini, ma molti archivi non si parlano ancora. Un sistema collegato è comodo ed è anche un bersaglio più interessante per gli hacker.",
    rischio: "Una fuga di dati può distruggere la fiducia in un giorno.", assi: { u: 2, e: 1 }, costo: 1, mesi: 18, effetti: { uffici: 7, digitale: 4, fiducia: 2 }, crescita: 0.04,
    gruppi: { imp: 3, aut: 4, gio: 2, pen: -2 }, poteri: { imprese: 3, bruxelles: 3 }, pre: [base("digitale", 42), accordo("regioni", 46)] }),
  L("referprop", "istituzioni", 3, "Referendum propositivo", {
    cosa: "Cinquecentomila cittadini possono far votare una legge scritta da loro.",
    spiega: "In Svizzera si vota così più volte l’anno. In Italia il referendum può solo cancellare e serve la partecipazione di metà degli elettori: dopo il 1995 il quorum è stato raggiunto pochissime volte. Il voto diretto coinvolge, ma riduce tutto a un sì o a un no.",
    rischio: "Le lobby più ricche possono raccogliere firme per sé.", assi: { s: -2 }, costo: 0.1, mesi: 6, effetti: { fiducia: 6, dialogo: 1 }, costituzionale: true, regola: "referendum",
    gruppi: { gio: 3, pre: 2, imp: 1 }, poteri: { quirinale: -2, stampa: 2 }, correnti: { rabbia: -5 }, pre: [paese(50), base("fiducia", 40)] }),
  L("sfiduciacos", "istituzioni", 3, "Sfiducia costruttiva", {
    cosa: "Il governo cade solo se il Parlamento ne ha già un altro pronto.",
    spiega: "È la regola tedesca dal 1949: in tutto quel tempo ha fatto cambiare cancelliere in corsa una sola volta, nel 1982. L’Italia ha avuto quasi settanta governi dalla nascita della Repubblica. La regola frena le crisi di umore, non i disaccordi veri.",
    rischio: "Un governo senza voti può restare in piedi senza riuscire a fare nulla.", assi: { s: 1, u: 1 }, costo: 0, mesi: 3, effetti: { fiducia: 3, uffici: 2 }, costituzionale: true, regola: "sfiducia",
    gruppi: { imp: 1, ipr: 3 }, poteri: { quirinale: 4, bruxelles: 3 }, pre: [paese(48), base("dialogo", 42)] }),
  L("premierato", "istituzioni", 3, "Elezione diretta del presidente del Consiglio", {
    cosa: "Gli elettori scelgono il premier, che ha una maggioranza garantita.",
    spiega: "Israele eleggeva direttamente il premier dal 1996 e abbandonò il sistema nel 2001: i partiti si erano frammentati ancora di più. Chi sostiene la riforma vuole governi scelti dalle urne; chi la critica vede ridotti il Parlamento e il ruolo di garanzia del Presidente.",
    rischio: "Senza i due terzi si va al referendum, che spesso diventa un voto su di te.", assi: { s: 5 }, costo: 0, mesi: 3, effetti: { fiducia: 1, dialogo: -5, uffici: 2 }, costituzionale: true, regola: "premierato",
    gruppi: { aut: 2, pen: 1, pub: -2, gio: -2 }, poteri: { quirinale: -14, magistratura: -4, movimenti: -4 }, correnti: { polar: 6 }, pre: [paese(54), accordo("quirinale", 52)] }),
  L("monocamera", "istituzioni", 3, "Una sola Camera che dà la fiducia", {
    cosa: "Il Senato rappresenta le Regioni e non vota più la fiducia.",
    spiega: "Oggi Camera e Senato fanno le stesse cose e ogni legge deve passare identica da entrambe. Una riforma simile fu respinta dal referendum del dicembre 2016 con quasi il 60% di no, e il governo si dimise. Le leggi sarebbero più rapide, i controlli meno.",
    rischio: "Chi lega la riforma al proprio nome rischia di cadere con lei.", assi: { u: 2, e: 1 }, costo: -0.1, mesi: 6, effetti: { uffici: 4, fiducia: 1, dialogo: -2 }, costituzionale: true, regola: "monocamerale",
    gruppi: { imp: 1, ipr: 3 }, poteri: { regioni: 6, quirinale: -3, imprese: 2 }, pre: [paese(54), accordo("regioni", 50)] }),
  L("sedicenni", "istituzioni", 3, "Voto a sedici anni", {
    cosa: "Un milione di elettori in più.",
    spiega: "L’Austria fa votare i sedicenni dal 2007 e la loro partecipazione è vicina a quella dei ventenni. In un Paese in cui gli elettori sopra i 65 anni sono molti più di quelli sotto i 30, sposterebbe un po’ l’attenzione verso il futuro. In Italia bisogna cambiare la Costituzione.",
    rischio: "I nuovi elettori non ricordano chi li ha fatti votare.", assi: { s: -4 }, costo: 0, mesi: 2, effetti: { giovani: 3, scuola: 1, fiducia: 2, dialogo: -1 }, costituzionale: true, regola: "sedicenni",
    gruppi: { gio: 5, pen: -2, aut: -1 }, poteri: { quirinale: 1 }, pre: [paese(48)] }),
  /* ---------- Europa ---------- */
  L("debitocomune", "europa", 2, "Debito comune europeo per energia e difesa", {
    cosa: "L’Italia guida un gruppo di Paesi per nuovi titoli europei.",
    spiega: "Nel 2020 l’Unione emise per la prima volta un grande debito comune, da cui nacque il Pnrr. Molti governi del Nord dicono che era un’eccezione. Per convincerli l’Italia deve mostrare conti in ordine e di avere speso bene i fondi ricevuti.",
    rischio: "Un no pubblico degli altri governi ti isola.", assi: { u: 8, e: -2 }, costo: -3, mesi: 24, effetti: { energia: 3, difesa: 4, digitale: 3, industria: 2 }, crescita: 0.1,
    gruppi: { ipr: 3, imp: 2, ope: -1 }, poteri: { bruxelles: 6 }, pre: [accordo("bruxelles", 62), spread(120)] }),
  L("sovranita", "europa", 3, "La Costituzione italiana prima delle norme europee", {
    cosa: "Un giudice può non applicare una regola di Bruxelles che contrasta con l’interesse nazionale.",
    spiega: "Il primato del diritto europeo è stabilito dalla Corte di giustizia dal 1964, in una causa nata proprio in Italia. Alcune corti nazionali hanno posto dei limiti. Scriverlo in Costituzione aprirebbe uno scontro come quello della Polonia, che si vide bloccare miliardi di fondi.",
    rischio: "Fondi europei sospesi e spread in salita.", assi: { u: -10, s: 3 }, costo: 1, mesi: 4, effetti: { fiducia: 1, industria: -5, dialogo: -4, energia: -1 }, crescita: -0.2, costituzionale: true,
    gruppi: { ope: 3, aut: 1, ipr: -6, gio: -4, pub: -3 }, poteri: { bruxelles: -25, imprese: -9, quirinale: -10, patrimoni: -8 }, correnti: { identita: 3, polar: 6 }, pre: [paese(56), spread(110)] }),
  L("fondiue", "europa", 1, "Agenzia unica per spendere i fondi europei", {
    cosa: "Tecnici a disposizione di Comuni e Regioni, poteri sostitutivi dopo sei mesi di ritardo.",
    spiega: "L’Italia riceve decine di miliardi per le aree più deboli e fatica a spenderli nei tempi. Il problema è spesso nei piccoli Comuni, dove non c’è nemmeno un ingegnere. Il potere sostitutivo sblocca, ma toglie voce ai sindaci.",
    rischio: "Le Regioni la vivono come un commissariamento.", assi: { u: 4 }, costo: 0.2, mesi: 10, effetti: { sud: 5, uffici: 3, territorio: 2 }, crescita: 0.05,
    gruppi: { ope: 1, ipr: 2 }, poteri: { bruxelles: 7, regioni: -5 }, pre: [uffici(46)] }),
  /* ---------- Esteri e difesa ---------- */
  L("spesadifesa", "difesa", 3, "Aumento stabile delle spese militari", {
    cosa: "Uno 0,2% di Pil in più ogni anno per cinque anni, con acquisti europei.",
    spiega: "Nel 2025 i Paesi Nato si sono impegnati ad arrivare entro il 2035 al 3,5% del Pil per la difesa in senso stretto, più un 1,5% per infrastrutture e sicurezza. Per l’Italia sono decine di miliardi l’anno. Chi è favorevole teme Mosca e il disimpegno americano, chi è contrario vede sottratte risorse alla sanità.",
    rischio: "Gli alleati pacifisti possono far cadere il governo.", assi: { d: 9 }, costo: 11, mesi: 30, effetti: { difesa: 14, industria: 3, digitale: 2, sanita: -3, dialogo: -2 },
    gruppi: { ipr: 2, gio: -5, pre: -5, ope: -4, pen: -3, pub: -3 }, poteri: { bruxelles: 5, imprese: 3, sindacati: -7, movimenti: -11, chiesa: -6 }, correnti: { pace: 9, conflitto: 3 }, pre: [spread(130), paese(48)], contro: ["disarmo"] }),
  L("disarmo", "difesa", 2, "Taglio degli armamenti e servizio civile universale", {
    cosa: "Meno acquisti militari, centomila giovani l’anno in progetti sociali.",
    spiega: "L’articolo 11 della Costituzione ripudia la guerra come strumento di offesa e consente le limitazioni di sovranità necessarie alla pace. Ridurre le spese libera risorse e piace a gran parte degli italiani, secondo molti sondaggi; allontana però dagli impegni presi con gli alleati.",
    rischio: "Gli alleati europei e Washington presenteranno il conto.", assi: { d: -9, s: -2 }, costo: -3, mesi: 14, effetti: { difesa: -11, giovani: 4, territorio: 2, fiducia: 1, industria: -2 },
    gruppi: { gio: 5, pre: 3, pub: 2, ope: 2, ipr: -3 }, poteri: { bruxelles: -8, sindacati: 3, quirinale: -5, movimenti: 10, chiesa: 7 }, correnti: { pace: -9 }, pre: [paese(50), base("difesa", 48)], contro: ["spesadifesa", "leva"] }),
  L("leva", "difesa", 2, "Servizio militare o civile obbligatorio", {
    cosa: "Sei mesi per tutti a diciotto anni, a scelta tra i due.",
    spiega: "In Italia la leva è sospesa dal 2005. Svezia e Lituania l’hanno reintrodotta dopo la guerra in Crimea; altri Paesi europei ne discutono. Dà riserve e forse senso civico, ma costa e toglie sei mesi a studio o lavoro. I militari di professione sono spesso i più scettici.",
    rischio: "Mancano caserme, istruttori e consenso tra i ragazzi.", assi: { s: 6, d: 4 }, costo: 2.2, mesi: 16, effetti: { difesa: 5, dialogo: 1, giovani: -4, territorio: 1 },
    gruppi: { gio: -8, pen: 4, aut: 1, ope: 1 }, poteri: { sindacati: -2, movimenti: -9 }, correnti: { pace: 5 }, pre: [uffici(50), paese(48)], contro: ["disarmo"] }),
  L("mattei", "difesa", 1, "Partenariati alla pari con il Nord Africa", {
    cosa: "Energia, scuole e infrastrutture decise insieme ai Paesi africani.",
    spiega: "Enrico Mattei, negli anni Cinquanta, offrì ai Paesi produttori una quota più alta dei profitti rispetto alle grandi compagnie. Il Piano che porta il suo nome dal 2024 riparte da lì, con fondi limitati. Il rischio è trattare con governi autoritari dimenticando chi ci vive.",
    rischio: "Un colpo di Stato e l’investimento sparisce.", assi: { u: -1, d: -1, e: 1 }, costo: 1, mesi: 24, effetti: { energia: 4, migranti: 3, industria: 2 },
    gruppi: { ipr: 2, imp: 1 }, poteri: { imprese: 3, bruxelles: 1 }, pre: [base("difesa", 43), accordo("bruxelles", 47)] }),
];
/* Leggi elettorali: ogni partito le vota contando i propri seggi. */
const NOTE: Record<string, [string, string, number]> = {
  proporzionale: ["È stato il sistema della Prima Repubblica. Rappresenta quasi tutti e obbliga a governi di coalizione: tra il 1948 e il 1993 durarono in media meno di un anno.", "Governi difficili da formare e ancora più da tenere insieme.", 0],
  tedesco: ["La soglia al 5% nacque in Germania per evitare la frammentazione degli anni di Weimar. I partiti piccoli devono unirsi o restano fuori.", "Milioni di voti possono restare senza seggi.", 0.02],
  mattarellum: ["Prende il nome da Sergio Mattarella, relatore della legge, e nacque dopo il referendum del 1993. Favorì la nascita di due poli.", "I partiti piccoli contrattano ogni collegio.", 0],
  rosatellum: ["È stato usato nel 2018 e nel 2022. Nel 2018 non diede una maggioranza a nessuno, nel 2022 premiò la coalizione unita contro avversari divisi.", "Chi si presenta diviso perde quasi tutti i collegi.", 0.02],
  inglese: ["Nel Regno Unito nel 2024 i laburisti ottennero quasi due terzi dei seggi con circa un terzo dei voti. Il legame tra eletto e territorio è forte.", "Una parte grande dei voti non elegge nessuno.", 0.08],
  doppioturno: ["In Francia al primo turno si sceglie, al secondo si elimina. Favorisce chi sa parlare anche agli elettori degli altri.", "Le estreme si sentono escluse e lo dicono forte.", 0.02],
  alternativo: ["L’Australia lo usa dal 1918. L’elettore mette i candidati in ordine: se il suo è eliminato, il voto passa al secondo.", "Lo spoglio dura giorni e molti non capiscono il risultato.", 0.02],
  sindaco: ["I sindaci si eleggono in due turni dal 1993. Nel 2017 la Corte costituzionale bocciò il ballottaggio nazionale previsto dall’Italicum: servirebbero regole scritte in modo diverso.", "Il ballottaggio nazionale è già stato bocciato una volta dalla Corte.", 0.35],
};
export const ELETTORALI: Legge[] = Object.entries(NOTE).map(([k, [spiega, rischio, corte]]) =>
  L("el_" + k, "istituzioni", 2, "Legge elettorale: " + SISTEMI[k]!.nome.toLowerCase(), {
    cosa: SISTEMI[k]!.cosa, spiega, rischio, assi: {}, costo: 0, mesi: 2, effetti: { dialogo: -2, fiducia: k == "tedesco" || k == "proporzionale" ? 1 : k == "sindaco" ? -1 : 0 }, corte, sistema: k,
    gruppi: {}, poteri: { quirinale: -2 }, pre: [paese(47), base("dialogo", 41)] }));
ELETTORALI.forEach((x) => (x.contro = Object.keys(NOTE).filter((k) => "el_" + k != x.id).map((k) => "el_" + k)));
