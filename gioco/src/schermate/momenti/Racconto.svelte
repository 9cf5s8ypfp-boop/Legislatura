<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { romano } from "../../motore/racconto"; import { prossimo } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Capitolo from "../parti/Capitolo.svelte";
  let { m }: { m: Extract<Momento, { t: "racconto" }> } = $props();
</script>
<Foglio tema={COLORI.rete} solo sopra="Capitolo {romano(m.c.n)}" titolo={m.c.titolo}><Capitolo c={m.c} />{#snippet piede()}<button class="b primo" onclick={prossimo}>Volta pagina</button>{/snippet}</Foglio>
