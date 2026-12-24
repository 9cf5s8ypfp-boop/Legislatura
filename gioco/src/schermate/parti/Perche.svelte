<script lang="ts">
  /* «Perché è successo?»: risale la rete dalla notizia alla causa. */
  import { catena } from "../../motore/notizie";
  import { NODI, scarto } from "../../motore/rete";
  import type { Nodo } from "../../motore/tipi";
  import { apri, stato } from "../gioco.svelte";
  let { nodo, testo }: { nodo?: Nodo; testo?: string } = $props();
  const S = $derived(stato());
  let aperto = $state(false);
</script>
{#if nodo || testo}
  <button class="testo-b" aria-expanded={aperto} onclick={() => (aperto = !aperto)}>Perché è successo?</button>
  {#if aperto}
    <div class="catena">
      {#if testo}<p class="poco">{testo}</p>{/if}
      {#if nodo}
        <button class="nodo" onclick={() => apri({ t: "nodo", id: nodo })}><b>{NODI[nodo].nome}</b> <span class="poco muto">{scarto(S, nodo) > 0 ? "sopra" : "sotto"} il livello normale</span></button>
        {#each catena(S, nodo) as p}
          <div class="filo poco">{p.verso == "su" ? "spinto in alto" : "spinto in basso"} da</div>
          {#if p.nodo}<button class="nodo" onclick={() => apri({ t: "nodo", id: p.nodo! })}><b>{p.nome}</b> <span class="poco muto">{p.perche}</span></button>{:else}<div class="nodo"><b>{p.nome}</b> <span class="poco muto">{p.perche}</span></div>{/if}
        {/each}
      {/if}
    </div>
  {/if}
{/if}
<style>
  .catena { display: grid; gap: 0; padding: 2px 0 8px; } .catena > p { margin-bottom: 10px; }
  .nodo { min-height: 44px; padding: 9px 13px; border-radius: 12px; border: 1.5px solid var(--accento); width: 100%; } .nodo span { display: block; }
  .filo { border-left: 2px solid var(--accento); margin-left: 22px; padding: 5px 0 5px 12px; color: var(--muto); }
</style>
