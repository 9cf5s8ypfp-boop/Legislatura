/* Il tempo dello spoglio: avanza da solo, si ferma, accelera o salta alla fine. */
import { onDestroy, untrack } from "svelte"; import { G } from "../gioco.svelte";
export function regia(passi: number, pausa = 700) {
  let i = $state(0), corre = $state(true), veloce = $state(false), t = 0;
  const avanza = () => { if (corre && i < passi - 1) i++; if (i < passi - 1) t = window.setTimeout(avanza, veloce ? pausa / 4 : pausa); else G.salta = null; };
  untrack(() => { t = window.setTimeout(avanza, pausa * 2.4); }); const salta = () => { clearTimeout(t); i = passi - 1; G.salta = null; }; G.salta = salta; onDestroy(() => { clearTimeout(t); if (G.salta == salta) G.salta = null; });
  return { get i() { return i; }, get fine() { return i >= passi - 1; }, get corre() { return corre; }, get veloce() { return veloce; }, ferma: () => (corre = !corre), accelera: () => { veloce = !veloce; corre = true; }, salta };
}
export type Regia = ReturnType<typeof regia>;
