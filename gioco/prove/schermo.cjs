/* Gioca davvero nel browser, con le misure di un iPhone, toccando i pulsanti. Uso: node prove/schermo.cjs [tocchi] [cartella foto] [seme] */
const { chromium, devices } = require("playwright"); const path = require("path");
(async () => {
  const [tocchi, foto, seme] = [+process.argv[2] || 200, process.argv[3], +process.argv[4] || 1], b = await chromium.launch(), c = await b.newContext({ ...devices["iPhone 13"], reducedMotion: "reduce", colorScheme: seme % 2 ? "light" : "dark" }), p = await c.newPage(), errori = [];
  p.on("pageerror", (e) => errori.push(e.message)); p.on("console", (m) => m.type() == "error" && errori.push(m.text())); let r = seme * 7919; const caso = () => (r = (r * 16807) % 2147483647) / 2147483647;
  await p.goto("file://" + path.resolve(__dirname, "../dist/index.html")); const scatta = async (n) => { if (foto) await p.screenshot({ path: `${foto}/${n}.png` }); }; await scatta("00-inizio");
  await p.getByText("Nuova partita").click(); await scatta("01-chi"); if (seme % 3 == 0) await p.getByText("All’opposizione", { exact: true }).click(); const l = p.locator(".chi"); await l.nth(Math.floor(caso() * (await l.count()))).click(); await scatta("02-obiettivi"); await p.locator(".ob button").nth(2).click(); await p.locator(".ob button").nth(8).click(); await p.locator(".fondo button").click();
  const visti = {}, larghi = {}; let mesi = "";
  for (let i = 0; i < tocchi; i++) {
    const t = (await p.locator(".foglio h2").last().textContent({ timeout: 300 }).catch(() => null)) ?? (await p.locator(".testata b").count() ? "Giornale" : await p.locator("nav [aria-current]").textContent()); const k = t.split(/[:,]/)[0].slice(0, 26);
    if (!visti[k] && Object.keys(visti).length < 60) { visti[k] = 1; await scatta(String(10 + Object.keys(visti).length) + "-" + k.replace(/[^a-zA-Zàèìòù]/g, "_")); }
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) larghi[k] = o;
    const sopra = (await p.locator(".foglio").count()) > 0, sel = sopra ? ".foglio >> nth=-1 >> button:not([disabled]):visible" : "button:not([disabled]):visible, svg g[role=button]", q = p.locator(sel), n = await q.count(); if (!n) { errori.push("vicolo cieco: " + k); break; }
    const primo = p.locator(sopra ? ".foglio .b.primo:not([disabled])" : ".avanti .b"), j = caso(); const g = j < 0.42 && (await primo.count()) ? primo.last() : q.nth(Math.floor(caso() * n)); if (/schermata iniziale|Copia la partita|Tocca ancora: la/.test((await g.textContent()) || "")) continue;
    await g.click({ timeout: 2500 }).catch((e) => errori.push(k + ": " + e.message.replace(/\s+/g, " ").slice(0, 700))); mesi = await p.evaluate(() => { try { return JSON.parse(localStorage["legislatura-8"]).mese; } catch { return "?"; } });
  }
  console.log("seme", seme, "mesi", mesi, "schermate", Object.keys(visti).length, "troppo larghe", JSON.stringify(larghi), "errori", [...new Set(errori)].slice(0, 8)); await b.close();
})();
