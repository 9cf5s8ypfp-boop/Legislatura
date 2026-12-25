<script lang="ts">
  import { PROTAGONISTI, PARTITI } from "../contenuti/partiti"; import { IDEE } from "../contenuti/idee"; import { VOCI } from "../contenuti/paese";
  import { data, nuovaPartita } from "../motore/partita"; import type { Obiettivo } from "../motore/tipi";
  import { CASA, metti, salvataggio } from "./gioco.svelte";
  let passo = $state(0), chi = $state(""), ob = $state<Obiettivo["voce"][]>([]), conferma = $state(false);
  const P = (id: string) => PARTITI.find((p) => p.id == id)!; 
  const voci: [Obiettivo["voce"], string, string][] = [...Object.entries(VOCI).map(([k, v]) => [k, v.nome, v.cosa] as [Obiettivo["voce"], string, string]), ["debito", "Debito pubblico", "Sei punti di Pil in meno"], ["lavoro", "Disoccupazione", "Un punto e mezzo in meno"], ["crescita", "Crescita", "Quasi un punto in più ogni anno"]];
  const scambia = (k: Obiettivo["voce"]) => { ob = ob.includes(k) ? ob.filter((x) => x != k) : ob.length < 6 ? [...ob, k] : ob; };
  const parti = () => metti(nuovaPartita({ partito: chi, obiettivi: ob }));
</script>
<div class="tutto">
  <section class="scena">
    {#if passo == 0 || !chi}<svg viewBox="0 0 400 190" aria-hidden="true">{#each [0, 1, 2, 3, 4, 5, 6] as r}{#each Array.from({ length: 17 + r * 4 }) as _, i}{@const n = 16 + r * 4}{@const a = (Math.PI * i) / n}<circle cx={200 - Math.cos(a) * (76 + r * 18)} cy={188 - Math.sin(a) * (76 + r * 18)} r="4.6" fill={i < n * 0.45 ? "#c9525d" : i > n * 0.55 ? "#6f93c9" : "#d9b45c"} />{/each}{/each}</svg><p class="data">Maggio 2027</p>
    {:else}{@const x = PROTAGONISTI.find((y) => y.partito == chi)!}<i class="segno" style:background={P(chi).colore}></i><h2>{x.nome}</h2><p>{P(chi).nome}</p><p class="prof">{x.profilo}</p><p>Sfida {x.sfida}</p>{/if}
  </section>
  <section class="destra">
    {#if passo == 0}
      {#if CASA}<a class="casa" href={CASA}>Pagina iniziale dell’app</a>{/if}
      <h1 class="nome">Legislatura</h1>
      <p class="apre">Camere sciolte, l’Italia torna alle urne in anticipo. Ogni scelta muove una rete di persone, idee e poteri, e la rete risponde.</p>
      <footer>
        {#if salvataggio && !conferma}<button class="b primo" onclick={() => metti(salvataggio)}>Continua: {salvataggio.io.nome}, {data(salvataggio.mese)}</button>{/if}
        {#if salvataggio && conferma}<p class="poco">La partita salvata sarà sostituita appena ne cominci un’altra.</p><button class="b primo" onclick={() => (passo = 1)}>Sì, nuova partita</button><button class="b" onclick={() => (conferma = false)}>No</button>
        {:else}<button class="b" class:primo={!salvataggio} onclick={() => (salvataggio ? (conferma = true) : (passo = 1))}>Nuova partita</button>{/if}
      </footer>
    {:else if passo == 1}
      <h1>Chi vuoi essere?</h1>
      <div class="corpo lista chi1">{#each PROTAGONISTI as p}<button aria-pressed={chi == p.partito} class="chi riga" class:scelto={chi == p.partito} onclick={() => (chi = p.partito)}><i style:background={P(p.partito).colore}></i><span class="cresce"><b>{p.nome}</b><small>{P(p.partito).nome}. {IDEE[p.partito]!.corrente}</small></span><span class="sfida">{p.sfida}</span></button>{/each}</div>
      <footer><button class="b primo" disabled={!chi} onclick={() => (passo = 2)}>{chi ? `Gioca con ${PROTAGONISTI.find((y) => y.partito == chi)!.nome}` : "Scegli chi guidare"}</button><button class="b" onclick={() => (passo = 0)}>Indietro</button></footer>
    {:else}
      <h1>Che cosa vuoi cambiare?</h1><p class="poco muto">Fino a sei obiettivi. Misurano il tuo progetto, non ti impediscono nulla.</p>
      <div class="corpo ob">{#each voci as [k, n, c]}<button aria-pressed={ob.includes(k)} disabled={ob.length > 5 && !ob.includes(k)} onclick={() => scambia(k)}><b>{n}</b><small>{c}</small></button>{/each}</div>
      <footer><button class="b primo" onclick={parti}>{ob.length ? `Comincia con ${ob.length} ${ob.length == 1 ? "obiettivo" : "obiettivi"}` : "Comincia senza obiettivi"}</button><button class="b" onclick={() => (passo = 1)}>Indietro</button></footer>
    {/if}
  </section>
</div>
<style>
  .tutto { grid-column: 1 / -1; grid-row: 1 / -1; display: grid; grid-template-columns: 42% minmax(0, 1fr); gap: 20px; min-height: 0; padding-top: calc(12px + var(--st)); }
  .scena { background: #14243a; color: #fff; margin: -40px 0 -40px -120px; padding: 40px 28px 40px 120px; display: flex; flex-direction: column; justify-content: center; gap: 6px; } .scena svg { width: 100%; } .scena h2 { font-size: 36px; } .data { font: 700 26px/1 var(--titoli); text-align: center; color: #d9b45c; margin-top: 14px; } .segno { width: 46px; height: 6px; border-radius: 3px; margin-bottom: 8px; } .prof { font-size: 18px; margin: 8px 0; }
  .destra { display: flex; flex-direction: column; min-height: 0; background: #fff; border-radius: 8px; padding: 14px 18px 12px; } h1 { margin-bottom: 6px; } .nome { font-size: 64px; margin: auto 0 0; } .apre { font-size: 19px; line-height: 1.36; margin: 8px 0 auto; max-width: 30em; }
  .casa { align-self: flex-start; min-height: 44px; display: inline-flex; align-items: center; font-weight: 650; color: var(--testo); text-underline-offset: 3px; }
  .chi1 { display: block !important; } .corpo { flex: 1; min-height: 0; overflow-y: auto; align-content: start; } footer { display: flex; gap: 8px; padding-top: 10px; align-items: center; } footer .b { flex: 1; } footer .primo { flex: 1.6; } footer p { flex: 1.4; }
  .chi i { width: 6px; align-self: stretch; border-radius: 3px; flex: none; } .chi.scelto { box-shadow: none; clip-path: none; } small { font-size: 15px; line-height: 1.22; color: var(--muto); display: block; } .sfida { font-weight: 650; font-size: 15px; }
  .ob { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 6px; grid-auto-rows: max-content; } .ob button { background: #f1f4f8; border-radius: 7px; padding: 8px 10px; min-height: 58px; display: grid; align-content: start; } .ob button[aria-pressed="true"] { background: #1d3557; color: #fff; } .ob button[aria-pressed="true"] small { color: #c9d5e4; } .ob button:disabled { opacity: .5; }
</style>
