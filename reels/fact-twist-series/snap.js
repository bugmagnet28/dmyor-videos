// node snap.js <reel dir> t1 t2 ... -> <reel dir>/snaps/<t>.png
const puppeteer = require("puppeteer"), path = require("path"), fs = require("fs");
(async () => {
  const D = path.resolve(__dirname, process.argv[2]);
  const b = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files", "--disable-features=DefaultPassthroughCommandDecoder"] });
  const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
  p.on("pageerror", e => console.log("ERR", e.message));
  await p.goto("file://" + path.join(D, "film.html")); await p.waitForFunction("typeof window.__seek==='function'", { timeout: 180000 });
  await p.evaluate(() => { const b = document.getElementById("playBtn"); if (b) b.style.display = "none"; });
  fs.mkdirSync(path.join(D, "snaps"), { recursive: true });
  for (const t of process.argv.slice(3)) { await p.evaluate(t => window.__seek(+t), t); await p.screenshot({ path: path.join(D, "snaps", t + ".png") }); }
  await b.close();
})();
