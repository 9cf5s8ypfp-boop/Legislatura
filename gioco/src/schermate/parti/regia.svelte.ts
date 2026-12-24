/* Il tempo dello spoglio: avanza da solo, si ferma, accelera o salta alla fine. */
import { onDestroy, untrack } from "svelte";
export function regia(passi: number, pausa = 700) {
  let i = $state(0), corre = $state(true), veloce = $state(false), t = 0;
  const avanza = () => { if (corre && i < passi - 1) i++; if (i < passi - 1) t = window.setTimeout(avanza, veloce ? pausa / 4 : pausa); };
  untrack(() => { t = window.setTimeout(avanza, pausa * 2.4); }); onDestroy(() => clearTimeout(t));
  return { get i() { return i; }, get fine() { return i >= passi - 1; }, get corre() { return corre; }, get veloce() { return veloce; }, ferma: () => (corre = !corre), accelera: () => { veloce = !veloce; corre = true; }, salta: () => { clearTimeout(t); i = passi - 1; } };
}
export type Regia = ReturnType<typeof regia>;
