<script lang="ts">
  /* La scena quando un foglio non ne ha una sua: l'aula, il tavolo del governo, l'Italia di chi guida le Regioni, la rete, i conti. */
  import { MINISTERI } from "../../contenuti/paese"; import { REGIONI } from "../../contenuti/regioni"; import { allarmi } from "../scelte"; import { stato } from "../gioco.svelte"; import { colorePolo } from "../nomi"; import Emiciclo from "./Emiciclo.svelte"; import Linea from "./Linea.svelte"; import Mappa from "./Mappa.svelte"; import Rete2 from "./Rete2.svelte"; import Tavola from "./Tavola.svelte";
  let { tipo }: { tipo: string } = $props(); const S = $derived(stato()), serie = (k: "s" | "def") => S.storia.map((x) => ({ m: x.m, v: x[k] }));
</script>
{#if tipo == "aula"}<Emiciclo {S} evidenzia={S.governo.partiti} />
{:else if tipo == "tavolo"}<Tavola posti={MINISTERI.map(([a]) => S.partiti[S.ministri[a]?.partito ?? ""]?.colore ?? (S.ministri[a] ? "#77707a" : undefined))} titolo={S.governo.nome} sotto="governo" />
{:else if tipo == "voto"}<Mappa colori={Object.fromEntries(REGIONI.map((r) => [r.id, { c: colorePolo(S, S.regioni![r.id]!.polo), o: 0.9 }]))} />
{:else if tipo == "conti" && S.storia.length > 2}<Linea valori={serie("def")} nome="Deficit" unita="%" soglia={3} /><Linea valori={serie("s")} nome="Spread" />
{:else}<Rete2 id={allarmi(S)[0]?.k ?? "polar"} />{/if}
