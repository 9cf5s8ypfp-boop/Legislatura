/* Altre vicende: singole, ma con luoghi e nomi che cambiano. La seconda parte è per chi sta all'opposizione. */
import type { Vicenda } from "../motore/tipi";
import { giu, s, su, v } from "./formule-vicende";
const OPP = { ruolo: "opposizione" as const };
export const ALTRE: Vicenda[] = [
  v("fallimento", "imprese", "industria", "La {azienda} non paga gli stipendi", "Novecento dipendenti {provincia}, tre mesi arretrati. I proprietari, un fondo di Londra, dicono che il mercato è cambiato.", [
    s("Un prestito pubblico, con garanzie", "Gli stipendi arrivano. Tra un anno si saprà se era un ponte o un pozzo.", { voci: { industria: 2 }, una: 0.3, gruppi: { ope: 3 }, poteri: { bruxelles: -3 }, assi: { e: -4 } }),
    s("La fabbrica ai lavoratori, in cooperativa", "In trecento ci mettono la liquidazione. Gli altri se ne vanno.", { voci: { salari: 1, industria: -1 }, gruppi: { ope: 3, ipr: -1 }, poteri: { sindacati: 4, patrimoni: -3 }, assi: { e: -5 } }),
    s("Cerca un compratore, senza soldi pubblici", "Arriva un’offerta per i macchinari, non per le persone.", { gruppi: { ope: -5, ipr: 2 }, poteri: { sindacati: -5 }, correnti: { conflitto: 3 }, assi: { e: 5 } }),
  ], { se: [giu("industria", 54)], ogni: 50 }),
  v("contratto", "lavoro", "sindacati", "Metalmeccanici, il contratto è scaduto da due anni", "Un milione e mezzo di persone. Le aziende offrono sessanta euro, i sindacati ne chiedono duecentottanta.", [
    s("Sgrava le aziende che firmano", "Si chiude a centosettanta. Il conto lo pagano i contribuenti.", { voci: { salari: 4 }, costo: 1.1, gruppi: { ope: 5, aut: -2 }, poteri: { sindacati: 4, imprese: 4 } }),
    s("Schierati con i sindacati", "Le aziende firmano per forza. Alcune, poi, assumono all’estero.", { voci: { salari: 4, industria: -3 }, gruppi: { ope: 6, ipr: -4 }, poteri: { sindacati: 8, imprese: -9 }, assi: { e: -7 } }),
    s("È una faccenda tra privati", "Trentadue ore di sciopero. Alla fine firmano a novantacinque.", { voci: { salari: 1 }, gruppi: { ope: -4 }, poteri: { imprese: 5, sindacati: -4 }, correnti: { conflitto: 5 }, assi: { e: 5 } }),
  ], { ogni: 60 }),
  v("algometro", "lavoro", "tecno", "Contabili, traduttori e grafici fuori dal lavoro", "Gli ordini professionali contano ottantamila iscritti in meno in un anno. Non è una crisi: è un programma da trenta euro al mese.", [
    s("Un reddito ponte per chi cambia mestiere", "Un anno per imparare altro. A cinquantotto anni non basta.", { voci: { salari: 1 }, costo: 0.8, gruppi: { imp: 4, aut: 3, ope: -2 } }),
    s("Obbliga a dichiarare il lavoro fatto dalle macchine", "I clienti leggono l’etichetta e comprano lo stesso.", { voci: { digitale: -2 }, gruppi: { imp: 2, ipr: -2 }, poteri: { piattaforme: -5 }, assi: { e: -3 } }),
    s("Taglia le tasse a chi si mette in proprio", "Nascono trentamila ditte di una persona sola.", { gruppi: { aut: 4, pub: -2 }, costo: 0.5, poteri: { sindacati: -3 }, assi: { e: 5 } }),
  ], { dal: 4, ogni: 70 }),
  v("affitti", "casa", "casa", "Sfrattata la maestra di {citta}", "Insegna da undici anni nella stessa scuola. Il proprietario ne farà tre appartamenti per turisti. I genitori degli alunni dormono sulle scale per fermare l’ufficiale giudiziario.", [
    s("Blocca gli sfratti per chi lavora nei servizi pubblici", "La maestra resta. I proprietari vendono, o fanno causa.", { voci: { casa: 2 }, gruppi: { pub: 4, ipr: -4, aut: -2 }, poteri: { patrimoni: -6 }, assi: { e: -6 } }),
    s("Un fondo per affittare alle maestre e agli infermieri", "Seimila case trovate. Ne servivano novantamila.", { voci: { casa: 2 }, una: 0.6, gruppi: { pub: 3, pre: -2 } }),
    s("La legge è legge", "Lo sfratto avviene alle sette del mattino. La foto è sui giornali alle otto.", { gruppi: { pre: -4, ipr: 3, gio: -3 }, poteri: { patrimoni: 4, chiesa: -3 }, correnti: { rabbia: 3 } }),
  ], { se: [giu("casa", 54)], ogni: 56 }),
  v("scuolafredda", "scuola", "scuola", "In classe con il cappotto", "A {citta} si fa lezione a undici gradi. Le caldaie hanno quarant’anni e il Comune dice che i soldi erano arrivati, ma con il modulo sbagliato.", [
    s("Manda i soldi direttamente alle scuole", "I presidi comprano caldaie. I Comuni chiedono a che cosa servono i Comuni.", { voci: { scuola: 3 }, una: 0.5, poteri: { regioni: -5 } }),
    s("Una squadra dello Stato per i Comuni in difficoltà", "Sessanta ingegneri per ottomila Comuni. Quelli che li vedono, li adorano.", { voci: { uffici: 3, scuola: 1 }, costo: 0.2, gruppi: { pub: 2, aut: -1 } }),
    s("Lezioni a distanza per due settimane", "Funziona dove c’è un computer a testa.", { voci: { scuola: -1, digitale: 2 }, gruppi: { imp: -2, pub: 2 }, una: -0.3, poteri: { piattaforme: 2, regioni: 5 } }),
  ], { ogni: 60 }),
  v("esame", "scuola", "digitale", "Maturità, metà dei temi l’ha scritta una macchina", "I commissari se ne accorgono perché sono tutti giusti. Un’intera classe di {citta} è convocata il 2 agosto.", [
    s("Torna l’esame orale per tutti", "Quindici giorni in più di commissioni. I ragazzi scoprono che parlare è difficile.", { voci: { scuola: 2 }, costo: 0.1, gruppi: { gio: -3, pen: 2 }, assi: { s: 3 } }),
    s("Insegna a usarla e cambia l’esame", "Gli insegnanti chiedono: chi insegna a noi?", { voci: { digitale: 3, scuola: 1 }, una: 0.3, gruppi: { gio: 3, pub: -2, pen: -2 }, assi: { s: -2 } }),
    s("Annulla le prove sospette", "Tremila ricorsi al tribunale. Ne vincono duemila.", { voci: { giustizia: -2, scuola: -1 }, gruppi: { gio: -4 }, correnti: { rabbia: 2 } }),
  ], { ogni: 90 }),
  v("dottori", "sanita", "giovani", "Mille posti di specialista vuoti", "Nessuno vuole più fare il medico d’urgenza. I giovani scelgono la dermatologia o la Svizzera.", [
    s("Stipendio doppio nei reparti che nessuno vuole", "I concorsi si riempiono. Gli altri reparti chiedono perché.", { voci: { sanita: 3 }, costo: 0.7, gruppi: { pub: 2, gio: 2, aut: -2 } }),
    s("Tre anni obbligatori nel pubblico", "Chi studia con i soldi di tutti resta. Qualcuno parte prima della laurea.", { voci: { sanita: 2, giovani: -3 }, gruppi: { gio: -4, pen: 3 }, assi: { e: -4, s: 2 } }),
    s("Infermieri con più compiti", "Funziona in mezza Europa. L’Ordine dei medici proclama lo stato di agitazione.", { voci: { sanita: 2 }, costo: 0.3, gruppi: { pub: -3 }, correnti: { conflitto: 3 } }),
  ], { ogni: 80 }),
  v("vaccini", "sanita", "rabbia", "Torna il morbillo", "Sessanta casi in una scuola {provincia}. Le vaccinazioni sono scese sotto la soglia. Un comitato di genitori parla di libertà.", [
    s("Obbligo con multe vere", "Le vaccinazioni risalgono. Il comitato ha ora un avvocato e un simbolo.", { voci: { sanita: 3 }, gruppi: { pen: 2 }, correnti: { rabbia: 5, polar: 3 }, assi: { e: -3 } }),
    s("Medici casa per casa", "Lento, ma convince chi aveva solo paura.", { voci: { sanita: 2, fiducia: 1 }, costo: 0.8, gruppi: { pub: -1 } }),
    s("Lascia decidere le famiglie", "Il comitato festeggia. In primavera i casi sono seicento.", { voci: { sanita: -2 }, correnti: { rabbia: -8, polar: -3 }, gruppi: { aut: 5, pre: 3, pub: -3, pen: -1 }, assi: { e: 4 } }),
  ], { ogni: 110 }),
  v("migrantibimbo", "migranti", "chiesa", "Espulso il migliore della classe", "Diciott’anni compiuti ieri, italiano dal modo di gesticolare. A {citta} i compagni fermano il pullman della questura.", [
    s("Fermalo tu, con una telefonata", "Resta. Il giorno dopo le richieste sul tuo tavolo sono quattromila.", { gruppi: { gio: 4, ope: -2 }, poteri: { chiesa: 6, magistratura: -3 }, correnti: { identita: 4 }, assi: { s: -4 } }),
    s("Permesso a chi finisce la scuola", "Una regola, non un favore. La destra la chiama sanatoria.", { voci: { migranti: 2 }, gruppi: { gio: 3 }, poteri: { chiesa: 5 }, correnti: { identita: 5, polar: 2 }, assi: { s: -5 } }),
    s("Le regole non fanno eccezioni", "Il pullman parte. Dentro c’è silenzio, fuori no.", { voci: { migranti: 2 }, gruppi: { gio: -5, ope: 2 }, poteri: { chiesa: -7 }, assi: { s: 6 } }),
  ], { ogni: 90 }),
  v("moschea", "migranti", "identita", "Una moschea a {citta}", "Il progetto ha tutti i permessi. Ottomila firme dicono no, il vescovo dice sì, il sindaco dice che decide Roma.", [
    s("La Costituzione vale per tutti", "I lavori partono, con due agenti al cancello.", { voci: { dialogo: 2 }, poteri: { chiesa: 3 }, correnti: { identita: 6 }, gruppi: { ope: -3 }, assi: { s: -5 } }),
    s("Un patto: controlli sui finanziamenti, prediche in italiano", "Quasi tutti firmano. I più rigidi di entrambe le parti, no.", { voci: { migranti: 2, sicurezza: 1 }, rapporti: -6, correnti: { identita: 1 } }),
    s("Blocca il cantiere", "Le preghiere continuano in un garage. Il tribunale ti darà torto tra un anno.", { gruppi: { ope: 3, gio: -3 }, poteri: { magistratura: -6 }, voci: { dialogo: -3 }, assi: { s: 6 } }),
  ], { se: [su("identita", 46)], ogni: 100 }),
  v("sinagoga", "sicurezza", "polar", "Una scritta sulla sinagoga di {citta}", "Vernice nera, nella notte. È la ventunesima dall’inizio dell’anno. Al mattino qualcuno ha già pulito, qualcun altro ha già litigato.", [
    s("Vai a cancellarla insieme a chi non vota per te", "Una foto con tre avversari e un secchio. Dura un giorno, ma quel giorno conta.", { voci: { dialogo: 4 }, correnti: { polar: -4 }, rapporti: -5 }),
    s("Più agenti e pene più alte", "I colpevoli hanno diciassette anni. Il più grande.", { voci: { sicurezza: 2, giovani: -1 }, costo: 0.1, assi: { s: 4 } }),
    s("Ore di storia nelle scuole, con i testimoni", "I testimoni sono rimasti in pochi. Le ore pure.", { voci: { scuola: 2 }, una: 0.1, correnti: { polar: -1 }, gruppi: { ope: -1 } }),
  ], { ogni: 100 }),
  v("stadio", "sicurezza", "conflitto", "Domenica di guerra fuori dallo stadio", "Due tifoserie, tre autobus bruciati, un ragazzo in coma a {citta}. Il campionato chiede di giocare lo stesso.", [
    s("Ferma il campionato per due settimane", "Le società perdono milioni. I bar pure.", { voci: { sicurezza: 2 }, gruppi: { ope: -4, aut: -3 }, poteri: { imprese: -4 }, assi: { s: 3 } }),
    s("Paghino le società", "I presidenti gridano. Poi mettono i tornelli.", { voci: { sicurezza: 2, giustizia: 1 }, poteri: { patrimoni: -4, imprese: -3 } }),
    s("Pugno duro con gli ultras", "Ottocento divieti. In curva appare uno striscione per te, non gentile.", { voci: { sicurezza: 3 }, gruppi: { gio: -2 }, correnti: { conflitto: 3 }, assi: { s: 5 } }),
  ], { ogni: 80 }),
  v("furti", "sicurezza", "sicurezza", "Tre furti a notte {provincia}", "I sindaci organizzano ronde. Una di queste ha fermato, con le cattive, un postino.", [
    s("Vieta le ronde e manda carabinieri", "Duecento uomini presi da altre province, che ora chiamano.", { voci: { sicurezza: 2 }, costo: 0.2, gruppi: { pen: 2, aut: -1 } }),
    s("Regolare le ronde", "Pettorina, telefono, niente bastoni. Quasi ovunque.", { gruppi: { aut: 3, pen: 2, gio: -2 }, voci: { sicurezza: 1, giustizia: -2 }, assi: { s: 5 } }),
    s("I dati dicono che i reati calano", "È vero. Nessuno, {provincia}, lo ha mai trovato consolante.", { voci: { fiducia: -2 }, gruppi: { pen: -4 }, correnti: { rabbia: 3 } }),
  ], { se: [giu("sicurezza", 54)], ogni: 54 }),
  v("detenutofuga", "giustizia", "giustizia", "Scarcerato per un timbro in ritardo", "Il boss {cognome} esce dal carcere di {citta}: il tribunale non ha fatto in tempo. Le vittime lo hanno saputo dalla radio.", [
    s("Più cancellieri, subito", "Milleduecento assunzioni. Il prossimo timbro arriverà in tempo.", { voci: { giustizia: 3 }, costo: 0.3, gruppi: { pub: 2, aut: -1 } }),
    s("Manda gli ispettori dai giudici", "I giudici rispondono con una lettera di tre pagine e i numeri delle scrivanie vuote.", { poteri: { magistratura: -9 }, gruppi: { pen: 2 }, correnti: { polar: 3 }, assi: { s: 4 } }),
    s("Allunga i termini del carcere preventivo", "Non succederà più. Gli avvocati ricordano che metà dei detenuti in attesa viene assolta.", { voci: { giustizia: -2, sicurezza: 2 }, gruppi: { aut: 1 }, poteri: { magistratura: -2, movimenti: -4 }, assi: { s: 5 } }),
  ], { ogni: 80 }),
  v("lupo", "ambiente", "ecologia", "Il lupo è tornato in pianura", "Quaranta pecore in una notte {provincia}. Gli allevatori chiedono i fucili, gli zoologi le reti elettriche, un bambino ha disegnato il lupo e gli ha dato un nome.", [
    s("Abbattimenti autorizzati", "Undici lupi in un anno. Ogni volta, una fiaccolata.", { gruppi: { aut: 4, gio: -4 }, poteri: { movimenti: -5 }, correnti: { ecologia: 3 }, assi: { a: -5 } }),
    s("Reti e cani pagati dallo Stato", "Le pecore perse si dimezzano. I moduli da compilare raddoppiano.", { voci: { territorio: 1, uffici: -1 }, costo: 0.1, gruppi: { aut: 1 } }),
  ], { ogni: 120 }),
  v("ghiacciaio", "ambiente", "territorio", "Cade un pezzo di montagna", "Il ghiacciaio sopra il paese si è staccato alle cinque del pomeriggio. Nessuna vittima, perché un geologo aveva insistito per sgomberare.", [
    s("Sensori su tutte le montagne a rischio", "Ottanta valli sotto controllo. Alcune scoprono di non dover tornare a casa.", { voci: { territorio: 3 }, una: 0.4, gruppi: { aut: -2 }, poteri: { regioni: 3 } }),
    s("Ricostruisci dov’era", "Una promessa bellissima. I geologi non applaudono.", { gruppi: { pen: 3 }, una: 0.7, voci: { territorio: -2 }, poteri: { regioni: 4 } }),
    s("Sposta il paese a valle", "Case nuove, sicure, tutte uguali. I vecchi guardano in su.", { voci: { territorio: 3, dialogo: -1 }, una: 0.9, gruppi: { pen: -3 }, assi: { a: 4 } }),
  ], { ogni: 110 }),
  v("eolico", "energia", "ecologia", "Le pale davanti a {citta}", "Sessantadue turbine a venti chilometri dalla costa: energia per mezzo milione di case. Il comitato contrario ha il sostegno di un pittore, tre sindaci e di tutti i proprietari di ville.", [
    s("Si fanno", "Le navi arrivano a primavera. Dal lungomare si vedono, se è limpido.", { voci: { energia: 4 }, gruppi: { pen: -2, gio: 2 }, poteri: { regioni: -6, patrimoni: -3 }, assi: { a: 5 } }),
    s("Si fanno, ma più lontano", "Costano un terzo in più. Si vedono meno, e anche dopo.", { voci: { energia: 2 }, costo: 0.3, poteri: { regioni: 2 }, rapporti: -3 }),
    s("Decida un referendum locale", "Vincono i no. Il gas, intanto, si compra all’estero.", { voci: { energia: -2, dialogo: 2 }, mondo: { gas: 2 }, poteri: { regioni: 4, imprese: -4 } }),
  ], { ogni: 90 }),
  v("rifiuti", "ambiente", "uffici", "Rifiuti in strada a {citta}", "Venticinque gradi e tremila tonnellate a terra. L’inceneritore è fermo, la discarica è piena, la gara è sospesa da un ricorso.", [
    s("Commissario con pieni poteri", "In dieci giorni le strade sono pulite. Nessuno chiede dove sia andata la spazzatura.", { voci: { territorio: 1, giustizia: -1 }, una: 0.2, poteri: { regioni: -5, magistratura: -3 }, consenso: 0.6 }),
    s("Un impianto nuovo, qui", "Comitati, barricate, un parroco in testa. Tra tre anni, forse, l’energia per i termosifoni.", { voci: { energia: 1, territorio: 2 }, una: 0.6, poteri: { movimenti: -6 }, correnti: { conflitto: 3 }, assi: { a: -2 } }),
    s("Manda tutto all’estero", "I treni partono ogni notte verso il Nord Europa. La fattura pure.", { costo: 0.3, gruppi: { pre: -1 }, voci: { territorio: 1 }, poteri: { bruxelles: -2 } }),
  ], { ogni: 70 }),
  v("gasdotto", "energia", "gas", "Una falla nel gasdotto", "Bolle in mezzo al Mediterraneo. Può essere una rottura o un sabotaggio. Le scorte bastano per quaranta giorni.", [
    s("Compra gas ovunque, a qualunque prezzo", "I caloriferi restano accesi. La nave americana costa il triplo.", { una: 1.4, voci: { energia: 1 }, mondo: { gas: 3 }, gruppi: { pen: 1 } }),
    s("Razionamento ordinato", "Diciannove gradi per tutti, vetrine spente alle dieci. Il Paese brontola e obbedisce.", { voci: { industria: -2, dialogo: 1 }, gruppi: { aut: -4, ipr: -3, gio: 1 }, assi: { a: 4 } }),
    s("Riaccendi il carbone", "Le centrali ripartono in tre settimane. Le proteste in tre ore.", { voci: { energia: 2, territorio: -3 }, poteri: { movimenti: -7, bruxelles: -4 }, correnti: { ecologia: 5 }, assi: { a: -7 } }),
  ], { se: [su("gas", 46)], ogni: 90 }),
  v("pensionata", "conti", "patrimoni", "La pensionata contro la banca", "La signora {cognome}, ottantatré anni, aveva firmato trentotto pagine senza capirle. Ha perso tutto. Con lei, altre ventimila persone.", [
    s("Rimborsa lo Stato", "La signora piange in diretta. Le banche, fuori campo, sorridono.", { una: 0.9, gruppi: { pen: 5, pre: -1 }, voci: { fiducia: 1 }, poteri: { patrimoni: 2 } }),
    s("Paghino le banche", "Un fondo obbligatorio. I mutui salgono di qualche decimale.", { gruppi: { pen: 5, ipr: -3 }, voci: { casa: -1 }, poteri: { patrimoni: -8, imprese: -3 }, assi: { e: -5 } }),
    s("Chi firma, risponde", "È la legge. Detto così, in televisione, sembra una condanna.", { gruppi: { pen: -6 }, poteri: { patrimoni: 5 }, correnti: { rabbia: 5 }, assi: { e: 5 } }),
  ], { ogni: 90 }),
  v("asta", "conti", "spread", "Un’asta di titoli quasi deserta", "Il Tesoro offriva sette miliardi, gli investitori ne hanno voluti quattro. Il direttore generale entra senza bussare.", [
    s("Annuncia tagli per rassicurare", "La seconda asta va meglio. I ministri scoprono i tagli dalle agenzie.", { spread: -22, voci: { uffici: -2, sanita: -1 }, gruppi: { pub: -4 }, assi: { e: 4 } }),
    s("Titoli per le famiglie italiane, con un premio", "In fila anche i nonni. Costano di più, ma restano in casa.", { spread: -12, costo: 0.5, gruppi: { pen: 4, ipr: 1 }, assi: { u: -2 } }),
    s("Nessun commento", "Il silenzio dura sei ore. Lo spread, sei settimane.", { spread: 25, poteri: { imprese: -4 }, voci: { fiducia: -1 } }),
  ], { se: [su("spread", 54)], ogni: 60 }),
  v("eurobond", "europa", "bruxelles", "Notte bianca a Bruxelles", "Ventisette Paesi, un bilancio comune, un caffè pessimo. La Germania apre a nuovo debito europeo, ma vuole controlli sui conti italiani.", [
    s("Accetta i controlli", "Dodici miliardi in arrivo. E tre ispettori con una scrivania al Tesoro.", { una: -1.8, voci: { fiducia: -1 }, poteri: { bruxelles: 8 }, correnti: { identita: 5 }, spread: -14, assi: { u: 7 } }),
    s("Rilancia: controlli uguali per tutti", "Alle cinque del mattino passa una frase che ognuno leggerà a modo suo.", { una: -0.7, poteri: { bruxelles: 3 }, rapporti: -9 }, { prova: { k: "leadership", min: 55 }, male: { esito: "Resti solo. L’accordo si fa senza la tua frase, e quasi senza i tuoi soldi.", eff: { poteri: { bruxelles: -6 }, rapporti: -9, voci: { fiducia: -1 } } } }),
    s("Metti il veto", "I giornali italiani si dividono in due. Quelli stranieri no.", { poteri: { bruxelles: -12 }, spread: 26, correnti: { identita: 4 }, gruppi: { ope: 2, ipr: -4 }, assi: { u: -8 } }),
  ], { dal: 8, ogni: 75 }),
  v("servizio", "difesa", "est", "I baltici chiedono duemila italiani", "Un battaglione al confine con la Russia, per un anno. I generali dicono che si può fare. Le madri di duemila ragazzi non sono state interpellate.", [
    s("Parti con gli alleati", "Le tende vengono montate nella neve. Mosca muove qualche carro armato, per educazione.", { voci: { difesa: 3 }, costo: 0.6, mondo: { est: 3 }, poteri: { bruxelles: 5 }, correnti: { pace: 5 }, assi: { d: 7, u: 3 } }),
    s("Manda mezzi, non uomini", "Gli alleati ringraziano con una frase corta.", { una: 0.4, poteri: { bruxelles: -2 }, correnti: { pace: 1 }, assi: { d: 2 } }),
    s("Proponi una tregua e resta fuori", "Il Vaticano approva. Varsavia no.", { poteri: { chiesa: 6, bruxelles: -7 }, mondo: { est: 1, dazi: 2 }, voci: { difesa: -2 }, assi: { d: -7 } }),
  ], { se: [su("est", 48)], ogni: 80 }),
  v("museo", "scuola", "stampa", "Il museo che vuole togliere una statua", "Un gerarca in bronzo, nell’atrio di un museo di {citta}. Il direttore vuole spostarla in cantina con una targa. In due giorni l’Italia ha trenta milioni di storici dell’arte.", [
    s("Resta dov’è, con la targa", "La targa è più fotografata della statua.", { voci: { scuola: 1, dialogo: 1 }, gruppi: { gio: -1 }, correnti: { polar: 1 } }),
    s("Decide il direttore", "La statua scende in cantina. Il direttore riceve fiori e minacce.", { correnti: { identita: 4, polar: 3 }, gruppi: { gio: 2, pen: -2 }, assi: { s: -4 } }),
    s("Rimuovi il direttore", "La statua resta, il museo perde tre mostre internazionali.", { voci: { scuola: -2 }, poteri: { stampa: -5 }, gruppi: { pen: 2 }, assi: { s: 5 } }),
  ], { ogni: 130 }),
  v("tvpubblica", "istituzioni", "stampa", "Cancellato un programma scomodo", "Andava in onda da nove anni e parlava anche di te. L’azienda dice «scelta editoriale». Il conduttore, {cognome}, dice il tuo nome.", [
    s("Rimandalo in onda", "La prima puntata è contro il governo. Sette milioni di spettatori.", { poteri: { stampa: 8 }, voci: { fiducia: 2 }, consenso: -1 }),
    s("Riforma: la televisione fuori dai partiti", "Tutti i partiti la applaudono. Poi chiedono di parlarne con calma.", { voci: { fiducia: 2 }, rapporti: -10, poteri: { stampa: 5 } }),
    s("Non ti occupi di palinsesti", "Nessuno ci crede. Il conduttore passa a una piattaforma e raddoppia il pubblico.", { poteri: { stampa: -7, piattaforme: 3 }, voci: { fiducia: -3 }, correnti: { polar: 2 } }),
  ], { ogni: 90 }),
  v("olimpiadi", "imprese", "regioni", "{citta} vuole i Giochi", "Il sindaco ha già il logo. Gli economisti ricordano i conti di chi li ha organizzati, i costruttori ricordano altro.", [
    s("Sostieni la candidatura", "Bandierine ovunque. Il primo preventivo durerà quattro mesi.", { voci: { industria: 2 }, una: 0.8, poteri: { regioni: 6, imprese: 5 }, consenso: 0.5, assi: { a: -2 } }),
    s("Solo se usa impianti che esistono", "Il progetto diventa piccolo e serio. Il comitato internazionale preferisce i giochi grandi.", { voci: { territorio: 1 }, una: 0.2, poteri: { regioni: 1 }, gruppi: { ope: -1 } }),
    s("No, grazie", "Risparmi due miliardi e perdi un sindaco.", { poteri: { regioni: -7, imprese: -5 }, voci: { fiducia: 1 } }),
  ], { ogni: 160 }),
  v("solitudine", "famiglia", "nascite", "Trovata dopo due anni", "Una donna sola, a {citta}. La pensione arrivava, le bollette si pagavano da sole. Nessuno aveva bussato.", [
    s("Un postino di comunità che bussa", "Quattromila persone che fanno visite. Costa quanto un chilometro di autostrada, ogni anno.", { voci: { fiducia: 2, dialogo: 1 }, costo: 0.2, gruppi: { pen: 4 } }),
    s("Soldi alle parrocchie e alle associazioni", "Dove ci sono, funziona. Dove non ci sono, no.", { gruppi: { pen: 2 }, costo: 0.1, poteri: { chiesa: 6 }, voci: { sud: -1 }, assi: { s: 3 } }),
    s("Un sensore in ogni casa", "Un allarme se nessuno apre il frigorifero. Alcuni lo staccano la prima sera.", { voci: { digitale: 2 }, una: 0.3, poteri: { piattaforme: 4 }, gruppi: { pen: -1 } }),
  ], { ogni: 110 }),
  v("gemelli", "diritti", "diritti", "Due madri e un certificato", "L’ufficio di {citta} si rifiuta di scrivere due madri sul documento di due gemelli. A Lisbona, dove sono nati, era bastato un timbro.", [
    s("Un’indicazione ai Comuni: si scrive", "I gemelli hanno due madri anche in Italia, finché un tribunale non dirà altro.", { gruppi: { gio: 3, pen: -2 }, poteri: { chiesa: -7 }, correnti: { identita: 3 }, assi: { s: -6 } }),
    s("Una legge, non una circolare", "Hai ragione, e ci vorranno due anni.", { rapporti: -5, voci: { giustizia: 1 }, gruppi: { gio: -1 } }),
    s("La legge italiana non lo prevede", "Le due madri fanno ricorso. La foto dei gemelli è ovunque.", { gruppi: { gio: -4, pen: 2 }, poteri: { chiesa: 5, movimenti: -5 }, assi: { s: 6 } }),
  ], { ogni: 110 }),
  v("ricercatrice", "scuola", "giovani", "Ha scoperto una cura, ma aveva il contratto scaduto", "La dottoressa {cognome}, trentasei anni, ha isolato una proteina che ferma un tumore raro. Boston le offre un laboratorio. L’università di {citta} le offre una proroga di sei mesi.", [
    s("Un contratto speciale, firmato da te", "Resta. Diecimila ricercatori chiedono dove si firma.", { voci: { scuola: 1 }, una: 0.1, consenso: 0.6, gruppi: { gio: -2 } }),
    s("Cambia le regole per tutti", "Contratti stabili dopo quattro anni. I rettori vogliono sapere chi paga.", { voci: { scuola: 3, giovani: 3 }, costo: 0.6, gruppi: { gio: 4, pub: 2 } }),
    s("Falle gli auguri", "Boston ringrazia. Tra dieci anni la cura la compreremo.", { voci: { giovani: -3, scuola: -2 }, gruppi: { gio: -4 } }),
  ], { ogni: 100 }),
  v("sindaco", "istituzioni", "regioni", "Il sindaco che non firma", "A {citta} il sindaco rifiuta di applicare una tua legge: «Me ne assumo la responsabilità». In una settimana sono in quarantadue.", [
    s("Convocali tutti a Roma", "Tre ore di litigio vero. Si trova una via di mezzo che nessuno ama.", { poteri: { regioni: 6 }, voci: { uffici: -1, dialogo: 2 }, rapporti: -6 }),
    s("Commissariali", "La legge si applica. I sindaci diventano quarantadue candidati alle prossime elezioni.", { voci: { uffici: 1 }, poteri: { regioni: -12 }, correnti: { polar: 5 }, assi: { s: 4 } }),
    s("Lascia decidere i giudici", "Tra due anni si saprà chi aveva ragione.", { voci: { giustizia: -2, uffici: -2 }, poteri: { magistratura: 2 } }),
  ], { se: [giu("regioni", 50)], ogni: 90 }),
  v("satellite", "digitale", "piattaforme", "I telefoni dello Stato passano da un miliardario", "Ambulanze, polizia e isole senza segnale: la rete di satelliti di un magnate americano è pronta domani. Quella europea tra quattro anni, sulla carta.", [
    s("Firma con il magnate", "Funziona, e bene. L’interruttore, però, non è in Italia.", { voci: { digitale: 4, sicurezza: 1, difesa: -2 }, costo: 0.3, poteri: { piattaforme: 9, bruxelles: -6 }, assi: { u: -4, e: 3 } }),
    s("Aspetta la rete europea", "Un’isola resta muta per tre giorni durante una tempesta.", { voci: { digitale: -2 }, poteri: { bruxelles: 6, piattaforme: -5 }, gruppi: { pen: -1 }, assi: { u: 6 } }),
    s("Contratto breve e codici in mano nostra", "Tratti per un mese. Ottieni i codici, paghi il doppio.", { voci: { digitale: 2 }, costo: 0.6, rapporti: -5 }),
  ], { ogni: 130 }),
  v("tribunaleue", "ambiente", "bruxelles", "Una multa per l’aria di {citta}", "La Corte europea condanna l’Italia: troppi giorni di smog per dieci anni di fila. Centomila euro al giorno.", [
    s("Ferma i diesel più vecchi", "Quattrocentomila auto in garage. Appartengono quasi tutte a chi non può cambiarle.", { voci: { territorio: 3 }, gruppi: { pre: -5, aut: -5, gio: 2 }, poteri: { bruxelles: 6 }, assi: { a: 6 } }),
    s("Autobus nuovi e riscaldamenti puliti", "I primi risultati tra tre anni. La multa corre ogni giorno.", { voci: { territorio: 2 }, costo: 0.8, poteri: { bruxelles: 3 } }),
    s("Paga e fai ricorso", "Trentasei milioni l’anno per respirare come prima.", { una: 0.1, voci: { sanita: -1, territorio: -1 }, poteri: { bruxelles: -6 }, correnti: { ecologia: 3 } }),
  ], { ogni: 110 }),
  v("influencer", "digitale", "nascite", "La bambina più seguita d’Italia ha sei anni", "Tre milioni di persone la guardano fare colazione. I genitori guadagnano quanto un’azienda. Un’insegnante di {citta} ha fatto una segnalazione.", [
    s("I guadagni vincolati fino ai diciott’anni", "I video diminuiscono di colpo. Chissà perché.", { voci: { giovani: 2 }, poteri: { piattaforme: -4 }, gruppi: { aut: -1 } }),
    s("Vieta i profili di bambini", "Una regola chiara. Le piattaforme la applicano dopo il quarto sollecito.", { voci: { giovani: 3 }, poteri: { piattaforme: -8 }, gruppi: { gio: -1, pen: 2 }, assi: { s: 3 } }),
    s("Decidono i genitori", "È il principio. La settimana dopo i profili nuovi sono undicimila.", { voci: { giovani: -2 }, poteri: { piattaforme: 5, chiesa: -3 }, assi: { e: 3 } }),
  ], { ogni: 130 }),
  v("robotsito", "digitale", "tecno", "Il primo ospedale senza segretarie", "A {citta} prenotazioni, turni e referti li fa un sistema automatico. Le code sono sparite. Anche trecentoquaranta posti di lavoro.", [
    s("Estendilo a tutta Italia", "Le attese scendono. In sei Regioni gli impiegati scioperano davanti agli schermi.", { voci: { sanita: 3, uffici: 3 }, costo: -0.2, gruppi: { imp: -5, pub: -4, pen: 1 }, poteri: { sindacati: -7, piattaforme: 6 }, correnti: { tecno: 4 } }),
    s("Sì, ma il personale passa ai reparti", "Trecentoquaranta persone in corsia, dopo un corso. Alcune sono nate per farlo.", { voci: { sanita: 3 }, costo: 0.2, gruppi: { imp: 1 }, poteri: { sindacati: 2 } }),
    s("Fermalo: serve una voce umana", "Tornano le voci, e le code.", { voci: { sanita: -2, digitale: -2 }, gruppi: { pen: 3, imp: 3 }, poteri: { piattaforme: -5 }, assi: { s: 2 } }),
  ], { dal: 10, ogni: 120 }),
  /* ---------- Opposizione ---------- */
  v("oppofferta", "istituzioni", "dialogo", "Il governo ti offre una commissione", "La presidenza di una commissione d’inchiesta sulla sanità. Potere vero, e il rischio di sembrare un socio.", [
    s("Accetta e usala fino in fondo", "Le audizioni fanno notizia. Il governo si pente entro un mese.", { voci: { sanita: 1, dialogo: 2 }, rapporti: -5, consenso: 0.4 }, { speciale: "stima" }),
    s("Rifiuta: l’opposizione si fa in aula", "I tuoi approvano. La commissione la prende un tuo alleato.", { voci: { dialogo: -2 }, correnti: { polar: 2 } }, { speciale: "unita" }),
  ], { ...OPP, ogni: 90 }),
  v("oppmaltempo", "ambiente", "territorio", "Fango {provincia}, il governo è in ritardo", "Tre paesi isolati. Le ruspe arrivano dopo due giorni. Puoi spalare, puoi accusare.", [
    s("Vai a spalare, senza telecamere", "Qualcuno ti riprende con il telefono. Non hai nemmeno guardato.", { rapporti: -4, voci: { fiducia: 1 } }, { speciale: "stima" }),
    s("Attacca il governo dal fango", "Il video ha dieci milioni di visite. Metà dei commenti ti dice di prendere una pala.", { correnti: { polar: 4 }, voci: { dialogo: -2 }, consenso: -0.4 }, { speciale: "colpo" }),
    s("Offri i tuoi sindaci per aiutare", "Quaranta Comuni mandano mezzi. Il ministro ringrazia a denti stretti.", { poteri: { regioni: 6 }, voci: { dialogo: 3 }, rapporti: -2, voti: 0.5 }),
  ], { ...OPP, ogni: 75 }),
  v("opptalk", "digitale", "stampa", "Duello in televisione con il ministro più amato", "Novanta minuti, prima serata. Lui viene dal teatro, tu da una giornata di riunioni.", [
    s("Studia i numeri e resta calmo", "Pubblico tiepido la sera, titoli buoni al mattino.", { rapporti: -4, poteri: { stampa: 4 } }, { speciale: "stima", prova: { k: "leadership", min: 45 }, male: { esito: "Troppi numeri. A metà puntata il pubblico è altrove.", eff: { rapporti: -5, poteri: { stampa: -2 } } } }),
    s("Attacca dal primo minuto", "Finisce in rissa. I tuoi esultano, gli indecisi vanno a dormire.", { correnti: { polar: 4 }, voci: { dialogo: -2 } }, { speciale: "spinta" }),
    s("Manda qualcun altro", "Se la cava benissimo. Forse troppo.", { poteri: { stampa: -2 }, rapporti: -1 }, { speciale: "rinnovo" }),
  ], { ...OPP, ogni: 60 }),
  v("oppsoldi", "istituzioni", "patrimoni", "Un assegno da mezzo milione", "Un imprenditore delle costruzioni vuole aiutare la tua campagna. Tutto regolare, tutto dichiarato. Ha anche un cantiere fermo.", [
    s("Accetta e dichiara", "La campagna respira. Il cantiere, un giorno, busserà.", { poteri: { patrimoni: 6 }, voci: { fiducia: -3 }, rapporti: 6 }, { speciale: "spinta" }),
    s("Solo piccole donazioni", "Ventiduemila persone, in media undici euro. Ti chiamano per nome.", { rapporti: -6, poteri: { patrimoni: -4 }, voci: { fiducia: 1 } }, { speciale: "unita" }),
  ], { ...OPP, ogni: 100 }),
  v("oppbattaglia", "istituzioni", "polar", "Tremila emendamenti", "Il governo ha fretta su una legge che odiate. Puoi bloccare l’aula per tre settimane, notti comprese.", [
    s("Ostruzionismo a oltranza", "Brande in corridoio, un deputato legge le poesie del nonno. La legge slitta di un mese.", { correnti: { polar: 4, conflitto: 2 }, voci: { dialogo: -3 }, rapporti: -3, voti: 0.6 }, { speciale: "rallenta" }),
    s("Dieci modifiche serie, il resto lo ritiri", "Ne passano quattro. Migliorano la legge, e non lo saprà quasi nessuno.", { voci: { dialogo: 4 }, rapporti: -4 }, { speciale: "stima" }),
    s("Esci dall’aula al momento del voto", "I banchi vuoti fanno una bella foto. La legge passa in sette minuti.", { voci: { dialogo: -2, fiducia: -1 }, poteri: { stampa: 2 } }, { speciale: "unita" }),
  ], { ...OPP, ogni: 48 }),
  v("oppsindacato", "lavoro", "sindacati", "I sindacati vogliono sapere da che parte stai", "Sciopero contro il governo tra dieci giorni. Il segretario {cognome} ti chiede di esserci. Gli imprenditori che ti ascoltano ti chiedono il contrario.", [
    s("Sfila con loro", "Il corteo canta. Due associazioni di imprese annullano l’incontro.", { poteri: { sindacati: 9, imprese: -7 }, gruppi: { ope: 2, ipr: -2 }, correnti: { conflitto: 3 }, assi: { e: -5 } }),
    s("Porta le loro richieste in Parlamento", "Un lavoro onesto. Il segretario avrebbe preferito una foto.", { poteri: { sindacati: 3 }, rapporti: -4, voci: { salari: 1 } }),
    s("Resta con chi produce", "Applausi nei convegni. Nei cancelli delle fabbriche staccano il tuo manifesto.", { poteri: { imprese: 8, sindacati: -8 }, gruppi: { ope: -3, ipr: 2 }, assi: { e: 6 } }),
  ], { ...OPP, ogni: 70 }),
  v("oppestero", "europa", "usa", "Un leader straniero vuole venire al tuo congresso", "Riempie gli stadi a casa sua e divide i giornali in tutto il mondo. Con lui sul palco si parlerebbe di voi per una settimana.", [
    s("Invitalo", "Sala piena, traduzione simultanea, tre ambasciate nervose.", { correnti: { polar: 5 }, poteri: { bruxelles: -5, stampa: 4 }, voti: 0.4 }, { speciale: "spinta" }),
    s("Un incontro riservato", "Una foto sobria, una nota di quattro righe. Nessuno si offende, nessuno si accende.", { rapporti: -3, poteri: { bruxelles: 1 } }),
    s("Declina con garbo", "Lui racconta la telefonata in diretta, imitandoti.", { poteri: { bruxelles: 4, stampa: -3 }, voci: { fiducia: 1 } }, { speciale: "stima" }),
  ], { ...OPP, ogni: 110 }),
  v("oppgiovani", "scuola", "giovani", "La sezione giovanile occupa la tua sede", "Ventitré ragazzi, sacchi a pelo e una lista di dodici punti. Il primo è che non li ascolti.", [
    s("Dormi lì anche tu e discuti", "Alle quattro del mattino avete tolto quattro punti e aggiunto un’idea buona.", { gruppi: { gio: 3 }, rapporti: -4 }, { speciale: "rinnovo" }),
    s("Falli uscire con una promessa", "Escono. La promessa l’hanno registrata.", { gruppi: { gio: -1 }, voci: { giovani: -1 }, rapporti: -1 }),
    s("Chiama i vigili", "La sede è vuota in un’ora. Anche alla prossima assemblea.", { gruppi: { gio: -5 }, correnti: { rabbia: 2 }, assi: { s: 3 } }),
  ], { ...OPP, ogni: 110 }),
  v("oppombra", "istituzioni", "uffici", "Il governo ombra", "Un gruppo di professori ti propone una squadra di ministri alternativi, con numeri veri. Tre nomi su dodici non sono del tuo partito.", [
    s("Presentalo com’è", "I giornali economici ti prendono sul serio. Nel partito tre persone smettono di risponderti.", { poteri: { imprese: 4, stampa: 4 }, rapporti: -7 }, { speciale: "stima" }),
    s("Solo nomi vostri", "Una squadra compatta. I professori tornano a insegnare.", { poteri: { stampa: -3 }, voci: { uffici: -1 } }, { speciale: "unita" }),
  ], { ...OPP, ogni: 90 }),
  v("oppcrisi", "istituzioni", "fiducia", "Una mano al governo, o una spinta", "I mercati ballano e il governo chiede a tutti di votare un pacchetto d’urgenza. Se cade, tocca a te. Con quei conti.", [
    s("Vota sì, per il Paese", "Lo spread scende. Una parte dei tuoi non te lo perdona.", { spread: -28, voci: { dialogo: 4, fiducia: 2 }, rapporti: -10, voti: -0.7, gruppi: { pre: -2 } }, { speciale: "stima" }),
    s("Astieniti e detta condizioni", "Ne accettano una su tre, la più piccola.", { spread: -8, rapporti: -4, voci: { salari: 1 } }),
    s("Vota no: vadano a casa", "Il pacchetto passa per sei voti. Ora sanno di essere appesi a un filo.", { spread: 18, correnti: { polar: 5 }, poteri: { quirinale: -5 } }, { speciale: "colpo" }),
  ], { ...OPP, se: [su("spread", 52)], ogni: 70 }),
];
