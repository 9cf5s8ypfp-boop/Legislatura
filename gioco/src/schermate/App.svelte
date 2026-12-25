<script lang="ts">
  /* Il telaio: barra in alto, striscia a sinistra, plancia. Il gioco è orizzontale; col telefono dritto invita a girarlo, e chi ha la rotazione bloccata può giocare lo stesso. */
  import { avvisa, G, inCorso, stato } from "./gioco.svelte";
  import Barra from "./parti/Barra.svelte"; import Striscia from "./parti/Striscia.svelte"; import Inizio from "./Inizio.svelte"; import Mese from "./Mese.svelte"; import Rete from "./Rete.svelte"; import Aula from "./Aula.svelte"; import Governo from "./Governo.svelte"; import Capire from "./fogli/Enciclopedia.svelte"; import Momenti from "./Momenti.svelte"; import Fogli from "./Fogli.svelte";
  /* Sull'iPhone ora e batteria spariscono solo quando il telefono è davvero in orizzontale: con la rotazione bloccata restano, e nessuna pagina può toglierle.
     Per questo la scelta di giocare lo stesso vale una volta sola: alla partenza dopo si ricorda come avere lo schermo intero. */
  const dritto = matchMedia("(orientation: portrait) and (max-width: 700px)"), app = (navigator as { standalone?: boolean }).standalone === true; let inPiedi = $state(dritto.matches), forza = $state(false);
  /* iOS 27 a volte apre l'app in orizzontale con una fascia vuota larga quanto la barra (WebKit 336512): girare il telefono la toglie */
  const fascia = () => { if (app && !dritto.matches && innerWidth > innerHeight && Math.min(screen.width, screen.height) - innerHeight > 30) avvisa("Vedi una fascia vuota? Raddrizza il telefono e giralo di nuovo."); };
  $effect(() => { const f = () => { inPiedi = dritto.matches; if (!inPiedi) forza = false; }, v = () => document.visibilityState == "visible" && setTimeout(fascia, 900); dritto.addEventListener("change", f); document.addEventListener("visibilitychange", v); v(); return () => { dritto.removeEventListener("change", f); document.removeEventListener("visibilitychange", v); }; });
</script>
{#if inPiedi && !forza}
  <div class="gira"><svg viewBox="0 0 120 120" width="120" aria-hidden="true"><rect x="42" y="14" width="36" height="66" rx="7" opacity=".4" /><rect x="27" y="68" width="66" height="36" rx="7" /><path d="M92 30a36 36 0 012 24M94 54l-8-6M94 54l6-8" /></svg><h1>Gira il telefono</h1><p>In orizzontale il gioco riempie lo schermo, senza ora e batteria.</p><p class="nota">Non si gira? Apri il Centro di Controllo, scorrendo dall’angolo in alto a destra, e spegni il blocco rotazione: è il lucchetto con la freccia.</p><button class="b" onclick={() => (forza = true)}>Gioca lo stesso, con l’ora visibile</button></div>
{:else}
  <div class="gioco" class:ruota={inPiedi}>
    {#if !inCorso()}<Inizio />{:else}
      <Barra /><Striscia />
      <main class="campo">
        {#if G.tab == "mappa"}<Mese />{:else if G.tab == "rete"}<Rete />{:else if G.tab == "aula"}<Aula />{:else if G.tab == "governo"}<Governo />{:else}<Capire vista />{/if}
        {#if G.aperto && stato().coda.length}{#key stato().coda.length + "-" + stato().coda[0]!.t + stato().mese}<Momenti />{/key}{/if}
        <Fogli />
      </main>
    {/if}
    {#if G.avviso}<div class="avviso" role="status">{G.avviso}</div>{/if}
  </div>
{/if}
<style>
  .gioco { position: fixed; inset: 0; --lato: 12px; display: grid; grid-template: calc(48px + var(--st)) minmax(0, 1fr) / 78px minmax(0, 1fr); gap: 6px 4px; padding: 0 max(var(--lato), var(--sr)) max(8px, calc(var(--sb) - 3px)) max(var(--lato), var(--sl)); background: var(--fondo-gioco); overflow: hidden; overflow: clip; }
  .campo { position: relative; min-width: 0; min-height: 0; }
  /* telefono dritto con la rotazione bloccata: si gira la pagina, non il telefono */
  .ruota { inset: auto; top: 0; left: 0; width: 100dvh; height: 100vw; transform-origin: 0 0; transform: rotate(90deg) translateY(-100%); --sl: env(safe-area-inset-top); --sr: env(safe-area-inset-bottom); --st: 0px; --sb: 0px; }
  .avviso { pointer-events: none; position: absolute; z-index: 60; left: calc(var(--sl) + 88px); bottom: calc(var(--sb) + 12px); width: max-content; max-width: min(300px, 34%); font-size: 16px; line-height: 1.25; background: #14243a; color: #fff; box-shadow: 0 8px 26px rgb(12 24 42 / .35); padding: 11px 16px; border-radius: 8px; font-weight: 600; animation: su .2s; }
  .gira { position: fixed; inset: 0; display: grid; place-content: center; justify-items: center; gap: 16px; padding: 32px; text-align: center; color: #fff; background: #14243a; } .gira svg { fill: none; stroke: #d9b45c; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; } .gira p { font-size: 18px; max-width: 20em; } .gira .nota { font-size: 16px; color: #c9d5e4; } .gira .b { background: rgb(255 255 255 / .14); color: #fff; margin-top: 10px; }
  @keyframes su { from { transform: translateY(10px); opacity: 0; } }
</style>
