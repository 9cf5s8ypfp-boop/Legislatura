<script lang="ts">
  /* La notte elettorale: exit poll, scrutinio, risultato e perché è andata così. */
  import type { Momento } from "../../motore/tipi"; import { blocchi, SISTEMI } from "../../motore/elezioni"; import { data } from "../../motore/partita"; import { coloreBlocco, grande, nomeBlocco, nottata, seggiDi, spiega } from "../../motore/spoglio"; import { REGIONI } from "../../contenuti/regioni";
  import { num, segno, stato } from "../gioco.svelte"; import { COLORI } from "../temi"; import Foglio from "../parti/Foglio.svelte"; import Emiciclo from "../parti/Emiciclo.svelte"; import Mappa from "../parti/Mappa.svelte"; import Comandi from "../parti/Comandi.svelte"; import Collegi from "../parti/Collegi.svelte"; import { TERR } from "../../contenuti/territori"; import { regia } from "../parti/regia.svelte"; import { untrack } from "svelte";
  let { m }: { m: Extract<Momento, { t: "elezioni" }> } = $props(); const S = untrack(stato), r = untrack(() => m.r), passi = nottata(S, r), R = regia(passi.length); let scelta = $state("");
  const p = $derived(passi[R.i]!), bl = $derived(blocchi(S, p.voti)), mio = $derived(bl.find((b) => b.partiti.includes(S.io.partito))!), due = $derived([...new Set([...bl.slice(0, 2), mio])]), n = $derived(seggiDi(mio, p.seggi)), perche = spiega(S, r), premio = r.sistema == "attuale";
  const colori = $derived(Object.fromEntries(Object.entries(p.regioni).map(([k, x]) => { const b = blocchi(S, x.voti)[0]!; return [k, { c: coloreBlocco(S, b, p.voti), o: x.margine < 2 ? 0.35 : x.f < 0.6 ? 0.55 : x.margine < 8 ? 0.75 : 0.95 }]; })));
  const punti = $derived(Object.fromEntries(Object.entries(p.luoghi).filter(([t]) => TERR[t]!.reg != "est").map(([t, v]) => { const b = blocchi(S, v); return [t, { c: coloreBlocco(S, b[0]!, p.voti), anello: b[0]!.voti - (b[1]?.voti ?? 0) < 2 }]; })));
  const notizie = $derived(passi.slice(0, R.i + 1).flatMap((x) => x.notizie.map((t) => ({ ora: x.ora, t }))).reverse()), reg = $derived(REGIONI.find((x) => x.id == scelta)), inR = $derived(scelta ? p.regioni[scelta] : undefined);
</script>
<Foglio tema={COLORI.voto} sopra="La notte del voto" solo didascalia={R.fine ? "Tocca una Regione" : p.exit ? "Exit poll" : `Scrutinato il ${num(p.scrutinate)}%`} titolo={R.fine ? `Elezioni, ${data(r.mese)}` : "La notte dello spoglio"}>
  {#snippet scena()}<Mappa {colori} {punti} bind:scelta />{/snippet}
  <div class="riga capo"><b class="ora num">{p.ora}</b><span class="cresce poco">{p.exit ? "Exit poll, margine di due punti" : R.fine ? "Scrutinio finito" : `Sezioni scrutinate ${num(p.scrutinate)}%`}</span></div><div class="barra"><i style:width="{p.scrutinate}%"></i></div>
  {#if R.fine}<p class="frase">{n >= 201 ? "Avete vinto: la maggioranza è vostra." : bl[0] == mio ? "Siete primi, ma senza maggioranza." : "Avete perso. Ora si decide che cosa fare di questa sconfitta."}</p>{/if}
  <div class="blocchi">{#each due as b (b.id)}<div><div class="riga"><i class="punto" style:background={coloreBlocco(S, b, p.voti)}></i><span class="cresce">{grande(nomeBlocco(S, b, p.voti))}{b == mio ? ", voi" : ""}</span><b class="num gr">{p.exit ? "circa " + num(b.voti) : num(b.voti, 1)}%</b></div><div class="pista"><i style:width="{Math.min(100, (b.voti / 60) * 100)}%" style:background={coloreBlocco(S, b, p.voti)}></i>{#if premio}<s style:left="{(42 / 60) * 100}%"></s>{/if}</div></div>{/each}{#if premio}<p class="poco muto">La riga segna il 42%: il primo che la supera prende 70 deputati in più.</p>{/if}</div>
  {#if !R.fine && notizie[0]}<p class="ultima" aria-live="polite"><span class="muto num poco">{notizie[0].ora}</span> {notizie[0].t}</p>{/if}
  <div><div class="lato"><Emiciclo {S} conta={p.seggi} evidenzia={mio.partiti} /><p class="poco muto centro">I vostri seggi{R.fine ? "" : ", stima"}</p>
    <div class="dett" aria-live="off">{#if reg}<b>{reg.nome}</b>{#if inR}<p class="poco num">{num(inR.f * 100)}% scrutinato</p>{#each blocchi(S, inR.voti).slice(0, 3) as b}<div class="riga poco"><span class="cresce">{grande(nomeBlocco(S, b, inR.voti))}</span><b class="num">{num(b.voti, 1)}%</b></div>{/each}{:else}<p class="poco muto">Non arriva ancora nessun dato.</p>{/if}{:else}<p class="poco muto">Tocca una Regione per vedere voti e collegi.</p>{/if}</div></div></div>
  <Collegi {S} {r} {p} fine={R.fine} {scelta} />
  {#if R.fine}
    <h3>Perché è andata così</h3>
    <p class="poco muto">{perche.cambia ? "I gruppi che si sono spostati di più rispetto all’ultimo voto." : "I gruppi in cui siete andati meglio e peggio della vostra media."}</p>
    <div class="lista">{#each perche.gruppi as g}<div class="riga"><span class="cresce">{g.nome} <span class="muto poco">{g.testo}</span></span><b class="num {g.v >= 0 ? 'si' : 'no'}">{segno(g.v, 1)}</b></div>{/each}</div>
    <p class="poco muto spazio">Le Regioni che hanno spostato di più il distacco nazionale, in punti.</p>
    <div class="lista">{#each perche.regioni as g}<div class="riga"><span class="cresce">{g.nome}</span><b class="num {g.v >= 0 ? 'si' : 'no'}">{segno(g.v, 1)}</b></div>{/each}</div>
    <h3>Le liste</h3><p class="poco muto num">Affluenza {num(r.affluenza, 1)}%. Sistema: {SISTEMI[r.sistema]!.nome.toLowerCase()}.</p>
  {/if}
  {#if !R.fine && notizie.length > 1}<h3>Prima, questa notte</h3><div class="lista">{#each notizie.slice(1, 7) as x (x.t)}<div><span class="muto num poco">{x.ora}</span> {x.t}</div>{/each}</div>{/if}
  <table class="num"><thead><tr><th>Lista</th><th>Voti</th><th>Camera</th><th>Prima</th></tr></thead><tbody>{#each Object.entries(p.voti).filter(([k]) => r.voti[k]! > 0.6 && S.partiti[k]).sort((x, y) => r.voti[y[0]]! - r.voti[x[0]]!) as [k, v] (k)}{@const c = p.seggi[k] ?? 0}<tr><td><i class="punto" style:background={S.partiti[k]!.colore}></i>{S.partiti[k]!.nome}</td><td>{num(v, 1)}%</td><td>{c}</td><td class={c >= (r.prima[k] ?? 0) ? "si" : "no"}>{segno(c - (r.prima[k] ?? 0)) || "="}</td></tr>{/each}</tbody></table>
  {#if R.fine && notizie.length}<h3>Come è andata la notte</h3><div class="lista">{#each [...notizie].reverse() as x}<div><span class="muto num poco">{x.ora}</span> {x.t}</div>{/each}</div>{/if}
  {#snippet piede()}<Comandi r={R} />{/snippet}
</Foglio>
<style>
  .capo { margin-bottom: 8px; } .ora { font: 750 30px/1 var(--titoli); } .capo .poco { text-align: right; } .frase { font-size: 19px; font-weight: 650; margin: 14px 0 0; }
  .blocchi { display: grid; gap: 10px; margin: 16px 0 12px; } .gr { font-size: 24px; line-height: 1; } .pista { position: relative; height: 12px; border-radius: 4px; background: var(--incavo); margin-top: 5px; } .pista i { position: absolute; inset: 0 auto 0 0; border-radius: 4px; transition: width .5s; } .pista s { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--testo); }
  .ultima { font-weight: 600; min-height: 62px; border-top: 1px solid var(--riga); padding: 10px 0; }
  .lato { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; align-items: center; } .lato .centro { grid-column: 1; grid-row: 2; } .lato .dett { grid-column: 2; grid-row: 1 / 3; } .centro { text-align: center; } .dett { background: var(--incavo); border-radius: 7px; padding: 10px; } h3 { margin: 22px 0 8px; } .spazio { margin: 14px 0 6px; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; } th { font-size: 13px; color: var(--muto); font-weight: 550; } th, td { padding: 9px 0 9px 8px; border-bottom: 1px solid var(--riga); text-align: right; } th:first-child, td:first-child { text-align: left; padding-left: 0; } td .punto { display: inline-block; margin-right: 8px; width: 10px; height: 10px; }
  @media (prefers-reduced-motion: reduce) { .pista i { transition: none; } }
</style>
