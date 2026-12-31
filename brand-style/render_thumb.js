// node brand-style/render_thumb.js -> out/thumb-<concept>-<ig|yt>.png
const puppeteer = require("puppeteer"), path = require("path");
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] }); const pg = await br.newPage(); pg.on("pageerror", e => console.log("ERR", String(e)));
  for (const c of ["number", "question", "poster", "eye"]) for (const [fmt, w, h] of [["ig", 1080, 1920], ["yt", 1280, 720]]) {
    await pg.setViewport({ width: w, height: h }); await pg.goto(`file://${path.join(__dirname, "thumb.html")}?c=${c}&fmt=${fmt}`); await pg.waitForSelector("body[data-ready]");
    await pg.screenshot({ path: path.join(__dirname, "out", `thumb-${c}-${fmt}.png`) }); }
  await br.close();
})();
