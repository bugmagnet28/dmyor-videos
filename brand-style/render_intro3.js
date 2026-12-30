// node brand-style/render_intro3.js -> out/tick-<v>.mp4/.png, out/tick-sheet.png, out/tick-compare.mp4
const puppeteer = require("puppeteer"), path = require("path"), { spawn, execFileSync } = require("child_process");
const D = __dirname, O = f => path.join(D, "out", f), VS = ["ticks", "ring", "segments", "dots"];
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] });
  for (const v of VS) {
    const pg = await br.newPage(); await pg.setViewport({ width: 1080, height: 1920 }); pg.on("pageerror", e => console.log(v, "ERR", String(e)));
    await pg.goto(`file://${D}/intro3.html?v=${v}`); await pg.waitForSelector("body[data-ready]");
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", 30, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", O(`tick-${v}.mp4`)]);
    for (let f = 0; f < 108; f++) { await pg.evaluate(t => seek(t), f / 30); ff.stdin.write(await pg.screenshot({ type: "png" })); }
    ff.stdin.end(); await new Promise(r => ff.on("close", r));
    await pg.evaluate(() => seek(1.4)); await pg.screenshot({ path: O(`tick-${v}.png`) }); await pg.close(); console.log(v);
  }
  await br.close();
  const a = ["-loglevel", "error", "-y"]; VS.forEach(v => a.push("-i", O(`tick-${v}.png`))); a.push("-filter_complex", "[0][1][2][3]hstack=4,scale=1800:-1", O("tick-sheet.png")); execFileSync("ffmpeg", a);
  const b = ["-loglevel", "error", "-y"]; VS.forEach(v => b.push("-i", O(`tick-${v}.mp4`)));
  b.push("-filter_complex", "[0]scale=432:768[a];[1]scale=432:768[b];[2]scale=432:768[c];[3]scale=432:768[d];[a][b][c][d]hstack=4", "-c:v", "libx264", "-pix_fmt", "yuv420p", O("tick-compare.mp4")); execFileSync("ffmpeg", b);
})();
