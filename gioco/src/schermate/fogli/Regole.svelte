<script lang="ts">
  /* La legge elettorale e i partiti: chi ci guadagna oggi, e come le regole cambiano chi si presenta. */
  import { abitudine, come, insieme, leggeDi, scenario, SISTEMI } from "../../motore/scenari"; import { apri, chiudi, num, segno, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Emiciclo from "../parti/Emiciclo.svelte"; import Sigla from "../parti/Sigla.svelte";
  let { id }: { id?: string } = $props(); const S = $derived(stato()); let scelto = $state<string>(); const k = $derived(scelto ?? id ?? S.sistema), oggi = $derived(k == S.sistema), X = $derived(scenario(S, k)), legge = $derived(leggeDi(k)), io = $derived(S.partiti[S.io.partito]!);
  const nostri = $derived(Object.values(S.partiti).filter((p) => p == io || (io.polo && p.polo == io.polo)).map((p) => p.id)), righe = $derived(Object.values(S.partiti).filter((p) => p == io || (X.seggi[p.id] ?? 0) > 0 || X.diff[p.id]).sort((a, b) => (X.seggi[b.id] ?? 0) - (X.seggi[a.id] ?? 0))), miei = $derived(insieme(S, X.seggi));
</script>
<Foglio tema={COLORI.aula} sopra="Legge elettorale{oggi ? ' in vigore' : ''}" titolo={SISTEMI[k]!.nome} {chiudi}>
  {#snippet scena()}<Emiciclo {S} conta={X.seggi} evidenzia={nostri} centro={String(miei)} sotto="i vostri seggi, ne servono 201" />{/snippet}
  <div class="sis" role="group" aria-label="Le leggi elettorali">{#each Object.keys(SISTEMI) as s}<button class="etich" aria-pressed={s == k} onclick={() => (scelto = s)}>{SISTEMI[s]!.nome}{s == S.sistema ? " (oggi)" : ""}</button>{/each}</div>
  <p class="cosa">{SISTEMI[k]!.cosa}</p>
  <section class="scheda"><h3>Come cambia i partiti</h3><ul>{#each come(k) as t}<li>{t}</li>{/each}</ul><p class="poco muto">{oggi ? abitudine(S) : "Non succede subito: servono una o due elezioni. E nessuna legge cambia le idee di un partito."}</p></section>
  <section class="scheda"><h3>Se si votasse oggi</h3><p class="poco muto">Deputati su 400, con i sondaggi e le alleanze di adesso{oggi ? "" : ". A destra la differenza rispetto alle regole di oggi"}.</p>
    <div class="lista">{#each righe as p (p.id)}<button class="riga" onclick={() => apri({ t: "partito", id: p.id })}><Sigla {p} /><span class="cresce">{p.nome}</span><b class="num">{X.seggi[p.id] ?? 0}</b>{#if !oggi}<span class="num d {X.diff[p.id]! > 0 ? 'si' : X.diff[p.id]! < 0 ? 'no' : 'muto'}">{X.diff[p.id] ? segno(X.diff[p.id]!) : "="}</span>{/if}</button>{/each}</div>
    {#if X.rischiano.length}<p class="poco att">Resterebbero fuori: {X.rischiano.slice(0, 5).map((p) => S.partiti[p]!.nome).join(", ")}.</p>{/if}</section>
  {#if !oggi}<p class="scheda poco">Chi perde seggi se ne ricorda, e può unirsi ad altri contro chi ha voluto la legge. Approvarla a ridosso del voto costa di più.</p>{/if}
  {#snippet piede()}{#if !oggi && legge}<button class="b primo" onclick={() => apri({ t: "legge", id: legge })}>Vai alla legge</button>{:else}<button class="b primo" onclick={() => apri({ t: "voce", id: "duverger" })}>Perché succede</button>{/if}{/snippet}
</Foglio>
<style> .sis { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -16px 12px 0; padding-right: 32px; } .sis::-webkit-scrollbar { display: none; } .sis button { flex: none; white-space: nowrap; } .cosa { margin-bottom: 12px; } section { margin-bottom: 10px; } ul { margin: 8px 0; padding-left: 20px; } li { margin: 4px 0; } .riga { width: 100%; min-height: 44px; align-items: center; text-align: left; gap: 10px; } .d { min-width: 3em; text-align: right; } </style>
