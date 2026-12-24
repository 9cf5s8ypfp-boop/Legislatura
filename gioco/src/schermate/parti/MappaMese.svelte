<script lang="ts">
  /* L'Italia chiara del mese: le Regioni che stanno peggio sono più scure, i segnaposto dicono dove guardare. */
  import { REGIONI } from "../../contenuti/regioni"; import { apri, stato } from "../gioco.svelte"; import { CENTRO, mediaRegione } from "../temi"; import type { SceltaMese } from "../scelte";
  let { voci, tocca }: { voci: SceltaMese[]; tocca: (v: SceltaMese) => void } = $props(); const S = $derived(stato());
  const media = $derived.by(() => { const m = REGIONI.map((r) => mediaRegione(S, r.id)), lo = Math.min(...m), hi = Math.max(...m); return Object.fromEntries(REGIONI.map((r, i) => [r.id, 0.34 + 0.6 * (1 - (m[i]! - lo) / (hi - lo || 1))])); });
  /* i segnaposto non si coprono: chi trova il posto occupato si sposta verso il mare */
  const posti = $derived.by(() => { const o: { v: SceltaMese; x: number; y: number }[] = []; for (const v of voci) { const c = CENTRO[v.reg] ?? CENTRO.laz!; let best = { x: c.x, y: c.y }; for (const [dx, dy] of [[0, 0], [-128, 26], [-120, 130], [136, -46], [168, 60], [-60, 190], [-250, 40], [210, -110]] as const) { best = { x: Math.max(62, Math.min(548, c.x + dx)), y: Math.max(40, Math.min(690, c.y + dy)) }; if (o.every((q) => Math.abs(q.x - best.x) > 116 || Math.abs(q.y - best.y) > 84)) break; } o.push({ v, ...best }); } return o; });
  const corto = (t: string) => (t.length > 15 ? t.slice(0, 14).trimEnd() + "…" : t);
</script>
<svg viewBox="0 0 610 740" role="group" aria-label="La mappa del mese">
  {#each REGIONI as r}<path d={r.d} fill-opacity={media[r.id]} role="button" tabindex="0" aria-label={r.nome} onclick={() => apri({ t: "regione", id: r.id })} onkeydown={(e) => e.key == "Enter" && apri({ t: "regione", id: r.id })} />{/each}
  {#each posti as p (p.v.k)}<g role="button" tabindex="0" aria-label="{p.v.nome}, {p.v.testo}" onclick={() => tocca(p.v)} onkeydown={(e) => e.key == "Enter" && tocca(p.v)}><circle cx={p.x} cy={p.y} r="46" fill="transparent" /><circle cx={p.x} cy={p.y} r="25" fill={p.v.colore == "#d6d0c1" ? "#5d5641" : p.v.colore} stroke="var(--c-carta)" stroke-width="4" />{#if p.v.n}<text class="n" class:lungo={p.v.n.length > 2} x={p.x} y={p.y + 8}>{p.v.n}</text>{:else}<circle cx={p.x} cy={p.y} r="7" fill="#fff" />{/if}<text class="e" x={p.x} y={p.y + 49}>{corto(p.v.nome)}</text></g>{/each}
</svg>
<style> svg { width: 100%; height: 100%; display: block; } path { fill: var(--terra); stroke: var(--c-fondo); stroke-width: 2.6; stroke-linejoin: round; cursor: pointer; outline: none; transition: fill-opacity .5s; } path:focus-visible { stroke: var(--c-testo); stroke-width: 4; } g { cursor: pointer; outline: none; } g:focus-visible circle { stroke: var(--c-testo); }
  .n { font: 720 23px var(--serie); fill: #fff; text-anchor: middle; } .n.lungo { font-size: 18px; } .e { font: 700 22px var(--serie); fill: var(--c-testo); text-anchor: middle; paint-order: stroke; stroke: var(--c-fondo); stroke-width: 7px; stroke-linejoin: round; } </style>
