<script lang="ts">
  /* Una guerra comincia, ricomincia o finisce: che cosa è successo, chi l'ha voluto, dove si mette l'Italia. */
  import { GUERRE } from "../../contenuti/guerre"; import { comeLaPrendono, mosse, scegliGuerra, type Posto } from "../../motore/guerre"; import type { Momento } from "../../motore/tipi";
  import { apri, fai, G, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Corso from "../parti/Corso.svelte";
  type Mio = Extract<Momento, { t: "guerra" }>; let { m: dato }: { m: Mio } = $props();
  /* mentre la pagina si chiude il momento non è più in coda: si tiene l’ultimo */ let ultimo: Mio; const m = $derived.by((): Mio => { if (dato?.t == "guerra") ultimo = dato; return ultimo; }); const S = $derived(stato()), X = $derived(GUERRE[m.id]!), g = $derived(S.guerre![m.id]!), nomi = (l: string[]) => l.join(", ").replace(/, ([^,]*)$/, " e $1");
  const decidi = (id: Posto) => { const x = $state.snapshot(m) as typeof m; G.esito = fai((S) => scegliGuerra(S, x, id), true, true); };
</script>
<Foglio tema={COLORI.mondo} sopra={m.tipo == "fine" ? "È finita una guerra" : m.tipo == "ripresa" ? "La guerra ricomincia" : "Comincia una guerra"} titolo={X.nome} racconto={G.esito ? "" : g.testo}>
  {#snippet scena()}<Corso id={m.id} />{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p>
  {:else}
    <p><b>Perché adesso.</b> {g.perche}</p><p><b>Per l’Italia.</b> {X.italia}</p>
    <h2>{S.ruolo == "governo" ? "Che cosa fa l’Italia?" : "Che cosa chiedi al governo?"}</h2>
    <div class="pila">{#each mosse(S, m) as x}{@const l = comeLaPrendono(S, x)}{@const no = l.filter((y) => y.v < 0).map((y) => y.p.nome)}<button class="scheda" onclick={() => decidi(x.id)}><h3>{x.nome}</h3><p class="poco">{x.cosa}{#if no.length}{" "}<span class="no">Tra gli alleati non piace a {nomi(no.slice(0, 4))}.</span>{/if}</p></button>{/each}</div>
    <button class="testo-b" onclick={() => apri({ t: "guerre", id: m.id })}>Tutta la storia di questa guerra</button>
  {/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> p { margin-bottom: 10px; } h2 { margin: 14px 0 8px; } .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } </style>
