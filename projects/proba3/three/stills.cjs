// node stills.cjs out.png t1 t2 ... — лист кадров (S=масштаб сцены, по умолчанию 1 → 720×1280, лист уменьшает до 0.4)
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
(async()=>{const out=process.argv[2];const ts=process.argv.slice(3).map(Number);const S=process.env.S||1;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage();p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text())});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('file://'+__dirname+'/index.html?s='+S);await p.evaluate(()=>window.ready);
const dir=fs.mkdtempSync('/tmp/claude-0/kst');const files=[];
for(const t of ts){const t0=Date.now();await p.evaluate(t=>renderFrame(t),t);const f=`${dir}/${t}.png`;await (await p.$('#c')).screenshot({path:f});files.push(f);console.log(t,(Date.now()-t0)+'ms');}
await b.close();
const sc=process.env.SC||'.4';execFileSync('ffmpeg',['-y','-loglevel','error',...files.flatMap(f=>['-i',f]),'-filter_complex',files.map((_,i)=>`[${i}]scale=iw*${sc}:-1[v${i}]`).join(';')+';'+files.map((_,i)=>`[v${i}]`).join('')+`hstack=inputs=${files.length}`,out]);
console.log('ok',out);})();
