<script lang="ts">
  import type { Momento } from "../../motore/tipi"; import { DOSSIER } from "../../contenuti/dossier"; import { lineaOra } from "../../motore/dossier"; import { apri, prossimo, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Rete2 from "../parti/Rete2.svelte";
  type Mio = Extract<Momento, { t: "tappa" }>; let { m: dato }: { m: Mio } = $props();
  /* mentre la pagina si chiude il momento non è più in coda: si tiene l’ultimo */ let ultimo: Mio; const m = $derived.by((): Mio => { if (dato?.t == "tappa") ultimo = dato; return ultimo; }); const S = $derived(stato()), D = $derived(DOSSIER[m.d]), T = $derived(D.tappe.find((x) => x.id == m.id)!);
</script>
<Foglio tema={COLORI.mondo} sopra={D.titolo} titolo={T.nome}>
  {#snippet scena()}<Rete2 id={D.nodo} />{/snippet}
  <p class="t">{T.testo}</p>
  <div class="pila"><button class="scheda" onclick={() => apri({ t: "dossier", id: m.d })}><h3>{S.ruolo == "governo" ? "Rivedi la linea dell’Italia" : "Che cosa ne pensano i partiti"}</h3><p class="poco">La linea di oggi: {lineaOra(S, m.d).nome.toLowerCase()}. Fatti, posizioni e fonti</p></button><button class="scheda" onclick={prossimo}><h3>Per ora la linea resta questa</h3><p class="poco">Nessun costo oggi. La situazione continuerà a premere sul Paese</p></button></div>
</Foglio>
<style> .t { font-size: 17px; margin-bottom: 14px; } </style>
