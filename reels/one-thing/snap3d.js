const puppeteer = require("puppeteer"), path = require("path"), fs = require("fs");
(async () => {
  const b = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files", "--disable-features=DefaultPassthroughCommandDecoder"] });
  const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
  p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => console.log("LOG", m.text()));
  await p.goto("file://" + path.resolve(__dirname, process.env.PAGE || "hook.html")); await p.waitForFunction("typeof window.__seek==='function'");
  await p.evaluate(() => { const b = document.getElementById("playBtn"); if (b) b.style.display = "none"; });
  fs.mkdirSync(path.join(__dirname, "snaps"), { recursive: true });
  for (const t of process.argv.slice(2)) { const t0 = Date.now(); await p.evaluate(t => window.__seek(+t), t); await p.screenshot({ path: path.join(__dirname, "snaps", t + ".png") }); console.log(t, Date.now() - t0, "ms"); }
  await b.close();
})();
