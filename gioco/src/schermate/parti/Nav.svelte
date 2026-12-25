<script lang="ts">
  import { G, vai } from "../gioco.svelte";
  const V = [["oggi", "Mese"], ["aula", "Parlamento"], ["rete", "Rete"], ["paese", "Paese"]] as const, qui = $derived(G.tab == "aula" || G.tab == "rete" ? G.tab : G.tab == "mappa" && (G.dove.mappa ?? "mese") == "mese" ? "oggi" : "paese");
</script>
<nav aria-label="Viste">{#each V as [k, n]}<button aria-current={qui == k ? "page" : undefined} onclick={() => vai(k)}><span>{n}</span></button>{/each}</nav>
<style>
  nav { display: flex; justify-content: space-between; } button { min-height: 44px; padding: 0 6px; font-size: 16.5px; font-weight: 600; color: var(--muto); display: grid; place-items: center; } [aria-current] { color: var(--testo); font-weight: 800; } [aria-current] span { box-shadow: 0 3px 0 currentColor; }
  @media (orientation: landscape) { nav { order: -1; display: grid; grid-template-columns: auto auto; gap: 0 10px; } button { min-height: 36px; justify-items: start; padding: 0 2px; font-size: 16px; } }
</style>
