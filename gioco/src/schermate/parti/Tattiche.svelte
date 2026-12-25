<script lang="ts">
  /* Le cinque strade su una legge di chi governa, con la probabilità che passi dopo ognuna. */
  import { quale } from "../../motore/agenda"; import { socioMinore } from "../../motore/ruolo"; import { scegliLineaSu, tattiche, type Tattica } from "../../motore/contro"; import { passera } from "../../motore/parlamento"; import { fai, num, stato } from "../gioco.svelte"; import { cento, conCosa } from "../parole";
  let { legge, fatto }: { legge: string; fatto: () => void } = $props(); const S = $derived(stato()), it = $derived(S.iter.find((i) => i.legge == legge && i.autore == "governo"));
  const dopo = (t: Tattica) => { const n = structuredClone(S), i = n.iter.find((x) => x.legge == legge)!; n.contro!.linee[legge] = { l: t.id, dal: n.mese }; return cento(passera(n, i)); }, oggi = $derived(it ? cento(passera(S, it)) : 0);
</script>
{#if it}<div class="pila stretta">{#each tattiche(S, it) as t (t.id)}<button class="scheda" disabled={!!t.no || (t.tipo != "libera" && !quale(S, t.tipo))} onclick={() => { fai((S) => scegliLineaSu(S, legge, t.id)); fatto(); }}><span class="riga"><b class="cresce">{t.nome}</b>{#if t.id != "contro" && Math.abs(dopo(t) - oggi) >= 1}<small class="num {dopo(t) < oggi != socioMinore(S) ? 'si' : 'no'}">passa al {dopo(t)}%</small>{/if}</span><p class="poco">{t.no ?? t.cosa}</p>{#if !t.no && t.tipo != "libera"}<p class="poco muto">Costa {conCosa(S, t.tipo)}</p>{/if}</button>{/each}</div>{/if}
<style> .pila { margin-top: 4px; } small { font-size: 14.5px; } </style>
