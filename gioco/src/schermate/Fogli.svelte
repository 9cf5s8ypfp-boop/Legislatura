<script lang="ts">
  import { chiudi, G } from "./gioco.svelte"; import Legge from "./fogli/Legge.svelte"; import Partito from "./fogli/Partito.svelte"; import Nodo from "./fogli/Nodo.svelte"; import Altro from "./fogli/Altro.svelte";
  const f = $derived(G.fogli.at(-1));
</script>
{#if f}{#key JSON.stringify(f)}{#if f.t == "legge"}<Legge id={f.id} abroga={f.abroga} />{:else if f.t == "partito"}<Partito id={f.id} />{:else if f.t == "nodo"}<Nodo id={f.id} />{:else}<Altro {f} {chiudi} />{/if}{/key}{/if}
