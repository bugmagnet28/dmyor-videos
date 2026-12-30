// node brand-style/render.js [thread blueprint stairs] -> brand-style/out/<name>.mp4 + compare.mp4 + stills
const puppeteer = require("puppeteer"), path = require("path"), { spawn, execFileSync } = require("child_process");
const D = __dirname, FPS = 30;
const names = process.argv.slice(2).length ? process.argv.slice(2) : ["thread", "blueprint", "stairs"];
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files", "--font-render-hinting=none"] });
  for (const n of names) {
    const pg = await br.newPage(); await pg.setViewport({ width: 1080, height: 1920 });
    const errs = []; pg.on("pageerror", e => errs.push(String(e)));
    await pg.goto("file://" + path.join(D, n + ".html")); await pg.waitForSelector("body[data-ready]", { timeout: 15000 });
    const dur = await pg.evaluate(() => window.DUR), N = Math.round(dur * FPS);
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "medium", path.join(D, "out", n + ".mp4")]);
    for (let f = 0; f < N; f++) {
      await pg.evaluate(t => window.seek(t), f / FPS);
      const buf = await pg.screenshot({ type: "png" });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end(); await new Promise(r => ff.on("close", r));
    for (const t of [0, dur * .35, dur * .7, dur - .1]) {
      await pg.evaluate(t => window.seek(t), t);
      await pg.screenshot({ path: path.join(D, "out", `${n}-${t.toFixed(1)}.png`) });
    }
    console.log(n, N, "frames", errs.length ? errs : "ok"); await pg.close();
  }
  await br.close();
  const o = f => path.join(D, "out", f);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", o("thread.mp4"), "-i", o("blueprint.mp4"), "-i", o("stairs.mp4"),
    "-filter_complex", "[0]scale=540:960[a];[1]scale=540:960[b];[2]scale=540:960[c];[a][b][c]hstack=3,pad=1660:980:10:10:color=white",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", o("compare.mp4")]);
  console.log("compare ok");
})();
