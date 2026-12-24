<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { blocchi, SISTEMI } from "../../motore/elezioni"; import { data } from "../../motore/partita"; import { num, prossimo, segno, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; import Emiciclo from "../parti/Emiciclo.svelte";
  let { m }: { m: Extract<Momento, { t: "elezioni" }> } = $props(); const S = $derived(stato()), r = $derived(m.r), b = $derived(blocchi(S, r.voti)), mio = $derived(b.find((x) => x.partiti.includes(S.io.partito))!), segg = $derived(mio.partiti.reduce((a, p) => a + (r.camera[p] ?? 0), 0));
</script>
<Foglio titolo="Elezioni, {data(r.mese)}">
  <Emiciclo {S} evidenzia={mio.partiti} /><p class="frase">{segg >= 201 ? "Avete vinto: la maggioranza è vostra." : b[0] == mio ? "Siete primi, ma senza maggioranza." : "Avete perso. Ora si decide che cosa fare di questa sconfitta."}</p>
  <p class="poco muto num">Affluenza {num(r.affluenza, 1)}%. Sistema: {SISTEMI[r.sistema]!.nome.toLowerCase()}.</p>
  <table class="num"><thead><tr><th>Lista</th><th>Voti</th><th>Camera</th><th>Prima</th></tr></thead><tbody>{#each Object.entries(r.voti).filter(([k, v]) => v > 0.6 && S.partiti[k]).sort((x, y) => y[1] - x[1]) as [k, v]}<tr><td><i class="punto" style:background={S.partiti[k]!.colore}></i>{S.partiti[k]!.nome}</td><td>{num(v, 1)}%</td><td>{r.camera[k] ?? 0}</td><td class={(r.camera[k] ?? 0) >= (r.prima[k] ?? 0) ? "si" : "no"}>{segno((r.camera[k] ?? 0) - (r.prima[k] ?? 0)) || "="}</td></tr>{/each}</tbody></table>
  {#snippet piede()}<button class="b primo" onclick={prossimo}>Continua</button>{/snippet}
</Foglio>
<style> .frase { font-size: 19px; font-weight: 650; text-align: center; margin: 8px 0; } .poco { text-align: center; margin-bottom: 12px; } table { width: 100%; border-collapse: collapse; } th { font-size: 13px; color: var(--muto); font-weight: 550; } th, td { padding: 9px 0 9px 8px; border-bottom: 1px solid var(--riga); text-align: right; } th:first-child, td:first-child { text-align: left; padding-left: 0; } .punto { display: inline-block; width: 10px; height: 10px; margin-right: 8px; } </style>
