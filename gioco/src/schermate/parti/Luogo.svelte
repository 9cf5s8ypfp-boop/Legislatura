<script lang="ts">
  /* La mappa ingrandita dove il problema morde di più; se il tema non ha un luogo, la sua piccola rete. */
  import { REGIONI } from "../../contenuti/regioni"; import type { Nodo, Voce } from "../../motore/tipi"; import { num, stato } from "../gioco.svelte"; import { CENTRO, haMappa, TEMI, valoreRegione } from "../temi"; import Rete2 from "./Rete2.svelte";
  let { nodo }: { nodo: Nodo } = $props(); const S = $derived(stato()), r0 = $derived(haMappa(nodo) ? TEMI[nodo as Voce].reg! : "laz"), c = $derived(CENTRO[r0]!), W = 330, H = 200;
  const x0 = $derived(Math.max(-20, Math.min(630 - W, c.x - W / 2))), y0 = $derived(Math.max(-10, Math.min(750 - H, c.y - H / 2)));
  const dentro = $derived(REGIONI.map((r) => ({ r, p: CENTRO[r.id]!, v: haMappa(nodo) ? valoreRegione(S, nodo, r.id) : 0 })).filter((x) => x.r.id == r0 || (x.p.x > x0 + 34 && x.p.x < x0 + W - 34 && x.p.y > y0 + 22 && x.p.y < y0 + H - 16 && Math.hypot(x.p.x - c.x, x.p.y - c.y) > 58)).sort((a, b) => +(b.r.id == r0) - +(a.r.id == r0) || a.v - b.v).slice(0, 3));
</script>
{#if haMappa(nodo)}
  <svg viewBox="{x0} {y0} {W} {H}" role="img" aria-label={dentro.map((x) => `${x.r.nome} ${num(x.v)}`).join(", ")}>
    {#each REGIONI as r}<path d={r.d} class:qui={r.id == r0} style:opacity={r.id == r0 ? 1 : 0.24 + (60 - Math.min(60, valoreRegione(S, nodo, r.id))) / 170} />{/each}
    {#each dentro as x}<g transform="translate({x.p.x} {x.p.y})"><text class:qui={x.r.id == r0} y="-2">{x.r.nome}</text><text class="n" class:qui={x.r.id == r0} y="17">{num(x.v)}</text></g>{/each}
  </svg>
{:else}<Rete2 id={nodo} />{/if}
<style> svg { width: calc(100% + 36px); margin: 0 -18px; display: block; max-height: 38dvh; } path { fill: #fff; stroke: var(--fondo); stroke-width: 1.4; } path.qui { stroke-width: 2; } text { font: 700 14px var(--serie); fill: #fff; text-anchor: middle; paint-order: stroke; stroke: var(--fondo); stroke-width: 4px; stroke-linejoin: round; } text.qui { fill: var(--fondo); stroke: #fff; } .n { font-size: 19px; font-weight: 760; }
  @media (orientation: landscape) and (min-width: 640px) { svg { width: 100%; margin: 0; } } </style>
