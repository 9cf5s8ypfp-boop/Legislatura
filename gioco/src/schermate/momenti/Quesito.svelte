<script lang="ts">
  /* La Corte ha detto sì: si sceglie come fare la campagna del referendum. */
  import type { Momento } from "../../motore/tipi"; import { nomeQuesito, scegliTono, sondaggio, toni } from "../../motore/quesito"; import { quale } from "../../motore/agenda"; import { data } from "../../motore/partita"; import { fai, num, prossimo, stato } from "../gioco.svelte"; import { conCosa } from "../parole"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte";
  let { m }: { m: Extract<Momento, { t: "quesito" }> } = $props(); const S = $derived(stato()), q = $derived(S.firme?.legge == m.legge ? S.firme : null), mio = $derived(m.di == S.io.partito), oggi = $derived(q ? sondaggio(S, q) : undefined);
</script>
<Foglio tema={COLORI.voto} sopra={mio ? "La Corte ammette il vostro referendum" : `Il referendum di ${S.partiti[m.di]?.nome ?? "un altro partito"}`} titolo={nomeQuesito(m)}>
  {#if q && oggi}<div class="due"><div><b class="num">{num(oggi.si)}%</b><small>voterebbe sì</small></div><div><b class="num {oggi.aff > oggi.soglia ? '' : 'basso'}">{num(oggi.aff)}%</b><small>andrebbe alle urne, serve più del {oggi.soglia}%</small></div></div><p class="poco">Si vota a {data(q.voto!)}. {mio ? "Non basta avere ragione: metà del Paese deve uscire di casa." : "Chi difende la legge può convincere, o sperare che la gente resti a casa."}</p>
    <div class="pila stretta">{#each toni(S, m) as t (t.id)}{@const d = sondaggio(S, q, t.id)}<button class="scheda" disabled={t.tipo != "libera" && !quale(S, t.tipo)} onclick={() => { fai((S) => scegliTono(S, t.id)); prossimo(); }}><span class="riga"><b class="cresce">{t.nome}</b><small class="num muto">sì {num(d.si)}, urne {num(d.aff)}</small></span><p class="poco">{t.cosa}</p>{#if t.tipo != "libera"}<p class="poco muto">Costa {conCosa(S, t.tipo)}</p>{/if}</button>{/each}</div>
  {:else}<p>Il referendum non si fa più.</p>{/if}
  {#snippet piede()}<button class={q ? "b" : "b primo"} onclick={prossimo}>{q ? "Nessuna campagna" : "Continua"}</button>{/snippet}
</Foglio>
<style> .due { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 4px 0 10px; } .due b { font-size: 38px; line-height: 1; display: block; } .basso { opacity: .8; } small { font-size: 14.5px; line-height: 1.25; display: block; } .pila { margin-top: 12px; } </style>
