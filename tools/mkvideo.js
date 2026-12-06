// usage: node mkvideo.js --v 1.0 --title "..." --sub "..." --shots a.png,b.png --out /path/x.mp4 [--sec 4]
const puppeteer=require('puppeteer-core'),fs=require('fs'),path=require('path'),{execSync}=require('child_process');
function arg(n,d){const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d}
const V=arg('v','1.0'), TITLE=arg('title','تحديث'), SUB=arg('sub',''), OUT=arg('out','/tmp/v.mp4'), SEC=+(arg('sec','4'));
const shots=(arg('shots','')||'').split(',').filter(Boolean);
const tmp='/tmp/mkv';fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});

const card=(big,small,foot)=>`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>
html,body{margin:0;width:720px;height:1560px;overflow:hidden;font-family:"Segoe UI",system-ui,"Noto Naskh Arabic",sans-serif}
.w{width:720px;height:1560px;background:linear-gradient(165deg,#12684F,#0B4635);color:#FAF4E8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 60px;box-sizing:border-box;position:relative}
.mark{width:170px;height:170px;border-radius:46px;background:#FAF4E8;color:#0F5A45;font-family:Georgia,serif;font-style:italic;font-size:120px;display:grid;place-items:center;margin-bottom:44px;box-shadow:0 20px 50px rgba(0,0,0,.3)}
.tri{width:300px;height:12px;border-radius:99px;background:linear-gradient(90deg,#1F9E6E 0 33%,#FAF4E8 33% 66%,#C0392B 66% 100%);margin:26px 0 34px}
.big{font-size:64px;font-weight:800;line-height:1.25}
.small{font-size:36px;color:#D8CFBB;margin-top:18px;line-height:1.5}
.foot{position:absolute;bottom:90px;left:0;right:0;font-size:30px;color:#CFC6B2}
.pill{display:inline-block;background:rgba(250,244,232,.14);border:2px solid rgba(250,244,232,.35);border-radius:99px;padding:10px 26px;font-size:30px;margin-top:34px}
</style></head><body><div class="w"><div class="mark" style="font-size:64px">MM</div><div class="big">${big}</div><div class="tri"></div><div class="small">${small}</div><div class="pill">${V}</div><div class="foot">${foot}</div></div></body></html>`;

(async()=>{
 const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none']});
 const page=await browser.newPage();
 await page.setViewport({width:720,height:1560,deviceScaleFactor:1});
 async function cardShot(html,file){
   fs.writeFileSync(tmp+'/c.html',html);
   await page.goto('file://'+tmp+'/c.html',{waitUntil:'load'});
   await new Promise(r=>setTimeout(r,300));
   await page.screenshot({path:file});
 }
 await cardShot(card(TITLE,SUB,'أنديامو · تعلّم الإيطالية من الصفر للاحتراف'),tmp+'/title.png');
 await cardShot(card('أنديامو','من A1 للإتقان C2 · مجاناً وبدون إنترنت','zekom4167-hue.github.io/andiamo'),tmp+'/end.png');
 await browser.close();

 const imgs=[tmp+'/title.png',...shots,tmp+'/end.png'];
 const segs=[];
 imgs.forEach((f,i)=>{
   const seg=tmp+'/s'+i+'.mp4';segs.push(seg);
   const d=Math.round(SEC*25);
   execSync(`ffmpeg -y -loglevel error -loop 1 -i "${f}" -vf "scale=720:1560:force_original_aspect_ratio=increase,crop=720:1560,zoompan=z='min(zoom+0.0006,1.10)':d=${d}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=720x1560:fps=25,format=yuv420p" -t ${SEC} -c:v libx264 -preset veryfast -crf 23 "${seg}"`);
 });
 fs.writeFileSync(tmp+'/list.txt',segs.map(s=>`file '${s}'`).join('\n'));
 execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${tmp}/list.txt -c copy -movflags +faststart "${OUT}"`);
 const st=fs.statSync(OUT);console.log('VIDEO '+OUT+' '+(st.size/1024).toFixed(0)+'KB');
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
