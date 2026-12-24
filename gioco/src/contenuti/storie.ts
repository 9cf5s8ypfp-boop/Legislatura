/* Le storie a puntate. Cominciano quando un nodo della rete è teso, poi vanno avanti da sole: ogni risposta apre un seguito diverso.
   Persone, aziende e inchieste sono inventate. */
import type { Vicenda } from "../motore/tipi";
import { giu, puntata as P, s, su, v } from "./formule-vicende";
const OPP = { ruolo: "opposizione" as const };
export const STORIE: Vicenda[] = [
  /* La diga */
  v("diga1", "ambiente", "territorio", "La diga di Montescuro", "Un progetto fermo da trent’anni promette acqua a due Regioni. Costa due miliardi, allaga una valle abitata da quattrocento persone e piace a tutti i costruttori.", [
    s("Falla, con procedure rapide", "I cantieri aprono in sei mesi. Le gare normali ne avrebbero chiesti ventiquattro.", { voci: { territorio: 2, industria: 2 }, una: 0.8, poteri: { regioni: 6, movimenti: -7 }, assi: { a: -5 } }, { poi: ["diga2a", 13] }),
    s("Falla, ma con gare e controlli pieni", "Ci vorrà un anno solo per le carte. I costruttori sbuffano, i magistrati contabili ringraziano.", { voci: { uffici: 2 }, una: 0.4, poteri: { magistratura: 5, imprese: -4 }, gruppi: { aut: -2 } }, { poi: ["diga2b", 16] }),
    s("Meglio riparare le reti che perdono", "Quattro litri su dieci si perdono nei tubi: si comincia da lì. Le due Regioni volevano la diga.", { voci: { territorio: 3 }, costo: 0.4, poteri: { regioni: -7, movimenti: 6 }, assi: { a: 5 } }),
  ], { ...P("La diga di Montescuro", 1), se: [giu("territorio", 55)] }),
  v("diga2a", "giustizia", "magistratura", "Tangenti al cantiere della diga", "Tre arresti a Montescuro. Un funzionario, {cognome}, avrebbe scelto le imprese al telefono. Le procedure rapide le avevi firmate tu.", [
    s("Commissaria il cantiere e vai in Parlamento", "Un’ora di domande dure. Il cantiere si ferma ma non chiude, e il merito di averci messo la faccia resta.", { voci: { fiducia: 2 }, una: 0.4, poteri: { magistratura: 7, imprese: -5 }, rapporti: -9 }, { poi: ["diga3", 18] }),
    s("Difendi l’opera: l’acqua serve comunque", "I lavori continuano. Ogni camion che passa ora ha un titolo di giornale attaccato.", { voci: { territorio: 1, fiducia: -3 }, poteri: { stampa: -6, regioni: 4, magistratura: -5 }, correnti: { rabbia: 4 } }, { poi: ["diga3", 14] }),
    s("Chiudi tutto", "Seicento milioni già spesi e mezzo pilastro in mezzo alla valle. Diventerà una fotografia famosa.", { voci: { industria: -2, uffici: -2 }, una: 0.3, poteri: { regioni: -8, movimenti: 5 }, gruppi: { ope: -3 } }),
  ], P("La diga di Montescuro", 2, "diga1")),
  v("diga2b", "ambiente", "uffici", "La valle non vuole andarsene", "Le carte sono in ordine, le case nuove anche. Ma sessanta famiglie di Montescuro restano dentro le vecchie, con i trattori di traverso.", [
    s("Raddoppia gli indennizzi", "Quasi tutti firmano. Altre valli, altrove, prendono nota della cifra.", { una: 0.3, gruppi: { pen: 1, aut: -1 }, voci: { fiducia: 1 }, correnti: { conflitto: -2 } }, { poi: ["diga3", 15] }),
    s("Sgombero con la polizia", "Finisce all’alba, davanti alle telecamere. Una donna di ottantun anni esce in braccio a due agenti.", { voci: { dialogo: -3 }, poteri: { chiesa: -6, movimenti: -5, regioni: 3 }, correnti: { conflitto: 6 }, assi: { s: 4 } }, { poi: ["diga3", 10] }),
    s("Riduci l’altezza e salva il paese", "Il paese resta, l’acqua sarà un terzo in meno. Gli agricoltori a valle non applaudono.", { voci: { territorio: -1 }, gruppi: { aut: -3, pen: 1 }, poteri: { movimenti: 5, regioni: -3 }, una: 0.2 }, { poi: ["diga3", 17] }),
  ], P("La diga di Montescuro", 2, "diga1")),
  v("diga3", "ambiente", "territorio", "Montescuro, si apre la paratoia", "La diga è piena. All’inaugurazione ti aspettano due presidenti di Regione, un vescovo e, dietro le transenne, chi in quella valle era nato.", [
    s("Vai e parla anche a chi ha perso la casa", "Un discorso corto e difficile. I fischi si fermano a metà.", { voci: { territorio: 3, sud: 2, dialogo: 1 }, poteri: { regioni: 5 }, rapporti: -5, consenso: 0.8 }),
    s("Una festa in grande", "Fuochi d’artificio e diretta televisiva. I fischi si sentono anche da casa.", { voci: { territorio: 3, sud: 2 }, una: 0.1, poteri: { regioni: 6, movimenti: -6 }, correnti: { polar: 3 } }),
    s("Prima il collaudo indipendente", "Sei mesi in più per essere sicuri. L’estate è secca e tutti guardano il lago pieno.", { voci: { uffici: 2, territorio: 2 }, gruppi: { aut: -4 }, poteri: { regioni: -3, magistratura: 4 } }),
  ], P("La diga di Montescuro", 3, "diga1")),
  /* L'algoritmo */
  v("algo1", "digitale", "digitale", "L’Istituto e il programma che trova i furbi", "Un sistema automatico promette di scovare chi prende sussidi senza diritto. La prima lista ha novantamila nomi. Un funzionario, {cognome}, scrive che nessuno sa spiegare come li sceglie.", [
    s("Sospendi i pagamenti a tutti i segnalati", "Risparmi immediati e titoli forti. I centralini esplodono al terzo giorno.", { una: -0.9, gruppi: { pre: -6, aut: 3, pen: 1 }, voci: { fiducia: 1 }, poteri: { sindacati: -4 }, assi: { e: 4 } }, { poi: ["algo2a", 9] }),
    s("Usalo solo per avviare controlli umani", "Mille impiegati ricontrollano a mano. Costa, ma ogni lettera ha una firma.", { voci: { uffici: 1, digitale: 1 }, costo: 0.3, gruppi: { pub: 2, aut: -2 }, poteri: { piattaforme: -2 } }, { poi: ["algo2b", 12] }),
    s("Fermalo", "Il contratto si chiude con una penale. L’opposizione dice che hai graziato i furbi.", { una: 0.2, gruppi: { aut: -4, pre: 2 }, poteri: { piattaforme: -5, sindacati: 3 }, voci: { digitale: -2 } }),
  ], { ...P("Il programma che trova i furbi", 1), ogni: 200 }),
  v("algo2a", "giustizia", "fiducia", "Undicimila innocenti", "Il programma confondeva chi ha cambiato casa con chi imbroglia. Una madre di tre figli ha perso l’alloggio. Il suo avvocato ha i documenti: l’Istituto era stato avvertito.", [
    s("Chiedi scusa e rimborsa tutti con gli interessi", "Le scuse aprono i telegiornali. La fila per i rimborsi dura un anno.", { una: 1.1, voci: { fiducia: 2 }, gruppi: { pre: 5, aut: -2 }, rapporti: -8 }, { poi: ["algo3", 11] }),
    s("Dai la colpa al fornitore", "L’azienda pubblica le lettere del ministero. La difesa dura quattro giorni.", { voci: { fiducia: -4 }, poteri: { piattaforme: -6, stampa: -7 }, correnti: { rabbia: 5 } }, { poi: ["algo3", 6] }),
    s("Rimborsa caso per caso, senza ammettere errori", "Costa meno. Nei tribunali si aprono undicimila fascicoli.", { una: 0.3, voci: { giustizia: -3 }, gruppi: { pre: -5 }, poteri: { magistratura: -4 }, correnti: { rabbia: 4 } }),
  ], P("Il programma che trova i furbi", 2, "algo1")),
  v("algo2b", "istituzioni", "uffici", "Il controllo umano funziona, e dà fastidio", "Gli impiegati hanno trovato quattromila truffe vere: molte portano a tre grandi cooperative con amici in Parlamento.", [
    s("Avanti, senza guardare in faccia nessuno", "Tornano centocinquanta milioni. Due deputati della maggioranza non ti salutano più.", { una: -0.2, voci: { fiducia: 3, giustizia: 1 }, poteri: { magistratura: 6, imprese: -4 }, rapporti: -9 }),
    s("Accordo: restituiscono e si chiude qui", "I soldi rientrano in fretta. La storia, invece, esce sui giornali.", { una: -0.3, voci: { fiducia: -3 }, poteri: { stampa: -5 }, correnti: { rabbia: 3 } }),
  ], P("Il programma che trova i furbi", 2, "algo1")),
  v("algo3", "digitale", "tecno", "Chi decide quando decide una macchina", "Dopo lo scandalo tutti chiedono regole. I tecnici propongono che ogni decisione automatica dello Stato abbia un nome e un cognome che ne risponde.", [
    s("Un responsabile per ogni decisione", "Gli uffici rallentano. Ma chi riceve un no, adesso, sa a chi chiedere.", { voci: { fiducia: 3, uffici: -2, giustizia: 2 }, costo: 0.2, poteri: { piattaforme: -4 }, correnti: { tecno: -3 } }),
    s("Solo linee guida, per non frenare", "I fornitori rimettono in moto i progetti. Le associazioni preparano i ricorsi.", { voci: { digitale: 3, uffici: 2, fiducia: -2 }, poteri: { piattaforme: 6, movimenti: -4 }, assi: { e: 3 } }),
  ], P("Il programma che trova i furbi", 3, "algo1")),
  /* L'acqua avvelenata */
  v("pfas1", "ambiente", "ecologia", "Che cosa c’è nell’acqua {provincia}", "Un medico di base, {cognome}, ha contato i tumori della sua valle. Poi ha fatto analizzare l’acqua. A monte c’è la {azienda}, millecento dipendenti.", [
    s("Ferma l’impianto finché non si sa", "Millecento persone a casa e trentamila con le autobotti. Per una settimana si litiga anche in chiesa.", { voci: { industria: -3, sanita: 1 }, gruppi: { ope: -5, gio: 3 }, poteri: { imprese: -7, movimenti: 6 }, una: 0.3, assi: { a: 6 } }, { poi: ["pfas2a", 8] }),
    s("Analisi per tutti, l’impianto continua", "Ventimila prelievi in due mesi. I risultati, stavolta, nessuno potrà chiuderli in un cassetto.", { voci: { sanita: 1 }, una: 0.2, gruppi: { ope: 1 }, poteri: { movimenti: -3, imprese: -2 } }, { poi: ["pfas2b", 7] }),
    s("Aspetta il parere dell’istituto superiore", "Il parere arriverà in autunno. La valle beve l’acqua in bottiglia e segna la data.", { voci: { fiducia: -3 }, poteri: { imprese: 4, movimenti: -6 }, correnti: { ecologia: 5, rabbia: 4 } }, { poi: ["pfas2b", 10] }),
  ], { ...P("La valle dell’acqua", 1), ogni: 220 }),
  v("pfas2a", "lavoro", "conflitto", "La valle si spacca", "Le analisi confermano: l’acqua era contaminata da vent’anni. Gli operai chiedono di riaprire, le madri di non riaprire mai più. Spesso abitano nella stessa casa.", [
    s("Riconversione pagata dallo Stato e dall’azienda", "Due anni di cassa integrazione, poi una produzione pulita. Un terzo dei posti non tornerà.", { voci: { territorio: 3, industria: -1 }, costo: 0.2, una: 0.6, gruppi: { ope: 2, ipr: -2 }, poteri: { sindacati: 4 }, assi: { a: 5, e: -4 } }, { poi: ["pfas3", 24] }),
    s("Riapri con i filtri", "La fabbrica riparte. I filtri funzionano, la fiducia no.", { voci: { industria: 2, fiducia: -2 }, gruppi: { ope: 4 }, poteri: { imprese: 5, movimenti: -8 }, correnti: { ecologia: 4 }, assi: { a: -5 } }, { poi: ["pfas3", 20] }),
  ], P("La valle dell’acqua", 2, "pfas1")),
  v("pfas2b", "sanita", "sanita", "Ventimila risultati, uno su tre fuori norma", "Nel sangue dei bambini c’è quello che esce dai tubi della {azienda}. La notizia arriva ai giornali prima che al tuo tavolo.", [
    s("Chiudi l’impianto e cura tutti gratis", "Tardi, ma tutto. La valle ringrazia a metà: vuole sapere chi sapeva.", { voci: { sanita: 2, industria: -3 }, costo: 0.3, gruppi: { ope: -4, gio: 2 }, poteri: { imprese: -6 }, assi: { a: 5 } }, { poi: ["pfas3", 18] }),
    s("Paga chi ha inquinato: causa miliardaria", "Gli avvocati della {azienda} chiedono il fallimento. La causa durerà più della fabbrica.", { voci: { giustizia: 1, industria: -2 }, poteri: { magistratura: 5, imprese: -8 }, gruppi: { ope: -4, ipr: -2 }, assi: { e: -5 } }, { poi: ["pfas3", 26] }),
    s("Minimizza: i limiti sono prudenti", "Il video della tua frase gira per mesi, sopra le foto dell’acqua.", { voci: { fiducia: -5 }, poteri: { imprese: 5, movimenti: -9, stampa: -5 }, correnti: { ecologia: 7, rabbia: 6 } }),
  ], P("La valle dell’acqua", 2, "pfas1")),
  v("pfas3", "diritti", "giustizia", "La sentenza della valle", "Il tribunale condanna i dirigenti della {azienda} e anche due funzionari pubblici: avevano le analisi e non dissero nulla. Il medico che contava i tumori è in aula.", [
    s("Un registro pubblico di tutte le acque", "Chiunque può leggere che cosa beve. In trecento Comuni non è una bella lettura.", { voci: { fiducia: 4, territorio: 2 }, costo: 0.1, poteri: { regioni: -5, imprese: -3 }, correnti: { ecologia: 2 } }),
    s("Un risarcimento e una medaglia", "La cerimonia è commovente. Le altre valli restano senza analisi.", { una: 0.4, voci: { fiducia: 1 }, gruppi: { pen: 1 }, poteri: { movimenti: -3 } }),
  ], P("La valle dell’acqua", 3, "pfas1")),
  /* Il porto */
  v("porto1", "imprese", "asia", "Il porto di Trieste e i nuovi soci", "Un gruppo di Shanghai offre due miliardi per i moli. Washington fa sapere che in quel porto passano anche le sue armi.", [
    s("Accetta l’offerta", "Le gru nuove arrivano in nave. A Washington la tua telefonata resta in attesa.", { voci: { industria: 4 }, una: -0.8, mondo: { asia: 4, dazi: 4 }, poteri: { bruxelles: -6 }, assi: { u: -3, d: -5 } }, { poi: ["porto2a", 12] }),
    s("Usa i poteri speciali e dì di no", "I moli restano com’erano. Shanghai riduce gli ordini di macchinari italiani.", { voci: { industria: -3 }, mondo: { asia: 4, dazi: -3 }, poteri: { bruxelles: 5, imprese: -4 }, assi: { d: 5 } }, { poi: ["porto2b", 10] }),
    s("Cerca un socio europeo", "Rotterdam ci pensa. Offre la metà e vuole la metà delle decisioni.", { voci: { industria: 1 }, una: 0.5, poteri: { bruxelles: 6 }, rapporti: -6, assi: { u: 5 } }, { prova: { k: "bruxelles", min: 48 }, male: { esito: "Nessun gruppo europeo si presenta. L’offerta cinese, intanto, è scaduta.", eff: { voci: { industria: -2 }, poteri: { imprese: -5 }, rapporti: -7 } } }),
  ], { ...P("Il porto conteso", 1), ogni: 200 }),
  v("porto2a", "difesa", "usa", "Una gru che ascolta", "I servizi trovano nelle gru di Trieste antenne che non erano nel contratto. Il gruppo di Shanghai parla di manutenzione a distanza. Gli americani hanno già le foto.", [
    s("Riprendi il controllo dei moli", "Lo Stato paga l’uscita dei soci. A Pechino convocano l’ambasciatore.", { una: 1.2, voci: { fiducia: 2, industria: -2 }, mondo: { asia: 6, dazi: -4 }, assi: { d: 5, e: -3 } }),
    s("Smonta le antenne e tieni l’accordo", "Una soluzione tecnica. Gli alleati ora condividono meno informazioni.", { voci: { difesa: -4, industria: 2 }, mondo: { dazi: 3 }, poteri: { bruxelles: -4 }, assi: { d: -4 } }),
    s("Rendi pubblico tutto", "Per tre giorni si parla solo di gru. Il governo sembra forte, poi arrivano le ritorsioni.", { voci: { fiducia: 3 }, mondo: { asia: 8 }, gruppi: { ipr: -4 }, poteri: { stampa: 6 }, consenso: 0.8 }),
  ], P("Il porto conteso", 2, "porto1")),
  v("porto2b", "lavoro", "industria", "I moli vuoti di Trieste", "Le navi cinesi ora scaricano a Capodistria, venti chilometri più in là. Novecento portuali scendono in strada con le magliette bianche.", [
    s("Zona franca e sconti sulle tasse portuali", "Qualche nave torna. Genova e Napoli chiedono lo stesso trattamento.", { voci: { industria: 3 }, costo: 0.3, gruppi: { ope: 3 }, poteri: { bruxelles: -5, regioni: 4 }, assi: { e: 4 } }),
    s("Porto militare e cantieri della difesa", "Arrivano le fregate e i contratti. Arrivano anche i cortei.", { voci: { difesa: 4, industria: 2 }, costo: 0.4, poteri: { movimenti: -7 }, correnti: { pace: 5 }, assi: { d: 6 } }),
    s("Ammortizzatori e formazione", "I portuali firmano. Il più giovane ha già un contratto in Slovenia.", { una: 0.3, gruppi: { ope: 1 }, voci: { industria: -2 }, correnti: { rabbia: 2 } }),
  ], P("Il porto conteso", 2, "porto1")),
  /* Ostaggi */
  v("ostaggi1", "difesa", "sahel", "Quattro italiani rapiti nel Sahel", "Due medici, un tecnico e una suora. Il gruppo che li tiene ha mandato un video di quaranta secondi. Le famiglie chiedono silenzio, i giornali no.", [
    s("Tratta in segreto", "Gli uomini dei servizi partono di notte. Agli alleati non dici nulla, e loro lo sanno.", { rapporti: -5, poteri: { stampa: -3 }, mondo: { sahel: -2 }, assi: { d: -2 } }, { poi: ["ostaggi2", 4] }),
    s("Prepara un blitz con i francesi", "Le forze speciali si addestrano su un aeroporto in disuso. Servono dieci giorni di bel tempo.", { voci: { difesa: 1 }, una: 0.1, mondo: { sahel: 5 }, assi: { d: 6 } }, { prova: { k: "difesa", min: 47 }, male: { esito: "Il blitz fallisce: un ostaggio è ferito e due soldati non tornano. La nazione si ferma.", eff: { voci: { difesa: -3, fiducia: -3 }, rapporti: -14, consenso: -2, correnti: { pace: 5 } } } }),
    s("Dichiara che l’Italia non paga", "Una frase netta. Le famiglie la sentono in televisione.", { gruppi: { pen: -2 }, poteri: { chiesa: -7 }, voci: { fiducia: 1 }, correnti: { polar: 3 }, assi: { d: 5, s: 2 } }, { poi: ["ostaggi2", 7] }),
  ], { ...P("I quattro del Sahel", 1), se: [su("sahel", 48)], ogni: 200 }),
  v("ostaggi2", "difesa", "stampa", "Il prezzo della libertà", "Tre sono liberi. Per la quarta, la suora, chiedono otto milioni e il rilascio di un detenuto. Un giornale ha la notizia e aspetta una tua parola fino a mezzanotte.", [
    s("Paga e chiedi al giornale di aspettare", "La suora atterra a Ciampino. Il giornale pubblica la cifra il giorno dopo.", { una: 0.1, poteri: { chiesa: 8, stampa: 3 }, voci: { fiducia: 1, difesa: -2 }, mondo: { sahel: 4 }, consenso: 1 }),
    s("Rifiuta lo scambio", "Passano sei mesi. Tornerà grazie a un vescovo e non a te.", { voci: { difesa: 2 }, poteri: { chiesa: -8 }, gruppi: { pen: -3 }, consenso: -0.8, assi: { d: 4 } }),
    s("Racconta tutto al Parlamento", "Un’aula in silenzio, una volta tanto. La trattativa si allunga, ma nessuno grida.", { voci: { dialogo: 4 }, correnti: { polar: -4 }, rapporti: -8 }),
  ], P("I quattro del Sahel", 2, "ostaggi1")),
  /* Il treno */
  v("treno1", "ambiente", "uffici", "Il treno delle 6:42", "Un pendolari deraglia alle porte di {citta}. Undici morti. La rotaia era segnata come da sostituire, in un foglio di due anni prima.", [
    s("Vai subito sul posto e apri tutti gli archivi", "Le carte escono in una settimana. Alcune portano le firme dei tuoi ministeri.", { voci: { fiducia: 2, uffici: -2 }, poteri: { magistratura: 5, stampa: 4 }, rapporti: -6 }, { poi: ["treno2", 6] }),
    s("Rimuovi i vertici delle ferrovie", "Tre dirigenti lasciano con la buonuscita. La cifra esce due giorni dopo.", { voci: { uffici: -1 }, poteri: { imprese: -4 }, correnti: { rabbia: 3 }, consenso: 0.6 }, { poi: ["treno2", 8] }),
    s("Lascia lavorare i giudici", "Una frase corretta, detta da lontano. Ai funerali la sedia del governo resta vuota.", { voci: { fiducia: -3 }, poteri: { magistratura: 3, chiesa: -3 }, consenso: -1 }, { poi: ["treno2", 9] }),
  ], { ...P("Il treno delle 6:42", 1), se: [giu("uffici", 56)], ogni: 240 }),
  v("treno2", "ambiente", "deficit", "Novemila chilometri da rifare", "L’inchiesta dice che quel binario non era il peggiore. Per mettere in sicurezza le linee locali servono sei miliardi, oppure bisogna chiuderne un quinto.", [
    s("Trova i sei miliardi", "Cantieri di notte in dodici Regioni. Bruxelles prende nota del conto.", { voci: { territorio: 3, sud: 3, uffici: 1 }, costo: 1.5, gruppi: { imp: 2 }, poteri: { regioni: 7, bruxelles: -4 }, assi: { e: -4 } }),
    s("Chiudi le linee meno usate", "Ventuno paesi restano senza treno. Arrivano autobus, quando arrivano.", { voci: { sud: -4, territorio: -2, nascite: -1 }, costo: -0.3, poteri: { regioni: -9 }, gruppi: { pen: -3 }, assi: { e: 4 } }),
    s("Affidane la gestione ai privati", "Tre gruppi si presentano. Vogliono le linee buone, e un contributo per le altre.", { voci: { uffici: 2, salari: -1 }, costo: 0.4, poteri: { imprese: 6, sindacati: -7 }, assi: { e: 7 } }),
  ], P("Il treno delle 6:42", 2, "treno1")),
  /* Il testimone */
  v("teste1", "giustizia", "giustizia", "L’imprenditore che ha detto no", "A {citta} un costruttore, {cognome}, ha denunciato il pizzo e fatto arrestare diciannove persone. Ora nessuno compra più da lui. Chiede allo Stato una cosa semplice: lavoro.", [
    s("Appalti riservati a chi denuncia", "In tre mesi altri quaranta si presentano in questura. Le imprese concorrenti fanno ricorso.", { voci: { giustizia: 3, sud: 2 }, poteri: { magistratura: 5, imprese: -4 }, costo: 0.1 }, { poi: ["teste2", 12] }),
    s("Scorta e trasferimento al Nord", "È vivo e lontano. Il suo cantiere lo ha rilevato un cugino di chi lo minacciava.", { voci: { giustizia: -2, sud: -2 }, gruppi: { aut: -2 }, poteri: { magistratura: 2 } }, { poi: ["teste2", 15] }),
  ], { ...P("Il testimone", 1), se: [giu("giustizia", 56)], ogni: 200 }),
  v("teste2", "sicurezza", "sud", "Una bomba davanti a un cantiere", "Di notte, senza vittime. Il messaggio è per tutti gli altri che stavano per parlare. {cognome} dice che resta.", [
    s("L’esercito nei quartieri e beni confiscati in un mese", "Le camionette rassicurano. I primi capannoni confiscati aprono a primavera.", { voci: { sicurezza: 3, giustizia: 2 }, costo: 0.2, poteri: { magistratura: 3 }, gruppi: { aut: 2, gio: -1 }, assi: { s: 4 } }),
    s("Porta lì il Consiglio dei ministri", "Un gesto. La piazza è piena, e aspetta il secondo.", { voci: { fiducia: 2, sud: 1 }, rapporti: -6, poteri: { regioni: 4, stampa: 3 } }),
    s("Non alzare i toni", "Forse è prudenza. In questura si presentano in due.", { voci: { giustizia: -3, sud: -3, fiducia: -2 }, correnti: { rabbia: 2 } }),
  ], P("Il testimone", 2, "teste1")),
  /* La fabbrica dei chip */
  v("chip1", "sud", "industria", "Una fabbrica di chip a Catania, forse", "Un gigante di Taiwan cerca un posto per quattromila tecnici. In lizza ci sono la Sicilia e la Sassonia. I tedeschi hanno già offerto cinque miliardi.", [
    s("Offri tre miliardi e tempi certi", "Il contratto arriva con quaranta condizioni. Una è l’acqua: ne serve quanta ne beve una città.", { voci: { sud: 3, industria: 3, digitale: 2 }, una: 1.2, crescita: 0.15, poteri: { regioni: 5, bruxelles: -3 }, assi: { e: -2 } }, { prova: { k: "uffici", min: 43 }, male: { esito: "Vincono i tedeschi. Nella lettera c’è una riga sola: «Tempi amministrativi non prevedibili».", eff: { voci: { sud: -3, fiducia: -2 }, rapporti: -6 } }, poi: ["chip2", 20] }),
    s("Punta sulle università, non sui sussidi", "Duecento borse e tre laboratori. La fabbrica va in Sassonia, i ricercatori forse no.", { voci: { scuola: 2, giovani: 2, sud: -2 }, costo: 0.4, poteri: { imprese: -4, regioni: -4 } }),
  ], { ...P("La fabbrica dei chip", 1), dal: 6 }),
  v("chip2", "sud", "territorio", "La fabbrica beve, la città no", "Lo stabilimento di Catania funziona e assume. In agosto però i rubinetti dei quartieri alti sono a secco, mentre le vasche della fabbrica sono piene.", [
    s("Prima le case, la fabbrica rallenti", "L’acqua torna. Da Taiwan chiedono i danni e congelano il secondo stabilimento.", { voci: { industria: -3, sud: 1 }, una: 0.3, gruppi: { pre: 4 }, poteri: { imprese: -7, regioni: 3 } }),
    s("Un dissalatore pagato a metà", "Pronto in diciotto mesi. Due estati, contate dai siciliani.", { voci: { sud: 3, territorio: 1 }, una: 0.7, gruppi: { pre: -1 }, poteri: { imprese: 2 } }),
    s("La fabbrica non si tocca", "I contratti sono salvi. Sui balconi compaiono le taniche vuote.", { voci: { industria: 3 }, gruppi: { pre: -5, pen: -2 }, correnti: { rabbia: 6 }, poteri: { imprese: 5 }, assi: { a: -4 } }),
  ], P("La fabbrica dei chip", 2, "chip1")),
  /* Il predicatore digitale */
  v("guru1", "digitale", "rabbia", "Due milioni di ragazzi ascoltano Zeno", "Nessuno conosce il suo cognome. Parla ogni sera per tre ore: lavoro, solitudine, donne, politica. Ora invita i suoi a non pagare le bollette per un mese.", [
    s("Vai in diretta con lui", "Quattro ore scomode. Lui ti interrompe settanta volte, ma i ragazzi restano fino alla fine.", { voci: { giovani: 2, dialogo: 2 }, gruppi: { gio: 3, pen: -2 }, rapporti: -5, correnti: { tecno: 2 } }, { prova: { k: "leadership", min: 52 }, male: { esito: "Ti fa a pezzi. I ritagli girano per settimane.", eff: { voci: { dialogo: -1 }, consenso: -1.5, rapporti: -7, correnti: { rabbia: 4 } } }, poi: ["guru2", 14] }),
    s("Chiedi alla piattaforma di chiuderlo", "Il canale sparisce per sei ore. Al ritorno i seguaci sono tre milioni.", { poteri: { piattaforme: -6, stampa: -4 }, correnti: { rabbia: 6, polar: 4 }, gruppi: { gio: -5, pen: 2 }, assi: { s: 4 } }, { poi: ["guru2", 9] }),
    s("Ignoralo", "Le bollette non pagate sono centomila. Pochi, ma tutti con la stessa scritta sopra.", { voci: { giovani: -2 }, una: 0.1, correnti: { rabbia: 4 } }, { poi: ["guru2", 12] }),
  ], { ...P("Zeno", 1), se: [su("rabbia", 48)], ogni: 220 }),
  v("guru2", "istituzioni", "rabbia", "Zeno riempie gli stadi", "Tre serate a San Siro, biglietto a dieci euro. I sondaggi gli danno il sette per cento, e non ha ancora un partito. Un giornalista scopre che i conti li paga un fondo di Cipro.", [
    s("Legge sulla trasparenza dei finanziamenti", "Vale per lui e per tutti, anche per i tuoi. Le tesorerie dei partiti tremano.", { voci: { fiducia: 3 }, poteri: { magistratura: 4, patrimoni: -5 }, rapporti: -9, correnti: { rabbia: -3 } }),
    s("Porta alcune sue idee nel programma", "I suoi più moderati ti ascoltano. Gli altri ti accusano di copiare.", { gruppi: { gio: 3, pub: -2 }, correnti: { rabbia: -4, identita: 2 }, voci: { dialogo: -1 } }),
    s("Lascia che si candidi: si sgonfierà", "Forse. Intanto ha preso una sede e trecento volontari.", { correnti: { rabbia: 5, tecno: 2 }, poteri: { stampa: 2 } }),
  ], P("Zeno", 2, "guru1")),
  /* Il reparto */
  v("ospedale1", "sanita", "sanita", "Il reparto che chiude", "All’ospedale di {citta} vanno via gli ultimi due pediatri. La primaria, {cognome}, ha lavorato novanta notti in sei mesi. Domani il reparto chiude, e il più vicino è a un’ora.", [
    s("Manda subito medici militari", "Il reparto resta aperto. Altri trentadue ospedali chiedono i militari.", { voci: { sanita: 1, difesa: -1 }, gruppi: { pen: 1, imp: 1 }, poteri: { regioni: -3 }, una: 0.1 }, { poi: ["ospedale2", 8] }),
    s("Paga il doppio chi va nei reparti scoperti", "Arrivano in quattro. Negli ospedali del Nord ora qualcuno fa i conti.", { voci: { sanita: 2 }, costo: 0.6, gruppi: { pub: 2, aut: -2 }, assi: { e: -2 } }, { poi: ["ospedale2", 12] }),
    s("Accorpa i reparti piccoli", "I numeri dicono che i bambini saranno più sicuri. Le madri di {citta} dicono un’altra cosa.", { voci: { uffici: 1, nascite: -2, sud: -2 }, costo: -0.2, gruppi: { imp: -2 }, poteri: { regioni: -5 }, correnti: { rabbia: 3 } }, { poi: ["ospedale2", 10] }),
  ], { ...P("Il reparto che chiude", 1), se: [giu("sanita", 55)], ogni: 200 }),
  v("ospedale2", "sanita", "sanita", "La primaria si dimette in diretta", "{cognome} legge la lettera davanti all’ospedale: «Non lascio i malati, lascio i turni». In due giorni la firmano ventimila medici.", [
    s("Ricevila e scrivi con lei un piano", "Il ministro della Salute impara la notizia dai giornali. Il piano, però, funziona.", { voci: { sanita: 4 }, costo: 1.1, gruppi: { pub: 5 }, rapporti: -7, assi: { e: -3 } }),
    s("Offrile di guidare la sanità della Regione", "Accetta dopo una notte. Il presidente della Regione non era d’accordo.", { voci: { sanita: 2, fiducia: 1 }, poteri: { regioni: -9 }, gruppi: { pub: 2 } }),
    s("Le regole valgono per tutti", "La procedura disciplinare parte. Si ferma tre giorni dopo, insieme a quaranta ospedali.", { voci: { sanita: -3 }, gruppi: { pub: -4, ipr: 2, aut: 2 }, correnti: { conflitto: 5 }, poteri: { regioni: 6 }, rapporti: 4, costo: -0.3, assi: { s: 3 } }),
  ], P("Il reparto che chiude", 2, "ospedale1")),
  /* Opposizione: il fascicolo */
  v("dossier1", "giustizia", "stampa", "Una busta gialla nella cassetta", "Dentro ci sono trenta pagine su un sottosegretario del governo: bonifici, date, una firma. Nessun mittente. Il tuo portavoce dice: «Domani mattina, in conferenza stampa».", [
    s("Pubblica tutto", "Il governo barcolla per due settimane. Poi qualcuno chiede da dove arrivava la busta.", { poteri: { stampa: 4, magistratura: -5 }, correnti: { polar: 5 } }, { speciale: "colpo", poi: ["dossier2a", 5] }),
    s("Consegna la busta ai giudici, in silenzio", "Nessun titolo. Un procuratore ti stringe la mano più a lungo del normale.", { poteri: { magistratura: 8 }, rapporti: -5, voti: -0.2 }, { poi: ["dossier2b", 8] }),
    s("Bruciala: puzza di trappola", "Forse hai evitato un guaio, forse hai buttato la verità. Non lo saprai.", { voci: { fiducia: 1 }, rapporti: -3 }),
  ], { ...P("La busta gialla", 1), ...OPP, ogni: 160 }),
  v("dossier2a", "giustizia", "magistratura", "Le carte erano rubate", "Trenta pagine vere, ma prese da un computer dello Stato. Ora i giudici cercano la talpa, e il telefono che squilla è il tuo.", [
    s("Racconta tutto, anche i tuoi errori", "Una giornata pesante. Alla fine resta la domanda giusta: quei bonifici c’erano?", { voci: { fiducia: 2 }, poteri: { magistratura: 4 }, rapporti: -9 }),
    s("Rivendica: i cittadini dovevano sapere", "I tuoi ti seguono. I moderati cambiano canale.", { correnti: { polar: 4, rabbia: 3 }, poteri: { magistratura: -7 }, gruppi: { ipr: -2 } }, { speciale: "spinta" }),
  ], { ...P("La busta gialla", 2, "dossier1"), ...OPP }),
  v("dossier2b", "giustizia", "giustizia", "Il sottosegretario è rinviato a giudizio", "I giudici ringraziano «chi ha collaborato». Non fanno nomi, ma tutti guardano verso il tuo banco.", [
    s("Non dire nulla", "Il silenzio, per una volta, vale più di un comizio.", { poteri: { magistratura: 3, stampa: -3 }, consenso: -0.8 }, { speciale: "stima" }),
    s("Raccontalo: siete stati voi", "Il merito è vostro. La prossima busta, forse, arriverà a qualcun altro.", { correnti: { polar: 2 }, poteri: { stampa: 4 } }, { speciale: "colpo" }),
  ], { ...P("La busta gialla", 2, "dossier1"), ...OPP }),
  /* Opposizione: la piazza */
  v("piazza1", "istituzioni", "conflitto", "Una piazza che non hai chiamato tu", "Centomila persone a Roma contro il governo, senza una bandiera di partito. La portavoce, {cognome}, ha ventisei anni e dice: «I politici in fondo, se vogliono».", [
    s("Vai, in fondo, senza parlare", "Le telecamere ti trovano comunque. Una foto sotto la pioggia fa più di dieci interviste.", { poteri: { movimenti: 7 }, rapporti: -4, correnti: { conflitto: 2 } }, { speciale: "stima", poi: ["piazza2", 7] }),
    s("Prova a salire sul palco", "Fischi, poi qualche applauso, poi altri fischi.", { poteri: { movimenti: -5, stampa: 4 }, correnti: { polar: 3 }, voti: 0.6 }, { poi: ["piazza2", 9] }),
    s("Resta a casa e manda un comunicato", "Tre righe di solidarietà. La piazza non le legge.", { poteri: { movimenti: -4 }, voci: { dialogo: -1 } }),
  ], { ...P("La piazza senza bandiere", 1), ...OPP, se: [su("conflitto", 46)], ogni: 170 }),
  v("piazza2", "istituzioni", "giovani", "La portavoce bussa alla tua porta", "{cognome} vuole candidarsi con voi. Chiede sei posti sicuri in lista e il salario minimo al primo punto del programma. I tuoi capi locali minacciano di restare a casa.", [
    s("Sei posti sicuri", "Entrano nel partito sei persone che non avevano mai visto una sezione. E ne escono altre.", { gruppi: { gio: 5, pre: 3 }, poteri: { movimenti: 9 }, rapporti: -8 }, { speciale: "rinnovo" }),
    s("Due posti e molte promesse", "Accetta. Tra un anno controllerà le promesse, a voce alta.", { gruppi: { gio: 2 }, poteri: { movimenti: 2 }, rapporti: -3 }),
    s("Facciano la loro lista", "La fanno. Vi porterà via un punto e mezzo, o forse no.", { poteri: { movimenti: -6 }, correnti: { conflitto: 3, rabbia: 2 } }, { speciale: "unita" }),
  ], { ...P("La piazza senza bandiere", 2, "piazza1"), ...OPP }),
  /* Opposizione: il transfuga */
  v("transfuga1", "istituzioni", "polar", "Il ministro che ti telefona di notte", "Un ministro del governo, {cognome}, non ne può più. Vuole passare con te e portare undici deputati. In cambio chiede di essere il tuo vice.", [
    s("Accogli tutti e undici", "In aula cambiano banco tra gli ululati. Il governo ora ha un problema di numeri.", { voci: { fiducia: -2 }, correnti: { polar: 3 }, rapporti: -6 }, { speciale: "transfughi", poi: ["transfuga2", 10] }),
    s("Offri un’alleanza, ma ognuno a casa sua", "Fonda un gruppo suo. Vota con voi, quando gli conviene.", { rapporti: -4, voci: { dialogo: 1 } }, { speciale: "assottiglia" }),
    s("Rifiuta e racconta la telefonata", "Il ministro nega tutto, diventando rosso. Il governo ride meno di quanto sembri.", { poteri: { stampa: 5 }, voci: { dialogo: -3 } }, { speciale: "colpo" }),
  ], { ...P("Il ministro inquieto", 1), ...OPP, ogni: 170 }),
  v("transfuga2", "istituzioni", "fiducia", "Il nuovo arrivato vuole contare", "{cognome} parla ai giornali come se il partito fosse suo. Metà dei tuoi lo sopporta, l’altra metà ha trovato i suoi vecchi discorsi contro di voi.", [
    s("Dagli un incarico vero e pochi microfoni", "Lavora bene, quando nessuno lo guarda.", { rapporti: -5, voci: { uffici: 1 } }, { speciale: "unita" }),
    s("Mettilo alla porta", "Se ne va con cinque deputati e un’intervista di due pagine.", { poteri: { stampa: -3 }, consenso: -0.5 }, { speciale: "perdideputati" }),
  ], { ...P("Il ministro inquieto", 2, "transfuga1"), ...OPP }),
];
