<script lang="ts">
  /* Il telaio. Il gioco sta in verticale e in orizzontale: ogni schermata si dispone da sola secondo come si tiene il telefono. */
  import { fermaSchermo } from "./tocco"; import { avvisa, G, inCorso, stato } from "./gioco.svelte";
  import Inizio from "./Inizio.svelte"; import Mese from "./Mese.svelte"; import Rete from "./Rete.svelte"; import Aula from "./Aula.svelte"; import Governo from "./Governo.svelte"; import Capire from "./fogli/Enciclopedia.svelte"; import Momenti from "./Momenti.svelte"; import Fogli from "./Fogli.svelte";
  /* iOS 27 a volte apre l'app in orizzontale con una fascia vuota larga quanto la barra (WebKit 336512): girare il telefono la toglie */
  const app = (navigator as { standalone?: boolean }).standalone === true, fascia = () => { if (app && innerWidth > innerHeight && Math.min(screen.width, screen.height) - innerHeight > 30) avvisa("Vedi una fascia vuota? Raddrizza il telefono e giralo di nuovo."); };
  $effect(() => { const v = () => document.visibilityState == "visible" && setTimeout(fascia, 900); document.addEventListener("visibilitychange", v); v(); return () => document.removeEventListener("visibilitychange", v); });
</script>
<div class="gioco" {@attach fermaSchermo}>
  {#if !inCorso()}<Inizio />{:else}
    {#if G.tab == "mappa"}<Mese />{:else if G.tab == "rete"}<Rete />{:else if G.tab == "aula"}<Aula />{:else if G.tab == "governo"}<Governo />{:else}<Capire vista />{/if}
    {#if G.aperto && stato().coda.length}{#key stato().coda.length + "-" + stato().coda[0]!.t + stato().mese}<Momenti />{/key}{/if}
    <Fogli />
  {/if}
  {#if G.avviso}<div class="avviso" role="status">{G.avviso}</div>{/if}
</div>
<style>
  .gioco { position: fixed; inset: 0; background: var(--bg); overflow: hidden; overflow: clip; }
  .avviso { pointer-events: none; position: absolute; z-index: 60; left: 50%; translate: -50% 0; top: calc(var(--st) + 5px); width: max-content; max-width: min(340px, 86vw); font-size: 16.5px; line-height: 1.28; background: #16211f; color: #fff; box-shadow: 0 8px 26px rgb(10 20 18 / .4); padding: 12px 16px; border-radius: 14px; font-weight: 600; animation: su .2s; }
  @keyframes su { from { transform: translateY(-10px); opacity: 0; } }
</style>
