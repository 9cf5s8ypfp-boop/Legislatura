<script lang="ts">
  /* I programmi dei due schieramenti al voto di maggio 2027: che cosa è scritto, che cosa è stato detto, che cosa si deduce. */
  import { LEGGI } from "../../contenuti/leggi"; import { PROGRAMMI, type Base } from "../../contenuti/programmi"; import { apri, chiudi, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import { untrack } from "svelte"; import Foglio from "../parti/Foglio.svelte";
  let { v = "cl" }: { v?: "cl" | "cd" } = $props(); const S = $derived(stato()); let quale = $state(untrack(() => v)); const P = $derived(PROGRAMMI[quale]);
  const NOMI: Record<Base, [string, string]> = { scritto: ["Scritto", "In un accordo o in un documento, secondo la stampa."], dichiarato: ["Dichiarato", "Detto da chi guida un partito o il governo, o chiesto nella manovra."], dedotto: ["Dedotto", "Nessun testo comune lo dice: si ricava dalle posizioni dei partiti."] }, basi = $derived((["scritto", "dichiarato", "dedotto"] as Base[]).filter((b) => P.impegni.some((x) => x.base == b)));
</script>
<Foglio tema={COLORI.governo} beige piatta sopra="Voto di maggio 2027" titolo="I due programmi" {chiudi}>
  {#snippet linguette()}{#each ["cl", "cd"] as const as k}<button aria-pressed={quale == k} onclick={() => (quale = k)}>{PROGRAMMI[k].nome}</button>{/each}{/snippet}
  <p>{P.breve}</p>
  {#each basi as b}<h2>{NOMI[b][0]}</h2><p class="poco muto t">{NOMI[b][1]}</p><div class="lista">{#each P.impegni.filter((x) => x.base == b) as x (x.legge)}<div class="r"><button onclick={() => apri({ t: "legge", id: x.legge })}><b>{LEGGI[x.legge]!.nome}</b></button><p class="poco">{x.cosa}</p><p class="poco muto">{x.di != "comune" && S.partiti[x.di] ? `${S.partiti[x.di]!.nome}. ` : ""}<a href={x.fonte.url} target="_blank" rel="noreferrer">{x.fonte.nome}</a></p></div>{/each}</div>{/each}
  <h2>Dove non vanno d’accordo</h2><ul>{#each P.aperto as x}<li>{x}</li>{/each}</ul>
  <p class="poco muto t">I fatti sono di fine dicembre 2026. Le primarie di aprile e il voto di maggio sono un’invenzione del gioco.</p>
</Foglio>
<style> a { color: inherit; } h2 { margin: 18px 0 2px; } .t { margin: 2px 0 8px; } .r { padding: 10px 14px; } .r button { min-height: 36px; text-align: left; } ul { padding-left: 20px; } li { margin: 6px 0; } </style>
