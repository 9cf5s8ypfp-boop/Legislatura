<script lang="ts">
  /* Un'emergenza mentre governano altri: loro hanno già scelto, tu decidi come starci. */
  import type { Momento } from "../../motore/tipi"; import { quale } from "../../motore/agenda"; import { reagisci, reazioni, type SceltaFuori } from "../../motore/contro"; import { pesi, vicendaDi } from "../../motore/vicende"; import { apri, fai, G, prossimo, stato } from "../gioco.svelte"; import { temaDi } from "../temi"; import { conCosa } from "../parole"; import Foglio from "../parti/Foglio.svelte"; import Luogo from "../parti/Luogo.svelte"; import Testo from "../parti/Testo.svelte";
  let { m }: { m: Extract<Momento, { t: "fuori" }> } = $props(); const S = $derived(stato()), V = $derived(vicendaDi(S, m.id)), T = $derived(temaDi(V.nodo)), c = $derived(V.scelte[m.i]!), p = $derived(pesi({ ...c.eff, rapporti: undefined }, S)); let titolo = $state("");
  const scegli = (x: SceltaFuori) => { titolo = V.titolo; G.esito = fai((S) => reagisci(S, m, x.id, x.j), true, true); };
</script>
<Foglio tema={T.colore} sopra="Vista da fuori" titolo={titolo || V.titolo}>
  {#snippet scena()}<Luogo nodo={V.nodo} />{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p>
  {:else}<p class="testo"><Testo t={V.testo} /></p><div class="scheda gov"><p class="poco muto">Che cosa ha fatto il governo {S.governo.nome}</p><p><b>{c.nome}.</b> {c.esito}</p>{#if p.piu.length}<p class="poco si">{p.piu.join(", ")}</p>{/if}{#if p.meno.length}<p class="poco no">{p.meno.join(", ")}</p>{/if}</div><button class="testo-b" onclick={() => apri({ t: "perche", id: V.nodo, titolo: V.titolo })}>Perché è successo?</button>
    <h2>E tu?</h2><div class="pila">{#each reazioni(S, m) as x}<button class="scheda" disabled={x.tipo != "libera" && !quale(S, "urgenza")} onclick={() => scegli(x)}><span class="riga"><b class="cresce">{x.nome}</b></span><p class="poco">{x.cosa}</p>{#if x.tipo != "libera"}<p class="poco muto">{conCosa(S, "urgenza")}</p>{/if}</button>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> .testo { font-size: 17px; margin-bottom: 12px; } .esito { font-size: 21px; line-height: 1.35; font-weight: 600; } .gov { display: grid; gap: 4px; } h2 { margin: 8px 0 10px; } .pila { gap: 10px; } </style>
