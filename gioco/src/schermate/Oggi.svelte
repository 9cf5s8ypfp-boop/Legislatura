<script lang="ts">
  import { VOCI } from "../contenuti/paese"; import { LEGGI } from "../contenuti/leggi"; import { DOSSIER } from "../contenuti/dossier"; import type { IdDossier } from "../motore/tipi";
  import { avanti, data, mesi } from "../motore/partita"; import { blocchi, intenzioni } from "../motore/elezioni"; import { consenso } from "../motore/parlamento"; import { capo, puntoDebole } from "../motore/opposizione"; import { camereSciolte, mosse, giocaMossa } from "../motore/politica"; import { progresso } from "../motore/tempo"; import { alternativa, affanno, leggiAnno, RITMO } from "../motore/fatica"; import { membri, nomeCoalizione } from "../motore/coalizione"; import { livello, nomeRegime, democrazia } from "../motore/ordine"; import { trovate } from "../motore/eredita"; import { lineaOra } from "../motore/dossier";
  import { apri, comincia, fai, G, num, segno, stato, vai } from "./gioco.svelte"; import { daDecidere, doveMuoversi, type SceltaMese } from "./scelte"; import ScegliLegge from "./parti/ScegliLegge.svelte"; import MappaMese from "./parti/MappaMese.svelte"; import Guida from "./parti/Guida.svelte";
  const S = $derived(stato()), gov = $derived(S.ruolo == "governo"), io = $derived(S.partiti[S.io.partito]!), c = $derived(consenso(S)), q = $derived(intenzioni(S)), bl = $derived(blocchi(S, q)), mio = $derived(bl.find((b) => b.partiti.includes(io.id))!), prima = $derived(S.storia.at(-7)), restano = $derived(S.scadenza - S.mese), urne = $derived(camereSciolte(S));
  const devi = $derived(daDecidere(S)), puoi = $derived(doveMuoversi(S, devi.length ? 3 : 4)), primo = $derived(devi[0]), rivale = $derived(gov ? capo(S) : S.partiti[S.governo.partiti[0]!]), alt = $derived(gov ? null : alternativa(S)), soci = $derived(membri(S)); let scelta = $state<"" | "proposta" | "firme">("");
  const lontane = $derived(trovate(S).filter((x) => x.vicina < -0.8).length); const N = ["", "una scelta", "due scelte", "tre scelte", "quattro scelte", "cinque scelte", "sei scelte"], su = (t: string) => t[0]!.toUpperCase() + t.slice(1);
  const tocca = (v: SceltaMese) => { if (v.foglio) { if (v.foglio.t == "nodo") fai((S) => { S.usati["guida:nodo"] ??= S.mese; }, false); apri(v.foglio); } else comincia(); };
  const fa = (id: string) => (id == "proposta" || id == "firme" ? (scelta = id) : fai((S) => giocaMossa(S, id)));
  const passa = () => { G.aperto = false; G.fatti = 0; fai((S) => { avanti(S); }, false); scrollTo({ top: 0, behavior: "smooth" }); };
</script>
<div class="oggi">
  <div class="sinistra">
    <div class="chips">
      <button onclick={() => vai("paese", "gruppi")}>Consenso <b class="num">{num(c)}</b></button><button onclick={() => vai("parlamento", "sondaggi")}>Voto <b class="num">{num(mio.voti, 1)}</b></button><button onclick={() => vai("paese", "conti")}>Spread <b class="num">{num(S.conti.spread)}</b></button><button onclick={() => apri({ t: "voce", id: "forza" })}>Forza <b class="num">{num(S.capitale)}</b></button><button aria-label="Menu" class="menu" onclick={() => apri({ t: "menu" })}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
    </div>
    <div class="mappa"><MappaMese voci={[...devi, ...puoi].slice(0, 5)} {tocca} /></div>
  </div>
  <div class="destra">
    <section class="pannello bianca"><i class="presa" aria-hidden="true"></i>
      <h1>{su(data(S.mese))}{devi.length ? `, ${N[devi.length] ?? devi.length + " scelte"}` : ""}</h1>
      <p class="poco muto">{urne ? `Governo ${S.governo.nome} uscente, si vota questo mese.` : (gov ? `Governo ${S.governo.nome}` : `${S.governo.partiti.includes(io.id) ? "Nella maggioranza" : "All’opposizione"} del governo ${S.governo.nome}`) + `, si vota tra ${restano} ${restano == 1 ? "mese" : "mesi"}.`}</p>
      {#snippet voce(v: SceltaMese)}<button onclick={() => tocca(v)}><i style:background={v.colore == "#d6d0c1" ? "#5d5641" : v.colore}></i><span><b>{v.nome}</b>, {v.testo}</span></button>{/snippet}
      {#if devi.length}<div class="voci">{#each devi as v (v.k)}{@render voce(v)}{/each}</div><button class="b primo" style:background={primo!.colore == "#d6d0c1" ? "#5d5641" : primo!.colore} style:color="#fff" onclick={comincia}>Comincia {primo!.da}</button>
      {:else}<div class="voci">{#each puoi as v (v.k)}{@render voce(v)}{/each}</div><button class="b primo avanti" onclick={passa}>{urne ? "Vai alle urne" : `Vai a ${mesi[(((S.mese + 1) % 12) + 12) % 12]}`}</button>{/if}
      {#if !urne}<button class="testo-b" onclick={() => vai("leggi")}>Proponi una legge</button>{/if}
      {#if G.errore}<p class="no poco">Il telefono non riesce a salvare la partita: libera un po’ di spazio.</p>{/if}
    </section>
    <div class="altro">
      <Guida />
      {#if devi.length && puoi.length}<section><h2>Prima puoi anche muoverti qui</h2><div class="lista">{#each puoi as v (v.k)}<button class="riga" onclick={() => tocca(v)}><i class="punto" style:background={v.colore}></i><span class="cresce"><b>{v.nome}</b> <span class="poco muto">{v.testo}</span></span></button>{/each}</div></section>{/if}
      {#if gov && affanno(S) > 0}<p class="scheda poco"><b class="att">Stai correndo.</b> {leggiAnno(S)} leggi in un anno, gli uffici ne reggono {RITMO - 1}. Quelle in più rendono meno, costano più forza e stancano gli alleati.</p>{/if}
      {#if alt}<section><button class="scheda" onclick={() => apri({ t: "alternativa" })}><div class="riga"><h2 class="cresce">Alternativa pronta</h2><b class="gr num {alt.v > 60 ? 'si' : alt.v < 45 ? 'no' : 'att'}">{num(alt.v)}</b></div><div class="barra"><i style:width="{alt.v}%"></i></div><p class="poco muto">{alt.v > 60 ? "Il Paese vi vede pronti a governare." : "Non basta che il governo vada male: il Paese deve credere in voi."} Tocca per vedere che cosa manca.</p></button></section>
        <section id="mosse"><h2>Le tue mosse</h2><div class="lista">{#each mosse(S) as m}<button disabled={!!m.no || m.costo > S.capitale} onclick={() => fa(m.id)}><div class="riga"><b class="cresce">{m.nome}</b><span class="num poco">forza {m.costo}</span></div><p class="poco muto">{m.no ?? (m.costo > S.capitale ? "Non hai abbastanza forza politica" : m.cosa)}</p></button>{/each}</div>{#if S.programma.length}<p class="poco nota">Nel programma: {S.programma.map((l) => LEGGI[l]!.nome).join("; ")}.</p>{/if}</section>{/if}
      <section><h2>Le tue leve</h2><div class="lista">
        <button onclick={() => apri({ t: "coalizione" })}><div class="riga"><b class="cresce">{nomeCoalizione(S)}</b><span class="sigle">{#each soci.slice(0, 5) as p}<i class="punto" style:background={p.colore}></i>{/each}</span></div><p class="poco muto">{soci.length > 1 ? `Nome, regole e rapporto con ${soci.length - 1} ${soci.length == 2 ? "alleato" : "alleati"}` : "Sei da solo: cerca alleati"}</p></button>
        <button onclick={() => apri({ t: "partito", id: io.id })}><b>{io.nome}</b><p class="poco muto">Unità {num(io.unita)}, la tua guida {num(S.io.leadership)}. {S.fazioni?.some((f) => f.umore < 32) ? "Una corrente è in rivolta." : "Le correnti si possono incontrare."}</p></button>
        <button onclick={() => apri({ t: "trovate" })}><b>Le leggi di chi c’era prima</b><p class="poco muto">{lontane} lontane dalle tue idee: si tengono, si correggono o si cancellano</p></button>
        {#if gov}<button onclick={() => apri({ t: "ministri" })}><b>I ministri</b><p class="poco muto">Chi guida ogni ministero</p></button>{/if}
        <button onclick={() => apri({ t: "democrazia" })}><div class="riga"><b class="cresce">La Repubblica</b><b class="num {livello(S) == 3 ? '' : 'no'}">{num(democrazia(S))}</b></div><p class="poco muto">{nomeRegime(S)}</p></button>
        {#each Object.keys(DOSSIER) as d}<button onclick={() => apri({ t: "dossier", id: d as IdDossier })}><b>{DOSSIER[d as IdDossier].titolo}</b><p class="poco muto">Linea del governo: {lineaOra(S, d as IdDossier).nome.toLowerCase()}</p></button>{/each}
        <button onclick={() => apri({ t: "enciclopedia" })}><b>Enciclopedia</b><p class="poco muto">Che cosa vuoi capire?</p></button></div></section>
      <section class="scheda pila stretta"><h2>{gov ? "Chi ti sta di fronte" : "Il governo"}</h2>
        {#if rivale}<button class="riga" onclick={() => apri({ t: "partito", id: rivale.id })}><span class="sigla" style:background={rivale.colore}>{rivale.sigla}</span><b class="cresce">{rivale.leader}</b><span class="num">{num(q[rivale.id]!, 1)}%</span></button>{/if}
        {#if gov}<div class="riga poco"><span class="muto cresce">Compattezza delle opposizioni</span><b class="num {S.fronte > 60 ? 'no' : ''}">{num(S.fronte)}</b></div><div class="barra"><i style:width="{S.fronte}%" style:background={S.fronte > 60 ? "var(--male)" : "var(--forse)"}></i></div><p class="poco">Colpiranno dove sei più debole: <b>{VOCI[puntoDebole(S)].nome.toLowerCase()}</b>.</p>{:else}<p class="poco muto">Consenso {num(c)}{prima ? `, ${segno(c - prima.c, 1)} in sei mesi` : ""}.</p>{/if}
        {#if S.firme}<p class="poco att">Firme contro «{LEGGI[S.firme.legge]!.nome}»: {num(S.firme.punti)}%</p>{/if}</section>
      {#if S.obiettivi.length}<section class="scheda pila stretta"><h2>I tuoi obiettivi</h2>{#each S.obiettivi as o}{@const p = progresso(S, o)}<div><div class="riga poco"><span class="cresce">{o.voce in VOCI ? VOCI[o.voce as keyof typeof VOCI].nome : o.voce == "debito" ? "Debito pubblico" : o.voce == "lavoro" ? "Disoccupazione" : "Crescita"}</span><b class="num {p < 0 ? 'no' : p > 50 ? 'si' : ''}">{p < 0 ? "peggiora" : p + "%"}</b></div><div class="barra"><i style:width="{Math.max(0, p)}%"></i></div></div>{/each}</section>{/if}
      {#if S.diario.length}<section class="scheda"><h2>Diario</h2><ul class="poco">{#each S.diario.slice(0, 6) as d}<li><span class="muto">{data(d.m)}</span> {d.t}</li>{/each}</ul></section>{/if}
    </div>
  </div>
</div>
{#if scelta}<ScegliLegge tipo={scelta} chiudi={() => (scelta = "")} />{/if}
<style>
  .oggi { margin-top: -6px; } .chips { display: flex; gap: 6px; } .chips button { flex: 1 1 0; min-width: 0; min-height: 50px; background: var(--c-carta); border-radius: 16px; padding: 4px 2px; font-size: 13.5px; font-weight: 550; white-space: nowrap; text-align: center; letter-spacing: -.02em; line-height: 1.15; color: var(--c-muto); } .chips b { font-weight: 750; display: block; font-size: 18px; color: var(--c-testo); } .menu { display: grid; place-items: center; flex: 0 0 46px !important; padding: 0 !important; }
  .mappa { height: min(49dvh, 112vw); margin: 6px -8px 0; }
  .pannello { position: relative; border-radius: 26px 26px 22px 22px; padding: 10px 18px 14px; margin: 0 -8px; box-shadow: 0 -6px 30px rgb(20 30 32 / .1); } .presa { display: block; width: 38px; height: 5px; border-radius: 3px; background: var(--riga); margin: 0 auto 10px; } .pannello h1 { font-size: 27px; margin-bottom: 3px; }
  .voci { margin: 8px 0 12px; } .voci button { display: flex; gap: 12px; width: 100%; padding: 10px 0; min-height: 46px; border-top: 1px solid var(--riga); align-items: flex-start; line-height: 1.32; } .voci button i { width: 16px; height: 16px; border-radius: 5px; flex: none; margin-top: 3px; } .voci b { font-weight: 680; }
  .avanti { background: var(--c-accento); color: var(--c-su); } .pannello .testo-b { width: 100%; text-align: center; margin-top: 4px; }
  .altro { display: grid; gap: 24px; margin-top: 22px; } .altro h2 { margin-bottom: 9px; } .altro .scheda h2 { margin-bottom: 0; } .nota { margin-top: 8px; } .gr { font-size: 26px; } .scheda .barra { margin: 8px 0; } .sigle { display: flex; gap: 4px; }
  ul { list-style: none; padding: 0; display: grid; gap: 8px; margin-top: 8px; } ul span { display: block; font-size: 14px; }
  @media (min-width: 640px) and (orientation: landscape) { .oggi { display: grid; grid-template-columns: 44% 1fr; gap: 24px; margin-top: 0; } .sinistra { position: sticky; top: 12px; align-self: start; height: calc(100dvh - 24px); display: flex; flex-direction: column; } .mappa { flex: 1; height: auto; min-height: 0; margin: 4px 0 0; } .pannello { margin: 0; border-radius: 24px; } .presa { display: none; } }
  @media (max-width: 374px) { .chips button { font-size: 12.5px; } }
</style>
