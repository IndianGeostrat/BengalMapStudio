import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createService,razorpay} from '../lib/access.mjs'
import {render} from '../generated/render.mjs'
import editor from '../generated/editor.mjs'

function memory(){
 const data=new Map()
 return {
   async getWithMetadata(k){return structuredClone(data.get(k)??null)},
   async setJSON(k,v,option){
     await new Promise(r=>setTimeout(r,1))
     const old=data.get(k)
     if(option.onlyIfNew?old:option.onlyIfMatch!==old?.etag)return {modified:false}
     data.set(k,{etag:crypto.randomUUID(),data:structuredClone(v)})
     return {modified:true}
   }
 }
}
const issue=(s,name='A',id=crypto.randomUUID(),value='sample')=>s.exportFile(name,id,{value},v=>v.value)
test('10 concurrent free exports max, separate accounts, idempotent retries',async()=>{
 const s=createService(memory(),razorpay({})),rid=crypto.randomUUID()
 await issue(s,'A',rid)
 const results=await Promise.allSettled(Array.from({length:19},()=>issue(s)))
 assert.equal(results.filter(x=>x.status==='fulfilled').length,9)
 assert.equal(results.filter(x=>x.reason?.status===402).length,10)
 assert.equal((await issue(s,'A',rid)).account.remaining,0)
 await assert.rejects(issue(s,'A',rid,'changed'),{status:402})
 assert.equal((await issue(s,'B')).account.remaining,9)
 await assert.rejects(s.subscribe('A','INR'),{status:503})
 await assert.rejects(s.subscribe('A','BDT'),{status:503})
})
test('invalid maps do not consume credits',async()=>{
 const s=createService(memory(),razorpay({}))
 await assert.rejects(s.exportFile('a',crypto.randomUUID(),{},render))
 assert.equal((await s.info('a')).remaining,10)
})
test('amount, currency, paid period, ownership, duplicate starts, cancellation',async()=>{
 for(const [currency,expected] of Object.entries({INR:2000,BDT:4000,USD:100,EUR:100,GBP:100,CAD:150,AUD:150,AED:400,SGD:150,SAR:400,JPY:150})){
 let calls=0,amount=0,cancel=false
 let sub={id:'sub_123',plan_id:'plan_123',quantity:1,status:'created',short_url:'https://rzp.io/abc',paid_count:0,current_end:null}
 const provider={enabled:[currency],plan:async()=>({id:'plan_123',period:'monthly',interval:1,item:{amount,currency}}),
 create:async()=>{calls++;return sub},checkout:v=>v,get:async()=>sub,cancel:async(id,end)=>{cancel=end;return sub}}
 const s=createService(memory(),provider)
 await assert.rejects(s.subscribe('a',currency),{status:503})
 amount=expected
 const plan=provider.plan
 provider.plan=async()=>({...await plan(),item:{currency:currency==='EUR'?'USD':'EUR',amount}})
 await assert.rejects(s.subscribe('a',currency),{status:503})
 assert.equal(calls,0)
 provider.plan=plan
 await Promise.allSettled([s.subscribe('a',currency),s.subscribe('a',currency)])
 assert.equal(calls,1)
 assert.equal((await s.info('a')).paid,false)
 sub.status='active';sub.current_end=Date.now()/1000+600
 assert.equal((await s.info('a')).paid,false)
 sub.paid_count=1
 assert.equal((await s.info('a')).paid,true)
 assert.equal((await s.info('b')).paid,false)
 for(let i=0;i<11;i++)await issue(s,'a')
 assert.equal((await s.info('a')).remaining,10)
 await s.cancel('a');assert(cancel)
 sub.current_end=Date.now()/1000-1
 assert.equal((await s.info('a')).paid,false)
 }
})
test('studio bundle parses with embedded emblem',()=>{
 new Function(editor.split('<script>')[1].split('</script>')[0])
 assert.match(editor,/data:image\/webp;base64,Ukl/)
})

test('no checkout for unconfigured currencies, even when INR is live',async()=>{
 let calls=0
 const env={BILLING_ENABLED:'true',RAZORPAY_KEY_ID:'test',RAZORPAY_KEY_SECRET:'test',RAZORPAY_PLAN_INR:'plan_inr'}
 const service=createService(memory(),razorpay(env,async()=>{calls++}))
 assert.deepEqual((await service.info('a')).enabled,['INR'])
 for(const code of ['BDT','USD','EUR','GBP','CAD','AUD','AED','SGD','SAR','JPY','XXX'])await assert.rejects(service.subscribe('a',code),{status:503})
 assert.equal(calls,0)
 for(const code of ['BDT','USD','EUR','GBP','CAD','AUD','AED','SGD','SAR','JPY']){
   assert.deepEqual(razorpay({...env,['RAZORPAY_PLAN_'+code]:'plan_test'}).enabled,['INR',code])
 }
 assert.doesNotMatch(editor,/__STUDIO_PRICES__/)
 for(const label of ['₹20','৳40','US$1','€1','£1','CA$1.50','A$1.50','AED 4','S$1.50','SAR 4','¥150'])assert.ok(editor.includes(label))
})

test('yen uses whole units, fractional dollar plans use cents',async()=>{
 const labels=JSON.parse(editor.match(/const prices=(\{[^\n]+\})/)[1])
 assert.deepEqual(labels,{INR:'₹20',BDT:'৳40',USD:'US$1',EUR:'€1',GBP:'£1',CAD:'CA$1.50',AUD:'A$1.50',AED:'AED 4',SGD:'S$1.50',SAR:'SAR 4',JPY:'¥150'})
})
