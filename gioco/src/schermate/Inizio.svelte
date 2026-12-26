<script lang="ts">
  import { PROTAGONISTI, PARTITI } from "../contenuti/partiti"; import { IDEE } from "../contenuti/idee"; import { VOCI } from "../contenuti/paese";
  import { COLORI_TUOI, FONDABILI, GUIDE_FINTE } from "../contenuti/fondabili"; import { data, nuovaPartita, PARTENZA_TUO } from "../motore/partita"; import type { Obiettivo } from "../motore/tipi";
  import { CASA, metti, salvataggio, VERSIONE } from "./gioco.svelte";
  let passo = $state(0), chi = $state(""), ob = $state<Obiettivo["voce"][]>([]), conferma = $state(false), idee = $state(""), nome = $state(""), guida = $state(""), colore = $state("");
  /* passi: 0 casa, 1 chi, 2 obiettivi, 3 le idee del partito nuovo, 4 il suo nome */
  const F = $derived(FONDABILI.find((x) => x.id == idee)), tuo = $derived(chi == "tuo"), pronto = $derived(!!F && nome.trim().length > 1 && guida.trim().length > 1 && !PARTITI.some((p) => p.nome.toLowerCase() == nome.trim().toLowerCase()));
  const scegliIdee = (id: string) => { idee = id; const f = FONDABILI.find((x) => x.id == id)!; nome = f.nome; colore = f.colore; guida ||= GUIDE_FINTE[Math.floor(Math.random() * GUIDE_FINTE.length)]!; };
  const num = (n: number) => n.toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 }), P = (id: string) => PARTITI.find((p) => p.id == id)!; 
  const voci: [Obiettivo["voce"], string, string][] = [...Object.entries(VOCI).map(([k, v]) => [k, v.nome, v.cosa] as [Obiettivo["voce"], string, string]), ["debito", "Debito pubblico", "Sei punti di Pil in meno"], ["lavoro", "Disoccupazione", "Un punto e mezzo in meno"], ["crescita", "Crescita", "Quasi un punto in più ogni anno"]];
  const scambia = (k: Obiettivo["voce"]) => { ob = ob.includes(k) ? ob.filter((x) => x != k) : ob.length < 6 ? [...ob, k] : ob; };
  const parti = () => metti(nuovaPartita({ partito: chi, obiettivi: $state.snapshot(ob) as typeof ob, ...(tuo ? { fonda: { idee, nome, leader: guida, colore } } : {}) }));
</script>
<div class="tutto">
  <section class="scena">
    {#if passo == 0 || (!chi && passo < 3)}<svg viewBox="0 0 400 190" aria-hidden="true">{#each [0, 1, 2, 3, 4, 5, 6] as r}{#each Array.from({ length: 17 + r * 4 }) as _, i}{@const n = 16 + r * 4}{@const a = (Math.PI * i) / n}<circle cx={200 - Math.cos(a) * (76 + r * 18)} cy={188 - Math.sin(a) * (76 + r * 18)} r="4.6" fill={i < n * 0.45 ? "#c9525d" : i > n * 0.55 ? "#6f93c9" : "#d9b45c"} />{/each}{/each}</svg><p class="data">Maggio 2027</p>
    {:else if passo == 3 || (passo == 4 && !F)}<h2>Un partito nuovo</h2><p class="prof">Nessun deputato, nessuna sede, nessun debito con nessuno. Per entrare in Parlamento serve il 3% da soli, oppure un alleato che ti apra la porta.</p>
    {:else if (passo == 4 || tuo) && F}<i class="segno" style:background={colore}></i><h2>{nome || F.nome}</h2><p>{guida}</p><p class="prof">{F.radici}</p><p>Nei sondaggi intorno all’{num(PARTENZA_TUO)}%</p>
    {:else}{@const x = PROTAGONISTI.find((y) => y.partito == chi)!}<i class="segno" style:background={P(chi).colore}></i><h2>{x.nome}</h2><p>{P(chi).nome}</p><p class="prof">{x.profilo}</p><p>Nei sondaggi al {num(P(chi).sondaggio)}%</p>{/if}
  </section>
  <section class="destra">
    {#if passo == 0}
      {#if CASA}<a class="casa" href={CASA}>Pagina iniziale dell’app</a>{/if}
      <h1 class="nome">Legislatura</h1>
      <p class="apre">Camere sciolte, l’Italia torna alle urne in anticipo. Partiti, piazze, mercati e palazzi hanno già cominciato a muoversi. Tocca a te.</p>
      <footer>
        {#if salvataggio && !conferma}<button class="b primo" onclick={() => metti(salvataggio)}>Continua: {salvataggio.io.nome}, {data(salvataggio.mese)}</button>{/if}
        {#if salvataggio && conferma}<p class="poco">La partita salvata sarà sostituita appena ne cominci un’altra.</p><button class="b primo" onclick={() => (passo = 1)}>Sì, nuova partita</button><button class="b" onclick={() => (conferma = false)}>No</button>
        {:else}<button class="b" class:primo={!salvataggio} onclick={() => (salvataggio ? (conferma = true) : (passo = 1))}>Nuova partita</button>{/if}
      </footer>{#if VERSIONE}<p class="versione">Versione del {VERSIONE}</p>{/if}
    {:else if passo == 1}
      <h1>Chi vuoi essere?</h1>
      <div class="corpo"><button class="chi riga nuovo" onclick={() => (passo = 3)}><i style:background="var(--oro)"></i><span class="cresce"><b>Fonda un partito tuo</b><small>Scegli idee, nome, guida e colore. Si parte da zero.</small></span></button>{#each PROTAGONISTI as p}<button aria-pressed={chi == p.partito} class="chi riga" class:scelto={chi == p.partito} onclick={() => (chi = p.partito)}><i style:background={P(p.partito).colore}></i><span class="cresce"><b>{p.nome}</b><small>{P(p.partito).nome}. {IDEE[p.partito]!.corrente}</small></span><span class="voti">{num(P(p.partito).sondaggio)}%<small>sondaggi</small></span></button>{/each}</div>
      <footer><button class="b primo" disabled={!chi || tuo} onclick={() => (passo = 2)}>{chi && !tuo ? `Gioca con ${PROTAGONISTI.find((y) => y.partito == chi)!.nome}` : "Scegli chi guidare"}</button><button class="b" onclick={() => (passo = 0)}>Indietro</button></footer>
    {:else if passo == 3}
      <h1>Quali idee porti?</h1>
      <div class="corpo">{#each FONDABILI as f}<button aria-pressed={idee == f.id} class="chi riga" class:scelto={idee == f.id} onclick={() => scegliIdee(f.id)}><i style:background={f.colore}></i><span class="cresce"><b>{f.corrente}</b><small>{f.cosa}</small></span></button>{/each}</div>
      <footer><button class="b primo" disabled={!F} onclick={() => (passo = 4)}>{F ? "Dagli un nome" : "Scegli da dove parti"}</button><button class="b" onclick={() => { if (tuo) chi = ""; passo = 1; }}>Indietro</button></footer>
    {:else if passo == 4 && F}
      <h1>Come si chiama?</h1>
      <div class="corpo forma"><label><span>Il partito</span><input maxlength="34" bind:value={nome} autocomplete="off" autocorrect="off" /></label><label><span>Chi lo guida</span><input maxlength="30" bind:value={guida} autocomplete="off" autocorrect="off" /></label>
        <span>Il colore</span><div class="colori">{#each COLORI_TUOI as c}<button aria-label="Colore" aria-pressed={colore == c} style:background={c} onclick={() => (colore = c)}></button>{/each}</div>
        <p class="poco">I suoi temi: {F.temi.map((t) => VOCI[t].nome.toLowerCase()).join(", ")}. Non governerebbe con {F.maiCon.length ? F.maiCon.slice(0, 4).map((x) => P(x).nome).join(", ") : "nessuno in particolare: tratta con tutti"}.</p></div>
      <footer><button class="b primo" disabled={!pronto} onclick={() => { chi = "tuo"; passo = 2; }}>{pronto ? `Fonda ${nome.trim()}` : nome.trim().length < 2 || guida.trim().length < 2 ? "Scrivi nome e guida" : "Questo nome esiste già"}</button><button class="b" onclick={() => (passo = 3)}>Indietro</button></footer>
    {:else}
      <h1>Che cosa vuoi cambiare?</h1><p class="poco muto">Fino a sei obiettivi. Saranno la misura con cui il Paese giudicherà il tuo progetto.</p>
      <div class="corpo ob">{#each voci as [k, n, c]}<button aria-pressed={ob.includes(k)} disabled={ob.length > 5 && !ob.includes(k)} onclick={() => scambia(k)}><b>{n}</b><small>{c}</small></button>{/each}</div>
      <footer><button class="b primo" onclick={parti}>{ob.length ? `Comincia con ${ob.length} ${ob.length == 1 ? "obiettivo" : "obiettivi"}` : "Comincia senza obiettivi"}</button><button class="b" onclick={() => (passo = tuo ? 4 : 1)}>Indietro</button></footer>
    {/if}
  </section>
</div>
<style>
  .nuovo { border: 1px dashed rgba(255, 255, 255, .5); } .forma { display: flex; flex-direction: column; gap: 10px; } .forma label { display: grid; gap: 6px; } .forma span { font-weight: 650; } .forma input { width: 100%; min-height: 52px; border: 0; border-radius: 14px; padding: 8px 14px; font-size: 20px; font-weight: 700; background: #fff; color: #1c2333; } .colori { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; } .colori button { height: 44px; border-radius: 12px; border: 3px solid transparent; } .colori button[aria-pressed="true"] { border-color: #fff; }
  .tutto { position: absolute; inset: 0; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); padding: calc(var(--st) + 10px) max(18px, var(--sr)) max(14px, var(--sb)) max(18px, var(--sl)); --bg: #1c2333; background: var(--bg); color: #fff; }
  .scena { display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 8px 0 12px; } .scena svg { width: 100%; max-height: 30dvh; } .scena h2 { font-size: 30px; } .data { font-weight: 700; font-size: 22px; text-align: center; color: var(--oro); margin-top: 10px; } .segno { width: 46px; height: 7px; border-radius: 3px; margin-bottom: 6px; } .prof { font-size: 16.5px; margin: 4px 0; }
  .destra { display: flex; flex-direction: column; min-height: 0; } h1 { margin-bottom: 8px; } .nome { font-size: clamp(46px, 14vw, 62px); margin: auto 0 0; letter-spacing: -.03em; } .apre { font-size: 19px; line-height: 1.36; margin: 10px 0 auto; max-width: 30em; color: #dfe5ee; }
  .versione { font-size: 14px; color: #c9d3df; margin-top: 10px; } .casa { align-self: flex-start; min-height: 44px; display: inline-flex; align-items: center; font-weight: 650; color: #fff; text-underline-offset: 3px; }
  .corpo { flex: 1; min-height: 0; overflow-y: auto; align-content: start; display: grid; gap: 8px; grid-auto-rows: max-content; padding: 4px; margin: 0 -4px; scrollbar-width: none; } footer { display: flex; flex-wrap: wrap; gap: 9px; padding-top: 12px; align-items: center; } footer .b { flex: 1 1 34%; color: #fff; box-shadow: inset 0 0 0 2px rgb(255 255 255 / .55); } footer .primo { flex: 1.6 1 50%; order: 2; background: var(--oro); color: #241c0a; box-shadow: none; } footer p { flex: 1 1 100%; color: #fff; }
  .chi, .ob button { --muto: #4d5d5a; background: #fff; color: #1d2b29; border-radius: 14px; padding: 11px 14px; min-height: 58px; } .chi i { width: 6px; align-self: stretch; border-radius: 3px; flex: none; } .chi[aria-pressed="true"], .ob button[aria-pressed="true"] { box-shadow: 0 0 0 4px var(--oro); } small { font-size: 15px; line-height: 1.22; color: var(--muto); display: block; } .voti { font-weight: 700; font-size: 18px; text-align: right; } .voti small { font-size: 14px; font-weight: 500; } .poco.muto { color: #dfe5ee; }
  .ob { grid-template-columns: 1fr 1fr; } .ob button { display: grid; align-content: start; } .ob button:disabled { opacity: .5; } b { font-size: 17px; line-height: 1.2; }
  @media (orientation: landscape) { .tutto { grid-template: minmax(0, 1fr) / 38% minmax(0, 1fr); gap: 26px; } .scena svg { max-height: none; } .nome { font-size: 56px; } .apre { font-size: 17.5px; } }
</style>
