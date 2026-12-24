<script lang="ts">
  /* Le quattro mosse del mese: piene se ci sono ancora, vuote se le hai usate. */
  import { inCrisi, nomiMosse, quante, restano } from "../../motore/agenda"; import type { Mossa, Stato } from "../../motore/tipi";
  let { S, grande = false }: { S: Stato; grande?: boolean } = $props();
  const T: [Mossa, string, string][] = [["leggi", "", "M7 3h8l4 4v14H7zM10 11h6M10 15h6"], ["urgenza", "", "M13 2L5 14h6l-1 8 8-12h-6z"], ["incontri", "", "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2.200.8 3.5 2.700 3.5 5.5"]];
</script>
<div class="mosse" class:grande>
  {#each T as [k, , d]}{@const q = quante(S, k)}{@const r = restano(S, k)}<div class="g" style:flex={k == "leggi" ? 2 : 1}><div class="p">{#each { length: k == "leggi" ? 2 : 1 } as _, i}<i class:usata={i >= r} class:tolta={i >= q}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path {d} /></svg></i>{/each}</div><span>{nomiMosse(S)[k][0]} <b class="num">{r}</b></span></div>{/each}
</div>
{#if grande && inCrisi(S)}<p class="poco">C’è un ultimatum aperto: questo mese hai una mossa in meno per le leggi.</p>{/if}
<style>
  .mosse { display: flex; gap: 10px; } .g { min-width: 0; } .p { display: flex; gap: 5px; } i { flex: 1; height: 30px; border-radius: 9px; display: grid; place-items: center; background: var(--accento); color: var(--fondo); } svg { width: 17px; height: 17px; } .usata { background: transparent; color: inherit; box-shadow: inset 0 0 0 1.5px currentColor; opacity: .38; } .tolta { box-shadow: none; opacity: .18; } span { display: block; font-size: 13.5px; margin-top: 4px; white-space: nowrap; } .grande i { height: 52px; border-radius: 14px; } .grande svg { width: 26px; height: 26px; } .grande span { font-size: 15.5px; } p { margin-top: 10px; } @media (min-width: 640px) and (orientation: landscape) { .grande span { font-size: 13.5px; letter-spacing: -.01em; } .grande i { height: 44px; } }
</style>
