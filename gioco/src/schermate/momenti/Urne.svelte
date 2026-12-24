<script lang="ts">
  /* Un Paese importante ha votato: si guarda lo spoglio, poi si decide se farsi avanti. */
  import type { Momento } from "../../motore/tipi"; import { PAESI } from "../../contenuti/paesi"; import { URNE } from "../../contenuti/urne"; import { saluta, saluti, type Saluto } from "../../motore/estere"; import { apri, fai, G, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Comandi from "../parti/Comandi.svelte"; import Scrutinio from "../parti/Scrutinio.svelte"; import { regia } from "../parti/regia.svelte"; import { untrack } from "svelte";
  let { m }: { m: Extract<Momento, { t: "urne" }> } = $props(); const P = 11, r = untrack(() => m.r), R = regia(r.turni.length * P, 380), S = $derived(stato()), U = URNE[r.id]!;
  const scegli = (s: Saluto) => { const e = fai((S) => saluta(S, r, s), true, true); if (e) G.esito = e; else prossimo(); };
</script>
<Foglio tema={COLORI.voto} sopra={r.anticipato ? "Voto anticipato" : "Si vota all’estero"} solo titolo={`${PAESI[r.id]!.nome} al voto`}>
  {#snippet scena()}<div class="paese"><h2>{PAESI[r.id]!.nome}</h2><p>{U.come}</p><p class="muto">{PAESI[r.id]!.cosa}</p></div>{/snippet}
  {#if G.esito}<p class="fatto">{G.esito}</p>
  {:else}<Scrutinio {r} i={R.i} passi={P} /><button class="testo-b" onclick={() => apri({ t: "estero", id: r.id })}>Come si vota lì</button>
    {#if R.fine && !r.stallo}<h2>E tu?</h2><div class="pila">{#each saluti(S, r) as x}<button class="scheda" onclick={() => scegli(x.id)}><b>{x.nome}</b><p class="poco">{x.cosa}</p></button>{/each}</div>{/if}{/if}
  {#snippet piede()}{#if G.esito || (R.fine && r.stallo)}<button class="b primo" onclick={prossimo}>Continua</button>{:else if !R.fine}<Comandi r={R} />{/if}{/snippet}
</Foglio>
<style> .paese { margin: auto 0; padding: 4px; display: grid; gap: 10px; } .paese h2 { font-size: 34px; margin: 0; } .fatto { font-size: 21px; line-height: 1.35; font-weight: 600; } h2 { margin: 18px 0 10px; } .pila { gap: 10px; } .scheda p { margin-top: 4px; } </style>
