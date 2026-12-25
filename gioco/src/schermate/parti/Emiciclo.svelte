<script lang="ts">
  import { acceso } from "../nomi"; import type { Stato, Voto } from "../../motore/tipi";
  let { S, voto, ramo = "camera", evidenzia = [], conta, chiaro = false, umori, centro, sotto }: { S: Stato; conta?: Record<string, number>; chiaro?: boolean; /** come si schierano oggi i partiti su una legge */ umori?: Record<string, "si" | "forse" | "no">; centro?: string; sotto?: string; voto?: Voto; ramo?: "camera" | "senato"; evidenzia?: string[] } = $props();
  const file = (n: number, r: number) => { const R = Array.from({ length: r }, (_, i) => 82 + i * (108 / (r - 1))), t = R.reduce((a, b) => a + b, 0), p: { x: number; y: number; a: number }[] = []; let m = 0; R.forEach((q, i) => { const k = i == r - 1 ? n - m : Math.round((n * q) / t); m += k; for (let j = 0; j < k; j++) { const a = Math.PI * (k > 1 ? j / (k - 1) : 0.5); p.push({ x: 200 - Math.cos(a) * q, y: 200 - Math.sin(a) * q, a }); } }); return p.sort((x, y) => x.a - y.a); };
  /** conta: seggi ancora provvisori, durante lo spoglio */
  const quanti = (id: string) => (conta ? (conta[id] ?? 0) : S.partiti[id]![ramo]);
  const seggi = $derived.by(() => {
    const n = voto ? voto.gruppi.reduce((a, g) => a + g.si + g.no + g.ast, 0) : Object.values(S.partiti).reduce((a, p) => a + quanti(p.id), 0), r = (voto?.ramo ?? ramo) == "camera" ? 10 : 7, pos = file(n, r);
    const l: { c: string; v: "si" | "no" | "ast" | ""; id: string }[] = [], ord = (id: string) => { const p = S.partiti[id]; return p ? p.pos.e * 0.6 + p.pos.s : 0; };
    if (voto) for (const g of [...voto.gruppi].sort((a, b) => ord(a.id) - ord(b.id))) { const c = S.partiti[g.id]?.colore ?? "#888"; for (const v of ["si", "no", "ast"] as const) for (let i = 0; i < g[v]; i++) l.push({ c, v, id: g.id }); }
    else for (const p of Object.values(S.partiti).sort((a, b) => ord(a.id) - ord(b.id))) for (let i = 0; i < quanti(p.id); i++) l.push({ c: p.colore, v: "", id: p.id });
    return pos.map((p, i) => ({ ...p, ...l[i]! }));
  });
  const raggio = $derived((voto?.ramo ?? ramo) == "camera" ? 4.1 : 5.6);
</script>
<svg viewBox="0 0 400 234" role="img" aria-label={voto ? `${voto.si} sì, ${voto.no} no, ${voto.ast} astenuti` : "I seggi per partito"}>
  {#each seggi as s}
    <circle cx={s.x} cy={s.y} r={raggio} fill={voto ? (s.v == "si" ? "var(--bene)" : s.v == "no" ? "var(--male)" : "transparent") : umori ? (umori[s.id] == "si" ? "var(--testo)" : umori[s.id] == "forse" ? "#d9a429" : "var(--incavo)") : `color-mix(in srgb, ${chiaro ? s.c : acceso(s.c)}, #fff var(--chiara))`} stroke={s.v == "ast" ? "var(--muto)" : "none"} opacity={evidenzia.length && !evidenzia.includes(s.id) ? 0.34 : 1} />
  {/each}
  <text x="200" y="198" text-anchor="middle" class="num">{centro ?? (voto ? voto.si : seggi.filter((s) => evidenzia.includes(s.id)).length)}</text>
  <text x="200" y="228" text-anchor="middle" class="sotto">{sotto ?? (voto ? `servivano ${voto.serve}` : `servono ${ramo == "camera" ? 201 : 103}`)}</text>
</svg>
<style>
  svg { width: 100%; display: block; margin: 0 auto; }
  text { fill: var(--testo); font: 750 52px var(--serie); } .sotto { font: 600 18px var(--serie); fill: var(--muto); }
  @media (orientation: landscape) { text { font-size: 60px; } .sotto { font-size: 27px; } }
</style>
