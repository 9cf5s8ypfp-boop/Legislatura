<script lang="ts">
  /* Cambia la forma della Repubblica: in peggio, in meglio, o per un plebiscito. */
  import type { Garanzia, Momento } from "../../motore/tipi"; import { causeGaranzia, GARANZIE, LIVELLI, ordineDi, spiegaRegime } from "../../motore/ordine"; import { apri, num, prossimo, segno, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; import Gradini from "../parti/Gradini.svelte";
  let { m }: { m: Extract<Momento, { t: "svolta" }> } = $props(); const S = $derived(stato()), giu = $derived(m.a < m.da), g = $derived(ordineDi(S).g), deboli = $derived((Object.keys(GARANZIE) as Garanzia[]).sort((a, b) => g[a] - GARANZIE[a].riposo - g[b] + GARANZIE[b].riposo).slice(0, 3));
</script>
<Foglio tema="#26231c" solo sopra="La Repubblica" titolo={m.tipo == "plebiscito" ? `Plebiscito: ${m.n} per cento di sì` : m.tipo == "liberazione" ? "Il regime è caduto" : giu ? `L’Italia non è più quella di prima: ${m.nome.toLowerCase()}` : `Le garanzie tornano: ${m.nome.toLowerCase()}`}>
  {#snippet scena()}<Gradini l={m.a} da={m.da} />{/snippet}
  <p class="t">{m.tipo == "plebiscito" ? "C’era una lista sola. Fuori dai seggi nessuno ha chiesto chi avesse vinto." : m.tipo == "liberazione" ? "Le leggi speciali sono cancellate e un governo provvisorio porta il Paese al voto entro sei mesi. La libertà torna, ma non riparte da dove si era fermata." : spiegaRegime(S)}</p>
  {#if !m.tipo}<div class="lista">{#each deboli as k}{@const c = causeGaranzia(S, k).find((x) => x.v < 0 == giu)}<button onclick={() => apri({ t: "garanzia", id: k })}><div class="riga"><b class="cresce">{GARANZIE[k].nome}</b><b class="num {g[k] < GARANZIE[k].riposo - 6 ? 'no' : ''}">{num(g[k])}</b></div>{#if c}<p class="poco muto">{c.nome} ({segno(c.v, 1)}): {c.perche}</p>{/if}</button>{/each}</div>{/if}
  <button class="testo-b" onclick={() => apri({ t: "voce", id: giu ? "scivolamento" : "democrazialiberale" })}>{giu ? "Come succede nella realtà" : "Che cosa vuol dire"}</button><p class="muto poco">Scala: {LIVELLI[3].nome.toLowerCase()}, {LIVELLI[2].nome.toLowerCase()}, {LIVELLI[1].nome.toLowerCase()}, {LIVELLI[0].nome.toLowerCase()} (V-Dem).</p>
  {#snippet piede()}<button class="b primo" onclick={prossimo}>Continua</button>{/snippet}
</Foglio>
<style> .t { font-size: 18px; line-height: 1.42; margin-bottom: 14px; } </style>
