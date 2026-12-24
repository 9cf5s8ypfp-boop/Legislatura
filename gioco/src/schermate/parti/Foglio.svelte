<script lang="ts">
  /* Due forme. Con `tema` è uno schermo intero del colore del tema: una domanda, una scena, le risposte.
     Senza `tema` è un foglio che sale dal basso e lascia vedere dove eri. */
  import type { Snippet } from "svelte"; import { G, inCorso, stato } from "../gioco.svelte";
  let { titolo, chiudi, children, piede, scena, testa, tema = "", sopra = "", destra = "", solo = false, beige = false, carta = "" }: { titolo?: string; chiudi?: () => void; children: Snippet; piede?: Snippet; scena?: Snippet; testa?: Snippet; tema?: string; sopra?: string; destra?: string; solo?: boolean; beige?: boolean; carta?: string } = $props();
  let d: HTMLDivElement; const n = $derived(inCorso() ? stato().coda.length : 0), tot = $derived(G.fatti + n), passi = $derived(!chiudi && tot > 1);
  $effect(() => { document.documentElement.style.overflow = "hidden"; d.focus({ preventScroll: true }); return () => { queueMicrotask(() => { if (!document.querySelector("[data-foglio]")) document.documentElement.style.overflow = ""; }); }; });
</script>
<svelte:window onkeydown={(e) => e.key == "Escape" && chiudi?.()} />
{#snippet x()}<button class="x" onclick={chiudi} aria-label={tema ? "Indietro" : "Chiudi"}><svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d={tema ? "M12.5 3.5L6 10l6.5 6.5" : "M4 4l12 12M16 4L4 16"} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg></button>{/snippet}
{#if tema}
  <div data-foglio class="schermo tinta" class:beige class:solo class:sullaltro={!!chiudi} class:conscena={!!scena} style:--tema={tema} role="dialog" aria-modal={solo} aria-label={titolo ?? "Schermata"} tabindex="-1" bind:this={d}>
    <div class="testa">
      {#if passi}<div class="passi" aria-hidden="true">{#each { length: Math.min(tot, 12) } as _, i}<i class:f={i <= G.fatti}></i>{/each}</div>{/if}
      <div class="sopra">{#if chiudi}{@render x()}{/if}<b>{sopra}</b><span>{destra || (passi ? `${Math.min(G.fatti + 1, tot)} di ${tot}` : "")}</span></div>
      {#if titolo}<h1>{titolo}</h1>{/if}{@render testa?.()}{#if scena}<div class="scena">{@render scena()}</div>{/if}
    </div>
    <div class="corpo">{@render children()}</div>
    {#if piede}<footer>{@render piede()}</footer>{/if}
  </div>
{:else}
  <div class="velo" data-foglio>
    {#if chiudi}<button class="fuori" aria-label="Chiudi" onclick={chiudi} tabindex="-1"></button>{/if}
    <div class="foglio bianca {carta}" role="dialog" aria-modal="true" aria-label={titolo ?? "Finestra"} tabindex="-1" bind:this={d}>
      <i class="presa" aria-hidden="true"></i>{#if titolo || chiudi}<header><h1>{titolo ?? ""}</h1>{#if chiudi}{@render x()}{/if}</header>{/if}
      <div class="corpo">{@render testa?.()}{@render scena?.()}{@render children()}</div>
      {#if piede}<footer>{@render piede()}</footer>{/if}
    </div>
  </div>
{/if}
<style>
  .schermo { position: fixed; inset: 0; z-index: 30; overflow-y: auto; overscroll-behavior: contain; outline: none; padding: calc(12px + env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 0 max(18px, env(safe-area-inset-left)); display: flex; flex-direction: column; animation: entra .24s ease-out; }
  .solo { z-index: 34; } .sullaltro { z-index: 35; } :global(body:has(.solo)) .sullaltro { bottom: 0 !important; left: 0 !important; } .schermo:not(.solo) { bottom: calc(63px + env(safe-area-inset-bottom)); } .testa, .schermo > .corpo, .schermo > footer { width: 100%; max-width: 620px; margin-inline: auto; }
  .passi { display: flex; gap: 5px; margin-bottom: 12px; } .passi i { flex: 1; height: 4px; border-radius: 2px; background: currentColor; opacity: .32; } .passi .f { opacity: 1; }
  .sopra { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; min-height: 26px; font-size: 16px; } .sopra b { flex: 1; font-weight: 700; } .sopra .x { margin: -8px 0 -8px -12px; }
  .testa { margin-bottom: 16px; } .scena { margin-top: 14px; }
  .x { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; flex: none; }
  .schermo > .corpo { flex: 1; padding-bottom: 22px; } .schermo > footer { position: sticky; bottom: 0; padding: 10px 0 14px; display: grid; gap: 8px; background: linear-gradient(transparent, var(--fondo) 14px); z-index: 3; } .solo > footer { padding-bottom: calc(18px + env(safe-area-inset-bottom)); }
  .velo { position: fixed; inset: 0; z-index: 35; display: flex; align-items: flex-end; justify-content: center; background: rgb(18 24 26 / .52); animation: velo .2s; } .fuori { position: absolute; inset: 0; }
  .foglio { position: relative; width: 100%; max-width: 640px; max-height: calc(100dvh - 34px - env(safe-area-inset-top)); display: flex; flex-direction: column; border-radius: 26px 26px 0 0; box-shadow: var(--ombra); outline: none; animation: sale .28s cubic-bezier(.2, .8, .2, 1); }
  .presa { width: 38px; height: 5px; border-radius: 3px; background: var(--riga); margin: 9px auto 0; flex: none; }
  .salmone { background: var(--salmone); --riga: var(--salmone-riga); --incavo: var(--salmone-riga); }
  header { display: flex; gap: 12px; align-items: flex-start; padding: 8px 20px 8px; } header h1 { flex: 1; padding-top: 6px; font-size: 28px; } header .x { background: var(--incavo); margin: 0 -6px 0 0; }
  .foglio > .corpo { overflow-y: auto; overscroll-behavior: contain; padding: 6px 20px 24px; flex: 1; } .foglio:not(:has(footer)) > .corpo { padding-bottom: calc(28px + env(safe-area-inset-bottom)); }
  .foglio > footer { padding: 12px 20px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid var(--riga); display: grid; gap: 8px; }
  footer:not(:has(*)) { display: none; }
  @media (min-width: 640px) and (orientation: landscape) {
    /* di traverso: a sinistra la domanda e la scena, a destra le risposte */
    .solo { z-index: 34; } .schermo:not(.solo) { bottom: 0; left: calc(84px + env(safe-area-inset-left)); padding-left: 22px; } .solo { padding-left: max(24px, env(safe-area-inset-left)); }
    .schermo { display: grid; grid-template-columns: minmax(230px, 38%) minmax(0, 1fr); grid-template-rows: 1fr auto; column-gap: 28px; padding-right: max(20px, env(safe-area-inset-right)); }
    .testa { position: sticky; top: 0; align-self: start; max-height: calc(100dvh - 24px); overflow-y: auto; scrollbar-width: none; margin: 0; } .schermo > .corpo { grid-column: 2; max-width: none; padding-top: 2px; } .schermo > footer { grid-column: 2; max-width: none; } .testa h1 { font-size: 27px; }
    .velo { align-items: center; padding: 12px; } .foglio { border-radius: 24px; max-height: calc(100dvh - 24px); }
  }
  @media (min-width: 1000px) and (orientation: landscape) { .schermo { padding-top: 28px; } .testa h1 { font-size: 34px; } }
  @keyframes velo { from { background: transparent; } } @keyframes sale { from { transform: translateY(40px); opacity: 0; } } @keyframes entra { from { opacity: 0; transform: translateY(14px); } }
</style>
