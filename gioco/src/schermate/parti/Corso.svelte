<script lang="ts">
  /* Il corso di una guerra: una striscia di mesi, colorata secondo la fase. */
  import { FASI, GUERRE, type Fase } from "../../contenuti/guerre"; import { data } from "../../motore/partita"; import { stato } from "../gioco.svelte";
  let { id }: { id: string } = $props(); const S = $derived(stato()), g = $derived(S.guerre![id]!);
  const TINTA: Record<Fase, string> = { calma: "var(--incavo)", crisi: "var(--forse)", guerra: "var(--male)", stallo: "color-mix(in srgb, var(--male) 55%, var(--fondo))", tregua: "color-mix(in srgb, var(--bene) 45%, var(--fondo))", trattativa: "color-mix(in srgb, var(--bene) 72%, var(--fondo))", accordo: "var(--bene)" };
  /* si parte dall'inizio della partita, o dalla fase più vecchia che si ricorda */
  const via = $derived(Math.max(-8, S.mese - 60)), tratti = $derived.by(() => { const l = [{ f: g.fase, dal: g.dal }, ...(g.prima ?? [])].reverse(); return l.map((x, i) => ({ f: x.f, a: Math.max(x.dal, via), b: Math.max(l[i + 1]?.dal ?? S.mese + 1, via) })).filter((x) => x.b > x.a); }), da = $derived(Math.min(via, tratti[0]?.a ?? via)), tot = $derived(Math.max(1, S.mese + 1 - da)), usate = $derived([...new Set(tratti.map((x) => x.f))]);
</script>
<figure aria-label="Il corso della guerra: {GUERRE[id]!.nome}">
  <p class="ora"><i style:background={TINTA[g.fase]}></i><b>{FASI[g.fase].nome}</b> <span class="muto">{g.dal > -8 ? "da " + data(g.dal) : "da prima delle elezioni"}</span></p>
  <div class="striscia">{#each tratti as x}<span style:flex-grow={x.b - x.a} style:background={TINTA[x.f]} title={FASI[x.f].nome}></span>{/each}</div>
  <div class="riga poco muto"><span class="cresce">{data(S.mese + 1 - tot)}</span><span>oggi</span></div>
  {#if usate.length > 1}<p class="poco legenda">{#each usate as f}<span><i style:background={TINTA[f]}></i>{FASI[f].nome}</span>{/each}</p>{/if}
</figure>
<style> figure { margin: 0 0 12px; } .ora { font-size: 18px; margin-bottom: 8px; } .striscia { display: flex; gap: 2px; height: 22px; border-radius: 6px; overflow: hidden; margin-bottom: 4px; } .striscia span { min-width: 3px; } i { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 6px; } .legenda { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 6px; } </style>
