/* Le grandi questioni internazionali: a che punto sono davvero, che cosa pensa ogni partito e perché, che cosa può fare l'Italia.
   I fatti reali arrivano fino a dicembre 2026 e hanno una fonte. Da lì in poi la storia è inventata dal gioco. */
import type { Assi, Corrente, Effetto, Gruppo, IdDossier, Nodo } from "../motore/tipi";
export interface Fonte { nome: string; url?: string }
export interface PosPartito { p: string; testo: string; data: string; fonte?: Fonte }
export interface Corrente2 { p: string; nome: string; testo: string }
export interface Scuola { nome: string; testo: string }
export interface Linea { id: string; nome: string; cosa: string; prezzo: string; assi: Assi; /** da -3 a 3: come la giudicano i partiti di oggi; per i nuovi decidono le idee */ piace: Record<string, number>; eff: Effetto; gruppi: Partial<Record<Gruppo, number>>; correnti?: Partial<Record<Corrente, number>>; /** miliardi in più ogni anno, in punti di Pil */ spesa?: number; costo: number; serve?: { k: Nodo; min: number; perche: string } }
export interface Tappa { id: string; nome: string; testo: string; /** spinte mensili sui nodi della rete finché dura */ preme: Partial<Record<Nodo, number>>; verso: [string, number][] }
export interface Dossier { id: IdDossier; titolo: string; domanda: string; oggi: string[]; nodo: Nodo; partiti: PosPartito[]; correnti: Corrente2[]; scuole: Scuola[]; linee: Linea[]; tappe: Tappa[]; fonti: Fonte[]; inizio: { linea: string; tappa: string } }

const F = {
  pagella: { nome: "Pagella Politica, 4 agosto 2025", url: "https://pagellapolitica.it/articoli/posizioni-partiti-riconoscimento-palestina" }, trump: { nome: "Pagella Politica, 2 ottobre 2025", url: "https://pagellapolitica.it/articoli/voto-partiti-piano-trump-gaza" },
  ispi: { nome: "Ispi, sul voto per la Knesset", url: "https://www.ispionline.it/it/pubblicazione/knesset-al-voto-gaza-nel-fango-254359" }, foglio: { nome: "Il Foglio, i testi delle risoluzioni, 2 ottobre 2025", url: "https://ilfoglio.it/politica/2025/10/02/news/ecco-i-testi-delle-risoluzioni-del-governo-sul-piano-trump-e-sul-riconoscimento-della-palestina--119054" },
  open: { nome: "Open, 10 settembre 2025", url: "https://www.open.online/2025/09/10/aumento-spese-militari-mozioni-discusse-oggi-camera/" }, sky: { nome: "Euronews, 7 ottobre 2026", url: "https://it.euronews.com/2026/10/07/esercitazione-nucleare-nato-in-italia-ad-ottobre-la-denuncia-di-avs-perche-il-governo-non-" }, manifesto: { nome: "Sky TG24 sul manifesto, 11 agosto 2026" },
  espresso: { nome: "L’Espresso, 20 maggio 2026", url: "https://lespresso.it/c/politica/2026/05/20/maggioranza-spese-nato-obiettivo-pil-governo-meloni-guido-crosetto/62203" }, post: { nome: "Pagella Politica, la legge sull’antisemitismo, novembre 2026", url: "https://pagellapolitica.it/articoli/legge-antisemitismo-approvata" }, memo: { nome: "Il Fatto Quotidiano, sul memorandum, 18 aprile 2026", url: "https://www.ilfattoquotidiano.it/2026/04/18/memorandum-italia-israele-sospeso-governo-meloni-notizie/8358603/" },
  rizzo: { nome: "Open, 20 maggio 2024" }, pap: { nome: "Programma di Potere al Popolo, 2025" },
} satisfies Record<string, Fonte>;

export const DOSSIER: Record<IdDossier, Dossier> = {
  palestina: {
    id: "palestina", titolo: "Israele e Palestina", domanda: "Da che parte sta l’Italia?", nodo: "golfo", inizio: { linea: "condizioni", tappa: "tregua" },
    oggi: [
      "Il 7 ottobre 2023 Hamas attacca Israele: circa 1.200 morti e 251 ostaggi. La guerra che segue distrugge gran parte di Gaza e uccide decine di migliaia di palestinesi.",
      "La tregua in vigore dal 10 ottobre 2025 regge soprattutto sulla carta. A dicembre 2026 circa 1,4 milioni di persone vivono in tenda, e Israele controlla tra il 60 e il 70 per cento della Striscia.",
      "Dal dicembre 2026 il primo ministro israeliano è Gadi Eisenkot, con un governo di minoranza diviso proprio sullo Stato palestinese.",
      "L’Italia non ha riconosciuto lo Stato di Palestina. Nell’aprile 2026 ha sospeso il rinnovo automatico del memorandum di difesa con Israele. Nel novembre 2026 il Parlamento ha approvato una legge sull’antisemitismo che ha diviso anche le opposizioni.",
    ],
    partiti: [
      { p: "pd", testo: "Riconoscimento subito, entro i confini del 1967, insieme a M5S e AVS. Sulla legge contro l’antisemitismo ha votato no, con una parte dei riformisti astenuta.", data: "2025-2026", fonte: F.pagella },
      { p: "m5", testo: "Riconoscimento subito. Usa la parola «genocidio» per Gaza e critica il piano americano, che considera deciso sopra la testa dei palestinesi.", data: "2025-2026", fonte: F.trump },
      { p: "av", testo: "Riconoscimento come primo atto di governo, stop alle armi, sanzioni e sospensione dell’accordo tra Unione europea e Israele. Condanna sia Hamas sia le azioni dell’esercito israeliano.", data: "marzo 2026", fonte: F.pagella },
      { p: "pe", testo: "Due popoli e due Stati, rispetto del diritto internazionale in Cisgiordania. Ha presentato un testo proprio, distinto dagli altri.", data: "ottobre 2025", fonte: F.trump },
      { p: "iv", testo: "Due popoli e due Stati nel solco degli Accordi di Abramo. Sui testi ha votato sia con la maggioranza sia con una parte dell’opposizione.", data: "2025", fonte: F.trump },
      { p: "az", testo: "Favorevole al riconoscimento dentro un percorso di pace, sanzioni mirate alla destra estrema israeliana, sostegno al piano americano.", data: "2025", fonte: F.pagella },
      { p: "fdi", testo: "Riconoscimento solo a condizioni: ostaggi liberati e Hamas esclusa dal governo. Farlo prima, secondo Giorgia Meloni, può essere controproducente.", data: "settembre 2025", fonte: F.foglio },
      { p: "fi", testo: "Favorevole a uno Stato palestinese, ma dopo che sia davvero nato. In Europa ha votato a favore di una risoluzione sul riconoscimento.", data: "2025", fonte: F.pagella },
      { p: "le", testo: "Contraria: riconoscere adesso sarebbe «un regalo ad Hamas». Contraria anche alle sanzioni.", data: "2025", fonte: F.pagella },
      { p: "nm", testo: "Ha votato i testi della maggioranza: riconoscimento a condizioni. Non abbiamo trovato un documento proprio del partito.", data: "ottobre 2025", fonte: F.foglio },
      { p: "fn", testo: "Nel manifesto non c’è una linea sulla Palestina. Nel novembre 2026 ha votato contro la legge sull’antisemitismo.", data: "novembre 2026", fonte: F.post },
      { p: "pp", testo: "Contraria alle alleanze militari e vicina alle piazze per la Palestina. La posizione numerica nel gioco è una stima.", data: "stima" },
      { p: "dp", testo: "Contro l’allineamento a Washington e a Israele. La posizione numerica nel gioco è una stima.", data: "stima" },
      { p: "sn", testo: "Non abbiamo trovato una posizione ufficiale. La posizione numerica nel gioco è una stima.", data: "stima" },
    ],
    correnti: [
      { p: "pd", nome: "La segreteria e i riformisti", testo: "La guida del partito sta con le piazze per la Palestina. Un gruppo di riformisti si è astenuto sulla legge contro l’antisemitismo, e il confronto interno è stato duro." },
      { p: "fdi", nome: "Atlantisti e destra sociale", testo: "La linea ufficiale segue Washington. Dalla storia del Movimento sociale arriva anche una sensibilità filoaraba, oggi minoritaria." },
      { p: "le", nome: "Governo e base", testo: "Vicinanza netta a Israele, vista come frontiera contro l’islamismo. È una posizione poco discussa all’interno." },
      { p: "m5", nome: "Pacifisti e prudenti", testo: "Tutti chiedono il riconoscimento. Si discute su quanto spingersi con sanzioni e parole." },
    ],
    scuole: [
      { nome: "Sionismo", testo: "Nasce a fine Ottocento con Theodor Herzl: il popolo ebraico, perseguitato in Europa, ha diritto a uno Stato. Al suo interno c’è chi lo vuole insieme a uno Stato palestinese e chi rivendica tutta la terra tra il fiume e il mare." },
      { nome: "Nazionalismo palestinese", testo: "Chiede autodeterminazione per chi nel 1948 perse case e villaggi, la Nakba. L’Olp riconobbe Israele nel 1993. Hamas, nata nel 1987 dall’islamismo politico, ha scelto la lotta armata e gli attentati." },
      { nome: "Diritto internazionale", testo: "Guarda alle risoluzioni dell’Onu e alla Corte internazionale di giustizia, che nel luglio 2024 ha giudicato illegale l’occupazione dei territori. Vale per tutti: per i civili uccisi il 7 ottobre e per quelli di Gaza." },
      { nome: "Realismo e atlantismo", testo: "Conta la stabilità: Accordi di Abramo, intesa con i Paesi del Golfo, contenimento dell’Iran. I critici rispondono che senza giustizia la stabilità non dura." },
      { nome: "Anticolonialismo", testo: "Legge il conflitto come una storia di colonizzazione, con parallelismi con il Sudafrica. I critici osservano che molti ebrei israeliani erano profughi, anche dai Paesi arabi." },
      { nome: "Cattolicesimo sociale", testo: "La Santa Sede ha riconosciuto lo Stato di Palestina nel 2015. Chiede due Stati, cessate il fuoco e uno statuto speciale per Gerusalemme." },
    ],
    linee: [
      { id: "condizioni", nome: "Riconoscere, ma a condizioni", cosa: "Prima ostaggi liberati e Hamas fuori dal governo, poi lo Stato palestinese.", prezzo: "Le piazze lo leggono come un rinvio.", assi: { d: 2 }, piace: { pd: -1.5, m5: -2, av: -2.5, pe: 0, iv: 1, az: 0.5, fdi: 2, fi: 2, le: 0.5, nm: 2, fn: 0, pp: -3, dp: -1.5, sn: 0 }, eff: { poteri: { movimenti: -3 } }, gruppi: { gio: -1 }, costo: 6 },
      { id: "riconosci", nome: "Riconoscere subito la Palestina", cosa: "Confini del 1967, ambasciata a Ramallah, sicurezza di Israele garantita.", prezzo: "Israele richiama l’ambasciatore, Washington prende nota.", assi: { d: -4, s: -2 }, piace: { pd: 3, m5: 2.5, av: 2.5, pe: 1.5, iv: -0.5, az: 0.5, fdi: -2, fi: -0.5, le: -3, nm: -1, fn: -1, pp: 2, dp: 1, sn: 0.5 }, eff: { poteri: { movimenti: 7, chiesa: 5, imprese: -2 }, correnti: { pace: -4, polar: 2 }, mondo: { golfo: -1 } }, gruppi: { gio: 3, pub: 1, ipr: -1, aut: -1 }, costo: 10 },
      { id: "sanzioni", nome: "Riconoscere, embargo e sanzioni", cosa: "Stop a ogni fornitura militare e richiesta di sospendere l’accordo tra Ue e Israele.", prezzo: "Contratti persi, gelo con gli Stati Uniti se alla Casa Bianca c’è la destra.", assi: { d: -7, s: -4, u: -1 }, piace: { pd: 1.5, m5: 3, av: 3, pe: -0.5, iv: -2, az: -1.5, fdi: -3, fi: -2.5, le: -3, nm: -2.5, fn: -1, pp: 3, dp: 2, sn: 0 }, eff: { poteri: { movimenti: 12, chiesa: 3, imprese: -6 }, correnti: { pace: -7, polar: 5 }, voci: { difesa: -1 } }, gruppi: { gio: 4, pub: 1, ipr: -3, aut: -2 }, costo: 14 },
      { id: "israele", nome: "Con Israele, senza riconoscimento", cosa: "Rinnovo degli accordi di difesa, no alle sanzioni in Europa.", prezzo: "Scioperi, università occupate, distanza dalla Chiesa.", assi: { d: 5, s: 5 }, piace: { pd: -3, m5: -3, av: -3, pe: -1.5, iv: 0, az: -1, fdi: 0.5, fi: 0, le: 3, nm: 0.5, fn: 0, pp: -3, dp: -3, sn: -0.5 }, eff: { poteri: { movimenti: -13, chiesa: -6, imprese: 2 }, correnti: { pace: 7, conflitto: 4, polar: 4 } }, gruppi: { gio: -4, pub: -2, aut: 1, ipr: 1 }, costo: 10 },
      { id: "mediazione", nome: "Una conferenza di pace a Roma", cosa: "Israele, palestinesi, Paesi arabi ed europei allo stesso tavolo, con soldati italiani nella forza di stabilizzazione.", prezzo: "Costa, espone i soldati e può fallire davanti a tutti.", assi: { d: 1, u: 4 }, piace: { pd: 1, m5: 0.5, av: 0, pe: 2.5, iv: 3, az: 3, fdi: 1.5, fi: 3, le: -0.5, nm: 2.5, fn: -1.5, pp: -2, dp: -1.5, sn: 1 }, eff: { poteri: { chiesa: 7, bruxelles: 5, quirinale: 4 }, mondo: { golfo: -4 }, una: 0.8 }, gruppi: { pen: 1, imp: 1, gio: 1 }, costo: 16, serve: { k: "quirinale", min: 46, perche: "Senza un Paese unito nessuno si siede a un tavolo italiano" } },
    ],
    tappe: [
      { id: "tregua", nome: "Tregua fragile", testo: "Il cessate il fuoco regge a giorni alterni. La ricostruzione non comincia davvero.", preme: { golfo: 0.1, pace: 0.1 }, verso: [["guerra", 1], ["ricostruzione", 1], ["negoziato", 0.6], ["annessione", 0.6]] },
      { id: "guerra", nome: "Di nuovo guerra", testo: "I bombardamenti ricominciano e i colloqui si fermano. Le piazze italiane si riempiono in una notte.", preme: { golfo: 0.9, pace: 0.7, gas: 0.3, polar: 0.2 }, verso: [["tregua", 2.4], ["annessione", 0.7], ["negoziato", 0.3]] },
      { id: "ricostruzione", nome: "Si ricostruisce", testo: "Arrivano gru, soldi del Golfo e una forza internazionale. Chi governerà Gaza resta la domanda aperta.", preme: { golfo: -0.5, pace: -0.3 }, verso: [["negoziato", 1.6], ["guerra", 0.6], ["tregua", 0.5]] },
      { id: "annessione", nome: "Annessione in Cisgiordania", testo: "Israele estende la propria legge a gran parte dei territori occupati. Molti governi parlano di violazione del diritto internazionale, l’Europa si divide.", preme: { golfo: 0.6, pace: 0.6, polar: 0.3 }, verso: [["guerra", 0.9], ["unico", 0.6], ["negoziato", 0.4]] },
      { id: "negoziato", nome: "Trattativa vera", testo: "Per la prima volta dopo decenni si discute di confini, Gerusalemme, insediamenti e profughi.", preme: { golfo: -0.6, pace: -0.4 }, verso: [["duestati", 0.8], ["guerra", 0.5], ["tregua", 0.6]] },
      { id: "duestati", nome: "Due Stati", testo: "La bandiera palestinese entra all’Onu come Stato membro. Restano muri, scorte e diffidenza, ma gli ambasciatori presentano le credenziali.", preme: { golfo: -0.9, pace: -0.6 }, verso: [["guerra", 0.1]] },
      { id: "unico", nome: "Un solo Stato, diritti diversi", testo: "Una sola autorità tra il fiume e il mare. La lotta si sposta sul diritto di voto, e il paragone con il Sudafrica divide le famiglie politiche in tutto il mondo.", preme: { golfo: 0.4, pace: 0.5, diritti: 0.2 }, verso: [["guerra", 0.4], ["negoziato", 0.5]] },
    ],
    fonti: [F.ispi, F.pagella, F.trump, F.foglio, F.post, F.memo],
  },
  nato: {
    id: "nato", titolo: "L’Italia nella Nato", domanda: "Quanta alleanza, e pagata da chi?", nodo: "difesa", inizio: { linea: "realistico", tappa: "impegni" },
    oggi: [
      "L’Italia è tra i fondatori della Nato, nata nel 1949. L’articolo 5 dice che un attacco a uno è un attacco a tutti; l’articolo 13 permette di uscire con un anno di preavviso.",
      "Nel 2025 gli alleati si sono impegnati a spendere il 5 per cento del Pil entro il 2035: 3,5 per la difesa in senso stretto, 1,5 per infrastrutture e sicurezza. Per l’Italia vorrebbe dire passare da circa 45 a circa 145 miliardi l’anno.",
      "In Italia ci sono basi usate dagli americani, tra cui Aviano e Sigonella. Secondo gli studi disponibili, ad Aviano e Ghedi sono custodite bombe nucleari americane: il governo non lo conferma né lo smentisce.",
      "Nel maggio 2026 gli Stati Uniti hanno ritirato cinquemila soldati dalla Germania. In Europa si discute di come difendersi con meno America.",
    ],
    partiti: [
      { p: "fdi", testo: "Fedele all’Alleanza e agli impegni presi. Nel 2026, sul testo della maggioranza al Senato, ha chiesto di togliere il passaggio che metteva in dubbio il 5 per cento.", data: "maggio 2026", fonte: F.espresso },
      { p: "fi", testo: "Favorevole all’aumento della spesa. Il partito si riconosce nei popolari europei e nell’idea di una difesa comune.", data: "settembre 2025", fonte: F.open },
      { p: "le", testo: "Dentro la Nato, ma contraria ad aumenti forti: prima sanità e pensioni. ", data: "2025-2026", fonte: F.espresso },
      { p: "nm", testo: "Vota con la maggioranza. Non abbiamo trovato un documento proprio sulla quota del 5 per cento.", data: "2026", fonte: F.espresso },
      { p: "pd", testo: "Contrario al 5 per cento, guarda alla posizione spagnola. Difesa comune europea invece di ventisette riarmi nazionali.", data: "2025", fonte: F.open },
      { p: "m5", testo: "Contrario a ogni aumento legato ai nuovi obiettivi: quei soldi vadano al Fondo sanitario.", data: "2025", fonte: F.open },
      { p: "av", testo: "Via dal 5 per cento, firma del trattato che vieta le armi nucleari, via le bombe da Ghedi e Aviano. Una difesa europea al posto della dipendenza da Washington.", data: "ottobre 2026", fonte: F.sky },
      { p: "az", testo: "Sì al 3,5 per cento entro il 2035 e a un’industria europea della difesa.", data: "2025", fonte: F.open },
      { p: "iv", testo: "«Un euro in spesa militare, un euro in cultura», e ogni aumento accompagnato da più sanità.", data: "2025", fonte: F.open },
      { p: "pe", testo: "Federalista: una difesa europea dentro gli Stati Uniti d’Europa. Sul 5 per cento non abbiamo trovato un documento proprio.", data: "stima" },
      { p: "fn", testo: "No a una Nato espansiva o offensiva, scelte caso per caso, riapertura dei rapporti con Mosca.", data: "agosto 2026", fonte: F.manifesto },
      { p: "pp", testo: "Contro le alleanze militari e contro il riarmo.", data: "2025", fonte: F.pap },
      { p: "dp", testo: "Fuori da Nato, Unione europea ed euro.", data: "maggio 2024", fonte: F.rizzo },
      { p: "sn", testo: "Non abbiamo trovato una posizione ufficiale. La posizione numerica nel gioco è una stima.", data: "stima" },
    ],
    correnti: [
      { p: "pd", nome: "Riformisti e segreteria", testo: "I primi vogliono più difesa europea e sostegno a Kiev senza esitazioni. La segreteria tiene insieme anche il mondo pacifista e cattolico." },
      { p: "le", nome: "Governatori e segreteria", testo: "Il Nord produttivo teme rotture con gli alleati. La linea nazionale parla di pace e di spese da fermare." },
      { p: "av", nome: "Verdi europei e sinistra pacifista", testo: "Molti Verdi in Europa sostengono Kiev anche con le armi. In Italia prevale il no." },
      { p: "fdi", nome: "Governo e destra sovranista", testo: "La scelta atlantica è netta dalla guerra in Ucraina. Una parte dell’elettorato resta diffidente verso Washington." },
    ],
    scuole: [
      { nome: "Atlantismo", testo: "La sicurezza italiana dipende dal legame con gli Stati Uniti. È la scelta di De Gasperi nel 1949 e, dal 1976, anche Enrico Berlinguer disse di sentirsi più sicuro sotto l’ombrello della Nato." },
      { nome: "Europeismo della difesa", testo: "Un continente di 450 milioni di persone non può farsi proteggere da altri. Un progetto simile, la Comunità europea di difesa, fu bocciato dalla Francia nel 1954." },
      { nome: "Pacifismo", testo: "L’articolo 11 della Costituzione ripudia la guerra. Da Aldo Capitini alle marce Perugia-Assisi: ogni riarmo rende più probabile ciò che dice di prevenire." },
      { nome: "Neutralismo e non allineamento", testo: "Austria e Svizzera, o i non allineati di Tito e Nehru. Svezia e Finlandia hanno lasciato la neutralità dopo l’invasione russa dell’Ucraina." },
      { nome: "Sovranismo", testo: "Le alleanze valgono finché servono all’interesse nazionale. Può voler dire più armi proprie o meno impegni fuori casa." },
      { nome: "Antimperialismo", testo: "Vede la Nato come strumento del dominio americano. Era la linea del Pci fino agli anni Settanta, oggi vive nella sinistra radicale." },
    ],
    linee: [
      { id: "realistico", nome: "Impegni realistici", cosa: "Si resta intorno al 2 per cento e si chiede di rivedere gli obiettivi più alti.", prezzo: "A Washington e a Varsavia la chiamano furbizia.", assi: { d: 0 }, piace: { pd: 1, m5: -0.5, av: -1, pe: -1, iv: -0.5, az: -1.5, fdi: 0, fi: -0.5, le: 2, nm: 0.5, fn: 0, pp: -2, dp: -2, sn: 1 }, eff: { correnti: { pace: -1 } }, gruppi: {}, costo: 6 },
      { id: "cinque", nome: "Il 5 per cento entro il 2035", cosa: "Ogni anno un po’ di spesa in più, fino all’obiettivo firmato con gli alleati.", prezzo: "Decine di miliardi l’anno: qualcuno, nei servizi, li perderà.", assi: { d: 9 }, piace: { pd: -2, m5: -3, av: -3, pe: 1, iv: 0.5, az: 2, fdi: 1.5, fi: 2, le: -2, nm: 1, fn: -2, pp: -3, dp: -3, sn: -1 }, eff: { poteri: { bruxelles: 4, imprese: 4, movimenti: -9, sindacati: -5, chiesa: -4 }, correnti: { pace: 6 } }, gruppi: { ipr: 1, gio: -3, pre: -3, pen: -1, pub: -1 }, spesa: 0.2, costo: 12, serve: { k: "bruxelles", min: 42, perche: "Servono regole di bilancio più larghe per la difesa" } },
      { id: "europea", nome: "Un pilastro europeo", cosa: "Acquisti comuni, comando europeo, meno dipendenza dagli Stati Uniti.", prezzo: "I sovranisti parlano di resa, i pacifisti di riarmo con un altro nome.", assi: { u: 9, d: 5 }, piace: { pd: 1.5, m5: -2, av: -0.5, pe: 3, iv: 3, az: 3, fdi: -0.5, fi: 2, le: -2.5, nm: 1.5, fn: -3, pp: -3, dp: -3, sn: 0.5 }, eff: { poteri: { bruxelles: 8, imprese: 3, movimenti: -4 }, correnti: { pace: 2, identita: 2 } }, gruppi: { ipr: 1, gio: -1 }, spesa: 0.09, costo: 12, serve: { k: "bruxelles", min: 50, perche: "Gli altri governi devono fidarsi di te" } },
      { id: "nucleare", nome: "Via le atomiche dall’Italia", cosa: "Fuori le bombe da Ghedi e Aviano, firma del trattato che le vieta, spesa ferma.", prezzo: "Si esce dal gruppo che decide sulla deterrenza. Gli alleati dell’Est protestano.", assi: { d: -7 }, piace: { pd: -0.5, m5: 2.5, av: 3, pe: -2, iv: -2.5, az: -3, fdi: -3, fi: -3, le: -1, nm: -2, fn: -0.5, pp: 2.5, dp: 2, sn: 0 }, eff: { poteri: { movimenti: 11, chiesa: 9, bruxelles: -5, quirinale: -5 }, correnti: { pace: -7, polar: 3 }, voci: { difesa: -3 } }, gruppi: { gio: 3, pre: 1, pen: 0.5, ipr: -2 }, spesa: -0.02, costo: 14 },
      { id: "comando", nome: "Fuori dal comando militare", cosa: "Si resta nell’Alleanza politica, ma soldati e basi rispondono solo a Roma. Come la Francia dal 1966 al 2009.", prezzo: "Trattative difficili sulle basi e una difesa da pagare da soli.", assi: { d: -3, u: -6 }, piace: { pd: -2.5, m5: 1, av: 1, pe: -3, iv: -3, az: -3, fdi: -2.5, fi: -3, le: 0, nm: -3, fn: 2, pp: 2, dp: 2.5, sn: -0.5 }, eff: { poteri: { quirinale: -11, bruxelles: -8, imprese: -5, movimenti: 4 }, correnti: { pace: -3, identita: -2, polar: 5 }, voci: { difesa: -5 }, spread: 10 }, gruppi: { ipr: -3, pen: -1, gio: 1 }, spesa: 0.06, costo: 18, serve: { k: "fiducia", min: 44, perche: "Una rottura così si regge solo se il Paese si fida" } },
    ],
    tappe: [
      { id: "impegni", nome: "Impegni sulla carta", testo: "Gli alleati promettono più spesa, ognuno con i propri tempi. Gli americani cominciano a contare i soldati da riportare a casa.", preme: {}, verso: [["ritiro", 1.2], ["rilancio", 0.8], ["prova", 0.4]] },
      { id: "ritiro", nome: "Gli americani si ritirano in parte", testo: "Meno soldati in Europa, basi ridotte, un comando in meno. L’ombrello c’è ancora, ma nessuno sa quanto è largo.", preme: { difesa: -0.35, est: 0.2 }, verso: [["pilastro", 1.2], ["senzausa", 0.5], ["rilancio", 0.6], ["prova", 0.5]] },
      { id: "senzausa", nome: "Gli Stati Uniti escono", testo: "La Casa Bianca annuncia il recesso previsto dall’articolo 13. L’Alleanza resta in piedi con un posto vuoto a tavola, il più grande.", preme: { difesa: -0.8, est: 0.5, spread: 0.2 }, verso: [["pilastro", 1.6], ["prova", 0.7], ["rilancio", 0.2]] },
      { id: "prova", nome: "La prova dell’articolo 5", testo: "Droni e sabotaggi in un Paese baltico: abbastanza gravi da chiedere aiuto, non abbastanza da mettere tutti d’accordo su chi è stato.", preme: { est: 0.9, difesa: -0.3, pace: 0.4, gas: 0.3 }, verso: [["rilancio", 1.6], ["pilastro", 0.9], ["ritiro", 0.4]] },
      { id: "rilancio", nome: "L’Alleanza si ricompatta", testo: "Comandi rafforzati a Est e un accordo su chi paga che cosa. Washington resta, e chiede il conto.", preme: { difesa: 0.3, est: -0.2 }, verso: [["ritiro", 0.6], ["pilastro", 0.5], ["distensione", 0.7]] },
      { id: "pilastro", nome: "Nasce la difesa europea", testo: "Un comando a Bruxelles, brigate comuni, acquisti insieme. Parigi mette sul tavolo anche la propria deterrenza nucleare.", preme: { difesa: 0.5, est: -0.2, bruxelles: 0.2 }, verso: [["distensione", 0.7], ["prova", 0.3]] },
      { id: "distensione", nome: "Un accordo con Mosca", testo: "Limiti ai missili, ispezioni reciproche, un telefono rosso. Il fronte orientale smette di essere la prima notizia.", preme: { est: -0.9, pace: -0.4, gas: -0.3 }, verso: [["prova", 0.25], ["ritiro", 0.4]] },
    ],
    fonti: [F.espresso, F.open, F.sky, F.manifesto, { nome: "Il Trattato Nord Atlantico, testo del 1949", url: "https://www.nato.int/" }],
  },
};
