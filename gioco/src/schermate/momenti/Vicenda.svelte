<script lang="ts">
  import type { Momento, Nodo } from "../../motore/tipi"; import { alleatiSu, pesi, rispondi, vera, vicendaDi } from "../../motore/vicende"; import { NODI } from "../../motore/rete"; import { data } from "../../motore/partita"; import { apri, fai, G, prossimo, stato } from "../gioco.svelte"; import { temaDi } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Luogo from "../parti/Luogo.svelte"; import Testo from "../parti/Testo.svelte";
  let { m }: { m: Extract<Momento, { t: "vicenda" }> } = $props(); const S = $derived(stato()), V = $derived(vicendaDi(S, m.id)), T = $derived(temaDi(V.nodo)); let titolo = $state("");
  const scegli = (i: number) => { titolo = V.titolo; const r = fai((S) => rispondi(S, m.id, i)); if (stato().coda[1]?.t == "spoglio") prossimo(); else G.esito = r.esito; };
  const prima = $derived(V.dopo ? S.scelte?.[V.dopo] : undefined);
</script>
<Foglio tema={T.colore} sopra={V.storia ? `${V.storia}, parte ${V.puntata}` : T.nome} titolo={titolo || V.titolo}>
  {#snippet scena()}<Luogo nodo={V.nodo} />{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p><p class="muto">Gli effetti entrano nella rete e continueranno per mesi.</p>
  {:else}{#if prima}<p class="muto nota">A {data(prima.mese)} avevi scelto: {prima.nome[0]!.toLowerCase() + prima.nome.slice(1)}.</p>{/if}<p class="testo"><Testo t={V.testo} /></p><button class="testo-b" onclick={() => apri({ t: "perche", id: V.nodo, titolo: V.titolo })}>Perché è successo?</button>
    <div class="pila">{#each V.scelte as c, i}{@const p = pesi(c.eff)}<button class="scheda" onclick={() => scegli(i)}><h3>{c.nome}</h3>{#if p.piu.length}<span class="poco si">{p.piu.join(", ")}</span>{/if}{#if p.meno.length}<span class="poco no">{p.meno.join(", ")}</span>{/if}{#if c.prova}<span class="poco {vera(S, c.prova) ? 'si' : 'att'}">{vera(S, c.prova) ? "Può riuscire" : "Rischia di fallire"}: dipende da {c.prova.k == "leadership" ? "la tua guida" : (NODI[c.prova.k as Nodo]?.nome.toLowerCase() ?? "le garanzie democratiche")}</span>{/if}{#each alleatiSu(S, c) as a}<span class="poco"><i class="punto" style:background={a.p.colore}></i> {a.p.nome} {a.v > 0 ? "approva" : a.v < -2 ? "è furioso" : "è contrario"}</span>{/each}</button>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> .testo { font-size: 17px; } .nota { margin-bottom: 8px; } .esito { font-size: 21px; line-height: 1.35; font-weight: 600; margin-bottom: 14px; } .scheda { display: grid !important; gap: 3px; } .pila { margin-top: 4px; gap: 10px; } .punto { width: 10px; height: 10px; } </style>
