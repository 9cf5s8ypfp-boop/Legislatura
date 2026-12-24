<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { LEGGI } from "../../contenuti/leggi"; import { GRUPPI } from "../../contenuti/paese"; import { gradimento } from "../../motore/leggi"; import { accordo, passera } from "../../motore/parlamento"; import { socioMinore } from "../../motore/contro"; import { apri, num, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import { cento } from "../parole"; import Foglio from "../parti/Foglio.svelte"; import Emiciclo from "../parti/Emiciclo.svelte"; import Tattiche from "../parti/Tattiche.svelte"; import Mosse from "../parti/Mosse.svelte";
  let { m }: { m: Extract<Momento, { t: "battaglia" }> } = $props(); const S = $derived(stato()), it = $derived(S.iter.find((i) => i.legge == m.legge && i.autore == "governo")), L = $derived(LEGGI[m.legge]!), a = $derived(it ? accordo(S.partiti[S.io.partito]!, L, it) : 0), g = $derived(Object.entries(L.gruppi).sort((x, y) => x[1]! - y[1]!)), piace = $derived(gradimento(L));
  void Emiciclo;
</script>
<Foglio tema={COLORI.aula} sopra={socioMinore(S) ? "Una legge del tuo governo" : "Una legge del governo"} titolo={L.nome}>
  {#snippet scena()}<Mosse {S} grande />{/snippet}
  {#if it}<p class="t">{L.cosa}</p>
    <p class="poco">Oggi passa al <b class="num">{cento(passera(S, it))}%</b>. {a > 0.6 ? "È vicina alle vostre idee." : a < -0.6 ? "È lontana dalle vostre idee." : "Il partito non ha una posizione netta."} {piace > 0.35 ? "Agli elettori piace." : piace < -0.35 ? "Agli elettori non piace." : "Gli elettori sono divisi."}{g[0] && g[0][1]! < -0.8 ? ` Ci perdono: ${GRUPPI[g[0][0] as keyof typeof GRUPPI].nome.toLowerCase()}.` : ""}</p>
    <button class="testo-b" onclick={() => apri({ t: "legge", id: m.legge })}>Leggi tutta la scheda</button><h2>Come vi muovete?</h2><Tattiche legge={m.legge} fatto={() => prossimo()} />
  {:else}<p>La legge non è più in Parlamento.</p>{/if}
  {#snippet piede()}<button class={it ? "testo-b centro" : "b primo"} onclick={prossimo}>{it ? "Decido più avanti" : "Continua"}</button>{/snippet}
</Foglio>
<style> .t { font-size: 18px; margin-bottom: 8px; } h2 { margin: 10px 0 0; } .centro { width: 100%; text-align: center; } </style>
