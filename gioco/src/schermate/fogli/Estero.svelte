<script lang="ts">
  /* Un altro Paese: chi guida, come si vota, che aria tira, l'ultimo voto. */
  import { PAESI } from "../../contenuti/paesi"; import { URNE } from "../../contenuti/urne"; import { lineaDi } from "../../contenuti/idee"; import { comeSiVota } from "../../motore/estere"; import { nomeEstero } from "../../motore/ordine"; import { data } from "../../motore/partita"; import { apri, chiudi, num, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; import Scrutinio from "../parti/Scrutinio.svelte";
  let { id }: { id: string } = $props(); let rivedi = $state(false);
  const S = $derived(stato()), P = $derived(PAESI[id]!), U = $derived(URNE[id]), E = $derived(S.estero?.[id]), L = $derived(S.leaderMondo[id]!), R = $derived(S.regimi?.[id]), come = $derived(U && E ? comeSiVota(S, id) : "finto");
  const aria = $derived(U && E && come != "finto" ? Object.entries(E.v).sort((a, b) => b[1] - a[1]) : []), max = $derived(Math.max(...aria.map((x) => x[1]), 1)), nome = (s: string) => U!.forze[s]!.nome;
</script>
<Foglio titolo={P.nome} {chiudi}>
  <div class="scheda inc"><p class="poco muto">Alla guida</p><p class="gr"><b>{L.nome}</b></p><p>{[R && R.l < 1 ? "" : lineaDi(L.or).nome, U && E && E.gov.length ? E.gov.map(nome).join(" con ") : ""].filter(Boolean).join(", ").replace(/^./, (x) => x.toUpperCase()) || "Potere senza elezioni"}.{#if E?.eletto} A {data(E.eletto.quando)} entra in carica {E.capi[E.eletto.s]}.{/if}</p>{#if E && !E.pieno && come != "finto"}<p class="no poco">Non ha una maggioranza in Parlamento: le sue scelte pesano meno.</p>{/if}</div>
  <p><b>Per l’Italia conta:</b> {P.cosa[0]!.toLowerCase() + P.cosa.slice(1)}.</p>{#if R}<p><b>Che regime è:</b> <button class="testo-b" onclick={() => apri({ t: "voce", id: "autocrazia" })}>{nomeEstero(R).toLowerCase()}</button></p>{/if}
  {#if E && Math.abs(E.legame) >= 2}<p class={E.legame > 0 ? "si" : "no"}>{E.legame > 0 ? "Vi parlate spesso: gli incontri rendono di più." : "Tra voi c’è freddo: gli incontri rendono meno."}</p>{/if}
  {#if U && E}<h2>Come si vota</h2><p>{U.come}</p><p>{E.prossimo > 9000 ? "Nessuna data: prima devono tacere le armi." : `Prossimo appuntamento: ${data(E.prossimo)}${E.crisi ? ", in anticipo" : ""}.`}{come == "salita" ? " Oggi il voto non è alla pari: chi governa controlla giornali e giudici." : ""}</p>
    {#if aria.length}<h2>Che aria tira</h2><div class="lista">{#each aria as [s, v]}<div><div class="riga"><span class="cresce"><b>{nome(s)}</b> <span class="muto poco">{E.capi[s]}{E.gov.includes(s) ? ", al governo" : ""}</span></span><b class="num">{num(v, 0)}%</b></div><div class="barra"><i style:width="{(v / max) * 100}%" style:background={U.forze[s]!.colore}></i></div></div>{/each}</div>{/if}
    {#if E.ultimo}<h2>L’ultimo voto, {data(E.ultimo.mese)}</h2>{#if rivedi}<Scrutinio r={E.ultimo} />{:else}<button class="b" onclick={() => (rivedi = true)}>Guarda i risultati</button>{/if}{/if}
  {:else}<h2>Come si vota</h2><p>{id == "gol" ? "Non si vota: sono monarchie, il potere passa di padre in figlio o tra fratelli." : "Le elezioni nazionali sono rinviate dal 2021: il Paese è diviso tra due governi e molte milizie."}</p>{/if}
</Foglio>
<style> .inc { background: var(--incavo); margin-bottom: 14px; } .gr { font-size: 22px; } p { margin-bottom: 8px; } h2 { margin: 20px 0 8px; } </style>
