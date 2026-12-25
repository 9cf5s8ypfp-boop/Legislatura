<script lang="ts">
  /* Un'emergenza mentre governano altri: loro hanno già scelto, tu decidi come starci. */
  import type { Momento } from "../../motore/tipi"; import { quale } from "../../motore/agenda"; import { socioMinore } from "../../motore/ruolo"; import { reagisci, reazioni, type SceltaFuori } from "../../motore/contro"; import { pesi, vicendaDi } from "../../motore/vicende"; import { apri, fai, G, prossimo, stato } from "../gioco.svelte"; import { temaDi } from "../temi"; import { conCosa } from "../parole"; import Foglio from "../parti/Foglio.svelte"; import Luogo from "../parti/Luogo.svelte"; import Pesi from "../parti/Pesi.svelte";
  let { m }: { m: Extract<Momento, { t: "fuori" }> } = $props(); const S = $derived(stato()), V = $derived(vicendaDi(S, m.id)), T = $derived(temaDi(V.nodo)), c = $derived(V.scelte[m.i]!), p = $derived(pesi({ ...c.eff, rapporti: undefined }, S)); let titolo = $state(""), scelta = $state(-1); const R = $derived(G.esito ? [] : reazioni(S, m));
  const scegli = (x: SceltaFuori) => { titolo = V.titolo; G.esito = fai((S) => reagisci(S, m, x.id, x.j), true, true); };
</script>
<Foglio tema={T.colore} sopra={socioMinore(S) ? "Il tuo governo ha deciso" : "Vista da fuori"} titolo={titolo || V.titolo} racconto={G.esito ? "" : V.testo}>
  {#snippet scena()}<Luogo nodo={V.nodo} />{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p>
  {:else}<p class="gov"><span class="muto">Il governo:</span> <b>{c.nome}.</b> {c.esito}</p><div class="pila">{#each R as x, i}<button class="scheda" class:scelto={scelta == i} aria-pressed={scelta == i} disabled={x.tipo != "libera" && !quale(S, "urgenza")} onclick={() => (scelta = i)}><span class="riga"><b class="cresce">{x.nome}</b>{#if x.tipo != "libera"}<small>{conCosa(S, "urgenza")}</small>{/if}</span><p class="poco muto">{x.cosa}</p></button>{/each}</div><h2>Che cosa muove la scelta del governo</h2><Pesi {p} />{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{:else}<button class="b primo" disabled={scelta < 0} onclick={() => scegli(R[scelta]!)}>{scelta < 0 ? "Scegli come reagire" : "Reagisci così"}</button><button class="b" onclick={() => apri({ t: "perche", id: V.nodo, titolo: V.titolo })}>Perché?</button>{/if}{/snippet}
</Foglio>
<style> .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } .gov { margin-bottom: 6px; font-size: 16px; line-height: 1.3; } h2 { margin: 12px 0 6px; } small { font-weight: 650; font-size: 15px; } </style>
