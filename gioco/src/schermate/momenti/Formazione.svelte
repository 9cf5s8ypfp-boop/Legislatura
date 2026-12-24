<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { opzioniGoverno, provaGoverno, rinuncia } from "../../motore/tempo"; import { fai, num, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte";
  let { m }: { m: Extract<Momento, { t: "formazione" }> } = $props(); const S = $derived(stato()), l = $derived(opzioniGoverno(S));
</script>
<Foglio titolo="Le consultazioni al Quirinale">
  <p>{m.motivo} {S.presidente.nome} ti chiede se hai una maggioranza.</p>{#if S.tentativi.length}<p class="poco no">Tentativi falliti: {S.tentativi.length} su 3.</p>{/if}
  <div class="pila">{#each l as o}<button class="scheda" disabled={!!o.ostacolo} onclick={() => fai((S) => provaGoverno(S, opzioniGoverno(S).find((x) => x.id == o.id)!).testo)}><h3>{o.partiti.map((p) => S.partiti[p]!.sigla).join(", ")}</h3><p class="poco num">{o.camera} deputati, {o.senato} senatori. {o.ostacolo ? "" : `Riesce al ${num(o.prob * 100)}%`}</p>{#if o.ostacolo}<p class="poco no">{o.ostacolo}</p>{/if}{#each o.motivi as x}<p class="poco att">{x}</p>{/each}</button>{:else}<p class="scheda">Nessuna maggioranza possibile con te: i numeri o le idee non lo permettono.</p>{/each}</div>
  {#snippet piede()}<button class="b" class:primo={!l.some((x) => !x.ostacolo)} onclick={() => fai((S) => { rinuncia(S); return S.coda.some((x) => x.t == "campagna") ? "Nessuno ha i numeri: si torna al voto." : `Nasce il governo ${S.governo.nome}. Tu sei all’opposizione.`; })}>Lascia l’incarico agli altri</button>{/snippet}
</Foglio>
<style> .pila { margin-top: 14px; } .scheda { width: 100%; } .scheda:disabled { opacity: .7; } </style>
