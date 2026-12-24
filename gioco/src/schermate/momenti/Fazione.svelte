<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { rispondiFazione, scelteFazione, tuoPeso, umoreFazione } from "../../motore/fazioni"; import { apri, fai, G, num, prossimo, segno, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Quadro from "../parti/Quadro.svelte";
  let { m }: { m: Extract<Momento, { t: "fazione" }> } = $props(); const S = $derived(stato()), f = $derived(S.fazioni?.find((x) => x.nome == m.nome)), l = $derived(scelteFazione(S, m)), io = $derived(S.partiti[S.io.partito]!); let capo = $state("");
  const titolo = $derived(!f ? "La corrente non c’è più" : m.tipo == "richiesta" ? `${f.capo} chiede una cosa sola` : m.tipo == "attacco" ? `${f.capo} ti attacca in un’intervista` : `${f.capo} è pronto a lasciare il partito`);
  const scegli = (i: number) => { capo = titolo; const r = fai((S) => rispondiFazione(S, m, i)); if (r) G.esito = r; else prossimo(); };
</script>
<Foglio tema={COLORI.partito} sopra="{io.nome}, corrente «{m.nome}»" titolo={G.esito ? capo : titolo}>
  {#snippet scena()}{#if f}<div class="motivi"><p class="muto poco">Umore della corrente</p><b class="num grande {f.umore < 35 ? 'no' : ''}">{num(f.umore)}</b><div class="barra"><i style:width="{f.umore}%"></i></div><div class="lista">{#each umoreFazione(S, f).motivi.slice(0, 4) as x}<div class="riga poco"><span class="cresce">{x.testo}</span><b class="num {x.v > 0 ? 'si' : 'no'}">{segno(x.v)}</b></div>{/each}</div></div>{:else}<Quadro tipo="aula" />{/if}{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p>{:else if f}
    <p class="t">{f.cosa[0]!.toUpperCase() + f.cosa.slice(1)}{f.cosa.match(/[.!?]$/) ? "" : "."} Pesa il {num(f.peso)}% del partito, tu controlli il {num(tuoPeso(S))}%.</p>
    {#if m.legge}<button class="testo-b" onclick={() => apri({ t: "legge", id: m.legge! })}>Guarda la legge che chiede</button>{/if}
    <div class="pila">{#each l as x, i}<button class="scheda" disabled={!!x.no} onclick={() => scegli(i)}><h3>{x.nome}</h3><p class="poco">{x.no ?? x.cosa}</p></button>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito || !f}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> .t { font-size: 17px; margin-bottom: 12px; } .esito { font-size: 21px; line-height: 1.35; font-weight: 600; } .pila { margin-top: 14px; } </style>
