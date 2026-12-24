<script lang="ts">
  /* Un mese prima delle regionali: chi corre e dove metti la faccia. */
  import { REGIONI } from "../../contenuti/regioni"; import { cambiaCandidato, COSTO_CANDIDATO, mioCandidato, previsioneRegione } from "../../motore/regionali"; import { fai, num, prossimo, stato } from "../gioco.svelte"; import { nomePolo, coloreCandidato } from "../nomi"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte";
  const S = $derived(stato()), T = $derived(S.tornata), io = $derived(S.partiti[S.io.partito]!), miei = $derived(io.polo ? Object.values(S.partiti).filter((p) => p.polo == io.polo && (p == io || p.camera > 8)).sort((a, b) => b.camera - a.camera).slice(0, 5) : [io]); let aperta = $state("");
</script>
<Foglio tema={COLORI.voto} sopra="Regionali" titolo={T && T.regioni.length > 1 ? `Tra un mese votano ${T.regioni.length} Regioni` : `Tra un mese si vota: ${REGIONI.find((r) => r.id == T?.regioni[0])?.nome ?? ""}`}>
  <p>Un solo turno: diventa presidente chi prende un voto in più. Chi guida le Regioni decide su ospedali e trasporti, e siede al tavolo con il governo.</p>
  {#if T}{#each T.regioni as id (id)}{@const v = previsioneRegione(S, id)}{@const u = S.regioni![id]!}{@const c = mioCandidato(S, id)}
    <section class="scheda"><div class="riga"><h3 class="cresce">{REGIONI.find((r) => r.id == id)!.nome}</h3><span class="poco muto">oggi {nomePolo(S, u.polo)}</span></div>
      {#each [...T.candidati[id]!].sort((a, b) => (v[b.polo] ?? 0) - (v[a.polo] ?? 0)).slice(0, 4) as x}<div class="riga cand" class:mio={x == c}><i class="punto" style:background={coloreCandidato(S, x)}></i><span class="cresce">{x.nome}<span class="poco muto">, {x.p == "aut" ? "autonomisti" : S.partiti[x.p]?.sigla}{x.uscente ? ", uscente" : ""}</span></span><b class="num">{num(v[x.polo] ?? 0)}%</b></div>{/each}
      <div class="azioni"><button class="bs" class:primo={T.impegno == id} aria-pressed={T.impegno == id} disabled={!c} onclick={() => fai((S) => { S.tornata!.impegno = S.tornata!.impegno == id ? undefined : id; })}>{T.impegno == id ? "Ci metti la faccia" : "Mettici la faccia"}</button>{#if c && miei.length > 1}<button class="bs" aria-expanded={aperta == id} onclick={() => (aperta = aperta == id ? "" : id)}>Cambia candidato</button>{/if}</div>
      {#if aperta == id && c}<p class="poco muto">Costa {COSTO_CANDIDATO} di forza politica, ne hai {num(S.capitale)}. Chi perde il posto si offende, chi lo riceve ringrazia.</p><div class="azioni">{#each miei.filter((p) => p.id != c.p) as p}<button class="bs" disabled={S.capitale < COSTO_CANDIDATO} onclick={() => { fai((S) => cambiaCandidato(S, id, p.id)); aperta = ""; }}>{p.sigla}</button>{/each}</div>{/if}
    </section>{/each}{/if}
  <p class="poco muto">Puoi metterci la faccia in una Regione sola: il candidato guadagna voti. Se vince sali anche tu, se perde la sconfitta è tua.</p>
  {#snippet piede()}<button class="b primo" onclick={prossimo}>Le candidature sono chiuse</button>{/snippet}
</Foglio>
<style> section { margin-top: 12px; } .cand { padding: 5px 0; } .mio { font-weight: 650; } .azioni { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; } p { margin-top: 8px; } </style>
