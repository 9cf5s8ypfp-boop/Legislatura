/* Le vicende che nascono dalle grandi riforme: arrivano solo se la riforma è in vigore, e tornano dopo anni. Alcune sono per chi governa, altre chiedono una posizione a tutti. */
import { s, v } from "./formule-vicende";
import type { Vicenda } from "../motore/tipi";
const T = { ruolo: "tutti" as const, ogni: 60 }, G = { ogni: 60 };
export const RIFORME: Vicenda[] = [
  /* ---------- Ricchezza e tasse ---------- */
  v("rif_fuga", "conti", "patrimoni", "Le residenze che cambiano indirizzo", "Un elenco finisce sui giornali: duemila residenze spostate a Lugano e a Montecarlo da quando c’è la tassa sulle grandi ricchezze. Tra i nomi un ex allenatore, due stilisti e la famiglia {cognome}.", [
    s("Insegui i patrimoni con una tassa d’uscita", "Le partenze rallentano, le cause aumentano. Gli avvocati di Lugano assumono.", { voci: { fiducia: 1.5, industria: -1.5 }, poteri: { patrimoni: -8 }, una: -0.8, assi: { e: -5 } }),
    s("Offri uno sconto a chi torna e investe qui", "Rientrano in trecento, con le telecamere davanti a casa.", { poteri: { patrimoni: 7, sindacati: -4 }, voci: { fiducia: -1.5 }, crescita: 0.05, una: 0.4, assi: { e: 4 } }),
    s("Lascia perdere: chi resta paga", "La lista diventa un tormentone. Il gettito cala, poco e in silenzio.", { una: 0.5, correnti: { rabbia: 2 } }),
  ], { legge: ["patrimoniale", "novanta", "grandinazionalizzazioni"], eta: 12, ...G }),
  v("rif_asili", "conti", "salari", "L’asilo pagato dalla tassa", "A {citta} aprono quaranta posti di asilo nido. Sulla targa c’è scritto: «Costruito con l’imposta sui grandi patrimoni». C’è chi si fa la foto e chi vuole toglierla.", [
    s("Difendi la tassa e la targa", "La foto con i bambini fa il giro del Paese. Le associazioni d’impresa parlano di propaganda.", { voci: { nascite: 0.8 }, poteri: { imprese: -4, movimenti: 3 }, correnti: { polar: 2 }, assi: { e: -5 } }),
    s("Bene l’asilo, la targa no", "La targa viene tolta di notte. L’asilo resta pieno.", { correnti: { polar: -1.5 }, rapporti: -2 }),
    s("Di’ che un asilo si paga senza nuove tasse", "Metà del Paese annuisce, l’altra metà chiede come.", { poteri: { patrimoni: 5, imprese: 3, movimenti: -4 }, assi: { e: 5 } }),
  ], { legge: ["patrimoniale", "novanta", "georgismo"], eta: 24, ...T }),
  v("rif_flat", "conti", "sanita", "Il conto dell’aliquota unica", "Chi guadagna duecentomila euro ne risparmia trentamila. A {citta} il reparto di pediatria chiude il sabato. Un cartello mette le due notizie una accanto all’altra.", [
    s("Difendi l’aliquota: porterà crescita", "Le imprese ringraziano, il cartello si moltiplica.", { poteri: { imprese: 5, sindacati: -6 }, voci: { sanita: -1.5 }, correnti: { conflitto: 3 }, assi: { e: 6 } }),
    s("Aggiungi un contributo sui redditi più alti", "L’aliquota unica non è più tanto unica. La pediatria riapre il sabato.", { una: -0.9, voci: { sanita: 2 }, poteri: { patrimoni: -6, imprese: -3 }, assi: { e: -4 } }),
    s("Trova i soldi tagliando altrove", "Il reparto riapre, chiudono due uffici postali e una linea di autobus.", { voci: { sanita: 1.5, uffici: -1.5, sud: -1 }, gruppi: { pre: -1 }, assi: { e: 2 } }),
  ], { legge: ["flattax", "statominimo"], eta: 12, ...G }),
  /* ---------- Lavoro ---------- */
  v("rif_venerdi", "lavoro", "industria", "Il venerdì vuoto", "Da quando si lavora quattro giorni, a {citta} i bar aprono anche il venerdì mattina e i cantieri no. {azienda} dice che ha perso due commesse in Germania. I suoi operai dicono che dormono di più.", [
    s("Lascia scegliere ogni azienda con i sindacati", "Metà torna a cinque giorni, pagati di più. L’altra metà non torna indietro.", { voci: { industria: 2, dialogo: 1.5 }, poteri: { imprese: 5, sindacati: -4 }, assi: { e: 2 } }),
    s("Quattro giorni per tutti, con aiuti alle piccole imprese", "Costa, ma nessuno riapre la discussione al bar.", { una: 1.1, voci: { giovani: 1.5, nascite: 1 }, poteri: { sindacati: 5, imprese: -3 }, assi: { e: -5 } }),
    s("Prometti di rivedere la legge", "I sindacati riempiono una piazza, di giovedì.", { poteri: { imprese: 7, sindacati: -9 }, correnti: { conflitto: 4 }, rapporti: -4, assi: { e: 5 } }),
  ], { legge: ["quattrogiorni"], eta: 14, ...G }),
  v("rif_reddito", "lavoro", "dialogo", "Che cosa fa la gente con il reddito garantito", "Uno studio ha seguito mille famiglie {provincia}. Due hanno smesso di lavorare su dieci, tre hanno studiato, una ha aperto un negozio. Ogni giornale sceglie un numero diverso.", [
    s("Difendi la misura con tutti i numeri", "Il grafico è lungo e onesto. Lo leggono in pochi, lo citano in molti.", { voci: { fiducia: 1.5 }, poteri: { imprese: -3, movimenti: 4 }, assi: { e: -4 } }),
    s("Chiedi un lavoro in cambio", "Nascono ventimila piccoli impieghi, alcuni utili. I controlli costano più del previsto.", { poteri: { imprese: 4, movimenti: -5 }, voci: { uffici: -1.5 }, assi: { e: 3, s: 2 } }),
    s("Di’ che chi può lavorare deve lavorare", "Applausi in fabbrica, fischi nei quartieri che ne vivono.", { correnti: { polar: 3 }, gruppi: { ope: 1, pre: -2 }, assi: { e: 5, s: 3 } }),
  ], { legge: ["redditobase", "garanzialavoro", "negativa"], eta: 18, ...T }),
  v("rif_vecchi", "lavoro", "conflitto", "Sull’impalcatura a sessantanove anni", "{nome} {cognome}, muratore, cade da due metri a {citta}. Si salva. Ha sessantanove anni e gli mancavano quattro mesi alla pensione.", [
    s("Deroga per i lavori pesanti", "La fila agli sportelli arriva in strada. A Bruxelles rifanno i conti.", { costo: 1.2, poteri: { sindacati: 9, bruxelles: -6 }, voci: { fiducia: 1.5 }, assi: { e: -4 } }),
    s("Più controlli nei cantieri, l’età resta", "Settecento ispettori nuovi, e una legge che non cambia.", { una: 0.2, voci: { uffici: 0.8 }, poteri: { sindacati: -4, bruxelles: 2 } }),
    s("Difendi la riforma: i conti si reggono così", "Lo dici in televisione. Il muratore ti risponde dal letto d’ospedale.", { poteri: { bruxelles: 5, sindacati: -9 }, correnti: { conflitto: 5, rabbia: 3 }, spread: -5, assi: { e: 4 } }),
  ], { legge: ["pensioni69", "frenodebito"], eta: 10, ...G }),
  v("rif_deregola", "imprese", "industria", "Aperto in un giorno", "Un’azienda di {citta} ha aperto in ventiquattr’ore, come permette la nuova legge. Dopo sei mesi dà lavoro a novanta persone. Il fiume che le passa accanto ha cambiato colore.", [
    s("Rimetti i controlli ambientali, solo quelli", "Il fiume torna verde. La prossima fabbrica apre in tre mesi.", { voci: { territorio: 2.5, industria: -1.5 }, poteri: { imprese: -5, movimenti: 4 }, assi: { a: 5, e: -2 } }),
    s("Multa salata, regole invariate", "La paga in un pomeriggio. Il comitato del fiume compra un megafono.", { una: -0.1, correnti: { ecologia: 3 }, poteri: { movimenti: -4 }, assi: { e: 2 } }),
    s("Novanta posti valgono un fiume torbido", "La frase è vera per novanta famiglie. Le altre ottomila bevono acqua in bottiglia.", { voci: { territorio: -2.5, industria: 1.5 }, poteri: { imprese: 5 }, correnti: { ecologia: 5, rabbia: 2 }, assi: { a: -7, e: 4 } }),
  ], { legge: ["deregola", "cittaspeciali", "statominimo", "flexicurity"], eta: 10, ...G }),
  /* ---------- Lo Stato che fa impresa ---------- */
  v("rif_bilancio", "imprese", "uffici", "Il bilancio della fabbrica di Stato", "La fabbrica tornata pubblica a {citta} chiude in rosso per il terzo anno. Produce l’acciaio che serve alle altre, e nel consiglio di amministrazione siedono due ex deputati.", [
    s("Fuori i politici, dentro chi sa farla funzionare", "Il nuovo capo arriva dalla concorrenza. Due partiti alleati contano gli esclusi.", { voci: { industria: 2.5, fiducia: 2 }, rapporti: -8 }),
    s("Copri le perdite: l’acciaio è strategico", "Gli altiforni restano accesi. Bruxelles apre un fascicolo sugli aiuti di Stato.", { una: 1.4, voci: { industria: 1.5 }, poteri: { sindacati: 6, bruxelles: -7 }, assi: { e: -6 } }),
    s("Vendi la metà ai privati", "Tre offerte, una seria. Davanti ai cancelli ricompaiono i bidoni accesi.", { una: -1.6, poteri: { imprese: 6, patrimoni: 6, sindacati: -10 }, correnti: { conflitto: 4 }, assi: { e: 6 } }),
  ], { legge: ["nazionalizza", "nuovairi", "nuovaenel", "grandinazionalizzazioni", "pianificazione", "piano"], eta: 14, ...G }),
  v("rif_stato", "imprese", "imprese", "«Prima chiamavo il direttore, ora il ministero»", "Un’imprenditrice {provincia} racconta che per un finanziamento ormai serve conoscere qualcuno a Roma. Un operaio della stessa zona racconta che per la prima volta non ha paura di essere licenziato.", [
    s("Hanno ragione tutti e due: servono regole chiare", "Un bando pubblico al posto delle telefonate. A Roma qualcuno ha meno da fare.", { voci: { fiducia: 1.5, uffici: 1 }, rapporti: -4 }),
    s("Sta con l’operaio", "La frase finisce sui muri delle fabbriche. Gli investimenti privati calano ancora un poco.", { poteri: { sindacati: 6, imprese: -7 }, crescita: -0.04, assi: { e: -6 } }),
    s("Sta con l’imprenditrice", "Le associazioni d’impresa ti invitano al loro convegno, in prima fila.", { poteri: { imprese: 7, sindacati: -6 }, assi: { e: 6 } }),
  ], { legge: ["nazionalizza", "nuovairi", "grandinazionalizzazioni", "pianificazione", "meidner"], eta: 24, ...T }),
  /* ---------- Europa ---------- */
  v("rif_lira", "conti", "prezzi", "Due prezzi sul menu", "A {citta} i ristoranti del centro mostrano due prezzi: uno in lire e uno, più basso, in euro. È vietato, e lo fanno tutti. I pensionati con i risparmi in lire fanno i conti ad alta voce.", [
    s("Tolleralo: serve tempo", "Nasce un mercato delle valute nei retrobottega. I prezzi in lire salgono ancora.", { voci: { salari: -1.5, fiducia: -1 }, crescita: 0.05 }),
    s("Multe e controlli", "Trecento multe in un giorno. I turisti cenano in Slovenia.", { voci: { uffici: -1, fiducia: -1 }, poteri: { imprese: -6 }, assi: { s: 2 } }),
    s("Aggancia la lira all’euro", "La moneta si calma. In cambio, le decisioni sui tassi tornano a Francoforte.", { spread: -25, poteri: { bruxelles: 9, patrimoni: 4 }, correnti: { identita: 3 }, rapporti: -6, assi: { u: 5 } }),
  ], { legge: ["lira", "monetafiscale"], eta: 6, ogni: 36 }),
  v("rif_fuori", "europa", "bruxelles", "La sedia girata", "Al vertice europeo la sedia dell’Italia è in fondo al tavolo, tra due osservatori. La foto gira ovunque. Per alcuni è un’umiliazione, per altri è la prova che non prendiamo più ordini.", [
    s("Chiedi di ricucire con l’Europa", "Un incontro, molte strette di mano, nessuna promessa. Ma la prossima volta la sedia è più avanti.", { poteri: { bruxelles: 8, imprese: 4 }, correnti: { identita: 2 }, assi: { u: 6 } }),
    s("Rivendica la distanza", "«Meglio in fondo che in ginocchio.» I tuoi la stampano sulle magliette.", { poteri: { bruxelles: -8 }, correnti: { polar: 3, identita: -2 }, spread: 8, assi: { u: -7 } }),
    s("Cerca accordi con singoli Paesi", "Due intese utili, firmate lontano dalle telecamere.", { voci: { industria: 1.5 }, poteri: { bruxelles: -2, imprese: 3 } }),
  ], { legge: ["lira", "sovranita", "protezionismo"], eta: 10, ...T }),
  v("rif_ue", "europa", "identita", "Il primo ordine in un’altra lingua", "Un reparto italiano riceve per la prima volta un ordine da un comando europeo, in inglese con accento polacco. Tutto funziona. In paese, {provincia}, qualcuno espone il tricolore a mezz’asta.", [
    s("È così che contiamo di più", "Gli alleati europei ringraziano. I sovranisti hanno il loro manifesto.", { voci: { difesa: 1.5 }, poteri: { bruxelles: 6 }, correnti: { identita: 4 }, assi: { u: 7 } }),
    s("Chiedi un controllo del Parlamento italiano", "Una commissione in più, e qualche ora di ritardo in caso di emergenza.", { voci: { fiducia: 1.5, difesa: -1 }, poteri: { quirinale: 3, bruxelles: -2 } }),
    s("Quella bandiera ha ragione", "Folla sotto il balcone. A Bruxelles ricontrollano le firme.", { poteri: { bruxelles: -8 }, correnti: { polar: 3 }, assi: { u: -7, s: 2 } }),
  ], { legge: ["statiuniti", "esercitoue"], eta: 12, ...T }),
  /* ---------- Territori e servizi ---------- */
  v("rif_treno", "sud", "sud", "L’ambulanza che non attraversa il confine", "Un malato di {citta} aspetta quaranta minuti: l’ambulanza più vicina era della Regione accanto, e le due centrali non si parlano. Prima della riforma sarebbe bastata una telefonata.", [
    s("Un numero unico e regole nazionali per le emergenze", "Le Regioni protestano, le ambulanze passano.", { una: 0.3, voci: { sanita: 2, sud: 1.5 }, poteri: { regioni: -8 }, assi: { e: -3 } }),
    s("Lascia che le due Regioni si accordino", "L’accordo arriva in otto mesi, dopo tre rinvii.", { poteri: { regioni: 5 }, voci: { sud: -1.5, fiducia: -1 }, assi: { e: 2 } }),
    s("Più soldi alle Regioni che restano indietro", "Due centrali nuove al Sud. Al Nord chiedono chi paga.", { una: 0.8, voci: { sud: 2.5 }, rapporti: -6, assi: { e: -2 } }),
  ], { legge: ["autonomia", "devolution", "cantoni", "municipi2"], eta: 12, ...G }),
  v("rif_ospedali", "sanita", "regioni", "L’ospedale comandato da Roma", "Da quando la sanità è tornata allo Stato, a {citta} i medici sono aumentati e i tempi di attesa sono scesi. Un presidente di Regione però racconta che per comprare una lampadina ora serve un ministero.", [
    s("Più libertà agli ospedali che funzionano", "Le lampadine arrivano in un giorno. Due direttori se ne approfittano.", { voci: { sanita: 1.5, sud: -1.5 }, poteri: { regioni: 6 }, assi: { e: 2 } }),
    s("Difendi il modello: uguale per tutti", "Applausi al Sud, mugugni al Nord.", { voci: { sud: 1.5 }, poteri: { regioni: -6 }, assi: { e: -3 } }),
    s("Chiedi di ridare la sanità alle Regioni", "Si riapre la discussione di dieci anni fa, con gli stessi protagonisti più vecchi.", { poteri: { regioni: 9 }, correnti: { polar: 2 }, assi: { e: 4 } }),
  ], { legge: ["ssnstato", "cura"], eta: 18, ...T }),
  v("rif_case", "casa", "casa", "Le chiavi consegnate, il quartiere no", "A {citta} seicento famiglie ricevono le chiavi. I palazzi sono pronti, l’autobus passa ogni ora e la scuola più vicina è a tre chilometri.", [
    s("Finisci il quartiere prima di costruirne altri", "Una linea di autobus, una scuola, un ambulatorio. Le altre case aspettano un anno.", { una: 0.7, voci: { casa: -1, dialogo: 2, scuola: 1 } }),
    s("Avanti con le case: il resto arriverà", "Altre quattromila chiavi. Il resto, per ora, non arriva.", { voci: { casa: 2.5, sicurezza: -1.5 }, correnti: { rabbia: 2 }, assi: { e: -3 } }),
    s("Affida servizi e negozi ai privati", "Apre un supermercato con la farmacia. L’autobus lo paga il supermercato, finché conviene.", { voci: { casa: 1, industria: 1 }, poteri: { imprese: 4, sindacati: -2 }, assi: { e: 4 } }),
  ], { legge: ["casepop", "inacasa"], eta: 14, ...G }),
  /* ---------- Ambiente ed energia ---------- */
  v("rif_lento", "ambiente", "industria", "Il paese che ha smesso di crescere", "A {citta} si respira meglio, il fiume è balneabile e il corso è pieno di biciclette. Ha chiuso anche {azienda}, centoquaranta posti, e i ragazzi cercano casa a Zurigo.", [
    s("Un piano per lavori utili: cura, scuola, manutenzione", "Metà dei posti tornano, con un altro nome sulla busta paga.", { una: 1, voci: { giovani: 2, territorio: 1 }, poteri: { sindacati: 5 }, assi: { e: -4, a: 3 } }),
    s("Lascia spazio alle imprese pulite", "Aprono tre aziende di batterie. Gli ecologisti si dividono in due assemblee.", { crescita: 0.08, voci: { industria: 2 }, poteri: { imprese: 6, movimenti: -5 }, assi: { e: 3, a: -1 } }),
    s("Tieni la rotta: era questo il patto", "Il fiume resta pulito. A Zurigo aprono un circolo di {citta}.", { voci: { giovani: -2, territorio: 2 }, poteri: { movimenti: 6, imprese: -5 }, assi: { a: 7 } }),
  ], { legge: ["stazionaria", "carbontax", "conservare"], eta: 14, ...G }),
  v("rif_reattore", "energia", "regioni", "Il paese scelto per il reattore", "Dopo anni di studi il primo reattore ha un indirizzo {provincia}. Il sindaco ha saputo dalla radio. In piazza ci sono i trattori e, dall’altro lato, chi spera in mille posti di lavoro.", [
    s("Un referendum tra gli abitanti", "Vince il sì per trecento voti. Nessuno festeggia.", { voci: { dialogo: 2, energia: -1 }, poteri: { regioni: 5 } }),
    s("Compensazioni: bollette gratis per vent’anni", "Il sindaco firma. Tre comuni vicini chiedono di essere scelti anche loro.", { una: 0.7, voci: { energia: 2 }, poteri: { imprese: 4 }, assi: { a: -3 } }),
    s("Si costruisce, punto", "I cantieri partono sotto scorta. I trattori imparano le strade secondarie.", { voci: { energia: 3, dialogo: -2.5 }, poteri: { regioni: -9, movimenti: -8 }, correnti: { ecologia: 5, conflitto: 3 }, assi: { s: 4, a: -4 } }),
  ], { legge: ["nucleare"], eta: 12, ogni: 84 }),
  /* ---------- Regole e poteri ---------- */
  v("rif_capo", "istituzioni", "quirinale", "Chi firma, chi decide", "Da quando la riforma ha dato più peso a chi vince, le leggi passano più in fretta e in aula si parla meno. Un vecchio costituzionalista ha smesso di insegnare: «Il mio corso è diventato storia».", [
    s("Prima di tutto chi vince deve poter governare", "I tuoi approvano. Il professore ti dedica l’ultimo capitolo.", { voci: { uffici: 1 }, poteri: { quirinale: -6, magistratura: -3 }, correnti: { polar: 3 }, assi: { s: 5 } }),
    s("Servono contrappesi: più poteri alla minoranza", "Una modifica piccola, firmata da chi non si parla da anni.", { voci: { dialogo: 2.5, uffici: -1 }, poteri: { quirinale: 6 }, rapporti: -4, assi: { s: -4 } }),
    s("Torniamo a com’era prima", "Il dibattito riparte da zero. Il professore riprende il corso.", { poteri: { quirinale: 5, movimenti: 4 }, correnti: { polar: 2 }, assi: { s: -5 } }),
  ], { legge: ["premierato", "presidenzialismo", "pienipoteri", "acerbo", "frontenazionale", "emergenza", "consigli"], eta: 14, ...T }),
  v("rif_giudici", "giustizia", "magistratura", "Un’inchiesta che non parte", "Un giornale di {citta} pubblica le carte di un appalto gonfiato. In procura il fascicolo resta su una scrivania. Prima della riforma, dicono in molti, sarebbe andata diversamente. Altri ricordano che si perdeva tempo anche allora.", [
    s("Chiedi un’ispezione indipendente", "Il fascicolo si muove. Un sottosegretario annulla le vacanze.", { voci: { giustizia: 2.5, fiducia: 1 }, poteri: { magistratura: 6 }, rapporti: -6 }),
    s("I tempi li decidono i magistrati", "Il giornale continua, una pagina al giorno.", { voci: { giustizia: -1.5, fiducia: -1.5 }, correnti: { rabbia: 2 } }),
    s("Accusa il giornale", "La querela arriva prima dell’inchiesta.", { poteri: { stampa: -9 }, voci: { fiducia: -2.5 }, correnti: { polar: 3 }, assi: { s: 5 } }),
  ], { legge: ["carriere", "giudicigoverno", "informazioneunica"], eta: 14, ...G }),
  /* ---------- Confini e difesa ---------- */
  v("rif_badante", "migranti", "sanita", "La sedia vuota accanto alla nonna", "Con il nuovo piano la badante di {nome} {cognome}, novantun anni, è stata rimpatriata dopo sedici anni in Italia. Il figlio aveva votato per la legge. Lo racconta in un video di quattro minuti.", [
    s("Un’eccezione per chi cura gli anziani", "Quarantamila permessi in un mese. I più duri parlano di resa.", { voci: { sanita: 2 }, poteri: { chiesa: 6 }, correnti: { identita: 3 }, assi: { s: -5 } }),
    s("La legge vale per tutti", "Il video arriva a dieci milioni. La nonna va in una struttura.", { voci: { sanita: -2 }, poteri: { chiesa: -8 }, gruppi: { pen: -3 }, correnti: { polar: 4 }, assi: { s: 7 } }),
    s("Soldi alle famiglie per assumere italiani", "Gli assegni partono. Le domande di lavoro no.", { una: 0.9, voci: { salari: 1 }, assi: { s: 3 } }),
  ], { legge: ["remigrazione"], eta: 8, ogni: 48 }),
  v("rif_armi", "difesa", "pace", "La fabbrica che ha cambiato mestiere", "A {citta} facevano lavatrici, adesso fanno droni. Trecento assunti, stipendi più alti e uno striscione davanti al cancello: «Mio figlio non è un bersaglio». Lo ha scritto un operaio della stessa fabbrica.", [
    s("La sicurezza è anche lavoro", "Il reparto due raddoppia. Lo striscione resta.", { voci: { difesa: 2, industria: 1.5 }, poteri: { movimenti: -6, chiesa: -4 }, assi: { d: 6 } }),
    s("Chiedi che una parte delle linee torni civile", "Pompe di calore al piano terra, droni al primo.", { voci: { difesa: -1, energia: 1.5 }, poteri: { movimenti: 4 }, assi: { d: -4 } }),
    s("Vai a parlare con quell’operaio", "Due ore in mensa senza telecamere. Non cambia niente, tranne lui e te.", { voci: { dialogo: 1.5 }, poteri: { imprese: -4 } }),
  ], { legge: ["spesadifesa", "esercitoue"], eta: 12, ...T }),
  v("rif_disarmo", "difesa", "difesa", "La base trasformata", "La vecchia base militare {provincia} ora è un parco, con un ospedale nella palazzina del comando. Un drone straniero ci vola sopra tutte le settimane. Nessuno ha l’incarico di fermarlo.", [
    s("Accordi con i vicini per sorvegliare il cielo", "Aerei di altri Paesi, pagati da noi. Il drone sparisce.", { una: 0.6, voci: { difesa: 4 }, correnti: { pace: 2 }, assi: { d: 3, u: 3 } }),
    s("Tieni il parco e protesta all’Onu", "L’Onu prende nota. I bambini salutano il drone.", { voci: { difesa: -2 }, poteri: { chiesa: 5, movimenti: 6 }, assi: { d: -6 } }),
    s("Rimetti in piedi una difesa essenziale", "Tremila volontari, metà età media di prima. Le piazze ti chiedono conto.", { una: 1.2, voci: { difesa: 6 }, poteri: { movimenti: -10 }, correnti: { conflitto: 3 }, assi: { d: 7 } }),
  ], { legge: ["senzaesercito", "uscitanato"], eta: 10, ...G }),
  /* ---------- Digitale ---------- */
  v("rif_macchina", "digitale", "tecno", "La macchina ha detto di no", "Un sistema automatico nega il sussidio a {nome} {cognome}, di {citta}. Nessun impiegato sa spiegare perché. Il numero verde risponde, gentile, che la decisione è corretta.", [
    s("Ogni no deve avere una firma umana", "I tempi si allungano. {nome} ottiene il sussidio, e delle scuse.", { voci: { uffici: -2, fiducia: 3 }, correnti: { tecno: -4 } }),
    s("Correggi il programma e vai avanti", "Trovato l’errore: novemila casi uguali. Li risolve la macchina, in un secondo.", { una: 0.2, voci: { uffici: 1.5, digitale: 1 }, correnti: { tecno: 2 } }),
    s("Difendi il sistema: sbaglia meno delle persone", "È vero, dicono le statistiche. {nome} non è una statistica.", { voci: { fiducia: -2.5, digitale: 1.5 }, correnti: { rabbia: 3, tecno: 4 }, assi: { e: 2 } }),
  ], { legge: ["ministroia", "cybersyn", "cloud", "statominimo", "tecnocrazia"], eta: 10, ...G }),
];
