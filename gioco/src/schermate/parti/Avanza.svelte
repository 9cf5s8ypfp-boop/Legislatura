<script lang="ts">
  /* A che punto è ogni priorità del piano quinquennale. */
  import { VOCI } from "../../contenuti/paese"; import { comeVa, verdetto } from "../../motore/riforme"; import type { Quinquennio } from "../../motore/tipi"; import { num, stato } from "../gioco.svelte";
  let { Q, fine = false }: { Q: Quinquennio; fine?: boolean } = $props(); const S = $derived(stato()), STATO = { avanti: ["in orario", "si"], piano: ["in ritardo", "att"], fermo: ["quasi ferma", "no"] } as const, ESITO: Record<string, string> = { riuscito: "si", "a metà": "att", mancato: "no" };
</script>
<div class="lista">{#each Q.priorita as p (p.k)}{@const c = comeVa(S, Q, p.k)}<div class="pila stretta voce"><div class="riga"><b class="cresce">{VOCI[p.k].nome}</b><b class={fine ? ESITO[verdetto(p)] : STATO[c.stato][1]}>{fine ? verdetto(p) : STATO[c.stato][0]}</b></div><div class="barra" role="img" aria-label="Fatto al {num(Math.min(100, p.fatto * 100))}%"><i style:width="{Math.min(100, p.fatto * 100)}%"></i></div><p class="poco muto">Promessi {num(p.punti, 1)} punti, arrivati {num(p.punti * p.fatto, 1)}. Il Paese era a {p.da}, oggi è a {num(S.voci[p.k])}.{fine ? "" : ` Perché: ${c.perche}.`}</p></div>{/each}</div>
<style> .voce { padding: 12px 14px; } </style>
