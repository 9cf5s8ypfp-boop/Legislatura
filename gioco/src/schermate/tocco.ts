/* Lo schermo resta fermo sotto il dito. Su iPhone, trascinando dove non c'è nulla da scorrere, o quando un elenco è già in cima o in fondo,
   si muove tutta la pagina con un rimbalzo. Qui il gesto passa solo se sotto il dito c'è un elenco che può ancora andare in quella direzione. */
const scorre = (v: string) => v == "auto" || v == "scroll";
/** C'è un elenco, tra il punto toccato e la cornice, che può seguire il dito? */
function puo(da: Element | null, fine: Element, dx: number, dy: number): boolean {
  const oriz = Math.abs(dx) > Math.abs(dy);
  for (let e = da; e; e = e.parentElement) {
    if (e instanceof HTMLTextAreaElement || (oriz && e instanceof HTMLInputElement)) return true;
    const [dentro, tutto, ora] = oriz ? [e.clientWidth, e.scrollWidth, e.scrollLeft] : [e.clientHeight, e.scrollHeight, e.scrollTop];
    if (tutto - dentro > 1) { const s = getComputedStyle(e); if (scorre(oriz ? s.overflowX : s.overflowY) && ((oriz ? dx : dy) > 0 ? ora > 0 : ora + dentro < tutto - 1)) return true; }
    if (e == fine) break;
  }
  return false;
}
export function fermaSchermo(cornice: HTMLElement) {
  let x = 0, y = 0, deciso = false;
  const giu = (e: TouchEvent) => { x = e.touches[0]!.clientX; y = e.touches[0]!.clientY; deciso = false; };
  const muovi = (e: TouchEvent) => {
    if (deciso || e.touches.length > 1 || !e.cancelable) return;
    const dx = e.touches[0]!.clientX - x, dy = e.touches[0]!.clientY - y; if (!dx && !dy) return;
    if (puo(e.target as Element, cornice, dx, dy)) deciso = true; else e.preventDefault();
  };
  /* si ascolta tutto il documento: il dito può partire anche dai bordi */
  document.addEventListener("touchstart", giu, { passive: true }); document.addEventListener("touchmove", muovi, { passive: false });
  return () => { document.removeEventListener("touchstart", giu); document.removeEventListener("touchmove", muovi); };
}
