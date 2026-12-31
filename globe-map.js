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
// with limb arcs. This also works across the antimeridian.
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
    region.polys=toGlobePolygons(outlines[id]);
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


// Coordinates and polygon ranges in the atlas refer to the same ordered
// Natural Earth features. Studio outlines stay independent overlays.
const aseanCodes=['BRN','KHM','IDN','LAO','MYS','MMR','PHL','SGP','THA','TLS','VNM'];
function toGlobePolygons(g) {
  return [g.path.split('M').slice(1).map(part=>{
    const xy=part.slice(0,-1).split(/[ L]/).map(Number);
    for(let j=0;j<xy.length;j+=2){xy[j]=lon(xy[j]);xy[j+1]=lat(xy[j+1])}
    return new Float64Array(xy);
  })];
}
function wholeOutline(board){
  return build({...board,A:board.A.map(i=>i?1:0)},'D')[1];
}

function makeWorld(atlas,extraBoards) {
  const regions={};
  let next=0;
  const add=region=>{regions[++next]=region};
  const custom=(code,n,shape,group,aliases='')=>{
    const center=[lon((shape.x0+shape.x1)/2),lat((shape.y0+shape.y1)/2)];
    add({code,n,shape,group,aliases,center});
  };
  const standard=getBase('10');
  const bengal=Object.keys(standard.S).find(id=>standard.S[id].n==='United Bengal');
  custom('EUB','Extended United Bengal',build(standard,'S')[bengal],'Studio maps','United Bengal');
  custom('UI','United India',wholeOutline(getBase('00HF')),'Studio maps');
  custom('EUI','Extended United India',wholeOutline(getBase('10HF')),'Studio maps');
  add({code:'CN-XZ',n:'Tibet',group:'Studio maps',center:[88.75,31.88],aliases:'Xizang Tibet Autonomous Region'});
  for(const [code,n,x,y,aliases] of atlas.countries) {
    add({code,n,center:[x,y],aliases,group:'Countries and territories',native:true});
  }
  for(const {prefix,label,names,shapes} of extraBoards) {
    for(const [id,s] of Object.entries(names).sort((a,b)=>a[1].n.localeCompare(b[1].n,'en'))) {
      if(shapes[id])custom(prefix+id,s.n,shapes[id],label);
    }
  }
  const byCode=new Map(Object.keys(regions).map(id=>[regions[id].code,+id]));
  return {regions,byCode,label:'World',isCountry:true,world:true,
    asean:aseanCodes.map(c=>byCode.get(c)),centreId:0};
}

function worldIds(board,value) {
  const ids=new Set();
  for(const part of (value||'').split(',')) {
    const name=keyFor(part);
    if(!name)continue;
    if(name==='asean'){for(const id of board.asean)ids.add(id);continue}
    const code={['united bengal']:'EUB',burma:'MMR',uk:'GBR',usa:'USA',ceylon:'LKA'}[name]||name.toUpperCase();
    const id=board.byCode.get(code)||+Object.keys(board.regions).find(i=>keyFor(board.regions[i].n)===name);
    if(id)ids.add(id);
  }
  return [...ids];
}

function bengalASEAN(model,full,semi,light) {
  return model.world&&full.length===1&&model.regions[full[0]].code==='EUB'&&
    !semi.length&&light.length===model.asean.length&&model.asean.every(id=>light.includes(id));
}

// Use representative points for dispersed countries and a spherical mean
// across the date line. Prefer the full highlights as the focal layer.
function worldCenter(model,ids) {
  const points=ids.map(id=>model.regions[id].center);
  if(model.centreId)return model.regions[model.centreId].center;
  if(!points.length)return [84,22];
  if(points.length===1)return points[0];
  let x=0,y=0,z=0;
  for(const [lon,lat] of points){
    const w=Math.cos(lat*RAD);
    x+=w*Math.cos(lon*RAD);y+=w*Math.sin(lon*RAD);z+=Math.sin(lat*RAD);
  }
  if(Math.hypot(x,y,z)<1e-5)return points[0];
  return [Math.atan2(y,x)/RAD,Math.atan2(z,Math.hypot(x,y))/RAD];
}

function globalView(atlas,model,selected,focus) {
  const shapes={},center=worldCenter(model,focus);
  for(const [id,r] of Object.entries(model.regions)){
    if(!r.native&&!selected.includes(+id))continue;
    if(r.shape&&!r.polys)r.polys=toGlobePolygons(r.shape);
    shapes[id]=polygonsFor(atlas,r);
  }
  return {shapes,center};
}
function drawing(atlas,model,selected,semi=[],light=[]) {
  const {regions,isCountry}=model;
  const full=selected.filter(i=>!semi.includes(i)&&!light.includes(i));
  const focus=full.length?full:semi.length?semi:selected;
  const {shapes,center}=model.world?globalView(atlas,model,selected,focus):
    isCountry?countryView(atlas,focus,regions):{shapes:model.shapes,center:centre(model.shapes,selected[0])};
  const project=camera(...center);
  const example=bengalASEAN(model,full,semi,light);
  const title=example?'Extended United Bengal in ASEAN (hypothetical)':selected.length?areaLabel(model,selected)+' in '+model.label:model.label;
  // Draw the studio's custom outlines over the underlying country shapes.
  const order=i=>(model.world&&!regions[i].native?10:0)+
    (regions[i].code==='CN-XZ'?-1:full.includes(+i)?3:semi.includes(+i)?2:light.includes(+i)?1:0);
  const areas=Object.keys(shapes).sort((a,b)=>order(a)-order(b)).map(i=>{
    const path=isCountry?worldPath(shapes[i],project):provincePath(shapes[i],project);
    if(!path)return '';
    const name=regions[i].n+(regions[i].code==='CN-XZ'?' (Tibet Autonomous Region)':'');
    return '<path data-globe="'+i+'" d="'+path+'"><title>'+esc(name)+'</title></path>';
  }).join('');
  const lakes='<path d="'+worldPath(atlas.lakes,project)+'" fill="#fdfdfd" pointer-events="none"/>';
  let locator='';
  if(isCountry&&!model.neighbours&&!model.world) {
    const id=Object.keys(regions).find(i=>regions[i].code==='MDV');
    const [x,y]=project(...countryView(atlas,[+id]).center);
    locator='<circle id="imsOrbLocator" data-globe="'+id+'" cx="'+num(C+R*x)+'" cy="'+num(C+R*y)+'" fill="transparent"><title>Maldives</title></circle>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 2000 2000" role="img">'+
    '<title>'+esc(title)+'</title>'+
    '<desc>Orthographic projection. '+(isCountry&&!model.neighbours?'Country outlines from Natural Earth.':'Scenario boundaries from Indian Map Studio. World map from Natural Earth.')+
    (model.neighbours?' Tibet follows the Tibet Autonomous Region outline.':'')+
    (model.world?' Studio regions are hypothetical overlays.':'')+
    (light.length?' Light highlights include '+esc(areaLabel(model,light))+'.':'')+
    (semi.length?' Semi-highlights include '+esc(areaLabel(model,semi))+'.':'')+'</desc>'+
    '<defs><clipPath id="imsOrbClip"><circle cx="1000" cy="1000" r="997"/></clipPath>'+
    '<radialGradient id="imsOrbSea" cx="45%" cy="36%" r="68%"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fcfcfc"/><stop offset="1" stop-color="#e3e4e6"/></radialGradient>'+
    '<radialGradient id="imsOrbEdge"><stop offset=".80" stop-color="#303849" stop-opacity="0"/><stop offset=".985" stop-color="#303849" stop-opacity=".035"/><stop offset="1" stop-color="#303849" stop-opacity=".14"/></radialGradient></defs>'+
    '<rect id="imsOrbBg" width="2000" height="2000" fill="none"/>'+
    '<g clip-path="url(#imsOrbClip)" fill-rule="evenodd" stroke-linejoin="round" stroke-linecap="round">'+
    '<circle cx="1000" cy="1000" r="997" fill="url(#imsOrbSea)"/>'+
    (model.world?'':'<path id="imsOrbLand" d="'+worldPath(atlas.land,project)+'" stroke="white" stroke-width="1.6"/>')+
    (model.world?'':lakes)+'<g id="imsOrbAreas">'+areas+'</g>'+locator+(model.world?lakes:'')+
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
          <div id="orbWorldTools" hidden>
            <div class="orbActions">
              <button type="button" id="orbExample">Bengal + ASEAN</button>
              <button type="button" id="orbClearMap">Clear</button>
            </div>
            <p id="orbScenario" hidden>Hypothetical map of Extended United Bengal in ASEAN</p>
          </div>
          <div id="orbCountryTitle">Highlight areas</div>
          <div id="orbTone" role="group" aria-label="Highlight strength">
            <button type="button" id="orbFull" aria-pressed="true">Full</button>
            <button type="button" id="orbSemi" aria-pressed="false">Semi</button>
            <button type="button" id="orbLight" aria-pressed="false">Light green</button>
          </div>
          <div id="orbSearchBox" hidden>
            <div class="orbActions">
              <select aria-label="Filter world areas" id="orbWorldScope">
                <option value="all">All areas</option>
                <option value="picked">Selected</option>
                <option value="nation">Countries and territories</option>
                <option value="studio">Studio maps</option>
                <option value="province">Provinces</option>
                <option value="asean">ASEAN members</option>
              </select>
              <button type="button" id="orbASEAN" title="Apply the chosen colour to the 11 ASEAN members">+ ASEAN</button>
            </div>
            <input id="orbSearch" type="search" placeholder="Find a country or region" aria-label="Find a country or region" autocomplete="off">
          </div>
          <div id="orbCountryList" role="group" aria-labelledby="orbCountryTitle"></div>
        </div>
        <div id="orbCentreRow" hidden>
          <label>Centre on<select id="orbWorldCentre"></select></label>
          <p id="orbHorizon" role="status" hidden></p>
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
const layouts={'00HF':'United India','10HF':'Extended United India',countries:'United India & neighbours',modern:'South Asia · present day',...(typeof Census31==='undefined'?{}:{'00TF':'United India · 1931','10TF':'Extended United India · 1931'}),world:'World countries & regions'};
const scales=[1,1.25,1.5,2,2.5,3,4,6,8];
const preview=$('orbPreview'), panel=$('globePanel'), layout=$('orbLayout'), focusPick=$('orbFocus');
let atlas, atlasJob, model, choices, currentKey, revision=0, zoom=0, busy=false;
const cache=new Map();

function world() {
  if(!atlasJob) atlasJob=fetch('./globe-world.json?v=5').then(r=>{
    if(!r.ok) throw Error('World map unavailable');
    return r.json();
  }).then(data=>{
    const decode=polys=>polys.map(poly=>poly.map(decodeRing));
    return {land:decode(data.land),lakes:decode(data.lakes),tibet:decode(data.tibet),index:data.index,countries:data.countries};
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


const pickedCountries=new Set(), semiCountries=new Set(), lightCountries=new Set();
const tones={full:pickedCountries,semi:semiCountries,light:lightCountries};
const countryButtons=$('orbCountryList');
let tone='full';

function setTone(name){
  tone=name;
  for(const id of ['Full','Semi','Light']){
    $('orb'+id).setAttribute('aria-pressed',String(id.toLowerCase()===name));
  }
  $('orbHint').textContent='Choose a colour, then tap a name or area on the globe. Tap again to clear it.';
  updateGroupButton();
}
$('orbFull').onclick=()=>setTone('full');
$('orbSemi').onclick=()=>setTone('semi');
$('orbLight').onclick=()=>setTone('light');

function updateGroupButton(){
  if(!model?.world)return;
  const remove=model.asean.every(i=>tones[tone].has(i));
  $('orbASEAN').textContent=(remove?'−':'+')+' ASEAN';
  $('orbASEAN').title=remove?'Clear the 11 ASEAN members':'Apply the chosen colour to the 11 ASEAN members';
}

function countryMenu(){
  countryButtons.replaceChildren();
  countryButtons.classList.toggle('orbNeighbours',!!model.neighbours);
  countryButtons.classList.toggle('orbWorld',!!model.world);
  if(model.world){worldList();return}
  const entries=[['0',{n:'All nine'}],...Object.entries(model.regions)];
  for(const [id,region] of entries) {
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.country=id;btn.textContent=region.n;
    if(region.code==='CN-XZ')btn.title='Tibet Autonomous Region · Natural Earth';
    countryButtons.append(btn);
  }
}
function highlights() {
  if(model.isCountry)return [...pickedCountries,...semiCountries,...lightCountries].sort((a,b)=>a-b);
  return +focusPick.value?[+focusPick.value]:[];
}

function syncCountries() {
  const count=Object.keys(model.regions).length;
  if(!model.world&&pickedCountries.size===count)pickedCountries.clear();
  const allFull=!pickedCountries.size&&!semiCountries.size&&!lightCountries.size;
  for(const button of countryButtons.children) {
    const id=+button.dataset.country;
    const full=id?pickedCountries.has(id):allFull;
    const semi=id?semiCountries.has(id):semiCountries.size===count;
    const light=id?lightCountries.has(id):lightCountries.size===count;
    button.dataset.tone=full?'full':semi?'semi':light?'light':'none';
    button.setAttribute('aria-pressed',semi||light?'mixed':String(full));
    const region=model.regions[id];
    const name=id?region.n+(model.world&&!region.native?', '+region.group:''):'All nine';
    button.setAttribute('aria-label',name+
      (light?', light green':semi?', semi-highlighted':full?', fully highlighted':''));
  }
  if(model.world){worldSelection();updateGroupButton()}
  repaint();
}

function assignTone(i){
  for(const set of Object.values(tones))set.delete(i);
  tones[tone].add(i);
}
function toggleCountry(i) {
  if(!i) {
    for(const set of Object.values(tones))set.clear();
    if(tone!=='full')for(const id of Object.keys(model.regions))assignTone(+id);
    zoom=0;
  }else if(tones[tone].has(i))tones[tone].delete(i);
  else assignTone(i);
  const n=pickedCountries.size+semiCountries.size+lightCountries.size;
  if(!n||n===Object.keys(model.regions).length)zoom=0;
  syncCountries();
}
countryButtons.onclick=event=>{
  const btn=event.target.closest('[data-country]');
  if(btn)toggleCountry(+btn.dataset.country);
};


// Reuse open editor boards without changing their view or undo history.
function studioBoards() {
  return ['00HF','10HF',...(typeof Census31==='undefined'?[]:['00TF','10TF']),...(currentKey==='current'?['current']:[])].map(key=>{
    const board=boardFor(key);
    return {prefix:key==='00HF'?'UI-':key==='10HF'?'EUI-':key==='00TF'?'UI31-':key==='10TF'?'EUI31-':'MAP-',
      label:board.label,names:board.regions,shapes:board.shapes};
  });
}
const worldScope=$('orbWorldScope'), search=$('orbSearch'), aim=$('orbWorldCentre');
const normalise=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function setWorldFilter(filter='all') {
  worldScope.value=filter;
  search.value='';
  filterWorld();
}
function filterWorld() {
  if(!model?.world)return;
  const q=normalise(search.value), filter=worldScope.value, selected=highlights();
  let visible=0;
  for(const btn of countryButtons.children){
    const id=+btn.dataset.country, r=model.regions[id];
    const matches=filter==='all'||(filter==='picked'&&selected.includes(id))||
      (filter==='nation'&&r.native)||(filter==='studio'&&r.group==='Studio maps')||
      (filter==='province'&&r.shape&&r.group!=='Studio maps')||(filter==='asean'&&model.asean.includes(id));
    btn.hidden=!(matches&&(!q||r.search.includes(q)));
    if(!btn.hidden)visible++;
  }
  countryButtons.dataset.empty=visible?'':filter==='picked'&&!selected.length?'No areas selected':'No matches';
  worldScope.options[1].text='Selected ('+selected.length+')';
}
search.oninput=()=>{
  if(search.value&&worldScope.value==='picked')worldScope.value='all';
  filterWorld();countryButtons.scrollTop=0;
};
worldScope.onchange=()=>{filterWorld();countryButtons.scrollTop=0};
function worldList() {
  for(const [id,r] of Object.entries(model.regions)) {
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.country=id;
    const alias=r.aliases||'';
    r.search=normalise([r.n,r.code,alias,model.asean.includes(+id)?'ASEAN':''].join(' '));
    btn.textContent=r.n;
    if(!r.native){
      const hint=document.createElement('small');hint.textContent=r.group;
      btn.append(hint);
    }
    countryButtons.append(btn);
  }
}
function worldSelection() {
  const selected=highlights(),primary=[...pickedCountries],lights=[...lightCountries];
  $('orbScenario').hidden=!bengalASEAN(model,primary,[...semiCountries],lights);
  if(!selected.includes(model.centreId))model.centreId=0;
  aim.replaceChildren(new Option('Automatic','0'),...selected.map(i=>new Option(model.regions[i].n,i)));
  aim.value=String(model.centreId);
  $('orbCentreRow').hidden=selected.length<2;
  $('orbHorizon').hidden=true;
  filterWorld();
}
aim.onchange=()=>{model.centreId=+aim.value;zoom=0;repaint()};
function showHorizon(selected) {
  const primary=[...pickedCountries],mid=[...semiCountries];
  const coord=worldCenter(model,primary.length?primary:mid.length?mid:selected);
  const project=camera(...coord);
  const hidden=selected.filter(id=>project(...model.regions[id].center)[2]<0);
  $('orbHorizon').hidden=!hidden.length;
  if(hidden.length)$('orbHorizon').textContent=hidden.length+' on the far side. Change the centre to see them.';
}
function applyWorld(wanted,secondary,light) {
  pickedCountries.clear();semiCountries.clear();lightCountries.clear();
  model.centreId=0;zoom=0;
  for(const id of worldIds(model,light))lightCountries.add(id);
  for(const id of worldIds(model,secondary)){lightCountries.delete(id);semiCountries.add(id)}
  for(const id of worldIds(model,wanted)){lightCountries.delete(id);semiCountries.delete(id);pickedCountries.add(id)}
  setTone('full');
  setWorldFilter(highlights().length?'picked':'all');
  countryButtons.scrollTop=0;
  syncCountries();
}
$('orbExample').onclick=()=>{
  $('orbInk').value='#208139';$('orbRest').value='#c7dfbe';$('orbLand').value='#c5c7cb';
  $('orbBorders').checked=true;
  applyWorld('EUB','','ASEAN');
};
$('orbClearMap').onclick=()=>applyWorld('','','');
$('orbASEAN').onclick=()=>{
  const active=tones[tone], remove=model.asean.every(i=>active.has(i));
  for(const id of model.asean){
    if(remove)active.delete(id);
    else assignTone(id);
  }
  setWorldFilter('picked');countryButtons.scrollTop=0;syncCountries();
};
async function loadWorld(wanted,secondary,light) {
  const stamp=++revision;
  model=null;
  $('orbCountries').hidden=true;
  preview.setAttribute('aria-busy','true');
  preview.textContent='Loading world map…';
  feedback('');exportState();
  try{
    atlas=atlas||await world();
    if(stamp!==revision||!panel.open||layout.value!=='world')return;
    if(!cache.has('world'))cache.set('world',makeWorld(atlas,studioBoards()));
    model=cache.get('world');
    $('orbCountries').hidden=false;
    countryMenu();
    if(!wanted&&!secondary&&!light)$('orbExample').click();
    else applyWorld(wanted,secondary,light);
  }catch(error){
    if(stamp!==revision||!panel.open)return;
    preview.innerHTML='<button id="orbRetry" type="button">Retry loading the world map</button>';
    $('orbRetry').onclick=()=>loadWorld(wanted,secondary,light);
    preview.setAttribute('aria-busy','false');
    feedback('Could not load the world map. Please retry.');
  }
}


function loadLayout(wanted,secondary,light) {
  const neighbours=layout.value==='countries';
  const worldwide=layout.value==='world';
  const isCountry=worldwide||neighbours||layout.value==='modern';
  pickedCountries.clear();semiCountries.clear();lightCountries.clear();
  $('orbSearchBox').hidden=$('orbWorldTools').hidden=!worldwide;
  $('orbCentreRow').hidden=true;
  $('orbMidLine').hidden=$('orbCountries').hidden=!isCountry;
  $('orbLocatorLine').hidden=layout.value!=='modern';
  $('orbProvinceField').hidden=isCountry;
  $('orbRestTitle').textContent=neighbours?'Other areas':isCountry?'Other countries':'Other provinces';
  $('orbBorderTitle').textContent=isCountry?'Country borders':'Province borders';
  if(worldwide){loadWorld(wanted,secondary,light);return}
  if(isCountry) {
    if(!cache.has(layout.value))cache.set(layout.value,{
      isCountry,neighbours,regions:neighbours?neighbourRegions():countries,
      label:neighbours?layouts.countries:'South Asia'
    });
    model=cache.get(layout.value);
    countryMenu();
    setTone('full');
    for(const i of countryIds(wanted,model.regions))pickedCountries.add(i);
    for(const i of countryIds(secondary,model.regions)) {
      pickedCountries.delete(i);semiCountries.add(i);
    }
    for(const i of countryIds(light,model.regions)){
      if(!pickedCountries.has(i)&&!semiCountries.has(i))lightCountries.add(i);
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
  if(!model)return;
  const svg=preview.querySelector('svg'), selected=highlights(), scale=scales[zoom];
  $('orbScale').textContent=Math.round(scale*100)+'%';
  $('orbLess').disabled=!zoom;
  $('orbMore').disabled=zoom===scales.length-1;
  $('orbRestLine').hidden=!model.isCountry&&!selected.length;
  if(model.isCountry)$('orbRestTitle').textContent=model.world||lightCountries.size?'Light green':model.neighbours?'Other areas':'Other countries';
  const ink=$('orbInk').value, mid=$('orbMid').value, rest=$('orbRest').value;
  $('orbName').style.setProperty('--dot',pickedCountries.size?ink:semiCountries.size?mid:lightCountries.size?rest:model.world?$('orbLand').value:ink);
  panel.style.setProperty('--orbInk',ink);panel.style.setProperty('--orbMid',mid);
  panel.style.setProperty('--orbLight',rest);
  const fillFor=id=>{
    if(lightCountries.has(id))return rest;
    if(semiCountries.has(id))return mid;
    if(pickedCountries.has(id))return ink;
    if(model.world||lightCountries.size)return $('orbLand').value;
    return !selected.length||selected.includes(id)?ink:rest;
  };
  if(!svg)return;
  const w=2000/scale, off=C-w/2;
  svg.setAttribute('viewBox',[off,off,w,w].join(' '));
  $('imsOrbLand')?.setAttribute('fill',$('orbLand').value);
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
  const extra=semiCountries.size+lightCountries.size;
  const example=bengalASEAN(model,primary,[...semiCountries],[...lightCountries]);
  $('orbName').textContent=example?'Bengal + ASEAN':primary.length===1&&extra?
    model.regions[primary[0]].n+' + '+extra:caption;
  if(model.world)showHorizon(selected);
  $('orbName').title=areaLabel(model,selected);
  preview.setAttribute('aria-busy','true');
  preview.textContent=atlas?'Drawing globe…':'Loading world map…';
  feedback('');
  adjust();exportState();
  try {
    atlas=atlas||await world();
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(stamp!==revision||!panel.open)return;
    preview.innerHTML=drawing(atlas,model,selected,[...semiCountries],[...lightCountries]);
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
  currentKey=m.census1931?(m.referenceLayout==='extended'?'10TF':'00TF'):m.referenceLayout==='extended'?'10HF':m.referenceLayout==='united'?'00HF':'current';
  choices={...layouts};
  if(currentKey==='current')choices.current=ling?'Custom layout':'Standard map';
  layout.replaceChildren(...Object.entries(choices).map(([id,label])=>new Option(label,id)));
  const modeName=query.get('layout');
  layout.value=['modern','countries','world'].includes(modeName)?modeName:currentKey;
  if(modeName==='countries'&&/(^|,)\s*(india|bangladesh|pakistan|ind|bgd|pak)\s*(,|$)/i.test(requested||''))layout.value='modern';
  const selected=solo||(mode==='S'&&chosen.length===1?chosen[0]:0);
  let wanted=m.S[selected]?.n || (currentKey==='current'?'United Bengal':'Bengal');
  if(['countries','modern','world'].includes(layout.value))wanted='';
  if(requested)wanted=keyFor(requested)==='all'?'':requested;
  zoom=0;
  panel.showModal();
  loadLayout(wanted,query.get('semi'),query.get('light'));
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
  const main=selected.filter(i=>!semiCountries.has(i)&&!lightCountries.has(i));
  const secondary=semiCountries.size?'-semi-'+areaLabel(model,[...semiCountries]):'';
  const light=lightCountries.size?'-light-'+areaLabel(model,[...lightCountries]):'';
  const clean=(model.label+(main.length?'-'+areaLabel(model,main):'')+secondary+light).trim().replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/-+$/,'');
  const example=bengalASEAN(model,main,[...semiCountries],[...lightCountries]);
  const name=(example?'Extended-United-Bengal-ASEAN':Array.from(clean).slice(0,75).join(''))+'-globe.'+(png?'png':'svg');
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
  const wanted=!model||model.isCountry||['countries','modern','world'].includes(layout.value)?'':model.regions[focusPick.value]?.n;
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
    else if(field.type==='color')field.value=field.defaultValue;
  }
  zoom=0;adjust();
};
$('orbSVG').onclick=()=>exportGlobe(false);
$('orbPNG').onclick=()=>exportGlobe(true);
if(query.has('globe')&&!document.querySelector('dialog[open]'))openGlobe(query.get('globe'));
})();
