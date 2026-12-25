<script lang="ts">
  /* Chi sale e chi scende con una scelta: la freccia dice il verso, il colore se è un bene per te. */
  let { p }: { p: { piu: string[]; meno: string[] } } = $props(); const spezza = (t: string) => { const m = /^(.*?) (▲+|▼+)$/.exec(t); return { t: m?.[1] ?? t, f: m?.[2] ?? "" }; };
</script>
{#if p.piu.length + p.meno.length}<span class="pesi">{#each [...p.piu.map((x) => ({ ...spezza(x), c: "si" })), ...p.meno.map((x) => ({ ...spezza(x), c: "no" }))] as x}<span class={x.c}>{#if x.f}<i>{x.f}</i> {/if}{x.t}</span>{/each}</span>{/if}
<style> .pesi { display: flex; flex-wrap: wrap; gap: 0 10px; font-size: 15px; line-height: 1.3; font-weight: 600; } i { font: 13px/1 system-ui, sans-serif; vertical-align: 1px; letter-spacing: -1px; } </style>
