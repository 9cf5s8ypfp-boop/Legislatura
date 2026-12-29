<script lang="ts">
  /* I 720 posti di Strasburgo, un gruppo accanto all'altro. I cerchi bordati sono i vostri eletti. */
  import { acceso } from "../nomi"; import { GRUPPI_PE } from "../../contenuti/tavoli"; import { composizione } from "../../motore/strasburgo"; import type { EsitoPe, Stato } from "../../motore/tipi";
  let { S, voto, scelto = "" }: { S: Stato; voto?: EsitoPe; scelto?: string } = $props();
  const posti = $derived.by(() => {
    const l: { c: string; v: string; g: string; io: boolean }[] = []; for (const g of composizione(S)) { const c = acceso(GRUPPI_PE[g.id].colore), io = g.it[S.io.partito] ?? 0, x = voto?.gruppi.find((y) => y.id == g.id); if (x) { for (const v of ["si", "no", "ast"] as const) for (let i = 0; i < x[v]; i++) l.push({ c, v, g: g.id, io: false }); } else for (let i = 0; i < g.tot; i++) l.push({ c, v: "", g: g.id, io: i >= g.tot - io }); }
    const n = l.length, R = Array.from({ length: 13 }, (_, i) => 76 + i * 9.5), t = R.reduce((a, b) => a + b, 0), p: { x: number; y: number; a: number }[] = []; let m = 0; R.forEach((q, i) => { const k = i == 12 ? n - m : Math.round((n * q) / t); m += k; for (let j = 0; j < k; j++) { const a = Math.PI * (k > 1 ? j / (k - 1) : 0.5); p.push({ x: 200 - Math.cos(a) * q, y: 200 - Math.sin(a) * q, a }); } });
    return p.sort((a, b) => a.a - b.a).map((q, i) => ({ ...q, ...l[i]! }));
  });
</script>
<svg viewBox="0 0 400 234" role="img" aria-label={voto ? `${voto.si} sì, ${voto.no} no, ${voto.ast} astenuti` : "I seggi del Parlamento europeo per gruppo"}>
  {#each posti as s}<circle cx={s.x} cy={s.y} r={s.io ? 3.4 : 3.1} fill={voto ? (s.v == "si" ? "var(--bene)" : s.v == "no" ? "var(--male)" : "transparent") : `color-mix(in srgb, ${s.c}, #fff var(--chiara))`} stroke={s.v == "ast" ? "var(--muto)" : s.io ? "var(--testo)" : "none"} stroke-width={s.io ? 2 : 1} opacity={scelto && s.g != scelto ? 0.3 : 1} />{/each}
  <text x="200" y="196" text-anchor="middle" class="num">{voto ? voto.si : scelto ? posti.filter((s) => s.g == scelto).length : posti.length}</text><text x="200" y="226" text-anchor="middle" class="sotto">{voto ? `sì, ${voto.no} no` : scelto ? GRUPPI_PE[scelto as "ppe"].nome : "seggi, i vostri sono bordati"}</text>
</svg>
<style> svg { width: 100%; display: block; margin: 0 auto; } text { fill: var(--testo); font: 750 48px var(--serie); } .sotto { font: 600 17px var(--serie); fill: var(--muto); } @media (orientation: landscape) { .sotto { font-size: 24px; } } </style>
