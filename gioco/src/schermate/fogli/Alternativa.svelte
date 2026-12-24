<script lang="ts">
  import { alternativa } from "../../motore/fatica"; import { chiudi, num, stato, vai } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; const S = $derived(stato()), a = $derived(alternativa(S));
</script>
<Foglio tema="#1c2333" sopra="Alternativa pronta" destra="{num(a.v)} su 100" titolo="Il Paese vi vede al governo?" {chiudi}>
  <p class="t">{a.v > 60 ? "Sì. Se si votasse oggi, sareste credibili." : a.v > 45 ? "Non ancora del tutto. Il malcontento da solo non basta." : "No. Anche chi è scontento del governo non saprebbe perché votare voi."} Sopra 55 aggiunge voti, sotto li toglie.</p>
  <div class="lista">{#each a.pezzi as p}<div><div class="riga"><b class="cresce">{p.nome}</b><span class="num">{num(p.v)} su {p.max}</span></div><div class="barra"><i style:width="{(p.v / p.max) * 100}%"></i></div>{#if p.v < p.max * 0.9}<p class="poco muto">{p.come}</p>{/if}</div>{/each}</div>
  {#snippet piede()}<button class="b primo" onclick={() => vai("oggi")}>Vai alle tue mosse</button>{/snippet}
</Foglio>
<style> .t { font-size: 17px; margin-bottom: 14px; } .barra { margin: 7px 0 4px; } </style>
