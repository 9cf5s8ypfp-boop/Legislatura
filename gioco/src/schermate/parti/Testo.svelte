<script lang="ts">
  /* Un testo in cui le parole spiegabili si possono toccare. */
  import { spezza } from "../voci"; import { apri, incontra } from "../gioco.svelte";
  let { t, max = 3 }: { t: string; max?: number } = $props(); const l = $derived(spezza(t, max)); $effect(() => { for (const x of l) if (typeof x != "string") incontra(x.id); });
</script>
{#each l as x}{#if typeof x == "string"}{x}{:else}<button onclick={() => apri({ t: "voce", id: x.id })}>{x.p}</button>{/if}{/each}
<style> button { display: inline; font: inherit; color: inherit; text-decoration: underline dotted 1.5px; text-underline-offset: 4px; } </style>
