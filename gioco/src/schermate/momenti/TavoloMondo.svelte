<script lang="ts">
  /* Consiglio europeo e Nato: una proposta, tre strade, e il conto di chi ci sta. */
  import type { Momento } from "../../motore/tipi"; import { alleatiSu, conta, pesoNato, pesoUe, scegliNato, scelteUe, temaNato, temaUe, votaTavolo, type VotoUe } from "../../motore/tavoli"; import { posizione, dichiarata } from "../../motore/posizioni";
  import { apri, fai, G, num, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Rete2 from "../parti/Rete2.svelte";
  type Mio = Extract<Momento, { t: "tavolo" }>; let { m: dato }: { m: Mio } = $props();
  /* mentre la pagina si chiude il momento non è più in coda: si tiene l’ultimo */ let ultimo: Mio; const m = $derived.by((): Mio => { if (dato?.t == "tavolo") ultimo = dato; return ultimo; }); const S = $derived(stato()), ue = $derived(m.org == "ue"), T = $derived(ue ? temaUe(m.id) : temaNato(m.id)), gov = $derived(S.ruolo == "governo"), P = $derived(ue ? pesoUe(S) : pesoNato(S)), nomi = (l: string[]) => l.slice(0, 4).join(", ").replace(/, ([^,]*)$/, " e $1"), detta = $derived(dichiarata(S, m.org));
  const prima = $derived(ue && !m.r ? conta(S, temaUe(m.id), true) : undefined), contro = $derived(prima?.voti!.filter((v) => !v.si).map((v) => v.nome) ?? []);
  const vota = (x: VotoUe) => { const y = $state.snapshot(m) as typeof m; G.esito = fai((S) => { y.r = votaTavolo(S, y.id, x); S.coda[0] = y; return y.r.testo; }, true, true); };
  const nato = (i: number) => { const y = $state.snapshot(m) as typeof m; G.esito = fai((S) => { const t = scegliNato(S, y.id, i); S.coda[0] = y; return t; }, true, true); };
</script>
{#snippet no(l: ReturnType<typeof alleatiSu>)}{@const x = l.filter((y) => y.v < 0).map((y) => y.p.nome)}{@const si = l.filter((y) => y.v > 0).map((y) => y.p.nome)}{#if si.length}{" "}<span class="si">Piace a {nomi(si)}.</span>{/if}{#if x.length}{" "}<span class="no">Non piace a {nomi(x)}.</span>{/if}{/snippet}
<Foglio tema={COLORI.mondo} sopra={ue ? "Consiglio europeo" : "Nato"} titolo={T.titolo} racconto={G.esito ? "" : T.testo}>
  {#snippet scena()}{#if m.r?.voti}<div class="voti"><p class="gr num"><b class={m.r.passa ? "si" : "no"}>{m.r.stati} Stati su 27</b></p><p class="muto">{num(m.r.abitanti ?? 0)}% degli abitanti</p><div class="lista">{#each m.r.voti as v}<div class="riga"><span class="cresce">{v.nome}</span><b class={v.si ? "si" : "no"}>{v.si ? "sì" : "no"}</b></div>{/each}</div></div>{:else}<Rete2 id={T.nodo} />{/if}{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p>
  {:else}
    {#if ue}<p>{temaUe(m.id).unanime ? "Serve il sì di tutti i 27." : "Servono 15 Stati su 27 e il 65% degli abitanti."} {contro.length ? `Oggi sono contrari: ${nomi(contro)}.` : "Gli altri sembrano favorevoli."}</p>{/if}
    <p><b>Quanto conta l’Italia: {num(P.v)} su 100.</b> {P.motivi.slice(0, 2).map((x) => x.testo).join(". ")}.</p>{#if detta}<p class="poco muto">Il vostro partito dice: «{posizione(S, m.org).nome}».</p>{/if}
    <h2>{gov ? "Che cosa fa l’Italia?" : "Che cosa chiedete al governo?"}</h2>
    <div class="pila">{#if ue}{#each scelteUe(S, temaUe(m.id)) as x}<button class="scheda" onclick={() => vota(x.id)}><h3>{x.nome}</h3><p class="poco">{x.cosa}{@render no(alleatiSu(S, T && "assi" in T ? T.assi : {}, x.id == "no" ? -1 : 1))}</p></button>{/each}{:else}{#each temaNato(m.id).scelte as x, i}<button class="scheda" onclick={() => nato(i)}><h3>{gov ? x.n : x.o}</h3><p class="poco">{x.cosa}{@render no(alleatiSu(S, x.assi))}</p></button>{/each}{/if}</div>
    <button class="testo-b" onclick={() => apri({ t: "dossier", id: m.org })}>Fatti, partiti e linee possibili</button>{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> p { margin-bottom: 10px; } h2 { margin: 14px 0 8px; } .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } .voti { width: 100%; } .voti p { margin-bottom: 4px; } .gr { font-size: 24px; } .voti .riga { padding-block: 6px; min-height: 0; } </style>
