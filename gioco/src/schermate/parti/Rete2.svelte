<script lang="ts">
  /* Un nodo al centro e ciò che lo muove di più adesso. */
  import { cause, legamiDa, NODI, scarto, valore } from "../../motore/rete"; import type { Nodo } from "../../motore/tipi"; import { apri, num, stato } from "../gioco.svelte";
  let { id, tocca = true }: { id: Nodo; tocca?: boolean } = $props(); const S = $derived(stato()); const vicini = $derived.by(() => { const l = cause(S, id).filter((x) => x.nodo && x.nodo != id).slice(0, 6); if (l.length < 4) for (const x of [...legamiDa(S, id)].sort((a, b) => Math.abs(b.forza) - Math.abs(a.forza))) if (l.length < 5 && x.a != id && !l.some((y) => y.nodo == x.a)) l.push({ nome: "", v: scarto(S, id) * x.forza || 0.1, perche: x.perche, nodo: x.a }); return l; });
  const nodi = $derived(vicini.map((c, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / vicini.length; return { c, x: 170 + Math.cos(a) * 126, y: 122 + Math.sin(a) * 108 }; })), m = $derived(Math.max(1, ...vicini.map((c) => Math.abs(c.v))));
  const parole = (t: string) => { const w = t.split(" "); if (w.length < 2 || t.length < 13) return [t]; const k = Math.ceil(w.length / 2); return [w.slice(0, k).join(" "), w.slice(k).join(" ")]; };
  const buono = (k: Nodo, v: number) => v * (NODI[k].bene || 1) > 0;
</script>
<svg viewBox="-34 -52 408 372" role="group" aria-label="Che cosa muove {NODI[id].nome}">
  {#each nodi as n}<line x1="170" y1="122" x2={n.x} y2={n.y} stroke={buono(id, n.c.v) ? "var(--bene)" : "var(--male)"} stroke-width={1.5 + (Math.abs(n.c.v) / m) * 5} opacity=".75" />{/each}
  {#each nodi as n}{@const k = n.c.nodo!}<g role="button" tabindex={tocca ? 0 : -1} aria-label="{NODI[k].nome}, {num(valore(S, k))}" onclick={() => tocca && apri({ t: "nodo", id: k })} onkeydown={(e) => tocca && e.key == "Enter" && apri({ t: "nodo", id: k })}><circle cx={n.x} cy={n.y} r="24" fill="var(--fondo)" stroke={buono(id, n.c.v) ? "var(--bene)" : "var(--male)"} stroke-width="2.5" /><text x={n.x} y={n.y + 7} class="v">{num(valore(S, k))}</text>{#each parole(NODI[k].nome) as t, i}<text x={n.x} y={n.y < 60 ? n.y - 28 - (parole(NODI[k].nome).length - 1 - i) * 18 : n.y + 39 + i * 18}>{t}</text>{/each}</g>{/each}
  <circle cx="170" cy="122" r="38" fill="var(--testo)" /><text x="170" y="134" class="gr">{num(valore(S, id))}</text>
</svg>
<style> svg { width: 100%; display: block; margin: 0 auto; } text { font: 600 19px var(--serie); fill: var(--testo); text-anchor: middle; paint-order: stroke; stroke: var(--fondo); stroke-width: 4px; stroke-linejoin: round; } @media (orientation: landscape) { text { font-size: 24px; } } .v { font-size: 21px; font-weight: 720; stroke: none; } .gr { font-size: 34px; font-weight: 760; fill: var(--fondo); stroke: none; } g { cursor: pointer; } </style>
