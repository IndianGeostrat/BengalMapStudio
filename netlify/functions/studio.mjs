import districts from '../../generated/districts.mjs'
import {getUser,verifyRequestOrigin} from '@netlify/identity'
import {getStore} from '@netlify/blobs'
import {createService,razorpay} from '../../lib/access.mjs'
import {render} from '../../generated/render.mjs'
import editor from '../../generated/editor.mjs'

const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}
const json=(body,status=200)=>Response.json(body,{status,headers})
export default async function studio(req){
 try {
   if(req.method==='POST'){
     try{await verifyRequestOrigin(req)}catch{return json({error:'Invalid origin.'},403)}
     if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Expected JSON.'},415)
   }else if(req.method!=='GET')return json({},405)
   const params=new URL(req.url).searchParams
   const districtView=params.get('districts')==='1'
   const loginPath=districtView?'/?districts=1&preset='+(params.get('preset')==='linguistic'?'linguistic':'standard')+(['category','1'].includes(params.get('data'))?'&data='+params.get('data'):''):'/'
   const user=await getUser()
   if(!user?.id||!user.email)return req.method==='GET'?Response.redirect(new URL(loginPath,req.url),303):json({error:'Please log in again.'},401)
   if(req.method==='GET'){
     const nonce=crypto.randomUUID()
     return new Response((districtView?districts:editor).replace('<script>','<script nonce="'+nonce+'">').replace('__IDENTITY__',encodeURIComponent(user.id)),{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; img-src 'self' data: blob:; style-src 'unsafe-inline'; connect-src 'self'"+(districtView?" https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/ https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/":"")+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}})
   }
   const raw=await req.text()
   if(raw.length>160000)return json({error:'Project too large.'},413)
   const body=JSON.parse(raw),id=user.id
   const service=createService(getStore({name:'studio-accounts-v1',consistency:'strong'}),razorpay(process.env),user)
   switch(body.action){
    case 'districtExport':{
     const {requestId,digest,kind}=body
     if(typeof digest!=='string'||!/^[0-9a-f]{64}$/.test(digest)||!['svg','png'].includes(kind))return json({error:'Invalid map.'},400)
     const {account}=await service.exportFile(id,requestId,{kind,digest},()=>null)
     return json({account})
    }
    case 'info':return json({...await service.info(id),email:user.email})
    case 'manualInfo':return json(await service.manualInfo(id))
    case 'manualRedeem':return json(await service.manualRedeem(id,body.code,undefined,body.ticket))
    case 'subscribe':if(body.currency==='INR')return json({error:'Use the ₹50 monthly UPI pass for new INR memberships.'},400)
    return json(await service.subscribe(id,body.currency))
    case 'cancel':return json(await service.cancel(id))
    case 'export':return json(await service.exportFile(id,body.requestId,body.project,p=>{
      try{return render(p,Array.isArray(body.widths)?body.widths:[])}catch{throw Object.assign(Error('Invalid map data.'),{status:400})}
    }))
    default:return json({error:'Unknown action.'},400)
   }
 }catch(e){
   if(e instanceof Response)return e
   return [400,402,403,409,503].includes(e.status)?json({error:e.message},e.status):json({error:'Service unavailable. Please retry.'},503)
 }
}
