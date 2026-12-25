/* La vita dei ministri: le questioni minori che risolvono da soli, le critiche in pubblico, le dimissioni, l'interim, il rimpasto,
   e la trattativa sui posti quando il governo lo guida un altro. */
import { MINISTERI } from "../contenuti/paese";
import { QUESTIONE, QUESTIONI, type Questione } from "../contenuti/questioni";
import { deve, usa } from "./agenda";
import { caso, pesca, tra } from "./caso";
import { controvoglia, doti, giura, lineaMinistro, puoiDare } from "./ministri";
import { vicinanza } from "./parlamento";
import { camereSciolte, candidatiMinistro, fatto, ministeriDi, nota, spettano } from "./politica";
import { spingi } from "./rete";
import { nelGoverno, socioMinore } from "./ruolo";
import type { Area, Ministro, Momento, Stato } from "./tipi";

export type VitaMinistro = Extract<Momento, { t: "ministro" }>;
const NOME = Object.fromEntries(MINISTERI.map(([a, n]) => [a, n])) as Record<Area, string>;
export const nomeMinistero = (a: Area) => NOME[a];

/* ---------- Questioni minori ---------- */
/** La risposta che il ministro darebbe da sé: quella più vicina al suo partito e alla linea che gli è stata data. */
export function rispostaMinistro(S: Stato, q: Questione): number {
  const m = S.ministri[q.a], p = S.partiti[m?.partito ?? ""] ?? S.partiti[S.governo.partiti[0] ?? ""], l = lineaMinistro(S, q.a); if (!p) return 0;
  const v = (i: number) => vicinanza(p.pos, q.r[i]!.assi) + (l ? (q.r[i]!.su == l.su ? 1.5 : 0) - (q.r[i]!.giu == l.su ? 1.5 : 0) : 0); return v(1) > v(0) ? 1 : 0;
}
export function risolvi(S: Stato, id: string, i: number, chi: "tu" | "ministro"): string {
  const q = QUESTIONE[id]!, r = q.r[i]!, m = S.ministri[q.a], forza = 0.7 + (m?.adatto ? 0.3 : 0); spingi(S, r.su, 0.7 * forza); spingi(S, r.giu, -0.5);
  (S.minori ??= { decido: false, righe: [] }).righe.unshift({ m: S.mese, id, i, chi: chi == "tu" ? "" : (m?.nome ?? "") }); S.minori.righe.length = Math.min(S.minori.righe.length, 24);
  /* togliere la decisione a un ministro alleato che avrebbe scelto diversamente si paga, poco ma sempre */
  const p = S.partiti[m?.partito ?? ""]; if (chi == "tu" && p && p.id != S.io.partito && rispostaMinistro(S, q) != i) { p.fiducia = tra(p.fiducia - 1.5, 2, 98); return `${m!.nome} avrebbe deciso diversamente: ${p.nome}, fiducia −1,5.`; }
  return `${r.n}. Deciso.`;
}
const visti = (S: Stato) => new Set((S.minori?.righe ?? []).map((x) => x.id));

/* ---------- Critiche e dimissioni ---------- */
export interface ScelteVita { id: "difendi" | "privato" | "smentisci" | "via" | "accetta" | "interim" | "convinci" | "autorizza" | "ferma" | "taci"; nome: string; cosa: string; prob?: number }
export function scelteVita(S: Stato, m: VitaMinistro): ScelteVita[] {
  const M = S.ministri[m.area], p = S.partiti[M?.partito ?? ""], mio = M?.partito == S.io.partito, n = p?.nome ?? "I tecnici"; if (!M) return [];
  if (socioMinore(S)) return [
    { id: "autorizza", nome: "Lascia che parli", cosa: "Il tuo partito si fa notare. Chi guida il governo se la prende." },
    { id: "ferma", nome: "Chiedi di fermarsi", cosa: "Il governo resta unito, una parte dei tuoi resta delusa." },
    { id: "taci", nome: "Portala in Consiglio dei ministri", cosa: "Rende poco, ma non rompe niente." } ];
  if (m.tipo == "intervista") return [
    { id: "privato", nome: "Chiama in privato", cosa: `${mio ? "La questione resta in famiglia" : `${n} si sente ascoltato`}. Fuori sembri debole.` },
    { id: "difendi", nome: "Rispondi in pubblico", cosa: `Si vede chi guida. ${mio ? "Il tuo partito si divide" : `${n} perde fiducia`}.` },
    { id: "via", nome: "Chiedi le dimissioni", cosa: `Il posto passa a te ad interim, finché non nomini qualcuno. ${mio ? "I tuoi si dividono" : `${n} lo vive come uno strappo`}.` } ];
  return [
    { id: "accetta", nome: "Accetta le dimissioni", cosa: `Entra un altro nome ${mio ? "del tuo partito" : p ? `di ${n}` : "fuori dai partiti"}.` },
    { id: "interim", nome: "Tieni tu il ministero", cosa: "Interim: ci pensi tu, ma gli uffici rallentano e chi ha perso il posto lo rivuole." },
    { id: "convinci", nome: "Prova a convincere", cosa: "Se resta, il governo tiene. Se no, la porta sbatte più forte.", prob: probResta(S, m.area) } ];
}
export const probResta = (S: Stato, a: Area) => { const M = S.ministri[a]; return M ? tra(0.2 + doti(S, a, M).sintonia * 0.006 + (S.io.leadership - 50) * 0.006 - (controvoglia(S, a) ? 0.15 : 0), 0.08, 0.85) : 0; };
/** Lo stesso partito indica un altro nome; se non ne ha, un tecnico. */
function sostituisci(S: Stato, a: Area, partito: string): Ministro | undefined { const l = candidatiMinistro(S, a), c = l.filter((x) => x.partito == partito).sort((x, y) => +y.adatto - +x.adatto)[0] ?? l.find((x) => x.partito == "tec" && x.adatto) ?? l[0]; if (c) { S.ministri[a] = c; giura(S, a, c); } return c; }
function interim(S: Stato, a: Area) { const v = S.ministri[a]; S.ministri[a] = { nome: S.governo.premier, ruolo: "ad interim", partito: S.governo.partiti[0]!, adatto: false, dal: S.mese, interim: v?.interim ?? v?.partito }; }
export function vivi(S: Stato, m: VitaMinistro, id: ScelteVita["id"]): string {
  const M = S.ministri[m.area]; if (!M) return "Il posto è già cambiato."; const p = S.partiti[M.partito], io = S.partiti[S.io.partito]!, mio = p == io, capo = S.partiti[S.governo.partiti[0]!];
  const rapporto = (v: number) => { if (p && !mio) p.fiducia = tra(p.fiducia + v, 2, 98); else if (mio) io.unita = tra(io.unita + v * 0.5, 20, 96); };
  const guida = (v: number) => { S.io.leadership = tra(S.io.leadership + v, 3, 97); };
  switch (id) {
    case "privato": rapporto(3); guida(-1); return `${M.nome} abbassa i toni. Per ora.`;
    case "difendi": rapporto(-5); guida(1.5); spingi(S, "polar", 0.6); return `La linea la dà Palazzo Chigi. ${M.nome} incassa in silenzio.`;
    case "via": rapporto(-11); guida(1); interim(S, m.area); nota(S, `${M.nome} lascia ${NOME[m.area]}: interim a Palazzo Chigi.`); fatto(S, "ministro_via", 7, { nome: M.nome, dove: NOME[m.area], p: p?.nome ?? "nessun partito" }); return `${M.nome} se ne va. Il ministero resta a te finché non nomini qualcuno.`;
    case "accetta": { const c = sostituisci(S, m.area, M.partito); rapporto(1); nota(S, `${M.nome} si dimette da ${NOME[m.area]}. Entra ${c?.nome ?? "nessuno"}.`); fatto(S, "ministro_via", 6, { nome: M.nome, dove: NOME[m.area], p: p?.nome ?? "nessun partito" }); return c ? `${c.nome} giura al Quirinale.` : "Il posto resta vuoto."; }
    case "interim": interim(S, m.area); rapporto(-3); nota(S, `${M.nome} si dimette da ${NOME[m.area]}: interim a Palazzo Chigi.`); fatto(S, "ministro_via", 6, { nome: M.nome, dove: NOME[m.area], p: p?.nome ?? "nessun partito" }); return "Il ministero è nelle tue mani. Trova un nome prima che diventi un problema.";
    case "convinci": if (caso(S) < probResta(S, m.area)) { guida(2); return `${M.nome} resta al suo posto.`; } else { const c = sostituisci(S, m.area, M.partito); rapporto(-4); guida(-2); spingi(S, "fiducia", -0.6); nota(S, `${M.nome} lascia comunque ${NOME[m.area]}.`); fatto(S, "ministro_via", 7, { nome: M.nome, dove: NOME[m.area], p: p?.nome ?? "nessun partito" }); return `${M.nome} sbatte la porta. ${c ? `Entra ${c.nome}.` : ""}`; }
    case "autorizza": io.spinta += 0.012; if (capo && capo != io) capo.fiducia = tra(capo.fiducia - 5, 2, 98); return "Le parole del tuo ministro fanno il giro dei telegiornali.";
    case "ferma": io.unita = tra(io.unita - 2, 20, 96); if (capo && capo != io) capo.fiducia = tra(capo.fiducia + 3, 2, 98); return "L’intervista non esce. Palazzo Chigi ringrazia.";
    default: io.spinta += 0.003; if (capo && capo != io) capo.fiducia = tra(capo.fiducia - 1, 2, 98); return "Se ne discute a porte chiuse, senza vincitori.";
  }
}
/** Un mese di vita del governo: si chiama a cose fatte, dopo leggi e alleati. */
export function muoviSquadra(S: Stato) {
  if (!nelGoverno(S) || camereSciolte(S) || S.governo.tecnico) return; const gov = S.ruolo == "governo", mia = (a: Area) => puoiDare(S, a), aree = (Object.keys(S.ministri) as Area[]).filter(mia); if (!aree.length) return;
  /* chi ha perso il posto con l'interim lo rivuole */
  if (gov) for (const a of aree) { const v = S.ministri[a]!; if (!v.interim) continue; spingi(S, "uffici", -0.15); const p = S.partiti[v.interim]; if (p && p.id != S.io.partito && S.mese - v.dal > 3) p.fiducia = tra(p.fiducia - 1, 2, 98); }
  if (caso(S) < (gov ? 0.45 : 0.22)) {
    const gia = visti(S), l = QUESTIONI.filter((q) => aree.includes(q.a) && !gia.has(q.id));
    if (l.length) { const q = pesca(S, l); if (S.minori?.decido && !S.coda.some((x) => x.t == "minore")) S.coda.push({ t: "minore", id: q.id }); else risolvi(S, q.id, rispostaMinistro(S, q), "ministro"); }
  }
  if (S.coda.some((x) => x.t != "giornale") || S.mese - S.governo.dal < 4 || S.mese - (S.usati.vitaministro ?? -99) < 5 || S.scadenza - S.mese < 3) return;
  /* parla chi ha meno sintonia, o chi segue controvoglia la linea che gli hai dato */
  const teso = (a: Area) => { const M = S.ministri[a]!; return M.interim ? 0 : Math.max(0, 62 - doti(S, a, M).sintonia) * 0.004 + (M.linea && controvoglia(S, a) ? 0.12 : 0) + 0.01; }, l = aree.map((a) => [a, teso(a)] as const).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 4); if (!l.length) return;
  const [a, v] = l[Math.floor(caso(S) * l.length)]!; if (caso(S) > 0.03 + v * 0.5) return;
  S.usati.vitaministro = S.mese; const lascia = gov && caso(S) < 0.35; S.coda.push({ t: "ministro", area: a, tipo: lascia ? "dimissioni" : "intervista", linea: !!S.ministri[a]!.linea && controvoglia(S, a) });
}

/* ---------- Rimpasto ---------- */
export const noRimpasto = (S: Stato): string | undefined => (S.ruolo != "governo" ? "Lo decide chi guida il governo" : S.mese - S.governo.dal < 6 ? "Il governo è appena nato" : S.mese - (S.usati.rimpasto ?? -99) < 12 ? `Un altro rimpasto tra ${12 - S.mese + S.usati.rimpasto!} mesi` : camereSciolte(S) || S.scadenza - S.mese < 4 ? "Si sta per votare" : undefined);
/** Il rimpasto riapre tutti i posti insieme: più ordinato di dieci cambi, ma il partito e gli alleati ne pagano la tensione. */
export function rimpasto(S: Stato): string {
  if (noRimpasto(S) || !usa(S, "incontri")) return ""; S.usati.rimpasto = S.mese; S.io.leadership = tra(S.io.leadership - 1, 3, 97); for (const id of S.governo.partiti) if (id != S.io.partito) S.partiti[id]!.fiducia = tra(S.partiti[id]!.fiducia - 2, 2, 98);
  S.coda.unshift({ t: "squadra", prima: Object.fromEntries(Object.entries(S.ministri).map(([a, m]) => [a, m!.nome])) }); nota(S, "Comincia il rimpasto di governo."); return "";
}

/* ---------- Da alleato: chiedere un posto ---------- */
export type Offerta = "niente" | "favore" | "cambio";
/** Quanto è probabile che chi ha quel ministero te lo lasci, per ciò che offri. */
export function probPosto(S: Stato, a: Area, o: Offerta): number {
  const M = S.ministri[a], p = S.partiti[M?.partito ?? ""], capo = S.partiti[S.governo.partiti[0]!], io = S.partiti[S.io.partito]!; if (!M || M.partito == io.id || (o == "cambio" && !postoInCambio(S, a))) return 0;
  const manca = (spettano(S)[io.id] ?? 0) - ministeriDi(S, io.id), caro = p && lineaMinistro(S, a) && p.temi.includes(lineaMinistro(S, a)!.su) ? 0.16 : 0, chi = p ?? capo, peso = a == "conti" || a == "sicurezza" ? 0.12 : 0;
  return tra(0.08 + ((chi?.fiducia ?? 50) - 45) * 0.007 + ((capo?.fiducia ?? 50) - 50) * 0.003 + tra(manca, -2, 3) * 0.14 + (o == "cambio" ? 0.55 : o == "favore" ? 0.24 : 0) - caro - peso, 0.02, 0.99);
}
/** Il posto tuo che interessa di più a chi dovrebbe cedere il suo. */
export function postoInCambio(S: Stato, a: Area): Area | undefined { const p = S.ministri[a]?.partito; if (!p) return; const l = (Object.keys(S.ministri) as Area[]).filter((x) => x != a && S.ministri[x]!.partito == S.io.partito && candidatiMinistro(S, x).some((c) => c.partito == p && c.adatto)); return l[0]; }
export const attesaPosto = (S: Stato, a: Area) => Math.max(0, 6 - (S.mese - (S.usati["posto:" + a] ?? -99)));
export function chiediPosto(S: Stato, a: Area, o: Offerta): string {
  const v = S.ministri[a], io = S.partiti[S.io.partito]!; if (!socioMinore(S) || !v || v.partito == io.id || attesaPosto(S, a)) return ""; const pr = probPosto(S, a, o), b = o == "cambio" ? postoInCambio(S, a) : undefined, nuovo = candidatiMinistro(S, a).filter((x) => x.partito == io.id).sort((x, y) => +y.adatto - +x.adatto)[0]; if (!pr || !nuovo) return "Non avete nessuno da indicare.";
  const subito = S.mese - S.governo.dal < 2; if (!subito && !usa(S, "incontri")) return ""; S.usati["posto:" + a] = S.mese; const p = S.partiti[v.partito];
  if (caso(S) > pr) { if (p) p.fiducia = tra(p.fiducia - 2, 2, 98); return `${p?.nome ?? S.governo.premier} dice no: ${NOME[a]} non si tocca.`; }
  S.ministri[a] = nuovo; giura(S, a, nuovo);
  if (b) { const c = candidatiMinistro(S, b).filter((x) => x.partito == v.partito).sort((x, y) => +y.adatto - +x.adatto)[0]; if (c) { S.ministri[b] = c; giura(S, b, c); } } else if (o == "favore") deve(S, p?.id ?? S.governo.partiti[0]!, `il ministero ${NOME[a]}`); else if (p) p.fiducia = tra(p.fiducia - 5, 2, 98);
  io.unita = tra(io.unita + 2, 20, 96); nota(S, `${nuovo.nome} guida ${NOME[a]} al posto di ${v.nome}.`); return `Accordo fatto: ${nuovo.nome} guida ${NOME[a]}.`;
}
