<script lang="ts">
  import Capitolo from "../parti/Capitolo.svelte"; import { chiudi, stato } from "../gioco.svelte"; import Foglio from "../parti/Foglio.svelte"; const S = $derived(stato()), l = $derived([...(S.capitoli ?? [])].reverse()); let n = $state(0);
</script>
<Foglio tema="#343a4d" sopra="La tua storia" titolo={l[n]?.titolo ?? "Il primo capitolo si scrive da solo"} {chiudi}>
  {#if l.length > 1}<div class="scorri">{#each l as c, i}<button class="etich" aria-pressed={n == i} onclick={() => (n = i)}>{c.titolo}</button>{/each}</div>{/if}
  {#if l[n]}<Capitolo c={l[n]!} />{:else}<p>Alla fine di ogni legislatura trovi qui il racconto di quello che è successo davvero nella tua partita: governi, leggi, crisi, e che cosa è cambiato nel Paese.</p>{/if}
</Foglio>
<style> .scorri { margin-bottom: 14px; } </style>
