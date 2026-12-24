<script lang="ts">
  /* L'Italia che si colora: ogni Regione prende il colore di chi è avanti, più pieno quando il vantaggio è sicuro. */
  import { REGIONI } from "../../contenuti/regioni";
  let { colori, scelta = $bindable("") }: { colori: Record<string, { c: string; o: number }>; scelta?: string } = $props();
  const tocca = (id: string) => (scelta = scelta == id ? "" : id);
</script>
<svg viewBox="0 0 610 793" role="group" aria-label="Mappa delle Regioni">
  {#each REGIONI as r}{@const k = colori[r.id]}<path d={r.d} role="button" tabindex="0" aria-label={r.nome} aria-pressed={scelta == r.id} fill={k ? k.c : "var(--incavo)"} fill-opacity={k ? k.o : 1} class:scelta={scelta == r.id} onclick={() => tocca(r.id)} onkeydown={(e) => { if (e.key == "Enter" || e.key == " ") { e.preventDefault(); tocca(r.id); } }} />{/each}
</svg>
<style>
  svg { width: 100%; display: block; } path { stroke: var(--fondo); stroke-width: 2.5; stroke-linejoin: round; cursor: pointer; transition: fill .4s, fill-opacity .4s; outline: none; } path.scelta, path:focus-visible { stroke: var(--testo); stroke-width: 4; }
  @media (prefers-reduced-motion: reduce) { path { transition: none; } }
</style>
