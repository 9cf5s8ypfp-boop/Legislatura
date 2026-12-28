/* Gioca toccando lo schermo come una persona distratta: preme pulsanti a caso, viste e fogli compresi.
   Si ferma al primo errore o se resta bloccato. Segnala testi tagliati, scritte piccole, pagine più larghe dello schermo.
   node prove/schermo.cjs <secondi> <seme> [larghezza] [altezza] [cartella per le foto] */
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const [sec = 60, seme = 1, W = 844, H = 390, foto = ""] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); let r = seme * 7919; const caso = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const p = await b.newPage({ viewport: { width: +W, height: +H }, isMobile: true, hasTouch: true }), errori = [], viste = {}, difetti = new Set();
  p.on("pageerror", (e) => errori.push(String(e.stack || e).slice(0, 400))); p.on("console", (m) => m.type() == "error" && errori.push(m.text().slice(0, 200)));
  await p.goto("file://" + path.resolve(__dirname, "../dist/index.html")); await p.waitForTimeout(300); if (foto) fs.mkdirSync(foto, { recursive: true });
  let tocchi = 0, fermo = 0, prima = ""; const t0 = Date.now();
  while (Date.now() - t0 < sec * 1000 && !errori.length) {
    const s = await p.evaluate(() => {
      const f = [...document.querySelectorAll(".plancia")].at(-1) ?? document.body, S = JSON.parse(localStorage.getItem("legislatura-8") || "{}"), male = [];
      const t = (f.querySelector("h1")?.textContent || "").replace(/[\d,.–−]+/g, "#").replace(/«.*»/, "«»"), dentro = f.getAttribute("role") == "dialog" && !f.classList.contains("sopratutto"), nome = (dentro ? (S.coda?.[0]?.t ?? "inizio") : f.classList.contains("sopratutto") ? "foglio" : "vista") + (dentro && S.coda?.[0] ? "" : " " + (f.querySelector(".linguette [aria-pressed=true]")?.textContent ?? t));
      if (document.documentElement.scrollWidth > innerWidth + 1) male.push("pagina larga");
      for (const e of f.querySelectorAll("*")) { const z = e.getBoundingClientRect(); if (!z.width || e.closest("svg")) continue; const c = getComputedStyle(e), testo = [...e.childNodes].some((n) => n.nodeType == 3 && n.data.trim()); if (!testo) continue;
        if (parseFloat(c.fontSize) < 13) male.push("piccolo " + c.fontSize + " " + e.textContent.trim().slice(0, 24)); if (e.scrollWidth > e.clientWidth + 2 && c.display != "inline" && c.overflowX != "auto" && c.textOverflow != "ellipsis") male.push("largo " + e.textContent.trim().slice(0, 30));
        const k = e.closest(".corpo, footer, .num, header"); if (k) { const q = k.getBoundingClientRect(); if (z.right > q.right + 2 && !e.closest(".et,.scorri")) male.push("fuori " + e.textContent.trim().slice(0, 30)); } }
      return { nome, male, primo: S.coda?.[0] ? JSON.stringify(S.coda[0]) : "", quanti: S.coda?.length ?? 0 };
    });
    for (const m of s.male) difetti.add(s.nome + ": " + m);
    if (!viste[s.nome]) { viste[s.nome] = 1; if (foto) { await p.waitForTimeout(260); await p.screenshot({ path: `${foto}/${String(Object.keys(viste).length).padStart(3, "0")} ${s.nome.replace(/[^\p{L}\d ]/gu, "").slice(0, 40)}.png` }).catch(() => {}); } } else viste[s.nome]++;
    const x = await p.evaluate(([a, c, d]) => {
      const vero = (e) => !e.disabled && e.offsetParent !== null && !/Copia la|Riprendi questa|Cancella|rotazione|schermata iniziale|Tocca ancora/.test(e.textContent), f = [...document.querySelectorAll(".plancia")].at(-1) ?? document.body, l = [...f.querySelectorAll("button, g[role=button]")].filter((e) => e.tagName == "g" || vero(e)), piede = [...f.querySelectorAll("footer button")].filter(vero), barra = [...f.querySelectorAll("nav button, .num button")].filter(vero), avanti = f.querySelector("footer .primo:not(:disabled)");
      const torna = f.classList.contains("sopratutto") && f.querySelector("footer .torna"); let e = torna && a < 0.4 ? torna : a < 0.4 && avanti ? avanti : a < 0.62 && piede.length ? piede[0] : a < 0.68 && barra.length ? barra[Math.floor(c * barra.length)] : l[Math.floor(c * l.length)] ?? barra[0]; if (!e) return "niente"; const q = e.textContent.trim().slice(0, 30); e.dispatchEvent(new MouseEvent("click", { bubbles: true })); return q;
    }, [caso(), caso(), caso()]);
    /* dopo «Continua» la scelta deve essere andata via: se è ancora lì, la partita è bloccata */
    if (x == "Continua" && s.primo) { const q = await p.evaluate(() => { const S = JSON.parse(localStorage.getItem("legislatura-8") || "{}"); return [JSON.stringify(S.coda?.[0] ?? ""), S.coda?.length ?? 0]; }); if (q[0] == s.primo && q[1] >= s.quanti && !/avviso/.test(s.primo)) errori.push("la scelta non se ne va: " + s.primo.slice(0, 80)); }
    tocchi++; /* ogni tanto si gira il telefono: non si deve perdere nulla */
    if (tocchi % 60 == 0) { const v = p.viewportSize(), prima = await p.evaluate(() => [document.querySelectorAll(".plancia").length, [...document.querySelectorAll("h1")].at(-1)?.textContent]); await p.setViewportSize({ width: v.height, height: v.width }); await p.waitForTimeout(30); const dopo = await p.evaluate(() => [document.querySelectorAll(".plancia").length, [...document.querySelectorAll("h1")].at(-1)?.textContent]); if (String(prima) != String(dopo)) errori.push(`girando il telefono: da ${prima} a ${dopo}`); } const io = s.nome + "|" + x; fermo = io == prima ? fermo + 1 : 0; prima = io; if (fermo > 40) { errori.push("fermo su " + io); break; } await p.waitForTimeout(10);
  }
  const s = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("legislatura-8") || "{}"); return `mese ${s.mese}, ${s.ruolo}, legislatura ${s.legislatura}, ${JSON.stringify(s).length} caratteri`; });
  console.log(`${tocchi} tocchi, ${Object.keys(viste).length} schermate, ${s}`); if (difetti.size) console.log([...difetti].slice(0, 40).join("\n")); if (errori.length) { console.log("ERRORI", errori.slice(0, 2)); process.exitCode = 1; } await b.close();
})();
