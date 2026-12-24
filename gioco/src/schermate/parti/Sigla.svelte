<script lang="ts">
  import { pieno } from "../nomi"; import type { Partito } from "../../motore/tipi"; let { p }: { p: Partito } = $props();
</script>
<span class="sigla" style:background={pieno(p.colore)}>{p.sigla.length > 5 ? p.sigla.slice(0, 4) : p.sigla}</span>
