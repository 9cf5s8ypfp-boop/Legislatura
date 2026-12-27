/* Correzioni a una sola partita, chieste da chi la sta giocando. Si riconosce dal risultato già scritto: nessun'altra partita viene toccata. */
import { GRUPPI } from "../contenuti/paese";
import { blocchi, intenzioni, ripartisci } from "./elezioni";
import { segnaSconfitte } from "./movimento";
import { imposta } from "./svolte";
import { nazionale, spinge, voteTerritori } from "./territori";
import type { Gruppo, Risultato, Stato } from "./tipi";

/** Voto del maggio 2032: la destra scende due punti sotto il centrosinistra. Chi non è nell'elenco resta com'era. */
const VOTO_2032 = { fdi: 13, le: 6.32, fn: 11.4, n3751: 5.4, m5: 12.7, av: 5.6, tuo: 4.1 } as Record<string, number>, IMPRONTA = 19.688279398715984;
const normale = (q: Record<string, number>, a = 100) => { const t = Object.values(q).reduce((x, y) => x + y, 0); return Object.fromEntries(Object.entries(q).map(([k, v]) => [k, (v / t) * a])); };
const virgola = (n: number) => n.toFixed(1).replace(".", ",");

/** Riscrive il risultato prima che nascano le trattative: voti, collegi, seggi e tutto ciò che ne dipende. */
export function correggiVoto(S: Stato): boolean {
  const vecchi = S.ultime?.voti; if (S.mese != 52 || !vecchi || Math.abs((vecchi.fdi ?? 0) - IMPRONTA) > 1e-9 || !S.ultime?.gruppi || Object.keys(VOTO_2032).some((p) => !S.partiti[p]) || !S.coda.some((x) => x.t == "formazione") || S.tentativi.length || S.tavolo) return false;
  const T = { ...vecchi, ...VOTO_2032 }; T.pp! += 100 - Object.values(T).reduce((x, y) => x + y, 0);
  const e = S.coda.find((x) => x.t == "elezioni"), r: Risultato | undefined = e?.t == "elezioni" ? e.r : undefined, sp = r?.spinte ?? {};
  /* si cerca il voto di partenza che, con la campagna nei collegi già fatta, porta proprio a quei numeri */
  let q = { ...T }; for (let i = 0; i < 60; i++) { const v = nazionale(spinge(voteTerritori(S, q), sp)); q = normale(Object.fromEntries(Object.keys(q).map((k) => [k, (q[k]! * T[k]!) / v[k]!]))); }
  const V = spinge(voteTerritori(S, q), sp), voti = nazionale(V), dado = r?.dado ?? 0, camera = ripartisci(S, S.sistema, voti, 400, V, dado).tot, senato = ripartisci(S, S.sistema, voti, 200, V, dado).tot;
  const gruppi = Object.fromEntries((Object.keys(GRUPPI) as Gruppo[]).map((g) => [g, Object.fromEntries(Object.entries(normale(Object.fromEntries(Object.entries(S.ultime!.gruppi![g] ?? {}).map(([k, v]) => [k, (v * voti[k]!) / vecchi[k]!])))).map(([k, v]) => [k, +v.toFixed(1)]))])) as NonNullable<Risultato["gruppi"]>;
  /* anche i sondaggi dopo il voto partono dai numeri nuovi */
  const ora = intenzioni(S), prima = blocchi(S, vecchi)[0]!, seggiPrima = prima.partiti.reduce((t, p) => t + S.partiti[p]!.camera, 0); S.ultime = { voti, gruppi }; imposta(S, normale(Object.fromEntries(Object.keys(ora).map((k) => [k, (ora[k]! * voti[k]!) / vecchi[k]!]))));
  for (const p of Object.values(S.partiti)) { p.camera = camera[p.id] ?? 0; p.senato = senato[p.id] ?? 0; }
  if (r) Object.assign(r, { voti, partenza: q, camera, senato, gruppi });
  /* chi ha perso, i titoli e il capitolo raccontano il risultato nuovo */
  const b = blocchi(S, voti)[0]!, nomi = (l: string[], come: "nome" | "sigla") => l.map((p) => S.partiti[p]![come]).join(", "), seggi = b.partiti.reduce((t, p) => t + S.partiti[p]!.camera, 0), grande = [...b.partiti].sort((x, y) => S.partiti[y]!.camera - S.partiti[x]!.camera)[0]!, ex = [...prima.partiti].sort((x, y) => vecchi[y]! - vecchi[x]!)[0]!;
  for (const k in S.usati) if (k.startsWith("sconfitta:") && S.usati[k] == S.mese) delete S.usati[k]; if (r) segnaSconfitte(S, r.scorso?.voti, voti, b.partiti);
  const conE = (t: string) => t.replace(/, ([^,]*)$/, " e $1"), cambia = (t: string) => t.replace(`Prima ${S.partiti[ex]!.nome}`, `Prima il ${S.partiti[grande]!.nome}`).replace(conE(nomi(prima.partiti, "nome")), conE(nomi(b.partiti, "nome"))).replace(nomi(prima.partiti, "sigla"), nomi(b.partiti, "sigla")).replace(virgola(prima.voti), virgola(b.voti)).replace(`${seggiPrima} deputati`, `${seggi} deputati`);
  for (const d of S.diario) if (d.m == S.mese && d.t.startsWith("Elezioni:")) d.t = cambia(d.t);
  for (const x of S.coda) { if (x.t == "giornale") for (const a of x.numero) if (a.sezione == "Il voto") { a.titolo = cambia(a.titolo); a.testo = cambia(a.testo); } if (x.t == "racconto") for (const p of x.c.parti) if (p.t == "Poi si votò") p.x = cambia(p.x); }
  for (const p of S.capitoli?.at(-1)?.parti ?? []) if (p.t == "Poi si votò") p.x = cambia(p.x);
  return true;
}
