<script lang="ts">
  import { LIVELLI } from "../../motore/ordine"; import type { Livello } from "../../motore/tipi"; let { l, da }: { l: Livello; da?: Livello } = $props(); const G4 = [0, 1, 2, 3] as Livello[];
</script>
<div><ol aria-label="Scala dei regimi, oggi: {LIVELLI[l].nome}">{#each G4 as k}<li class:qui={k == l} class:prima={k == da && da != l} style:height="{34 + k * 22}px"><span>{LIVELLI[k].nome}</span></li>{/each}</ol></div>
<style> div { container-type: inline-size; } ol { display: flex; align-items: flex-end; gap: 5px; list-style: none; padding: 0; } li { flex: 1; border-radius: 12px 12px 4px 4px; background: var(--incavo); padding: 8px 7px; font-size: clamp(10.5px, 3.7cqw, 13.5px); line-height: 1.12; font-weight: 600; display: flex; align-items: flex-end; min-width: 0; } .qui { background: var(--accento); color: var(--fondo); font-weight: 750; } .prima { box-shadow: inset 0 0 0 2px var(--accento); } </style>
