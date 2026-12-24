/* Vicende sulla tenuta della democrazia, sulla Nato e su Israele e Palestina. Personaggi e fatti sono inventati dal gioco. */
import type { Vicenda } from "../motore/tipi";
import { giu, s, su, v } from "./formule-vicende";
export const MONDO_E_REGOLE: Vicenda[] = [
  v("emergenzaprop", "istituzioni", "polar", "Un ministro propone poteri speciali", "Dopo la terza notte di scontri, sul tavolo del governo arriva una bozza: sei mesi di decreti senza conversione, cortei autorizzati uno per uno. «È temporaneo», dice chi l’ha scritta.", [
    s("Strappa la bozza", "La notizia esce lo stesso. Una parte dei tuoi elettori voleva più durezza.", { gruppi: { pen: -2, aut: -1 }, poteri: { magistratura: -4, quirinale: -5 }, voci: { sicurezza: -1 }, assi: { s: -3 } }),
    s("Solo qualche divieto, per un mese", "Le piazze si svuotano. Il mese diventa tre, e nessuno chiede perché.", { voci: { sicurezza: 2, dialogo: -2 }, poteri: { movimenti: 6, magistratura: 4 }, assi: { s: 5 } }, { speciale: "ordine:piazza:-6" }),
    s("Approvala così com’è", "I giornali stranieri usano una parola che in Italia non si usava da ottant’anni.", { voci: { sicurezza: 3, fiducia: -2 }, gruppi: { pen: 2, gio: -5, pub: -2 }, poteri: { quirinale: 9, bruxelles: -7, movimenti: 9 }, correnti: { polar: 5 }, assi: { s: 9 } }, { speciale: "ordine:tutto:-7" }),
  ], { se: [su("polar", 62), su("conflitto", 52)], ogni: 60 }),
  v("caserma", "sicurezza", "rabbia", "Voci di caserma", "Una chat di quaranta ufficiali finisce ai giornali: frasi sul Parlamento, un elenco di nomi, la data di una cena. Forse sono sfoghi. Il generale {cognome} minimizza.", [
    s("Sospendi tutti e consegna le carte ai giudici", "Trentotto sospesi. In caserma si parla di processo alle opinioni.", { voci: { difesa: -2, fiducia: 2 }, poteri: { magistratura: -4 }, gruppi: { pen: -1 }, assi: { s: -3 } }, { speciale: "ordine:divise:7" }),
    s("Un’inchiesta interna, senza clamore", "Il rapporto arriva in due mesi: undici pagine, tre trasferimenti.", { voci: { fiducia: -2 }, poteri: { stampa: 4 } }, { speciale: "ordine:divise:-4" }),
    s("Difendi i militari dalle polemiche", "Applausi dove servono poco. Nella chat, quella nuova, qualcuno scrive che adesso si può.", { gruppi: { pen: 1, gio: -3 }, voci: { fiducia: -3 }, correnti: { polar: 3 }, assi: { s: 6 } }, { speciale: "ordine:divise:-9" }),
  ], { se: [su("clima", 38)], ogni: 90 }),
  v("cronista", "giustizia", "stampa", "Perquisita una redazione", "All’alba la polizia porta via i computer di {nome} {cognome}, che da mesi scrive di appalti. La procura cerca una fonte dentro un ministero.", [
    s("Legge a tutela delle fonti", "Le redazioni ringraziano. Due inchieste scomode, sul tuo governo, ripartono.", { poteri: { stampa: -7, magistratura: 3 }, consenso: -0.8, voci: { fiducia: 2 }, assi: { s: -4 } }, { speciale: "ordine:parola:6" }),
    s("«Decidono i giudici»", "È vero, ed è anche comodo. Gli altri cronisti cambiano argomento.", { poteri: { stampa: 5 }, voci: { fiducia: -1 } }, { speciale: "ordine:parola:-3" }),
    s("Apri un’inchiesta sulle fughe di notizie", "Le fughe finiscono. Anche le notizie.", { poteri: { stampa: 10 }, correnti: { polar: 3 }, capitale: 6, voci: { fiducia: -2 }, assi: { s: 5 } }, { speciale: "ordine:parola:-9" }),
  ], { ogni: 70 }),
  v("articolosette", "europa", "bruxelles", "L’Europa avvia l’articolo 7", "Il Parlamento europeo vota: in Italia c’è un rischio evidente per lo Stato di diritto. È il primo passo di una procedura che può arrivare a sospendere il diritto di voto.", [
    s("Cambia le norme contestate", "Il fascicolo si chiude a metà. I tuoi parlano di resa.", { poteri: { bruxelles: 10, magistratura: -5 }, capitale: -10, assi: { u: 5, s: -4 } }, { speciale: "ordine:giudici:9" }),
    s("Prendi tempo con un tavolo tecnico", "Sei riunioni, un comunicato comune, nessuna norma cambiata.", { poteri: { bruxelles: -3 }, spread: 10 }, { prova: { k: "bruxelles", min: 36 }, male: { esito: "La Commissione non aspetta: una parte dei fondi è congelata.", eff: { poteri: { bruxelles: -8 }, una: 1.5, spread: 22 } } }),
    s("Porta la gente in piazza contro Bruxelles", "Piazza piena, bandiere, un inno. I fondi restano fermi.", { poteri: { bruxelles: -12 }, una: 2, correnti: { identita: 5, polar: 4 }, gruppi: { aut: 1, ipr: -4 }, assi: { u: -8 } }, { speciale: "ordine:giudici:-3" }),
  ], { se: [giu("democrazia", 60)], ogni: 40 }),
  v("sciopero_generale", "lavoro", "conflitto", "Sciopero per la libertà di sciopero", "Per la prima volta da decenni i sindacati si fermano per una ragione politica. Treni, scuole, porti. Gli organizzatori parlano di sei milioni di persone.", [
    s("Ricevi i sindacati e ritira i divieti", "Si torna al lavoro il giorno dopo. Chi ti voleva inflessibile prende nota.", { poteri: { sindacati: -10, movimenti: -5 }, capitale: -8, correnti: { conflitto: -5 }, assi: { s: -5, e: -2 } }, { speciale: "ordine:piazza:9" }),
    s("Precetta i trasporti", "I treni ripartono con metà del personale. I tribunali del lavoro si riempiono.", { voci: { dialogo: -2 }, poteri: { sindacati: 7, imprese: -4 }, gruppi: { ope: -4, ipr: 2 }, assi: { s: 4 } }, { speciale: "ordine:piazza:-4" }),
    s("Licenziamenti esemplari", "Quattrocento lettere in una mattina. Le foto fanno il giro d’Europa.", { gruppi: { ope: -8, pub: -6, ipr: 1 }, poteri: { sindacati: 14, movimenti: 9, bruxelles: -6 }, correnti: { conflitto: 8 }, assi: { s: 8, e: 4 } }, { speciale: "ordine:piazza:-10" }),
  ], { se: [giu("democrazia", 56), su("conflitto", 50)], ogni: 40 }),
  v("sigonella", "difesa", "golfo", "Sigonella, una richiesta nella notte", "Washington chiede di usare la base per colpire obiettivi in Medio Oriente. I trattati permettono le operazioni tecniche, non gli attacchi senza il sì del governo.", [
    s("No agli attacchi, sì ai voli di soccorso", "Gli aerei decollano da un’altra parte. A Washington qualcuno tira fuori una cartina del 1985.", { mondo: { dazi: 4 }, correnti: { pace: -4 }, gruppi: { gio: 2, ipr: -1 }, assi: { d: -4 } }),
    s("Autorizza, e informa il Parlamento", "L’Aula si divide in tre. La base torna su tutte le mappe, anche su quelle sbagliate.", { correnti: { pace: 6 }, mondo: { golfo: 2 }, poteri: { movimenti: 7, quirinale: -2 }, voci: { dialogo: 1 }, assi: { d: 5 } }),
    s("Autorizza senza dirlo", "Lo scopre un radioamatore di {provincia}, con lo scontrino del bar ancora in mano.", { correnti: { pace: 8, polar: 3 }, voci: { fiducia: -3 }, poteri: { stampa: 6, movimenti: 9 }, assi: { d: 6 } }),
  ], { se: [su("golfo", 54)], ogni: 60 }),
  v("ghedi", "difesa", "pace", "In cinquantamila davanti alla base di Ghedi", "Suore, centri sociali, scout, vecchi obiettori. Chiedono di portare via le bombe atomiche americane, che il governo non ha mai confermato né smentito di avere.", [
    s("Conferma la verità e apri un confronto", "Per la prima volta un governo dice quello che tutti sanno. Gli alleati sono furiosi per il metodo.", { voci: { fiducia: 3 }, correnti: { pace: -3 }, poteri: { stampa: -4, quirinale: 4 }, mondo: { dazi: 2 }, assi: { d: -2 } }),
    s("Nessun commento, come sempre", "Il silenzio regge un’altra settimana. La piazza prenota i pullman per il mese dopo.", { correnti: { pace: 3 }, voci: { fiducia: -1 } }),
    s("Chiedi agli Stati Uniti di riportarle a casa", "Si apre una trattativa lunga anni. I Paesi dell’Est chiedono chi proteggerà loro.", { correnti: { pace: -8 }, poteri: { chiesa: -5, quirinale: 6, bruxelles: -3 }, voci: { difesa: -2 }, mondo: { dazi: 3 }, assi: { d: -7 } }),
  ], { se: [su("pace", 56)], ogni: 80 }),
  v("baltico", "difesa", "est", "La telefonata da Tallinn", "Droni su un deposito di gas, cavi tagliati, un villaggio al buio. L’Estonia invoca l’articolo 5. Mosca parla di provocazione.", [
    s("Manda subito gli aerei italiani", "Dodici caccia e trecento persone. La madre di un aviere viene intervistata ogni sera.", { voci: { difesa: 3 }, una: 0.6, poteri: { bruxelles: 6, chiesa: 3 }, correnti: { pace: 6 }, mondo: { est: 3, gas: 3 }, assi: { d: 7, u: 3 } }),
    s("Solidarietà, prove e poi si vede", "Due settimane di riunioni. A Tallinn la chiamano prudenza con la voce di chi la chiama in un altro modo.", { poteri: { bruxelles: -5 }, voci: { difesa: -1 }, mondo: { est: 2 }, assi: { d: 0 } }),
    s("Prova a parlare con Mosca", "Una linea si apre. Metà d’Europa si chiede a nome di chi stai parlando.", { mondo: { est: -5 }, poteri: { bruxelles: -8 }, correnti: { pace: -4 }, assi: { d: -6, u: -4 } }, { prova: { k: "leadership", min: 58 }, male: { esito: "Mosca pubblica metà della telefonata, la metà che le conviene.", eff: { poteri: { bruxelles: -10 }, consenso: -1.5, mondo: { est: 2 } } } }),
  ], { se: [su("est", 58)], ogni: 90 }),
  v("flottiglia", "difesa", "golfo", "Una flottiglia verso Gaza", "Trentadue barche con farina e medicine, a bordo anche italiani: {nome} {cognome}, infermiera, scrive ogni sera ai figli. La marina israeliana avverte che le fermerà.", [
    s("Una nave militare le accompagna", "La fregata si ferma al limite delle acque contese. Le barche vengono abbordate a vista.", { correnti: { pace: -5 }, poteri: { movimenti: -7 }, una: 0.05, mondo: { golfo: 2 }, gruppi: { ipr: -1, gio: 2 }, assi: { d: -4 } }),
    s("Tratta un corridoio con Cipro e la Chiesa", "Metà del carico arriva davvero. Chi è a bordo lo chiama un compromesso, chi mangia non lo chiama in nessun modo.", { poteri: { chiesa: -7 }, mondo: { golfo: -2 }, capitale: -8, assi: { d: -1, u: 2 } }, { prova: { k: "bruxelles", min: 42 }, male: { esito: "Nessuno garantisce il corridoio. Le barche vengono fermate comunque.", eff: { capitale: -8, poteri: { movimenti: 5 } } } }),
    s("Sconsiglia il viaggio", "Le barche vengono fermate, gli italiani rimpatriati dopo quattro giorni di cella. I porti si fermano.", { poteri: { movimenti: 10, sindacati: 5 }, correnti: { pace: 5 }, gruppi: { gio: -3, aut: 1 }, assi: { d: 4 } }),
  ], { se: [su("golfo", 50)], ogni: 60 }),
  v("atenei", "scuola", "movimenti", "Gli accordi con le università israeliane", "Il senato accademico {provincia} vota per sospenderli. Un gruppo di studenti ebrei racconta di non sentirsi più al sicuro in facoltà. Entrambe le cose sono vere nella stessa settimana.", [
    s("Decidono gli atenei, tutela per tutti", "Alcuni sospendono, altri no. Uno sportello contro l’odio apre in ogni facoltà, con pochi soldi.", { una: 0.05, voci: { dialogo: 2 }, poteri: { movimenti: -3 }, gruppi: { pen: -1 }, assi: { s: -2 } }),
    s("Vieta le sospensioni", "La ricerca continua sulla carta. Diciotto rettorati occupati.", { poteri: { movimenti: 9 }, voci: { scuola: -1, dialogo: -1 }, gruppi: { gio: -4, aut: 1 }, assi: { d: 4, s: 3 } }),
    s("Sospendi tutti gli accordi", "Festa nei cortili. Due progetti sui tumori infantili si fermano a metà.", { poteri: { movimenti: -8 }, voci: { sanita: -1, digitale: -1 }, gruppi: { gio: 3, ipr: -2 }, correnti: { polar: 3 }, assi: { d: -6 } }),
  ], { se: [su("golfo", 48), su("movimenti", 46)], ogni: 60 }),
  v("caschi", "difesa", "golfo", "Soldati italiani a Gaza?", "La forza internazionale cerca un comando. Gli Stati Uniti propongono l’Italia: millecinquecento militari, regole d’ingaggio ancora in bianco.", [
    s("Sì, con mandato dell’Onu e del Parlamento", "Partono in marzo. Ogni famiglia di {provincia} conosce qualcuno.", { costo: 0.5, voci: { difesa: 2 }, mondo: { golfo: -5 }, poteri: { bruxelles: 5, quirinale: -2 }, gruppi: { pen: -1 }, assi: { d: 2, u: 3 } }),
    s("Solo medici, genieri e ospedali", "Un ospedale da campo, duecento letti, una fila che comincia all’alba.", { costo: 0.15, poteri: { chiesa: -6 }, mondo: { golfo: -1.5 }, voci: { difesa: -1 }, assi: { d: -2 } }),
    s("No: non è compito nostro", "Il comando va ad altri, insieme ai contratti della ricostruzione.", { poteri: { imprese: 4, bruxelles: -4 }, mondo: { golfo: 1 }, gruppi: { aut: 1, ipr: -2 }, assi: { d: -3, u: -4 } }),
  ], { se: [su("golfo", 44)], ogni: 120 }),
  v("liste", "istituzioni", "fiducia", "Una lista esclusa per un timbro", "Alla vigilia delle comunali una lista d’opposizione viene esclusa: manca un timbro, e il funzionario che doveva metterlo era in ferie.", [
    s("Riammettila con un decreto", "Vince in due quartieri, contro di te.", { voci: { fiducia: 2 }, consenso: -0.6, capitale: -4, assi: { s: -2 } }, { speciale: "ordine:voto:5" }),
    s("La legge è uguale per tutti", "Il tribunale riammette la lista dopo il voto. Le schede sono già state contate.", { voci: { fiducia: -3 }, correnti: { rabbia: 3 }, capitale: 3 }, { speciale: "ordine:voto:-6" }),
  ], { se: [giu("democrazia", 66)], ogni: 60 }),
  v("volantini", "istituzioni", "rabbia", "Volantini nella metropolitana", "Li stampa qualcuno di notte, su carta velina. Una frase sola: «Non è per sempre». La polizia ne ha raccolti undicimila.", [
    s("Falli circolare", "In una settimana la frase è sui muri di quaranta città.", { capitale: -6, consenso: -0.3 }, { speciale: "resiste:9" }),
    s("Non esporti: è una trappola", "Tre ragazzi vengono arrestati. Uno è figlio di un tuo amico.", { voci: { fiducia: -1 }, capitale: 3 }, { speciale: "resiste:-4" }),
  ], { ruolo: "opposizione", se: [giu("democrazia", 40)], ogni: 24 }),
];
