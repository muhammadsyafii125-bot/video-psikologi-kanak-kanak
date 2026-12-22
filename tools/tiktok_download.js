// usage: node ttdl.js <tiktok video url> <outdir>
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const [url,out]=process.argv.slice(2);
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({userAgent:UA});
const p=await ctx.newPage();
await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});await p.waitForTimeout(4000);
const it=await p.evaluate(()=>JSON.parse(document.querySelector('#__UNIVERSAL_DATA_FOR_REHYDRATION__').textContent).__DEFAULT_SCOPE__['webapp.video-detail'].itemInfo.itemStruct);
const ck=(await ctx.cookies()).map(c=>c.name+'='+c.value).join('; ');
await b.close();
fs.writeFileSync(out+'/meta.json',JSON.stringify({desc:it.desc,author:it.author.uniqueId,nick:it.author.nickname,sig:it.author.signature,stats:it.stats,create:it.createTime,dur:it.video.duration,music:it.music&&it.music.title,tags:(it.textExtra||[]).map(t=>t.hashtagName)},null,1));
const get=(u,f)=>{try{console.log(f,execFileSync('curl',['-sS','-L','-o',out+'/'+f,'-w','%{http_code}','-H','Referer: https://www.tiktok.com/','-H','User-Agent: '+UA,'-H','Cookie: '+ck,u]).toString())}catch(e){console.log(f,'ERR',String(e.stderr).slice(-300))}};
get(it.video.playAddr,'video.mp4');
const s=(it.video.subtitleInfos||[]).find(s=>/eng|en/i.test(s.LanguageCodeName))||(it.video.subtitleInfos||[])[0];
if(s)get(s.Url,'sub.vtt');
})();
