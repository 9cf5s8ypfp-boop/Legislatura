<script lang="ts">
  /* Le guerre nel mondo: una per riga, oppure la storia di una sola. */
  import { FASI, GUERRE } from "../../contenuti/guerre"; import { IDG, rotta, seguita } from "../../motore/guerre"; import { PAESI } from "../../contenuti/paesi"; import { data } from "../../motore/partita"; import { apri, chiudi, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; import Corso from "../parti/Corso.svelte";
  let { id }: { id?: string } = $props(); const S = $derived(stato()), T = $derived(S.guerre!), X = $derived(id ? GUERRE[id]! : null), PESO = ["guerra", "crisi", "stallo", "tregua", "trattativa", "accordo", "calma"], l = $derived([...IDG].sort((a, b) => PESO.indexOf(T[a]!.fase) - PESO.indexOf(T[b]!.fase))), POSTO = { aiuta: "L’Italia aiuta una parte", media: "L’Italia si è offerta di mediare", fuori: "L’Italia resta fuori" };
  const cls = (f: string) => (f == "guerra" || f == "stallo" ? "no" : f == "tregua" || f == "trattativa" || f == "accordo" ? "si" : "muto");
</script>
{#if X && id}{@const g = T[id]!}
  <Foglio sopra="Guerre nel mondo" titolo={X.nome} {chiudi}>
    <Corso {id} />
    <p>{g.testo ?? FASI[g.fase].cosa}</p>{#if g.perche && seguita(g)}<p><b>Perché.</b> {g.perche}</p>{/if}{#if rotta(S, id)}<p><b>Che cosa può succedere.</b> {rotta(S, id)}</p>{/if}
    <p><b>Per l’Italia.</b> {X.italia}{g.italia ? " " + POSTO[g.italia] + "." : ""}</p>
    <h2>Chi può fermarla</h2><div class="lista">{#each Object.keys(X.chi).filter((k) => S.leaderMondo[k]) as k}<button class="riga" onclick={() => apri({ t: "estero", id: k })}><b class="cresce">{PAESI[k]!.nome}</b><span class="muto">{S.leaderMondo[k]!.nome}</span></button>{/each}</div>
    {#if g.prima?.length}<h2>Com’è andata finora</h2><ul>{#each [{ f: g.fase, dal: g.dal }, ...g.prima] as x}<li><span class="muto">{x.dal > -8 ? data(x.dal) : "Prima del voto del 2027"}</span> <span class={cls(x.f)}>{FASI[x.f].nome}</span></li>{/each}</ul>{/if}
    {#if id == "gaza"}<button class="b" onclick={() => apri({ t: "dossier", id: "palestina" })}>Fatti e linea su Israele e Palestina</button>{/if}
    <h2>Da dove viene</h2><p>{X.sfondo}</p><p class="poco"><a href={X.fonte.url} target="_blank" rel="noreferrer">{X.fonte.nome}</a></p><p class="poco muto">I fatti fino a dicembre 2026 sono veri. Ciò che accade da maggio 2027 è inventato.</p>
  </Foglio>
{:else}
  <Foglio titolo="Guerre nel mondo" {chiudi}>
    <p class="poco muto">Cominciano, si fermano e ricominciano secondo chi governa nel mondo. Tocca per la storia di ognuna.</p>
    <div class="lista">{#each l as k}{@const g = T[k]!}<button onclick={() => apri({ t: "guerre", id: k })}><div class="riga"><b class="cresce">{GUERRE[k]!.nome}</b><span class={cls(g.fase)}>{FASI[g.fase].nome}</span></div><span class="poco muto">{seguita(g) ? rotta(S, k) || GUERRE[k]!.italia : FASI[g.fase].cosa}</span></button>{/each}</div>
  </Foglio>
{/if}
<style> p { margin-bottom: 10px; } h2 { margin: 18px 0 6px; } ul { list-style: none; padding: 0; display: grid; gap: 8px; } a { color: var(--accento); } .no, .si { font-weight: 650; } </style>
