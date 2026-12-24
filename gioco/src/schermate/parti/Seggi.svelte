<script lang="ts">
  /* I seggi di un collegio, uno per quadretto, con il colore di chi li prende. */
  import type { Stato } from "../../motore/tipi";
  let { S, seggi }: { S: Stato; seggi: Record<string, number> } = $props();
  const l = $derived(Object.entries(seggi).filter(([p]) => S.partiti[p]).sort((a, b) => S.partiti[a[0]]!.pos.s - S.partiti[b[0]]!.pos.s).flatMap(([p, n]) => Array.from({ length: n }, () => p)));
</script>
<div role="img" aria-label={Object.entries(seggi).map(([p, n]) => `${S.partiti[p]?.nome} ${n}`).join(", ")}>{#each l as p}<i style:background={S.partiti[p]!.colore}></i>{/each}</div>
<style> div { display: flex; flex-wrap: wrap; gap: 3px; } i { width: 13px; height: 13px; border-radius: 3px; } </style>
