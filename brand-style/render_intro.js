// node brand-style/render_intro.js -> out/intro-<v>.mp4, out/intro-<v>.png, out/intro-sheet.png
const puppeteer = require("puppeteer"), path = require("path"), { spawn, execFileSync } = require("child_process");
const D = __dirname, O = f => path.join(D, "out", f), FPS = 30, VS = ["breath", "night", "horizon", "ripple"];
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] });
  for (const v of VS) {
    const pg = await br.newPage(); await pg.setViewport({ width: 1080, height: 1920 });
    pg.on("pageerror", e => console.log(v, "ERR", String(e)));
    await pg.goto(`file://${D}/intro.html?v=${v}`); await pg.waitForSelector("body[data-ready]");
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", O(`intro-${v}.mp4`)]);
    for (let f = 0; f < 3 * FPS; f++) { await pg.evaluate(t => seek(t), f / FPS); ff.stdin.write(await pg.screenshot({ type: "png" })); }
    ff.stdin.end(); await new Promise(r => ff.on("close", r));
    await pg.evaluate(() => seek(1.5)); await pg.screenshot({ path: O(`intro-${v}.png`) }); await pg.close(); console.log(v, "ok");
  }
  await br.close();
  const a = ["-loglevel", "error", "-y"]; VS.forEach(v => a.push("-i", O(`intro-${v}.png`)));
  a.push("-filter_complex", "[0][1][2][3]hstack=4,scale=1800:-1", O("intro-sheet.png")); execFileSync("ffmpeg", a);
  const b = ["-loglevel", "error", "-y"]; VS.forEach(v => b.push("-i", O(`intro-${v}.mp4`)));
  b.push("-filter_complex", "[0]scale=432:768[a];[1]scale=432:768[b];[2]scale=432:768[c];[3]scale=432:768[d];[a][b][c][d]hstack=4", "-c:v", "libx264", "-pix_fmt", "yuv420p", O("intro-compare.mp4")); execFileSync("ffmpeg", b);
})();
