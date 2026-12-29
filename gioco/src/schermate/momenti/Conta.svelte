<script lang="ts">
  import Emiciclo from "../parti/Emiciclo.svelte"; import Quadro from "../parti/Quadro.svelte"; import { stato } from "../gioco.svelte";
  /* I voti che si contano in aula o nel partito: sfiducia, Quirinale, congresso. */
  import type { Momento } from "../../motore/tipi"; import { num } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Comandi from "../parti/Comandi.svelte"; import { regia } from "../parti/regia.svelte"; import { untrack } from "svelte";
  let { m }: { m: Extract<Momento, { t: "spoglio" }> } = $props(); const S = untrack(stato), P = 14, M = untrack(() => m), C = M.conte, R = regia(C.length * P, 420);
  /* le schede escono mescolate: a metà conto i rapporti non sono ancora quelli finali */
  const k = $derived(Math.min(C.length - 1, Math.floor(R.i / P))), c = $derived(C[k]!), f = $derived((R.i - k * P) / (P - 1)), tot = $derived(c.voci.reduce((a, v) => a + v.n, 0)), pct = $derived(tot < 101), scala = $derived(Math.max(...c.voci.map((v) => v.n), c.soglia) * 1.06);
  const ora = (n: number, j: number) => { const x = n * f * (1 + 0.35 * Math.sin(3 + j * 2.4) * (1 - f)); return pct ? Math.round(x * 10) / 10 : Math.round(x); };
</script>
<Foglio tema={COLORI.voto} sopra="Si vota" solo titolo={c.titolo}>
  {#snippet scena()}{#if pct}<Quadro tipo="voto" />{:else}<Emiciclo {S} evidenzia={S.governo.partiti} />{/if}{/snippet}
  <p class="muto">{c.turno}</p>
  <div class="pila">{#each c.voci as v, j}<div><div class="riga"><span class="cresce">{v.nome}</span><b class="num gr">{num(ora(v.n, j), pct ? 1 : 0)}{pct ? "%" : ""}</b></div><div class="pista"><i style:width="{(ora(v.n, j) / scala) * 100}%" style:background={v.colore ?? (v.nome.startsWith("Altri") ? "var(--muto)" : "var(--accento)")}></i>{#if c.soglia}<s style:left="{(c.soglia / scala) * 100}%"></s>{/if}</div></div>{/each}</div>
  {#if c.soglia}<p class="poco muto">La riga segna {pct ? "la metà dei voti" : "la soglia da superare"}.</p>{/if}
  <p class="esito" aria-live="polite">{f >= 1 ? c.esito : "Si contano i voti."}</p>{#if R.fine && M.esito}<p>{M.esito}</p>{/if}
  {#if k > 0}<div class="lista">{#each C.slice(0, k) as x}<div class="poco"><b>{x.turno.split(",")[0]}</b>: {x.voci.map((v) => `${v.nome} ${num(v.n)}`).join(", ")}. {x.esito}</div>{/each}</div>{/if}
  {#snippet piede()}<Comandi r={R} />{/snippet}
</Foglio>
<style> .pila { margin: 16px 0 10px; } .gr { font-size: 26px; line-height: 1; } .pista { position: relative; height: 14px; border-radius: 4px; background: var(--incavo); margin-top: 5px; } .pista i { position: absolute; inset: 0 auto 0 0; border-radius: 4px; transition: width .4s; } .pista s { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--testo); } .esito { font-size: 19px; font-weight: 650; margin: 16px 0 8px; min-height: 54px; } .lista { margin-top: 14px; } @media (prefers-reduced-motion: reduce) { .pista i { transition: none; } } </style>
