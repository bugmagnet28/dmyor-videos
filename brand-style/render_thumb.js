// node brand-style/render_thumb.js -> out/thumb[-paper]-<concept>-<ig|yt>.png (night garden + paper styles)
const puppeteer = require("puppeteer"), path = require("path");
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] }); const pg = await br.newPage(); pg.on("pageerror", e => console.log("ERR", String(e)));
  const SETS = [["thumb", ["number", "question", "poster", "eye", "forever", "dreams"]], ["thumb-paper", ["chart", "question", "stairs", "note", "loop", "pinned", "doors", "start", "doc"]]];
  for (const [file, cons] of SETS) for (const c of cons) for (const [fmt, w, h] of [["ig", 1080, 1920], ["yt", 1280, 720]]) {
    await pg.setViewport({ width: w, height: h }); await pg.goto(`file://${path.join(__dirname, file + ".html")}?c=${c}&fmt=${fmt}`); await pg.waitForSelector("body[data-ready]");
    await pg.screenshot({ path: path.join(__dirname, "out", `${file}-${c}-${fmt}.png`) }); }
  await br.close();
})();
