<script lang="ts">
  /* Il piano quinquennale, quando lo si vuole rileggere. */
  import { annoPiano, leggePiano, LUOGHI, SOLDI } from "../../motore/riforme"; import { chiudi, num, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Avanza from "../parti/Avanza.svelte";
  const S = $derived(stato()), Q = $derived(leggePiano(S)?.quinq), manca = $derived(Q ? 12 - ((S.mese - Q.dal) % 12) : 0);
</script>
<Foglio tema={COLORI.conti} sopra={Q ? (Q.chiuso === undefined ? `Anno ${Math.min(5, annoPiano(S, Q) + 1)} di 5` : "Finito") : ""} titolo="Il piano quinquennale" {chiudi}>
  {#if Q}<p class="t">{SOLDI[Q.soldi]!.nome}: {num((SOLDI[Q.soldi]!.mld * S.conti.pil) / 2330)} miliardi l’anno. Si è partiti da qui: {LUOGHI[Q.dove].nome[0]!.toLowerCase() + LUOGHI[Q.dove].nome.slice(1)}.{Q.commissari ? " I commissari sono al lavoro." : ""}</p><Avanza {Q} fine={Q.chiuso !== undefined} />{#if Q.chiuso === undefined}<p class="poco muto t">{annoPiano(S, Q) >= 4 ? "Il bilancio finale" : "La prossima verifica"} tra {manca} {manca == 1 ? "mese" : "mesi"}.</p>{/if}{:else}<p>Il piano non è ancora partito.</p>{/if}
</Foglio>
<style> .t { margin: 10px 0; } </style>
