// node pinterest/2027-goals/render.js -> out/NN-slug.png (1000x1500) + out/pins.md metadata
const puppeteer = require("puppeteer"), path = require("path"), fs = require("fs");
const D = __dirname, OUT = path.join(D, "out"); fs.mkdirSync(OUT, { recursive: true });
global.window = {}; eval(fs.readFileSync(path.join(D, "pins.js"), "utf8")); const PINS = window.PINS;
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files", "--font-render-hinting=none"] });
  const pg = await br.newPage(); await pg.setViewport({ width: 1000, height: 1500, deviceScaleFactor: 1 });
  const errs = []; pg.on("pageerror", e => errs.push(String(e)));
  let md = "# Pinterest: 2027 goals (10 pins)\n\nImages are 1000x1500 (2:3). Link every pin to the URL given. Suggested boards: **2027 Goals & Planning** (all), **Goal Setting Templates** (1, 5, 7, 8, 9), **Money, Reading & Habit Goals** (2, 3, 10).\n\n";
  for (let i = 0; i < PINS.length; i++) {
    const P = PINS[i];
    await pg.goto("file://" + path.join(D, "pin.html") + "?n=" + (i + 1)); await pg.waitForSelector("body[data-ready]");
    const over = await pg.evaluate(() => { const b = document.querySelector(".body"); return b.scrollHeight > b.clientHeight + 2; });
    await pg.screenshot({ path: path.join(OUT, P.slug + ".png") });
    const url = `https://dmyor.com/?utm_source=pinterest&utm_medium=pin&utm_campaign=2027goals&utm_content=${P.slug}`;
    md += `## ${i + 1}. ${P.slug}.png\n- **Title:** ${P.pin_title}\n- **Description:** ${P.desc}\n- **Alt text:** ${P.alt}\n- **Link:** ${url}\n\n`;
    console.log(P.slug, over ? "OVERFLOW" : "ok");
  }
  for (const s of md.match(/[–—]/g) || []) throw new Error("dash in copy");
  fs.writeFileSync(path.join(OUT, "pins.md"), md); await br.close(); if (errs.length) console.log(errs);
})();
