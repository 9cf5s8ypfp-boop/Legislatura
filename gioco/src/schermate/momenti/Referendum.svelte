<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { LEGGI } from "../../contenuti/leggi"; import { REGIONI } from "../../contenuti/regioni"; import { nottataReferendum } from "../../motore/spoglio"; import { num, stato } from "../gioco.svelte";
  import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Mappa from "../parti/Mappa.svelte"; import Comandi from "../parti/Comandi.svelte"; import { regia } from "../parti/regia.svelte"; import { untrack } from "svelte";
  let { m }: { m: Extract<Momento, { t: "referendum" }> } = $props(); const S = untrack(stato), M = untrack(() => m), passi = nottataReferendum(S, M), R = regia(passi.length, 800), soglia = M.tipo == "abrogativo" ? (M.soglia ?? 50) : 0; let scelta = $state("");
  const p = $derived(passi[R.i]!), conta = $derived(p.scrutinate > 0), colori = $derived(Object.fromEntries(Object.entries(p.regioni).map(([k, x]) => [k, conta ? { c: x.si > 50 ? "var(--bene)" : "var(--male)", o: Math.abs(x.si - 50) < 1.5 ? 0.35 : x.f < 0.6 ? 0.55 : 0.9 } : { c: "var(--forse)", o: Math.max(0.12, Math.min(1, x.aff / 75)) }])));
  const notizie = $derived(passi.slice(0, R.i + 1).flatMap((x) => x.notizie.map((t) => ({ ora: x.ora, t }))).reverse()), reg = $derived(REGIONI.find((x) => x.id == scelta)), inR = $derived(scelta ? p.regioni[scelta] : undefined);
  const esito = M.tipo == "costituzionale" ? (M.passa ? "La riforma entra nella Costituzione." : "Gli elettori fermano la riforma. In questi casi si vota anche su chi l’ha proposta.") : M.passa ? "La legge è cancellata." : M.si > 50 ? "Vincono i sì, ma non è andata alle urne abbastanza gente: la legge resta." : "La legge resta in vigore.";
</script>
<Foglio tema={COLORI.voto} sopra="Referendum" solo titolo={M.tipo == "costituzionale" ? "Referendum costituzionale" : "Referendum per cancellare una legge"}>
  <p class="muto">{LEGGI[M.legge]!.nome}</p><div class="riga capo"><b class="ora num">{p.ora}</b><span class="cresce poco">{conta ? (R.fine ? "Scrutinio finito" : `Sezioni scrutinate ${num(p.scrutinate)}%`) : "Si vota ancora"}</span></div>
  <div class="riga poco"><span class="cresce">Affluenza{soglia ? `, serve più del ${soglia}%` : ", qui il quorum non serve"}</span><b class="num">{num(p.affluenza, 1)}%</b></div><div class="pista"><i style:width="{p.affluenza}%" style:background="var(--forse)"></i>{#if soglia}<s style:left="{soglia}%"></s>{/if}</div>
  {#if conta}<div class="riga siono"><b class="si num">Sì {num(p.si, 1)}%</b><span class="cresce"></span><b class="no num">{num(100 - p.si, 1)}% No</b></div><div class="pista"><i style:width="{p.si}%" style:background="var(--bene)"></i><i class="de" style:width="{100 - p.si}%"></i><s style:left="50%"></s></div>{/if}
  {#if R.fine}<p class="frase">{esito}</p>{/if}
  <div class="due"><Mappa {colori} bind:scelta /><div class="dett">{#if reg && inR}<b>{reg.nome}</b><p class="poco num">Affluenza {num(inR.aff, 1)}%</p>{#if conta}<p class="poco num">Sì {num(inR.si, 1)}%, scrutinato il {num(inR.f * 100)}%</p>{/if}{:else}<p class="poco muto">{conta ? "Verde dove sono avanti i sì, rosso dove sono avanti i no." : "Più scuro dove si vota di più."} Tocca una Regione.</p>{/if}</div></div>
  <div class="lista">{#each notizie as x (x.ora + x.t)}<div><span class="muto num poco">{x.ora}</span> {x.t}</div>{/each}</div>
  {#snippet piede()}<Comandi r={R} />{/snippet}
</Foglio>
<style>
  .capo { margin: 10px 0 12px; } .ora { font-size: 24px; font-weight: 750; line-height: 1; } .capo .poco { text-align: right; } .frase { font-size: 19px; font-weight: 650; margin-top: 14px; }
  .pista { position: relative; height: 14px; border-radius: 4px; background: var(--incavo); margin-top: 5px; } .pista i { position: absolute; inset: 0 auto 0 0; border-radius: 4px 0 0 4px; transition: width .5s; } .pista i.de { inset: 0 0 0 auto; background: var(--male); border-radius: 0 4px 4px 0; } .pista s { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--testo); } .siono { font-size: 24px; margin-top: 16px; }
  .due { display: grid; grid-template-columns: 55% 1fr; gap: 14px; margin: 16px 0; align-items: start; } .dett { background: var(--carta); border-radius: 12px; padding: 12px; }
  @media (prefers-reduced-motion: reduce) { .pista i { transition: none; } }
</style>
