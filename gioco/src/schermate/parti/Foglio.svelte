<script lang="ts">
  import type { Snippet } from "svelte";
  let { titolo, chiudi, children, piede, carta = "" }: { titolo?: string; chiudi?: () => void; children: Snippet; piede?: Snippet; carta?: string } = $props();
  let d: HTMLDivElement;
  $effect(() => { document.documentElement.style.overflow = "hidden"; d.focus({ preventScroll: true }); return () => { if (!document.querySelector(".velo")) document.documentElement.style.overflow = ""; }; });
</script>
<svelte:window onkeydown={(e) => e.key == "Escape" && chiudi?.()} />
<div class="velo">
  {#if chiudi}<button class="fuori" aria-label="Chiudi" onclick={chiudi} tabindex="-1"></button>{/if}
  <div class="foglio {carta}" role="dialog" aria-modal="true" aria-label={titolo ?? "Finestra"} tabindex="-1" bind:this={d}>
    {#if titolo || chiudi}<header><h2>{titolo ?? ""}</h2>{#if chiudi}<button class="x" onclick={chiudi} aria-label="Chiudi"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg></button>{/if}</header>{/if}
    <div class="corpo">{@render children()}</div>
    {#if piede}<footer>{@render piede()}</footer>{/if}
  </div>
</div>
<style>
  .velo { position: fixed; inset: 0; z-index: 30; display: flex; align-items: flex-end; justify-content: center; background: rgb(20 14 18 / .5); animation: velo .2s; }
  .fuori { position: absolute; inset: 0; }
  .foglio { position: relative; background: var(--fondo); width: 100%; max-width: 640px; max-height: calc(100dvh - 24px - env(safe-area-inset-top)); display: flex; flex-direction: column; border-radius: 20px 20px 0 0; box-shadow: var(--ombra); outline: none; animation: sale .28s cubic-bezier(.2, .8, .2, 1); }
  .salmone { background: var(--salmone); --riga: var(--salmone-riga); --incavo: var(--salmone-riga); }
  header { display: flex; gap: 12px; align-items: flex-start; padding: 18px 16px 10px; } h2 { flex: 1; padding-top: 6px; }
  .x { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; background: var(--incavo); margin: -4px -4px 0 0; }
  .corpo { overflow-y: auto; overscroll-behavior: contain; padding: 6px 16px 24px; flex: 1; }
  .foglio:not(:has(footer)) .corpo { padding-bottom: calc(28px + env(safe-area-inset-bottom)); }
  footer { padding: 12px 16px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid var(--riga); display: grid; gap: 8px; }
  footer:not(:has(*)) { display: none; }
  @media (min-width: 760px) { .velo { align-items: center; padding: 16px; } .foglio { border-radius: 20px; max-height: calc(100dvh - 32px); } }
  @keyframes velo { from { background: transparent; } } @keyframes sale { from { transform: translateY(40px); opacity: 0; } }
</style>
