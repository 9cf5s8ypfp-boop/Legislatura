<script lang="ts">
  import { LIVELLI } from "../../motore/ordine"; import type { Livello } from "../../motore/tipi"; let { l, da }: { l: Livello; da?: Livello } = $props(); const G4 = [3, 2, 1, 0] as Livello[];
</script>
<ol aria-label="Scala dei regimi, oggi: {LIVELLI[l].nome}">{#each G4 as k}<li class:qui={k == l} class:prima={k == da && da != l} style:margin-left="{(3 - k) * 14}px">{LIVELLI[k].nome}</li>{/each}</ol>
<style> ol { display: grid; gap: 6px; list-style: none; padding: 0 4px; margin: auto 0; } li { border-radius: 7px; background: var(--incavo); padding: 12px; font-size: 16px; line-height: 1.15; font-weight: 600; } .qui { background: var(--accento); color: #fff; font-weight: 750; } .prima { box-shadow: inset 0 0 0 2px var(--accento); } </style>
