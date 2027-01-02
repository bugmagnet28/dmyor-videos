// node brand-style/render_carousel.js [choose|doc|fresh ...] -> reels/<slug>/carousel/NN.png (1080x1350)
const puppeteer = require("puppeteer"), path = require("path"), fs = require("fs");
const SLUG = { choose: "choose-to-do", doc: "dream-obstacle-choice", fresh: "sample-fresh-start" };
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] }); const pg = await br.newPage(); pg.on("pageerror", e => console.log("ERR", String(e)));
  await pg.setViewport({ width: 1080, height: 1350 });
  for (const c of (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SLUG))) {
    const out = path.join(__dirname, "..", "reels", SLUG[c], "carousel"); fs.mkdirSync(out, { recursive: true });
    let n = 1, N = 1; do { await pg.goto(`file://${path.join(__dirname, "carousel.html")}?c=${c}&p=${n}`); await pg.waitForSelector("body[data-ready]"); N = await pg.evaluate(() => N);
      await pg.screenshot({ path: path.join(out, String(n).padStart(2, "0") + ".png") }); } while (++n <= N);
    console.log(c, N, "slides ->", out); }
  await br.close(); })();
