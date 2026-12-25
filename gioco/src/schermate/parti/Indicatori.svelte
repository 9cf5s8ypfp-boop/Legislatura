<script lang="ts">
  /* I sei indicatori, sempre in alto. Sotto ognuno quanto è cambiato dal mese scorso, o quanto cambierebbe con la legge aperta. */
  import { arrotonda, differenza, INDICATORI, ORDINE_IND, valori, valoriPrima, type Indicatore, type Valori } from "../../motore/indicatori"; import { apri, G, num, stato } from "../gioco.svelte";
  let { cambi, qui }: { cambi?: Partial<Valori>; qui?: Indicatore } = $props(); const S = $derived(stato()), V = $derived(valori(S)), P = $derived(valoriPrima(S));
</script>
<div class="num" role="group" aria-label="I sei indicatori">
  {#each ORDINE_IND as k}{@const I = INDICATORI[k]}{@const v = arrotonda(k, V[k])}{@const d = cambi ? (cambi[k] ?? 0) : differenza(k, V[k], P[k])}
    <button class:qui={qui == k} disabled={G.solo > 0} aria-label="{I.nome} {num(v, I.decimali)}{I.unita}, {d ? `${d > 0 ? 'più' : 'meno'} ${num(Math.abs(d), I.decimali)}` : 'invariato'}" onclick={() => apri({ t: "indicatore", k })}>
      <small><span class="lungo">{I.nome}</span><span class="corto">{I.corto}</span></small><span class="v"><b>{k == "pil" && v > 0 ? "+" : ""}{num(v, I.decimali)}{I.unita}</b><i class={!d ? "pari" : d * I.bene > 0 ? "si" : "no"}>{d ? `${d > 0 ? "▲" : "▼"}${num(Math.abs(d), I.decimali)}` : "="}</i></span>
    </button>{/each}
</div>
<style>
  .num { grid-area: ind; display: grid; grid-template-columns: repeat(6, 1fr); background: var(--velo); border-radius: 14px; padding: 6px 0 5px; font-variant-numeric: normal; } button { display: grid; justify-items: center; align-content: start; line-height: 1.15; min-width: 0; min-height: 44px; border-left: 1px solid var(--riga); } button:first-child { border: 0; } button.qui { box-shadow: inset 0 -3px 0 var(--testo); }
  small { font-size: 13.5px; font-weight: 550; color: var(--muto); white-space: nowrap; } b { font-size: 17px; font-weight: 750; letter-spacing: -.02em; white-space: nowrap; } i { font-style: normal; font-size: 13.5px; font-weight: 700; white-space: nowrap; } .pari { color: var(--muto); } .v { display: grid; justify-items: center; } .lungo { display: none; }
  @media (max-width: 380px) { b { font-size: 16px; } small { font-size: 13px; } }
  @media (orientation: landscape) { .num { padding: 3px 0; } button { min-height: 38px; } .v { display: flex; gap: 6px; align-items: baseline; } .pari { display: none; } b { font-size: 18px; } .lungo { display: inline; } .corto { display: none; } }
  @media (orientation: landscape) and (max-width: 740px) { .lungo { display: none; } .corto { display: inline; } }
  @media (orientation: landscape) and (max-width: 700px) { b { font-size: 16px; } .v { gap: 3px; } small { font-size: 13px; } }
</style>
