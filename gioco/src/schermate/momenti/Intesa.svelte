<script lang="ts">
  /* Un altro schieramento propone di presentarsi insieme: quanto si vale, chi dei vostri non vuole, e che cosa succede dopo il voto. */
  import { consiglio, proposta, rispondiIntesa } from "../../motore/intese"; import type { Momento } from "../../motore/tipi";
  import { apri, fai, G, num, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Sigla from "../parti/Sigla.svelte";
  let { m }: { m: Extract<Momento, { t: "intesa" }> } = $props();
  const S = $derived(stato()), P = $derived(G.esito ? null : proposta(S, m.con)), max = $derived(P ? Math.max(P.insieme, P.rivale) : 1), nomi = (l: { nome: string }[]) => l.map((p) => p.nome).join(", ").replace(/, ([^,]*)$/, " e $1");
  const idee = $derived(!P ? "" : P.d < 3.5 ? "Le idee sono vicine: gli elettori capiranno." : P.d < 5.2 ? "Le idee sono diverse: qualche elettore, da una parte e dall’altra, non capirà." : "Le idee sono lontane: insieme siete più forti, ma una parte dei vostri elettori non lo accetterà.");
  /* la proposta resta in testa alla coda finché non si è letto com'è andata */
  const decidi = (si: boolean) => { const x = $state.snapshot(m) as typeof m; G.esito = fai((S) => { const t = rispondiIntesa(S, x, si); S.coda.unshift(x); return t; }, true, true); };
</script>
<Foglio tema={COLORI.voto} sopra="Verso le elezioni" titolo="Un patto solo per il voto?" racconto={P ? `${P.altra.capo.leader} propone di presentarvi insieme alle elezioni.` : ""}>
  {#if !P}<p class="esito">{G.esito || "La proposta non c’è più."}</p>
  {:else}
    <div class="barre">{#each [["Voi, da soli", P.mia.voti, "var(--accento)"], ["Voi, insieme a loro", P.insieme, "var(--bene)"], ["Gli avversari più forti", P.rivale, "var(--muto)"]] as [n, v, c]}<div><div class="riga"><span class="cresce">{n}</span><b class="num">{num(+v, 1)}%</b></div><i style:width="{(+v / max) * 100}%" style:background={c}></i></div>{/each}</div>
    <p class="poco">{consiglio(S)} {idee}</p><p class="poco">Le coalizioni restano distinte. Dopo il voto ognuna decide con chi governare.</p>
    {#if P.mia.l.length > 1}<p class="poco {P.passa ? '' : 'no'}">{P.contrari.length ? `Tra i vostri ${P.contrari.length > 1 ? "sono contrari" : "è contrario"} ${nomi(P.contrari)}.` : "I tuoi alleati sono d’accordo."}{P.passa ? "" : " Con il loro no la proposta non passa."}</p>{/if}
    <h2>Con chi sareste sulla scheda</h2><div class="lista">{#each P.altra.l.slice(0, 5) as p}<button class="riga" onclick={() => apri({ t: "partito", id: p.id })}><Sigla {p} /><span class="cresce"><b>{p.nome}</b><span class="poco muto blocco">{p.leader}</span></span></button>{/each}</div>
  {/if}
  {#snippet piede()}{#if !P}<button class="b primo" onclick={prossimo}>Continua</button>{:else}<button class="b primo" onclick={() => decidi(true)}>Accetta il patto</button><button class="b" onclick={() => decidi(false)}>Rifiuta</button>{/if}{/snippet}
</Foglio>
<style> .blocco { display: block; } .barre { display: grid; gap: 12px; margin: 4px 0 14px; } i { display: block; height: 14px; border-radius: 6px; margin-top: 4px; } h2 { margin: 12px 0 4px; } .poco { margin: 8px 0; } .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } </style>
