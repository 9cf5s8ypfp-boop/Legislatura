<script lang="ts">
  import type { Momento, Nodo } from "../../motore/tipi"; import { VOCI } from "../../contenuti/paese"; import { data } from "../../motore/partita"; import { apri, fai, prossimo, stato, vai } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; import Testo from "../parti/Testo.svelte";
  let { m }: { m: Extract<Momento, { t: "giornale" }> } = $props(); const gov = $derived(stato().ruolo == "governo");
  const rispondi = (n?: Nodo, area?: string) => { fai((S) => { S.coda.shift(); }); vai("leggi", n && n in VOCI ? "voce:" + n : (area ?? "")); };
</script>
<Foglio carta="salmone">
  <div class="testata"><b>La Rete</b><span>{data(m.mese)}</span></div>
  <div class="colonne">{#each m.numero as a, i}<article class:grande={i == 0 && a.grande}><small>{a.sezione}</small><h3>{a.titolo}</h3><p><Testo t={a.testo} max={2} /></p><div class="riga sotto">{#if a.nodo || a.perche}<button class="testo-b" onclick={() => apri({ t: "perche", id: a.nodo, testo: a.perche, titolo: a.titolo })}>Perché è successo?</button>{/if}{#if gov && ((a.nodo && a.nodo in VOCI) || a.area)}<button class="testo-b spinge" onclick={() => rispondi(a.nodo, a.area)}>Rispondi con una legge</button>{/if}</div></article>{/each}</div>
  {#snippet piede()}<div class="riga"><button class="b primo" onclick={prossimo}>Chiudi il giornale</button>{#if gov}<button class="b" onclick={() => rispondi()}>Proponi una legge</button>{/if}</div>{/snippet}
</Foglio>
<style>
  .testata { display: flex; justify-content: space-between; align-items: baseline; padding: 6px 0 8px; border-bottom: 3px double var(--testo); margin-bottom: 4px; } .testata b { font: 700 36px/1 var(--stampa); letter-spacing: -.02em; }
  article { padding: 14px 0 6px; border-bottom: 1px solid var(--riga); break-inside: avoid; } article:last-child { border: 0; } small { font-size: 14px; font-weight: 650; color: var(--accento); } h3 { font: 650 21px/1.18 var(--stampa); margin: 2px 0 6px; } .grande h3 { font-size: 31px; line-height: 1.06; letter-spacing: -.01em; } p { font: 400 18px/1.42 var(--stampa); } .sotto { flex-wrap: wrap; gap: 0 16px; }
  @media (min-width: 640px) and (orientation: landscape) { .colonne { columns: 2; column-gap: 26px; } }
</style>
