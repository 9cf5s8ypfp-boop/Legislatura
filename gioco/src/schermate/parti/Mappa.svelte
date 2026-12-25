<script lang="ts">
  /* L'Italia che si colora: ogni Regione prende il colore di chi è avanti, più pieno quando il vantaggio è sicuro.
     I punti sono i collegi: più grandi se eleggono più deputati, con l'anello se sono in bilico o scelti. */
  import { REGIONI } from "../../contenuti/regioni"; import { acceso } from "../nomi"; import { INTERNI } from "../../contenuti/territori";
  let { colori, scelta = $bindable(""), punti, soloRegioni, scuro = true }: { colori: Record<string, { c: string; o: number }>; scelta?: string; punti?: Record<string, { c: string; anello?: boolean }>; soloRegioni?: string[]; scuro?: boolean } = $props();
  const tocca = (id: string) => (scelta = scelta == id ? "" : id);
</script>
<svg viewBox="0 0 610 740" role="group" aria-label="Mappa delle Regioni">
  {#each REGIONI as r}{@const k = colori[r.id]}{@const fuori = soloRegioni && !soloRegioni.includes(r.id)}<path d={r.d} role="button" tabindex={fuori ? -1 : 0} aria-label={r.nome} aria-pressed={scelta == r.id} fill={k ? (scuro ? `color-mix(in srgb, ${acceso(k.c)}, #fff var(--chiara))` : k.c) : "var(--incavo)"} fill-opacity={k ? k.o : 1} class:scelta={scelta == r.id} class:fuori onclick={() => { if (!fuori) tocca(r.id); }} onkeydown={(e) => { if (!fuori && (e.key == "Enter" || e.key == " ")) { e.preventDefault(); tocca(r.id); } }} />{/each}
  {#if punti}{#each INTERNI as t}{@const p = punti[t.id]}{#if p}<circle cx={t.x} cy={t.y} r={5 + Math.sqrt(t.seggi) * 2.6} fill={scuro ? `color-mix(in srgb, ${acceso(p.c)}, #fff calc(var(--chiara) * 2))` : p.c} class:anello={p.anello} />{/if}{/each}{/if}
</svg>
<style>
  svg { width: 100%; display: block; } path { stroke: var(--fondo); stroke-width: 2.5; stroke-linejoin: round; cursor: pointer; transition: fill .4s, fill-opacity .4s; outline: none; } path.scelta, path:focus-visible { stroke: var(--testo); stroke-width: 4; } path.fuori { cursor: default; }
  circle { pointer-events: none; stroke: var(--fondo); stroke-width: 2.5; transition: fill .4s; } circle.anello { stroke: var(--testo); stroke-width: 5; }
  @media (prefers-reduced-motion: reduce) { path, circle { transition: none; } }
</style>
