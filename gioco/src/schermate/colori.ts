/* Il colore di ogni foglio a schermo intero; stringa vuota per i fogli che salgono dal basso. */
import { FRONTI } from "./fronti";
import type { Stato } from "../motore/tipi"; import type { Foglio } from "./gioco.svelte"; import { COLORE_AGENDA, COLORI, coloreRegione, temaArea, temaDi } from "./temi"; import { EREDITA_ID } from "../contenuti/leggi/ereditate";
export function coloreFoglio(S: Stato, f: Foglio): string {
  switch (f.t) { case "legge": case "partito": case "coalizione": case "invita": case "posizioni": return COLORI.aula; case "nodo": return temaDi(f.id).colore; case "gruppo": return "#6a4930"; case "patti": case "ministri": return COLORI.governo; case "dossier": return COLORI.mondo; case "vecchia": return temaArea(EREDITA_ID[f.id]!.area).colore; case "trovate": return COLORI.governo; case "enciclopedia": return "#46436b"; case "democrazia": case "garanzia": return "#26231c"; case "agenda": return COLORE_AGENDA; case "alternativa": return COLORI.voto; case "contro": return FRONTI[f.v].tema; case "perche": case "capitoli": return COLORI.rete; case "regione": return coloreRegione(S, f.id); default: return ""; }
}
