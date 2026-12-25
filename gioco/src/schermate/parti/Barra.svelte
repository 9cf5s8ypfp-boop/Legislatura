<script lang="ts">
  import { data } from "../../motore/partita"; import { nelGoverno } from "../../motore/ruolo"; import { apri, comincia, G, passa, stato, vai, versoDopo, type Tab } from "../gioco.svelte"; import { daDecidere, vistaMomento } from "../scelte";
  const S = $derived(stato()), gov = $derived(nelGoverno(S)), devi = $derived(daDecidere(S)), dentro = $derived(G.aperto && S.coda.length > 0);
  const V = $derived([["mappa", "Mappa"], ["aula", "Aula"], ["rete", "Rete"], ["governo", gov ? "Governo" : "Opposizione"], ["capire", "Capire"]] as [Tab, string][]), qui = $derived(dentro && !G.fogli.length ? vistaMomento(S, S.coda[0]!) : G.tab);
</script>
<header>
  <button class="data" aria-label="{data(S.mese)}, apri il menu" onclick={() => apri({ t: "menu" })}><svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>{data(S.mese)[0]!.toUpperCase() + data(S.mese).slice(1)}</button>
  <nav aria-label="Viste">{#each V as [k, n]}<button aria-current={qui == k ? "page" : undefined} disabled={G.solo > 0} onclick={() => vai(k)}>{n}</button>{/each}</nav>
  {#if G.salta}<button class="ottone" onclick={() => G.salta?.()}>Vai alla fine</button>
  {:else if dentro}<span class="ottone fermo">Decidi</span>
  {:else if devi.length}<button class="ottone" onclick={comincia}>Comincia</button>
  {:else}<button class="ottone avanti" onclick={passa}>{versoDopo(S)}<svg width="13" height="13" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3.5L13.5 10 7 16.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg></button>{/if}
</header>
<style>
  header { grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; background: #14243a; color: #fff; margin: 0 -400px; padding: var(--st) 404px 0; }
  .data { font: 700 22px/1 var(--titoli); min-height: 44px; display: flex; align-items: center; gap: 9px; white-space: nowrap; } .data svg { opacity: .8; }
  nav { flex: 1; display: flex; justify-content: center; gap: 4px; min-width: 0; } nav button { min-height: 40px; padding: 0 12px; border-radius: 7px; font-size: 16px; font-weight: 550; white-space: nowrap; } nav button[aria-current] { background: #fff; color: #14243a; font-weight: 650; } nav button:disabled:not([aria-current]) { opacity: .45; }
  .ottone { background: var(--ottone); color: #14243a; font-weight: 700; border-radius: 7px; min-height: 36px; padding: 0 14px; white-space: nowrap; min-width: 122px; text-align: center; } .fermo { background: none; color: var(--ottone); display: grid; place-items: center; }
</style>
