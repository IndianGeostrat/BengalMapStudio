// Build the map renderer from the same drawing routines as the preview.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const source=readFileSync('member/studio.html','utf8').replace('__BRAND__','data:image/webp;base64,'+readFileSync('emblem.webp').toString('base64'))
const block=(from,to)=>{const a=source.indexOf(from),b=source.indexOf(to,a+1);if(a<0||b<0)throw Error('Map template changed: '+from);return source.slice(a,b)}
let renderer=block('const D=[','function themeUI()')+'\n'+block('const $=id=>','let s=initial()').replace('id=>document.getElementById(id)','()=>null')+'\n'+block('const T=(en,bn)','function notify(')+block('function validate(x)','try{let old=')+block('const rgb=c=>','const ctx=document')+block('function txt(','art+=\'</svg>\';svg=art;')+"return art+'</svg>'}\n"
renderer='export function render(input,widths=[]){let s;const font="Segoe UI, Nirmala UI, Noto Sans Bengali, Arial, sans-serif";let n=0;const measure=t=>ctx.measureText(t).width;const ctx={measureText(t){let v=widths[n++];return {width:Number.isFinite(v)&&v>=0&&v<100000?v:String(t).length*26}}};\n'+renderer+'\ns=validate(input);return map()}'
mkdirSync('generated',{recursive:true})
mkdirSync('public',{recursive:true})
writeFileSync('generated/render.mjs',renderer)
const client=source.replace('<script>', '<script>\n'+readFileSync('member/account.js','utf8')+'\n').replace('/*ACCOUNT_CSS*/',readFileSync('member/account.css','utf8'))
writeFileSync('generated/editor.mjs','export default '+JSON.stringify(client))
copyFileSync('emblem.webp','public/emblem.webp')
copyFileSync('member/login.html','public/index.html')
if(!process.argv.includes('--test')){
 const {build}=await import('esbuild')
 await build({entryPoints:['member/login.js'],bundle:true,platform:'browser',format:'esm',outfile:'public/login.js'})
}
