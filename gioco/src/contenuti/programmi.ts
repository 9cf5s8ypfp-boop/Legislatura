/* I programmi veri dei due schieramenti, com'erano a fine dicembre 2026.
   «scritto»: sta in un testo firmato o in un documento di partito, secondo la stampa. «dichiarato»: lo ha detto chi guida il partito o il governo, o lo ha chiesto nella manovra. «dedotto»: nessun testo comune lo dice, si ricava dalle posizioni dei partiti.
   Il testo integrale del campo largo non era ancora pubblico: i punti vengono dai resoconti. Il centrodestra non aveva pubblicato un programma comune. */
import type { Fonte } from "./dossier";

export type Base = "scritto" | "dichiarato" | "dedotto";
export interface ImpegnoVero { legge: string; /** chi lo porta: un partito, o tutta la coalizione */ di: string; base: Base; cosa: string; fonte: Fonte }
export interface ProgrammaVero { polo: "cl" | "cd"; nome: string; breve: string; aperto: string[]; impegni: ImpegnoVero[] }

const F = {
  post: { nome: "Il Post, 22 dicembre 2026", url: "https://www.ilpost.it/2026/12/22/campo-largo-accordo-programma-elezioni-politiche-2027/" },
  vd: { nome: "VDnews, 22 dicembre 2026", url: "https://www.vdnews.it/politica/2026/12/22/news/il-campo-largo-ha-un-programma-ecco-cosa-prevede-23863943/" },
  poi: { nome: "Politica ed Elezioni, dicembre 2026", url: "https://www.politicoitaliano.it/blog/programma-campo-largo-2027-proposte-accordo" },
  qn: { nome: "Quotidiano Nazionale, dicembre 2026", url: "https://www.quotidiano.net/politica/cosa-unisce-il-campo-largo-tutti-i-punti-gia-siglati-e-gli-scogli-rimasti-osc3w6gz" },
  conf: { nome: "Affinità politica, 23 dicembre 2026", url: "https://affinitapolitica.it/partiti-a-confronto" },
  tempo: { nome: "Il Tempo, 14 maggio 2026", url: "https://www.iltempo.it/politica/2026/05/14/news/giorgia-meloni-senato-question-time-economia-governo-ultimo-anno-salari-nucleare-piano-casa-47719127/" },
  atreju: { nome: "Sky TG24, 5 dicembre 2026", url: "https://tg24.sky.it/politica/2026/12/05/meloni-atreju-2026" },
  fase2: { nome: "Il Sussidiario, 2026", url: "https://www.ilsussidiario.net/news/la-fase-2-di-meloni-legge-elettorale-piano-casa-e-autonomia-energetica-cosi-il-governo-si-prepara-al-2027/2996123/" },
  forza: { nome: "BarlettaLive, 14 dicembre 2026", url: "https://barlettalive.it/2026/12/14/consiglio-nazionale-di-forza-italia-sen-damiani-pronti-alle-sfide-del-2027-nel-segno-delle-liberta-e-della-crescita/" },
  capitale: { nome: "La Capitale, 2026", url: "https://www.lacapitalenews.it/politica/manovra-2027-e-guerra-nella-maggioranza/" },
  online: { nome: "Businessonline, 2026", url: "https://www.businessonline.it/news/manovra-finanziaria-2027-le-priorit-dei-partiti-sindacati-confindustria-tra-tasse-stipendi-pensioni-bonus-edilizi-famiglie-e-imprese_n87281.html" },
  tpi: { nome: "TPI, 25 settembre 2026", url: "https://www.tpi.it/politica/riforme-istituzionali-governo-meloni-premierato-autonomia-differenziata-separazione-carriere-202609251254102/" },
} satisfies Record<string, Fonte>;
const i = (legge: string, di: string, base: Base, cosa: string, fonte: Fonte): ImpegnoVero => ({ legge, di, base, cosa, fonte }), T = "comune";

export const PROGRAMMI: Record<"cl" | "cd", ProgrammaVero> = {
  cl: { polo: "cl", nome: "Campo largo", breve: "Un accordo c’è: è stato chiuso nella notte tra il 21 e il 22 dicembre 2026. Il testo completo non era ancora pubblico, i punti vengono dai resoconti dei giornali.",
    aperto: ["Le armi all’Ucraina: il testo parla di aiuti alla popolazione civile e di negoziato, e lascia la scelta a chi vince le primarie.", "La soglia del contributo sui grandi patrimoni: Sinistra e Verdi la volevano a 5,4 milioni, il Pd a 100. Si sono fermati a 30.", "+Europa ha definito inaccettabile il rinvio sull’Ucraina."],
    impegni: [
      i("salmin", T, "scritto", "Salario minimo di 10 euro l’ora.", F.post), i("ultraricchi", T, "scritto", "Contributo dell’1,5% sui patrimoni oltre 30 milioni e del 2% oltre 100. Il ricavato serve a ridurre le tasse sul lavoro.", F.post),
      i("medici", T, "scritto", "Nuove assunzioni nella sanità pubblica e liste d’attesa più corte.", F.vd), i("congedi", T, "scritto", "Congedo uguale per madri e padri, obbligatorio e pagato al 100%.", F.vd),
      i("cittadinanza", T, "scritto", "Cittadinanza a chi nasce in Italia con un genitore residente da tre anni, o a chi finisce qui un ciclo di scuola.", F.post), i("nidi", T, "scritto", "Asili nido gratuiti.", F.poi),
      i("poverta", T, "scritto", "Reddito minimo garantito contro la povertà.", F.vd), i("palestina", T, "scritto", "Riconoscimento dello Stato di Palestina.", F.vd), i("no_bossifini", T, "scritto", "Superamento della legge Bossi-Fini.", F.vd),
      i("no_calderoli", T, "scritto", "Abolizione dell’autonomia differenziata, nella traccia comune di ottobre.", F.qn), i("casepop", T, "scritto", "Un piano per il diritto alla casa.", F.qn), i("extraprofitti", T, "scritto", "Tassa sui profitti finanziari oltre 2,5 milioni l’anno.", F.post),
      i("tempopieno", T, "scritto", "Più tempo a scuola.", F.poi), i("agenti", T, "scritto", "Assunzioni stabili nelle forze dell’ordine.", F.poi), i("debitocomune", T, "scritto", "Investimenti europei con debito comune.", F.qn),
      i("alternative", T, "scritto", "Misure contro il sovraffollamento delle carceri.", F.post), i("quattrogiorni", T, "scritto", "Orario di 32 ore a parità di stipendio.", F.vd),
      i("no_atomo", "av", "dedotto", "Pd, Movimento 5 Stelle e Sinistra e Verdi sono contrari al nucleare.", F.conf),
    ] },
  cd: { polo: "cd", nome: "Centrodestra", breve: "A fine dicembre 2026 un programma comune non era ancora uscito. Qui ci sono gli impegni presi da Giorgia Meloni e dagli alleati, e ciò che si ricava dalle loro posizioni.",
    aperto: ["Le banche: la Lega chiedeva un contributo, Forza Italia è contraria.", "La giustizia: gli elettori hanno bocciato la separazione delle carriere nel referendum di marzo 2026. Matteo Salvini rimanda una riforma alla prossima legislatura.", "L’Europa: Forza Italia vuole superare il diritto di veto, la Lega sta con i sovranisti."],
    impegni: [
      i("nucleare", T, "dichiarato", "Ritorno al nucleare, accanto alle rinnovabili. Forza Italia lo mette nel suo documento.", F.forza), i("blocco", T, "dichiarato", "Più accordi con Paesi terzi per aprire centri di rimpatrio.", F.atreju),
      i("decretosic", T, "dichiarato", "Un nuovo pacchetto sicurezza, con attenzione alle bande giovanili.", F.fase2), i("irpef3", "fi", "dichiarato", "Aliquota del 33% fino a 60 mila euro. La manovra per il 2027 si è fermata a 55 mila.", F.online),
      i("zonaunica", T, "dichiarato", "Estendere le semplificazioni della Zes unica.", F.tempo), i("maternita", "fdi", "dedotto", "Famiglie e natalità sono tra le priorità di Giorgia Meloni: la misura precisa è ricavata.", F.tempo),
      i("pensioni64", "le", "dichiarato", "Uscita a 64 anni. La manovra la prevede solo in prova per il 2027.", F.capitale), i("aumentiliberi", "fi", "dichiarato", "Tassa del 5% su ciò che si guadagna in più rispetto all’anno prima.", F.online),
      i("primianni", "fi", "dichiarato", "Niente tasse sui primi redditi sotto i 35 anni.", F.capitale), i("innovazione", T, "dichiarato", "Sostegno alle imprese che investono.", F.tempo),
      i("gasnazionale", T, "dichiarato", "Estrarre più gas e petrolio in Italia.", F.fase2), i("minimemille", "fi", "dichiarato", "Pensioni minime più alte: la proposta era di 200 euro in più.", F.online),
      i("affittoveloce", "fdi", "dedotto", "Contro le occupazioni abusive, come promette il Piano casa.", F.tempo), i("mattei", "fdi", "dichiarato", "Un ruolo italiano nel Mediterraneo e in Africa.", F.forza),
      i("autonomia", "le", "dedotto", "La riforma è ferma da più di un anno in Parlamento: la Lega vuole finirla.", F.tpi), i("premierato", "fdi", "dedotto", "Approvato dal Senato nel 2024 e poi fermo alla Camera.", F.tpi), i("carriere", "fi", "dedotto", "Bocciata dal referendum del 2026, resta una battaglia di Forza Italia.", F.tpi),
    ] },
};

/* ---------- Le primarie ---------- */
/** I sondaggi veri di dicembre 2026 non concordano su chi è avanti. */
export const SONDAGGI_PRIMARIE: { chi: string; dati: string; fonte: Fonte }[] = [
  { chi: "Youtrend", dati: "Schlein 42,5 e Conte 34 con molti votanti. Con pochi votanti Schlein 49,5 e Conte 34,1.", fonte: { nome: "Bidimedia, 4 dicembre 2026", url: "https://sondaggibidimedia.com/sondaggio-youtrend-primarie-campo-largo-2-dicembre-2026/" } },
  { chi: "Lab21", dati: "Conte 40,3 e Schlein 34,9.", fonte: { nome: "Affaritaliani, 12 dicembre 2026", url: "https://www.affaritaliani.it/politica/sondaggi-clamorosa-rimonta-di-schlein-conte-perde-terreno-e-ora-rischia-la-leadership-del-campo-largo.html" } },
  { chi: "Only Numbers", dati: "Conte 41,8 e Schlein 37,7.", fonte: { nome: "Il Sussidiario, 24 dicembre 2026", url: "https://www.ilsussidiario.net/news/sondaggi-politici-2026-primarie-campo-largo-conte-4-pd-nel-panico-rischio-fuga-m5s-se-vince-schlein/3034411/" } },
  { chi: "Istituto Piave", dati: "Conte 46, Schlein 37, Fratoianni 5.", fonte: { nome: "Fanpage, 22 settembre 2026", url: "https://www.fanpage.it/politica/sondaggi-politici-conte-batte-schlein-ma-il-risultato-delle-primarie-e-in-bilico-tutti-gli-scenari/" } },
];
