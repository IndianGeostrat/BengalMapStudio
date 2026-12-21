import {createHash} from 'node:crypto'
export const LIMIT=10, PRICE={INR:2000,BDT:4000,USD:100,EUR:100,GBP:100,CAD:150,AUD:150,AED:400,SGD:150,SAR:400,JPY:150}, MONTHS=12
const failure=(status,message)=>Object.assign(new Error(message),{status})
const key=id=>'user/'+createHash('sha256').update(id).digest('hex')
const empty=()=>({exports:[],billing:null})
export function createService(store,provider){
 async function read(id){
   const hit=await store.getWithMetadata(key(id),{type:'json',consistency:'strong'})
   return hit?{state:hit.data,etag:hit.etag}:{state:empty()}
 }
 async function change(id,fn){
   for(let i=0;i<18;i++){
     const {state,etag}=await read(id)
     if(!fn(state))return state
     const result=await store.setJSON(key(id),state,etag?{onlyIfMatch:etag}:{onlyIfNew:true})
     if(result.modified)return state
   }
   throw failure(409,'Account busy. Please retry.')
 }
 async function info(id){
   const {state}=await read(id),b=state.billing
   let paid=false,until=null,status=null,renewOff=false,link=null,unavailable=false
   if(b?.id){
     try{
       const sub=await provider.get(b.id)
       if(sub.id!==b.id||sub.plan_id!==b.plan||sub.quantity!==1)throw Error('Unknown subscription')
       status=sub.status
       until=Number(sub.current_end)||null
       paid=['active','completed'].includes(status)&&sub.paid_count>0&&until>Date.now()/1000
       renewOff=Boolean(b.cancelled||sub.has_scheduled_changes||status==='completed')
       if(status==='created')link=provider.checkout(sub.short_url)
     }catch{unavailable=true}
   }else if(b)status='processing'
   return {reference:b?.id||null,paid,until,status,renewOff,link,unavailable,currency:b?.currency||null,remaining:LIMIT-state.exports.length,enabled:provider.enabled,months:MONTHS}
 }
 async function exportFile(id,requestId,project,render){
   if(!/^[0-9a-f-]{36}$/i.test(requestId||'')||!project)throw failure(400,'Invalid export request.')
   const token=createHash('sha256').update(requestId+JSON.stringify(project)).digest('hex')
   const account=await info(id)
   if(!account.paid&&account.unavailable)throw failure(503,'Cannot verify your plan. No credit used.')
   const svg=render(project)
   if(!account.paid){
     const state=await change(id,state=>{
       if(state.exports.includes(token))return false
       if(state.exports.length>=LIMIT)throw failure(402,'Your ten free exports are used.')
       state.exports.push(token);return true
     })
     account.remaining=LIMIT-state.exports.length
   }
   return {svg,account}
 }
 async function subscribe(id,currency){
   if(!provider.enabled.includes(currency))throw failure(503,'Recurring payments for this currency are not enabled.')
   const current=await info(id)
   if(current.unavailable)throw failure(503,'Cannot verify billing status.')
   if(current.status==='created'&&current.link&&current.currency===currency)return current
   if(current.status&&!['cancelled','expired','completed'].includes(current.status)||current.paid)throw failure(409,'A subscription is already in progress. Refresh your account.')
   const plan=await provider.plan(currency)
   if(plan.period!=='monthly'||plan.interval!==1||plan.item?.currency!==currency||plan.item?.amount!==PRICE[currency])throw failure(503,'The merchant plan does not match the advertised price.')
   const lock=crypto.randomUUID()
   const snapshot=(await read(id)).state.billing
   if(snapshot&&(snapshot.id==null||snapshot.id!==current.reference))throw failure(409,'Refresh before starting another subscription.')
   await change(id,state=>{
     if((state.billing?.id||null)!==(snapshot?.id||null)||state.billing&&!state.billing.id)throw failure(409,'Checkout is already in progress.')
     state.billing={currency,lock,plan:plan.id};return true
   })
   // A timeout may follow an accepted charge request. Keep the lock until reconciled.
   let sub
   try{sub=await provider.create(plan.id,lock)}catch(err){
     if(err.rejected)await change(id,state=>{if(state.billing?.lock!==lock)return false;state.billing=null;return true})
     throw err
   }
   if(!sub.id||sub.plan_id!==plan.id)throw failure(503,'Merchant response requires review.')
   await change(id,state=>{if(state.billing?.lock!==lock)throw failure(409,'Billing changed.');state.billing.id=sub.id;return true})
   return {...await info(id),link:provider.checkout(sub.short_url)}
 }
 async function cancel(id){
   const b=(await read(id)).state.billing,account=await info(id)
   if(!b?.id||b.id!==account.reference||account.unavailable||account.renewOff||!['active','created','authenticated','pending','halted'].includes(account.status))throw failure(409,'Refresh your subscription status.')
   const result=await provider.cancel(b.id,account.status==='active')
   if(result.id!==b.id)throw failure(503,'Unable to confirm cancellation.')
   await change(id,state=>{if(state.billing?.id!==b.id)return false;state.billing.cancelled=true;return true})
   return info(id)
 }
 return {info,exportFile,subscribe,cancel}
}
export function razorpay(env,call=fetch){
 const keyId=env.RAZORPAY_KEY_ID?.trim(),secret=env.RAZORPAY_KEY_SECRET?.trim()
 const enabled=Object.keys(PRICE).filter(c=>env.BILLING_ENABLED==='true'&&keyId&&secret&&env['RAZORPAY_PLAN_'+c])
 async function api(path,payload){
   if(!keyId||!secret)throw failure(503,'Billing is offline.')
   const auth=Buffer.from(keyId+':'+secret).toString('base64')
   let res
   try{res=await call('https://api.razorpay.com/v1/'+path,{method:payload?'POST':'GET',headers:{Authorization:'Basic '+auth,'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(8000),redirect:'error'})}
   catch(err){
     if(path.startsWith('plans/'))console.error(err.name==='TimeoutError'?'Plan check timed out':'Plan check network error')
     throw failure(503,'Payment service connection failed.')
   }
   if(!res.ok&&path.startsWith('plans/'))console.error('Plan check HTTP status:',res.status)
   if(!res.ok)throw Object.assign(failure(503,'Payment provider unavailable. Check your plan before retrying.'),{rejected:res.status===400||res.status===401})
   try{return await res.json()}catch{
     if(path.startsWith('plans/'))console.error('Plan check received a non-JSON response')
     throw failure(503,'Unexpected payment service response.')
   }
 }
 return {enabled,
   plan:currency=>api('plans/'+encodeURIComponent(env['RAZORPAY_PLAN_'+currency])),
   get:id=>api('subscriptions/'+encodeURIComponent(id)),
   create:(plan_id,reference)=>api('subscriptions',{plan_id,total_count:MONTHS,quantity:1,customer_notify:1,expire_by:Math.floor(Date.now()/1000)+86400,notes:{studio_reference:reference}}),
   cancel:(id,end)=>api('subscriptions/'+encodeURIComponent(id)+'/cancel',{cancel_at_cycle_end:end}),
   checkout:link=>{let u=new URL(link);if(u.protocol!=='https:'||!['rzp.io','rzp.in','razorpay.com','pages.razorpay.com'].includes(u.hostname))throw failure(503,'Unrecognised checkout link.');return u.href}
 }
}
