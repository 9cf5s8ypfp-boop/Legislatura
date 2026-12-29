<script lang="ts">
  /* Il programma di governo, punto per punto. */
  import { LEGGI } from "../../contenuti/leggi"; import { chiPerde, CONTI, nomePunto, statoPunto } from "../../motore/programma"; import type { PuntoProgramma } from "../../motore/tipi"; import { apri, stato } from "../gioco.svelte";
  let { togli }: { togli?: (x: PuntoProgramma) => void } = $props(); const S = $derived(stato()), P = $derived(S.governo.programma!), fai = $derived(P.punti.filter((x) => x.tipo == "fai")), via = $derived(P.punti.filter((x) => x.tipo == "togli")), CLASSE: Record<string, string> = { fatta: "si", bocciata: "no", "in Parlamento": "att", "da fare": "muto" };
  const di = (x: PuntoProgramma) => (x.di == "premier" ? `Voluta da ${S.governo.premier}` : S.partiti[x.di] ? S.partiti[x.di]!.nome : x.di == "comune" ? "Tutta la coalizione" : "") + (x.vero ? { scritto: ", dal programma scritto", dichiarato: ", promesso prima del voto", dedotto: ", dalle posizioni del partito" }[x.vero] : "");
</script>
{#snippet riga(x: PuntoProgramma)}{@const s = statoPunto(S, x)}<div class="riga r"><button class="cresce" onclick={() => apri({ t: "legge", id: x.id, abroga: x.abroga })}><b>{nomePunto(x)}</b><small class="muto">{x.scomoda ? `Misura impopolare${chiPerde(LEGGI[x.id]!) ? `: ci rimettono ${chiPerde(LEGGI[x.id]!)}` : ""}` : di(x)}</small></button>{#if togli}<button class="bs" aria-label="Togli {nomePunto(x)}" onclick={() => togli!(x)}>Togli</button>{:else}<b class="stato {CLASSE[s]}">{s}</b>{/if}</div>{/snippet}
{#if fai.length}<h2>Da fare</h2><div class="lista">{#each fai as x (x.id)}{@render riga(x)}{/each}</div>{/if}
{#if via.length}<h2>Da togliere o correggere</h2><div class="lista">{#each via as x (x.id)}{@render riga(x)}{/each}</div>{/if}
<h2>I conti</h2><p>{CONTI[P.conti]}.</p>
<style> h2 { margin: 16px 0 8px; } .r { padding: 10px 14px; } .r button { min-height: 44px; } small { display: block; font-size: 15px; line-height: 1.22; } .stato { font-size: 15px; flex: none; } </style>
