"use strict";
let member=null,pendingExport=null
async function api(action,fields={}){
 const r=await fetch('/.netlify/functions/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
 if(r.status===401){location.replace('/');throw Error('Session expired.')}
 const data=await r.json()
 if(!r.ok)throw Object.assign(Error(data.error||'Request failed'),{status:r.status})
 return data
}
function balanceText(){return !member?T('Account','অ্যাকাউন্ট'):member.paid?T('Unlimited','সীমাহীন'):T('Account · ','অ্যাকাউন্ট · ')+digits(member.remaining)+T(' free',' বাকি')}
function setAccount(v){member={...member,...v};$('account').textContent=balanceText()}
async function refreshAccount(){setAccount(await api('info'))}
async function requestExport(project,widths){
 if(!pendingExport||pendingExport.project!==project)pendingExport={project,id:crypto.randomUUID()}
 const r=await api('export',{project:JSON.parse(project),requestId:pendingExport.id,widths})
 setAccount(r.account);return r
}
async function accountDialog(){
 modal(T('My account','আমার অ্যাকাউন্ট'),'<p>'+T('Checking your subscription…','সদস্যতা দেখা হচ্ছে…')+'</p>'+button('signout',T('Log out','লগ আউট')))
 bind('signout',()=>location.replace('/?logout'))
 try{await refreshAccount()}catch(e){$('dialog').querySelector('p').textContent=e.message;return}
 if(!$('dialog').open||!$('signout'))return
 const m=member,active=m.paid,canStart=!m.status||['expired','cancelled','completed'].includes(m.status)
 let body='<p>'+esc(m.email)+'</p><div class="plans"><strong>'+esc(active?T('Unlimited exports','সীমাহীন রপ্তানি'):digits(m.remaining)+T(' of 10 free exports left','টি অবশিষ্ট • মোট ১০টি'))+'</strong>'
 if(m.unavailable)body+='<p>Subscription status temporarily unavailable. Refresh before exporting.</p>'
 else if(!active&&canStart){
   body+='<p>'+T('Editing is free. No automatic charge after the trial.','সম্পাদনা বিনামূল্যে। ট্রায়াল শেষে নিজে থেকে টাকা কাটা হবে না।')+'</p><select id="price" aria-label="Currency"><option value="INR">₹20 / '+T('month','মাস')+' · INR</option><option value="BDT">৳40 / '+T('month','মাস')+' · BDT</option></select><p id="terms"></p>'+button('pay',T('Continue to Razorpay','Razorpay খুলুন'),'','primary')
 }else{
   body+='<p>'+esc(m.currency)+' · '+esc(m.status)+(m.until?' · '+new Date(m.until*1000).toLocaleDateString():'')+'</p>'
   if(m.link)body+='<a href="'+esc(m.link)+'" target="_blank" rel="noopener noreferrer">Resume checkout ↗</a>'
   if(m.renewOff)body+='<p>Renewal stopped.</p>'
   else if(['created','authenticated','active','pending','halted'].includes(m.status))body+=button('cancelPlan',T('Cancel subscription','সদস্যতা বাতিল করুন'))
 }
 modal(T('My account','আমার অ্যাকাউন্ট'),body+'</div><div class="spread">'+button('refreshPlan',T('Refresh','আবার দেখুন'))+button('signout',T('Log out','লগ আউট'))+'</div>')
 bind('signout',()=>location.replace('/?logout'));bind('refreshPlan',accountDialog)
 if($('price')){
  const update=()=>{const c=$('price').value,ok=m.enabled.includes(c);$('pay').disabled=!ok;
   $('terms').textContent=ok?T('Unlimited exports. Renews monthly for up to 12 charges until cancelled. Approve on Razorpay. Return here and refresh after payment.','সীমাহীন রপ্তানি। বাতিল না করলে সর্বোচ্চ ১২টি মাসিক কিস্তি। Razorpay-তে অনুমোদন করে এখানে ফিরে রিফ্রেশ করুন।'):T('Payments in this currency are not yet enabled.','এই মুদ্রায় পেমেন্ট এখনও চালু হয়নি।')}
  $('price').onchange=update;update()
  bind('pay',async()=>{const btn=$('pay');btn.disabled=true;try{let r=await api('subscribe',{currency:$('price').value});if(r.link)location.assign(r.link);else await accountDialog()}catch(e){alert(e.message);await accountDialog()}})
 }
 if($('cancelPlan'))bind('cancelPlan',async()=>{if(!confirm(T('Stop future renewals?','পরবর্তী পেমেন্ট বন্ধ করবেন?')))return;try{await api('cancel')}catch(e){alert(e.message)}await accountDialog()})
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
