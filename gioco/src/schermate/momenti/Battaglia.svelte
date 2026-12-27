<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { LEGGI } from "../../contenuti/leggi"; import { GRUPPI } from "../../contenuti/paese"; import { nomeIter } from "../../motore/iter"; import { gradimento } from "../../motore/leggi"; import { accordo, favore, passera } from "../../motore/parlamento"; import { socioMinore } from "../../motore/contro"; import { apri, num, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import { cento } from "../parole"; import Foglio from "../parti/Foglio.svelte"; import Emiciclo from "../parti/Emiciclo.svelte"; import Tattiche from "../parti/Tattiche.svelte";
  let { m }: { m: Extract<Momento, { t: "battaglia" }> } = $props(); const S = $derived(stato()), it = $derived(S.iter.find((i) => i.legge == m.legge && i.autore == "governo")), L = $derived(LEGGI[m.legge]!), a = $derived(it ? accordo(S.partiti[S.io.partito]!, L, it) : 0), g = $derived(Object.entries(L.gruppi).map(([k, v]) => [k, v! * (it?.abroga ? -1 : 1)] as const).sort((x, y) => x[1] - y[1])), piace = $derived(gradimento(L) * (it?.abroga ? -1 : 1));
  const umori = $derived(it ? (Object.fromEntries(Object.values(S.partiti).map((p) => { const f = favore(S, p, it).v; return [p.id, f > 0.5 ? "si" : f > -0.5 ? "forse" : "no"]; })) as Record<string, "si" | "forse" | "no">) : undefined);
</script>
<Foglio tema={COLORI.aula} sopra={socioMinore(S) ? "Una legge del tuo governo" : "Una legge del governo"} titolo={it ? nomeIter(it) : L.nome} racconto={it ? (it.abroga ? `Toglie quello che c’è oggi: ${L.cosa}` : L.cosa) : ""}>
  {#snippet scena()}<Emiciclo {S} {umori} centro={it ? cento(passera(S, it)) + "%" : ""} sotto="passa oggi" />{/snippet}
  {#if it}
    <p class="poco">{a > 0.6 ? "È vicina alle vostre idee." : a < -0.6 ? "È lontana dalle vostre idee." : "Il partito non ha una posizione netta."} {piace > 0.35 ? "Agli elettori piace." : piace < -0.35 ? "Agli elettori non piace." : "Gli elettori sono divisi."}{g[0] && g[0][1]! < -0.8 ? ` Ci perdono: ${GRUPPI[g[0][0] as keyof typeof GRUPPI].nome.toLowerCase()}.` : ""}</p>
    <button class="testo-b" onclick={() => apri({ t: "legge", id: m.legge })}>Leggi tutta la scheda</button><Tattiche legge={m.legge} fatto={() => prossimo()} />
  {:else}<p>La legge non è più in Parlamento.</p>{/if}
  {#snippet piede()}<button class={it ? "b" : "b primo"} onclick={prossimo}>{it ? "Decido più avanti" : "Continua"}</button>{/snippet}
</Foglio>
