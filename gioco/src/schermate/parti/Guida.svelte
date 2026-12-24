<script lang="ts">
  /* I primi mesi: cinque cose da provare, senza obbligo e senza fermare il gioco. */
  import { apri, fai, stato, vai } from "../gioco.svelte"; import { allarmi } from "../scelte"; import { membri } from "../../motore/coalizione"; import { NODI } from "../../motore/rete";
  const S = $derived(stato()), gov = $derived(S.ruolo == "governo"), usa = (k: string) => S.usati["guida:" + k] !== undefined, segna = (k: string) => fai((S) => { S.usati["guida:" + k] = S.mese; }), primo = $derived(allarmi(S)[0]?.k), socio = $derived(membri(S)[1]);
  const passi = $derived([
    { ok: usa("nodo"), t: "Capisci un problema", x: primo ? `${NODI[primo].nome}: guarda che cosa lo muove.` : "Apri la rete e tocca un nodo.", f: () => { segna("nodo"); if (primo) apri({ t: "nodo", id: primo }); else vai("rete"); } },
    gov ? { ok: S.iter.some((i) => i.autore == "io") || S.statistiche.approvate + S.statistiche.bocciate > 0, t: "Prepara una legge", x: "Scegli, guarda che cosa manca e preparala prima di andare in aula.", f: () => vai("leggi") } : { ok: S.programma.length > 0, t: "Metti una proposta nel programma", x: "Serve per tornare al governo con qualcosa da fare.", f: () => { document.querySelector("#mosse")?.scrollIntoView({ behavior: "smooth" }); } },
    socio ? { ok: usa("alleato"), t: "Parla con un alleato", x: `${socio.nome}: ogni mossa mostra il prezzo prima.`, f: () => { segna("alleato"); apri({ t: "coalizione" }); } } : { ok: usa("alleato"), t: "Cerca un alleato", x: "Da soli è difficile avere i numeri.", f: () => { segna("alleato"); apri({ t: "invita" }); } },
    gov ? { ok: S.iter.some((i) => i.autore == "io" && i.fase != "cantiere") || S.statistiche.approvate + S.statistiche.bocciate > 0, t: "Porta una legge in aula", x: "Conta i voti prima: chi arriva impreparato perde o ottiene un testo svuotato.", f: () => { const i = S.iter.find((x) => x.autore == "io"); if (i) apri({ t: "legge", id: i.legge }); else vai("leggi"); } } : { ok: usa("alternativa"), t: "Guarda se siete un’alternativa pronta", x: "Non basta che il governo vada male.", f: () => { segna("alternativa"); apri({ t: "alternativa" }); } },
    { ok: Object.values(S.lette ?? {}).some((x) => x > 0), t: "Leggi una voce dell’enciclopedia", x: "Le parole con i puntini si possono toccare ovunque.", f: () => apri({ t: "enciclopedia" }) },
  ]), fatti = $derived(passi.filter((p) => p.ok).length);
</script>
{#if S.legislatura <= 20 && !usa("fine") && S.mese < 16}
  <section class="scheda"><div class="riga"><h2 class="cresce">{fatti == 5 ? "Ora sai come funziona" : "I primi mesi"}</h2><span class="poco muto">{fatti} su 5</span></div>
    {#each passi as p}<button class:fatto={p.ok} onclick={p.f}><i aria-hidden="true">{p.ok ? "✓" : ""}</i><span><b>{p.t}</b>{#if !p.ok}<small>{p.x}</small>{/if}</span></button>{/each}
    <button class="testo-b" onclick={() => segna("fine")}>{fatti == 5 ? "Chiudi la guida" : "Non mi serve"}</button></section>
{/if}
<style> button:not(.testo-b) { display: flex; gap: 12px; width: 100%; padding: 9px 0; min-height: 44px; align-items: flex-start; } i { width: 24px; height: 24px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--muto); flex: none; font: 700 15px/24px var(--serie); text-align: center; } .fatto i { background: var(--bene); color: var(--fondo); box-shadow: none; } .fatto b { font-weight: 550; color: var(--muto); } small { display: block; font-size: 15px; color: var(--muto); line-height: 1.32; } b { font-weight: 680; } </style>
