<script lang="ts">
  import { PROTAGONISTI, PARTITI } from "../contenuti/partiti"; import { IDEE } from "../contenuti/idee"; import { VOCI } from "../contenuti/paese";
  import { data, nuovaPartita } from "../motore/partita"; import type { Obiettivo } from "../motore/tipi";
  import { metti, salvataggio } from "./gioco.svelte";
  let passo = $state(0), ruolo = $state<"governo" | "opposizione">("governo"), chi = $state(""), ob = $state<Obiettivo["voce"][]>([]), conferma = $state(false);
  const P = (id: string) => PARTITI.find((p) => p.id == id)!; const lista = $derived(PROTAGONISTI.filter((p) => ruolo == "opposizione" || p.parte == "libero"));
  const voci: [Obiettivo["voce"], string, string][] = [...Object.entries(VOCI).map(([k, v]) => [k, v.nome, v.cosa] as [Obiettivo["voce"], string, string]), ["debito", "Debito pubblico", "Sei punti di Pil in meno"], ["lavoro", "Disoccupazione", "Un punto e mezzo in meno"], ["crescita", "Crescita", "Quasi un punto in più ogni anno"]];
  const scambia = (k: Obiettivo["voce"]) => { ob = ob.includes(k) ? ob.filter((x) => x != k) : ob.length < 6 ? [...ob, k] : ob; };
  const parti = () => metti(nuovaPartita({ partito: chi, ruolo, obiettivi: ob }));
</script>
<div class="tutto">
  {#if passo == 0}
    <section class="porta">
      <svg viewBox="0 0 400 190" aria-hidden="true">{#each [0, 1, 2, 3, 4, 5, 6] as r}{#each Array.from({ length: 17 + r * 4 }) as _, i}{@const n = 16 + r * 4}{@const a = (Math.PI * i) / n}<circle cx={200 - Math.cos(a) * (76 + r * 18)} cy={188 - Math.sin(a) * (76 + r * 18)} r="4.6" opacity={0.35 + r * 0.09} />{/each}{/each}</svg>
      <h1>Legislatura <span>8.0</span></h1>
      <p>Gennaio 2028. Le nuove Camere sono al lavoro. Ogni legge muove una rete di persone, idee e poteri, e la rete risponde.</p>
      <div class="pila">
        {#if salvataggio}<button class="b primo" onclick={() => metti(salvataggio)}>Continua: {salvataggio.io.nome}, {data(salvataggio.mese)}</button>{/if}
        {#if salvataggio && conferma}<p class="poco">La partita salvata sarà sostituita appena ne cominci un’altra.</p><button class="b" onclick={() => (passo = 1)}>Sì, nuova partita</button>
        {:else}<button class="b" class:primo={!salvataggio} onclick={() => (salvataggio ? (conferma = true) : (passo = 1))}>Nuova partita</button>{/if}
      </div>
    </section>
  {:else if passo == 1}
    <section class="pila">
      <button class="testo-b" onclick={() => (passo = 0)}>Indietro</button><h1>Chi vuoi essere?</h1>
      <div class="seg"><button aria-pressed={ruolo == "governo"} onclick={() => { ruolo = "governo"; chi = ""; }}>Al governo</button><button aria-pressed={ruolo == "opposizione"} onclick={() => { ruolo = "opposizione"; chi = ""; }}>All’opposizione</button></div>
      <p class="poco muto">{ruolo == "governo" ? "La tua coalizione ha vinto e guidi Palazzo Chigi." : "Gli altri hanno vinto. Devi farli cadere, o batterli tra quattro anni e nove mesi."}</p>
      <div class="lista">{#each lista as p}<button aria-pressed={chi == p.partito} class="chi" onclick={() => { chi = p.partito; passo = 2; }}><i style:background={P(p.partito).colore}></i><span><b>{p.nome}</b><small>{P(p.partito).nome}. {IDEE[p.partito]!.corrente}</small><em>{p.profilo}</em></span></button>{/each}</div>
    </section>
  {:else}
    <section class="pila">
      <button class="testo-b" onclick={() => (passo = 1)}>Indietro</button><h1>Che cosa vuoi cambiare?</h1><p class="muto">Scegli fino a sei obiettivi. Servono a misurare il tuo progetto e non ti impediscono nulla.</p>
      <div class="ob">{#each voci as [k, n, c]}<button aria-pressed={ob.includes(k)} disabled={ob.length > 5 && !ob.includes(k)} onclick={() => scambia(k)}><b>{n}</b><small>{c}</small></button>{/each}</div>
      <div class="fondo"><button class="b primo" onclick={parti}>{ob.length ? `Comincia con ${ob.length} ${ob.length == 1 ? "obiettivo" : "obiettivi"}` : "Comincia senza obiettivi"}</button></div>
    </section>
  {/if}
</div>
<style>
  .tutto { max-width: 620px; margin: 0 auto; padding: calc(16px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom)); }
  .porta { min-height: calc(100dvh - 40px); display: flex; flex-direction: column; justify-content: center; gap: 22px; } .porta svg { width: 100%; fill: var(--granata); } .porta h1 { font-size: clamp(42px, 13vw, 66px); font-stretch: 74%; font-weight: 800; line-height: .95; } h1 span { color: var(--granata); } .porta p { font-size: 18px; max-width: 34em; }
  .chi { display: flex; gap: 12px; align-items: stretch; } .chi i { width: 6px; border-radius: 3px; flex: none; } .chi span { display: grid; gap: 2px; } small { font-size: 14px; color: var(--muto); display: block; } em { font-style: normal; font-size: 15px; }
  .ob { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .ob button { background: var(--carta); border-radius: 12px; padding: 11px 13px; border: 2px solid transparent; min-height: 74px; display: grid; align-content: start; } .ob button[aria-pressed="true"] { border-color: var(--granata); background: var(--velo); } .ob button:disabled { opacity: .5; }
  .fondo { position: sticky; bottom: 0; padding: 12px 0 calc(8px + env(safe-area-inset-bottom)); background: linear-gradient(transparent, var(--fondo) 30%); }
</style>
