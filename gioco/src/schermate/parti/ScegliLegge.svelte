<script lang="ts">
  import { ELENCO } from "../../contenuti/leggi"; import { accordo } from "../../motore/parlamento"; import { giocaContro } from "../../motore/contro"; import { gradimento } from "../../motore/leggi";
  import { fai, stato } from "../gioco.svelte"; import Foglio from "./Foglio.svelte";
  let { chiudi }: { chiudi: () => void } = $props(); const S = $derived(stato()), io = $derived(S.partiti[S.io.partito]!);
  const lista = $derived(ELENCO.filter((L) => !L.sistema && !S.programma.includes(L.id) && !S.vigore.some((v) => v.legge == L.id)).map((L) => ({ L, a: accordo(io, L, { forza: "piena", resto: 1 }) })).filter((x) => x.a > 0.5).sort((a, b) => b.a + gradimento(b.L) - a.a - gradimento(a.L)).slice(0, 24).map((x) => x.L));
</script>
<Foglio titolo="Che cosa proponi al Paese?" {chiudi}><div class="lista">{#each lista as L}<button onclick={() => { fai((S) => giocaContro(S, "proposta", L.id)); chiudi(); }}><b>{L.nome}</b><p class="poco muto">{L.cosa}</p></button>{/each}</div></Foglio>
