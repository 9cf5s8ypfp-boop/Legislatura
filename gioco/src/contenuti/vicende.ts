/* Le vicende: problemi nati dai temi cresciuti dal 2020 a oggi. Ognuna parte da un nodo della rete e arriva più spesso quando quel nodo è teso.
   Regola di scrittura: nessuna risposta ha soltanto vantaggi. Fatti e persone coinvolte sono inventati. */
import type { Vicenda } from "../motore/tipi";
import { giu, s, su, v } from "./formule-vicende";
import { STORIE } from "./storie";
import { ALTRE } from "./vicende2";
import { MONDO_E_REGOLE } from "./vicende3";
import { RIFORME } from "./vicende-riforme";
import { bilancia } from "./bilancia";
import { CAMPAGNA } from "./vicende-campagna";

export const VICENDE: Vicenda[] = [...bilancia([
  /* Lavoro e industria */
  v("acciaio", "imprese", "industria", "L’acciaieria di Taranto si ferma", "L’ultimo compratore si è ritirato. Diecimila famiglie aspettano, la città chiede insieme lavoro e aria pulita.", [
    s("La riprende lo Stato", "I forni restano accesi. Il conto entra nel bilancio e Bruxelles apre un fascicolo sugli aiuti.", { voci: { industria: 4, sud: 3, territorio: -3 }, gruppi: { ope: 6, ipr: -3 }, poteri: { sindacati: 7, bruxelles: -7 }, costo: 1.6, assi: { e: -7 } }),
    s("Chiusura e bonifica", "Finisce un’epoca. L’aria migliora, ma una generazione resta senza stipendio.", { voci: { territorio: 5, industria: -5, sud: -4 }, gruppi: { ope: -8 }, poteri: { sindacati: -10, movimenti: 6 }, correnti: { conflitto: 7 }, una: 3, assi: { a: 7 } }),
    s("Vendi a un gruppo asiatico", "Il contratto è firmato. Gli esuberi sono scritti a pagina quaranta.", { voci: { industria: 2, digitale: -2 }, gruppi: { ope: -4, ipr: 3 }, poteri: { imprese: 5, sindacati: -7 }, mondo: { asia: 3 }, assi: { e: 6, u: 2 } }, { poi: ["acciaio2", 14] }),
  ], { se: [giu("industria", 52)] }),
  v("acciaio2", "imprese", "asia", "I nuovi padroni dell’acciaio tagliano", "Il gruppo che ha comprato l’acciaieria annuncia tremila esuberi: la Cina vende sottocosto e le quote europee non bastano.", [
    s("Usa i poteri speciali e riprendi il controllo", "Lo Stato torna in fabbrica. Gli investitori esteri prendono nota.", { voci: { industria: 1 }, gruppi: { ope: 5, ipr: -4 }, poteri: { imprese: -8, sindacati: 6 }, costo: 1.2, spread: 6, assi: { e: -7, u: -3 } }),
    s("Paga la cassa integrazione", "Gli stipendi continuano, il lavoro no.", { gruppi: { ope: 1 }, voci: { sud: -2 }, una: 1.5, correnti: { rabbia: 3 } }),
    s("Rispetta il contratto", "Gli esuberi partono. A Taranto si bloccano le strade.", { gruppi: { ope: -8, ipr: 3 }, poteri: { imprese: 5 }, correnti: { conflitto: 9 }, assi: { e: 7 } }),
  ], { seguito: true }),
  v("auto", "imprese", "dazi", "La fabbrica d’auto sposta la produzione", "Il costruttore apre in America per evitare i dazi. Lo stabilimento piemontese resta con un solo modello.", [
    s("Incentivi solo a chi resta", "L’azienda rallenta il trasferimento e incassa. Per ora.", { voci: { industria: 3 }, gruppi: { ope: 3 }, poteri: { imprese: 4 }, costo: 0.9, assi: { e: -2 } }),
    s("Chiedi indietro gli aiuti già dati", "Applausi ai cancelli, gelo nei consigli di amministrazione.", { voci: { industria: -2 }, gruppi: { ope: 5, ipr: -5 }, poteri: { imprese: -10, sindacati: 7 }, assi: { e: -8 } }),
    s("Lascia fare al mercato", "I fondi salgono in Borsa. In piazza tornano le tute.", { gruppi: { ope: -7, ipr: 3 }, poteri: { patrimoni: 5, sindacati: -8 }, correnti: { conflitto: 6, rabbia: 3 }, assi: { e: 8 } }),
  ], { se: [su("dazi", 48)] }),
  v("callcenter", "lavoro", "digitale", "Quattromila licenziati da un programma", "Un’azienda di assistenza clienti sostituisce quattro sedi con un sistema di intelligenza artificiale. È il primo caso così grande.", [
    s("Obbligo di trattare prima di automatizzare", "I sindacati ottengono un tavolo. Le aziende avvertono: investiremo altrove.", { voci: { digitale: -3 }, gruppi: { imp: 5, ope: 3, ipr: -4 }, poteri: { sindacati: 7, piattaforme: -7, imprese: -4 }, assi: { e: -6 } }),
    s("Corsi e un anno di stipendio", "Metà troverà un altro posto. L’altra metà ha più di cinquant’anni.", { voci: { salari: 1 }, gruppi: { imp: 2 }, una: 0.8, correnti: { rabbia: 2 } }),
    s("È il progresso, non si ferma", "Gli investitori applaudono. Gli impiegati iniziano a contarsi.", { voci: { digitale: 4, industria: 2 }, gruppi: { imp: -6, ipr: 4 }, poteri: { piattaforme: 7, sindacati: -7 }, correnti: { tecno: 5, rabbia: 4 }, assi: { e: 7 } }),
  ], { ogni: 70 }),
  v("caporalato", "lavoro", "salari", "Un bracciante muore abbandonato sulla strada", "Lavorava in nero a quattro euro l’ora. L’imprenditore lo ha lasciato davanti a casa invece di chiamare i soccorsi.", [
    s("Ispettori e permessi a chi denuncia", "In un mese emergono duemila posizioni irregolari. Le campagne si riempiono di verbali.", { voci: { salari: 2, migranti: 1 }, gruppi: { pre: 5, aut: -5 }, poteri: { sindacati: 6, chiesa: 5, imprese: -4 }, correnti: { identita: 3 }, assi: { e: -5, s: -4 } }),
    s("Pene più dure ai caporali", "La norma è severa. Gli ispettori restano gli stessi.", { voci: { giustizia: -1 }, gruppi: { aut: 1, pre: 1 }, rapporti: -3, correnti: { rabbia: 1 }, assi: { s: 3 } }),
    s("Più ingressi regolari per l’agricoltura", "Le aziende respirano, la destra accusa il governo di premiare gli irregolari.", { voci: { industria: 2, migranti: 2 }, gruppi: { ipr: 3, ope: -3 }, poteri: { imprese: 6 }, correnti: { identita: 6 }, assi: { u: 3, s: -3, e: 2 } }),
  ], { ogni: 80 }),
  v("caldo", "lavoro", "territorio", "Quarantadue gradi, tre morti in cantiere", "La terza ondata di caldo dell’estate. I sindacati chiedono di fermare il lavoro all’aperto, le imprese contano le penali.", [
    s("Stop nelle ore più calde, paga lo Stato", "I cantieri si fermano a mezzogiorno. Alcune opere slitteranno.", { voci: { salari: 1, industria: -2 }, gruppi: { ope: 5, aut: -2 }, poteri: { sindacati: 6 }, una: 0.6, assi: { e: -4, a: 3 } }),
    s("Decidano le Regioni", "Dodici ordinanze diverse. In quella che manca, muore un altro operaio.", { voci: { fiducia: -2 }, gruppi: { ope: -4 }, poteri: { regioni: -4, sindacati: -4 }, correnti: { conflitto: 4 } }),
    s("Orari decisi azienda per azienda", "Le imprese ringraziano. I cantieri più piccoli non cambiano nulla.", { gruppi: { ipr: 3, aut: 3, ope: -5 }, poteri: { imprese: 5, sindacati: -6 }, correnti: { conflitto: 5 }, assi: { e: 6 } }),
  ], { ogni: 48 }),
  v("sciopero", "lavoro", "conflitto", "Sciopero generale: il Paese si ferma", "Treni fermi, scuole chiuse, porti bloccati. In piazza ci sono contratti scaduti da anni e ragazzi che non erano mai scesi prima.", [
    s("Rinnova i contratti pubblici", "La firma arriva all’alba. Il ministero dell’Economia cerca i soldi.", { voci: { salari: 3 }, gruppi: { pub: 7, ope: 2, aut: -4 }, poteri: { sindacati: 9 }, costo: 2.6, correnti: { conflitto: -8 }, assi: { e: -5 } }),
    s("Precettazione e multe", "I treni ripartono. La protesta anche, più arrabbiata.", { voci: { dialogo: -3 }, gruppi: { aut: 4, pen: 2, ope: -5, pub: -5 }, poteri: { sindacati: -11, imprese: 4 }, correnti: { conflitto: 6, polar: 4 }, assi: { s: 5, e: 5 } }),
    s("Tavolo a Palazzo Chigi", "Si parla per due settimane. I sindacati aspettano fatti.", { gruppi: { ope: 1, ipr: -1 }, poteri: { sindacati: 3, imprese: -2 }, rapporti: -6, correnti: { conflitto: -3 } }, { prova: { k: "sindacati", min: 40 }, male: { esito: "I sindacati lasciano il tavolo dopo un’ora: «Una presa in giro».", eff: { gruppi: { ope: -3 }, poteri: { sindacati: -5 }, rapporti: -6, correnti: { conflitto: 5 } } } }),
  ], { se: [su("conflitto", 54)], ogni: 22, peso: 1.6 }),
  v("trattori", "imprese", "rabbia", "I trattori assediano Roma", "Gasolio caro, regole europee, prezzi decisi dalla grande distribuzione. Duemila mezzi sul raccordo.", [
    s("Gasolio scontato e regole sospese", "I trattori tornano a casa. Le associazioni ambientaliste vanno a Bruxelles.", { voci: { territorio: -3, energia: 1 }, gruppi: { aut: 6, gio: -3 }, poteri: { bruxelles: -5, movimenti: -5 }, costo: 0.8, assi: { a: -6 } }),
    s("Prezzo minimo pagato a chi coltiva", "Gli agricoltori festeggiano. Al supermercato i conti salgono.", { voci: { salari: -2 }, gruppi: { aut: 5, pen: -3 }, poteri: { imprese: -4 }, correnti: { rabbia: -3 }, assi: { e: -4 } }),
    s("Nessuna concessione sotto ricatto", "Bruxelles apprezza. Il blocco dura altri dieci giorni.", { gruppi: { aut: -7 }, poteri: { bruxelles: 5 }, correnti: { rabbia: 6 }, voci: { industria: -2 }, assi: { u: 5 } }),
  ], { se: [su("rabbia", 53)], ogni: 60 }),
  v("riders", "digitale", "piattaforme", "Un fattorino licenziato da un algoritmo", "L’app lo ha disattivato perché ha saltato un turno: era in ospedale. Il tribunale gli dà ragione, la multinazionale minaccia di lasciare l’Italia.", [
    s("Assunzione obbligatoria", "Quarantamila contratti veri. Le consegne costano di più.", { voci: { salari: 2 }, gruppi: { gio: 4, pre: 6, imp: -2 }, poteri: { sindacati: 7, piattaforme: -10 }, assi: { e: -7 } }),
    s("Minimo orario, ma restano autonomi", "Un passo avanti che non accontenta nessuno.", { gruppi: { pre: 2, gio: 1 }, poteri: { piattaforme: -3, sindacati: -2 }, rapporti: -3, assi: { e: -2 } }),
    s("Non inseguire ogni caso", "Le piattaforme investono. La sentenza resta un caso isolato.", { voci: { digitale: 2 }, gruppi: { gio: -4, pre: -5 }, poteri: { piattaforme: 7 }, correnti: { conflitto: 3 }, assi: { e: 6 } }),
  ]),
  /* Sanità, scuola, casa */
  v("gettonisti", "sanita", "sanita", "Milleduecento euro a turno", "Gli ospedali comprano medici a gettone da cooperative private. Un pronto soccorso ha chiuso di notte: nessuno rispondeva al telefono.", [
    s("Stop ai gettoni e stipendi più alti", "Alcuni medici tornano nel pubblico. Per qualche mese, turni scoperti.", { voci: { sanita: 3 }, gruppi: { pub: 5, pen: 1, aut: -2 }, costo: 1.4, correnti: { rabbia: 1 }, assi: { e: -5 } }),
    s("Più accordi con le cliniche private", "Le attese si accorciano per chi vive vicino a una clinica.", { voci: { sanita: 2, sud: -3 }, gruppi: { ipr: 3, pub: -4, pre: -2 }, poteri: { sindacati: -5, patrimoni: 4 }, costo: 0.7, assi: { e: 6 } }),
    s("Medici dall’estero con assunzione rapida", "Arrivano dall’Argentina e dall’Albania. L’Ordine protesta.", { voci: { sanita: 2 }, gruppi: { pen: 1, pub: -2 }, correnti: { identita: 3 }, poteri: { regioni: 4 }, assi: { s: -3 } }),
  ], { se: [giu("sanita", 52)], ogni: 60, peso: 1.3 }),
  v("virus", "sanita", "sanita", "Un nuovo virus negli allevamenti, i primi contagi umani", "Quattordici casi in Veneto. Gli esperti dicono di agire subito, metà del Paese ricorda il 2020 e non vuole sentir parlare di restrizioni.", [
    s("Zone rosse nei comuni colpiti", "I contagi si fermano a duecento. In piazza torna chi grida alla dittatura.", { voci: { sanita: 2, industria: -4, dialogo: -4 }, gruppi: { pen: 5, aut: -7 }, correnti: { rabbia: 7, polar: 5 }, poteri: { regioni: -3 }, una: 1.5, assi: { u: 3 } }),
    s("Vaccini volontari e tamponi gratis", "Adesione lenta. Il virus circola per mesi, senza esplodere.", { voci: { sanita: -3 }, gruppi: { pen: -2, imp: 2 }, una: 1.2, correnti: { rabbia: 2 } }, { prova: { k: "fiducia", min: 40 }, male: { esito: "Quasi nessuno si vaccina. Gli ospedali si riempiono a dicembre.", eff: { voci: { sanita: -8, fiducia: -4 }, gruppi: { pen: -8 }, una: 2.5, correnti: { polar: 4 } } } }),
    s("Minimizza e aspetta", "L’economia non si ferma. Gli ospedali sì.", { voci: { sanita: -9, fiducia: -5, industria: 1 }, gruppi: { aut: 3, pen: -9 }, correnti: { rabbia: 4 }, assi: { e: 3 } }),
  ], { dal: 14, peso: 0.7 }),
  v("tende", "casa", "casa", "Le tende davanti alle università", "Settecento euro per una stanza a Milano. Gli studenti dormono in piazza e i sindaci chiedono poteri.", [
    s("Residenze pubbliche nelle caserme vuote", "Quindicimila posti entro tre anni. Le tende restano fino al primo cantiere.", { voci: { casa: 3, giovani: 2, difesa: -1 }, gruppi: { gio: 5 }, poteri: { movimenti: 5 }, costo: 0.7, assi: { e: -5 } }),
    s("Tetto agli affitti nelle grandi città", "Gli affitti scendono. Mille appartamenti spariscono dagli annunci.", { voci: { casa: 3, industria: -1 }, gruppi: { gio: 6, pre: 4, ipr: -5, pen: -4 }, poteri: { patrimoni: -11, movimenti: 7 }, assi: { e: -8 } }),
    s("Sgombera e sconta le tasse ai proprietari", "La piazza è libera. Qualche stanza in più arriverà.", { voci: { casa: 1, dialogo: -2 }, gruppi: { gio: -6, pen: 2, aut: 2 }, poteri: { movimenti: -10, patrimoni: 6 }, costo: 0.4, correnti: { conflitto: 5 }, assi: { e: 6, s: 5 } }),
  ], { se: [giu("casa", 52)], ogni: 60 }),
  v("fondicase", "casa", "patrimoni", "Un fondo americano compra tremila case a Torino", "Gli inquilini hanno ricevuto la stessa lettera: aumento del quaranta per cento o uscita entro giugno.", [
    s("Blocca la vendita", "Gli inquilini restano. Il fondo fa causa allo Stato.", { voci: { casa: 3 }, gruppi: { pre: 5, ope: 3, ipr: -4 }, poteri: { patrimoni: -11, magistratura: -2 }, spread: 5, assi: { e: -8, u: -3 } }),
    s("Fai comprare la metà alla Cassa depositi", "Millecinquecento famiglie salve. Le altre fanno i conti.", { voci: { casa: 2 }, gruppi: { pre: 2, ope: 1 }, una: 1.8, poteri: { patrimoni: -2 }, assi: { e: -4 } }),
    s("La proprietà privata si rispetta", "Il mercato approva. Le prime famiglie finiscono in albergo.", { voci: { casa: -3 }, gruppi: { pre: -7, ope: -4, ipr: 4 }, poteri: { patrimoni: 7, chiesa: -5 }, correnti: { rabbia: 4, conflitto: 4 }, assi: { e: 8 } }),
  ], { se: [giu("casa", 50)] }),
  v("coltello", "scuola", "giovani", "Accoltellato a scuola da un compagno", "Sedici anni, per una foto pubblicata sui social. È il quarto caso in un anno.", [
    s("Metal detector e bocciatura per chi porta armi", "I genitori approvano. I presidi chiedono chi pagherà il personale.", { voci: { sicurezza: 2, scuola: -1 }, gruppi: { pen: 4, ope: 2, gio: -3 }, costo: 0.3, assi: { s: 6 } }),
    s("Psicologi ed educatori nelle scuole", "I primi risultati si vedranno tra anni. I giornali chiedono adesso.", { voci: { scuola: 2, giovani: 2 }, gruppi: { pub: 3, pen: -2 }, costo: 0.6, assi: { s: -5 } }),
    s("Telefoni vietati fino a sedici anni", "Un’idea popolare che i ragazzi aggirano in un pomeriggio.", { voci: { digitale: 1 }, gruppi: { gio: -5, pen: 3 }, poteri: { piattaforme: -7 }, assi: { s: 3, e: -2 } }),
  ], { ogni: 60 }),
  v("cervelli", "lavoro", "giovani", "Centonovantamila partenze in un anno", "Il dato è il più alto dal dopoguerra. Un laureato su sette lavora all’estero.", [
    s("Assegno a chi torna", "Rientrano in ottomila. Chi non è mai partito protesta.", { voci: { giovani: 2 }, gruppi: { gio: -2, imp: -2, ipr: 2 }, costo: 0.5, assi: { e: 2 } }),
    s("Stage solo pagati", "I ragazzi ringraziano. Molti studi chiudono i tirocini.", { voci: { giovani: 3, industria: -1 }, gruppi: { gio: 6, aut: -4, ipr: -3 }, poteri: { imprese: -6, sindacati: 5 }, assi: { e: -6 } }),
    s("Meno tasse sotto i trentacinque anni", "Trecento euro in più al mese. Per i quarantenni, niente.", { voci: { giovani: 3, salari: 1 }, gruppi: { gio: 5, imp: -3 }, costo: 1.9, assi: { e: 4 } }),
  ], { se: [giu("giovani", 48)], ogni: 60 }),
  /* Sicurezza, migrazioni, diritti */
  v("naufragio", "migranti", "migranti", "Novanta morti davanti alla costa calabrese", "La barca era stata avvistata sei ore prima. Tra le vittime, trentadue bambini.", [
    s("Missione di soccorso italiana", "Le navi salvano quattromila persone. Arrivano anche più barche.", { voci: { migranti: -3 }, gruppi: { gio: 3, ope: -4 }, poteri: { chiesa: 10, movimenti: 7 }, costo: 0.3, correnti: { identita: 6 }, assi: { s: -8 } }),
    s("Colpa degli scafisti: più controlli in partenza", "La Libia riceve altre motovedette. Le ong pubblicano i video.", { voci: { migranti: 2, fiducia: -2 }, gruppi: { ope: 3, aut: 2, gio: -4 }, poteri: { chiesa: -9, movimenti: -7 }, una: 0.3, correnti: { diritti: 3 }, assi: { s: 7 } }),
    s("Chiedi una missione europea", "Bruxelles discute. Le quote restano il vero nodo.", { voci: { migranti: 1 }, poteri: { chiesa: 3 }, rapporti: -5, correnti: { identita: 2 }, assi: { u: 6 } }, { prova: { k: "bruxelles", min: 50 }, male: { esito: "Il vertice finisce senza una firma. Le barche no.", eff: { voci: { fiducia: -3 }, rapporti: -5, correnti: { identita: 4 }, poteri: { bruxelles: -3 } } } }),
  ], { se: [su("sahel", 48)], ogni: 50, peso: 1.2 }),
  v("centri", "migranti", "magistratura", "I giudici liberano i trattenuti", "Un tribunale ha annullato il trasferimento di quaranta persone in un centro all’estero: il Paese di origine non è sicuro.", [
    s("Decreto per scavalcare i tribunali", "Il centro riapre. I ricorsi arrivano alla Corte europea.", { voci: { giustizia: -3, migranti: 1 }, gruppi: { ope: 3, aut: 2, imp: -2 }, poteri: { magistratura: -11, quirinale: -5 }, correnti: { polar: 5 }, assi: { s: 8, u: -5 } }),
    s("Rispetta la sentenza", "Lo Stato di diritto regge. Mezzo Paese grida alla resa.", { voci: { giustizia: 1 }, gruppi: { ope: -4, aut: -3 }, poteri: { magistratura: 7 }, correnti: { identita: 6 }, assi: { s: -4, u: 4 } }),
    s("Chiudi il centro e usa quei soldi in Italia", "Si risparmia. Chi l’aveva voluto parla di tradimento.", { voci: { migranti: -2, uffici: 1 }, gruppi: { ope: -5, gio: 3, pen: -3 }, poteri: { movimenti: 6, chiesa: 4 }, una: -0.3, correnti: { identita: 7 }, assi: { s: -7 } }),
  ], { se: [su("identita", 52)] }),
  v("raduno", "sicurezza", "identita", "Tremila persone al raduno per la remigrazione", "Vengono da dodici Paesi. In città arrivano anche diecimila contromanifestanti e il questore chiede istruzioni.", [
    s("Vieta il raduno", "Si spostano in un capannone e le immagini fanno il giro dei social.", { voci: { dialogo: -2 }, gruppi: { gio: 3, ope: -3 }, poteri: { movimenti: 6 }, correnti: { identita: 7, polar: 4 }, assi: { s: -6 } }),
    s("Autorizza tutti e tieni separate le piazze", "Sessanta feriti leggeri. Entrambi si dicono vittime del governo.", { voci: { sicurezza: -2 }, gruppi: { pen: -2 }, correnti: { polar: 5, identita: 2 }, poteri: { quirinale: 3 } }),
    s("Apri un confronto sulle loro richieste", "Una parte rientra nei partiti. Per l’altra parte del Paese è una linea superata.", { gruppi: { ope: 3, gio: -6, pub: -4 }, poteri: { chiesa: -7, bruxelles: -5, movimenti: -9 }, correnti: { identita: 3, diritti: 5 }, assi: { s: 9, u: -5 } }),
  ], { se: [su("identita", 56)], ogni: 60 }),
  v("femminicidio", "diritti", "diritti", "Uccisa a ventidue anni. Aveva denunciato tre volte", "Il braccialetto elettronico non era disponibile. Mezzo milione di persone in piazza, quasi tutte giovani.", [
    s("Educazione affettiva obbligatoria", "Le scuole partono a settembre. Nascono comitati di genitori contrari.", { voci: { scuola: 1, sicurezza: 1 }, gruppi: { gio: 5, pen: -3 }, poteri: { chiesa: -6, movimenti: 7 }, costo: 0.2, correnti: { identita: 3 }, assi: { s: -7 } }),
    s("Ergastolo e braccialetti per tutti", "Il Parlamento vota unito. Le associazioni: serviva prima.", { voci: { sicurezza: 2, giustizia: -1 }, gruppi: { pen: 3, gio: -2 }, una: 0.4, correnti: { diritti: 2 }, assi: { s: 5 } }),
    s("Fondi stabili ai centri antiviolenza", "Aprono sessanta case rifugio. Nessun titolo in prima pagina.", { voci: { sicurezza: 2, giustizia: 1 }, gruppi: { gio: 2 }, poteri: { movimenti: 4 }, costo: 0.4, rapporti: -2, assi: { s: -3, e: -2 } }),
  ], { ogni: 60, peso: 1.2 }),
  v("finevitacaso", "diritti", "diritti", "Chiede di morire, la Regione non risponde", "Ha quarantacinque anni e una malattia senza cura. La Corte costituzionale ha già chiesto due volte una legge.", [
    s("Decreto con le regole della Corte", "Muore a casa sua, a modo suo. I vescovi parlano di giorno triste.", { voci: { giustizia: 1 }, gruppi: { gio: 3, imp: 2, pen: -3 }, poteri: { chiesa: -12 }, assi: { s: -8 } }),
    s("Più cure palliative, niente suicidio assistito", "I reparti ricevono fondi. Lui parte per la Svizzera.", { voci: { sanita: 1 }, gruppi: { pen: 2, gio: -4 }, poteri: { chiesa: 8 }, costo: 0.2, correnti: { diritti: 4 }, assi: { s: 6 } }),
    s("Libertà di coscienza: decida il Parlamento", "La discussione si arena in commissione.", { gruppi: { imp: -2 }, voci: { fiducia: -2 }, poteri: { quirinale: -3 }, correnti: { diritti: 2 } }),
  ]),
  v("carceri", "giustizia", "giustizia", "Il novantesimo suicidio in cella", "Le carceri ospitano quindicimila persone più dei posti. L’Europa prepara una condanna.", [
    s("Liberazione anticipata per i reati minori", "Escono in seimila. Alla prima rapina, i titoli sono già scritti.", { voci: { giustizia: 3, sicurezza: -3 }, gruppi: { pen: -5, aut: -3 }, poteri: { magistratura: 5, chiesa: 7, bruxelles: 3 }, correnti: { identita: 3 }, assi: { s: -7 } }),
    s("Nuove carceri", "I cantieri dureranno sei anni. I suicidi no.", { voci: { giustizia: 1 }, gruppi: { aut: 2, gio: -2 }, poteri: { bruxelles: -4 }, costo: 0.7, assi: { s: 5 } }),
    s("Nessuna indulgenza", "Una rivolta a Torino, due morti. La linea resta quella.", { voci: { giustizia: -4, sicurezza: 1 }, gruppi: { ope: 2, pen: 2 }, poteri: { chiesa: -7, magistratura: -5 }, correnti: { conflitto: 3 }, assi: { s: 8 } }),
  ], { se: [giu("giustizia", 48)] }),
  v("candidato", "sicurezza", "polar", "Aggredito un consigliere comunale durante un comizio", "È grave ma vivo. L’aggressore pubblicava da mesi messaggi d’odio. I suoi seguaci lo chiamano eroe.", [
    s("Appello comune con le opposizioni", "Per una sera tutti nella stessa piazza. I più duri dei tuoi non vengono.", { gruppi: { imp: 3, pen: 3 }, poteri: { quirinale: 7 }, correnti: { polar: -7, rabbia: 2 }, rapporti: -6 }, { prova: { k: "polar", max: 66 }, male: { esito: "L’opposizione rifiuta: «Le vostre parole hanno armato quella mano».", eff: { rapporti: -8, correnti: { polar: 6 }, gruppi: { imp: -2 } } } }),
    s("Stretta sui gruppi estremisti", "Quaranta perquisizioni. Qualcuna era sbagliata.", { voci: { sicurezza: 2, giustizia: -2 }, gruppi: { pen: 3, gio: -3 }, poteri: { magistratura: -3 }, correnti: { polar: 2 }, assi: { s: 5 } }),
    s("Accusa la propaganda dell’altra parte", "I tuoi applaudono. L’odio trova altre parole.", { gruppi: { ope: 3, aut: 2, imp: -3 }, poteri: { quirinale: -8, stampa: -4 }, correnti: { polar: 10 }, voti: 0.9 }),
  ], { se: [su("polar", 57)], ogni: 70, peso: 1.2 }),
  v("bande", "sicurezza", "sicurezza", "Notte di violenza in centro, diciotto feriti", "Ragazzi tra i quindici e i vent’anni, coltelli e telefoni accesi. Il video ha undici milioni di visualizzazioni.", [
    s("Militari nelle stazioni", "Le stazioni sono più tranquille. Le bande cambiano piazza.", { voci: { sicurezza: 3, giovani: -1 }, gruppi: { pen: 5, aut: 3, gio: -4 }, costo: 0.3, correnti: { diritti: 1 }, assi: { s: 6, d: 1 } }),
    s("Centri giovanili e lavoro nei quartieri", "Funziona dove il quartiere partecipa. Serve tempo.", { voci: { giovani: 3, sicurezza: 1 }, gruppi: { gio: 3, pen: -4 }, poteri: { chiesa: 4, regioni: 3 }, costo: 0.5, assi: { s: -5, e: -3 } }),
    s("Punisci anche i genitori", "Multe e meno assegni alle famiglie. Alcune non avevano altro.", { voci: { sicurezza: 1, nascite: -1 }, gruppi: { aut: 4, pre: -5, pen: 2 }, poteri: { magistratura: -4, chiesa: -4 }, assi: { s: 7 } }),
  ], { se: [giu("sicurezza", 54)], ogni: 45 }),
  v("atleta", "migranti", "diritti", "Medaglia d’oro nata a Brescia, ma non è cittadina", "Ha vinto per l’Italia con un permesso speciale. Suo fratello, stessa scuola, è stato respinto alla visita militare.", [
    s("Cittadinanza a chi nasce o studia qui", "Il disegno di legge parte tra gli applausi e le urla.", { gruppi: { gio: 6, ope: -5, aut: -3 }, poteri: { chiesa: 6, movimenti: 7 }, correnti: { identita: 7, diritti: -3 }, assi: { s: -7, u: 3 } }),
    s("Un decreto solo per lei", "La campionessa ringrazia. Suo fratello la guarda in televisione.", { gruppi: { gio: -3, pen: 2 }, poteri: { chiesa: -3 }, correnti: { diritti: 4 } }),
    s("La legge attuale è giusta", "Metà del Paese è d’accordo. L’altra metà ha visto le sue lacrime.", { gruppi: { ope: 3, aut: 2, gio: -7 }, poteri: { movimenti: -7 }, correnti: { diritti: 6 }, assi: { s: 7 } }),
  ]),
  /* Ambiente ed energia */
  v("alluvione", "ambiente", "territorio", "In un giorno la pioggia di sei mesi", "Ventuno fiumi fuori dagli argini, tredici morti, quarantamila sfollati. I progetti per le casse di espansione erano pronti da anni.", [
    s("Ricostruzione con commissario e fondi veri", "I soldi arrivano. Il commissario litiga con la Regione.", { voci: { territorio: 4, fiducia: 2 }, gruppi: { aut: 3 }, poteri: { regioni: -4 }, una: 4.5, assi: { e: -3 } }),
    s("Assicurazione obbligatoria contro le calamità", "Lo Stato spende meno. Chi vive vicino a un fiume paga il triplo.", { voci: { territorio: 1, casa: -2 }, gruppi: { pen: -4, aut: -6, ipr: 2 }, una: 1.5, poteri: { patrimoni: 4 }, assi: { e: 6 } }),
    s("Stop a ogni nuova costruzione vicino ai fiumi", "I geologi ringraziano. Centinaia di Comuni fermano i cantieri.", { voci: { territorio: 5, casa: -2, industria: -2 }, gruppi: { gio: 4, aut: -5 }, poteri: { imprese: -6, regioni: -5, movimenti: 6 }, una: 2, assi: { a: 8 } }),
  ], { ogni: 34, peso: 1.6 }),
  v("siccita", "ambiente", "territorio", "Il Po si attraversa a piedi", "Duecento Comuni razionano l’acqua. Agricoltori e centrali idroelettriche vogliono la stessa riserva.", [
    s("Prima l’acqua ai campi", "I raccolti si salvano a metà. L’elettricità costa di più.", { voci: { energia: -3, territorio: 1 }, gruppi: { aut: 4, imp: -2 }, mondo: { gas: 2 }, assi: { a: -2 } }),
    s("Prima l’energia", "La rete regge. In Lombardia si perdono metà dei raccolti.", { voci: { energia: 2, territorio: -3 }, gruppi: { aut: -6, ipr: 3 }, poteri: { regioni: -5 } }),
    s("Bacini e riparazioni delle reti", "Per quest’estate cambia poco. Per la prossima, forse.", { voci: { territorio: 3 }, gruppi: { aut: -2 }, costo: 0.8, assi: { a: 4, e: -2 } }),
  ], { se: [giu("territorio", 50)], ogni: 60 }),
  v("blackout", "energia", "energia", "Al buio per undici ore", "Un guasto a catena ha spento mezzo Paese. C’è chi accusa le rinnovabili, chi la mancanza di investimenti nella rete.", [
    s("Batterie e rete nuova", "I tecnici sono d’accordo. La bolletta porta una voce in più.", { voci: { energia: 3, salari: -1 }, gruppi: { ipr: 2, pen: -2 }, costo: 1, assi: { a: 5 } }),
    s("Tieni accese le centrali a gas", "La rete è più sicura. Le emissioni e la dipendenza anche.", { voci: { energia: 2, territorio: -2 }, gruppi: { ipr: 3, gio: -4 }, poteri: { imprese: 4, movimenti: -6 }, mondo: { gas: 3 }, assi: { a: -6 } }),
    s("Riapri il dossier nucleare", "Dieci anni prima del primo reattore. Il dibattito comincia stasera.", { gruppi: { ipr: 4, gio: -2 }, poteri: { imprese: 5, movimenti: -8 }, correnti: { ecologia: 4, tecno: 3 }, rapporti: -4, assi: { a: -4, d: 2 } }),
  ], { se: [giu("energia", 52)] }),
  v("bollette", "energia", "gas", "Bollette raddoppiate in tre mesi", "Una nave cisterna colpita nel Golfo e il gas schizza. Panifici e ceramiche spengono i forni.", [
    s("Sconto a tutti in bolletta", "Le famiglie respirano. Il bilancio meno.", { voci: { energia: 4 }, gruppi: { pen: 4, aut: 5, pre: 3 }, una: 6, spread: 7 }),
    s("Aiuti solo a chi ha redditi bassi", "Costa un terzo. Il ceto medio si sente dimenticato.", { voci: { energia: 1 }, gruppi: { pre: 6, imp: -5, aut: -5 }, una: 2, correnti: { rabbia: 3 }, assi: { e: -4 } }),
    s("Prendi gli extraprofitti delle società energetiche", "Due miliardi in tre mesi. I ricorsi sono già pronti.", { voci: { energia: 2, industria: -1 }, gruppi: { ope: 5, pre: 4, ipr: -6 }, poteri: { patrimoni: -11, imprese: -6 }, una: -1, assi: { e: -8 } }),
  ], { se: [su("gas", 55)], ogni: 30, peso: 1.5 }),
  v("datacenter", "digitale", "bolla", "Il centro dati che beve come una città", "Una multinazionale vuole costruire vicino a Milano il più grande centro di calcolo d’Europa. Consumerà quanto quattrocentomila abitanti.", [
    s("Via libera con procedura speciale", "Cinquecento posti stabili e un gigante in più in casa.", { voci: { digitale: 3, industria: 2, energia: -3, territorio: -2 }, gruppi: { ipr: 5, gio: -2 }, poteri: { piattaforme: 8, regioni: -3 }, correnti: { tecno: 3 }, assi: { e: 6, a: -5 } }),
    s("Sì, ma energia pulita e dati in Italia", "L’azienda tratta per mesi e accetta a metà.", { voci: { digitale: 2, energia: -1 }, gruppi: { imp: 2 }, poteri: { piattaforme: -4 }, rapporti: -5, assi: { a: 3, e: -2 } }),
    s("No: acqua ed energia servono altrove", "I comitati festeggiano. L’azienda va in Spagna.", { voci: { territorio: 2, digitale: -3, industria: -2 }, gruppi: { gio: 2, ipr: -5 }, poteri: { movimenti: 7, piattaforme: -7, imprese: -6 }, assi: { a: 7, e: -4 } }),
  ]),
  v("turismo", "casa", "casa", "Venezia, Firenze e Roma: basta turisti", "Comitati con le pistole ad acqua, residenti in calo, albergatori furiosi. In centro restano più chiavi elettroniche che cognomi.", [
    s("Limite agli affitti brevi", "Seimila case tornano sul mercato. I piccoli proprietari protestano.", { voci: { casa: 3 }, gruppi: { gio: 4, aut: -5, pen: -3 }, poteri: { piattaforme: -8, regioni: 5 }, assi: { e: -5 } }),
    s("Biglietto d’ingresso nelle città", "Incassa il Comune. Le folle non diminuiscono.", { gruppi: { imp: -2, aut: -1 }, voci: { fiducia: -1 }, poteri: { regioni: 5 }, una: -0.2 }),
    s("Il turismo è lavoro", "Record di arrivi. Record di sfratti.", { voci: { casa: -3, industria: 2 }, gruppi: { aut: 5, gio: -5 }, poteri: { imprese: 5, movimenti: -5 }, assi: { e: 6 } }),
  ], { ogni: 90 }),
  /* Digitale e informazione */
  v("deepfake", "digitale", "piattaforme", "Un video falso ti fa dire ciò che non hai mai detto", "Quaranta milioni di visualizzazioni in una notte. La piattaforma lo toglie dopo undici ore, quando l’hanno già creduto in molti.", [
    s("Multa record alla piattaforma", "La società paga e ricorre. Da Washington arrivano proteste.", { voci: { digitale: 2 }, gruppi: { imp: 2 }, poteri: { piattaforme: -12, stampa: 5 }, mondo: { dazi: 5 }, una: -0.4, assi: { e: -5, u: 4 } }),
    s("Reato per chi diffonde falsi", "I primi indagati sono due studenti e un comico.", { voci: { giustizia: -2 }, gruppi: { pen: 3, gio: -5 }, poteri: { stampa: -7 }, correnti: { rabbia: 4 }, assi: { s: 6 } }),
    s("Ignoralo e vai avanti", "Dopo una settimana se ne parla meno. Una parte continua a crederci.", { voci: { fiducia: -4 }, gruppi: { pen: -3 }, correnti: { rabbia: 3, polar: 3 } }),
  ], { ogni: 60 }),
  v("hacker", "digitale", "est", "Ospedali bloccati da un attacco informatico", "Cartelle cliniche illeggibili in tre Regioni. Chiedono un riscatto, i servizi guardano a est.", [
    s("Non pagare e ricostruisci", "Tre settimane di carta e penna. Nessun precedente pericoloso.", { voci: { sanita: -5, digitale: 2 }, gruppi: { pen: -4 }, una: 0.5, poteri: { quirinale: 3 } }),
    s("Paga in silenzio", "Tutto riparte. La notizia esce dopo un mese.", { voci: { fiducia: -5, digitale: -2 }, gruppi: { imp: -4 }, una: 0.3, poteri: { stampa: -7 } }),
    s("Rispondi con un contrattacco", "Un gruppo vicino a Mosca sparisce dalla rete. Per un po’.", { voci: { difesa: 2, sanita: -2 }, gruppi: { gio: -3 }, mondo: { est: 5 }, correnti: { pace: 3 }, assi: { d: 7 } }),
  ], { se: [su("est", 46)], ogni: 60 }),
  v("spie", "giustizia", "stampa", "Un programma spia nei telefoni di tre giornalisti", "Lo stesso programma è venduto solo ai governi. Il Copasir convoca i vertici dei servizi.", [
    s("Togli il segreto e apri tutto", "Emerge un errore grave, nato prima di te. Gli apparati non lo perdonano.", { voci: { fiducia: 3, difesa: -3 }, gruppi: { imp: 3, gio: 3 }, poteri: { stampa: 10 }, rapporti: -7, assi: { s: -4 } }),
    s("Segreto di Stato", "La storia si ferma in tribunale e continua sui giornali.", { voci: { fiducia: -5 }, gruppi: { gio: -4, imp: -4 }, poteri: { stampa: -12, magistratura: -6, quirinale: -4 }, assi: { s: 5 } }),
    s("Commissione d’inchiesta", "Diciotto mesi di audizioni. L’opposizione ne presiede metà.", { gruppi: { imp: 1 }, poteri: { stampa: 3 }, rapporti: -9, correnti: { polar: 2 } }),
  ]),
  v("borsa", "conti", "bolla", "Crollano le azioni dell’intelligenza artificiale", "In tre giorni persi quattromila miliardi. I fondi pensione italiani tengono metà dei loro risparmi in America.", [
    s("Garanzia pubblica sui fondi pensione", "Nessun assegno viene tagliato. Il rischio passa allo Stato.", { gruppi: { pen: 4, imp: 4 }, una: 5, spread: 14, poteri: { patrimoni: 5 }, mondo: { bolla: -20 }, assi: { e: -2 } }),
    s("Lascia che il mercato si sgonfi", "Un anno duro. Ne escono vivi quelli che producevano davvero.", { voci: { industria: -3 }, gruppi: { imp: -2, ipr: -5, ope: 2 }, crescita: -0.35, spread: -16, mondo: { bolla: -28 }, correnti: { tecno: -8, rabbia: 3 }, assi: { e: 5 } }),
    s("Compra adesso aziende e ricercatori", "Un’occasione rara. Se la caduta continua, il conto è salato.", { voci: { digitale: 5 }, gruppi: { gio: 2, pen: -3 }, una: 4, mondo: { bolla: -20 }, spread: 8, assi: { e: -4, u: 3 } }),
  ], { se: [su("bolla", 62)], ogni: 70, peso: 2, dal: 8 }),
  v("miliardario", "digitale", "tecno", "Il padrone del social sostiene un partito italiano", "Ogni giorno, a duecento milioni di persone, spiega perché il tuo governo dovrebbe cadere.", [
    s("Applica le regole europee fino in fondo", "La piattaforma riduce la visibilità dei tuoi. Nessuno può dimostrarlo.", { voci: { digitale: 2 }, gruppi: { gio: -2 }, poteri: { piattaforme: -11, bruxelles: 6 }, mondo: { dazi: 4 }, correnti: { polar: 3 }, assi: { u: 6, e: -4 } }),
    s("Invitalo a Palazzo Chigi", "Una fabbrica promessa e molte fotografie. I tuoi alleati non sorridono.", { voci: { industria: 2, digitale: -3 }, gruppi: { ipr: 3, pub: -4 }, poteri: { piattaforme: 10, stampa: -5 }, correnti: { tecno: 5 }, assi: { e: 7, u: -3 } }),
    s("Rispondi colpo su colpo", "Le visualizzazioni sono enormi. Anche le sue.", { gruppi: { gio: 3, pen: -3 }, poteri: { piattaforme: -5 }, correnti: { polar: 6 }, rapporti: -4 }),
  ], { se: [su("tecno", 50)] }),
  v("cripto", "conti", "tecno", "Spariti i risparmi di sessantamila famiglie", "Una moneta digitale pubblicizzata da calciatori e influencer valeva zero. Molti ci avevano messo la liquidazione.", [
    s("Rimborsa i piccoli risparmiatori", "Un miliardo dallo Stato. Chi non aveva giocato chiede perché.", { gruppi: { pre: 3, ope: 3, pen: -4 }, una: 1.1, correnti: { rabbia: -2 } }),
    s("Regole severe sulle monete digitali", "Le società si spostano a Dubai. I truffatori anche.", { voci: { digitale: -2, giustizia: 1 }, gruppi: { gio: -4, imp: 2 }, poteri: { piattaforme: -5, bruxelles: 4 }, correnti: { tecno: -4 }, assi: { e: -5 } }),
    s("Ognuno risponde delle proprie scelte", "Una lezione. Impartita soprattutto a chi aveva poco.", { voci: { fiducia: -3 }, gruppi: { pre: -5, ope: -4, ipr: 2 }, correnti: { rabbia: 5 }, assi: { e: 7 } }),
  ]),
  /* Mondo e difesa */
  v("flottiglia", "difesa", "pace", "Fermata una nave italiana diretta a Gaza", "A bordo sessanta persone, tra cui due parlamentari. I portuali di Genova minacciano di bloccare tutto.", [
    s("Condanna e richiama l’ambasciatore", "Le piazze esultano. Con Washington e Tel Aviv cala il freddo.", { voci: { difesa: -2 }, gruppi: { gio: 6, pub: 3, ipr: -3 }, poteri: { movimenti: 10, sindacati: 4 }, mondo: { dazi: 3 }, correnti: { pace: -4 }, assi: { d: -8 } }),
    s("Lavora in silenzio per riportarli a casa", "Tornano in cinque giorni. Nessuno dei due fronti è soddisfatto.", { gruppi: { gio: -3 }, poteri: { quirinale: 5 }, correnti: { pace: 4 }, rapporti: -3 }),
    s("Se la sono cercata", "Gli alleati atlantici capiscono. I porti si fermano per due giorni.", { voci: { industria: -2 }, gruppi: { aut: 3, gio: -8, pub: -4 }, poteri: { movimenti: -11, sindacati: -6 }, correnti: { pace: 7, conflitto: 6 }, assi: { d: 7, s: 4 } }),
  ], { se: [su("golfo", 50)], ogni: 80 }),
  v("riarmo", "difesa", "est", "La Nato chiede il conto", "Al vertice l’Italia è in fondo alla classifica della spesa militare. Gli alleati vogliono un calendario, non una promessa.", [
    s("Firma un piano pluriennale", "I generali ringraziano. La sanità chiede dove sono i suoi soldi.", { voci: { difesa: 5, sanita: -1 }, gruppi: { gio: -5, pre: -4, ipr: 2 }, poteri: { bruxelles: 4, movimenti: -8 }, costo: 2.6, correnti: { pace: 7 }, assi: { d: 8 } }),
    s("Conta come difesa ponti e ospedali", "I numeri tornano sulla carta. Gli alleati sanno leggere.", { voci: { difesa: -1 }, gruppi: { imp: 1 }, poteri: { bruxelles: -4 }, rapporti: -4 }),
    s("No: prima scuola e sanità", "Applausi nelle piazze. Al tavolo delle decisioni una sedia si allontana.", { voci: { difesa: -4 }, gruppi: { gio: 5, pre: 3, ipr: -3 }, poteri: { bruxelles: -8, movimenti: 8 }, spread: 5, assi: { d: -8 } }),
  ], { se: [su("est", 44)], ogni: 40, peso: 1.3 }),
  v("droni", "difesa", "est", "Droni sconosciuti sopra la base di Sigonella", "Tre notti di fila. Lo stesso è accaduto in Danimarca e in Polonia.", [
    s("Abbattili", "Uno cade in un campo: componenti russi. Mosca nega e minaccia.", { voci: { difesa: 3 }, gruppi: { aut: 2, gio: -3 }, mondo: { est: 6 }, correnti: { pace: 4 }, assi: { d: 7 } }),
    s("Scudo europeo contro i droni", "Si decide insieme. Il primo radar arriva tra un anno.", { voci: { difesa: 2 }, gruppi: { imp: 1 }, poteri: { bruxelles: 6 }, costo: 0.6, assi: { u: 6, d: 4 } }),
    s("Nessun allarme pubblico", "La notizia esce comunque, con le foto.", { voci: { fiducia: -3, difesa: -2 }, gruppi: { pen: -3 }, poteri: { stampa: -5 } }),
  ], { se: [su("est", 48)] }),
  v("dazio", "imprese", "dazi", "Dazi americani su vino, moda e macchinari", "In trentamila aziende arrivano le disdette. Washington offre uno sconto a chi tratta da solo.", [
    s("Risposta europea comune", "Bruxelles prepara contromisure. Per mesi si vende meno.", { voci: { industria: -3 }, gruppi: { ipr: -2, imp: 2 }, poteri: { bruxelles: 7 }, mondo: { dazi: -4 }, assi: { u: 7 } }, { prova: { k: "bruxelles", min: 48 }, male: { esito: "I Ventisette si dividono. L’Italia resta sola e senza sconto.", eff: { voci: { industria: -5 }, gruppi: { ipr: -5 }, poteri: { bruxelles: -4 }, mondo: { dazi: 3 } } } }),
    s("Tratta da solo con Washington", "Uno sconto sul vino. Parigi e Berlino non rispondono più al telefono.", { voci: { industria: 2 }, gruppi: { aut: 4, ipr: 2 }, poteri: { bruxelles: -11 }, mondo: { dazi: -3 }, assi: { u: -8 } }),
    s("Aiuti alle imprese colpite", "Le aziende resistono. Il problema è rinviato e pagato.", { voci: { industria: 2 }, gruppi: { ipr: 5, aut: 4, pre: -2 }, una: 2.5, assi: { e: -1 } }),
  ], { se: [su("dazi", 54), su("usa", 68)], ogni: 40, peso: 1.5 }),
  v("tassamondiale", "conti", "usa", "Da Washington: un’imposta mondiale sui miliardari", "La Casa Bianca progressista cerca alleati in Europa. Se l’Italia firma, i capitali avranno meno posti dove scappare.", [
    s("Firma e porta altri Paesi", "Nasce un gruppo di undici Stati. I grandi patrimoni finanziano la campagna contro.", { gruppi: { ope: 5, pre: 5, ipr: -7 }, poteri: { patrimoni: -14, sindacati: 6 }, costo: -2.5, correnti: { conflitto: -4 }, assi: { e: -8, u: 4 } }),
    s("Solo se firmano tutti", "Una posizione prudente che significa quasi no.", { gruppi: { imp: -1, pre: -3 }, poteri: { patrimoni: 4, movimenti: -5 }, assi: { e: 2 } }),
    s("Offri l’Italia a chi scappa", "Milano si riempie di jet. I prezzi delle case anche.", { voci: { casa: -4, industria: 2 }, gruppi: { ipr: 6, gio: -5, pre: -5 }, poteri: { patrimoni: 11, bruxelles: -6 }, costo: -0.8, correnti: { rabbia: 6 }, assi: { e: 9 } }),
  ], { se: [giu("usa", 22)], peso: 4 }),
  v("cavo", "digitale", "asia", "Tagliato un cavo sottomarino in Sicilia", "Internet rallenta in mezza Europa. Un mercantile con bandiera di comodo si è fermato proprio lì.", [
    s("Sequestra la nave", "A bordo c’è un’ancora spezzata. Pechino e Mosca protestano insieme.", { voci: { difesa: 2, digitale: 1 }, gruppi: { ipr: -2 }, mondo: { asia: 5, est: 3 }, assi: { d: 6 } }),
    s("Pattuglie europee sui cavi", "Una missione lunga e costosa, che pochi noteranno.", { voci: { digitale: 3 }, gruppi: { imp: -1 }, poteri: { bruxelles: 5 }, costo: 0.4, assi: { u: 5, d: 3 } }),
    s("Affidati ai satelliti di un privato", "Tutto riparte in due giorni. L’interruttore è in mano a lui.", { voci: { digitale: -5, industria: 2 }, gruppi: { ipr: 2 }, poteri: { piattaforme: 9, quirinale: -4 }, correnti: { tecno: 5 }, assi: { e: 7, u: -3 } }),
  ]),
  /* Istituzioni e politica */
  v("ministro", "istituzioni", "magistratura", "Indagato un sottosegretario", "Appalti e consulenze in una vicenda di provincia. Lui dice di non sapere nulla, le carte dicono di chiedere meglio.", [
    s("Chiedigli di lasciare", "Se ne va in serata. Il suo partito ti presenterà il conto.", { voci: { fiducia: 2 }, gruppi: { imp: 3 }, poteri: { stampa: 4 }, rapporti: -4 }, { speciale: "sgarbo:12" }),
    s("Garantismo: resta fino a sentenza", "Una scelta di principio, letta da molti come una difesa della casta.", { voci: { fiducia: -4 }, gruppi: { imp: -4, ope: -4, gio: -3, ipr: 1 }, poteri: { stampa: -6 }, correnti: { rabbia: 5 }, assi: { s: 1 } }),
    s("Attacca i magistrati", "I tuoi si compattano. Il Quirinale chiama due volte.", { voci: { giustizia: -3 }, gruppi: { aut: 2, imp: -4 }, poteri: { magistratura: -13, quirinale: -8 }, correnti: { polar: 7 }, assi: { s: 4 } }, { speciale: "unita:7" }),
  ], { ogni: 44, peso: 1.2, dal: 5 }),
  v("balneari", "imprese", "bruxelles", "Spiagge: Bruxelles perde la pazienza", "Le concessioni non vengono messe a gara dal 2009. Trentamila famiglie vivono di ombrelloni, l’Europa prepara la multa.", [
    s("Gare subito", "Alcune spiagge cambiano mano. Le proteste riempiono agosto.", { gruppi: { aut: -7, imp: 2 }, poteri: { bruxelles: 9 }, correnti: { rabbia: 3 }, una: -0.3, assi: { e: 6, u: 6 } }),
    s("Gare con indennizzo a chi esce", "Un compromesso caro che regge fino alla prossima sentenza.", { gruppi: { aut: -2 }, poteri: { bruxelles: 3 }, una: 0.6, rapporti: -3, assi: { u: 3 } }),
    s("Un’altra proroga", "Gli ombrelloni restano dove sono. La multa arriva per posta.", { gruppi: { aut: 5, imp: -3 }, poteri: { bruxelles: -11 }, una: 0.7, assi: { u: -7 } }),
  ]),
  v("banche", "conti", "patrimoni", "Una banca straniera compra la seconda banca italiana", "I risparmi di nove milioni di famiglie. Il governo può usare i poteri speciali, Bruxelles osserva.", [
    s("Blocca l’operazione", "La banca resta italiana. Le azioni crollano e Bruxelles apre una procedura.", { gruppi: { aut: 3, pen: 2, ipr: -4 }, poteri: { bruxelles: -8, patrimoni: -5 }, spread: 9, assi: { u: -7, e: -3 } }),
    s("Lascia decidere gli azionisti", "Nasce un gigante europeo. Chiudono quattrocento sportelli.", { voci: { sud: -2 }, gruppi: { ipr: 4, pen: -5, aut: -3 }, poteri: { bruxelles: 6, patrimoni: 6, sindacati: -5 }, assi: { e: 6, u: 6 } }),
    s("Sì, ma con impegni sul credito", "Tre anni di garanzie, scritte in modo che scadano in silenzio.", { gruppi: { aut: 1 }, poteri: { patrimoni: -3 }, rapporti: -5, assi: { u: 2 } }),
  ]),
  v("paesi", "sud", "nascite", "L’ultimo bambino della scuola", "In un paese dell’Appennino la primaria chiude: resta un solo iscritto. Altri quattrocento Comuni sono vicini alla stessa soglia.", [
    s("Scuole aperte anche con pochi alunni", "I paesi resistono. I numeri dicono che è una battaglia lunga.", { voci: { sud: 3, scuola: 1 }, gruppi: { pub: 3 }, poteri: { regioni: 5 }, costo: 0.6, assi: { e: -4 } }),
    s("Case a un euro alle famiglie straniere", "Tornano le voci dei bambini. Non tutti le salutano.", { voci: { sud: 2, nascite: 2 }, gruppi: { ope: -4 }, poteri: { chiesa: 5 }, correnti: { identita: 5 }, assi: { s: -6 } }),
    s("Accorpa e investi sui trasporti", "Più scelta per i ragazzi. Un paese in meno sulla mappa.", { voci: { scuola: 2, sud: -3 }, gruppi: { pen: -3 }, poteri: { regioni: -5 }, una: -0.3, assi: { e: 5 } }),
  ], { se: [giu("nascite", 44)] }),
  v("nozze", "famiglia", "nascite", "Mai così pochi nati dall’Unità d’Italia", "Trecentoquarantamila. Un sondaggio dice che i figli desiderati sono due, quelli avuti uno.", [
    s("Assegno più ricco dal secondo figlio", "Le famiglie numerose ringraziano. Chi non può permettersi il primo aspetta.", { voci: { nascite: 3 }, gruppi: { ope: 3, aut: 2, gio: -2 }, poteri: { chiesa: 5 }, costo: 1.7, assi: { s: 4 } }),
    s("Orari più corti e nidi", "Funziona dove le aziende collaborano.", { voci: { nascite: 3, giovani: 1 }, gruppi: { imp: 4, gio: 3, ipr: -4 }, poteri: { imprese: -6 }, costo: 1.1, assi: { e: -5, s: -3 } }),
    s("Senza immigrati non basta nulla", "Una verità statistica che fa perdere voti.", { voci: { nascite: 3, industria: 4 }, gruppi: { ope: -4, pen: -3, ipr: 5 }, costo: -0.6, poteri: { imprese: 8, chiesa: 6 }, correnti: { identita: 7 }, assi: { s: -6, u: 3 } }),
  ], { se: [giu("nascite", 44)], ogni: 90 }),
  v("pensioniauto", "conti", "deficit", "L’età di pensione sale di tre mesi", "Lo prevede la legge: si vive più a lungo. I sindacati chiedono di fermarla, la Ragioneria avverte che costa tre miliardi.", [
    s("Blocca l’aumento", "Chi è vicino alla pensione festeggia. Chi è lontano pagherà.", { gruppi: { ope: 6, pen: 2, gio: -3 }, poteri: { sindacati: 7, bruxelles: -5 }, costo: 1.9, spread: 7, assi: { e: -4 } }),
    s("Fermala solo per i lavori pesanti", "Muratori e infermieri fuori prima. Tutti gli altri si dicono pesanti.", { gruppi: { ope: 3, imp: -3 }, poteri: { sindacati: 2 }, costo: 0.6 }),
    s("Lascia scattare l’aumento", "I conti tengono. Nei cantieri lavorano uomini di sessantasette anni.", { gruppi: { ope: -7, pen: -1, ipr: 2 }, poteri: { sindacati: -7, bruxelles: 6 }, correnti: { conflitto: 4 }, costo: -1.6, spread: -14, assi: { e: 5 } }),
  ], { ogni: 24, dal: 4 }),
  v("sanremo", "istituzioni", "stampa", "Tre minuti sul palco che dividono l’Italia", "Un cantante parla di guerra e bandiere davanti a dodici milioni di spettatori. Un tuo ministro chiede la testa del direttore di rete.", [
    s("Difendi la libertà del palco", "Gli artisti ringraziano. Il ministro ti toglie il saluto.", { gruppi: { gio: 4, pen: -2 }, poteri: { stampa: 6 }, rapporti: -4, assi: { s: -4 } }),
    s("Il servizio pubblico deve essere equilibrato", "Il direttore lascia. Per un mese non si parla d’altro.", { gruppi: { gio: -5, aut: 2, pen: 1 }, poteri: { stampa: -9 }, correnti: { polar: 4 }, assi: { s: 5 } }),
    s("È solo una canzone", "La polemica dura tre giorni invece di dieci. Qualcuno ti trova debole.", { gruppi: { imp: 1, ope: -2 }, correnti: { polar: -1 } }),
  ], { ogni: 50, peso: 0.8 }),
  v("generazione", "istituzioni", "giovani", "Studenti senza sigle occupano cinquanta città", "Nessun leader, una bandiera presa da un fumetto, tutto organizzato in chat. È la stessa onda vista in Nepal, Marocco e Perù.", [
    s("Ascoltali in diretta", "Tre ore di domande senza filtro. Alcune risposte non le avevi.", { gruppi: { gio: 5, pen: -2 }, poteri: { movimenti: 7 }, correnti: { rabbia: -4 }, rapporti: -7, assi: { s: -2 } }, { prova: { k: "leadership", min: 45 }, male: { esito: "Ti contestano in diretta. Il video diventa un simbolo.", eff: { gruppi: { gio: -5, imp: -2 }, correnti: { rabbia: 4 }, rapporti: -7 } } }),
    s("Un ministero e un fondo per loro", "Qualcuno entra nelle istituzioni. Gli altri lo chiamano venduto.", { voci: { giovani: 2 }, gruppi: { gio: 2 }, poteri: { movimenti: -3 }, costo: 0.5 }),
    s("Sgomberi e denunce", "Le piazze si svuotano. I telefoni no.", { voci: { sicurezza: 1, dialogo: -3 }, gruppi: { gio: -9, pen: 4, aut: 3 }, poteri: { movimenti: -12 }, correnti: { conflitto: 6, rabbia: 5 }, assi: { s: 7 } }),
  ], { se: [giu("giovani", 46)], ogni: 60, peso: 1.3 }),
  v("sudnord", "istituzioni", "regioni", "Le Regioni del Nord trattengono le tasse", "Una delibera simbolica, dicono. Il Sud annuncia ricorso e il Presidente chiede una soluzione politica.", [
    s("Tratta più autonomia", "Veneto e Lombardia firmano. In Campania si prepara la piazza.", { voci: { sud: -4, dialogo: -2 }, gruppi: { aut: 4, pre: -5 }, poteri: { regioni: 6, chiesa: -4 }, assi: { e: 4 } }),
    s("Impugna davanti alla Corte", "Il diritto è chiaro. L’umore a nord del Po anche.", { voci: { sud: 1 }, gruppi: { aut: -5, pre: 2 }, poteri: { regioni: -9, quirinale: 5 } }),
    s("Fondo per chi resta indietro", "Pace comprata, almeno fino alla prossima manovra.", { voci: { sud: 3 }, gruppi: { pre: 3, aut: -2 }, poteri: { regioni: 5 }, costo: 1.3, assi: { e: -4 } }),
  ], { se: [giu("regioni", 44)], ogni: 80 }),
  /* Quando si è all'opposizione */
  v("oppvoto", "istituzioni", "polar", "Il governo chiede i tuoi voti su una missione all’estero", "Senza di voi passerebbe lo stesso, ma il segnale sarebbe diverso. La base del partito è divisa.", [
    s("Vota a favore", "Il Quirinale apprezza il senso di responsabilità. Una parte dei tuoi strappa la tessera.", { gruppi: { ipr: 2 }, poteri: { quirinale: 7, movimenti: -7 }, correnti: { polar: -4 }, rapporti: -4, assi: { d: 6, u: 3 } }),
    s("Vota contro", "La piazza è con te. Le cancellerie alleate prendono nota.", { poteri: { movimenti: 7, bruxelles: -5 }, correnti: { polar: 3 }, assi: { d: -7 } }),
    s("Astieniti", "Nessuno è contento e nessuno se ne va.", { rapporti: -2, voci: { fiducia: -1 } }),
  ], { ruolo: "opposizione", ogni: 26 }),
  v("oppscandalo", "istituzioni", "stampa", "Un tuo tesoriere e quarantamila euro senza ricevuta", "La somma è piccola, il titolo è grande. Il governo non aspettava altro.", [
    s("Fuori dal partito in giornata", "Il caso si chiude. La corrente del tesoriere no.", { rapporti: -6, poteri: { stampa: 4 } }),
    s("Difendilo e chiedi prove", "Le prove arrivano dopo due settimane.", { correnti: { rabbia: 3 }, voci: { fiducia: -2 }, poteri: { stampa: -5 }, rapporti: -3 }),
    s("Pubblica tutti i conti del partito", "Un gesto forte. Emergono altre due spese da spiegare.", { voci: { fiducia: 2 }, poteri: { stampa: 6, patrimoni: -4 }, rapporti: -8 }),
  ], { ruolo: "opposizione", ogni: 40 }),
  v("oppluogo", "lavoro", "conflitto", "Una fabbrica occupata ti chiede di venire", "Gli operai dormono in reparto da un mese. Il governo ha promesso un incontro e non si è presentato.", [
    s("Vai e resta a dormire lì", "Le foto girano ovunque. Gli imprenditori ti cancellano da un convegno.", { gruppi: { ope: -3, ipr: 1 }, poteri: { sindacati: 9, imprese: -7 }, correnti: { conflitto: 4 }, assi: { e: -7 } }, { speciale: "spinta" }),
    s("Porta la proprietà a un tavolo", "Un accordo a metà, ma un accordo. Il governo ci mette il cappello.", { gruppi: { ope: 1 }, poteri: { sindacati: 3, imprese: 3 }, rapporti: -6 }),
    s("Manda un comunicato", "Nessuno lo legge.", { poteri: { sindacati: -6 } }),
  ], { ruolo: "opposizione", se: [su("conflitto", 50)], ogni: 40 }),
  v("oppalleato", "istituzioni", "fiducia", "Un alleato vuole passare con il governo", "Gli hanno offerto due ministeri. Chiede a te un motivo per restare.", [
    s("Offrigli collegi sicuri", "Resta. I tuoi candidati locali protestano.", { rapporti: -9 }, { speciale: "trattieni" }),
    s("Rendi pubblica l’offerta", "Imbarazzo a Palazzo Chigi e rapporto rotto con l’alleato.", { gruppi: { imp: -2 }, voci: { fiducia: -2 }, correnti: { polar: 3 } }, { speciale: "perdi" }),
    s("La porta è aperta", "Se ne va davvero.", { rapporti: 3, correnti: { rabbia: 1 } }, { speciale: "perdi" }),
  ], { ruolo: "opposizione", ogni: 40 }),
  v("oppdiretta", "digitale", "piattaforme", "Il video che ti fa volare, o cadere", "Lo staff propone una campagna aggressiva sui social. Funziona, dicono i dati. Il prezzo è il tono.", [
    s("Lanciala", "Milioni di visualizzazioni. Il Paese urla un po’ di più.", { correnti: { polar: 6, rabbia: 3 }, poteri: { stampa: -4 } }, { speciale: "spinta" }),
    s("Meglio le assemblee nei quartieri", "Lento e faticoso. I volontari aumentano.", { rapporti: -5, poteri: { regioni: 3, movimenti: 3 } }, { speciale: "unita" }),
  ], { ruolo: "opposizione", se: [su("polar", 50)], ogni: 36 }),
  v("commissario", "europa", "bruxelles", "Quale commissario per l’Italia", "La nuova Commissione europea prende forma. A ogni Paese spetta un posto: conta il nome, ma ancora di più la materia che gli verrà affidata.", [
    s("Chiedi l’Economia", "Un portafoglio pesante, con i conti italiani sotto gli occhi di tutti. Bruxelles si aspetta che tu dia l’esempio.", { poteri: { bruxelles: 9, imprese: 3 }, spread: -8, rapporti: -8, assi: { u: 4 } }, { prova: { k: "bruxelles", min: 50 }, male: { esito: "La richiesta è respinta con garbo. Arriva un incarico minore, e tutti se ne accorgono.", eff: { poteri: { bruxelles: -4 }, rapporti: -10, consenso: -1 } } }),
    s("Chiedi la Coesione", "I fondi per le aree povere passano da un italiano. Il Nord Europa controllerà ogni euro.", { voci: { sud: 3 }, poteri: { regioni: 5, bruxelles: 2 }, gruppi: { pre: 2 }, rapporti: -4 }),
    s("Manda una figura di rottura", "I tuoi applaudono. A Bruxelles le porte si chiudono piano, una per una.", { poteri: { bruxelles: -12 }, correnti: { identita: 3 }, spread: 7, assi: { u: -7 } }),
  ], { seguito: true, ogni: 50 }),
  ...STORIE, ...ALTRE, ...MONDO_E_REGOLE, ...RIFORME,
]), ...CAMPAGNA];
