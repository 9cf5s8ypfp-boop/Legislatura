<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { alleatiSu, pesi, rispondi, vera, vicendaDi } from "../../motore/vicende"; import { NODI } from "../../motore/rete"; import type { Nodo } from "../../motore/tipi"; import { fai, G, prossimo, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; import Perche from "../parti/Perche.svelte";
  let { m }: { m: Extract<Momento, { t: "vicenda" }> } = $props(); const S = $derived(stato()), V = $derived(vicendaDi(S, m.id)); let titolo = $state("");
  const scegli = (i: number) => { titolo = V.titolo; const r = fai((S) => rispondi(S, m.id, i)); if (stato().coda[1]?.t == "spoglio") prossimo(); else G.esito = r.esito; };
</script>
<Foglio titolo={titolo || V.titolo}>
  {#if G.esito}<p class="esito">{G.esito}</p><p class="muto poco">Gli effetti entrano nella rete e continueranno per mesi.</p>
  {:else}<p class="testo">{V.testo}</p><Perche nodo={V.nodo} />
    <div class="pila">{#each V.scelte as c, i}{@const p = pesi(c.eff)}<button class="scheda scelta" onclick={() => scegli(i)}><h3>{c.nome}</h3>{#if p.piu.length}<span class="poco si">{p.piu.join(", ")}</span>{/if}{#if p.meno.length}<span class="poco no">{p.meno.join(", ")}</span>{/if}{#if c.prova}<span class="poco {vera(S, c.prova) ? 'si' : 'att'}">{vera(S, c.prova) ? "Può riuscire" : "Rischia di fallire"}: dipende da {c.prova.k == "leadership" ? "la tua guida" : NODI[c.prova.k as Nodo].nome.toLowerCase()}</span>{/if}{#each alleatiSu(S, c) as a}<span class="poco"><i class="punto" style:background={a.p.colore}></i> {a.p.nome} {a.v > 0 ? "approva" : a.v < -2 ? "è furioso" : "è contrario"}</span>{/each}</button>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{:else}<p class="poco muto">Nessuna risposta è gratis. In verde ciò che guadagni, in rosso ciò che paghi.</p>{/if}{/snippet}
</Foglio>
<style> .testo { font-size: 17px; } .esito { font-size: 19px; line-height: 1.4; margin-bottom: 14px; } .scelta { display: grid; gap: 4px; width: 100%; } .punto { display: inline-block; width: 9px; height: 9px; } </style>
