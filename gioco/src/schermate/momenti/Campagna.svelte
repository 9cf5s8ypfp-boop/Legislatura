<script lang="ts">
  import { VOCI } from "../../contenuti/paese"; import type { Voce } from "../../motore/tipi"; import { campagna, TONI } from "../../motore/tempo"; import { fai, G, prossimo, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte";
  const S = $derived(stato()), gov = $derived(S.governo.partiti.includes(S.io.partito)), ora = $derived(S.mese >= S.scadenza), io = $derived(S.partiti[S.io.partito]!); let tema = $state<Voce | "">(""), tono = $state("proposte");
  const l = $derived((Object.keys(VOCI) as Voce[]).map((k) => ({ k, d: S.voci[k] - S.abitudine[k] })).sort((a, b) => (gov ? b.d - a.d : a.d - b.d)).slice(0, 8));
</script>
<Foglio titolo={ora ? "Gli ultimi giorni di campagna" : "Campagna elettorale"}>
  {#if G.esito}<p class="esito">{G.esito}</p>{:else}{#if S.legislatura == 19}<p>Il 30 maggio 2027 l’Italia vota in anticipo. Il governo Meloni è ancora in carica solo per gli affari correnti.</p>{/if}<p>{gov ? "Un tema convince solo se la vita delle persone è migliorata davvero." : "Un tema convince solo dove il governo ha fatto peggio."}</p>
  <h3>Il tema</h3><div class="lista">{#each l as x}<button aria-pressed={tema == x.k} class:scelto={tema == x.k} onclick={() => (tema = x.k)}><b>{VOCI[x.k].nome}</b><p class="poco {x.d > 1.5 == gov && Math.abs(x.d) > 1.5 ? 'si' : 'muto'}">{x.d > 1.5 ? "migliorato di recente" : x.d < -1.5 ? "peggiorato di recente" : "quasi fermo"}{io.temi.includes(x.k) ? ", è un vostro tema" : ""}</p></button>{/each}</div>
  <h3>Il tono</h3><div class="lista">{#each Object.entries(TONI) as [k, t]}<button aria-pressed={tono == k} class:scelto={tono == k} onclick={() => (tono = k)}><b>{t.nome}</b><p class="poco muto">{t.cosa}</p></button>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{:else}<button class="b primo" disabled={!tema} onclick={() => (G.esito = fai((S) => campagna(S, tema as Voce, tono)))}>{tema ? "Parti" : "Scegli un tema"}</button>{/if}{/snippet}
</Foglio>
<style> h3 { margin: 20px 0 6px; } .scelto { background: var(--velo); box-shadow: -16px 0 0 var(--velo), 16px 0 0 var(--velo); } .esito { font-size: 19px; } </style>
