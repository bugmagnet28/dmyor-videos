// node brand-style/render_abstract.js [still|loops] -> out/abstract-<f>.png stills, or 8s mp4 loops of each style frame
const puppeteer = require("puppeteer"), path = require("path"), { spawn } = require("child_process");
const FR = ["crowd", "mind", "split", "eye", "flame", "fork"], MODE = process.argv[2] || "still", OUT = path.join(__dirname, "out");
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] }); const pg = await br.newPage();
  await pg.setViewport({ width: 1080, height: 1920 }); pg.on("pageerror", e => console.log("ERR", String(e)));
  for (const f of FR) {
    await pg.goto("file://" + path.join(__dirname, "abstract.html") + "?f=" + f); await pg.waitForSelector("body[data-ready]");
    if (MODE === "still") { await pg.evaluate(() => seek(3.3)); await pg.screenshot({ path: path.join(OUT, `abstract-${f}.png`) }); continue; }
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", 30, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", path.join(OUT, `abstract-${f}.mp4`)]);
    for (let i = 0; i < 180; i++) { await pg.evaluate(t => seek(t), 1.2 + i / 30); const b = await pg.screenshot({ type: "png" }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once("drain", r)); }
    ff.stdin.end(); await new Promise(r => ff.on("close", r)); console.log(f);
  }
  await br.close();
})();
