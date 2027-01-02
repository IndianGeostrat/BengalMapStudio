(()=>{
'use strict';
if(window.top!==window.self)return;
const guide="Geostrat Map Studio is Indian Geostrat's browser-based map editor at https://geostratmapstudio.dpdns.org/. It is separate from the newspaper. The main editor offers English and Bengali. Use the actual site controls, not invented features.\nHome (index.html): create United Bengal and United India maps. Choose a political layout for territorial colours, category for named groups, or a data/shaded map for numbers. Download Template for the chosen geography, keep identifiers and names intact, edit values, import the CSV. Blank means no data, 0 is a value. Set colours, labels, units, source and title in Colours/Layout and preview before exporting. Use SVG for editable vector art or PNG for a raster image. The main map tools advertise 10 free exports then ₹50 per month. Check the current on-screen offer. Never verify transactions or issue codes.\nDistrict editor (districts.html): select Standard, United India or Extended United India, edit districts, group districts into states or rename them. The standard United Bengal outline excludes Boitamari from Bongaigaon. Calcutta has city and ward views. In Globe, use the worldwide layout for dark and light green selections such as United Bengal and ASEAN. The 1947 atlas (districts.html?preset=1947) covers pre-Partition provinces and princely states. Choose province, district, subdivision or thana. Some boundaries are approximate or inferred. Grey may mean missing coverage. Bengal reference (bengal-1947.html) shows historical boundaries.\nUnited Bengal election simulator (bengal-constituencies-1947.html): hypothetical, never actual election results. Default 1947 uses 700 seats with 1941 population weights. ?year=2027 uses 3,000 seats with estimated populations. Both start from the same 39 historical districts, Calcutta alone has a city inset. Area splits and regional eligibility are approximate. From the district editor choose a Bengal map containing Calcutta then Use these districts for elections. In Results download Template .xlsx. On sheet one enter 35 or 35% per party, leave grey cells alone. Import Excel, check preview, Apply percentages. Blank rows preserve results. Positive totals scale to 100%. Applying resets swings and clears manual party seats in changed districts. District edits weights and seats. Parties edits names, colours, leaders and alliance membership. Parties/Alliances above map changes presentation, sums member votes and seats after allocation. Congress and LDP start standalone. Display saves or imports scenario JSON. Use PNG or SVG for finished images. Projects saved locally may differ across browsers or site addresses.";
const pages={'index.html':'Map Studio','districts.html':'District editor','bengal-1947.html':'Bengal atlas','bengal-constituencies-1947.html':'Election simulator'};
const page=location.pathname.split('/').pop()||'index.html',area=pages[page]||'Map Studio';
const api='https://geostrat-shared-ai.srimonbanik2007.workers.dev/api/cloud/';
const host=document.createElement('div');host.id='studio-ai';document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
:host{all:initial;position:fixed;right:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;font:14px/1.45 system-ui,sans-serif;color:#143931}
*{box-sizing:border-box}button,input,a{font:inherit}button,a{cursor:pointer}button{border:0;border-radius:10px;background:#e7f5ee;color:#075942;font-weight:600;padding:9px 12px}button:hover{filter:brightness(.93)}button:disabled{opacity:.55}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #eca73e;outline-offset:1px}
#launch,header,#send{background:#075443;color:white}#launch{border-radius:28px;box-shadow:0 3px 13px #00291c40;border:1px solid white;padding:10px 16px}section{background:white;border-radius:18px;box-shadow:0 8px 45px #00291c40;border:1px solid #ccdcd7;width:min(370px,calc(100vw - 28px));height:min(510px,calc(100dvh - 38px));display:flex;flex-direction:column;overflow:auto}
[hidden]{display:none!important}header,form,footer,nav{display:flex;align-items:center;gap:7px;padding:12px}header b{font-size:16px}header span{flex:1}header small{display:block;color:#c8f9df}header button{background:#ffffff20;color:white;padding:6px 10px}nav{padding:8px 12px;flex-wrap:wrap}nav button{font-size:12px;padding:6px 9px}#log{flex:1;min-height:88px;overflow:auto;padding:13px;background:#f5faf8}p{padding:10px 12px;margin:0 0 9px;white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #dde9e5;border-radius:12px;background:white;margin-right:15px}p.user{background:#d4efe3;margin:0 0 9px 26px}form{padding:6px 12px}input{flex:1;min-width:0;border-radius:10px;border:1px solid #b4c9c1;padding:9px;font-size:16px;color:#123;background:white}footer{font-size:11px;color:#455e57;padding:4px 12px 12px}a{color:#075443;font-weight:650;white-space:nowrap}@media(max-width:600px){#launch{padding:8px 12px}#launch span{display:none}}@media print{:host{display:none}}
</style>
<button id="launch" aria-label="Ask Geostrat AI" aria-expanded="false" aria-controls="chat">✦ <span>Geostrat </span>AI</button>
<section id="chat" role="dialog" aria-label="Geostrat AI" hidden>
<header><span><b>✦ Geostrat AI</b><small id="status"></small></span><button id="clear">Clear</button><button id="close" aria-label="Close assistant">✕</button></header>
<div id="log" role="log" aria-live="polite"></div><nav aria-label="Suggested questions"></nav>
<form><input aria-label="Ask about maps" placeholder="Ask about maps…" required maxlength="1500" autocomplete="off"><button id="send">Send</button></form>
<footer>Only your chat and public guide go to AI. Keep private details out. <a href="https://geostratai.dpdns.org/" target="_blank" rel="noopener noreferrer">Full AI ↗</a></footer></section>`;
const $=s=>root.querySelector(s),log=$('#log'),input=$('input'),status=$('#status'),launch=$('#launch');
$('a').href='https://geostratai.dpdns.org/#'+new URLSearchParams({mode:'chat',ask:'Help me use '+area+'. What can I do here?\n\nPublic Map Studio guide:\n'+guide});
let history=[],pending=null;
function bubble(t,c=''){const p=document.createElement('p');p.className=c;p.textContent=t;log.append(p);log.scrollTop=log.scrollHeight;return p}
function reset(){pending?.abort();pending=null;history=[];log.replaceChildren();input.value='';$('#send').disabled=false;status.textContent=area;bubble('How can I help with '+area+'? Ask in English, বাংলা or हिन्दी. I can explain the controls without reading your project.')}
reset();
function toggle(on){$('#chat').hidden=!on;launch.hidden=on;launch.setAttribute('aria-expanded',String(on));(on?input:launch).focus()}
launch.onclick=()=>toggle(true);$('#close').onclick=()=>toggle(false);$('#clear').onclick=()=>{reset();input.focus()};
host.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')toggle(false)});
const tips=area==='Election simulator'?['Excel votes','Alliances','Seat counts']:area==='Map Studio'?['Import CSV','Export a map','District maps']:['1947 boundaries','Globe view','Election map'];
for(const label of tips){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{input.value='How do I use '+label+'?';input.focus()};$('nav').append(b)}
function offline(q){
 const parts=guide.split('\n');return parts[/election|excel|seat|alliance|votes|নির্বাচন|चुनाव/i.test(q)?3:/district|globe|1947|atlas|জেলা|जिला/i.test(q)?2:/csv|export|png|svg/i.test(q)?1:area==='Election simulator'?3:area==='Map Studio'?1:2]
}
$('form').onsubmit=async e=>{
 e.preventDefault();const text=input.value.trim();if(!text||pending)return;
 input.value='';bubble(text,'user');const out=bubble('Thinking…');const job=pending=new AbortController();$('#send').disabled=true;
 const timer=setTimeout(()=>job.abort(),30000);
 try{
  const instructions='You are Geostrat AI inside '+area+'. Answer in the user’s language, in concise plain text. Give actionable steps. You cannot see or edit user projects. Never ask for passwords, payments, codes or keys. Use this public guide for Map Studio questions.\n'+guide;
  const r=await fetch(api+'chat',{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:job.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'chat',provider:'hosted',text,instructions,history:history.slice(-6),images:[]})});
  if(!r.ok)throw Error();const a=(await r.json()).text;if(typeof a!=='string'||!a.trim())throw Error();
  if(pending!==job)return;out.textContent=a.trim().slice(0,6000);status.textContent=area+' · Live';
  history=[...history,{role:'user',text},{role:'assistant',text:out.textContent}].slice(-6)
 }catch{if(pending!==job)return;status.textContent='Built-in guide';out.textContent='Live AI is unavailable. From the Map Studio guide:\n\n'+offline(text)}
 finally{clearTimeout(timer);if(pending===job){pending=null;$('#send').disabled=false;log.scrollTop=log.scrollHeight}}
};
})();