<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { LEGGI } from "../../contenuti/leggi"; import { pattiAperti, rispondiPatto } from "../../motore/trattativa"; import { impedimento } from "../../motore/leggi"; import { nuovoIter } from "../../motore/iter"; import { passera } from "../../motore/parlamento"; import { data } from "../../motore/partita"; import { apri, fai, num, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte";
  let { m }: { m: Extract<Momento, { t: "patto" }> } = $props(); const S = $derived(stato()), p = $derived(S.partiti[m.p]), L = $derived(LEGGI[m.legge]!), x = $derived(pattiAperti(S).find((y) => y.p == m.p && y.legge == m.legge)), no = $derived(impedimento(S, m.legge)), pr = $derived(no ? 0 : passera(S, nuovoIter(S, m.legge)));
  const r = (k: "avvia" | "tempo" | "ministero" | "salta") => fai((S) => { S.coda.shift(); return rispondiPatto(S, m, k); });
</script>
<Foglio tema={COLORI.aula} sopra="Patto di governo" titolo="{p?.nome ?? ''} mostra il foglio con la tua firma. Che cosa rispondi?">
  <p class="t">Avevi promesso «{L.nome}» entro {x ? data(x.entro) : "la scadenza"}. {p?.leader ?? "L’alleato"} vuole sapere se la parola vale ancora.</p><button class="testo-b" onclick={() => apri({ t: "legge", id: m.legge })}>Guarda la legge</button>
  <div class="pila"><button class="scheda" disabled={!!no} onclick={() => r("avvia")}><h3>Mantieni la promessa</h3><p class="poco">{no || `La legge entra in cantiere e guadagni sei mesi. Oggi passerebbe al ${num(pr * 100)}%`}</p></button>
    <button class="scheda" disabled={!!x?.rinviato || S.capitale < 6} onclick={() => r("tempo")}><h3>Chiedi altri nove mesi</h3><p class="poco">{x?.rinviato ? "L’hai già chiesto una volta" : "Costa 6 di forza politica. Rapporto −6, e non lo concederà di nuovo"}</p></button>
    <button class="scheda" onclick={() => r("ministero")}><h3>Offri un ministero in cambio</h3><p class="poco">Il patto si scioglie. Chi perde il posto se ne ricorderà</p></button>
    <button class="scheda" onclick={() => r("salta")}><h3>Non se ne fa nulla</h3><p class="poco">Rapporto −22 con l’alleato. I tuoi approvano</p></button></div>
</Foglio>
<style> .t { font-size: 17px; } </style>
