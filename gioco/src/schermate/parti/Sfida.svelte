<script lang="ts">
  /* I sondaggi della campagna: gli schieramenti uno contro l'altro. */
  import { blocchi, intenzioni } from "../../motore/elezioni"; import { coloreBlocco } from "../../motore/spoglio"; import { num, stato } from "../gioco.svelte";
  const S = $derived(stato()), q = $derived(intenzioni(S)), l = $derived(blocchi(S, q).slice(0, 4)), max = $derived(l[0]!.voti), io = $derived(S.io.partito);
</script>
<div class="sfida" role="img" aria-label={l.map((b) => `${S.partiti[b.partiti[0]!]!.nome} e alleati ${num(b.voti, 1)}`).join(", ")}>
  {#each l as b (b.id)}{@const mio = b.partiti.includes(io)}<div class:mio><div class="riga"><span class="cresce">{mio ? "Voi" : b.partiti.slice(0, 3).map((p) => S.partiti[p]!.sigla).join(", ") + (b.partiti.length > 3 ? " e altri" : "")}</span><b class="num">{num(b.voti, 1)}%</b></div><i style:width="{(b.voti / max) * 100}%" style:background={coloreBlocco(S, b, q)}></i></div>{/each}
</div>
<style> .sfida { display: grid; gap: 12px; padding: 6px 0 4px; } i { display: block; height: 16px; border-radius: 6px; margin-top: 4px; box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / .45); transition: width .5s; } b { font-size: 19px; } .mio b { font-size: 26px; } .mio i { height: 26px; } .mio span { font-weight: 700; } </style>
