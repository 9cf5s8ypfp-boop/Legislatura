<script lang="ts">
  import { VOCI } from "../contenuti/paese"; import { LEGGI } from "../contenuti/leggi";
  import { avanti, data } from "../motore/partita"; import { blocchi, intenzioni } from "../motore/elezioni"; import { consenso, passera } from "../motore/parlamento"; import { NODI, ORDINE, scarto, valore, influenze } from "../motore/rete"; import { capo, puntoDebole } from "../motore/opposizione"; import { nomeIter } from "../motore/iter"; import { camereSciolte, mosse, giocaMossa } from "../motore/politica"; import { progresso } from "../motore/tempo";
  import { apri, fai, G, num, segno, stato, vai } from "./gioco.svelte"; import Perche from "./parti/Perche.svelte"; import ScegliLegge from "./parti/ScegliLegge.svelte";
  const S = $derived(stato()), gov = $derived(S.ruolo == "governo"), io = $derived(S.partiti[S.io.partito]!), c = $derived(consenso(S)), q = $derived(intenzioni(S)), bl = $derived(blocchi(S, q)), mio = $derived(bl.find((b) => b.partiti.includes(io.id))!), altro = $derived(bl.find((b) => b != mio)!), prima = $derived(S.storia.at(-7)), restano = $derived(S.scadenza - S.mese), urne = $derived(camereSciolte(S));
  const allarmi = $derived.by(() => { const f = influenze(S); return ORDINE.filter((k) => NODI[k].famiglia != "gruppo" && NODI[k].bene != 0).map((k) => ({ k, v: scarto(S, k) * NODI[k].bene })).filter((x) => x.v < -3).sort((a, b) => a.v * (1 + f[a.k] * 0.3) - b.v * (1 + f[b.k] * 0.3)).slice(0, 4); });
  const mie = $derived(S.iter.filter((i) => i.autore == "io")), rivale = $derived(gov ? capo(S) : S.partiti[S.governo.partiti[0]!]); let scelta = $state<"" | "proposta" | "firme">("");
  const FASI: Record<string, string> = { cantiere: "In preparazione", commissione: "In commissione", camera: "Alla Camera", senato: "Al Senato", camera2: "Seconda lettura alla Camera", senato2: "Seconda lettura al Senato", referendum: "Verso il referendum" };
  const fa = (id: string) => (id == "proposta" || id == "firme" ? (scelta = id) : fai((S) => giocaMossa(S, id)));
</script>
<header class="riga"><div class="cresce"><h1 class="data">{data(S.mese)}</h1><p class="poco muto">{urne ? `Governo ${S.governo.nome} uscente, si vota questo mese` : (gov ? `Governo ${S.governo.nome}` : `${S.governo.partiti.includes(io.id) ? "Nella maggioranza" : "All’opposizione"} del governo ${S.governo.nome}`) + `, si vota tra ${restano} ${restano == 1 ? "mese" : "mesi"}`}</p></div><button class="bs" onclick={() => apri({ t: "menu" })}>Menu</button></header>
<section class="cifre">
  <button onclick={() => vai("paese", "gruppi")}><small>Consenso{gov ? "" : " del governo"}</small><b class="num">{num(c)}</b>{#if prima}<span class="num {c - prima.c >= 0 == gov ? 'si' : 'no'}">{segno(c - prima.c, 1)} in sei mesi</span>{/if}</button>
  <button onclick={() => vai("parlamento", "sondaggi")}><small>Se si votasse oggi</small><b class="num">{num(mio.voti, 1)}<i>%</i></b><span class="num">{mio.partiti.length > 1 ? "voi" : "il tuo partito"}, contro {num(altro.voti, 1)}</span></button>
  <button onclick={() => vai("paese", "conti")}><small>Spread</small><b class="num">{num(S.conti.spread)}</b><span class="num {S.conti.ultimoDeficit > 3 ? 'no' : ''}">deficit {num(S.conti.ultimoDeficit, 1)}%</span></button>
  <div><small>Forza politica</small><b class="num">{num(S.capitale)}</b><span class="barra"><i style:width="{S.capitale}%"></i></span></div>
</section>
<div class="avanti"><button class="b primo" onclick={() => fai((S) => { avanti(S); })}>{urne ? "Vai alle urne" : "Avanti"}</button></div>
<div class="due">
  <div class="pila larga">
    {#if gov}
      <section class="pila stretta"><div class="riga"><h2 class="cresce">Leggi in corso</h2><button class="testo-b" onclick={() => vai("leggi")}>Proponi una legge</button></div>
        {#if mie.length}<div class="lista">{#each mie as it}{@const p = passera(S, it)}<button onclick={() => apri({ t: "legge", id: it.legge, abroga: it.abroga })}><b>{nomeIter(it)}</b><div class="riga poco"><span class="muto cresce">{FASI[it.fase]}{it.ostacoli ? `, ostruzionismo: ${it.ostacoli} ${it.ostacoli > 1 ? "mesi persi" : "mese perso"}` : ""}</span>{#if it.fase != "referendum"}<b class="num {p > 0.7 ? 'si' : p > 0.4 ? 'att' : 'no'}">{num(p * 100)}% passa</b>{/if}</div></button>{/each}</div>
        {:else}<p class="muto poco">{urne ? "Le Camere sono sciolte. Le tue leggi arriveranno dopo il voto, se avrai i numeri." : "Nessuna. Il Paese però non aspetta: guarda qui sotto che cosa si muove."}</p>{/if}</section>
    {:else}
      <section class="pila stretta"><h2>Le tue mosse</h2><div class="lista">{#each mosse(S) as m}<button disabled={!!m.no || m.costo > S.capitale} onclick={() => fa(m.id)}><div class="riga"><b class="cresce">{m.nome}</b><span class="num poco">forza {m.costo}</span></div><p class="poco muto">{m.no ?? (m.costo > S.capitale ? "Non hai abbastanza forza politica" : m.cosa)}</p></button>{/each}</div>{#if S.programma.length}<p class="poco">Nel programma: {S.programma.map((l) => LEGGI[l]!.nome).join("; ")}.</p>{/if}</section>
    {/if}
    <section class="pila stretta"><h2>Dove tira la rete</h2><div class="lista">{#each allarmi as a}<div><button class="riga vai" onclick={() => apri({ t: "nodo", id: a.k })}><b class="cresce">{NODI[a.k].nome}</b><span class="num {a.v < -10 ? 'no' : 'att'}">{num(valore(S, a.k))} <span class="muto poco">normale {num(NODI[a.k].riposo)}</span></span></button><p class="poco muto">{NODI[a.k].cosa}</p><div class="riga"><Perche nodo={a.k} />{#if gov && a.k in VOCI}<button class="testo-b spinge" onclick={() => vai("leggi", "voce:" + a.k)}>Rispondi con una legge</button>{/if}</div></div>{:else}<p class="muto">Nessun nodo in allarme. Non durerà.</p>{/each}</div></section>
  </div>
  <div class="pila larga">
    <section class="scheda pila stretta"><h2>{gov ? "Chi ti sta di fronte" : "Il governo"}</h2>
      {#if rivale}<button class="riga vai" onclick={() => apri({ t: "partito", id: rivale.id })}><i class="punto" style:background={rivale.colore}></i><b class="cresce">{rivale.leader}, {rivale.nome}</b><span class="num">{num(q[rivale.id]!, 1)}%</span></button>{/if}
      {#if gov}<div class="riga poco"><span class="muto cresce">Compattezza delle opposizioni</span><b class="num {S.fronte > 60 ? 'no' : ''}">{num(S.fronte)}</b></div><div class="barra"><i style:width="{S.fronte}%" style:background={S.fronte > 60 ? "var(--rosso)" : "var(--ocra)"}></i></div><p class="poco">Colpiranno dove sei più debole: <b>{VOCI[puntoDebole(S)].nome.toLowerCase()}</b>.</p>{/if}
      {#if S.firme}<p class="poco att">Firme contro «{LEGGI[S.firme.legge]!.nome}»: {num(S.firme.punti)}%</p>{/if}</section>
    {#if S.obiettivi.length}<section class="pila stretta"><h2>I tuoi obiettivi</h2>{#each S.obiettivi as o}{@const p = progresso(S, o)}<div><div class="riga poco"><span class="cresce">{o.voce in VOCI ? VOCI[o.voce as keyof typeof VOCI].nome : o.voce == "debito" ? "Debito pubblico" : o.voce == "lavoro" ? "Disoccupazione" : "Crescita"}</span><b class="num {p < 0 ? 'no' : p > 50 ? 'si' : ''}">{p < 0 ? "peggiora" : p + "%"}</b></div><div class="barra"><i style:width="{Math.max(0, p)}%"></i></div></div>{/each}</section>{/if}
    {#if S.diario.length}<section class="pila stretta"><h2>Diario</h2><ul class="poco">{#each S.diario.slice(0, 7) as d}<li><span class="muto">{data(d.m)}</span> {d.t}</li>{/each}</ul></section>{/if}
    {#if G.errore}<p class="no poco">Il telefono non riesce a salvare la partita: libera un po’ di spazio.</p>{/if}
  </div>
</div>
{#if scelta}<ScegliLegge tipo={scelta} chiudi={() => (scelta = "")} />{/if}
<style>
  .data::first-letter { text-transform: uppercase; } header { margin-bottom: 14px; align-items: flex-start; }
  .cifre { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--riga); border-radius: 14px; overflow: hidden; } .cifre > * { background: var(--carta); padding: 12px 14px; display: grid; align-content: start; gap: 1px; } .cifre small, .cifre span { font-size: 13px; color: var(--muto); } .cifre span.si { color: var(--rame); } .cifre span.no { color: var(--rosso); } .cifre b { font-size: 32px; line-height: 1.05; font-stretch: 78%; font-weight: 750; } .cifre i { font-style: normal; font-size: 18px; } .cifre .barra { margin-top: 6px; }
  .avanti { margin: 14px 0 28px; } .avanti .b { font-size: 18px; min-height: 54px; } .vai { width: 100%; min-height: 32px; } ul { list-style: none; padding: 0; display: grid; gap: 7px; } ul span { display: block; font-size: 13px; }
  @media (min-width: 760px) { .cifre { grid-template-columns: repeat(4, 1fr); } .avanti { max-width: 360px; } }
</style>
