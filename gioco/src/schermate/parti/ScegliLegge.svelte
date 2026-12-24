<script lang="ts">
  import { LEGGI, ELENCO } from "../../contenuti/leggi"; import { accordo } from "../../motore/parlamento"; import { giocaMossa } from "../../motore/politica"; import { gradimento } from "../../motore/leggi";
  import { fai, stato } from "../gioco.svelte"; import Foglio from "./Foglio.svelte";
  let { tipo, chiudi }: { tipo: "proposta" | "firme"; chiudi: () => void } = $props(); const S = $derived(stato()), io = $derived(S.partiti[S.io.partito]!);
  const lista = $derived(tipo == "firme" ? S.vigore.filter((v) => v.autore == "governo" && !LEGGI[v.legge]!.costituzionale && LEGGI[v.legge]!.area != "conti").map((v) => LEGGI[v.legge]!).sort((a, b) => gradimento(a) - gradimento(b)) : ELENCO.filter((L) => !L.sistema && !S.programma.includes(L.id) && !S.vigore.some((v) => v.legge == L.id)).map((L) => ({ L, a: accordo(io, L, { forza: "piena", resto: 1 }) })).filter((x) => x.a > 0.5).sort((a, b) => b.a + gradimento(b.L) - a.a - gradimento(a.L)).slice(0, 24).map((x) => x.L));
</script>
<Foglio titolo={tipo == "firme" ? "Quale legge vuoi cancellare?" : "Che cosa proponi al Paese?"} {chiudi}><div class="lista">{#each lista as L}<button onclick={() => { fai((S) => giocaMossa(S, tipo, L.id)); chiudi(); }}><b>{L.nome}</b><p class="poco muto">{L.cosa}</p></button>{/each}</div></Foglio>
