<script lang="ts">
  /* Il tavolo del governo, con i posti intorno. */
  import { pieno } from "../nomi";
  let { posti, titolo, sotto = "", scelto = -1, tocca }: { posti: (string | undefined)[]; titolo: string; sotto?: string; scelto?: number; tocca?: (i: number) => void } = $props();
  const P = $derived(posti.map((c, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / posti.length; return { c, x: 170 + Math.cos(a) * 132, y: 106 + Math.sin(a) * 86 }; }));
</script>
<svg viewBox="0 0 340 212" role="group" aria-label="Il tavolo del governo">
  <ellipse cx="170" cy="106" rx="100" ry="58" /><text x="170" y={sotto ? 104 : 113} class="t">{titolo.length > 18 ? titolo.slice(0, 17) + "…" : titolo}</text><text x="170" y="126">{sotto}</text>
  {#each P as p, i}<circle cx={p.x} cy={p.y} r={i == scelto ? 17 : 13} fill={p.c ? pieno(p.c) : "var(--incavo)"} stroke={i == scelto ? "var(--testo)" : "var(--fondo)"} stroke-width={i == scelto ? 4 : 2.5} role={tocca ? "button" : undefined} aria-label={tocca ? `Posto ${i + 1}` : undefined} onclick={() => tocca?.(i)} />{/each}
</svg>
<style> svg { width: 100%; display: block; margin: 0 auto; } ellipse { fill: var(--velo); } text { font: 500 14px var(--serie); text-anchor: middle; fill: var(--testo); } .t { font-size: 22px; font-weight: 740; } @media (orientation: landscape) { text { font-size: 21px; } .t { font-size: 29px; } } circle { transition: r .2s; } </style>
