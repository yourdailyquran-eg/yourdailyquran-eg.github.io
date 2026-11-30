/* Daily Quran reel maker: same frames, same audio steps as the posted reels. */
(function(){
'use strict';
const A=window.ASSETS, FPS=30, W=1080, H=1920;
const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const toAr=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function b64u8(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
let logFn=m=>console.log(m), progFn=()=>{};

/* ---------- visual pages (port of gen7.py) ---------- */
const CSS=`
@font-face{font-family:Q;src:url(data:font/ttf;base64,${A.fontQ})}
@font-face{font-family:U;src:url(data:font/ttf;base64,${A.fontU});font-weight:100 900}
*{box-sizing:border-box;margin:0}
.root{width:1080px;height:1920px;background:radial-gradient(circle at 50% 30%,#12493f 0%,#0a2b26 55%,#06171a 100%);color:#f6efd9;font-family:U;overflow:hidden;position:relative;direction:rtl}
.brand{position:absolute;top:70px;left:0;right:0;text-align:center;font-family:U;direction:ltr;letter-spacing:4px;font-size:34px;color:#d8b660;font-weight:500}
.brand:after{content:'';display:block;width:90px;height:3px;background:#d8b660;margin:14px auto 0;opacity:.7}
.tag{position:absolute;top:190px;left:60px;right:60px;text-align:center;font-size:54px;font-weight:700;color:#fff}
.sub{font-size:36px;font-weight:400;color:#d8b660;margin-top:14px}
.q{position:absolute;left:50px;right:50px;top:420px;bottom:240px;display:flex;flex-direction:column;justify-content:center;gap:34px}
.v{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px;font-family:Q;line-height:1.9;font-size:var(--fs,64px)}
.w{position:relative;padding:0 6px;border-radius:12px;white-space:nowrap}
.w i{font-style:normal;opacity:0}
.w.on i{opacity:1}
.w.cur{color:#ffd96a}
.big{position:absolute;left:60px;right:60px;top:560px;text-align:center;font-size:110px;font-weight:800;line-height:1.5;color:#fff}
.mid{position:absolute;left:60px;right:60px;top:1000px;text-align:center;font-size:52px;font-weight:400;color:#d8b660;line-height:1.7}
.ctr{position:absolute;left:60px;right:60px;top:700px;text-align:center;font-size:96px;font-weight:800;line-height:1.5;color:#ffd96a}
.bar{position:absolute;left:80px;right:80px;bottom:130px;height:10px;border-radius:5px;background:rgba(255,255,255,.15)}
.bar b{display:block;height:100%;border-radius:5px;background:#d8b660;float:right}
.lab{position:absolute;bottom:170px;left:0;right:0;text-align:center;font-size:36px;color:#d8b660}
`;
const HANDURI='data:image/svg+xml;base64,'+A.hand;
const page=body=>`<div class="root"><div class="brand">YOUR DAILY QURAN</div>${body}</div>`;

function makeQuran(words,FS){
  return function quran(nv,revealed,cur,tag,sub,prog,lab,fade){
    fade=fade||{};let h='';
    for(let v=0;v<nv;v++){
      h+='<div class="v">';
      words[v].forEach((t,i)=>{
        const last=i===words[v].length-1,key=v+','+i;
        const on=revealed.has(key)||last||(key in fade);
        const op=(key in fade)?fade[key]:((revealed.has(key)||last)?1:0);
        const c=(cur&&cur[0]===v&&cur[1]===i)?'cur':'';
        if(last)t='﴿'+t+'﴾';
        h+=`<span class="w ${on?'on':''} ${c}"><i style="opacity:${op}">${esc(t)}</i></span> `;
      });
      h+='</div>';
    }
    return page(`<div class="tag">${tag}<div class="sub">${sub}</div></div><div class="q" style="--fs:${FS}px">${h}</div><div class="lab">${lab}</div><div class="bar"><b style="width:${(prog*100).toFixed(1)}%"></b></div>`);
  };
}

/* ---------- build the shot list ---------- */
function buildShots(P){
  // P: words[v] (last item = verse end number), ev [[t,v,i]...] sorted, REC, tag,sub,rc, FS
  const shots=[];const add=(h,d)=>{if(d>0.005)shots.push({h,d})};
  const quran=makeQuran(P.words,P.FS),NV=P.words.length;
  const HAND=`<img src="${HANDURI}" style="position:absolute;left:20px;top:170px;width:1040px;height:1040px;filter:drop-shadow(0 20px 40px rgba(0,0,0,.5))"/>`;
  const eob=x=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
  const POP=0.45,NS=9;
  const HW=`<div class="ctr" style="top:1380px;font-size:150px;text-shadow:0 6px 30px #000">وقف مكانك</div>`;
  for(let k=0;k<NS;k++){
    const x=(k+1)/NS,sc=0.15+0.85*eob(x),op=Math.min(1,x*2.5);
    add(page(`<div style="position:absolute;inset:0;transform:scale(${sc.toFixed(3)});transform-origin:540px 760px;opacity:${op.toFixed(2)}">`+HAND+HW+'</div>'),POP/NS);
  }
  const T=[0.97,3.99,4.73,5.33],HEND=6.9;
  add(page(HAND+HW),T[0]-POP);
  const PROM='راح أخليك تحفظ القرآن كامل<br/>من خلال الريلز';
  add(page(`<div class="big" style="top:700px;font-size:96px">${PROM}</div>`),T[1]-T[0]);
  const hook2=n=>{
    let h=`<div class="big" style="top:260px;font-size:70px;color:#d8b660">${PROM}</div>`,y=620;
    ['اسمع..','احفظ..','عيد الفيديو وكرر اللي حفظته'].slice(0,n).forEach((t,i)=>{
      const sz=i<2?130:80;
      h+=`<div style="position:absolute;left:60px;right:60px;top:${y}px;text-align:center;font-size:${sz}px;font-weight:800;color:#ffd96a;line-height:1.5">${t}</div>`;
      y+=sz*1.6;
    });
    return page(h);
  };
  add(hook2(1),T[2]-T[1]);add(hook2(2),T[3]-T[2]);add(hook2(3),HEND-T[3]);
  const TAG=P.tag,SUB=P.sub,RC=P.rc,REC=P.REC;
  const ev=P.ev;
  add(quran(NV,new Set(),null,TAG,SUB,0,RC),P.vt(ev[0][0])-HEND);
  const rev=new Set();
  ev.forEach((e,n)=>{
    const v=e[1],i=e[2],start=P.vt(e[0]),nxt=n+1<ev.length?P.vt(ev[n+1][0]):HEND+REC,d=nxt-start;
    const rv=new Set(rev);rev.add(v+','+i);
    const sd=Math.min(0.07,d/8);
    [0.2,0.4,0.6,0.8].forEach(op=>{const f={};f[v+','+i]=op;add(quran(NV,rv,[v,i],TAG,SUB,(start-HEND)/REC,RC,f),sd)});
    add(quran(NV,new Set(rev),[v,i],TAG,SUB,(nxt-HEND)/REC,RC),d-4*sd);
  });
  const allr=new Set();for(let v=0;v<NV;v++)for(let i=0;i<P.words[v].length;i++)allr.add(v+','+i);
  const OUT=[2.75,0.95,2.5];
  add(quran(NV,allr,null,'يللا دلوقت<br/>عيد الفيديو وكرر اللي حفظته','',1,RC),OUT[0]);
  const X=Math.round((A.SD+0.45)*1000)/1000;
  add(page(`<div class="big" style="top:520px;font-size:100px;color:#ffd96a">ادخل سمّع<br/>الورد</div><div class="ctr" style="top:1000px;font-size:76px">من خلال الموقع<br/>في البايو</div>`),X);
  add(page(`<div class="big" style="top:700px;font-size:120px;color:#ffd96a">ولا تنسى المتابعة</div>`),OUT[1]);
  add(page(`<div class="big" style="top:520px;font-size:100px">ولا تنسى المتابعة</div><div class="ctr" style="top:1000px;font-size:80px">راح ننزل وِرد يومي<br/>كل يوم</div>`),OUT[2]);
  return {shots,X,HEND};
}

/* ---------- quran.com data ---------- */
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error('تعذر تحميل البيانات ('+r.status+')');return r.json()}
async function loadData(surah,from,to){
  const ch=await getJSON(`https://api.quran.com/api/v4/chapters/${surah}?language=ar`);
  const chap=ch.chapter;
  if(from<1||to<from||to>chap.verses_count)throw new Error('رقم الآية غير صحيح. السورة فيها '+chap.verses_count+' آية');
  const rec=await getJSON(`https://api.quran.com/api/v4/chapter_recitations/6/${surah}?segments=true`);
  const af=rec.audio_file;
  const words=[],tm=[];
  for(let k=from;k<=to;k++){
    const d=await getJSON(`https://api.quran.com/api/v4/verses/by_key/${surah}:${k}?words=true&word_fields=text_uthmani`);
    const w=d.verse.words;
    const wl=w.filter(x=>x.char_type_name==='word').map(x=>x.text_uthmani);
    const en=w.filter(x=>x.char_type_name==='end')[0].text_uthmani;
    wl.push(en);words.push(wl);
    const seg=af.timestamps.find(t=>t.verse_key===surah+':'+k);
    if(!seg)throw new Error('لا توجد بيانات توقيت للآية '+k);
    tm.push(seg);
  }
  return {chap,af,words,tm};
}

/* ---------- mp3 slice by byte range (CBR) ---------- */
const BR1=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],BR2=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
const SR1=[44100,48000,32000],SR2=[22050,24000,16000];
function hdr(b,i){
  if(i+4>b.length||b[i]!==0xFF||(b[i+1]&0xE0)!==0xE0)return null;
  const ver=(b[i+1]>>3)&3,lay=(b[i+1]>>1)&3,bi=(b[i+2]>>4)&15,si=(b[i+2]>>2)&3,pad=(b[i+2]>>1)&1;
  if(lay!==1||ver===1||bi===0||bi===15||si===3)return null;
  const m1=ver===3,br=(m1?BR1:BR2)[bi]*1000,sr=(m1?SR1:SR2)[si];
  return {br,sr,len:Math.floor((m1?144:72)*br/sr)+pad};
}
async function fetchRange(url,a,b){
  const r=await fetch(url,{headers:{Range:`bytes=${a}-${b}`}});
  if(r.status!==206&&r.status!==200)throw new Error('تعذر تحميل الصوت ('+r.status+')');
  return new Uint8Array(await r.arrayBuffer());
}
async function fetchSlice(url,t0,t1){
  const head=await fetchRange(url,0,16383);
  let id3=0;
  if(head[0]===0x49&&head[1]===0x44&&head[2]===0x33)id3=10+((head[6]&127)<<21|(head[7]&127)<<14|(head[8]&127)<<7|(head[9]&127));
  let h0=null;for(let i=id3;i<id3+4096&&!h0;i++){const h=hdr(head,i);if(h&&hdr(head,i+h.len))h0=h}
  if(!h0)throw new Error('ملف الصوت غير مدعوم');
  const bps=h0.br/8;
  const sb=id3+Math.floor(Math.max(0,t0-2)*bps),eb=id3+Math.ceil((t1+1.5)*bps);
  const raw=await fetchRange(url,sb,eb);
  let k=-1;
  for(let i=0;i<Math.min(raw.length-8,6000);i++){const h=hdr(raw,i);if(h&&h.br===h0.br&&hdr(raw,i+h.len)){k=i;break}}
  if(k<0)throw new Error('تعذر قراءة الصوت');
  return {data:raw.subarray(k),t0:(sb+k-id3)/bps-0.0745};
}

/* ---------- ffmpeg.wasm ---------- */
let ff=null,ffLog=[];
async function loadFF(){
  if(ff)return ff;
  const base='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/';
  const blobURL=async(u,t)=>{const r=await fetch(u);if(!r.ok)throw new Error('ffmpeg');return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:t}))};
  logFn('تحميل أدوات المعالجة (مرة واحدة)...');
  const f=new FFmpegWASM.FFmpeg();
  f.on('log',({message})=>{ffLog.push(message)});
  await f.load({coreURL:await blobURL(base+'ffmpeg-core.js','text/javascript'),wasmURL:await blobURL(base+'ffmpeg-core.wasm','application/wasm')});
  ff=f;return f;
}
async function run(f,args){ffLog=[];const c=await f.exec(args);if(c!==0)throw new Error('ffmpeg exit '+c+' '+ffLog.slice(-4).join(' | '));return c}

/* ---------- main generation ---------- */
async function generate(o){
  const surah=+o.surah,from=+o.from,to=+o.to,EP=o.ep?+o.ep:1;
  if(!(surah>=1&&surah<=114&&from>=1&&to>=from))throw new Error('تأكد من السورة وأرقام الآيات');
  if(to-from+1>12)throw new Error('الحد الأقصى 12 آية في الفيديو الواحد');
  if(!('VideoEncoder' in window))throw new Error('المتصفح ده مش بيدعم تسجيل الفيديو. افتح الصفحة في Chrome.');
  logFn('تحميل الآيات والتوقيت...');progFn(0.02);
  const D=await loadData(surah,from,to);
  const SP=1.45;
  // word timings
  const wt=D.tm.map(t=>{const first={},lastS={};t.segments.forEach(([idx,s,e])=>{if(!(idx in first))first[idx]=[s/1000,e/1000];else first[idx][1]=e/1000;lastS[idx]=s/1000});return {first,lastS}});
  const nW=D.words.map(w=>w.length-1);
  let firstStart=Infinity,lastEnd=0;
  D.tm.forEach((t,vi)=>{t.segments.forEach(([idx,s,e])=>{if(idx<=nW[vi]){firstStart=Math.min(firstStart,s/1000);lastEnd=Math.max(lastEnd,e/1000)}})});
  const A0=Math.round((firstStart-0.1)*1000)/1000,AEND=Math.round((lastEnd+0.3)*1000)/1000;
  logFn('تحميل صوت الشيخ الحصري...');progFn(0.05);
  const sl=await fetchSlice(D.af.audio_url,A0,AEND);
  const f=await loadFF();progFn(0.1);
  await f.writeFile('slice.mp3',sl.data);
  // silences (same detector as our pipeline)
  logFn('تحليل الصوت...');
  await run(f,['-i','slice.mp3','-af','silencedetect=noise=-35dB:d=0.5','-f','null','-']);
  const SIL=[];let cs=null;
  ffLog.forEach(m=>{let x=/silence_start: (-?[\d.]+)/.exec(m);if(x)cs=+x[1];x=/silence_end: ([\d.]+)/.exec(m);if(x&&cs!==null){SIL.push([sl.t0+cs,sl.t0+(+x[1])]);cs=null}});
  const CUTS=[];
  SIL.forEach(([a,b])=>{const ra=Math.max(a,A0)-A0,rb=Math.min(b,AEND)-A0;if(rb-ra>=0.6&&ra+0.12<rb-0.05)CUTS.push([Math.round((ra+0.12)*1000)/1000,Math.round((rb-0.05)*1000)/1000])});
  const REC=(AEND-A0-CUTS.reduce((s,c)=>s+c[1]-c[0],0))/SP;
  const snap=t=>{for(const [a,b] of SIL){if(a<=t&&t<b)return b;if(a-0.45<=t&&t<a&&b-a>=1.0)return b}return t};
  const M=a=>{const r=a-A0;let rem=0;for(const [s,e] of CUTS){if(r>=e)rem+=e-s;else if(r>s)rem+=r-s}return (r-rem)/SP};
  const HEND=6.9,vt=a=>HEND+M(a)+0.1;
  const ev=[];
  wt.forEach((w,v)=>{for(let i=0;i<nW[v];i++)ev.push([snap(w.lastS[i+1]),v,i])});
  ev.sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
  // recitation track
  logFn('تجهيز التلاوة (تسريع 1.45x)...');progFn(0.15);
  const keep=[];let p=0;CUTS.forEach(([s,e])=>{keep.push([p,s]);p=e});keep.push([p,AEND-A0]);
  const parts=keep.map(([a,b],i)=>`[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${b-a-0.02}:d=0.02[p${i}];`).join('');
  const fc=parts+keep.map((_,i)=>`[p${i}]`).join('')+`concat=n=${keep.length}:v=0:a=1,atempo=1.45[o]`;
  const off=A0-sl.t0;
  await run(f,['-ss',String(off),'-to',String(off+AEND-A0),'-i','slice.mp3','-filter_complex',fc,'-map','[o]','-ar','44100','-ac','2','rec.wav']);
  await f.writeFile('H.wav',b64u8(A.H));await f.writeFile('O.wav',b64u8(A.O));await f.writeFile('S.wav',b64u8(A.S));
  const X=Math.round((A.SD+0.45)*1000)/1000;
  const DD=Math.trunc((HEND+REC)*1000),DN=DD+3000,DB=DD+Math.trunc((2.8+X)*1000);
  await run(f,['-i','rec.wav','-i','H.wav','-i','O.wav','-i','S.wav','-i','O.wav','-filter_complex',
   `[0:a]adelay=6900|6900[r];[1:a]atrim=start=0.15,asetpts=PTS-STARTPTS,volume=1.6[h];[2:a]atrim=start=0.2:end=3.0,asetpts=PTS-STARTPTS,volume=1.6,adelay=${DD}|${DD}[a];[3:a]volume=1.42,adelay=${DN}|${DN}[n];[4:a]atrim=start=3.0,asetpts=PTS-STARTPTS,volume=1.6,adelay=${DB}|${DB}[b];[r][h][a][n][b]amix=inputs=5:normalize=0:duration=longest,alimiter=limit=0.95[m]`,'-map','[m]','mix.wav']);
  await f.deleteFile('slice.mp3');
  // layout size
  const FS=await fitFont(D.words);
  logFn('رسم الفيديو...');progFn(0.25);
  const tag='ورد اليوم · الحلقة '+toAr(EP);
  const sub='سورة '+D.chap.name_arabic+' · الآيات '+toAr(from)+(to>from?'-'+toAr(to):'');
  const {shots}=buildShots({words:D.words,ev,REC,tag,sub,rc:'الشيخ محمود خليل الحصري',FS,vt});
  const h264=await encodeVideo(shots);
  logFn('دمج الصوت والفيديو...');progFn(0.95);
  await f.writeFile('v.h264',h264);
  await run(f,['-framerate','30','-f','h264','-i','v.h264','-i','mix.wav','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','out.mp4']);
  const out=await f.readFile('out.mp4');
  ['v.h264','mix.wav','rec.wav','out.mp4','H.wav','O.wav','S.wav'].forEach(n=>f.deleteFile(n).catch(()=>{}));
  progFn(1);
  return {blob:new Blob([out],{type:'video/mp4'}),name:`quran_${surah}_${from}-${to}.mp4`,info:{A0,AEND,CUTS,REC,FS,shots:shots.length,dur:HEND+REC+9.45+X-3.0+0}};
}

/* choose the biggest font (<=58px) that fits the verse area */
async function fitFont(words){
  const fq=new FontFace('Q',`url(data:font/ttf;base64,${A.fontQ})`);await fq.load();document.fonts.add(fq);
  const box=document.createElement('div');
  box.style.cssText='position:absolute;left:-5000px;top:0;width:980px;direction:rtl;font-family:Q;display:flex;flex-direction:column;gap:34px';
  document.body.appendChild(box);
  let fs=58;
  for(;fs>=36;fs-=2){
    box.innerHTML=words.map(w=>`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px;line-height:1.9;font-size:${fs}px">`+w.map((t,i)=>`<span style="padding:0 6px;white-space:nowrap">${i===w.length-1?'﴿'+esc(t)+'﴾':esc(t)}</span>`).join(' ')+'</div>').join('');
    if(box.getBoundingClientRect().height<=1260)break;
  }
  box.remove();return fs;
}

/* ---------- render + encode ---------- */
async function svgToImage(html){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${CSS}</style>${html}</div></foreignObject></svg>`;
  const bytes=new TextEncoder().encode(svg);let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
  const url='data:image/svg+xml;base64,'+btoa(bin);
  const img=new Image();img.src=url;await img.decode();
  return {img,url};
}
async function encodeVideo(shots){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  const chunks=[];let err=null;
  const enc=new VideoEncoder({output:ch=>{const b=new Uint8Array(ch.byteLength);ch.copyTo(b);chunks.push(b)},error:e=>{err=e}});
  let cfg=null;
  for(const codec of ['avc1.64002A','avc1.4D0028','avc1.42E01F']){
    const c={codec,width:W,height:H,bitrate:9000000,framerate:FPS,avc:{format:'annexb'},latencyMode:'quality'};
    try{const s=await VideoEncoder.isConfigSupported(c);if(s.supported){cfg=s.config;break}}catch(e){}
  }
  if(!cfg)throw new Error('المتصفح ده مش بيدعم ترميز H.264. جرّب Chrome.');
  enc.configure(cfg);
  const total=shots.reduce((s,x)=>s+x.d,0);
  let t=0,frame=0,prevEnd=0;
  for(let si=0;si<shots.length;si++){
    const sh=shots[si];t+=sh.d;
    const endF=Math.round(t*FPS),n=endF-prevEnd;prevEnd=endF;
    if(n<=0)continue;
    const {img,url}=await svgToImage(sh.h);
    ctx.drawImage(img,0,0,W,H);
    for(let k=0;k<n;k++){
      const vf=new VideoFrame(canvas,{timestamp:Math.round(frame*1e6/FPS),duration:Math.round(1e6/FPS)});
      enc.encode(vf,{keyFrame:frame%60===0});vf.close();frame++;
      while(enc.encodeQueueSize>6){await sleep(4);if(err)throw err}
    }
    if(err)throw err;
    if(si%4===0){progFn(0.25+0.68*(t/total));await sleep(0)}
  }
  await enc.flush();enc.close();
  let len=0;chunks.forEach(c=>len+=c.length);const out=new Uint8Array(len);let o=0;chunks.forEach(c=>{out.set(c,o);o+=c.length});
  return out;
}

/* ---------- UI ---------- */
window.QMaker={generate,setLog:f=>logFn=f,setProg:f=>progFn=f,toAr};
})();
