// Orthographic locator maps for the district editor.
(() => {
'use strict';
const RAD=Math.PI/180, R=997, C=1000;
const lon=x=>60+x/220, lat=y=>38-y/240;
const num=n=>Math.round(n*100)/100;
const pair=(x,y)=>num(C+R*x)+' '+num(C+R*y);

// Return a camera centred on the chosen province, with north up.
// z = 0 is the horizon. Back-facing segments must never cut across the disc.
function camera(longitude,latitude) {
  const east=longitude*RAD, up=latitude*RAD, c=Math.cos(up), s=Math.sin(up);
  return (lambda,phi)=>{
    const d=lambda*RAD-east, a=phi*RAD, h=Math.cos(a), t=h*Math.cos(d), u=Math.sin(a);
    return [h*Math.sin(d),s*t-c*u,c*t+s*u];
  };
}

function horizon(a,b) {
  const t=a[2]/(a[2]-b[2]), x=a[0]+t*(b[0]-a[0]), y=a[1]+t*(b[1]-a[1]);
  const r=Math.hypot(x,y)||1;
  return [x/r,y/r];
}

// Walk a closed geographic ring, replacing runs beyond the horizon
// with limb arcs. The camera always faces the Indian subcontinent.
function ringPath(ring,project) {
  let first=0, a;
  while(first<ring.length) {
    a=project(ring[first],ring[first+1]);
    if(a[2]>=0) break;
    first+=2;
  }
  if(first>=ring.length) return '';
  let path='M'+pair(a[0],a[1]), exit, sweep=0;
  for(let k=2;k<=ring.length;k+=2) {
    const i=(first+k)%ring.length, b=project(ring[i],ring[i+1]);
    if(a[2]>=0 && b[2]<0) {
      exit=horizon(a,b);
      path+='L'+pair(...exit);
      sweep=0;
    }
    if(a[2]<0 || b[2]<0) {
      const p=a[2]>=0?exit:a, q=b[2]>=0?horizon(a,b):b;
      sweep+=Math.atan2(p[0]*q[1]-p[1]*q[0],p[0]*q[0]+p[1]*q[1]);
      if(b[2]>=0) path+='A'+R+' '+R+' 0 '+(Math.abs(sweep)>Math.PI?1:0)+' '+(sweep>0?1:0)+' '+pair(...q);
    }
    if(b[2]>=0 && (k!==ring.length || a[2]<0)) path+='L'+pair(b[0],b[1]);
    a=b;
  }
  return path+'Z';
}

function decodeRing(str) {
  let i=0,x=0,y=0;
  const values=[];
  function read() {
    let v=0,shift=0,a;
    do {a=str.charCodeAt(i++)-63;v|=(a&31)<<shift;shift+=5} while(a>=32);
    return (v>>>1)^-(v&1);
  }
  while(i<str.length) {
    x+=read(); y+=read();
    values.push(x/1000,y/1000);
  }
  return new Float64Array(values);
}

// Natural Earth polygons have disjoint interiors. Preserve interior rings.
function worldPath(polys,project) {
  return polys.map(poly=>poly.map(r=>ringPath(r,project)).join('')).join('');
}

function graticule(project) {
  let d='';
  function line(start,end,point) {
    let a;
    for(let t=start;t<=end;t+=.5) {
      const b=project(...point(t));
      if(a&&(a[2]>=0)!==(b[2]>=0)) d+=(b[2]>=0?'M':'L')+pair(...horizon(a,b));
      if(b[2]>=0)d+=(a?'L':'M')+pair(b[0],b[1]);
      a=b;
    }
  }
  for(let a=-180;a<180;a+=30) line(-90,90,v=>[a,v]);
  for(let b=-60;b<=60;b+=30) line(-180,180,v=>[v,b]);
  return d;
}

// Paths in the editable mesh are already connected segments. On the
// India-facing hemisphere every vertex is visible, including the islands.
function provincePath(shape,project) {
  let path='', x0,y0,lastX,lastY;
  for(const [x,y,u,v] of shape.segs) {
    if(x!==lastX || y!==lastY) {
      const p=project(lon(x),lat(y));
      x0=x;y0=y;
      path+='M'+pair(p[0],p[1]);
    }
    if(u===x0&&v===y0) {path+='Z';lastX=lastY=undefined}
    else {
      const p=project(lon(u),lat(v));
      path+='L'+pair(p[0],p[1]);
      lastX=u;lastY=v;
    }
  }
  return path;
}

function centre(shapes,focus) {
  const parts=focus?[shapes[focus]]:Object.values(shapes);
  const x0=Math.min(...parts.map(g=>g.x0)),x1=Math.max(...parts.map(g=>g.x1));
  const y0=Math.min(...parts.map(g=>g.y0)),y1=Math.max(...parts.map(g=>g.y1));
  return [lon((x0+x1)/2),lat((y0+y1)/2)];
}


// The atlas indexes the same land polygons used for the basemap. Project
// country boundaries directly from those rings, independent of the editable
// linguistic layouts. A multi-country selection is framed by its union.
const countryNames={"AFG":"Afghanistan","BGD":"Bangladesh","BTN":"Bhutan","IND":"India","MDV":"Maldives","MMR":"Myanmar","NPL":"Nepal","PAK":"Pakistan","LKA":"Sri Lanka"};
const countries=Object.fromEntries(Object.entries(countryNames).map(([code,n],i)=>[i+1,{code,n}]));


// Dissolve shared district edges before projection, so United India has
// one outline even when international borders are enabled. The outer six
// countries keep the extended layout's shared arcs and island markers.
// Iran and Tibet use the Natural Earth country and admin-1 rings.
function neighbourRegions(){
  const names={"UI":"United India","AF":"Afghanistan","BT":"Bhutan","MM":"Burma","IRN":"Iran","MV":"Maldives","NP":"Nepal","LK":"Sri Lanka","CN-XZ":"Tibet"};
  const codes=Object.keys(names);
  const full=getBase('10HF');
  const grouped=full.A.map((d,i)=>{
    if(!d)return 0;
    const country=outsideCore(i)?full.S[full.D[d].p].ext:'UI';
    const id=codes.indexOf(country)+1;
    if(!id)throw Error('Unassigned district '+i);
    return id;
  });
  const outlines=build({...full,A:grouped},'D');
  const regions={};
  for(const [i,code] of codes.entries()){
    const id=i+1;
    const region=regions[id]={code,n:names[code]};
    if(code==='IRN'||code==='CN-XZ')continue;
    const rings=outlines[id].path.split('M').slice(1).map(part=>{
      const xy=part.slice(0,-1).split(/[ L]/).map(Number);
      for(let j=0;j<xy.length;j+=2){xy[j]=lon(xy[j]);xy[j+1]=lat(xy[j+1])}
      return new Float64Array(xy);
    });
    region.polys=[rings];
  }
  return regions;
}

function polygonsFor(atlas,region) {
  if(region.polys)return region.polys;
  if(region.code==='CN-XZ')return atlas.tibet;
  const [start,count]=atlas.index[region.code];
  return atlas.land.slice(start,start+count);
}

function countryView(atlas,selected,regions=countries) {
  const shapes={};
  let west=180,east=-180,south=90,north=-90;
  for(const [id,region] of Object.entries(regions)) {
    const polys=shapes[id]=polygonsFor(atlas,region);
    if(selected.length&&!selected.includes(+id))continue;
    for(const polygon of polys)for(const ring of polygon)for(let i=0;i<ring.length;i+=2){
      west=Math.min(west,ring[i]);east=Math.max(east,ring[i]);
      north=Math.max(north,ring[i+1]);south=Math.min(south,ring[i+1]);
    }
  }
  return {shapes,center:[(west+east)/2,(north+south)/2]};
}

function countryIds(requested,regions=countries) {
  const names=String(requested||'').split(',').map(keyFor);
  return Object.keys(regions).filter(i=>{
    const {n,code}=regions[i];
    const aliases=code==='MM'||code==='MMR'?['burma','myanmar','mmr']:code==='LK'?['ceylon','lka']:code==='CN-XZ'?['xizang','tibet autonomous region']:[];
    return [keyFor(n),keyFor(code),...aliases].some(name=>names.includes(name));
  }).map(Number);
}

function areaLabel(model,selected) {
  return selected.length?selected.map(i=>model.regions[i].n).join(', '):model.label;
}

function drawing(atlas,model,selected,semi=[]) {
  const {regions,isCountry}=model;
  const full=selected.filter(i=>!semi.includes(i));
  const {shapes,center}=isCountry?countryView(atlas,full.length?full:selected,regions):
    {shapes:model.shapes,center:centre(model.shapes,selected[0])};
  const project=camera(...center);
  // Keep the studio's own Himalayan frontier visible at both highlight levels.
  const order=i=>regions[i].code==='CN-XZ'?-1:full.includes(+i)?2:semi.includes(+i)?1:0;
  const areas=Object.keys(regions).sort((a,b)=>order(a)-order(b)).map(i=>{
    const path=isCountry?worldPath(shapes[i],project):provincePath(shapes[i],project);
    return '<path data-globe="'+i+'" d="'+path+'"><title>'+esc(regions[i].n+(regions[i].code==='CN-XZ'?' (Tibet Autonomous Region)':''))+'</title></path>';
  }).join('');
  let locator='';
  if(isCountry&&!model.neighbours) {
    const id=Object.keys(regions).find(i=>regions[i].code==='MDV');
    const [x,y]=project(...countryView(atlas,[+id]).center);
    locator='<circle id="imsOrbLocator" data-globe="'+id+'" cx="'+num(C+R*x)+'" cy="'+num(C+R*y)+'" fill="transparent"><title>Maldives</title></circle>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 2000 2000" role="img">'+
    '<title>'+esc(selected.length?areaLabel(model,selected)+' in '+model.label:model.label)+'</title>'+
    '<desc>Orthographic projection. '+(isCountry&&!model.neighbours?'Country outlines from Natural Earth.':'Scenario boundaries from Indian Map Studio. World map from Natural Earth.')+
    (model.neighbours?' Tibet follows the Tibet Autonomous Region outline.':'')+
    (semi.length?' Semi-highlights include '+esc(areaLabel(model,semi))+'.':'')+'</desc>'+
    '<defs><clipPath id="imsOrbClip"><circle cx="1000" cy="1000" r="997"/></clipPath>'+
    '<radialGradient id="imsOrbSea" cx="45%" cy="36%" r="68%"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fcfcfc"/><stop offset="1" stop-color="#e3e4e6"/></radialGradient>'+
    '<radialGradient id="imsOrbEdge"><stop offset=".80" stop-color="#303849" stop-opacity="0"/><stop offset=".985" stop-color="#303849" stop-opacity=".035"/><stop offset="1" stop-color="#303849" stop-opacity=".14"/></radialGradient></defs>'+
    '<rect id="imsOrbBg" width="2000" height="2000" fill="none"/>'+
    '<g clip-path="url(#imsOrbClip)" fill-rule="evenodd" stroke-linejoin="round" stroke-linecap="round">'+
    '<circle cx="1000" cy="1000" r="997" fill="url(#imsOrbSea)"/>'+
    '<path id="imsOrbLand" d="'+worldPath(atlas.land,project)+'" stroke="white" stroke-width="1.6"/>'+
    '<path d="'+worldPath(atlas.lakes,project)+'" fill="#fdfdfd"/>'+
    '<g id="imsOrbAreas">'+areas+'</g>'+locator+
    '<path id="imsOrbGrid" d="'+graticule(project)+'" stroke="#515861" stroke-opacity=".44" stroke-width=".94" fill="none" pointer-events="none"/>'+
    '<circle cx="1000" cy="1000" r="997" fill="url(#imsOrbEdge)" pointer-events="none"/></g>'+
    '<circle cx="1000" cy="1000" r="997" fill="none" stroke="#858d93" stroke-opacity=".55" stroke-width="2"/></svg>';
}

document.body.insertAdjacentHTML('beforeend', `<dialog id="globePanel" aria-labelledby="orbTitle">
  <div class="orbHead"><svg class="orbIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.6" ry="10"/><path d="M2 12h20M4 6.5Q12 10 20 6.5M4 17.5Q12 14 20 17.5"/></svg><h2 id="orbTitle">Globe map</h2><button id="orbClose" type="button">Close</button></div>
  <div class="orbBody">
    <div class="orbLeft">
      <div id="orbPreview" aria-busy="true"></div>
      <div class="orbCaption">
        <strong id="orbName" aria-live="polite"></strong>
        <div class="orbZoom" role="group" aria-label="Globe zoom">
          <button id="orbLess" aria-label="Zoom out">−</button>
          <button id="orbScale" title="Show the full globe" aria-label="Reset zoom">100%</button>
          <button id="orbMore" aria-label="Zoom in">+</button>
        </div>
      </div>
    </div>
    <div class="orbRight">
      <div class="orbForm">
        <label class="orbField">Map layout<select id="orbLayout"></select></label>
        <label id="orbProvinceField" class="orbField">Highlight<select id="orbFocus"></select></label>
        <div id="orbCountries" hidden>
          <div id="orbCountryTitle">Highlight areas</div>
          <div id="orbTone" role="group" aria-label="Highlight strength">
            <button type="button" id="orbFull" aria-pressed="true">Full</button>
            <button type="button" id="orbSemi" aria-pressed="false">Semi-highlight</button>
          </div>
          <div id="orbCountryList" role="group" aria-labelledby="orbCountryTitle"></div>
        </div>
        <p id="orbHint">Choose a province or tap it on the globe.</p>
        <div class="orbSection">
          <label class="orbLine">Highlight colour<input id="orbInk" type="color" value="#208139"></label>
          <label class="orbLine" id="orbMidLine" hidden>Semi-highlight colour<input id="orbMid" type="color" value="#76b87a"></label>
          <label class="orbLine" id="orbRestLine"><span id="orbRestTitle">Other provinces</span><input id="orbRest" type="color" value="#c7dfbe"></label>
          <label class="orbLine">Surrounding land<input id="orbLand" type="color" value="#c5c7cb"></label>
        </div>
        <div class="orbSection">
          <label class="orbLine"><span id="orbBorderTitle">Province borders</span><input id="orbBorders" type="checkbox" checked></label>
          <label class="orbLine" id="orbLocatorLine" hidden>Maldives locator ring<input id="orbLocator" type="checkbox" checked></label>
          <label class="orbLine">Latitude and longitude grid<input id="orbLines" type="checkbox" checked></label>
          <label class="orbLine">Transparent corners<input id="orbClear" type="checkbox" checked></label>
          <button id="orbReset" type="button">Reset appearance</button>
        </div>
      </div>
      <div class="orbFoot">
        <p role="status" id="orbFeedback" hidden></p>
        <button id="orbSVG" disabled>SVG</button>
        <button id="orbPNG" class="go" disabled>Export 4K PNG</button>
        <small>4096 × 4096 px · World map by <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a></small>
      </div>
    </div>
  </div>
</dialog>`);

// Resolve the editor's actual board when it exists. Looking at the other
// layout must never reset the open map, its undo stack or its selection.
const layouts={'00HF':'United India','10HF':'Extended United India',countries:'United India & neighbours',modern:'South Asia · present day'};
const scales=[1,1.25,1.5,2,2.5,3,4,6,8];
const preview=$('orbPreview'), panel=$('globePanel'), layout=$('orbLayout'), focusPick=$('orbFocus');
let atlas, atlasJob, model, choices, currentKey, revision=0, zoom=0, busy=false;
const cache=new Map();

function world() {
  if(!atlasJob) atlasJob=fetch('./globe-world.json?v=4').then(r=>{
    if(!r.ok) throw Error('World map unavailable');
    return r.json();
  }).then(data=>{
    const decode=polys=>polys.map(poly=>poly.map(decodeRing));
    return {land:decode(data.land),lakes:decode(data.lakes),tibet:decode(data.tibet),index:data.index};
  }).catch(error=>{atlasJob=null;throw error});
  return atlasJob;
}

function boardFor(k) {
  if(!cache.has(k)) {
    const current=k===currentKey;
    const board=current?m:boards[k]?.m||getBase(k);
    const shapes=current?G.S:build(board,'S');
    cache.set(k,{regions:board.S,shapes,label:choices[k]});
  }
  return cache.get(k);
}


const pickedCountries=new Set(), semiCountries=new Set();
const countryButtons=$('orbCountryList');
let semiMode=false;

function setTone(semi){
  semiMode=semi;
  $('orbFull').setAttribute('aria-pressed',String(!semi));
  $('orbSemi').setAttribute('aria-pressed',String(semi));
  $('orbHint').textContent=semi?
    'Tap an area to apply a semi-highlight. Tap it again to clear it.':
    'Tap an area for a full highlight. Tap it again to clear it.';
}
$('orbFull').onclick=()=>setTone(false);
$('orbSemi').onclick=()=>setTone(true);

function countryMenu(){
  countryButtons.replaceChildren();
  countryButtons.classList.toggle('orbNeighbours',!!model.neighbours);
  const entries=[['0',{n:'All nine'}],...Object.entries(model.regions)];
  for(const [id,region] of entries) {
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.country=id;btn.textContent=region.n;
    if(region.code==='CN-XZ')btn.title='Tibet Autonomous Region · Natural Earth';
    countryButtons.append(btn);
  }
}
function highlights() {
  if(model.isCountry)return [...pickedCountries,...semiCountries].sort((a,b)=>a-b);
  return +focusPick.value?[+focusPick.value]:[];
}

function syncCountries() {
  const count=Object.keys(model.regions).length;
  if(pickedCountries.size===count)pickedCountries.clear();
  const allFull=!pickedCountries.size&&!semiCountries.size;
  for(const button of countryButtons.children) {
    const id=+button.dataset.country;
    const full=id?pickedCountries.has(id):allFull;
    const semi=id?semiCountries.has(id):semiCountries.size===count;
    button.setAttribute('aria-pressed',semi?'mixed':String(full));
    button.setAttribute('aria-label',button.textContent+
      (semi?', semi-highlighted':full?', fully highlighted':''));
  }
  repaint();
}

function toggleCountry(i) {
  if(!i) {
    pickedCountries.clear();semiCountries.clear();
    if(semiMode)for(const id of Object.keys(model.regions))semiCountries.add(+id);
    zoom=0;
  }else{
    const active=semiMode?semiCountries:pickedCountries;
    const other=semiMode?pickedCountries:semiCountries;
    other.delete(i);
    if(active.has(i))active.delete(i);
    else active.add(i);
  }
  const n=pickedCountries.size+semiCountries.size;
  if(!n||n===Object.keys(model.regions).length)zoom=0;
  syncCountries();
}
countryButtons.onclick=event=>{
  const btn=event.target.closest('[data-country]');
  if(btn)toggleCountry(+btn.dataset.country);
};

function loadLayout(wanted,secondary) {
  const neighbours=layout.value==='countries';
  const isCountry=neighbours||layout.value==='modern';
  pickedCountries.clear();semiCountries.clear();
  $('orbMidLine').hidden=$('orbCountries').hidden=!isCountry;
  $('orbLocatorLine').hidden=layout.value!=='modern';
  $('orbProvinceField').hidden=isCountry;
  $('orbRestTitle').textContent=neighbours?'Other areas':isCountry?'Other countries':'Other provinces';
  $('orbBorderTitle').textContent=isCountry?'Country borders':'Province borders';
  if(isCountry) {
    if(!cache.has(layout.value))cache.set(layout.value,{
      isCountry,neighbours,regions:neighbours?neighbourRegions():countries,
      label:neighbours?layouts.countries:'South Asia'
    });
    model=cache.get(layout.value);
    countryMenu();
    setTone(false);
    for(const i of countryIds(wanted,model.regions))pickedCountries.add(i);
    for(const i of countryIds(secondary,model.regions)) {
      pickedCountries.delete(i);semiCountries.add(i);
    }
    syncCountries();
    return;
  }
  model=boardFor(layout.value);
  const ids=Object.keys(model.regions).sort((a,b)=>model.regions[a].n.localeCompare(model.regions[b].n,'en'));
  const id=ids.find(i=>keyFor(model.regions[i].n)===keyFor(wanted));
  focusPick.replaceChildren(new Option('Whole '+model.label,'0'));
  const group=document.createElement('optgroup');
  group.label=ids.length+' provinces';
  for(const i of ids) group.append(new Option(model.regions[i].n,i));
  focusPick.append(group);
  focusPick.value=id||'0';
  $('orbHint').textContent=(wanted&&!id?'Showing the whole map. ':'')+'Choose a province or tap it on the globe.';
  repaint();
}

function feedback(message) {
  $('orbFeedback').hidden=!message;
  $('orbFeedback').textContent=message;
}

function exportState() {
  const disabled=busy||!preview.querySelector('svg')||preview.getAttribute('aria-busy')==='true';
  $('orbSVG').disabled=$('orbPNG').disabled=disabled;
}

function adjust() {
  const svg=preview.querySelector('svg'), selected=highlights(), scale=scales[zoom];
  $('orbScale').textContent=Math.round(scale*100)+'%';
  $('orbLess').disabled=!zoom;
  $('orbMore').disabled=zoom===scales.length-1;
  $('orbRestLine').hidden=!selected.length;
  const ink=$('orbInk').value, mid=$('orbMid').value, rest=$('orbRest').value;
  $('orbName').style.setProperty('--dot',semiCountries.size&&!pickedCountries.size?mid:ink);
  panel.style.setProperty('--orbInk',ink);panel.style.setProperty('--orbMid',mid);
  const fillFor=id=>semiCountries.has(id)?mid:!selected.length||selected.includes(id)?ink:rest;
  if(!svg)return;
  const w=2000/scale, off=C-w/2;
  svg.setAttribute('viewBox',[off,off,w,w].join(' '));
  $('imsOrbLand').setAttribute('fill',$('orbLand').value);
  $('imsOrbBg').setAttribute('fill',$('orbClear').checked?'none':'#ffffff');
  $('imsOrbGrid').setAttribute('display',$('orbLines').checked?'inline':'none');
  const areas=$('imsOrbAreas'), borders=$('orbBorders').checked;
  areas.setAttribute('stroke-width',(borders?1.65:1.05)/Math.sqrt(scale));
  for(const path of areas.children) {
    const colour=fillFor(+path.dataset.globe);
    path.setAttribute('fill',colour);
    path.setAttribute('stroke',borders?'#ffffff':colour);
  }
  const locator=$('imsOrbLocator');
  if(locator) {
    const visible=$('orbLocator').checked;
    locator.setAttribute('display',visible?'inline':'none');
    locator.setAttribute('r',10+5/scale);
    locator.setAttribute('stroke-width',2.8/Math.sqrt(scale));
    locator.setAttribute('stroke',fillFor(+locator.dataset.globe));
  }
}

async function repaint() {
  const stamp=++revision, selected=highlights();
  const primary=[...pickedCountries];
  const caption=selected.length>2?selected.length+' areas':areaLabel(model,selected);
  $('orbName').textContent=primary.length===1&&semiCountries.size?
    model.regions[primary[0]].n+' + '+semiCountries.size:caption;
  $('orbName').title=areaLabel(model,selected);
  preview.setAttribute('aria-busy','true');
  preview.textContent=atlas?'Drawing globe…':'Loading world map…';
  feedback('');
  adjust();exportState();
  try {
    atlas=atlas||await world();
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(stamp!==revision||!panel.open)return;
    preview.innerHTML=drawing(atlas,model,selected,[...semiCountries]);
    adjust();
  } catch(error) {
    if(stamp!==revision||!panel.open)return;
    preview.innerHTML='<button type="button" id="orbRetry">Retry loading the globe</button>';
    $('orbRetry').onclick=repaint;
    feedback('Could not draw the globe. Check your connection and retry.');
  } finally {
    if(stamp===revision){preview.setAttribute('aria-busy','false');exportState()}
  }
}

function openGlobe(requested) {
  if(panel.open)return;
  currentKey=m.referenceLayout==='extended'?'10HF':m.referenceLayout==='united'?'00HF':'current';
  choices={...layouts};
  if(currentKey==='current')choices.current=ling?'Custom layout':'Standard map';
  layout.replaceChildren(...Object.entries(choices).map(([id,label])=>new Option(label,id)));
  const modeName=query.get('layout');
  layout.value=['modern','countries'].includes(modeName)?modeName:currentKey;
  if(modeName==='countries'&&/(^|,)\s*(india|bangladesh|pakistan|ind|bgd|pak)\s*(,|$)/i.test(requested||''))layout.value='modern';
  const selected=solo||(mode==='S'&&chosen.length===1?chosen[0]:0);
  let wanted=m.S[selected]?.n || (currentKey==='current'?'United Bengal':'Bengal');
  if(layout.value==='countries'||layout.value==='modern')wanted='';
  if(requested)wanted=keyFor(requested)==='all'?'':requested;
  zoom=0;
  panel.showModal();
  loadLayout(wanted,query.get('semi'));
}

function saveFile(blob,name) {
  const a=document.createElement('a'), url=URL.createObjectURL(blob);
  a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),20000);
}

async function rasterize(src) {
  const url=URL.createObjectURL(src);
  try {
    const image=new Image();
    image.src=url;await image.decode();
    const out=document.createElement('canvas');
    out.width=out.height=4096;
    const context=out.getContext('2d');
    if(!context)throw Error('Canvas unavailable');
    context.drawImage(image,0,0,4096,4096);
    const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
    out.width=out.height=0;
    if(!blob)throw Error('Could not create PNG');
    return blob;
  } finally {URL.revokeObjectURL(url)}
}

async function exportGlobe(png) {
  const svg=preview.querySelector('svg');
  if(!svg||busy)return;
  busy=true;exportState();feedback('Preparing your map…');
  const selected=highlights();
  const main=selected.filter(i=>!semiCountries.has(i));
  const secondary=semiCountries.size?'-semi-'+areaLabel(model,[...semiCountries]):'';
  const clean=(model.label+(main.length?'-'+areaLabel(model,main):'')+secondary).trim().replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/-+$/,'');
  const name=clean+'-globe.'+(png?'png':'svg');
  const stamp=revision;
  try {
    const vector=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'});
    const result=png?await rasterize(vector):vector;
    if(!panel.open || stamp!==revision)return;
    const delivered=await membership.deliver(()=>saveFile(result,name));
    feedback(delivered?'Download started.':'');
  }catch(e) {
    feedback(png?'PNG export failed. Try SVG or reload the editor.':'Unable to export the globe. Please retry.');
  }finally {busy=false;exportState()}
}

$('globeOpen').onclick=()=>openGlobe();
$('orbClose').onclick=()=>panel.close();
panel.addEventListener('close',()=>{
  revision++;preview.replaceChildren();cache.clear();model=null;
});
panel.addEventListener('keydown',event=>event.stopPropagation());
layout.onchange=()=>{
  const wanted=model.isCountry||['countries','modern'].includes(layout.value)?'':model.regions[focusPick.value]?.n;
  zoom=0;
  loadLayout(wanted);
};
focusPick.onchange=()=>{
  $('orbHint').textContent='Choose a province or tap it on the globe.';
  if(!+focusPick.value)zoom=0;
  repaint();
};
preview.addEventListener('click',event=>{
  const region=event.target.closest('[data-globe]');
  if(!region)return;
  if(model.isCountry){toggleCountry(+region.dataset.globe);return}
  focusPick.value=region.dataset.globe;
  focusPick.onchange();
});
for(const id of ['orbInk','orbMid','orbRest','orbLand','orbBorders','orbLines','orbClear','orbLocator'])$(id).oninput=adjust;
$('orbLess').onclick=()=>{zoom=Math.max(0,zoom-1);adjust()};
$('orbMore').onclick=()=>{zoom=Math.min(scales.length-1,zoom+1);adjust()};
$('orbScale').onclick=()=>{zoom=0;adjust()};
$('orbReset').onclick=()=>{
  for(const field of panel.querySelectorAll('input')) {
    if(field.type==='checkbox')field.checked=field.defaultChecked;
    else field.value=field.defaultValue;
  }
  zoom=0;adjust();
};
$('orbSVG').onclick=()=>exportGlobe(false);
$('orbPNG').onclick=()=>exportGlobe(true);
if(query.has('globe')&&!document.querySelector('dialog[open]'))openGlobe(query.get('globe'));
})();
