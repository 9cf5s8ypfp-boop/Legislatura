<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { LEGGI } from "../../contenuti/leggi"; import { GRUPPI } from "../../contenuti/paese"; import { COPERTURE } from "../../motore/conti"; import { decidiEmendamento, effettiEmendamento } from "../../motore/emendamenti"; import { passera } from "../../motore/parlamento"; import { fai, num, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import { cento } from "../parole"; import Foglio from "../parti/Foglio.svelte";
  let { m }: { m: Extract<Momento, { t: "emendamento" }> } = $props(); const S = $derived(stato()), it = $derived(S.iter.find((i) => i.legge == m.legge)), e = $derived(it?.emendamento), p = $derived(e && S.partiti[e.partito]);
  const prova = (si: boolean) => { const n = structuredClone(S), i = n.iter.find((x) => x.legge == m.legge)!; decidiEmendamento(n, i, si); return { p: passera(n, i), r: i.resto }; };
  const chiudi = (si: boolean) => fai((S) => { const i = S.iter.find((x) => x.legge == m.legge); if (i) decidiEmendamento(S, i, si); S.coda.shift(); return si ? "Emendamento accolto." : "Il testo resta com’è."; });
</script>
<Foglio tema={COLORI.aula} sopra="Parlamento" titolo="Un emendamento da {p?.nome ?? ''}">
  {#if it && e && p}{@const a = prova(true)}{@const b = prova(false)}
    <p class="muto">{LEGGI[m.legge]!.nome}</p><blockquote style:border-color={p.colore}><p>{e.testo}</p><footer class="poco muto">{p.leader}. Il motivo: {e.perche[0]!.toLowerCase() + e.perche.slice(1)}.</footer></blockquote>
    <p class="poco">{e.tipo == "alza" ? "La legge diventa più forte, costa di più e spaventa i moderati." : e.tipo == "attenua" ? "La legge perde circa un quarto dei suoi effetti." : e.tipo == "copertura" ? `Pagherebbe: ${COPERTURE[e.copertura!].nome.toLowerCase()}.` : `Non toccherebbe più: ${GRUPPI[e.gruppo!].nome.toLowerCase()}. Gli effetti calano un po’.`}</p>
    <div class="pila">{#each [true, false] as si}{@const x = si ? a : b}<button class="scheda" onclick={() => chiudi(si)}><h3>{si ? "Accetta" : "Rifiuta"}</h3><p class="poco">Probabilità di passare <b class="num">{cento(x.p)}%</b>, resta il <b class="num">{num(x.r * 100)}%</b> del testo</p>{#each Object.entries(effettiEmendamento(S, it, e, si)).filter(([, v]) => Math.abs(v) > 0.15) as [id, v]}<p class="poco {v > 0 ? 'si' : 'no'}">{S.partiti[id]!.nome} {v > 0 ? "si avvicina" : "si allontana"}</p>{/each}</button>{/each}</div>
  {:else}<button class="b primo" onclick={() => fai((S) => { S.coda.shift(); })}>Continua</button>{/if}
</Foglio>
<style> blockquote { border-left: 5px solid; padding: 4px 0 4px 14px; margin: 12px 0 14px; } blockquote > p { font-size: 20px; line-height: 1.3; } .pila { margin-top: 14px; } .scheda { width: 100%; } </style>
