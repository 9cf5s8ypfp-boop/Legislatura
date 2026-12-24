/* Riforme nate dai temi cresciuti dal 2020 a oggi. */
import { accordo, base, paese, scheda as L, spread, uffici } from "./formule";
export const OGGI = [
  L("ultraricchi", "conti", 2, "Contributo degli ultraricchi", {
    cosa: "Prelievo minimo del 2% l’anno sui patrimoni sopra i 100 milioni.",
    spiega: "È la proposta dell’economista Gabriel Zucman, discussa al G20 del 2024 e bocciata dal Senato francese nel 2025. Parte da un dato: i miliardari pagano, in proporzione, meno di un impiegato, perché i loro guadagni restano dentro le società. Nel centrosinistra Avs e una parte del Pd sono favorevoli, Conte e Renzi temono la fuga dei capitali.",
    rischio: "Se l’Italia la fa da sola, i patrimoni cambiano residenza.", assi: { e: -6, u: 2 }, costo: -3, mesi: 10, effetti: { fiducia: 3, salari: 1, industria: -2 }, gruppi: { pre: 4, gio: 4, ope: 3, pub: 3, ipr: -5, aut: -1 }, poteri: { patrimoni: -16, sindacati: 6, movimenti: 6, stampa: -4 }, correnti: { rabbia: -3, polar: 2, tecno: -2 }, pre: [accordo("bruxelles", 54), uffici(51)], contro: ["successioni", "flattax"] }),
  L("extraprofitti", "conti", 1, "Imposta sugli extraprofitti di banche ed energia", {
    cosa: "Un prelievo straordinario sugli utili nati dalle crisi, non dal merito.",
    spiega: "Nell’agosto 2023 il governo Meloni annunciò un’imposta sugli extraprofitti delle banche: la Borsa crollò in un giorno e la norma fu cambiata fino a non incassare quasi nulla. L’idea attraversa destra sociale e sinistra. La difficoltà è definire quale profitto sia «extra».",
    rischio: "Un annuncio sbagliato brucia in Borsa più di quanto incassi.", assi: { e: -5 }, costo: -3.5, mesi: 3, effetti: { fiducia: 2, industria: -1, energia: -1 }, gruppi: { ope: 3, pre: 3, pen: 2, ipr: -4 }, poteri: { patrimoni: -11, imprese: -4, sindacati: 3 }, correnti: { rabbia: -2 }, pre: [spread(140), accordo("quirinale", 48)] }),
  L("palestina", "difesa", 1, "Riconoscimento della Palestina e stop alle armi a Israele", {
    cosa: "Lo Stato palestinese entro i confini del 1967 ed embargo militare.",
    spiega: "Nel settembre 2025 Francia, Regno Unito, Canada e altri riconobbero lo Stato di Palestina; l’Italia no, e in quei giorni due scioperi generali riempirono le strade. Il riconoscimento non cambia i confini, ma dice da che parte si sta. L’effetto dipende molto da chi governa a Washington.",
    rischio: "Tensioni con Israele e, forse, con la Casa Bianca.", assi: { d: -7, s: -3 }, costo: 0, mesi: 1, effetti: { dialogo: -1, difesa: -2 }, gruppi: { gio: 6, pub: 3, pre: 2, imp: 1, aut: -2, ipr: -2 }, poteri: { movimenti: 13, chiesa: 6, bruxelles: 0, sindacati: 3 }, correnti: { pace: -8, polar: 3 }, pre: [paese(50)] }),
  L("consenso", "diritti", 1, "Solo sì è sì: il consenso nel codice penale", {
    cosa: "È violenza ogni atto sessuale senza un consenso libero e attuale.",
    spiega: "La Convenzione di Istanbul, ratificata dall’Italia nel 2013, mette al centro il consenso. Spagna, Svezia, Germania e altri hanno cambiato le loro leggi. Nel novembre 2025 la Camera approvò un testo all’unanimità, poi il percorso si bloccò al Senato. Il punto discusso è chi deve provare che cosa in tribunale.",
    rischio: "Senza formazione di giudici e polizia cambia solo il testo.", assi: { s: -5 }, costo: 0.1, mesi: 6, effetti: { giustizia: 3, sicurezza: 2 }, gruppi: { gio: 4, imp: 2, pub: 2, aut: -1 }, poteri: { movimenti: 7, magistratura: 2 }, correnti: { diritti: -5, identita: 1 }, pre: [base("giustizia", 43)] }),
  L("femminicidio", "diritti", 2, "Rete nazionale contro la violenza sulle donne", {
    cosa: "Case rifugio, reddito di libertà e corsi obbligatori per chi indaga e giudica.",
    spiega: "In Italia circa cento donne l’anno sono uccise, quasi sempre da un partner o da un familiare. Dopo l’uccisione di Giulia Cecchettin, nel 2023, la mobilitazione è diventata di massa. Nel 2025 il femminicidio è diventato un reato autonomo. Le associazioni chiedono soprattutto prevenzione: le pene arrivano quando è tardi.",
    rischio: "Fondi che arrivano tardi ai centri antiviolenza.", assi: { s: -3, e: -2 }, costo: 0.6, mesi: 12, effetti: { sicurezza: 4, giustizia: 1, scuola: 1 }, gruppi: { gio: 3, imp: 2, pub: 2, pen: 1 }, poteri: { movimenti: 7, chiesa: 2, regioni: 2 }, correnti: { diritti: -4 }, pre: [uffici(47), accordo("regioni", 46)] }),
  L("stopfondi", "casa", 2, "Stop ai fondi che comprano case", {
    cosa: "Divieto per i grandi investitori di acquistare alloggi nelle città care.",
    spiega: "Il caro affitti è uno dei motori delle proteste giovanili in Europa: a Madrid e Lisbona le piazze hanno chiesto proprio questo. A Berlino nel 2021 il 59% dei votanti si disse favorevole a espropriare le grandi società immobiliari, ma il voto non era vincolante. In Italia i proprietari sono soprattutto famiglie, quindi l’effetto è più limitato.",
    rischio: "Meno capitali per costruire e ristrutturare.", assi: { e: -8 }, costo: 0.1, mesi: 5, effetti: { casa: 4, industria: -2 }, corte: 0.15, gruppi: { gio: 6, pre: 4, ope: 1, ipr: -5, aut: -1 }, poteri: { patrimoni: -12, movimenti: 9, imprese: -5 }, correnti: { conflitto: -3 }, pre: [paese(50), accordo("regioni", 46)] }),
  L("iapubblica", "digitale", 2, "Un’intelligenza artificiale italiana e pubblica", {
    cosa: "Modello aperto addestrato sui dati pubblici, per scuole, ospedali e piccole imprese.",
    spiega: "Dal lancio di ChatGPT, nel novembre 2022, pochi gruppi americani e cinesi guidano il settore. L’Europa punta sulle regole, in vigore a tappe dal 2024, e su centri di calcolo comuni; uno è a Bologna. Un modello pubblico non batterebbe i migliori, ma eviterebbe di dipendere solo da loro.",
    rischio: "Superato prima ancora di essere pronto.", assi: { e: -3, u: 3 }, costo: 1.6, mesi: 20, effetti: { digitale: 8, uffici: 3, scuola: 2 }, crescita: 0.06, gruppi: { gio: 2, pub: 2, aut: 2, ipr: 1 }, poteri: { piattaforme: -8, bruxelles: 5, imprese: 2 }, correnti: { tecno: -4 }, pre: [base("scuola", 47), uffici(50), accordo("bruxelles", 48)] }),
  L("disinfo", "digitale", 2, "Trasparenza degli algoritmi e della propaganda", {
    cosa: "Le piattaforme mostrano perché un contenuto è consigliato e chi lo ha pagato.",
    spiega: "La disinformazione è tra i primi rischi globali secondo il Forum di Davos, insieme alla polarizzazione. Il regolamento europeo sui servizi digitali obbliga le piattaforme a spiegarsi, ma applicarlo significa scontrarsi con aziende più ricche di molti Stati. Il confine con la censura è sottile, e chi governa è tentato di spostarlo.",
    rischio: "L’opposizione la chiamerà censura.", assi: { u: 4, e: -3, s: -1 }, costo: 0.2, mesi: 10, effetti: { digitale: 5, dialogo: 4 }, corte: 0.08, gruppi: { pub: 2, imp: 1, gio: -1, aut: -1 }, poteri: { piattaforme: -13, stampa: 6, bruxelles: 5 }, correnti: { polar: -7, tecno: -3, rabbia: 1 }, pre: [accordo("bruxelles", 53), base("digitale", 43)] }),
  L("pandemia", "sanita", 1, "Piano pandemico e scorte strategiche", {
    cosa: "Produzione nazionale di mascherine, vaccini e reagenti; catene di comando chiare.",
    spiega: "Nel febbraio 2020 il piano italiano non veniva aggiornato davvero dal 2006. Il Covid ha causato in Italia quasi 200 mila morti. Prepararsi costa poco rispetto a una chiusura, ma nessuno vince le elezioni per una crisi evitata. Intorno ai vaccini è cresciuta una sfiducia che oggi pesa anche su altri temi.",
    rischio: "I movimenti contro i vaccini ne fanno una battaglia.", assi: { e: -2, u: 2 }, costo: 0.8, mesi: 14, effetti: { sanita: 4, fiducia: 1, industria: 1 }, gruppi: { pen: 3, pub: 2, aut: -1 }, poteri: { regioni: 2, bruxelles: 2 }, correnti: { rabbia: 2 }, pre: [uffici(47), accordo("regioni", 46)] }),
  L("lavorocaldo", "lavoro", 1, "Fermi dalle dodici alle sedici con il caldo estremo", {
    cosa: "Cantieri, campi e consegne si fermano sopra i 35 gradi, con indennità.",
    spiega: "L’Europa si scalda circa il doppio della media mondiale. In estate molte Regioni italiane fermano già il lavoro nelle ore peggiori, ognuna a modo suo. Una regola unica protegge chi lavora all’aperto, spesso straniero e con pochi diritti, ma allunga i cantieri.",
    rischio: "Raccolti e consegne in ritardo, prezzi più alti.", assi: { e: -4, a: 3 }, costo: 0.5, mesi: 3, effetti: { salari: 1, sanita: 1, industria: -1 }, gruppi: { ope: 5, pre: 3, aut: -3 }, poteri: { sindacati: 6, imprese: -3 }, correnti: { ecologia: -2, conflitto: -1 }, pre: [accordo("imprese", 45)] }),
  L("criptovalute", "digitale", 1, "Italia porto sicuro per le criptovalute", {
    cosa: "Tasse basse sui guadagni e regole leggere per chi apre qui.",
    spiega: "Dopo il 2024 gli Stati Uniti di Trump hanno puntato sulle criptovalute; l’Europa ha regole comuni dal 2024. Attirare aziende del settore porta qualche posto e molti capitali mobili. Con un crollo, però, a perdere sono di solito i piccoli risparmiatori, spesso giovani.",
    rischio: "Un crollo brucia i risparmi di chi ha creduto allo spot.", assi: { e: 8, u: -2 }, costo: 0.4, mesi: 4, effetti: { digitale: -1, industria: 1, giustizia: -2 }, crescita: 0.03, gruppi: { gio: 2, ipr: 2, aut: 1, pen: -2 }, poteri: { piattaforme: 6, patrimoni: 5, bruxelles: -5 }, correnti: { tecno: 5 }, pre: [accordo("bruxelles", 52)] }),
];
