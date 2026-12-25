<script lang="ts">
  /* Le linguette del Paese: chi governa, i numeri, e le voci da capire. */
  import { nelGoverno } from "../../motore/ruolo"; import { G, stato } from "../gioco.svelte";
  const V = $derived([["voci", "Problemi"], ["governo", nelGoverno(stato()) ? "Governo" : "Opposizione"], ["gruppi", "Elettori"], ["conti", "Conti"], ["mondo", "Mondo"], ["regioni", "Regioni"], ["storia", "Storia"], ["capire", "Capire"]]), qui = $derived(G.tab == "mappa" ? G.dove.mappa : G.tab);
  const va = (k: string) => { if (k == "governo" || k == "capire") G.tab = k; else { G.tab = "mappa"; G.dove.mappa = k; } };
</script>
{#each V as [k, t]}<button aria-pressed={qui == k} onclick={() => va(k!)}>{t}</button>{/each}
