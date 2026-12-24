<script lang="ts">
  import type { Regia } from "./regia.svelte"; import { prossimo } from "../gioco.svelte";
  let { r }: { r: Regia } = $props();
</script>
{#if r.fine}<button class="b primo" onclick={prossimo}>Continua</button>
{:else}<div><button class="b" onclick={r.ferma}>{r.corre ? "Pausa" : "Riprendi"}</button><button class="b" aria-pressed={r.veloce} onclick={r.accelera}>{r.veloce ? "Più lento" : "Più veloce"}</button><button class="b" onclick={r.salta}>Al risultato</button></div>{/if}
<style> div { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } div .b { padding: 11px 4px; font-size: 15px; } </style>
