// node brand-style/render_intro2.js -> out/apple-next.mp4, out/apple-plain.mp4, stills, out/apple-sheet.png
const puppeteer = require("puppeteer"), path = require("path"), { spawn, execFileSync } = require("child_process");
const D = __dirname, O = f => path.join(D, "out", f), FPS = 30, VS = [["next", "1"], ["plain", "0"]];
(async () => {
  const br = await puppeteer.launch({ headless: "new", args: ["--allow-file-access-from-files"] });
  const stills = [];
  for (const [name, q] of VS) {
    const pg = await br.newPage(); await pg.setViewport({ width: 1080, height: 1920 });
    pg.on("pageerror", e => console.log(name, "ERR", String(e)));
    await pg.goto(`file://${D}/intro2.html?next=${q}`); await pg.waitForSelector("body[data-ready]");
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", O(`apple-${name}.mp4`)]);
    for (let f = 0; f < 4 * FPS; f++) { await pg.evaluate(t => seek(t), f / FPS); ff.stdin.write(await pg.screenshot({ type: "png" })); }
    ff.stdin.end(); await new Promise(r => ff.on("close", r));
    for (const t of name === "next" ? [0.3, 1.2, 2.2, 2.9, 3.7] : [2.9]) { await pg.evaluate(t => seek(t), t); const f = O(`apple-${name}-${t}.png`); await pg.screenshot({ path: f }); stills.push(f); }
    await pg.close(); console.log(name, "ok");
  }
  await br.close();
  const a = ["-loglevel", "error", "-y"]; stills.forEach(f => a.push("-i", f));
  a.push("-filter_complex", stills.map((_, i) => `[${i}]`).join("") + `hstack=${stills.length},scale=2000:-1`, O("apple-sheet.png")); execFileSync("ffmpeg", a);
})();
