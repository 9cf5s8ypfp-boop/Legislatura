<script lang="ts">
  import { G, inCorso, stato, vai, type Tab } from "./gioco.svelte";
  import Inizio from "./Inizio.svelte"; import Oggi from "./Oggi.svelte"; import Rete from "./Rete.svelte"; import Leggi from "./Leggi.svelte"; import Parlamento from "./Parlamento.svelte"; import Paese from "./Paese.svelte";
  import Momenti from "./Momenti.svelte"; import Fogli from "./Fogli.svelte"; import { COLORI } from "./temi"; import { coloreMomento } from "./scelte"; import { coloreFoglio } from "./colori";
  const T: [Tab, string, string][] = [["oggi", "Oggi", "M5 5h14v14H5zM5 10h14M9 3v4M15 3v4"], ["rete", "Rete", "M12 7v4M10.5 13l-3 3M13.5 13l3 3M12 7a2 2 0 100-4 2 2 0 000 4zM12 14a2 2 0 100-4 2 2 0 000 4zM6 20a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4z"], ["leggi", "Leggi", "M7 3h8l4 4v14H7zM10 11h6M10 15h6M15 3v4h4"], ["parlamento", "Parlamento", "M3 18a9 9 0 0118 0M7 18a5 5 0 0110 0M11 18h2"], ["paese", "Paese", "M4 20V10M9.5 20V4M15 20v-8M20 20V7"]];
  const pagina = $derived(({ oggi: "", rete: COLORI.rete, leggi: COLORI.aula, parlamento: COLORI.aula, paese: "" } as Record<Tab, string>)[G.tab]);
  /* la barra e il bordo dello schermo prendono il colore di ciò che si vede */
  const ora = $derived(!inCorso() ? "" : [...G.fogli].reverse().map((f) => coloreFoglio(stato(), f)).find(Boolean) || (G.aperto && stato().coda[0] ? coloreMomento(stato(), stato().coda[0]!) : pagina));
  $effect(() => { const c = ora || getComputedStyle(document.documentElement).getPropertyValue("--c-fondo").trim(); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", c); document.documentElement.style.background = ora; });
</script>
{#if !inCorso()}<Inizio />{:else}
  <nav aria-label="Sezioni" class:tinta={!!ora} class:beige={ora == COLORI.governo} style:--tema={ora || undefined}>{#each T as [k, n, d]}<button aria-current={G.tab == k ? "page" : undefined} onclick={() => vai(k)}><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path {d} /></svg><span>{n}</span></button>{/each}</nav>
  <main class:tinta={!!pagina} style:--tema={pagina || undefined}>{#if G.tab == "oggi"}<Oggi />{:else if G.tab == "rete"}<Rete />{:else if G.tab == "leggi"}<Leggi />{:else if G.tab == "parlamento"}<Parlamento />{:else}<Paese />{/if}</main>
  {#if G.aperto && stato().coda.length}{#key stato().coda.length + "-" + stato().coda[0]!.t + stato().mese}<Momenti />{/key}{/if}
  <Fogli />
{/if}
{#if G.avviso}<div class="avviso" role="status">{G.avviso}</div>{/if}
<style>
  main { min-height: 100dvh; padding: calc(14px + env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) calc(92px + env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); } main > :global(*) { max-width: 1040px; margin-inline: auto; } main > :global(.seg), main > :global(h1) { margin-inline: 0; } main > :global(.scorri) { max-width: none; margin-inline: -18px; padding-inline: 18px; }
  nav { position: fixed; inset: auto 0 0; z-index: 32; display: flex; padding: 4px max(4px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(4px, env(safe-area-inset-left)); height: calc(63px + env(safe-area-inset-bottom)); transition: background .25s; } nav:not(.tinta) { background: var(--c-carta); box-shadow: 0 -1px 0 var(--riga); } nav.tinta { box-shadow: 0 -1px 0 var(--riga); }
  nav button { flex: 1; display: grid; justify-items: center; align-content: center; gap: 2px; color: var(--muto); font-size: 13px; font-weight: 600; min-width: 0; letter-spacing: -.01em; } nav button[aria-current] { color: var(--accento); font-weight: 750; } nav button:not([aria-current]) { opacity: .82; }
  .avviso { pointer-events: none; position: fixed; z-index: 60; left: 16px; right: 16px; bottom: calc(92px + env(safe-area-inset-bottom)); max-width: 520px; margin: 0 auto; background: #14191b; color: #fff; box-shadow: 0 0 0 1px rgb(255 255 255 / .18), 0 10px 30px rgb(0 0 0 / .3); padding: 13px 16px; border-radius: 16px; font-weight: 600; font-size: 15px; animation: su .25s; }
  @keyframes su { from { transform: translateY(-12px); opacity: 0; } }
  @media (min-width: 640px) and (orientation: landscape) { nav { inset: 0 auto 0 0; width: calc(84px + env(safe-area-inset-left)); height: auto; flex-direction: column; justify-content: center; gap: 2px; padding: 0 0 0 env(safe-area-inset-left); } nav:not(.tinta), nav.tinta { box-shadow: 1px 0 0 var(--riga); } nav button { flex: 0 1 66px; } main { padding-left: calc(108px + env(safe-area-inset-left)); padding-right: max(24px, env(safe-area-inset-right)); padding-bottom: 28px; } }
</style>
