<script lang="ts">
  /* Il governo degli altri risponde alla crisi: che cosa propone, chi paga, e voi da che parte state. */
  import { LEGGI } from "../../contenuti/leggi"; import { GRUPPI } from "../../contenuti/paese"; import { chiPaga, contaPiano, misure, NOMI_PIANO, rispondiPiano, scelteRisposta, type Risposta } from "../../motore/piano"; import { nelGoverno } from "../../motore/ruolo"; import type { Gruppo } from "../../motore/tipi";
  import { apri, fai, G, num, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte";
  const S = $derived(stato()), P = $derived(S.governo.piano), N = $derived(NOMI_PIANO[P?.tipo ?? "crescita"]), conto = $derived(P ? (Object.entries(chiPaga(S, P)) as [Gruppo, number][]).sort((a, b) => a[1] - b[1]) : []), pagano = $derived(conto.filter(([, v]) => v < -0.4).slice(0, 3)), respirano = $derived(conto.filter(([, v]) => v > 0.4).slice(-2).reverse()), voti = $derived(P ? contaPiano(S, P, nelGoverno(S) ? "appoggia" : "astieniti") : undefined);
  let scelta = $state<Risposta | "">(""), titolo = $state("");
  const nomi = (l: [Gruppo, number][]) => l.map(([g]) => GRUPPI[g].nome.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " e $1");
  /* il decreto resta in testa alla coda finché non si è letto com'è andata */
  const decidi = () => { titolo = N.decreto; const s = scelta as Risposta; G.esito = fai((S) => { const t = rispondiPiano(S, s); S.coda.unshift({ t: "piano" }); return t; }, true, true); };
</script>
<Foglio tema={COLORI.conti} sopra={nelGoverno(S) ? "Il tuo governo chiede i voti" : `Governo ${S.governo.nome}`} titolo={titolo || N.decreto} racconto={G.esito || !P ? "" : `Il Pil è al ${num(S.conti.crescita, 1)}% e lo spread a ${num(S.conti.spread)}. ${S.governo.premier} presenta un ${N.nome.toLowerCase()} per ${N.scopo}.`}>
  {#if G.esito || !P}<p class="esito">{G.esito || "Il decreto non c’è più."}</p>
  {:else}
    <h2>Che cosa c’è nel decreto</h2><ul>{#each misure(S, P).slice(0, 5) as x}<li>{x.t}</li>{/each}</ul>
    <p class="poco">{#if pagano.length}<b>Pagano di più:</b> {nomi(pagano)}.{" "}{/if}{#if respirano.length}<b>Ci guadagnano:</b> {nomi(respirano)}.{/if}</p>
    {#if P.leggi.length}<h2>Poi le riforme, una alla volta</h2>{#if P.scomoda}<p class="poco">La prima è la più difficile da spiegare: può aiutare la crescita, ma scontenta molti elettori.</p>{/if}<div class="lista">{#each P.leggi as l}<button class="riga" onclick={() => apri({ t: "legge", id: l })}><span class="cresce">{LEGGI[l]!.nome}</span><small class="muto">Leggi</small></button>{/each}</div>{/if}
    {#if voti}<p class="poco conta">Alla Camera, prima del vostro voto: <b class="num">{num(voti.si)}</b> sì, <b class="num">{num(voti.no)}</b> no.</p>{/if}
    <div class="pila">{#each scelteRisposta(S) as x}<button class="scheda" class:scelto={scelta == x.id} aria-pressed={scelta == x.id} disabled={!!x.no} onclick={() => (scelta = x.id)}><b>{x.nome}</b><p class="poco muto">{x.no ?? x.cosa}</p></button>{/each}</div>
  {/if}
  {#snippet piede()}{#if G.esito || !P}<button class="b primo" onclick={prossimo}>Continua</button>{:else}<button class="b primo" disabled={!scelta} onclick={decidi}>{scelta ? "Votate così" : "Scegli come votare"}</button><button class="b" onclick={() => apri({ t: "perche", id: "crescita", titolo: "Perché il Pil va così" })}>Perché?</button>{/if}{/snippet}
</Foglio>
<style> ul { margin: 6px 0 10px; padding-left: 20px; } li { margin: 4px 0; font-size: 16px; line-height: 1.3; } h2 { margin: 12px 0 4px; } .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } .conta { margin: 12px 0 8px; } .scheda { width: 100%; } </style>
