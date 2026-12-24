<script lang="ts">
  /* Ogni cosa che chiede attenzione passa da qui, una alla volta. */
  import { stato } from "./gioco.svelte"; import Giornale from "./momenti/Giornale.svelte"; import Vicenda from "./momenti/Vicenda.svelte"; import Voto from "./momenti/Voto.svelte"; import Emendamento from "./momenti/Emendamento.svelte"; import Manovra from "./momenti/Manovra.svelte"; import Campagna from "./momenti/Campagna.svelte"; import Elezioni from "./momenti/Elezioni.svelte"; import Referendum from "./momenti/Referendum.svelte"; import Conta from "./momenti/Conta.svelte"; import Formazione from "./momenti/Formazione.svelte"; import Altri from "./momenti/Altri.svelte";
  const m = $derived(stato().coda[0]);
</script>
{#if m}{#if m.t == "giornale"}<Giornale {m} />{:else if m.t == "vicenda"}<Vicenda {m} />{:else if m.t == "voto"}<Voto {m} />{:else if m.t == "emendamento"}<Emendamento {m} />{:else if m.t == "manovra"}<Manovra />{:else if m.t == "campagna"}<Campagna />{:else if m.t == "elezioni"}<Elezioni {m} />{:else if m.t == "referendum"}<Referendum {m} />{:else if m.t == "spoglio"}<Conta {m} />{:else if m.t == "formazione"}<Formazione {m} />{:else}<Altri {m} />{/if}{/if}
