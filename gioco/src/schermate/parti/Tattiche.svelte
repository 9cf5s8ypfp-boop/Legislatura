<script lang="ts">
  /* Le cinque strade su una legge di chi governa, con la probabilità che passi dopo ognuna. */
  import { quale } from "../../motore/agenda"; import { scegliLineaSu, tattiche, type Tattica } from "../../motore/contro"; import { passera } from "../../motore/parlamento"; import { fai, num, stato } from "../gioco.svelte"; import { conCosa } from "../parole";
  let { legge, fatto }: { legge: string; fatto: () => void } = $props(); const S = $derived(stato()), it = $derived(S.iter.find((i) => i.legge == legge && i.autore == "governo"));
  const dopo = (t: Tattica) => { const n = structuredClone(S), i = n.iter.find((x) => x.legge == legge)!; n.contro!.linee[legge] = { l: t.id, dal: n.mese }; return num(passera(n, i) * 100); };
</script>
{#if it}<div class="pila stretta">{#each tattiche(S, it) as t (t.id)}<button class="scheda" disabled={!!t.no || (t.tipo != "libera" && !quale(S, t.tipo))} onclick={() => { fai((S) => scegliLineaSu(S, legge, t.id)); fatto(); }}><span class="riga"><b class="cresce">{t.nome}</b><small class="num">passa al {dopo(t)}%</small></span><p class="poco">{t.no ?? t.cosa}</p>{#if !t.no && t.tipo != "libera"}<p class="poco muto">{conCosa(S, t.tipo)}</p>{/if}</button>{/each}</div>{/if}
<style> .pila { margin-top: 10px; } .scheda { border: 1px solid var(--riga); } small { font-size: 14.5px; } </style>
