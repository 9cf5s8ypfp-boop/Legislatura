<script lang="ts">
  /* I tre numeri che contano e le mosse che restano. Toccando le mosse si apre l'agenda. */
  import { nomiMosse, restano } from "../../motore/agenda"; import { blocchi, intenzioni } from "../../motore/elezioni"; import { consenso } from "../../motore/parlamento"; import type { Mossa } from "../../motore/tipi"; import { apri, G, num, stato, vai } from "../gioco.svelte";
  const S = $derived(stato()), voti = $derived(blocchi(S, intenzioni(S)).find((b) => b.partiti.includes(S.io.partito))?.voti ?? 0);
  const T: [Mossa, string][] = [["leggi", "M7 3h8l4 4v14H7zM10 11h6M10 15h6"], ["urgenza", "M13 2L5 14h6l-1 8 8-12h-6z"], ["incontri", "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2.2.8 3.5 2.7 3.5 5.5"]];
</script>
<aside aria-label="I numeri del mese">
  <button disabled={G.solo > 0} onclick={() => vai("paese", "gruppi")}><span>Consenso</span><b class="num">{num(consenso(S))}</b></button>
  <button disabled={G.solo > 0} onclick={() => vai("parlamento", "sondaggi")}><span>Voto</span><b class="num">{num(voti, 1)}</b></button>
  <button disabled={G.solo > 0} onclick={() => vai("paese", "conti")}><span>Spread</span><b class="num">{num(S.conti.spread)}</b></button>
  <button class="mosse" disabled={G.solo > 0 || G.fogli.at(-1)?.t == "agenda"} aria-label="Agenda: {T.map(([k]) => `${nomiMosse(S)[k][0]} ${restano(S, k)}`).join(', ')}" onclick={() => apri({ t: "agenda" })}>{#each T as [k, d]}{@const r = restano(S, k)}<i class:vuota={!r}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path {d} /></svg></i><b class="num">{r}</b>{/each}</button>
</aside>
<style>
  aside { display: flex; flex-direction: column; gap: 2px; min-height: 0; padding-left: 2px; } aside > button { flex: 0 1 44px; min-height: 0; display: grid; align-content: center; } span { font-size: 14px; line-height: 1.05; color: var(--muto); } aside > button:not(.mosse) b { font: 750 23px/1 var(--titoli); }
  .mosse { flex: 1 1 auto !important; margin-top: 4px; grid-template-columns: 38px 1fr; grid-auto-rows: minmax(0, 40px); gap: 6px 8px; align-content: end !important; align-items: center; } i { display: grid; place-items: center; height: 100%; background: var(--c-accento); color: #fff; border-radius: 7px; } i svg { width: 19px; } .vuota { background: none; color: var(--c-accento); box-shadow: inset 0 0 0 1.5px currentColor; opacity: .45; } .mosse b { font-size: 19px; }
  @media (max-height: 330px) { span { font-size: 12.5px; } aside > button:not(.mosse) b { font-size: 19px; } }
</style>
