// Local Excel import and export. Only sheet values are read. No embedded code runs.
window.ElectionExcel=(function ExcelVotes(){
 'use strict';
 const encoder=new TextEncoder(),decoder=new TextDecoder();
 const xml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const links='http://schemas.openxmlformats.org/package/2006/relationships';
 const crcTable=Array.from({length:256},(_,x)=>{for(let i=0;i<8;i++)x=(x>>>1)^(x&1?0xedb88320:0);return x>>>0});
 function crc(bytes){let c=0xffffffff;for(const n of bytes)c=(c>>>8)^crcTable[(c^n)&255];return (c^0xffffffff)>>>0}
 function fields(...numbers){
   const a=new Uint8Array(numbers.length*2),v=new DataView(a.buffer);
   numbers.forEach((n,i)=>v.setUint16(i*2,n,true));return a;
 }
 function pair(n){return [n&65535,n>>>16]}
 function pack(entries){
   const chunks=[],index=[];
   let offset=0,size=0;
   for(const [path,content] of Object.entries(entries)){
     const name=encoder.encode(path),data=encoder.encode(content);
     const meta=[20,0,0,0,33,...pair(crc(data)),...pair(data.length),...pair(data.length),name.length,0];
     const header=fields(0x4b50,0x0403,...meta),info=fields(0x4b50,0x0201,20,...meta,0,0,0,0,0,...pair(offset));
     chunks.push(header,name,data);index.push(info,name);
     size+=info.length+name.length;offset+=header.length+name.length+data.length;
   }
   const n=index.length/2;
   return new Blob([...chunks,...index,fields(0x4b50,0x0605,0,0,n,n,...pair(size),...pair(offset),0)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 function col(i){return (i>=26?col(Math.floor(i/26)-1):'')+String.fromCharCode(65+i%26)}
 function cell(r,c,v,style){
   const base=`<c r="${col(c)}${r}" s="${style}"`;
   if(v==null)return base+'/>';
   if(typeof v==='number')return base+`><v>${v}</v></c>`;
   return base+` t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
 }
 function sheet(rows,widths,freeze=true){
   return `<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0">${freeze?'<pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/>':''}</sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}" ht="${i?19:27}" customHeight="1">${r.map(([value,style],j)=>cell(i+1,j,value,style)).join('')}</row>`).join('')}</sheetData></worksheet>`;
 }
 function workbook(parties,districts,year,eligible,results,groups){
   const header=['District',...parties.map(p=>p.abbr||p.name)];
   if(new Set(header.map(token)).size!==header.length||header.some(x=>!token(x)))throw Error('Give every party a unique abbreviation before downloading.');
   const rows=[header.map(v=>[v,1])];
   for(const d of districts.slice().sort((a,b)=>a.name.localeCompare(b.name))){
     const r=results?.[d.id];
     rows.push([[d.name,2],...parties.map(p=>!eligible(p.id,d)?['—',3]:r&&!r.blank?[Number((r.pcts[p.id]/100).toFixed(10)),4]:[null,0])]);
   }
   const directory=[['Column','Party','Alliance or standalone','Coverage','Bengal-based (scenario)'].map(v=>[v,1]),...parties.map(p=>[[p.abbr||p.name,2],[p.name,0],[groups.find(a=>a.id===p.alliance)?.name||'Standalone',0],[p.region||'All districts',0],[p.bengalBased?'Yes':'',0]])];
   const override=(path,type)=>`<Override PartName="/xl/${path}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${type}+xml"/>`;
   const ref=(i,t,path)=>`<Relationship Id="rId${i}" Type="${rel}/${t}" Target="${path}"/>`;
   const style=(font,fill,fmt=0)=>`<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyFill="1" applyFont="1" applyNumberFormat="1"/>`;
   return pack({
     '[Content_Types].xml':`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${override('workbook','sheet.main')}${override('styles','styles')}${override('worksheets/sheet1','worksheet')}${override('worksheets/sheet2','worksheet')}</Types>`,
     '_rels/.rels':`<Relationships xmlns="${links}">${ref(1,'officeDocument','xl/workbook.xml')}</Relationships>`,
     'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="Votes ${year}" sheetId="1" r:id="rId1"/><sheet name="Parties" sheetId="2" r:id="rId2"/></sheets></workbook>`,
     'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${links}">${ref(1,'worksheet','worksheets/sheet1.xml')}${ref(2,'worksheet','worksheets/sheet2.xml')}${ref(3,'styles','styles.xml')}</Relationships>`,
     'xl/styles.xml':`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['075642','E1F2ED','D6DDDE'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5">${style(0,0)}${style(1,2)}${style(0,3)}${style(0,4)}${style(0,0,10)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
     'xl/worksheets/sheet1.xml':sheet(rows,[33,...parties.map(p=>Math.max(12,(p.abbr||p.name).length+3))]),
     'xl/worksheets/sheet2.xml':sheet(directory,[16,58,34,64,28])
   });
 }
 async function openZip(file){
   if(file.size>8000000)throw Error('Use an .xlsx workbook smaller than 8 MB.');
   const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer);
   const u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
   let end=bytes.length-22;
   while(end>=Math.max(0,bytes.length-65557)&&u32(end)!==0x06054b50)end--;
   if(end<Math.max(0,bytes.length-65557))throw Error('Save the file as Excel Workbook (.xlsx) first.');
   const n=u16(end+10),entries=new Map();
   if(n>400)throw Error('Too many sheets or attachments.');
   let start=u32(end+16),budget=20000000;
   for(let i=0;i<n;i++){
     if(u32(start)!==0x02014b50)throw Error('Invalid Excel directory.');
     const len=u16(start+28),name=decoder.decode(bytes.subarray(start+46,start+46+len));
     entries.set(name,start);
     start+=46+len+u16(start+30)+u16(start+32);
   }
   return async name=>{
     const entry=entries.get(name);if(entry===undefined)return null;
     const local=u32(entry+42),method=u16(entry+10),size=u32(entry+24);
     if((u16(entry+8)&1)||![0,8].includes(method)||size>budget)throw Error('Use a smaller, unencrypted Excel workbook.');
     const pos=local+30+u16(local+26)+u16(local+28),data=bytes.subarray(pos,pos+u32(entry+20));
     let result=data;
     if(method===8){
       const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
       result=new Uint8Array(size);let index=0;
       for(;;){
         const {value,done}=await stream.read();if(done)break;
         if(index+value.length>size){await stream.cancel();throw Error('Invalid worksheet size.')}
         result.set(value,index);index+=value.length;
       }
     }
     budget-=size;
     if(result.length!==size||crc(result)!==u32(entry+16))throw Error('The workbook is damaged. Save a new copy.');
     const content=decoder.decode(result);
     if(/<!DOCTYPE|<!ENTITY/i.test(content))throw Error('Unsupported worksheet.');
     const doc=new DOMParser().parseFromString(content,'application/xml');
     if(doc.querySelector('parsererror'))throw Error('Invalid worksheet XML.');
     return doc;
   };
 }
 function token(s){return String(s??'').toLowerCase().replace(/[\s.‘’'()%,\-_–—&/]/g,'').trim()}
 async function read(file,parties,districts,year,eligible){
   const get=await openZip(file),book=await get('xl/workbook.xml'),linksDoc=await get('xl/_rels/workbook.xml.rels');
   const sheet=book?.querySelector('sheet');if(!sheet)throw Error('No worksheet found.');
   const found=/^Votes (1947|2026|2027)$/.exec(sheet.getAttribute('name'));
   if(found&&+found[1]!==year)throw Error('This workbook belongs to '+found[1]+'. Select that election first.');
   const id=sheet.getAttributeNS(rel,'id')||sheet.getAttribute('r:id');
   const path=Array.from(linksDoc?.querySelectorAll('Relationship')||[]).find(x=>x.getAttribute('Id')===id)?.getAttribute('Target');
   const doc=await get(path?(path.startsWith('/')?path.slice(1):'xl/'+path):'xl/worksheets/sheet1.xml');
   if(!doc)throw Error('Use the first worksheet for votes.');
   const strings=await get('xl/sharedStrings.xml'),style=await get('xl/styles.xml');
   const texts=el=>Array.from(el.querySelectorAll('t')).map(x=>x.textContent).join('');
   const table=Array.from(strings?.querySelectorAll('si')||[],texts);
   const percent=new Set(['9','10']);
   for(const n of style?.querySelectorAll('numFmts numFmt')||[])if(/%/.test((n.getAttribute('formatCode')||'').replace(/"[^"]*"|\\./g,'')))percent.add(n.getAttribute('numFmtId'));
   const xf=Array.from(style?.querySelectorAll('cellXfs xf')||[],x=>percent.has(x.getAttribute('numFmtId')));
   const rows=[];
   for(const row of doc.querySelectorAll('sheetData row')){
     let cells=[];
     for(const c of row.querySelectorAll('c')){
       const address=c.getAttribute('r')||'',letters=address.match(/^[A-Z]+/)?.[0];
       const col=letters?Array.from(letters).reduce((n,s)=>n*26+s.charCodeAt(0)-64,0)-1:cells.length;
       const type=c.getAttribute('t'),v=c.querySelector('v')?.textContent;
       if(c.querySelector('f')&&!v)throw Error('Save calculated values in '+address+' before importing.');
       let value=type==='s'?table[Number(v)]:type==='inlineStr'?texts(c):v;
       if(value==null||String(value).trim()==='')continue;
       if(col>150||rows.length>=500)throw Error('Use the district template with no extra data.');
       if((!type||type==='n')&&xf[Number(c.getAttribute('s'))])value=Number(value)*100;
       cells[col]=String(value).trim();
     }
     if(cells.length)rows.push(cells);
   }
   const header=rows.shift()||[];
   if(!['district','constituency','districtname'].includes(token(header[0])))throw Error('Put District in A1, followed by party abbreviations.');
   const columns=new Map(),seen=new Set(),updates={},seenDistricts=new Set();
   header.forEach((v,col)=>{
     if(!col)return;
     const matches=parties.filter(p=>[p.name,p.abbr].some(n=>token(n)===token(v)));
     if(matches.length!==1||seen.has(matches[0].id))throw Error('Unknown or duplicate party column “'+v.slice(0,50)+'”. Download the current template.');
     columns.set(col,matches[0]);seen.add(matches[0].id);
   });
   if(!columns.size)throw Error('No party columns found.');
   let scaled=0;
   for(const cells of rows){
     const key=token(cells[0]);
     const matches=districts.filter(d=>token(d.name)===key);
     if(matches.length!==1)throw Error('Unrecognized district “'+String(cells[0]||'').slice(0,60)+'”. Use the current template.');
     const d=matches[0];
     if(seenDistricts.has(d.id))throw Error('Duplicate district '+d.name);
     seenDistricts.add(d.id);
     const values={};let sum=0,filled=false;
     cells.forEach((v,col)=>{
       if(!col||['—','–','-'].includes(v))return;
       const p=columns.get(col);if(!p)throw Error('Missing party heading above '+d.name+', column '+(col+1));
       const input=v.replace(/%$/,'').trim();
       const number=Number(input);
       if(!/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(input)||!Number.isFinite(number)||number<0||number>100.000001)throw Error(d.name+' · '+p.abbr+' needs a percentage from 0 to 100.');
       if(!eligible(p.id,d)&&number>0)throw Error(p.abbr+' cannot contest '+d.name+'. Leave the grey cell empty.');
       if(eligible(p.id,d)){values[p.id]=+number.toFixed(8);sum+=number;filled=true;}
     });
     if(!filled)continue;
     if(sum>0&&Math.abs(sum-100)>.05)scaled++;
     updates[d.id]=values;
   }
   const count=Object.keys(updates).length;
   if(!count)throw Error('No percentages found. Enter 35 or 35% in an eligible cell.');
   return {updates,scaled,count};
 }
 return {workbook,read};
})();
