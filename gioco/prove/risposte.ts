/* Prova a parità di tutto il resto: stessa partita, stesso caso, una sola risposta diversa. Dice se una risposta vince sempre o non conviene mai. */
import { writeFileSync } from "node:fs";
import { VICENDE } from "../src/contenuti/vicende";
import { blocchi, intenzioni } from "../src/motore/elezioni";
import { consenso } from "../src/motore/parlamento";
import { avanti } from "../src/motore/partita";
import type { Stato } from "../src/motore/tipi";
import { rispondi, vicendaDi } from "../src/motore/vicende";
import { decidi, dopoIlVoto, gioca } from "./robot";
const [parte, parti, file, semi = "2", mesi = "12"] = process.argv.slice(2), PARTITI = ["pd", "m5", "fdi", "le"], N: unknown[] = [];
/** Con «urne» si provano le vicende della campagna, a due mesi dal voto. Quello che interessa a chi gioca, in punti di consenso. */
const misura = (S: Stato) => { const io = S.partiti[S.io.partito]!, b = blocchi(S, intenzioni(S)).find((x) => x.partiti.includes(io.id))!, al = S.governo.partiti.filter((p) => p != io.id).map((p) => S.partiti[p]!.fiducia); return { c: consenso(S), v: b.voti, l: S.io.leadership, u: io.unita, a: al.length ? al.reduce((a, x) => a + x, 0) / al.length : 50, s: S.conti.spread, d: (S.conti.debito / S.conti.pil) * 100, n: Object.values(S.voci).reduce((a, x) => a + x, 0), caduto: S.ruolo == "governo" ? 0 : 1 }; };
let k = 0;
for (const p of PARTITI) for (const ruolo of ["governo", "opposizione"] as const) for (let s = 0; s < (semi == "urne" ? 5 : +semi); s++) {
  const urne = semi == "urne"; const B = dopoIlVoto(p, ruolo, 40 + s * 17); gioca(B, "medio", urne ? B.scadenza - 2 : B.mese + 6 + s * 14); if (B.ruolo != ruolo || (urne && B.scadenza - B.mese != 2)) continue;
  for (const V of VICENDE) {
    if (urne ? V.ruolo != "campagna" : (V.ruolo ?? "governo") != ruolo) continue; if (k++ % +parti! != +parte!) continue;
    const ris: unknown[] = [], quante = vicendaDi(B, V.id).scelte.length;
    for (let i = 0; i < quante; i++) { const S = structuredClone(B); S.coda = []; const c0 = S.caso; rispondi(S, V.id, i); for (let m = 0; m < +mesi; m++) { S.caso = c0 + m * 7919; S.coda = S.coda.filter((x) => x.t != "vicenda"); decidi(S, "nulla"); avanti(S, 1); } ris.push(misura(S)); }
    N.push({ id: V.id, p, ruolo, s, ris });
  }
}
writeFileSync(file!, JSON.stringify(N));
