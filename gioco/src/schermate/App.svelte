<script lang="ts">
  import { G, inCorso, stato, vai, type Tab } from "./gioco.svelte";
  import Inizio from "./Inizio.svelte"; import Oggi from "./Oggi.svelte"; import Rete from "./Rete.svelte"; import Leggi from "./Leggi.svelte"; import Parlamento from "./Parlamento.svelte"; import Paese from "./Paese.svelte";
  import Momenti from "./Momenti.svelte"; import Fogli from "./Fogli.svelte";
  const T: [Tab, string, string][] = [["oggi", "Oggi", "M5 5h14v14H5zM5 10h14M9 3v4M15 3v4"], ["rete", "Rete", "M12 7v4M10.5 13l-3 3M13.5 13l3 3M12 7a2 2 0 100-4 2 2 0 000 4zM12 14a2 2 0 100-4 2 2 0 000 4zM6 20a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4z"], ["leggi", "Leggi", "M7 3h8l4 4v14H7zM10 11h6M10 15h6M15 3v4h4"], ["parlamento", "Parlamento", "M3 18a9 9 0 0118 0M7 18a5 5 0 0110 0M11 18h2"], ["paese", "Paese", "M4 20V10M9.5 20V4M15 20v-8M20 20V7"]];
</script>
{#if !inCorso()}<Inizio />{:else}
  <nav aria-label="Sezioni">{#each T as [k, n, d]}<button aria-current={G.tab == k ? "page" : undefined} onclick={() => vai(k)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path {d} /></svg><span>{n}</span></button>{/each}</nav>
  <main>{#if G.tab == "oggi"}<Oggi />{:else if G.tab == "rete"}<Rete />{:else if G.tab == "leggi"}<Leggi />{:else if G.tab == "parlamento"}<Parlamento />{:else}<Paese />{/if}</main>
  {#if stato().coda.length}{#key stato().coda.length + "-" + stato().coda[0]!.t + stato().mese}<Momenti />{/key}{/if}
  <Fogli />
{/if}
{#if G.avviso}<div class="avviso" role="status">{G.avviso}</div>{/if}
<style>
  main { max-width: 1040px; margin: 0 auto; padding: calc(16px + env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) calc(100px + env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left)); }
  nav { position: fixed; inset: auto 0 0; z-index: 20; display: flex; background: var(--carta); border-top: 1px solid var(--riga); padding: 4px max(4px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(4px, env(safe-area-inset-left)); }
  nav button { flex: 1; display: grid; justify-items: center; gap: 1px; padding: 6px 0 7px; color: var(--muto); font-size: 13px; font-weight: 600; font-stretch: 82%; min-width: 0; } nav button[aria-current] { color: var(--granata); }
  .avviso { pointer-events: none; position: fixed; z-index: 60; left: 16px; right: 16px; top: calc(10px + env(safe-area-inset-top)); max-width: 520px; margin: 0 auto; background: var(--testo); color: var(--fondo); padding: 13px 16px; border-radius: 12px; font-weight: 550; font-size: 15px; animation: su .25s; }
  @keyframes su { from { transform: translateY(-12px); opacity: 0; } }
  @media (min-width: 760px) and (orientation: landscape) { nav { inset: 0 auto 0 0; width: calc(84px + env(safe-area-inset-left)); flex-direction: column; justify-content: center; gap: 4px; border-top: 0; border-right: 1px solid var(--riga); padding: 0 0 0 env(safe-area-inset-left); } nav button { flex: none; min-height: 60px; } main { padding-left: calc(112px + env(safe-area-inset-left)); padding-right: max(28px, env(safe-area-inset-right)); padding-bottom: 40px; max-width: 1180px; } }
</style>
