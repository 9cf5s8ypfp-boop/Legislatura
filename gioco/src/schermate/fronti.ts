/* I fronti dell'opposizione: come si chiamano, di che colore sono, che cosa dicono in una riga. */
import { garaDi } from "../motore/primarie";
import type { Linea, Stato } from "../motore/tipi"; import { VOCI } from "../contenuti/paese"; import { REGIONI } from "../contenuti/regioni"; import { alleatiLoro, contro, crepa, motivoCrepa, umoreAlleato, leggiLoro, lineaSu, punto, regioniMie, votiSfiducia, type Fronte } from "../motore/contro"; import { COLORI } from "./temi"; import { tappa, type Tappa } from "../motore/peso";
export const LINEE: Record<Linea, string> = { ostruzionismo: "ostruzionismo", emendamento: "cambiarla", contrario: "voto contrario", astensione: "astensione", accordo: "voto a favore" };
export const FRONTI: Record<Fronte, { nome: string; domanda: string; cosa: string; tema: string }> = {
  peso: { nome: "Il vostro peso", domanda: "Restare puri o contare?", cosa: "Dire sempre no fa crescere la protesta. Trattare porta a casa qualcosa, ma chi vi ha scelto per rompere può andarsene.", tema: "#6b2f3a" },
  aula: { nome: "In aula", domanda: "Come combatti in Parlamento?", cosa: "Su ogni legge del governo scegli una linea. Bloccarla fa rumore, cambiarla fa credibilità.", tema: COLORI.aula },
  crepe: { nome: "La maggioranza", domanda: "Dove si rompe la maggioranza?", cosa: "Ogni alleato del premier ha i suoi motivi per restare e per andarsene. Se se ne va quello giusto, un altro governo può nascere senza votare.", tema: "#5a3a2c" },
  ombra: { nome: "Governo ombra", domanda: "Chi sarebbero i tuoi ministri?", cosa: "Sei volti, uno per tema. Se conoscono la materia, il Paese comincia a vedervi al governo.", tema: "#3b3f5c" },
  alternativa: { nome: "L’alternativa", domanda: "Con chi, e per fare che cosa?", cosa: "Un programma, una guida, una coalizione. Il malcontento da solo non basta.", tema: COLORI.voto },
  regioni: { nome: "Le vostre Regioni", domanda: "Dove fai vedere che funziona?", cosa: "Dove governate già, potete dimostrare qualcosa. O smentirvi da soli.", tema: "#46572f" },
  fuori: { nome: "Fuori dal Palazzo", domanda: "Chi porti con te?", cosa: "Piazze, scioperi, firme, territori, Europa. Danno voce. La credibilità si costruisce altrove.", tema: "#7a4a2e" },
};
/** Le tappe del peso in Parlamento: nome, e che cosa vuol dire oggi. */
export const TAPPE: Record<Tappa, [string, string]> = { fuori: ["Senza seggi", "Fuori dal Parlamento: piazze, firme, territori"], misto: ["Pochi seggi", "Nel gruppo misto: pochi minuti in aula"], gruppo: ["Un gruppo vostro", "Avete un gruppo, ma i vostri voti non decidono"], decisivi: ["Voti decisivi", "I vostri voti possono decidere"], appoggio: ["Appoggio esterno", "Votate la fiducia, senza ministri"], governo: ["Al governo", "Siete nella maggioranza"] };
/** Lo stato di un fronte in una riga, per la prima schermata. */
export function rigaFronte(S: Stato, f: Fronte): string {
  const C = contro(structuredClone(S)); switch (f) {
    case "peso": return TAPPE[tappa(S)][1];
    case "aula": { const l = leggiLoro(S), n = l.filter((i) => !lineaSu(S, i.legge)).length; return !l.length ? "Nessuna legge del governo in Parlamento" : n ? `${n == 1 ? "Una legge aspetta" : `${n} leggi aspettano`} la tua linea` : `${l.length == 1 ? "Una legge" : `${l.length} leggi`} del governo in corso`; }
    case "crepe": { const p = alleatiLoro(S).sort((a, b) => crepa(S, b.id) - crepa(S, a.id))[0]; return p ? `${p.nome} è ${umoreAlleato(crepa(S, p.id))}: ${motivoCrepa(S, p)}. Sfiducia a ${votiSfiducia(S)} voti` : "Nessuno su cui lavorare"; }
    case "ombra": { const n = Object.keys(C.ombra).length; return n ? `${n} ${n == 1 ? "nome" : "nomi"} su 6` : "Ancora nessun nome"; }
    case "alternativa": return `${S.programma.length} ${S.programma.length == 1 ? "proposta" : "proposte"}${C.primarie && garaDi(S) ? C.primarie.vinte ? ", primarie vinte" : ", primarie perse" : ""}`;
    case "regioni": return C.vetrina ? `${REGIONI.find((r) => r.id == C.vetrina!.reg)!.nome}, ancora ${C.vetrina.fino - S.mese} mesi` : `Ne guidate ${regioniMie(S).length}`;
    default: return `Il punto debole: ${VOCI[punto(S)].nome.toLowerCase()}`; }
}
