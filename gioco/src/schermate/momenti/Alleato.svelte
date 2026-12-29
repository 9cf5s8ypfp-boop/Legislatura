<script lang="ts">
  /* Da alleato di governo: la manovra e la verifica. Si chiede una cosa sola. */
  import type { Momento } from "../../motore/tipi"; import { chiediAlleato, pretese } from "../../motore/alleato"; import { inParole } from "../../motore/riforme"; import { quantoConti } from "../../motore/peso-alleato"; import { fai, G, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte";
  type Mio = Extract<Momento, { t: "alleato" }>; let { m: dato }: { m: Mio } = $props();
  /* mentre la pagina si chiude il momento non è più in coda: si tiene l’ultimo */ let ultimo: Mio; const m = $derived.by((): Mio => { if (dato?.t == "alleato") ultimo = dato; return ultimo; }); const S = $derived(stato()), l = $derived(pretese(S, m.tipo));
  const chiedi = (id: string) => { const y = $state.snapshot(m) as Mio; G.esito = fai((S) => { const t = chiediAlleato(S, y.tipo, id); S.coda[0] = y; return t; }, true, true); };
</script>
<Foglio tema={m.tipo == "manovra" ? COLORI.conti : COLORI.governo} beige={m.tipo != "manovra"} sopra="Governo {S.governo.nome}" titolo={m.tipo == "manovra" ? "Che cosa chiedete nella manovra?" : "Verifica di governo"} racconto={G.esito ? "" : m.tipo == "manovra" ? `${S.ministri.conti?.nome ?? "L’Economia"} sta chiudendo i conti dell’anno prossimo e ascolta gli alleati.` : `Avete chiesto di riaprire l’accordo. ${S.governo.premier} vi riceve: potete ottenere una cosa.`}>
  {#if G.esito}<p class="esito">{G.esito}</p>{:else}<p class="poco t">{quantoConti(S)}. Decide {S.governo.premier}, e ogni richiesta lascia il segno.</p><div class="pila">{#each l as x (x.id)}<button class="scheda" onclick={() => chiedi(x.id)}><h3>{x.nome}</h3><p class="poco">{x.cosa}{#if x.prob < 1}{" "}Un sì è {inParole(x.prob)}.{/if}</p></button>{:else}<p>Non c’è niente da chiedere, adesso.</p>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito || !l.length}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> .t { margin-bottom: 10px; } .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } </style>
