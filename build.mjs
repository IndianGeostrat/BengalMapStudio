// Build the map renderer from the same drawing routines as the preview.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {PRICE} from './lib/access.mjs'
const symbols={INR:'₹',BDT:'৳',USD:'US$',EUR:'€',GBP:'£',CAD:'CA$',AUD:'A$',AED:'AED ',SGD:'S$',SAR:'SAR ',JPY:'¥'}
const monthlyPrices=Object.fromEntries(Object.entries(PRICE).map(([code,amount])=>{
 if(!symbols[code]||!Number.isSafeInteger(amount)||amount<=0)throw Error('Invalid price for '+code)
 const unit=code==='JPY'?1:100
 const value=(amount/unit).toFixed(amount%unit?2:0)
 return [code,symbols[code]+value]
}))
const source=readFileSync('member/studio.html','utf8').replace('__BRAND__','data:image/webp;base64,'+readFileSync('emblem.webp').toString('base64'))
const block=(from,to)=>{const a=source.indexOf(from),b=source.indexOf(to,a+1);if(a<0||b<0)throw Error('Map template changed: '+from);return source.slice(a,b)}
let renderer=block('const D=[','function themeUI()')+'\n'+block('const $=id=>','let s=initial()').replace('id=>document.getElementById(id)','()=>null')+'\n'+block('const T=(en,bn)','function notify(')+block('function validate(x)','try{let old=')+block('const rgb=c=>','const ctx=document')+block('function txt(','art+=\'</svg>\';svg=art;')+"return art+'</svg>'}\n"
renderer='export function render(input,widths=[]){let s;const font="Segoe UI, Nirmala UI, Noto Sans Bengali, Arial, sans-serif";let n=0;const measure=t=>ctx.measureText(t).width;const ctx={measureText(t){let v=widths[n++];return {width:Number.isFinite(v)&&v>=0&&v<100000?v:String(t).length*26}}};\n'+renderer+'\ns=validate(input);return map()}'
mkdirSync('generated',{recursive:true})
mkdirSync('public',{recursive:true})
writeFileSync('generated/render.mjs',renderer)
const client=source.replace('<script>', ()=>'<script>\n'+readFileSync('member/account.js','utf8').replaceAll('__STUDIO_PRICES__',()=>JSON.stringify(monthlyPrices))+'\n').replace('/*ACCOUNT_CSS*/',readFileSync('member/account.css','utf8'))
writeFileSync('generated/editor.mjs','export default '+JSON.stringify(client))
copyFileSync('emblem.webp','public/emblem.webp')
copyFileSync('member/login.html','public/index.html')
const verifiedCurrencies=[]

// Check advertised pricing without creating a subscription or initiating a debit.
if(process.env.CONTEXT==='production' && process.env.BILLING_ENABLED==='true' && !process.argv.includes('--test')){
 const {razorpay}=await import('./lib/access.mjs')
 const provider=razorpay(process.env)
 if(!process.env.RAZORPAY_KEY_ID?.startsWith('rzp_live_') || !provider.enabled.includes('INR')){
   throw Error('Missing production payment configuration.')
 }
 for(const currency of provider.enabled){
   let plan
   try{plan=await provider.plan(currency)}catch{throw Error('Razorpay plan lookup failed for '+currency)}
   if(!plan || plan.id!==process.env['RAZORPAY_PLAN_'+currency] || plan.period!=='monthly' || plan.interval!==1 ||
      plan.item?.currency!==currency || plan.item?.amount!==PRICE[currency]){
     throw Error('Unexpected monthly price or currency for '+currency)
   }
   verifiedCurrencies.push(currency)
   console.log('Verified live Razorpay plan: '+currency+' '+monthlyPrices[currency]+' per month.')
 }
}

if(!process.argv.includes('--test')){
 const {build}=await import('esbuild')
 await build({entryPoints:['member/login.js'],define:{__STUDIO_PRICES__:JSON.stringify(monthlyPrices),__STUDIO_CURRENCIES__:JSON.stringify(verifiedCurrencies)},bundle:true,platform:'browser',format:'esm',outfile:'public/login.js'})
}

writeFileSync('generated/districts.mjs','export default '+JSON.stringify(readFileSync('member/districts.html','utf8').replace('const data={',()=>readFileSync('survey50.js','utf8')+'\nconst data={')))
mkdirSync('public/detail',{recursive:true})
for(const layer of ['subdistricts','blocks'])for(let i=0;i<3;i++){
 const p='detail/'+layer+'-'+i+'.json'
 copyFileSync(p,'public/'+p)
}

for (const ext of ['webp','png','svg']) copyFileSync(`upi-50.${ext}`,`public/upi-50.${ext}`)
