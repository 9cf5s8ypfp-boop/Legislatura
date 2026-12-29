<script lang="ts">
  /* Una legge europea approvata deve diventare legge italiana. */
  import type { Momento } from "../../motore/tipi"; import { atto } from "../../motore/strasburgo"; import { alleatiSu, recepisci, type Applica } from "../../motore/tavoli"; import { fai, G, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Rete2 from "../parti/Rete2.svelte";
  type Mio = Extract<Momento, { t: "recepire" }>; let { m: dato }: { m: Mio } = $props();
  /* mentre la pagina si chiude il momento non è più in coda: si tiene l’ultimo */ let ultimo: Mio; const m = $derived.by((): Mio => { if (dato?.t == "recepire") ultimo = dato; return ultimo; }); const S = $derived(stato()), A = $derived(atto(m.id)), nomi = (l: string[]) => l.slice(0, 4).join(", ").replace(/, ([^,]*)$/, " e $1");
  const X: { id: Applica; nome: string; cosa: string; s: number }[] = [{ id: "piena", nome: "Applicala per intero, e bene", cosa: "Effetti pieni. A Bruxelles lo segnano tra i meriti.", s: 0.8 }, { id: "minimo", nome: "Fai il minimo richiesto", cosa: "La legge c’è, i controlli un po’ meno. Metà degli effetti.", s: 0.2 }, { id: "no", nome: "Lasciala in un cassetto", cosa: "In Italia non cambia nulla. Partono procedura e multa, e l’Italia conta meno.", s: -0.8 }];
  const decidi = (x: Applica) => { const y = $state.snapshot(m) as typeof m; G.esito = fai((S) => { const t = recepisci(S, y, x); S.coda[0] = y; return t; }, true, true); };
</script>
<Foglio tema={COLORI.mondo} sopra="Una legge europea arriva a Roma" titolo={A.titolo} racconto={G.esito ? "" : A.testo}>
  {#snippet scena()}<Rete2 id={A.nodo} />{/snippet}
  {#if G.esito}<p class="esito">{G.esito}</p>{:else}<p>L’Europa l’ha approvata{m.corretto ? `, con la vostra correzione: ${A.correggi[0]!.toLowerCase() + A.correggi.slice(1)}` : ""}. Ora l’Italia deve metterla nelle proprie leggi.</p>
    <div class="pila">{#each X as x}{@const no = alleatiSu(S, A.assi, x.s).filter((y) => y.v < 0).map((y) => y.p.nome)}<button class="scheda" onclick={() => decidi(x.id)}><h3>{x.nome}</h3><p class="poco">{x.cosa}{#if no.length}{" "}<span class="no">Non piace a {nomi(no)}.</span>{/if}</p></button>{/each}</div>{/if}
  {#snippet piede()}{#if G.esito}<button class="b primo" onclick={prossimo}>Continua</button>{/if}{/snippet}
</Foglio>
<style> p { margin-bottom: 10px; } .esito { font-size: 20px; line-height: 1.32; font-weight: 600; } </style>
