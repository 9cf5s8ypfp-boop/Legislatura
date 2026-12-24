<script lang="ts">
  import { classificaPoteri, influenze, legame, NODI, ORDINE, scarto, tuttiLegami, valore, vivo, chiave } from "../motore/rete"; import { POTERI } from "../contenuti/paese"; import type { Nodo } from "../motore/tipi";
  import { apri, num, stato } from "./gioco.svelte";
  const S = $derived(stato()); let fam = $state("tutto");
  const F: [string, string][] = [["tutto", "Adesso"], ["paese", "Paese"], ["corrente", "Correnti"], ["potere", "Poteri"], ["mondo", "Mondo"]];
  /* Solo i nodi che contano adesso: tesi e influenti. Così la mappa resta leggibile e leggera. */
  const nodi = $derived.by(() => { const f = influenze(S), l = ORDINE.filter((k) => (fam == "tutto" ? NODI[k].famiglia != "gruppo" : NODI[k].famiglia == fam)).map((k) => ({ k, w: (Math.abs(scarto(S, k)) + 3) * (0.35 + f[k]) })).sort((a, b) => b.w - a.w).slice(0, 10); const m = Math.max(...l.map((x) => f[x.k])); return l.map((x, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / l.length; return { k: x.k, x: 180 + Math.cos(a) * 122, y: 178 + Math.sin(a) * 138, r: 9 + (f[x.k] / m) * 14, v: scarto(S, x.k) * (NODI[x.k].bene || 1) }; }); });
  const fili = $derived.by(() => { const p = Object.fromEntries(nodi.map((n) => [n.k, n])); return tuttiLegami(S).filter((l) => p[l.da] && p[l.a]).map((l) => ({ l, A: p[l.da]!, B: p[l.a]!, w: Math.abs(scarto(S, l.da) * l.forza * vivo(S, l)) })).sort((a, b) => b.w - a.w).slice(0, 18); });
  const curva = (A: { x: number; y: number }, B: { x: number; y: number }) => `M${A.x} ${A.y}Q${180 + ((A.x + B.x) / 2 - 180) * 0.35} ${178 + ((A.y + B.y) / 2 - 178) * 0.35} ${B.x} ${B.y}`;
  const poteri = $derived(classificaPoteri(S)); const parole = (t: string) => { const w = t.split(" "); if (w.length < 2 || t.length < 11) return [t]; const m = Math.ceil(w.length / 2); return [w.slice(0, m).join(" "), w.slice(m).join(" ")]; };
  const cambi = $derived(tuttiLegami(S).map((l) => ({ l, v: S.vivi[chiave(l)] ?? 1, nuovo: S.accesi.includes(chiave(l)) })).filter((x) => x.nuovo || x.v > 1.3 || x.v < 0.62).sort((a, b) => +b.nuovo - +a.nuovo || Math.abs(b.v - 1) - Math.abs(a.v - 1)).slice(0, 8)); void legame;
</script>
<h1>La rete</h1><p class="muto intro">Nessun centro: ogni cosa ne muove altre. Più un cerchio è grande, più riesce a spostare il resto. Tocca un nodo per vedere che cosa lo spinge.</p>
<div class="scorri">{#each F as [k, n]}<button class="etich" aria-pressed={fam == k} onclick={() => (fam = k)}>{n}</button>{/each}</div>
<div class="due">
  <svg viewBox="0 0 360 372" role="group" aria-label="Mappa dei nodi più importanti">
    {#each fili as f (chiave(f.l))}<path d={curva(f.A, f.B)} class:vivo={f.w > 1.2} stroke={f.l.forza > 0 ? "var(--granata)" : "var(--rame)"} stroke-width={1 + Math.min(4, f.w * 0.7)} opacity={0.25 + Math.min(0.6, f.w * 0.16)} />{/each}
    {#each nodi as n (n.k)}<g role="button" tabindex="0" aria-label="{NODI[n.k].nome}, {num(valore(S, n.k))}" onclick={() => apri({ t: "nodo", id: n.k })} onkeydown={(e) => (e.key == "Enter" || e.key == " ") && apri({ t: "nodo", id: n.k })}><circle cx={n.x} cy={n.y} r="24" fill="transparent" /><circle cx={n.x} cy={n.y} r={n.r} fill={NODI[n.k].bene == 0 ? "var(--muto)" : n.v < -3 ? "var(--rosso)" : n.v > 3 ? "var(--rame)" : "var(--ocra)"} stroke="var(--fondo)" stroke-width="3" />{#each parole(NODI[n.k].nome) as t, i}<text x={n.x} y={n.y + n.r + 13 + i * 13} text-anchor="middle">{t}</text>{/each}</g>{/each}
  </svg>
  <div class="pila larga">
    <p class="poco leg"><span><i style:background="var(--granata)"></i>si muovono insieme</span><span><i style:background="var(--rame)"></i>uno sale, l’altro scende</span></p>
    <section class="pila stretta"><h2>I centri di potere</h2><p class="poco muto">La forza dipende da quanti altri nodi riescono a muovere oggi. Il rapporto con te cambia con le tue scelte.</p><div class="lista">{#each poteri as p}<button onclick={() => apri({ t: "nodo", id: p.k })}><div class="riga"><b class="cresce">{POTERI[p.k].nome}</b><span class="poco num {p.rapporto < 34 ? 'no' : p.rapporto > 56 ? 'si' : ''}">{p.rapporto < 34 ? "contro di te" : p.rapporto > 56 ? "vicino" : "guardingo"}, {num(p.rapporto)}</span></div><div class="barra"><i style:width="{p.forza}%"></i></div></button>{/each}</div></section>
    {#if cambi.length}<section class="pila stretta"><h2>Legami che stanno cambiando</h2><div class="lista">{#each cambi as c}<div><b>{NODI[c.l.da].nome} e {NODI[c.l.a].nome.toLowerCase()}</b><p class="poco"><span class={c.v < 1 ? "muto" : "att"}>{c.nuovo ? "Nuovo." : c.v > 1 ? "Più forte." : "Si allenta."}</span> {c.l.perche}</p></div>{/each}</div></section>{/if}
  </div>
</div>
<style>
  .intro { margin: 6px 0 14px; } .due { margin-top: 8px; } svg { width: 100%; max-width: 520px; margin: 0 auto; display: block; touch-action: pan-y; } path { fill: none; stroke-linecap: round; } path.vivo { stroke-dasharray: 7 6; animation: corre 1.6s linear infinite; } @keyframes corre { to { stroke-dashoffset: -26; } } g { cursor: pointer; outline-offset: -2px; } text { font: 600 12.5px var(--serie); font-stretch: 82%; fill: var(--testo); paint-order: stroke; stroke: var(--fondo); stroke-width: 4px; stroke-linejoin: round; }
  .leg { display: flex; flex-wrap: wrap; gap: 4px 18px; } .leg i { display: inline-block; width: 22px; height: 4px; border-radius: 2px; margin-right: 7px; vertical-align: middle; }
</style>
