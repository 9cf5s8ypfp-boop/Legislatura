<script lang="ts">
  import { trovate } from "../../motore/eredita"; import { AREE } from "../../contenuti/paese"; import { LEGGI } from "../../contenuti/leggi"; import { EREDITA_ID } from "../../contenuti/leggi/ereditate"; import { apri, chiudi, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte";
  const S = $derived(stato()), l = $derived(trovate(S)), lontane = $derived(l.filter((x) => x.vicina < -0.8)); let v = $state<"lontane" | "tutte">("lontane"); const lista = $derived(v == "lontane" ? lontane : [...l].sort((a, b) => (b.anno ?? 9999) - (a.anno ?? 9999)));
</script>
<Foglio tema={COLORI.governo} beige sopra="L’ordinamento che trovi" titolo="Che cosa ti hanno lasciato?" {chiudi}>
  <p>Chi arriva al governo non parte da zero: trova le leggi di chi c’era prima, con i loro effetti e con chi le difende. Puoi tenerle, correggerle, sostituirle o cancellarle. Ogni cambiamento passa dal Parlamento.</p>
  <div class="seg"><button aria-pressed={v == "lontane"} onclick={() => (v = "lontane")}>Lontane da te, {lontane.length}</button><button aria-pressed={v == "tutte"} onclick={() => (v = "tutte")}>Tutte, {l.length}</button></div>
  <div class="lista">{#each lista as x (x.id)}<button onclick={() => apri(x.reale ? { t: "vecchia", id: x.id } : { t: "legge", id: x.id })}><b>{x.nome}</b><p class="poco muto">{AREE[(x.reale ? EREDITA_ID[x.id]! : LEGGI[x.id]!).area]}, governo {x.gov}{x.anno ? `, ${x.anno}` : ""}. <span class={x.vicina < -0.8 ? "no" : x.vicina > 0.8 ? "si" : ""}>{x.vicina < -0.8 ? "Lontana da te" : x.vicina > 0.8 ? "Vicina a te" : "Neutra per te"}</span></p></button>{:else}<p class="muto">Nessuna: chi c’era prima la pensava come te.</p>{/each}</div>
</Foglio>
<style> .seg { margin: 14px 0; } </style>
