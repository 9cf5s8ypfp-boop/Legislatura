<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { LEGGI } from "../../contenuti/leggi"; import { favore } from "../../motore/parlamento"; import { nuovoIter } from "../../motore/iter"; import { prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Emiciclo from "../parti/Emiciclo.svelte";
  let { m }: { m: Extract<Momento, { t: "voto" }> } = $props(); const S = $derived(stato()), v = $derived(m.voto), L = $derived(LEGGI[m.legge]!);
  const it = $derived(S.iter.find((i) => i.legge == m.legge) ?? nuovoIter(S, m.legge)); const perche = (id: string, si: boolean) => { const p = S.partiti[id]; if (!p) return ""; const f = favore(S, p, it).motivi.filter((x) => x.v > 0 == si).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)); return (f.find((x) => Math.abs(x.v) > 0.4 && !/maggioranza|opposizione|propone|Manca/.test(x.testo)) ?? f[0])?.testo ?? ""; };
</script>
<Foglio tema={COLORI.aula} sopra="Parlamento" titolo="{v.ramo == 'camera' ? 'Camera' : 'Senato'}: {v.passa ? 'approvata' : 'respinta'}">
  {#snippet scena()}<Emiciclo {S} voto={v} />{/snippet}<p class="muto">{L.nome}</p>
  <p class="tot num"><span class="si">{v.si} sì</span> <span class="no">{v.no} no</span> <span class="muto">{v.ast} astenuti</span></p>
  <div class="lista">{#each v.gruppi.filter((g) => g.id != "vita") as g}{@const p = S.partiti[g.id]}{#if p}{@const si = g.si > g.no + g.ast}<div><div class="riga"><i class="punto" style:background={p.colore}></i><b class="cresce">{p.nome}</b><span class="num poco"><span class="si">{g.si}</span> / <span class="no">{g.no}</span>{#if g.ast} / <span class="muto">{g.ast}</span>{/if}</span></div><p class="poco muto">{perche(g.id, si)}{Math.min(g.si, g.no) > 3 ? ". Il partito si divide" : ""}</p></div>{/if}{/each}</div>
  {#snippet piede()}<p class="poco muto">{m.esito == "finale" ? "Era l’ultimo voto: ora tocca al Quirinale e agli uffici." : m.esito == "avanti" ? "Il cammino continua nell’altra Camera." : "Il testo non potrà tornare in aula prima di dieci mesi."}</p><button class="b primo" onclick={prossimo}>Continua</button>{/snippet}
</Foglio>
<style> .tot { text-align: center; font-size: 19px; font-weight: 700; display: flex; gap: 18px;  margin: 8px 0 14px; } </style>
