// United India just before Partition. The atlas never changes the current editor board.
(()=>{
'use strict';
function reconstruct47({areas,lines},extra=false){
  // Shared arcs. Deltas use tenths of a studio coordinate. Decode each seam once.
  const edges=lines.map(([a,b,encoded])=>{
    let i=0,x=0,y=0;const points=[];
    function read(){let n=0,k=0,t;do{t=encoded.charCodeAt(i++)-63;n|=(t&31)<<k;k+=5}while(t>=32);return (n>>>1)^-(n&1)}
    while(i<encoded.length){
      x+=read();y+=read();
      points.push(-(x*100000000000+y*1000));
    }
    return [a,b,points];
  });
  // Reassemble both views of each subdivision from the very same edges.
  return (extra?[2,3]:[1,2,3]).map(level=>{
    const info=[null],ids=new Map(),owners=areas.map((row,i)=>{
      if(!i||!row[level])return 0;
      const [province,district,sub,thana,number,matchName]=row;
      const key=[province,district,row[level]].join('|');
      if(!ids.has(key))ids.set(key,info.push({name:row[level],province,district,matchNames:[],sub:level>1?sub:'',number:level===3?number:'',level})-1);
      const id=ids.get(key);
      if(level===3&&row[6])info[id].estimatedParent=true;
      if(extra&&matchName&&!info[id].matchNames.includes(matchName))info[id].matchNames.push(matchName);
      return id;
    });
    const geo=build({A:owners},'D',edges);
    const inferred=extra&&level===2?build({A:owners.map((id,i)=>id&&areas[i][6]?id:0)},'D',edges):{};
    const partial=extra&&level===2?build({A:owners.map((id,i)=>id&&!areas[i][6]?id:0)},'D',edges):{};
    const near=info.map(()=>new Set);
    for(const [a,b] of edges){
      const l=owners[a],r=owners[b];
      if(l&&r&&l!==r){near[l].add(r);near[r].add(l)}
    }
    const result=info.slice(1).map((f,i)=>({...f,id:i+1,g:geo[i+1],inferred:inferred[i+1],matched:partial[i+1]}));
    for(const f of [...result].sort((a,b)=>near[b.id].size-near[a.id].size)){
      const taken=new Set([...near[f.id]].map(i=>result[i-1].color));
      f.color=0;while(taken.has(f.color))f.color++;
    }
    return result;
  });
}
$('history47').insertAdjacentHTML('beforebegin','<button id="india47open" type="button" aria-haspopup="dialog"><b>United India · 1947</b><span>Boundary map ↗</span></button>');
document.body.insertAdjacentHTML('beforeend',`<style>
#india47open{width:100%;display:flex;align-items:center;justify-content:space-between;gap:4px;background:#164f48;color:white;border-color:#164f48;padding:10px 11px;margin-top:7px}
#india47open:hover{background:#0c6459}#india47open span{font-size:12px;font-weight:500}
#india47{width:100vw;max-width:none;height:100dvh;max-height:none;inset:0;padding:0;margin:0;border:0;border-radius:0;background:#fafbf8;color:#173a3b;overflow:hidden;font:14px/1.4 "Segoe UI",Arial,sans-serif}
#india47[open]{display:grid;grid-template-rows:auto 1fr}
#india47 .a47top{display:flex;gap:12px;align-items:center;padding:12px 18px;background:#113f3c;color:white}
#india47 .a47top strong{font:600 23px/1.2 Georgia,serif}
#india47 .a47top small{display:block;color:#c6e1d7;letter-spacing:.03em}
#india47 .a47top button{background:#245851;color:white;border-color:#538078}
#india47 .a47top button:hover{background:#427568}
#india47 #a47svg{margin-left:auto;background:#fcf8eb;color:#164740}
#india47 .a47grid{display:grid;grid-template-columns:315px minmax(0,1fr);min-height:0}
#india47 .a47nav{background:white;overflow:auto;display:flex;flex-direction:column;border-right:1px solid #c0d6d3}
#india47 .a47controls{padding:15px;display:grid;gap:10px}
#india47 .a47tabs{display:flex;padding:3px;background:#ebf1ef;border-radius:9px}
#india47 .a47tabs button{flex:1;font-size:12px;background:none;padding:8px 5px;border:none;color:#335c57}
#india47 .a47tabs button[aria-pressed=true]{background:white;box-shadow:0 2px 6px #102c2e1a;color:#005d4e}
#india47 .a47line{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:13px}
#india47 .a47line label{display:flex;align-items:center;gap:4px}
#india47 input[type=checkbox]{accent-color:#096a60}
#india47 #a47region,#india47 #a47find{min-width:0;width:100%;color:#173a3b;background:#fff}
#india47 #a47status{font-size:12px;color:#576f71;min-height:34px}
#india47 #a47status b{color:#194a46}
#india47 .a47list{flex:1;overflow:auto;min-height:115px;border-block:1px solid #e0eae7}
#india47 .a47list button{border:0;border-radius:0;border-bottom:1px solid #edf1ee;display:block;text-align:left;width:100%;white-space:normal;padding:9px 16px;font-size:13px}
#india47 .a47list small{display:block;font-weight:400}
#india47 [aria-current=true]{background:#def1e8}
#india47 .a47sources{padding:12px 16px;font-size:12px;background:#f8faf6}
#india47 .a47sources summary{color:#145650;cursor:pointer;font-size:13px;font-weight:600}
#india47 .a47sources p{margin:8px 0}
#india47 .a47sources a{border:0;background:none;padding:0;font-size:12px;text-decoration:underline;display:inline;white-space:normal;color:#016b59}
#india47 .a47stage{position:relative;min-height:0;overflow:hidden;background:#eaf1ef}
#india47 #a47map{width:100%;height:100%;position:absolute;inset:0;touch-action:none;cursor:grab;user-select:none;display:block;background:transparent;max-width:none;max-height:none}
#india47 #a47map path[data-f]{cursor:pointer}
#india47 #a47map path[data-f]:hover{filter:brightness(.94)}
#india47 .a47zoom{display:flex;gap:4px;position:absolute;right:14px;bottom:15px}
#india47 .a47zoom button{width:38px;height:38px;font:600 20px/1 Arial;padding:0;box-shadow:0 2px 8px #14393313;color:#143933}
#india47 .a47zoom #a47fit{width:50px;font-size:13px}
#india47 .a47legend{position:absolute;pointer-events:none;left:15px;bottom:15px;max-width:calc(100% - 181px);padding:9px 12px;border:1px solid #d3e3df;background:#fffffff0;border-radius:9px;font-size:12px}
#india47 .a47legend i{display:inline-block;width:18px;border-top:2px solid #244540;vertical-align:middle;margin-right:4px}
#india47 #a47focus{position:absolute;left:15px;top:15px;background:#fffffff5;border-radius:9px;padding:10px 14px;box-shadow:0 3px 15px #1838291a;max-width:min(310px,calc(100% - 30px));font-size:13px}
#india47 #a47focus strong{display:block;font-size:16px}
#india47 #a47focus button{padding:5px 9px;font-size:12px;margin:7px 4px 0 0}
#india47 #a47focus input{padding:1px;vertical-align:middle;width:33px;height:27px}
#india47 #a47focus .a47x{float:right;margin:0 0 0 10px}
#india47 #a47estimate{display:flex;align-items:center;gap:6px;font-size:12px;color:#184f48}
#india47 #a47estimate[hidden]{display:none}
#india47 .a47sample{display:inline-block;height:12px;width:19px;vertical-align:-2px;border:1px solid #637f78;border-radius:2px;background:repeating-linear-gradient(-45deg,#e3eee8 0 4px,#90aaa0 4px 5.5px)}
#india47 .a47legend b{color:#184f48}
#india47 #a47map path[data-f]{stroke-linecap:round}
@media(max-width:760px){
#india47 .a47top{padding:8px 10px;gap:6px}
#india47 .a47top strong{font-size:17px}#india47 .a47top small{font-size:10px}
#india47 .a47top button{padding:7px 9px;font-size:12px}
#india47 .a47grid{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) min(38dvh,320px)}
#india47 .a47stage{grid-row:1}
#india47 .a47controls{gap:6px;grid-template-columns:repeat(2,minmax(0,1fr));padding:9px 12px}
#india47 .a47controls>*{grid-column:1/-1}
#india47 #a47region,#india47 #a47find{grid-column:auto;padding:6px 7px;font-size:13px;grid-row:2}
#india47 #a47estimate{padding:0;font-size:11px}#india47 #a47status{min-height:0;font-size:11px}
#india47 .a47list{min-height:54px}
#india47 .a47sources{padding:7px 12px}
#india47 .a47legend{font-size:10px;left:6px;bottom:6px;padding:5px 7px;max-width:calc(100% - 148px)}
#india47 .a47zoom{bottom:6px;right:6px}
#india47 .a47zoom button{width:34px;height:34px}
#india47 #a47focus{left:6px;top:6px;padding:6px 9px;max-width:calc(100% - 12px)}
}
</style>
<dialog id="india47" aria-labelledby="a47title">
<div class="a47top"><div><strong id="a47title">United India · 1947</strong><small>Before Partition · Reconstruction</small></div>
<button id="a47svg" disabled>Save SVG</button><button id="a47exit">Close</button></div>
<div class="a47grid">
<div class="a47nav">
<div class="a47controls">
<div class="a47tabs" role="group" aria-label="1947 boundary level"><button data-level="1">Districts</button><button data-level="2">Subdivisions</button><button data-level="3">Thanas</button></div>
<select id="a47region" aria-label="Map region"><option value="">United India</option><option>Bengal</option><option>Punjab</option><option>Sylhet</option></select>
<div class="a47line"><label><input type="checkbox" checked id="a47labels">Names</label><label><input type="checkbox" checked id="a47fill">Colour</label><button id="a47undo" style="font-size:12px;padding:4px 9px" disabled>Undo</button></div>
<label id="a47estimate" hidden><input type="checkbox" id="a47infer" checked><span class="a47sample"></span> Inferred areas</label>
<div id="a47status" role="status">Preparing the historical boundaries…</div>
<input id="a47find" type="search" placeholder="Find a district or state" aria-label="Find a historical area">
</div>
<div class="a47list" id="a47list" aria-label="Mapped areas"></div>
<details class="a47sources"><summary>Sources and coverage</summary>
<p>These are approximate outlines for the eve of Partition. Later districts and local areas are joined using historical names and administrative references. Some small states are grouped. Frontiers and enclaves are simplified. Foreign possessions are shown for context.</p>
<p>Colour shows a mapped area at the selected level. Grey marks areas with no match or outside the selected region. Counts beside region names show available areas. A dash means no coverage.</p>
<p>Police and revenue units can share a name and have different extents. The atlas keeps these two levels separate.</p>
<p>Records span years before and after 1947. They identify names and groupings. Surveyed limits for the eve of Partition remain uncertain. The subdivisions layer also includes tehsils, taluks and other local equivalents.</p>
<p><b>How to read the subdivisions</b></p>
<p>Solid colour shows approximate matches to historical names or listed administrative units. Hatching marks inferred parts of named subdivisions. Turn off “Inferred areas” to see the matches alone. On the thana map a dashed outline identifies a subdivision that includes estimates. Estimates never create new police areas.</p>
<p>Each reconstruction stays inside its mapped district or state. Where local units split, we group their later outlines using period lists and successor districts. For remaining gaps, we follow adjoining local boundaries towards a matched area in the same district, favouring connections inside a later district. Detached fragments use the closest available match in the same historical district.</p>
<p>If the atlas has no usable match or only one isolated name in a divided district, the remaining area stays grey. Some subdivisions have no usable outline. A mapped district can also include grouped princely states. Inferred lines may differ substantially from 1947.</p>
<p>Patna City is inferred from the eastern part of the later Patna Rural unit, using its 1941 area of 42 square miles. The western Bankipore and New Capital side is assigned to Sadar. The census lists two subdivisions in the Chittagong Hill Tracts, Sadar and Ramgarh.</p>
<p><b>Subdivision and taluk records</b><br>
<a href="https://censusindia.gov.in/nada/index.php/catalog/28411/download/31593/49044_1941_TAB.pdf#page=105" target="_blank" rel="noopener">Bengal, 1941 ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/28172/download/31354/44330_1951_COO.pdf#page=8" target="_blank" rel="noopener">Cooch Behar, 1951 ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32416/download/35597/20761_1941_TAB.pdf#page=98" target="_blank" rel="noopener">Bihar, 1941 ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32515/download/35696/22421_1941_UNI.pdf#page=85" target="_blank" rel="noopener">United Provinces, 1941 ↗</a> ·
<a href="https://cjp.org.in/wp-content/uploads/2020/08/ADMINISTRATIVE-REPORT-1951-CENSUS.pdf#page=44" target="_blank" rel="noopener">Assam, 1951 ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/30470/download/33651/24040_1961_GPET.pdf#page=68" target="_blank" rel="noopener">Tripura changes ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/31354/download/34535/49290_1941_REP.pdf#page=36" target="_blank" rel="noopener">Mysore, 1941 ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32640" target="_blank" rel="noopener">Cochin, 1941 ↗</a> ·
<a href="https://odisharevenuelaws.com/wp-content/uploads/2026/11/census-of-india-1931-vol-xiv-madras-part-i-report.pdf#page=61" target="_blank" rel="noopener">Madras taluk index ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32604" target="_blank" rel="noopener">Tanjore, 1941 ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/28148/download/31330/22985_1961_CEN.pdf#page=24" target="_blank" rel="noopener">Kashmir changes ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/29545/download/32726/22685_1961_PAN.pdf#page=60" target="_blank" rel="noopener">Panna ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/29245/download/32426/46455_1961_GWA.pdf#page=49" target="_blank" rel="noopener">Gwalior ↗</a></p>
<p><b>Provincial records</b><br>
<a href="https://dspace.gipe.ac.in/xmlui/bitstream/handle/10973/39651/GIPE-020554.pdf?isAllowed=y&amp;sequence=3#page=160" target="_blank" rel="noopener">Constituency schedules and police-station lists ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32416" target="_blank" rel="noopener">Bihar ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32418" target="_blank" rel="noopener">Assam ↗</a> ·
<a href="https://delhipolice.gov.in/history/doc/Citizen_Charter.pdf" target="_blank" rel="noopener">Delhi Police ↗</a></p>
<p><b>Princely states and agencies</b><br>
<a href="https://censusindia.gov.in/nada/index.php/catalog/28344" target="_blank" rel="noopener">Mysore ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/31967" target="_blank" rel="noopener">Baroda ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/32563" target="_blank" rel="noopener">Travancore ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/31017" target="_blank" rel="noopener">Jammu and Kashmir ↗</a> ·
<a href="https://ir.nbu.ac.in/server/api/core/bitstreams/a396af69-2d72-4dba-92d4-5916ba456179/content#page=20" target="_blank" rel="noopener">Cooch Behar ↗</a> ·
<a href="https://sundargarh.odisha.gov.in/sites/default/files/2023-07/2018051651.pdf#page=383" target="_blank" rel="noopener">Bonai ↗</a> ·
<a href="https://magazines.odisha.gov.in/Orissareview/2015/Apr/engpdf/april-or-2015.pdf#page=49" target="_blank" rel="noopener">Mayurbhanj ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/28235" target="_blank" rel="noopener">Rajasthan ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/29258" target="_blank" rel="noopener">Guna ↗</a> ·
<a href="https://censusindia.gov.in/nada/index.php/catalog/30754" target="_blank" rel="noopener">Hyderabad region ↗</a></p>
<p><a href="https://commons.wikimedia.org/wiki/File:1947_India_showing_Provinces,_States_and_Districts_by_Survey_of_India.jpg" target="_blank" rel="noopener">Survey of India · 1947 comparison sheet ↗</a> includes the later Partition line.</p>
<p><a href="bengal-1947.html?view=thana" target="_blank" rel="noopener">Bengal historical sheets ↗</a> · <a href="https://upload.wikimedia.org/wikipedia/commons/f/f6/Bengal_In_Maps_by_S._P._Chatterjee_%281949%29.pdf#page=16" target="_blank" rel="noopener">Chatterjee, Bengal in Maps (1949) ↗</a> · Map 3 and the thana index. Post-Partition entries are regrouped across the border.</p>
<p><a href="https://censusindia.gov.in/nada/index.php/catalog/31663" target="_blank" rel="noopener">Punjab Census, 1941 ↗</a> · <a href="https://commons.wikimedia.org/wiki/File:Punjab_and_adjacent_areas_Distribution_of_Largest_communities_1941_-_DPLA_-_afb4743f27390e3abbbda643ebaa86f3.jpg" target="_blank" rel="noopener">Punjab tehsil sheet ↗</a> · <a href="https://statelesshistories.org/assets/uploads/documents/Radcliffe-Report_of_the_Punjab_Boundary_Commission-1947.pdf" target="_blank" rel="noopener">Boundary Commission report ↗</a></p>
<p>Geography from the Indian Map Studio district and local meshes. Historical correspondence adapted from <a href="https://github.com/kmlawson/playground-india-language/blob/96ae2ccc6f54f929bd8913c63edd52966510a26a/docs/regional.md" target="_blank" rel="noopener">district crosswalks ↗</a>. This map is for historical comparison.</p>
</details></div>
<div class="a47stage">
<svg xmlns="http://www.w3.org/2000/svg" id="a47map" role="img" aria-label="United India before Partition, reconstructed boundaries" fill-rule="evenodd" preserveAspectRatio="xMidYMid meet"><title>United India before Partition · 1947</title><desc>Approximate reconstruction from later administrative outlines. Coverage varies. Indian Map Studio.</desc><defs><pattern id="a47pattern" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="#254841" stroke-opacity=".39" stroke-width="1.25" fill="none"/></pattern></defs><g id="a47areas"></g><g id="a47names" pointer-events="none"></g></svg>
<div id="a47focus" hidden></div>
<div class="a47legend" id="a47legend">Preparing map…</div>
<div class="a47zoom"><button id="a47minus" aria-label="Zoom out">−</button><button id="a47plus" aria-label="Zoom in">+</button><button id="a47fit">Fit</button></div>
</div></div></dialog>`);
const modal=$('india47'),map=$('a47map'),field=$('a47find'),region=$('a47region'),focus=$('a47focus');
const buttons=[...modal.querySelectorAll('[data-level]')],names=['','Districts','Subdivisions','Thanas'];
const palette=['#a4d1bd','#f4d59b','#b8cfdc','#e3b8ab','#cec4db','#b9c888'];
const view47=query.get('view');
let level=view47==='thana'?3:['subdivision','tehsil'].includes(view47)?2:1;
let layers,pending,selected,frame=[4200,3800,9300],drag,highlight,edits=[];
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
// Keep districts with identical names in different provinces separate.
const districtKey=f=>f.province+'|'+f.district;
const matches=(f,r)=>!r||districtKey(f)===r||f.province===r;
const visible=()=>layers[level-1].filter(f=>active(f)&&matches(f,region.value));
const keyedSelect=(name,value)=>'<option value="'+esc(value)+'">'+esc(name)+'</option>';
function regions(request){
 const groups=new Map(),units=layers[0].slice().sort((a,b)=>a.name.localeCompare(b.name));
 for(const f of units){
   if(!groups.has(f.province))groups.set(f.province,[]);
   groups.get(f.province).push(f);
 }
 const provinces=[...groups.keys()].sort((a,b)=>a.localeCompare(b));
 let html=keyedSelect('United India','')+'<optgroup label="Provinces, states and agencies">';
 for(const p of provinces)html+=keyedSelect(p,p);
 html+='</optgroup>';
 for(const p of provinces){
   const rows=groups.get(p);
   if(rows.length===1&&rows[0].name===p)continue;
   html+='<optgroup label="'+esc(p)+'">';
   for(const f of rows)html+=keyedSelect(f.name,districtKey(f));
   html+='</optgroup>';
 }
 region.innerHTML=html;
 const search=norm(request),equal=s=>norm(s)===search;
 const match=provinces.find(equal)||units.find(f=>equal(districtKey(f)))||units.find(f=>equal(f.name)||equal(f.name.replace(/ State$/,'')));
 region.value=typeof match==='string'?match:match?districtKey(match):'';
}
function counts(){
 const counts=new Map();
 for(const f of layers[level-1]){
   if(!active(f))continue;
   for(const k of ['',f.province,districtKey(f)])counts.set(k,(counts.get(k)||0)+1);
 }
 for(const option of region.options){
   option.dataset.title??=option.textContent;
   if(!option.value)continue;
   const n=counts.get(option.value);
   option.textContent=option.dataset.title+(level===1?'':n?' · '+n:' · —');
 }
}
const estimate=$('a47infer');
estimate.checked=query.get('inferred')!=='0';
const active=f=>!f.inferred||estimate.checked||!!f.matched;
function switchCoverage(){
 for(const f of layers[1])if(f.inferred){
   f.g=estimate.checked?f.extent:f.matched;
   f.pos=estimate.checked?f.center:f.anchor;
 }
}
function hatch(){
 const p=$('a47pattern');
 if(p)p.setAttribute('patternTransform','scale('+unit()+')');
}
estimate.onchange=()=>{
 if(!layers)return;
 const prior=selected,q=field.value;
 switchCoverage();draw();
 field.value=q;list();
 if(prior&&active(prior))choose(prior)
};
const showHatch=()=>level===2&&estimate.checked&&visible().some(f=>f.inferred);
const greyKey=()=>level===2&&!estimate.checked?'Grey = outside matched areas':region.value?'Grey = unmatched or outside selection':'Grey = no match';
const coverage=f=>f.inferred&&estimate.checked?(f.matched?'Approximate · hatched parts inferred':'Inferred extent'):f.extra?'Approximate · historical name match':'Approximate reconstruction';
const caption=f=>[f.level===3&&f.sub&&(f.estimatedParent?(estimate.checked?f.sub+' (inferred)':''):f.sub),f.level>1&&f.district,f.province].filter(Boolean).join(' · ');
const places={calcutta:'kolkata',dacca:'dhaka',tippera:'comilla cumilla',jessore:'jashore',burdwan:'bardhaman',chittagong:'chattogram',bakarganj:'barisal barishal',mymensingh:'mymensing',lyallpur:'faisalabad',bombaycity:'mumbai',madras:'chennai',poona:'pune',jullundur:'jalandhar',ferozepore:'firozpur',benares:'varanasi',cawnpore:'kanpur',allahabad:'prayagraj',simla:'shimla',kasur:'patti',gurdaspur:'shakargarh',lahore:'patti',nadia:'kushtia chuadanga meherpur',jalpaiguri:'panchagarh',dinajpur:'balurghat',sylhet:'karimganj'};
function list(){
 if(!layers)return;
 const q=norm(field.value),all=visible(),rows=all.filter(f=>!q||norm(f.name+' '+caption(f)+' '+f.matchNames.join(' ')+' '+(places[norm(f.name)]||'')).includes(q));
 rows.sort((a,b)=>Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))||a.name.localeCompare(b.name)||a.district.localeCompare(b.district));
 $('a47list').innerHTML=rows.map(f=>'<button data-item="'+f.id+'" aria-current="'+(selected===f)+'">'+esc(f.name)+'<small>'+esc(caption(f))+(level===2&&estimate.checked&&f.inferred?(f.matched?' · Partly inferred':' · Inferred'):'')+'</small></button>').join('')||'<p style="padding:14px">'+(all.length?'No matching areas.':'No matched outlines here. Select a region with a count or switch levels.')+'</p>';
 $('a47list').scrollTop=0;
 $('a47status').innerHTML='<b>'+rows.length+' '+['','districts, states and groups','subdivisions, tehsils and taluks','thana areas'][level]+'</b> · '+(level===1?'Approximate boundaries. Select an area to colour it.':!all.length?'No matches at this level.':level===2&&!estimate.checked?'Matched areas only.':level===2&&rows.some(f=>f.inferred)?rows.filter(f=>f.inferred).length+' include estimates.':'Approximate outlines. Grey shows gaps.');
}
const unit=()=>frame[2]/Math.max(1,map.clientWidth);
function labels(){
 if(!layers)return;
 const target=$('a47names');
 if(!$('a47labels').checked){target.replaceChildren();return}
 const [x,y,w]=frame,u=unit(),h=map.clientHeight*u,used=[],out=[];
 for(const f of (level===1?layers[0].slice():visible()).sort((a,b)=>b.pos[2]-a.pos[2])){
   const [a,b,d]=f.pos,px=d/u,sz=Math.min(16,Math.max(10,Math.min(px*.52,px*5.6/f.name.length))),width=f.name.length*sz*.55;
   if(a<x-w/2||a>x+w/2||b<y-h/2||b>y+h/2||px<6||width>px*3.2)continue;
   const left=(a-x)/u-width/2,top=(b-y)/u-sz*.65;
   if(used.some(([l,t,r,k])=>l<left+width+4&&r>left-4&&t<top+sz*1.35&&k>top))continue;
   used.push([left,top,left+width,top+sz*1.35]);
   out.push('<text x="'+a+'" y="'+b+'" font-size="'+(sz*u).toFixed(2)+'">'+esc(f.name)+'</text>');
 }
 target.innerHTML='<g font-family="Segoe UI,Arial,sans-serif" font-weight="600" text-anchor="middle" dominant-baseline="central" stroke="#fffff5" stroke-opacity=".85" stroke-width="'+(2.3*u).toFixed(2)+'" stroke-linejoin="round" paint-order="stroke" fill="#143e3d">'+out.join('')+'</g>';
}
let repaint;
function move(){
 hatch();
 const [x,y,w]=frame,h=map.clientHeight*unit();
 map.setAttribute('viewBox',[x-w/2,y-h/2,w,h].join(' '));
 cancelAnimationFrame(repaint);repaint=requestAnimationFrame(labels);
}
function fit(group){
 if(!layers||!group.length||!map.clientWidth)return;
 const bounds=k=>group.map(f=>f.g[k]),x0=Math.min(...bounds('x0')),x1=Math.max(...bounds('x1')),y0=Math.min(...bounds('y0')),y1=Math.max(...bounds('y1'));
 const ratio=map.clientWidth/Math.max(1,map.clientHeight),w=Math.max(24,x1-x0,(y1-y0)*ratio)*(group.length===1?1.58:1.11);
 frame=[(x0+x1)/2,(y0+y1)/2+w/ratio*(group.length===1?-.085:.02),w];move();
}
function resetView(){if(layers)fit(layers[0].filter(f=>matches(f,region.value)))}
function zoom(k,a=0,b=0){
 const u=unit();frame[2]=Math.max(18,Math.min(54000,frame[2]*k));frame[0]+=a*(u-unit());frame[1]+=b*(u-unit());move();
}
function paint(f){return f.custom||($('a47fill').checked?palette[f.color%palette.length]:'#fffdf5')}
function clear(){
 if(highlight)highlight.remove();
 highlight=selected=null;focus.hidden=true;
 $('a47list').querySelector('[aria-current=true]')?.setAttribute('aria-current','false');
}
function stroke(f){
 return '<path d="'+f.g.path+'" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
}
function draw(){
 if(!layers)return;
 clear();counts();field.value='';
 field.placeholder=['','Find a district or state','Find a subdivision or tehsil','Find a thana'][level];
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===level)));
 let html='';
 $('a47estimate').hidden=level===1;
 if(level>1)html+='<g fill="#d9e0dd" stroke="none">'+layers[0].map(f=>stroke(f)+'/>').join('')+'</g>';
 const features=level===1?layers[0]:visible();
 const clips=new Map();
 if(level>1){
   for(const f of layers[0])if(matches(f,region.value))clips.set(districtKey(f),f);
   html+='<defs>'+[...clips.values()].map(d=>'<clipPath id="a47d'+d.id+'"><path clip-rule="evenodd" d="'+d.g.path+'"/></clipPath>').join('')+'</defs>';
 }
 const boundary=f=>stroke(f)+(f.level>1?' clip-path="url(#a47d'+clips.get(districtKey(f)).id+')"':'');
 html+='<g stroke="#375853" stroke-width="'+(level===1?1:level===2?.89:.58)+'">'+features.map(f=>boundary(f)+' data-f="'+f.id+'" fill="'+paint(f)+'"><title>'+esc(f.name+' · '+caption(f)+' · '+coverage(f))+'</title></path>').join('')+'</g>';
 if(showHatch()){
   html+='<g fill="url(#a47pattern)" stroke="none" pointer-events="none">'+features.filter(f=>f.inferred).map(f=>stroke({g:f.inferred})+' clip-path="url(#a47d'+clips.get(districtKey(f)).id+')"/>').join('')+'</g>';
 }
 if(level===3){
   const overlay=layers[1].filter(f=>active(f)&&matches(f,region.value));
   html+='<g pointer-events="none" fill="none" stroke="#244c49" stroke-width="1.25">'+overlay.map(f=>boundary(f)+(estimate.checked&&f.inferred?' stroke-dasharray="5 2"':'')+'/>').join('')+'</g>';
 }
 if(level>1)html+='<g pointer-events="none" fill="none" stroke="#183938" stroke-width="1.6">'+layers[0].map(f=>stroke(f)+'/>').join('')+'</g>';
 $('a47areas').innerHTML=html;
 const note=showHatch()?'<br><span class="a47sample"></span> Hatched areas are inferred':level===3&&estimate.checked&&layers[1].some(f=>f.inferred&&matches(f,region.value))?'<br>Dashed subdivisions include estimates':'';
 $('a47legend').innerHTML='<i></i> Districts &amp; states'+(level>1?' · '+(level===2?'Subdivisions / tehsils':'Subdivisions · Thanas')+note+'<br>Approximate · '+greyKey():'<br>Approximate boundaries · 1947');
 list();move();
}
function choose(f,center=false){
 clear();selected=f;
 const path=map.querySelector('[data-f="'+f.id+'"]');
 highlight=path.cloneNode(false);highlight.removeAttribute('data-f');
 highlight.setAttribute('stroke','#073f36');highlight.setAttribute('stroke-width','2.4');highlight.setAttribute('fill','none');highlight.setAttribute('pointer-events','none');
 $('a47areas').append(highlight);
 $('a47list').querySelector('[data-item="'+f.id+'"]')?.setAttribute('aria-current','true');
 const children=layers[level]?.some(v=>active(v)&&districtKey(v)===districtKey(f)&&(level===1||v.sub===f.name&&(!v.estimatedParent||estimate.checked)));
 const nextLevel=children?level+1:level===1&&layers[2].some(v=>districtKey(v)===districtKey(f))?3:0;
 focus.hidden=false;
 focus.innerHTML='<button class="a47x" aria-label="Clear selection">×</button><strong>'+esc(f.name)+'</strong>'+esc(caption(f))+(f.number?' · Map 3, no. '+esc(f.number):'')+'<small style="display:block">'+coverage(f)+'</small><div><input type="color" aria-label="Area colour" value="'+paint(f)+'"> <button id="a47center">Zoom here</button>'+(nextLevel?'<button id="a47next">'+names[nextLevel]+' →</button>':'')+'</div>';
 focus.querySelector('.a47x').onclick=clear;
 $('a47center').onclick=()=>fit([f]);
 if(nextLevel)$('a47next').onclick=()=>{
   level=nextLevel;
   const d=districtKey(f);
   if([...region.options].some(o=>o.value===d))region.value=d;
   else region.value=f.province;
   draw();fit([f]);
   if(f.level===2){field.value=f.name;list()}
 };
 const swatch=focus.querySelector('input');let old=f.custom;
 swatch.oninput=()=>{f.custom=swatch.value;path.setAttribute('fill',paint(f))};
 swatch.onchange=()=>{edits.push([f,old]);old=f.custom;$('a47undo').disabled=false};
 if(center)fit([f]);
}
function selectRegion(){
 if(!layers)return;
 
 draw();resetView();
}
buttons.forEach(btn=>btn.onclick=()=>{
 if(!layers)return;
 let prior=selected;level=+btn.dataset.level;
 if(!visible().length){draw();resetView();return}
 draw();
 if(prior&&visible().some(f=>f.district===prior.district&&f.province===prior.province)){
   fit(layers[0].filter(f=>f.district===prior.district&&f.province===prior.province));
 }else resetView();
});
region.onchange=selectRegion;
field.oninput=list;
field.onkeydown=e=>{if(e.key==='Enter')$('a47list').querySelector('button')?.click()};
$('a47list').onclick=e=>{const item=e.target.closest('[data-item]');if(item)choose(layers[level-1][+item.dataset.item-1],true)};
$('a47labels').onchange=labels;
$('a47fill').onchange=()=>{if(layers)for(let p of map.querySelectorAll('[data-f]'))p.setAttribute('fill',paint(layers[level-1][+p.dataset.f-1]))};
$('a47undo').onclick=()=>{let [f,c]=edits.pop();f.custom=c;$('a47undo').disabled=!edits.length;draw()};
$('a47fit').onclick=()=>{clear();resetView()};
$('a47minus').onclick=()=>zoom(1.48);$('a47plus').onclick=()=>zoom(1/1.48);
map.onwheel=e=>{e.preventDefault();let b=map.getBoundingClientRect();zoom(Math.exp(Math.max(-.45,Math.min(.45,e.deltaY*.0015))),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
map.onpointerdown=e=>{if(e.button||drag)return;map.setPointerCapture(e.pointerId);drag={key:e.pointerId,x:e.clientX,y:e.clientY,f:e.target.dataset.f,cx:frame[0],cy:frame[1]}};
map.onpointermove=e=>{if(!drag||drag.key!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;frame[0]=drag.cx-dx*unit();frame[1]=drag.cy-dy*unit();move()};
map.onpointerup=e=>{if(drag?.key!==e.pointerId)return;if(!drag.moved){if(drag.f)choose(layers[level-1][drag.f-1]);else clear()}drag=null};
map.onpointercancel=map.onlostpointercapture=()=>{drag=null};
new ResizeObserver(()=>{if(modal.open&&layers)resetView()}).observe(map);
$('a47svg').onclick=()=>membership.deliver(()=>{
 labels();
 const copy=map.cloneNode(true);
 if(highlight)copy.querySelector('#a47areas').lastElementChild.remove();
 copy.removeAttribute('id');
 const w=map.clientWidth,h=map.clientHeight;
 copy.setAttribute('width',w);copy.setAttribute('height',h);
 const svgns='http://www.w3.org/2000/svg';
 const footer=document.createElementNS(svgns,'text');
 footer.setAttribute('x',frame[0]-frame[2]/2+12*unit());footer.setAttribute('y',frame[1]+h*unit()/2-13*unit());
 footer.setAttribute('font-family','Arial,sans-serif');footer.setAttribute('font-size',Math.min(12,w/(region.value&&level>1?41:34))*unit());footer.setAttribute('fill','#234741');footer.setAttribute('paint-order','stroke');footer.setAttribute('stroke','white');footer.setAttribute('stroke-width',3*unit());
 const mark=showHatch()?' · Hatching = inferred':level===3&&estimate.checked&&layers[1].some(f=>f.inferred&&matches(f,region.value))?' · Dashed = partly inferred':'';
 footer.textContent='1947 · '+names[level]+' · Approximate'+mark+(level>1?' · '+greyKey():'');
 footer.setAttribute('font-size',Math.min(12,(w-22)/(footer.textContent.length*.53))*unit());copy.append(footer);
 const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='United-India-1947-'+names[level]+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
});
async function open(){
 if(!modal.open)modal.showModal();
 if(layers){move();return}
 if(pending)return;
 pending=true;
 try{
  const readLayer=async path=>{
    const response=await fetch(path);
    if(!response.ok)throw Error('Boundary data unavailable');
    return response.json();
  };
  const [data,...parts]=await Promise.all([
    readLayer('india-1947.json?v=1'),
    ...[1,2,3].map(i=>readLayer('india-1947-divisions-'+i+'.json?v=1'))
  ]);
  const replaced=new Set(parts.flatMap(p=>p.areas.slice(1).map(row=>row[0]+'|'+row[1])));
  const complete=[[],[],[]];
  function mount(set,labels,index,extra){
    set.forEach((rows,i)=>{
      if(rows.length!==labels[i].length)throw Error('Boundary index mismatch');
      rows.forEach((f,j)=>{
        if(!extra&&i&&replaced.has(districtKey(f)))return;
        const dest=complete[i+index],points=labels[i][j];
        f.pos=points.slice(0,3);f.extra=extra;f.id=dest.length+1;
        if(f.inferred){
          f.extent=f.g;f.center=f.pos;
          f.anchor=points.length===6?points.slice(3):null;
        }
        dest.push(f);
      });
    });
  }
  mount(reconstruct47(data),data.labels,0,false);
  for(const part of parts)mount(reconstruct47(part,true),part.labels,1,true);
  layers=complete;
  switchCoverage();
  regions(query.get('region')||'');
  $('a47svg').disabled=false;
  selectRegion();
 }catch(error){
  layers=null;console.error(error);
  $('a47status').innerHTML='Boundary data could not load. <button id="a47retry">Retry</button>';
  $('a47legend').textContent='Map unavailable';$('a47retry').onclick=open;
 }finally{pending=false}
}
$('a47exit').onclick=()=>modal.close();
$('india47open').onclick=open;
const picker=$('scenario'),existing=picker.onchange;
picker.add(new Option('United India · 1947 boundaries','HISTORY47'));
picker.onchange=function(e){
 if(this.value!=='HISTORY47')return existing.call(this,e);
 this.value=m.referenceLayout==='extended'?'EH':'HF';open();
};
if(['1947','1931'].includes(query.get('preset'))||query.get('history')==='india1947')open();
})();
