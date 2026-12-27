<script lang="ts">
  /* Passare a guidare un altro partito: la partita continua dallo stesso mese. */
  import { cambiaPartito, partitiGuidabili, POSTI } from "../../motore/passaggio"; import { chiudi, fai, G, num, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Sigla from "../parti/Sigla.svelte";
  const S = $derived(stato()), io = $derived(S.partiti[S.io.partito]!), l = $derived(partitiGuidabili(S)); let chi = $state(""); const p = $derived(chi ? S.partiti[chi] : undefined);
  const vai = () => { const id = chi; fai((S) => cambiaPartito(S, id)); G.fogli = []; };
</script>
<Foglio tema={COLORI.partito} sopra="Oggi guidi {io.nome}" titolo="Quale partito vuoi guidare?" {chiudi}>
  <p>Il Paese resta com’è. {io.nome} va avanti da solo, e se torni lo ritrovi. Il partito nuovo si prende con i voti, i seggi e gli alleati di oggi. Rapporti, promesse e favori ripartono.</p>
  <div class="pila">{#each l as x (x.p.id)}<button class="scheda" class:scelto={chi == x.p.id} aria-pressed={chi == x.p.id} onclick={() => (chi = x.p.id)}><span class="riga"><Sigla p={x.p} /><span class="cresce"><b>{x.p.nome}</b><small class="muto">{x.p.leader}, {POSTI[x.posto]}. {x.p.camera} {x.p.camera == 1 ? "deputato" : "deputati"}</small></span><b class="num">{num(x.voti, 1)}%</b></span></button>{/each}</div>
  {#snippet piede()}<button class="b primo" disabled={!p} onclick={vai}>{p ? `Guida ${p.nome}` : "Scegli un partito"}</button>{/snippet}
</Foglio>
<style> .pila { margin-top: 12px; } .scheda { width: 100%; text-align: left; } small { display: block; font-size: 15px; line-height: 1.22; } </style>
