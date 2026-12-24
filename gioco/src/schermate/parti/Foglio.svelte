<script lang="ts">
  /* La plancia: a sinistra la scena, a destra la decisione. Vista, momento e foglio hanno tutti questa forma.
     Il titolo e i pulsanti restano fermi, scorre solo ciò che sta in mezzo. */
  import { untrack, type Snippet } from "svelte"; import { G, inCorso, stato } from "../gioco.svelte"; import Testo from "./Testo.svelte"; import Quadro from "./Quadro.svelte"; import { COLORI } from "../temi";
  let { titolo, chiudi, children, piede, scena, testa, linguette, tema = "", sopra = "", destra = "", didascalia = "", racconto = "", solo = false, beige = false, vista = false, ampia = false, carta = "" }: { titolo?: string; chiudi?: () => void; children: Snippet; piede?: Snippet; scena?: Snippet; testa?: Snippet; linguette?: Snippet; tema?: string; sopra?: string; destra?: string; /** una riga sotto la scena */ didascalia?: string; /** il testo di ciò che è successo, sotto la figura */ racconto?: string; solo?: boolean; beige?: boolean; vista?: boolean; /** dà più posto alla scena */ ampia?: boolean; carta?: string } = $props();
  let d: HTMLDivElement, c: HTMLDivElement; let altro = $state(false); const n = $derived(inCorso() ? stato().coda.length : 0), tot = $derived(G.fatti + n), passi = $derived(!chiudi && !vista && tot > 1);
  const quadro = $derived(scena || !tema ? "" : tema == COLORI.aula ? "aula" : beige ? "tavolo" : tema == COLORI.voto ? "voto" : tema == COLORI.rete ? "rete" : tema == COLORI.conti ? "conti" : "");
  $effect(() => { if (!vista) d.focus({ preventScroll: true }); if (solo) { untrack(() => G.solo++); return () => { untrack(() => G.solo--); }; } });
  /* quando c'è altro testo sotto, lo si vede: una sfumatura e una freccia */
  $effect(() => { const guarda = () => { altro = c.scrollHeight - c.scrollTop - c.clientHeight > 14; }; guarda(); c.addEventListener("scroll", guarda, { passive: true }); const o = new ResizeObserver(guarda), m = new MutationObserver(guarda); o.observe(c); m.observe(c, { childList: true, subtree: true, characterData: true }); return () => { o.disconnect(); m.disconnect(); c.removeEventListener("scroll", guarda); }; });
</script>
<svelte:window onkeydown={(e) => e.key == "Escape" && chiudi?.()} />
<div data-foglio={vista ? undefined : ""} class="plancia {carta}" class:sola={!scena && !quadro} class:ampia class:vista class:sopratutto={!!chiudi} style:--tema={tema && !beige ? tema : "#1d3557"} role={vista ? undefined : "dialog"} aria-modal={vista ? undefined : solo} aria-label={titolo ?? "Schermata"} tabindex="-1" bind:this={d}>
  {#if scena || quadro}<section class="scena"><div class="figura">{#if scena}{@render scena()}{:else}<Quadro tipo={quadro} />{/if}</div>{#if racconto}<p class="racconto"><Testo t={racconto} /></p>{/if}{#if didascalia}<p class="dida">{didascalia}</p>{/if}</section>{/if}
  <section class="decisione">
    {#if linguette}<div class="linguette">{@render linguette()}</div>{/if}
    {#if titolo || chiudi || sopra || passi}<div class="testa">
      {#if chiudi}<button class="x" onclick={chiudi} aria-label="Indietro"><svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg></button>{/if}
      <div class="nomi">{#if sopra || destra || passi}<p class="sopra"><span>{sopra}</span><span>{destra || (passi ? `${Math.min(G.fatti + 1, tot)} di ${tot}` : "")}</span></p>{/if}{#if titolo}<h1 class:lungo={titolo.length > 46}>{titolo}</h1>{/if}</div>
    </div>{:else}<i class="spazio"></i>{/if}
    <div class="mezzo"><div class="corpo" bind:this={c}>{@render testa?.()}{@render children()}</div>{#if altro}<button class="giu" tabindex="-1" aria-hidden="true" onclick={() => c.scrollBy({ top: c.clientHeight * 0.8, behavior: "smooth" })}><svg width="18" height="18" viewBox="0 0 20 20"><path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg></button>{/if}</div>
    {#if piede}<footer>{@render piede()}</footer>{/if}
  </section>
</div>
<style>
  .plancia { position: absolute; inset: 0; z-index: 2; display: grid; grid-template-columns: minmax(200px, 38%) minmax(0, 1fr); gap: 6px; outline: none; background: var(--fondo-gioco); animation: entra .18s ease-out; } .vista { z-index: 1; animation: none; } .sopratutto { z-index: 4; }
  .ampia { grid-template-columns: minmax(220px, 48%) minmax(0, 1fr); } .sola { grid-template-columns: minmax(0, 1fr); }
  section { background: var(--c-carta); border-radius: 8px; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
  .scena { padding: 8px 10px; } .figura { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; overflow-y: auto; scrollbar-width: none; } .figura > :global(svg:only-child) { width: 100%; height: 100%; max-width: none; max-height: 100%; margin: 0; }
  .figura { min-height: 96px; } .racconto { flex: none; max-height: 56%; overflow-y: auto; font-size: 16px; line-height: 1.3; padding: 6px 4px 2px; } .dida { text-align: center; font-size: 15px; line-height: 1.25; font-weight: 600; padding: 4px 0 2px; }
  .testa { display: flex; gap: 2px; align-items: flex-start; padding: 9px 14px 6px 16px; } .nomi { flex: 1; min-width: 0; } .x { width: 40px; height: 44px; display: grid; place-items: center; margin: -3px 0 -4px -13px; flex: none; color: var(--accento); }
  .sopra { display: flex; justify-content: space-between; gap: 10px; font-size: 15px; line-height: 1.2; color: var(--muto); } h1.lungo { font-size: 26px; }
  .linguette { display: flex; gap: 16px; overflow-x: auto; scrollbar-width: none; padding: 0 16px; border-bottom: 1px solid var(--riga); flex: none; } .linguette :global(button) { min-height: 42px; font-size: 15.5px; font-weight: 600; color: var(--muto); white-space: nowrap; flex: none; } .linguette :global(button[aria-pressed="true"]) { color: var(--testo); font-weight: 750; box-shadow: inset 0 -3px var(--accento); }
  .spazio { height: 8px; flex: none; } .mezzo { flex: 1; min-height: 0; position: relative; display: flex; } .corpo { flex: 1; min-width: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; container-type: inline-size; scrollbar-width: thin; }
  .giu { position: absolute; right: 0; left: 0; bottom: 0; height: 30px; display: grid; place-items: end center; background: linear-gradient(transparent, var(--c-carta) 75%); color: var(--accento); }
  footer { display: flex; gap: 8px; padding: 8px 16px 12px; align-items: center; } footer:not(:has(*)) { display: none; } footer > :global(.b), footer > :global(.bs) { flex: 1; } footer > :global(.b.primo) { flex: 1.35; order: -1; } footer > :global(p) { flex: 1; } footer > :global(div) { flex: 1; } footer > :global(.testo-b) { flex: none; padding: 0 6px; }
  .salmone section { background: var(--salmone); } .salmone { --riga: var(--salmone-riga); --incavo: var(--salmone-riga); } .salmone .giu { background: linear-gradient(transparent, var(--salmone) 75%); }
  @keyframes entra { from { opacity: 0; transform: translateX(10px); } }
</style>
