// node reels/sample-fresh-start/render.js -> film.mp4 (silent), sfx.json, then mix.py -> final.mp4
const puppeteer = require("puppeteer"), path = require("path"), fs = require("fs"), { spawn, execFileSync } = require("child_process");
const D = __dirname, FPS = 30;
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] });
  const pg = await br.newPage(); await pg.setViewport({ width: 1080, height: 1920 }); pg.on("pageerror", e => console.log("ERR", String(e)));
  await pg.goto("file://" + path.join(D, "film.html")); await pg.waitForSelector("body[data-ready]");
  const { dur, events } = await pg.evaluate(() => ({ dur: DUR, events: SFX }));
  fs.writeFileSync(path.join(D, "sfx.json"), JSON.stringify({ dur, off: 0.15, events }));
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "medium", path.join(D, "film.mp4")]);
  const N = Math.round(dur * FPS);
  for (let f = 0; f < N; f++) { await pg.evaluate(t => seek(t), f / FPS); const b = await pg.screenshot({ type: "png" }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once("drain", r)); if (f % 300 === 0) console.log("frame", f, "/", N); }
  ff.stdin.end(); await new Promise(r => ff.on("close", r)); await br.close();
  execFileSync("python3", [path.join(D, "mix.py")], { stdio: "inherit" });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(D, "film.mp4"), "-i", path.join(D, "mix.wav"), "-c:v", "libx264", "-crf", "25", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-shortest", path.join(D, "final.mp4")]);
  console.log("final ok", dur.toFixed(1) + "s");
})();
