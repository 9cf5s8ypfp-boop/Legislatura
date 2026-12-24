<script lang="ts">
  import type { Capitolo } from "../../motore/tipi"; import { data } from "../../motore/partita"; import Testo from "./Testo.svelte"; let { c }: { c: Capitolo } = $props();
</script>
<p class="quando">{data(c.dal)}, {data(c.al)}</p>
{#each c.parti as p}<section><h2>{p.t}</h2><p><Testo t={p.x} max={2} /></p></section>{/each}
<style> .quando { color: var(--muto); margin-bottom: 4px; } section { padding: 14px 0; border-top: 1px solid var(--riga); } h2 { margin-bottom: 5px; } p { font-size: 17px; line-height: 1.48; } .quando { font-size: 15px; } </style>
