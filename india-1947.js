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
#india47 .a47tabs{display:grid;grid-template-columns:1fr 1fr;gap:2px}
#india47 .a47tabs button{min-width:0;padding:7px 2px}
#india47 #a47form,#india47 #a47make,#india47 #a47apply{background:#086653;color:white;border-color:#086653}
#india47 .a47line>select,#india47 .a47line>input:not([type=color]){flex:1;min-width:0;width:0}
#india47 .a47line>button,#india47 .a47line>select{font-size:12px;padding:7px 9px}
#india47 .a47line>input[type=color]{padding:2px;width:35px}
#india47 #a47draft{border-radius:9px;background:#edf6ef;border:1px solid #cadfd7;padding:9px;display:grid;gap:6px}
#india47 #a47draft[hidden],#india47 #a47borders[hidden],#india47 #a47form[hidden]{display:none}
#india47 #a47draft small{font-size:12px;line-height:1.35}
#india47 #a47focus{min-width:min(252px,94%);max-height:calc(100% - 24px);overflow:auto}
#india47 #a47focus input:not([type=color]){width:100%;height:32px;padding:5px 7px;margin:5px 0 0;font-size:14px}
#india47 #a47focus .a47info{display:block;font-size:11px;margin:3px 0;max-width:252px;overflow-wrap:anywhere}
#india47 #a47focus .a47info a{color:#106354;text-decoration:underline}
#india47 .a47list button[aria-pressed=true]{background:#d0eee0;box-shadow:inset 4px 0 #0a6959}
#india47 #a47status{min-height:0;line-height:1.35}
#india47 .a47legend{max-height:25%;overflow:hidden;overflow-wrap:anywhere}
#india47 .a47drafts{display:flex;gap:4px;flex-wrap:wrap;margin-top:7px}
#india47 .a47drafts button{flex:1;padding:5px;font-size:12px}
#india47 .a47controls{gap:7px;grid-template-columns:minmax(0,1fr)}
#india47 .a47list button{overflow-wrap:anywhere}
@media(max-width:760px){
 #india47 .a47controls{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
 #india47 .a47tabs{grid-template-columns:repeat(4,minmax(0,1fr))}
 #india47 .a47tabs button{white-space:normal;line-height:1.15;font-size:11px}
 #india47 #a47focus{max-height:calc(100% - 14px)}
 #india47 .a47grid{grid-template-rows:minmax(0,1fr) min(44dvh,370px)}
}

#india47 .a47line[hidden],#india47 #a47draft [hidden]{display:none!important}
#india47 .a47record{padding:9px 14px;background:#f4f6f5;border-top:1px solid #dae3de;font-size:12px;line-height:1.4}
#india47 .a47record a{color:#086451;text-decoration:underline}
#india47 .a47record strong{display:block}
</style>
<dialog id="india47" aria-labelledby="a47title">
<div class="a47top"><div><strong id="a47title">United India · 1947</strong><small>Before Partition · Reconstruction</small></div>
<button id="a47svg" disabled>Save SVG</button><button id="a47exit">Close</button></div>
<div class="a47grid">
<div class="a47nav">
<div class="a47controls">
<div class="a47tabs" role="group" aria-label="1947 boundary level"><button data-level="0">Provinces / states</button><button data-level="1">Districts</button><button data-level="2">Subdivisions / taluks</button><button data-level="3">Thanas</button></div>
<div class="a47line">
<select id="a47style" aria-label="Map style"><option value="political">Political map</option><option value="category">Category map</option><option value="number">Data map</option></select>
<button id="a47form" disabled>+ Form state</button></div>
<div id="a47draft" hidden>
<small id="a47picked" role="status"></small>
<div class="a47line"><input id="a47new" maxlength="72" placeholder="New state name" aria-label="New state name"><input id="a47tint" type="color" value="#70ba99" aria-label="New state colour"></div>
<div class="a47line"><input id="a47metric" type="text" maxlength="50" placeholder="Category" aria-label="New state category or value"></div>
<div class="a47line"><button id="a47cancel">Cancel</button><button id="a47make">Create state</button></div>
</div>
<div class="a47line" id="a47borders"><label><input id="a47outlines" type="checkbox" checked>1947 province &amp; state borders</label></div>
<select id="a47region" aria-label="Map region"><option value="">United India</option><option>Bengal</option><option>Punjab</option><option>Sylhet</option></select>
<div class="a47line"><label><input type="checkbox" checked id="a47labels">Names</label><label><input type="checkbox" checked id="a47fill">Colour</label><button id="a47undo" style="font-size:12px;padding:4px 9px" disabled>Undo</button></div>
<label id="a47estimate" hidden><input type="checkbox" id="a47infer" checked><span class="a47sample"></span> Inferred areas</label>
<div id="a47status" role="status">Preparing the historical boundaries…</div>
<input id="a47find" type="search" placeholder="Find a district or state" aria-label="Find a historical area">
</div>
<div class="a47list" id="a47list" aria-label="Mapped areas"></div>
<details class="a47sources"><summary>Save &amp; restore map</summary><div class="a47drafts"><button id="a47save">Save locally</button><button id="a47load">Restore</button><button id="a47reset" disabled>Reset edits</button></div><small id="a47feedback" role="status">One saved map per browser. Saving replaces the previous copy.</small></details>
<details class="a47sources"><summary>Sources and coverage</summary>
<p>These are approximate outlines for the eve of Partition. Later districts and local areas are joined using historical names and administrative references. Some small states are grouped. Frontiers and enclaves are simplified. Foreign possessions are shown for context.</p>
<p><b>Provinces and states</b><br>Districts are joined along shared borders, with one outline per mapped province or state. Some small states remain grouped and some frontier areas are shown separately. The 1947 borders switch retains the original outlines on a custom map.</p>
<p><b>Additional local records</b><br>Open an added area to see its reference. The latest additions use historical station lists and administrative names matched to later local outlines. Earlier gazetteers and later records can differ from 1947. French communes are represented by same-name taluks. Sikkim uses the 1949 East and West tahsils. Dhenkanal uses January 1948 successor units. Both are hatched. Calcutta uses reconstructed wards with matching station names as proxies. Ward and police jurisdiction boundaries can differ. In Goa, Chamba, Sirmoor, Surguja, Sarangarh, Kurram and Khairpur, unassigned areas touching a match are estimated from the nearest connected matches inside that district. Unmatched police territory stays grey. Western Nimar is joined with Indore on this layer using the record of Holkar parganas. The district directory retains the original group key. Some city, island and frontier entries had different forms of administration. Historical coverage is incomplete.</p>
<div id="a47cites"></div>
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
<p>Geography from the Geostrat Map Studio district and local meshes. Historical correspondence adapted from <a href="https://github.com/kmlawson/playground-india-language/blob/96ae2ccc6f54f929bd8913c63edd52966510a26a/docs/regional.md" target="_blank" rel="noopener">district crosswalks ↗</a>. This map is for historical comparison.</p>
</details></div>
<div class="a47stage">
<svg xmlns="http://www.w3.org/2000/svg" id="a47map" role="img" aria-label="United India before Partition, reconstructed boundaries" fill-rule="evenodd" preserveAspectRatio="xMidYMid meet"><title>United India before Partition · 1947</title><desc>Approximate reconstruction from later administrative outlines. Coverage varies. Geostrat Map Studio.</desc><defs><pattern id="a47pattern" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="#254841" stroke-opacity=".39" stroke-width="1.25" fill="none"/></pattern></defs><g id="a47areas"></g><g id="a47names" pointer-events="none"></g></svg>
<div id="a47focus" hidden></div>
<div class="a47legend" id="a47legend">Preparing map…</div>
<div class="a47zoom"><button id="a47minus" aria-label="Zoom out">−</button><button id="a47plus" aria-label="Zoom in">+</button><button id="a47fit">Fit</button></div>
</div></div></dialog>`);
const modal=$('india47'),map=$('a47map'),field=$('a47find'),region=$('a47region'),focus=$('a47focus');
const buttons=[...modal.querySelectorAll('[data-level]')],names=['Provinces and states','Districts','Subdivisions','Thanas'];
const palette=['#a4d1bd','#f4d59b','#b8cfdc','#e3b8ab','#cec4db','#b9c888'];
const view47=query.get('view');
let level=view47==='thana'?3:['subdivision','tehsil','taluk'].includes(view47)?2:['province','provinces','state','states'].includes(view47)?0:1;
let layers,pending,selected,frame=[4200,3800,9300],drag,highlight,edits=[];
const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
// Keep districts with identical names in different provinces separate.
const districtKey=f=>f.province+'|'+f.district;
const stateCenters={"Madras":[4135.55,5556.55,278.24],"Mysore State":[3547.07,5844.44,192.1],"Travancore":[3706.44,6878.25,96.05],"Cochin":[3625.14,6684.91,64.35],"Pudukkottai":[4153.57,6615.74,55.22],"French India":[4358.13,6493.4,9.54],"Coorg":[3455.92,6159.29,46.32],"Hyderabad State":[3999.4,4836.97,388.18],"Bombay":[3084.13,4718.59,227.34],"Central Provinces and Berar":[4134.93,3987.16,368.18],"Bastar":[4674.28,4596.71,150.34],"Orissa":[5324.69,4404.38,152.74],"Kanker":[4631.13,4285.12,60.44],"Khairagarh":[4606.93,3947.58,43.99],"Nandgaon":[4560.1,4068.75,49.57],"Barwani":[3297.15,3875.33,56.42],"Dangs":[3010.26,4124.57,40.4],"Rajpipla":[2995.89,3881.7,41.1],"Bhavnagar":[2628.42,3930.8,71.46],"Portuguese India":[3094.09,5417.04,42.94],"Baroda State":[2689.4,3426.12,67],"Kolhapur":[3100.28,5116.88,50.27],"Sangli":[3208.2,5010.42,65.02],"Junagadh":[2299.77,4019.67,77.29],"Porbandar":[2162.38,3934.74,30.78],"Cutch":[2080.52,3475.14,167.31],"Marwar":[2881.13,2813.84,225.83],"Morvi":[2382.12,3631.7,60.7],"Nawanagar":[2222.93,3785.62,64.62],"Rajkot":[2388.67,3823.05,59.68],"Wadhwan and neighbouring states":[2557.45,3659.8,83.52],"Idar":[2894.42,3468.25,70.63],"Rewa Kantha states":[3021.63,3539.56,38.63],"Chhota Udaipur":[3051.75,3804.93,47.15],"Ali-Rajpur":[3149.2,3792.36,39.94],"Dhar":[3332.9,3722.99,83.56],"Jhabua":[3234.27,3611.39,49.2],"Ratlam":[3284.69,3509.47,45.41],"Banswara":[3144.86,3493.58,55.4],"Dungarpur":[3050.67,3427.96,52.03],"Mewar":[3122.17,3126.67,139.79],"Partabgarh":[3230.52,3351.17,51.17],"Gwalior State":[3886.51,2910.5,127.12],"Palanpur":[2583.19,3288.53,79.2],"Sirohi":[2813.55,3186.96,65.36],"Ajmer-Merwara":[3265.43,2787.74,62.68],"Jaipur":[3386.25,2443.56,121.59],"Bikaner":[3056.41,2253.02,231.16],"Jaisalmer":[2366.73,2637.95,168.81],"Jammu and Kashmir State":[3465.8,806.31,376.95],"Punjab":[2831.67,1512.9,373.51],"Faridkot":[3250.4,1762.02,27.97],"Kapurthala":[3368.9,1598.16,27.52],"Patiala":[3354.92,1881.03,68.03],"Jind":[3488.35,1890.05,44.05],"Malerkotla":[3491.22,1793.32,17.04],"Simla Hill States":[4048.61,1530.84,74.92],"United Provinces":[4544.89,2681.63,347.39],"Tehri-Garhwal":[4070.48,1727.15,94.06],"Sirmoor":[3822.7,1764.55,44.66],"Mandi":[3738.74,1530.71,53.77],"Bilaspur":[3676.35,1595.95,26.46],"Chamba":[3558.9,1290.71,54.97],"Rampur":[4217.53,2196.48,38.91],"Delhi":[3766.4,2241.44,34.6],"Alwar":[3625.58,2511.2,88.5],"Bharatpur":[3802.27,2631.91,51.47],"Tonk":[3446.17,2851.02,72.11],"Karauli":[3735.52,2795.42,43.67],"Dholpur":[3881.98,2719.07,38.54],"Orchha":[4190.81,3150.05,58.39],"Datia":[4084.26,2939.79,41.62],"Kotah":[3609.25,3081.52,70.07],"Bundi":[3492.33,2992.64,60.17],"Jhalawar":[3585.34,3237.3,51.32],"Rajgarh":[3686.35,3401.91,70.45],"Bhopal":[3826.87,3574.83,99.55],"Indore":[3471.63,3639.21,44.49],"Dewas":[3620.06,3694.4,47.17],"Rewa":[4814.21,3277.88,110.69],"Chhatarpur":[4320.01,3158.21,64.78],"Baghelkhand states":[4577.24,3227.28,75.5],"Panna":[4437.98,3291.59,67.41],"Korea":[4907.85,3465.4,59.03],"Kawardha":[4675.68,3818.56,51.72],"Sakti":[5044.24,3874.6,31.44],"Raigarh":[5139.18,3774.39,59.16],"Gangpur and Bonai":[5444.21,3795.81,55.9],"Bihar":[5733.76,3092.84,347.33],"Jashpur":[5262.68,3639.17,59.19],"Surguja":[5105.06,3490.57,102.21],"Kharsawan":[5674.35,3644.82,20.27],"Bengal":[6436.87,3348.71,323.46],"Assam":[7407.1,2661.41,325.1],"Sikkim":[6254.87,2524.78,76.21],"Cooch Behar State":[6464.04,2811.95,43.78],"Manipur State":[7437.22,3205.2,137.55],"Tripura State":[6946.17,3445.45,79.96],"Mayurbhanj":[5813.62,3866.81,89.12],"Keonjhar":[5647.73,3961.19,74.77],"Dhenkanal":[5615.54,4124.04,59.69],"Nayagarh and neighbouring states":[5503.8,4261.15,42.2],"Bamra":[5458.72,3969.78,40.19],"Sarangarh":[5100.51,3945.78,34.92],"Patna":[5081.41,4187.99,73.86],"Sonepur":[5234.6,4089.23,33.83],"Boudh":[5308.09,4148.31,29.99],"Kalahandi":[5076.78,4351.51,73.46],"Andaman and Nicobar Islands":[7223.6,6106.45,27.56],"Saraikela":[5726.9,3612.26,33.81],"Kalat State":[1476.45,2348.95,167.23],"British Baluchistan":[1868.85,1720.01,197.89],"Mari Bugti Country":[1984.88,2123.8,119.92],"Muscat and Oman":[415.9,3032.7,49.39],"Makran":[815.17,2827.32,156.31],"Kharan":[1082,2416.64,180.54],"Las-Bela":[1443.34,2876.6,71.61],"North-West Frontier Province":[2334.69,1375.7,112.43],"Bajaur":[2523.83,767.02,31.22],"Swat":[2752.52,753.17,72.46],"Chitral":[2599.48,473.73,88.54],"Khyber":[2468.43,963.29,35.72],"Kohistan":[2891.9,649.01,81.2],"Kurram":[2291.07,1054.8,48.66],"Dir":[2614.19,714.82,61.58],"Malakand":[2606.56,837.14,24.16],"Mohmand":[2500.64,847.63,42.64],"North Waziristan":[2226.63,1212.77,51.51],"Orakzai":[2412.8,1038.6,27.53],"South Waziristan":[2151.37,1352.04,65.12],"Bahawalpur":[2488.36,2255.71,176.3],"Sind":[1860.22,3041.82,256.33],"Khairpur State":[1997.98,2681.55,87.86],"Nabha":[3650.23,2384.52,12.85],"Pataudi":[3683.15,2325.64,12.05],"Loharu":[3462.8,2258.2,21.12]};
function politicalName(p,d){
  // The western Nimar shape contains the Holkar parganas. Retain the legacy district key for projects.
  if(p==='Gwalior State'&&d==='Nimar')return 'Indore';
  if(['Southern States','Eastern States','Western India States','Orissa States','United Provinces States','Punjab States','Frontier states and agencies','Central India','Rajputana'].includes(p))return d;
  if(p==='Baluchistan'){
    if(['Jhalawan','Kachhi','Sarawan'].includes(d))return 'Kalat State';
    if(['Las-Bela','Makran','Kharan','Mari Bugti Country'].includes(d))return d;
    return 'British Baluchistan';
  }
  return p;
}
function stateGeometry(source,assign){
 const members=new Map();
 for(const d of layers[0]){
  const key=districtKey(d),state=assign[key]||politicalName(d.province,d.district);
  if(!members.has(state))members.set(state,[]);
  members.get(state).push(d);
 }
 const grouped=source.areas.map((r,i)=>i?['1947',assign[r[0]+'|'+r[1]]||politicalName(r[0],r[1])]:null);
 return reconstruct47({areas:grouped,lines:source.lines})[0].map(f=>{
   const ds=members.get(f.name),lead=ds.reduce((a,b)=>a.pos[2]>=b.pos[2]?a:b);
   const pt=stateCenters[f.name];
   const pos=pt&&distance(f.g,pt[0],pt[1])>0?pt:lead.pos;
   return {...f,level:0,original:f.name,province:lead.province,uid:'p|'+f.name,ds,pos,matchNames:ds.map(d=>d.district)}
 });
}
let register=[],source47,reference,building=false,marked=new Set(),book={assign:{},values:{},ink:{}},sources={},parents={},stateIndex=new Map(),range=[];
const style47=$('a47style'),draftKey='geostrat.atlas47.v1';
const freshKey=f=>book.assign[districtKey(f)]||politicalName(f.province,f.district);
const details=f=>book.values[f.uid]||{};
const customMap=()=>Object.keys(book.assign).length>0;
const catKey=s=>'c|'+s.trim().toLowerCase();
const colorOK=c=>/^#[0-9a-f]{6}$/i.test(c);
const matchState=(d,r)=>r==='@'+freshKey(d);
const matches=(f,r)=>!r||(f.ds?f.ds.some(d=>matches(d,r)):districtKey(f)===r||f.province===r||matchState(f,r));
const nameFor=f=>details(f).name||f.original;
const parentName=f=>stateIndex.get(freshKey(f))?.name||f.province;
const named=(f,lv,n)=>parents[lv+'|'+districtKey(f)+'|'+n]?.name||n;
const refLink=src=>src?'<a href="'+esc(src[1])+'" rel="noopener" target="_blank">'+esc(src[0])+' ↗</a>':'';
function sync47(rebuild=true){
 if(rebuild){
   layers[-1]=stateGeometry(source47,book.assign);
   stateIndex=new Map(layers[-1].map(f=>[f.original,f]));
 }
 for(const items of [layers[-1],...layers])for(const f of items)f.name=nameFor(f);
 const r=region.value;
 regions('');
 region.value=[...region.options].some(o=>o.value===r)?r:'';
 $('a47undo').disabled=!edits.length;
 $('a47reset').disabled=!customMap()&&!Object.keys(book.values).length;
}
function step47(){
 edits.push(JSON.stringify(book));
 if(edits.length>45)edits.shift();
}
function redraw47(rebuild=true){
 const q=field.value;
 sync47(rebuild);draw();
 if(q){field.value=q;list()}
}
function metric47(input){
 const raw=input.value.trim();
 if(style47.value==='number'&&raw!==''&&!numeric(raw)){
   input.setCustomValidity('Enter a number or leave this blank.');input.oninput=()=>input.setCustomValidity('');
   input.reportValidity();return null
 }
 return style47.value==='category'?{category:raw}:style47.value==='number'?{value:cleanNum(raw)}:{};
}
function assign47(f,name,c,metric){
 const v=book.values[f.uid]={...details(f),...metric,name};
 if(style47.value==='political')v.color=c;
 if(v.category&&style47.value==='category')book.ink[catKey(v.category)]=c;
}
function selectParts(f){
 if(!f)return;
 if(!building){choose(f,true);return}
 if(marked.has(f))marked.delete(f);else marked.add(f);
 const path=map.querySelector('[data-f="'+f.id+'"]');
 if(path)path.setAttribute('fill',paint(f));
 const item=$('a47list').querySelector('[data-item="'+f.id+'"]');
 if(item)item.setAttribute('aria-pressed',marked.has(f));
 pickCount();
}
function pickCount(){
 $('a47picked').textContent='Select '+(level===0?'provinces or states':'districts')+' on the map or in the list. '+marked.size+' selected.';
 $('a47make').disabled=!marked.size;
}
function builder(on){
 if(!layers)return;
 const prior=selected;clear();building=on;marked.clear();
 if(on&&level>1){level=1;resetView()}
 $('a47draft').hidden=!on;$('a47form').hidden=on;
 $('a47svg').disabled=on;
 const inp=$('a47metric');
 inp.parentElement.hidden=style47.value==='political';
 inp.placeholder=style47.value==='category'?'Category (optional)':'Value (optional)';
 $('a47tint').hidden=style47.value==='number';
 $('a47new').value=inp.value='';inp.setCustomValidity?.('');
 $('a47tint').value='#70ba99';
 if(on&&prior&&prior.level===level)marked.add(prior);
 draw();pickCount();
}
$('a47form').onclick=()=>builder(true);
$('a47cancel').onclick=()=>builder(false);
$('a47metric').oninput=()=>{const c=book.ink[catKey($('a47metric').value)];if(c&&style47.value==='category')$('a47tint').value=c};
$('a47make').onclick=()=>{
 const name=$('a47new').value.trim(),metric=metric47($('a47metric'));
 if(!marked.size||!metric)return;
 if(!name||layers[-1].some(f=>keyFor(f.name)===keyFor(name))){
   $('a47picked').textContent='Enter a distinct state name.';$('a47new').focus();return
 }
 step47();
 let n=1;while(book.values['p|#'+n])n++;
 const tag='#'+n;
 for(const area of marked)for(const d of area.ds||[area])book.assign[districtKey(d)]=tag;
 assign47({uid:'p|'+tag},name,$('a47tint').value,metric);
 level=0;region.value='';field.value='';sync47();builder(false);
 choose(stateIndex.get(tag),true)
};
$('a47undo').onclick=()=>{
 if(!edits.length)return;
 book=JSON.parse(edits.pop());marked.clear();sync47();builder(false);
};
$('a47reset').onclick=()=>{
 if(!layers)return;
 step47();book={assign:{},values:{},ink:{}};sync47();builder(false);resetView();
};
$('a47save').onclick=()=>{
 if(!layers)return;
 try{localStorage.setItem(draftKey,JSON.stringify({book,style:style47.value,level}));$('a47feedback').textContent='Saved in this browser.'}
 catch{$('a47feedback').textContent='Browser storage is unavailable.'}
};
$('a47load').onclick=()=>{
 if(!layers)return;
 try{
   let saved=JSON.parse(localStorage.getItem(draftKey));
   if(!saved){$('a47feedback').textContent='No saved map in this browser.';return}
   const b=saved.book;
   if(![0,1,2,3].includes(saved.level)||!['category','number','political'].includes(saved.style)||
     ![b.assign,b.values,b.ink].every(v=>v&&typeof v==='object'&&!Array.isArray(v))||
     !Object.values(b.assign).every(k=>/^#\d+$/.test(k)&&b.values['p|'+k]?.name)||
     !Object.values(b.values).every(v=>v&&typeof v.name==='string'&&(!v.color||colorOK(v.color))&&(!v.category||typeof v.category==='string')&&(!v.value||numeric(v.value)))||
     !Object.values(b.ink).every(colorOK))throw Error();
   step47();book=b;style47.value=saved.style;level=saved.level;region.value='';sync47();builder(false);resetView();
   $('a47feedback').textContent='Saved map restored. Undo returns to your previous map.';
 }catch{$('a47feedback').textContent='Could not read the saved map.'}
};
style47.onchange=()=>{if(!layers)return;const f=selected;const inp=$('a47metric');
 inp.value='';inp.parentElement.hidden=style47.value==='political';inp.placeholder=style47.value==='category'?'Category (optional)':'Value (optional)';
 $('a47tint').hidden=style47.value==='number';draw();if(f)choose(f)};
$('a47outlines').onchange=()=>draw();
function tone(f){
 const v=details(f);
 if(style47.value==='category')return v.category&&book.ink[catKey(v.category)]||'#f3efe2';
 if(style47.value==='number'){
   if(!numeric(v.value))return '#f3efe2';
   const [lo,hi]=range,t=hi>lo?(+v.value-lo)/(hi-lo):.65;
   return '#'+[225-210*t,241-145*t,209-127*t].map(c=>Math.round(c).toString(16).padStart(2,'0')).join('');
 }
 return v.color||palette[f.color%palette.length]
}
function paint(f){
 return marked.has(f)?'#f4ad44':$('a47fill').checked?tone(f):'#fffdf5'
}
function metricLabel(f){
 const v=details(f);
 return (style47.value==='number'?v.value:style47.value==='category'?v.category:'')||''
}
function mapKey(features){
 if(!$('a47fill').checked||style47.value==='political')return '';
 if(style47.value==='number')return range.length?'<br>Data · '+range[0]+' <span style="display:inline-block;width:55px;height:9px;background:linear-gradient(to right,#e1f1d1,#0f6052)"></span> '+range[1]:'<br>Select areas to enter values';
 const bins=new Map();
 for(const f of features)if(details(f).category)bins.set(catKey(details(f).category),f);
 return bins.size?'<br>'+[...bins.values()].map(f=>'<span style="color:'+tone(f)+'">■</span> '+esc(details(f).category)).join(' · '):'<br>Select areas to assign categories'
}
function records47(q){
 if(level<2)return '';
 return register.filter(([k,l,u,ns])=>{
   if(l!==level||!q&&!region.value)return false;
   const d=layers[0].find(f=>districtKey(f)===k);
   return d&&matches(d,region.value)&&(!q||norm(k+' '+u+' '+ns).includes(q));
 }).map(([k,l,u,ns,url])=>'<div class="a47record"><strong>'+esc(k.split('|')[1])+' · Names only</strong>'+esc(ns)+'<br>'+refLink([u,url])+' · No matched outline</div>').join('');
}
const visible=()=>layers[level-1].filter(f=>active(f)&&matches(f,region.value));
const keyedSelect=(name,value)=>'<option value="'+esc(value)+'">'+esc(name)+'</option>';
function regions(request){
 const byName=(a,b)=>a.name.localeCompare(b.name);
 const groups=new Map(),units=layers[0].slice().sort(byName),states=layers[-1].slice().sort(byName);
 for(const f of units){
   if(!groups.has(f.province))groups.set(f.province,[]);
   groups.get(f.province).push(f);
 }
 const provinces=[...groups.keys()].sort((a,b)=>a.localeCompare(b));
 let html=keyedSelect('United India','')+'<optgroup label="Provinces and states">';
 for(const p of states)html+=keyedSelect(p.name,'@'+p.original);
 html+='</optgroup><optgroup label="Historical regions and agencies">';
 for(const p of provinces)if(!stateIndex.has(p)||customMap())html+=keyedSelect(p,p);
 html+='</optgroup>';
 for(const p of provinces){
   const rows=groups.get(p);
   html+='<optgroup label="'+esc(stateIndex.get(p)?.name||p)+' · Districts">';
   for(const f of rows)html+=keyedSelect(f.name,districtKey(f));
   html+='</optgroup>';
 }
 region.innerHTML=html;
 const search=norm(request),equal=s=>norm(s)===search;
 const exactGroup=provinces.find(equal);
 const state=states.find(f=>equal(f.name)||equal(f.original));
 const match=units.find(f=>equal(districtKey(f)))||units.find(f=>equal(f.name)||equal(f.original.replace(/ State$/,'')));
 region.value=!request?'':state&&(level===0||exactGroup||!match)?'@'+state.original:exactGroup||(match?districtKey(match):'');
}
function counts(){
 const counts=new Map();
 for(const f of layers[level-1]){
   if(!active(f))continue;
   const all=new Set();
   for(const d of f.ds||[f])for(const k of [d.province,districtKey(d),'@'+freshKey(d)])all.add(k);
   for(const k of all)counts.set(k,(counts.get(k)||0)+1);
 }
 for(const option of region.options){
   option.dataset.title??=option.textContent;
   if(!option.value)continue;
   const n=counts.get(option.value);
   option.textContent=option.dataset.title+(level<2?'':n?' · '+n:' · —');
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
const coverage=f=>f.level===3&&f.district==='Calcutta'?'Approximate · same-name ward proxy':f.level===0&&f.original.startsWith('#')?'Custom state · district boundaries':f.inferred&&estimate.checked?(f.matched?'Approximate · hatched parts inferred':'Inferred extent'):f.extra?'Approximate · historical name match':'Approximate reconstruction';
const caption=f=>f.ds?f.ds.length+' district / state '+(f.ds.length===1?'entry':'entries')+(f.ds.length===1&&f.province!==f.original?' · '+f.province:''):
 [f.level===3&&f.sub&&(!f.estimatedParent||estimate.checked)&&named(f,2,f.sub)+(f.estimatedParent?' (inferred)':''),f.level>1&&named(f,1,f.district),parentName(f)].filter(Boolean).join(' · ');
const places={calcutta:'kolkata',dacca:'dhaka',tippera:'comilla cumilla',jessore:'jashore',burdwan:'bardhaman',chittagong:'chattogram',bakarganj:'barisal barishal',mymensingh:'mymensing',lyallpur:'faisalabad',bombaycity:'mumbai',madras:'chennai',poona:'pune',jullundur:'jalandhar',ferozepore:'firozpur',benares:'varanasi',cawnpore:'kanpur',allahabad:'prayagraj',simla:'shimla',kasur:'patti',gurdaspur:'shakargarh',lahore:'patti',nadia:'kushtia chuadanga meherpur',jalpaiguri:'panchagarh',dinajpur:'balurghat',sylhet:'karimganj'};
function list(){
 if(!layers)return;
 const q=norm(field.value),all=visible(),rows=all.filter(f=>!q||norm(f.name+' '+f.original+' '+metricLabel(f)+' '+caption(f)+' '+f.matchNames.join(' ')+' '+(places[norm(f.name)]||'')).includes(q));
 rows.sort((a,b)=>Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))||a.name.localeCompare(b.name)||a.district.localeCompare(b.district));
 $('a47list').innerHTML=rows.map(f=>'<button data-item="'+f.id+'" aria-pressed="'+marked.has(f)+'" aria-current="'+(selected===f)+'">'+esc(f.name)+(metricLabel(f)?' · '+esc(metricLabel(f)):'')+'<small>'+esc(caption(f))+(level===2&&estimate.checked&&f.inferred?(f.matched?' · Partly inferred':' · Inferred'):'')+'</small></button>').join('')||'<p style="padding:14px">'+(all.length?'No matching areas.':'No matched outlines here. Select another region or switch levels.')+'</p>';
 const rec=records47(q);if(rec)$('a47list').insertAdjacentHTML('beforeend',rec);
 $('a47list').scrollTop=0;
 $('a47status').innerHTML='<b>'+rows.length+' '+['provinces, states and groups','districts, states and groups','subdivisions, tehsils and taluks','thana areas'][level]+'</b> · '+(level<=1?'Select an area to rename it or edit its map details.':!all.length?'No matches at this level.':level===2&&!estimate.checked?'Matched areas only.':level===2&&rows.some(f=>f.inferred)?rows.filter(f=>f.inferred).length+' include estimates.':'Approximate outlines. Grey shows gaps.');
}
const unit=()=>frame[2]/Math.max(1,map.clientWidth);
function labels(){
 if(!layers)return;
 const target=$('a47names');
 if(!$('a47labels').checked){target.replaceChildren();return}
 const [x,y,w]=frame,u=unit(),h=map.clientHeight*u,used=[],out=[];
 for(const f of (level===1?layers[0].slice():visible()).sort((a,b)=>b.pos[2]-a.pos[2])){
   const label=f.name+(metricLabel(f)?' · '+metricLabel(f):''); const [a,b,d]=f.pos,px=d/u,sz=Math.min(16,Math.max(10,Math.min(px*.52,px*5.6/label.length))),width=label.length*sz*.55;
   if(a<x-w/2||a>x+w/2||b<y-h/2||b>y+h/2||px<6||width>px*3.2)continue;
   const left=(a-x)/u-width/2,top=(b-y)/u-sz*.65;
   if(used.some(([l,t,r,k])=>l<left+width+4&&r>left-4&&t<top+sz*1.35&&k>top))continue;
   used.push([left,top,left+width,top+sz*1.35]);
   out.push('<text x="'+a+'" y="'+b+'" font-size="'+(sz*u).toFixed(2)+'">'+esc(label)+'</text>');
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
function resetView(){if(layers)fit(level===0?visible():layers[0].filter(f=>matches(f,region.value)))}
function zoom(k,a=0,b=0){
 const u=unit();frame[2]=Math.max(18,Math.min(54000,frame[2]*k));frame[0]+=a*(u-unit());frame[1]+=b*(u-unit());move();
}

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
 field.placeholder=['Find a province or state','Find a district or state','Find a subdivision or tehsil','Find a thana'][level];
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===level)));
 let html='';
 $('a47estimate').hidden=level<=1; $('a47borders').hidden=level===0&&!customMap();
 if(level>1||level===0&&region.value)html+='<g fill="#d9e0dd" stroke="none">'+layers[0].map(f=>stroke(f)+'/>').join('')+'</g>';
 const features=level===1?layers[0]:visible();
 const values=features.map(f=>details(f).value).filter(numeric).map(Number);
 range=values.length?[Math.min(...values),Math.max(...values)]:[];
 const clips=new Map();
 if(level>1){
   for(const f of layers[0])if(matches(f,region.value))clips.set(districtKey(f),f);
   html+='<defs>'+[...clips.values()].map(d=>'<clipPath id="a47d'+d.id+'"><path clip-rule="evenodd" d="'+d.g.path+'"/></clipPath>').join('')+'</defs>';
 }
 const boundary=f=>stroke(f)+(f.level>1?' clip-path="url(#a47d'+clips.get(districtKey(f)).id+')"':'');
 html+='<g stroke="#375853" stroke-width="'+(level===0?1.45:level===1?1:level===2?.89:.58)+'">'+features.map(f=>boundary(f)+' data-f="'+f.id+'" fill="'+paint(f)+'"><title>'+esc(f.name+(metricLabel(f)?' · '+metricLabel(f):'')+' · '+caption(f)+' · '+coverage(f))+'</title></path>').join('')+'</g>';
 if(showHatch()){
   html+='<g fill="url(#a47pattern)" stroke="none" pointer-events="none">'+features.filter(f=>f.inferred).map(f=>stroke({g:f.inferred})+' clip-path="url(#a47d'+clips.get(districtKey(f)).id+')"/>').join('')+'</g>';
 }
 if(level===3){
   const overlay=layers[1].filter(f=>active(f)&&matches(f,region.value));
   html+='<g pointer-events="none" fill="none" stroke="#244c49" stroke-width="1.25">'+overlay.map(f=>boundary(f)+(estimate.checked&&f.inferred?' stroke-dasharray="5 2"':'')+'/>').join('')+'</g>';
 }
 if(level>1)html+='<g pointer-events="none" fill="none" stroke="#183938" stroke-width="1.6">'+layers[0].map(f=>stroke(f)+'/>').join('')+'</g>';
 const historic=$('a47outlines').checked&&(level>0||customMap());
 if(level&&customMap())html+='<g pointer-events="none" fill="none" stroke="#9b4918" stroke-width="2.6">'+layers[-1].filter(f=>f.original.startsWith('#')).map(f=>stroke(f)+'/>').join('')+'</g>';
 if(historic)html+='<g pointer-events="none" fill="none" stroke="#172c39" stroke-width="'+(customMap()?1.8:2.45)+'"'+(customMap()?' stroke-dasharray="6 3"':'')+'>'+reference.map(f=>stroke(f)+'/>').join('')+'</g>';
 $('a47areas').innerHTML=html;
 const note=showHatch()?'<br><span class="a47sample"></span> Hatched areas are inferred':level===3&&estimate.checked&&layers[1].some(f=>f.inferred&&matches(f,region.value))?'<br>Dashed subdivisions include estimates':'';
 $('a47legend').innerHTML='<i></i> '+names[level]+(historic?'<br>'+(customMap()?'Dashed':'Bold')+' · 1947 provinces &amp; states':'')+(customMap()?'<br>Custom state map':'')+note+'<br>Approximate'+(level>1?' · '+greyKey():' · 1947')+mapKey(features);
 list();move();
}
function choose(f,center=false){
 if(building){selectParts(f);return}
 clear();selected=f;
 const path=map.querySelector('[data-f="'+f.id+'"]');
 if(!path){clear();return}
 highlight=path.cloneNode(false);highlight.removeAttribute('data-f');
 highlight.setAttribute('stroke','#073f36');highlight.setAttribute('stroke-width','2.4');highlight.setAttribute('fill','none');highlight.setAttribute('pointer-events','none');
 $('a47areas').append(highlight);
 $('a47list').querySelector('[data-item="'+f.id+'"]')?.setAttribute('aria-current','true');
 const children=!level||layers[level]?.some(v=>active(v)&&districtKey(v)===districtKey(f)&&(level===1||v.sub===f.original&&(!v.estimatedParent||estimate.checked)));
 const nextLevel=children?level+1:level===1&&layers[2].some(v=>districtKey(v)===districtKey(f))?3:0;
 const v=details(f),cat=style47.value==='category',num=style47.value==='number';
 focus.hidden=false;
 const link=f.level>=2&&f.supplement?refLink(sources[districtKey(f)]):'';
 focus.innerHTML='<button class="a47x" aria-label="Clear selection">×</button><strong>'+esc(f.name)+'</strong>'+esc(caption(f))+(f.number?' · Map 3, no. '+esc(f.number):'')+
 '<small class="a47info">'+coverage(f)+(f.original!==f.name&&!f.original.startsWith('#')?' · Originally '+esc(f.original):'')+(link?'<br>'+link:'')+'</small>'+
 '<input id="a47rename" type="text" aria-label="Area name" maxlength="72" value="'+esc(f.name)+'">'+
 (num||cat?'<input id="a47value" aria-label="'+(cat?'Category':'Data value')+'" maxlength="50" placeholder="'+(cat?'Category · shared colour':'Data value')+'" value="'+esc(metricLabel(f))+'">':'')+
 '<div>'+(num?'':'<input id="a47color" type="color" aria-label="'+(cat?'Category':'Area')+' colour" value="'+(cat&&!v.category?'#70ba99':tone(f))+'"> ')+
 '<button id="a47apply">Apply</button><button id="a47center">Zoom here</button>'+(nextLevel?'<button id="a47next">'+names[nextLevel]+' →</button>':'')+'</div>';
 focus.querySelector('.a47x').onclick=clear;
 $('a47center').onclick=()=>fit([f]);
 if(cat)$('a47value').oninput=()=>{const c=book.ink[catKey($('a47value').value)];if(c)$('a47color').value=c};
 $('a47apply').onclick=()=>{
   const field47=$('a47rename'),title=field47.value.trim();
   if(!title||(!level&&layers[-1].some(o=>o!==f&&keyFor(o.name)===keyFor(title)))){
     field47.setCustomValidity('Enter a distinct name.');field47.oninput=()=>field47.setCustomValidity('');field47.reportValidity();return
   }
   const m=metric47($('a47value'));if(!m)return;
   step47();assign47(f,title,$('a47color')?.value,m);redraw47(false);choose(f)
 };
 $('a47rename').onkeydown=e=>{if(e.key==='Enter')$('a47apply').click()};
 if(nextLevel)$('a47next').onclick=()=>{
   level=nextLevel;
   const d=f.ds?'@'+f.original:districtKey(f);
   if([...region.options].some(o=>o.value===d))region.value=d;
   else region.value=f.province;
   draw();fit([f]);
   if(f.level===2){field.value=f.name;list()}
 };
 if(center)fit([f]);
}

























function selectRegion(){
 if(!layers)return;
 
 draw();resetView();
}
buttons.forEach(btn=>btn.onclick=()=>{
 if(!layers)return;
 if(building)builder(false);let prior=selected;level=+btn.dataset.level;
 if(!visible().length){draw();resetView();return}
 draw();
 if(prior&&visible().some(f=>f.district===prior.district&&f.province===prior.province)){
   fit(layers[0].filter(f=>f.district===prior.district&&f.province===prior.province));
 }else resetView();
});
region.onchange=selectRegion;
field.oninput=list;
field.onkeydown=e=>{if(e.key==='Enter')$('a47list').querySelector('button')?.click()};
$('a47list').onclick=e=>{const item=e.target.closest('[data-item]');if(item)selectParts(layers[level-1][+item.dataset.item-1])};
$('a47labels').onchange=labels;
$('a47fill').onchange=()=>draw();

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
 footer.textContent=(customMap()?'Custom map · 1947 base · ':'1947 · ')+names[level]+' · Approximate'+(customMap()&&$('a47outlines').checked?' · Dashed 1947 borders':'')+mark+(level>1?' · '+greyKey():'');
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
    ...[1,2,3,4].map(i=>readLayer('india-1947-divisions-'+i+'.json?v=1'))
  ]);
  const replaced=[2,3].map(level=>new Set(parts.flatMap(p=>p.areas.slice(1).filter(row=>row[level]).map(row=>row[0]+'|'+row[1]))));
  const complete=[[],[],[]];
  function mount(set,labels,index,extra){
    set.forEach((rows,i)=>{
      if(rows.length!==labels[i].length)throw Error('Boundary index mismatch');
      rows.forEach((f,j)=>{
        if(!extra&&i&&replaced[i-1].has(districtKey(f)))return;
        const dest=complete[i+index],points=labels[i][j];
        f.original=f.name;f.uid=f.level+'|'+districtKey(f)+'|'+f.original;parents[f.uid]=f;
        f.supplement=!!extra?.sources;
        if(f.supplement&&f.level===3&&!f.sub)f.sub=extra.parents?.[districtKey(f)+'|'+f.name]||'';
        f.pos=points.slice(0,3);f.extra=!!extra;f.id=dest.length+1;
        if(f.inferred){
          f.extent=f.g;f.center=f.pos;
          f.anchor=points.length===6?points.slice(3):null;
        }
        dest.push(f);
      });
    });
  }
  mount(reconstruct47(data),data.labels,0,false);
  for(const part of parts)mount(reconstruct47(part,true),part.labels,1,part);
  layers=complete;source47=data;sources=parts.at(-1).sources;register=parts.at(-1).register;
  reference=stateGeometry(data,{});
  $('a47cites').innerHTML=Object.entries(sources).sort().map(([k,src])=>'<p>'+esc(k.split('|')[1])+' · '+refLink(src)+'</p>').join('')+parts.at(-1).additional.map(src=>'<p>'+refLink(src)+'</p>').join('');
  if(['number','category'].includes(query.get('style')))style47.value=query.get('style');
  if(query.get('style')==='data')style47.value='number';
  sync47();
  $('a47form').disabled=false;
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
