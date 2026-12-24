<script lang="ts">
  /* Chi ti ha aiutato bussa: è il prezzo dei favori. */
  import type { Momento } from "../../motore/tipi"; import { CONTO, DETTO } from "../../contenuti/favori"; import { LEGGI } from "../../contenuti/leggi"; import { debiti, rispondiConto, scelteConto, type SceltaConto } from "../../motore/agenda"; import { data } from "../../motore/partita"; import { apri, fai, num, stato } from "../gioco.svelte"; import { COLORE_AGENDA } from "../temi"; import { su } from "../parole"; import Foglio from "../parti/Foglio.svelte"; 
  let { m }: { m: Extract<Momento, { t: "conto" }> } = $props(); const S = $derived(stato()), p = $derived(S.partiti[m.chi]), d = $derived(debiti(S, m.chi)[0]), C = $derived(CONTO[m.chi as keyof typeof CONTO]); const X = $derived(p ? undefined : DETTO[m.chi as keyof typeof DETTO]); const r = (k: SceltaConto["id"]) => fai((S) => { S.coda.shift(); return rispondiConto(S, m, k); });
</script>
<Foglio tema={COLORE_AGENDA} sopra="Il conto" destra={p ? `fiducia ${num(p.fiducia)}` : `rapporto ${num(S.poteri[m.chi as keyof typeof S.poteri] ?? 0)}`} titolo="{su(p?.leader ?? X?.[0] ?? '')} {X?.[1] ? 'presentano' : 'presenta'} il conto. Paghi?">
  {#if d}<p class="t">Avevi avuto {d.per}, {data(d.dal)}. Adesso è il momento di restituire.{#if C}{" " + C.chiede}{/if}</p>{#if m.legge}<button class="testo-b" onclick={() => apri({ t: "legge", id: m.legge! })}>Guarda «{LEGGI[m.legge]!.nome}»</button>{/if}
  <div class="pila">{#each scelteConto(S, m) as c}<button class="scheda" disabled={!!c.no} onclick={() => r(c.id)}><h3>{c.nome}</h3><p class="poco">{c.no ?? c.cosa}</p></button>{/each}</div>
  {:else}<p>Il conto è già stato chiuso.</p><button class="b primo" onclick={() => fai((S) => { S.coda.shift(); })}>Continua</button>{/if}
</Foglio>
<style> .t { font-size: 17px; } h3 { margin-bottom: 4px; } .pila { margin-top: 12px; } </style>
