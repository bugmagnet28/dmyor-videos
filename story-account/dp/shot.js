const puppeteer=require("puppeteer");const path=require("path");
(async()=>{const [,,q,out,...ts]=process.argv;const b=await puppeteer.launch({headless:"new",args:["--no-sandbox","--allow-file-access-from-files","--force-device-scale-factor=1","--hide-scrollbars","--font-render-hinting=none","--disable-features=DefaultPassthroughCommandDecoder"]});
const p=await b.newPage();await p.setViewport({width:1080,height:1080});await p.goto("file://"+path.resolve(__dirname,"dp.html")+"?"+q);
await p.waitForFunction("typeof window.__seek==='function'",{timeout:120000});
for(const t of ts){await p.evaluate(s=>window.__seek(Number(s)),t);const el=await p.$("#c");await el.screenshot({path:out+"-"+t+".png"});}
await b.close();})();
