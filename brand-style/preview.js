// node brand-style/preview.js name t1 t2 ... -> out/<name>-sheet.png
const puppeteer=require('puppeteer'),path=require('path'),{execFileSync}=require('child_process');
(async()=>{const [n,...ts]=process.argv.slice(2);const b=await puppeteer.launch({headless:'new',args:['--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:1080,height:1920});p.on('pageerror',e=>console.log('ERR',e+''));
await p.goto('file://'+path.resolve(__dirname,n+'.html'));await p.waitForSelector('body[data-ready]');const fs=[];
for(const t of ts){await p.evaluate(t=>seek(+t),t);const f=path.join(__dirname,'out',`_${n}-${t}.png`);await p.screenshot({path:f});fs.push(f)}
await b.close();const args=['-loglevel','error','-y'];fs.forEach(f=>args.push('-i',f));
args.push('-filter_complex',fs.map((_,i)=>`[${i}]`).join('')+`hstack=${fs.length},scale=1800:-1`,path.join(__dirname,'out',n+'-sheet.png'));execFileSync('ffmpeg',args);})();
