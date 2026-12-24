/* Le settimane di campagna elettorale: tre momenti, ogni volta diversi. Chi promette molto prende voti oggi e consegna un conto a chi governerà domani. Fatti e persone sono inventati. */
import type { Vicenda } from "../motore/tipi";
import { giu, s, su, v } from "./formule-vicende";
const c = { ruolo: "campagna" as const, ogni: 100 };
export const CAMPAGNA: Vicenda[] = [
  v("c_confronto", "istituzioni", "stampa", "Novanta minuti in televisione", "La rete più vista d’Italia offre un confronto tra i candidati alla guida del governo. Il tuo staff è diviso: chi parla male perde tutto in una frase.", [
    s("Accetta e attacca", "Alla domanda sui conti rispondi con tre numeri giusti. Il giorno dopo si parla solo di quello.", { voti: 1.6, correnti: { polar: 3 }, rapporti: -4 }, { prova: { k: "leadership", min: 57 }, male: { esito: "Sbagli il prezzo di un litro di latte. La clip fa undici milioni di visualizzazioni.", eff: { voti: -1.8, correnti: { polar: 3 }, rapporti: -4 } } }),
    s("Accetta e resta prudente", "Nessun errore, nessun ricordo. I giornali scrivono: pareggio.", { voti: 0.3, rapporti: -6 }),
    s("Rifiuta", "La sedia vuota resta inquadrata per tutta la sera. In compenso hai fatto quattro comizi.", { voti: -0.6, poteri: { stampa: -4 }, rapporti: 7 }),
  ], c),
  v("c_promessa", "conti", "spread", "La promessa che sposta voti", "Il sondaggista posa un foglio sul tavolo. Un bonus da 300 euro a famiglia, da annunciare venerdì, vale quasi due punti. L’economista della campagna chiede chi paga.", [
    s("Annuncialo con una data", "Applausi e prime pagine. I mercati prendono nota, gli alleati prudenti anche.", { voti: 1.7, spread: 14, costo: 1.8, assi: { e: -3 } }),
    s("Promettilo, ma solo se i conti lo permettono", "Metà titolo, metà voti. Nessuno potrà dire che hai mentito.", { voti: 0.5, rapporti: -3 }),
    s("Di’ che i soldi non ci sono", "Una sera di fischi e tre giorni di elogi da chi non ti vota.", { voti: -0.9, spread: -7, poteri: { bruxelles: 4, quirinale: 4 } }),
  ], c),
  v("c_alleato", "istituzioni", "dialogo", "L’alleato parla troppo", "A otto giorni dal voto un leader della tua coalizione dice in radio il contrario del programma comune. Le agenzie ti chiedono: qual è la vostra linea?", [
    s("Smentiscilo davanti a tutti", "La linea è chiara. Il telefono dell’alleato squilla a vuoto per due giorni.", { voti: 0.7 }, { speciale: "sgarbo:14" }),
    s("«Siamo una coalizione plurale»", "Nessuno litiga. Gli indecisi si chiedono chi governerebbe davvero.", { voti: -0.7 }, { speciale: "sgarbo:-5" }),
    s("Cambia la linea comune", "L’alleato incassa. Una parte dei tuoi si sente presa in giro.", { voti: -0.2 }, { speciale: "sgarbo:-12" }),
  ], c),
  v("c_dossier", "giustizia", "stampa", "Una busta senza mittente", "Dentro ci sono i messaggi privati di {nome} {cognome}, candidato avversario in un collegio in bilico. Sono veri, e non c’entrano niente con la politica.", [
    s("Falli arrivare a un giornale amico", "Il candidato si ritira. Due settimane dopo qualcuno chiede da dove venivano.", { voti: 1.2, correnti: { polar: 5, rabbia: 2 }, poteri: { quirinale: -5, stampa: -3 }, voci: { dialogo: -2 } }, { prova: { k: "magistratura", min: 47 }, male: { esito: "In tre giorni la procura risale al tuo comitato. Il titolo non è più sul candidato, è su di te.", eff: { voti: -1.4, correnti: { polar: 4 }, poteri: { quirinale: -5, magistratura: -4 } } } }),
    s("Consegna tutto alla polizia", "Un gesto pulito e poco visibile. {cognome} ti telefona, a voce bassa.", { voti: 0.3, voci: { dialogo: 1, fiducia: 1 }, poteri: { magistratura: 4 }, rapporti: -4 }),
    s("Racconta in pubblico che cosa hai ricevuto", "Ti danno ragione in molti. Il tema della settimana però diventa quello, non il tuo.", { voti: -0.4, voci: { fiducia: 2 }, poteri: { stampa: 3 }, correnti: { polar: 2 } }),
  ], c),
  v("c_soldi", "istituzioni", "patrimoni", "Chi paga gli ultimi manifesti", "La cassa è vuota. Un grande gruppo dei trasporti offre un contributo alto, regolare e pubblico. Tra un anno chiederà un incontro su una concessione.", [
    s("Accetta il contributo", "Manifesti in ogni stazione. Il nome del donatore è a pagina trentuno del rendiconto, dove prima o poi qualcuno arriva.", { voti: 1.1, poteri: { patrimoni: 9, imprese: 3 }, voci: { fiducia: -2 }, correnti: { rabbia: 3 } }),
    s("Raccogli venti euro alla volta", "Trentamila donatori in dieci giorni. I volontari non dormono.", { voti: 0.4, rapporti: -11, poteri: { patrimoni: -4 } }),
    s("Fai a meno dei manifesti", "Meno rumore, meno debiti. In periferia chiedono se ti sei ritirato.", { voti: -0.8, voci: { fiducia: 1 }, rapporti: 3 }),
  ], c),
  v("c_periferia", "sicurezza", "rabbia", "Fischi in periferia", "A {citta} il palco è montato tra due palazzi con l’ascensore rotto. Prima ancora che tu parli, cinquanta persone fischiano.", [
    s("Scendi dal palco e ascolta", "Quaranta minuti senza microfono. Il video più visto è quello di una signora che ti parla sopra.", { voti: 0.9, rapporti: -9, correnti: { rabbia: -3 } }),
    s("Fai il discorso previsto", "Il discorso è buono. Al telegiornale si sentono solo i fischi.", { voti: -0.5, rapporti: 2 }),
    s("Dai la colpa a chi governa quella città", "Metà piazza applaude, l’altra metà litiga con la prima.", { voti: 0.4, correnti: { polar: 4, rabbia: 3 }, poteri: { regioni: -7 } }),
  ], c),
  v("c_liste", "istituzioni", "movimenti", "L’ultimo posto in lista", "Resta un posto sicuro. Lo chiedono {nome} {cognome}, volto molto amato della televisione, e una dirigente che ha tenuto aperte le sezioni quando non c’era nessuno.", [
    s("Il volto televisivo", "I sondaggi salgono in una notte. In sezione qualcuno restituisce le chiavi.", { voti: 1.3 }, { speciale: "unita:-9" }),
    s("La dirigente", "Nessun titolo. Quattromila volontari ricominciano a telefonare. Il volto televisivo si candida con altri.", { voti: -0.5 }, { speciale: "unita:7" }),
    s("Offri il posto a un alleato", "Ti costa due musi lunghi e ti compra una settimana di pace in coalizione.", { voti: -0.2 }, { speciale: "sgarbo:-10" }),
  ], c),
  v("c_tasse", "conti", "imprese", "La domanda sulle tasse", "In diretta radio un ascoltatore chiede: se vincete, io pago di più o di meno? Guadagna quarantaduemila euro e aspetta un sì o un no.", [
    s("«Di meno»", "È la risposta che voleva. Da domani la chiederanno anche gli altri trentamila.", { voti: 1.1, spread: 9, costo: 1.4, assi: { e: 3 } }, { prova: { k: "deficit", max: 53 }, male: { esito: "«Con questi conti?», chiede il giornalista. Hai otto secondi di silenzio, ed è quello il video che gira.", eff: { voti: -0.8, spread: 6 } } }),
    s("«Lo stesso, ma con servizi migliori»", "Un applauso cortese. Il giornalista passa alla domanda dopo.", { voti: 0.4, rapporti: -3 }),
    s("«Dipende da quanto hanno gli altri»", "I tuoi più convinti applaudono, gli autonomi cambiano stazione.", { voti: -0.3, gruppi: { pre: 4, gio: 2, aut: -5, ipr: -5 }, assi: { e: -6 } }, { speciale: "unita:4" }),
  ], c),
  v("c_social", "digitale", "piattaforme", "Il montaggio perfetto", "L’agenzia digitale mostra un video di quindici secondi. L’avversario sembra ridere di un terremotato: la frase è vera, la risata è di un altro giorno.", [
    s("Pubblicalo", "Nove milioni di visualizzazioni prima della smentita. La smentita ne fa duecentomila.", { voti: 1.3, correnti: { polar: 6, rabbia: 3 }, poteri: { stampa: -6 }, voci: { dialogo: -3 } }, { prova: { k: "stampa", min: 46 }, male: { esito: "Il video originale esce la sera stessa. Per una settimana si parla del tuo montaggio, e il terremotato va in televisione.", eff: { voti: -1.5, correnti: { polar: 5 }, poteri: { stampa: -7 } } } }),
    s("Pubblica la frase intera, senza trucchi", "Fa molto meno rumore. Un paio di giornalisti lo notano.", { voti: 0.3, poteri: { stampa: 3 }, rapporti: -3 }),
    s("Licenzia l’agenzia", "Resti senza strategia digitale a dodici giorni dal voto, e dormi bene.", { voti: -0.8, voci: { fiducia: 1, dialogo: 1 }, poteri: { stampa: 4 } }),
  ], c),
  v("c_moderati", "istituzioni", "polar", "Gli indecisi sono al centro", "Un sondaggio riservato: tre milioni di persone sceglieranno all’ultimo. Vogliono toni bassi. La tua base invece vuole sangue.", [
    s("Parla agli indecisi", "Giacca chiara, frasi brevi, nessun insulto. I tuoi più accesi disdicono i pullman.", { voti: 1, correnti: { polar: -3 } }, { speciale: "unita:-8", prova: { k: "polar", max: 64 }, male: { esito: "Di indecisi ne sono rimasti pochi: il Paese ha già scelto da che parte stare. Restano i tuoi, delusi.", eff: { voti: -0.4 } } }),
    s("Carica la tua base", "La piazza finale è la più grande degli ultimi dieci anni. Gli indecisi la guardano da casa.", { voti: 0.5, correnti: { polar: 6 } }, { speciale: "unita:7" }),
    s("Un discorso per tutti e due", "Il discorso accontenta chi l’ha scritto.", { voti: -0.4, rapporti: 3 }),
  ], c),
  v("c_sindacato", "lavoro", "sindacati", "L’assemblea in fabbrica", "Alla {azienda} il turno di notte vota oggi se scioperare. Ti invitano a parlare. Fuori dal cancello c’è anche la titolare, che vuole vederti prima.", [
    s("Entra in assemblea", "Parli dopo un operaio che ha detto tutto meglio di te. Ti stringono la mano in molti.", { voti: 0.5, gruppi: { ope: 4, ipr: -5 }, poteri: { sindacati: 6, imprese: -7 }, assi: { e: -5 } }),
    s("Incontra prima la titolare", "Ti mostra gli ordini persi. In assemblea, dopo, ti chiedono perché sei in ritardo.", { voti: 0.3, gruppi: { ipr: 5, aut: 2, ope: -4 }, poteri: { imprese: 7, sindacati: -6 }, assi: { e: 5 } }),
    s("Manda un messaggio e tira dritto", "Il messaggio viene letto ad alta voce. Qualcuno ride.", { voti: -0.5, rapporti: 4 }),
  ], c),
  v("c_malore", "sanita", "sanita", "Notte in pronto soccorso", "Dopo il comizio di {citta} un tuo collaboratore si sente male. Undici ore di attesa su una sedia, e tu sei lì con lui.", [
    s("Racconta tutto domani in conferenza stampa", "Il direttore dell’ospedale manda i dati veri: mancano nove medici. Il tema è tuo.", { voti: 1, poteri: { regioni: -6 }, correnti: { rabbia: 2 } }),
    s("Tieni la storia per te", "Lo sanno in tre. Uno di loro, prima o poi, lo dirà.", { voti: -0.2, rapporti: 5, voci: { fiducia: 1 } }, { speciale: "unita:5" }),
    s("Prometti nove medici a quell’ospedale", "Li conteranno. Negli altri ospedali chiedono: e noi?", { voti: 1.2, costo: 1.1, voci: { sanita: 1 }, correnti: { rabbia: 2 } }),
  ], c),
  v("c_estero", "europa", "vicini", "Un appoggio imbarazzante", "Il leader di un governo straniero molto discusso dice in un’intervista che spera nella tua vittoria. Metà Italia lo ammira, l’altra metà non lo sopporta.", [
    s("Ringrazia", "I tuoi rilanciano il video. Le cancellerie europee chiedono chiarimenti.", { voti: 0.6, poteri: { bruxelles: -8, quirinale: -5 }, correnti: { polar: 4 } }, { speciale: "unita:4", prova: { k: "identita", min: 53 }, male: { esito: "Fuori dalla tua base la frase non piace a nessuno. Gli avversari la stampano sui manifesti.", eff: { voti: -0.8, poteri: { bruxelles: -8, quirinale: -5 } } } }),
    s("«Decidono gli italiani»", "La risposta giusta. Per due giorni ti chiedono solo quello.", { voti: -0.2, poteri: { quirinale: 3 }, rapporti: -3 }),
    s("Prendi le distanze con durezza", "Bruxelles apprezza. Una fetta dei tuoi voleva sentirti dire altro.", { voti: 0.5, poteri: { bruxelles: 7 } }, { speciale: "unita:-5" }),
  ], c),
  v("c_silenzio", "istituzioni", "rabbia", "L’ultima sera", "Venerdì, ultimo comizio prima del silenzio. Hai voce per una sola cosa. Gli ultimi sondaggi riservati dicono che la partita è aperta.", [
    s("Attacca l’avversario per nome", "Quaranta minuti di fuoco. Lunedì, se servirà un accordo, sarà più difficile.", { voti: 0.6, correnti: { polar: 5 }, voci: { dialogo: -2 } }, { speciale: "unita:3" }),
    s("Presenta la squadra di governo", "Nomi e facce. Chi non è salito sul palco se ne accorge.", { voti: 0.9 }, { speciale: "unita:-6" }),
    s("Parla solo di come andare a votare", "Sembra poco. In tre città le code ai seggi durano fino a sera.", { voti: 0.4, voci: { fiducia: 2 }, rapporti: -5 }),
  ], c),
  v("c_vantaggio", "istituzioni", "stampa", "In testa, sulla carta", "Tutti gli istituti ti danno avanti. I tuoi cominciano a parlare di ministeri ad alta voce, anche al ristorante.", [
    s("Fai trapelare la squadra", "Rassicura mercati e moderati. Gli esclusi smettono di fare campagna.", { voti: 0.4, spread: -8 }, { speciale: "unita:-9" }),
    s("Imponi il silenzio a tutti", "Disciplina ferrea, facce scure. Nessuno sbaglia più una parola.", { voti: 0.3, rapporti: -8 }),
    s("«Abbiamo già vinto»", "Un brindisi filmato da un tavolo vicino. Molti dei tuoi, domenica, vanno al mare.", { voti: -1.4 }, { speciale: "unita:4" }),
  ], { ...c, se: [su("vantaggio", 1.5)] }),
  v("c_rimonta", "istituzioni", "rabbia", "Sotto nei sondaggi", "Mancano due settimane e i numeri sono brutti. In riunione qualcuno propone di cambiare tutto, qualcun altro guarda già al congresso.", [
    s("Cambia tema e squadra", "Tre giorni di confusione, poi il messaggio nuovo comincia a passare.", { voti: 1.3, rapporti: -14 }),
    s("Insisti", "La coerenza paga, ma di solito dopo le elezioni.", { voti: -0.4 }, { speciale: "unita:3" }),
    s("Cerca un accordo di desistenza", "In sei collegi non vi farete la guerra. Gli elettori leggono la parola accordo e storcono il naso.", { voti: 0.6, voci: { fiducia: -2 }, correnti: { rabbia: 3 } }),
  ], { ...c, se: [giu("vantaggio", -1.5)] }),
];
