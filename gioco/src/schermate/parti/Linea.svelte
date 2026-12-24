<script lang="ts">
  let { valori, nome, unita = "", soglia }: { valori: { m: number; v: number }[]; nome: string; unita?: string; soglia?: number } = $props();
  const L = $derived(valori.map((x) => x.v).concat(soglia ?? [])), min = $derived(Math.min(...L)), max = $derived(Math.max(...L)), d = $derived(Math.max(1, max - min)), m0 = $derived(valori[0]?.m ?? 0), dm = $derived(Math.max(1, (valori.at(-1)?.m ?? 1) - m0));
  const X = (m: number) => 4 + ((m - m0) / dm) * 292, Y = (v: number) => 74 - ((v - min) / d) * 62; const it = (v: number) => v.toLocaleString("it-IT", { maximumFractionDigits: 1 });
</script>
<figure>
  <figcaption class="poco"><span>{nome}</span> <b class="num">{it(valori.at(-1)?.v ?? 0)}{unita}</b> <span class="muto num">da {it(valori[0]?.v ?? 0)}, minimo {it(min)}, massimo {it(max)}</span></figcaption>
  <svg viewBox="0 0 300 82" aria-hidden="true" preserveAspectRatio="none">{#if soglia !== undefined}<line x1="4" x2="296" y1={Y(soglia)} y2={Y(soglia)} stroke="var(--muto)" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" />{/if}<polyline points={valori.map((x) => `${X(x.m)},${Y(x.v)}`).join(" ")} fill="none" stroke="var(--accento)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></svg>
</figure>
<style> svg { width: 100%; height: 82px; display: block; } figcaption { display: flex; gap: 8px; flex-wrap: wrap; align-items: baseline; } </style>
