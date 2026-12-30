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

function drawing(atlas,model,focus) {
  const {regions,shapes}=model;
  const project=camera(...centre(shapes,focus));
  const areas=Object.keys(regions).sort((a,b)=>Number(+a===focus)-Number(+b===focus)).map(i=>
    '<path data-globe="'+i+'" d="'+provincePath(shapes[i],project)+'"><title>'+esc(regions[i].n)+'</title></path>'
  ).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 2000 2000" role="img">'+
    '<title>'+esc(focus?regions[focus].n+' in '+model.label:model.label)+'</title>'+
    '<desc>Orthographic projection. Scenario boundaries from Indian Map Studio. World map from Natural Earth.</desc>'+
    '<defs><clipPath id="imsOrbClip"><circle cx="1000" cy="1000" r="997"/></clipPath>'+
    '<radialGradient id="imsOrbSea" cx="45%" cy="36%" r="68%"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fcfcfc"/><stop offset="1" stop-color="#e3e4e6"/></radialGradient>'+
    '<radialGradient id="imsOrbEdge"><stop offset=".80" stop-color="#303849" stop-opacity="0"/><stop offset=".985" stop-color="#303849" stop-opacity=".035"/><stop offset="1" stop-color="#303849" stop-opacity=".14"/></radialGradient></defs>'+
    '<rect id="imsOrbBg" width="2000" height="2000" fill="none"/>'+
    '<g clip-path="url(#imsOrbClip)" fill-rule="evenodd" stroke-linejoin="round" stroke-linecap="round">'+
    '<circle cx="1000" cy="1000" r="997" fill="url(#imsOrbSea)"/>'+
    '<path id="imsOrbLand" d="'+worldPath(atlas.land,project)+'" stroke="white" stroke-width="1.6"/>'+
    '<path d="'+worldPath(atlas.lakes,project)+'" fill="#fdfdfd"/>'+
    '<g id="imsOrbAreas">'+areas+'</g>'+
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
        <label class="orbField">Highlight<select id="orbFocus"></select></label>
        <p id="orbHint">Choose a province or tap it on the globe.</p>
        <div class="orbSection">
          <label class="orbLine">Highlight colour<input id="orbInk" type="color" value="#208139"></label>
          <label class="orbLine" id="orbRestLine">Other provinces<input id="orbRest" type="color" value="#c7dfbe"></label>
          <label class="orbLine">Surrounding land<input id="orbLand" type="color" value="#c5c7cb"></label>
        </div>
        <div class="orbSection">
          <label class="orbLine">Province borders<input id="orbBorders" type="checkbox" checked></label>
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
const layouts={'00HF':'United India','10HF':'Extended United India'};
const scales=[1,1.25,1.5,2,2.5,3,4,6,8];
const preview=$('orbPreview'), panel=$('globePanel'), layout=$('orbLayout'), focusPick=$('orbFocus');
let atlas, atlasJob, model, choices, currentKey, revision=0, zoom=0, busy=false;
const cache=new Map();

function world() {
  if(!atlasJob) atlasJob=fetch('./globe-world.json?v=1').then(r=>{
    if(!r.ok) throw Error('World map unavailable');
    return r.json();
  }).then(data=>{
    const decode=polys=>polys.map(poly=>poly.map(decodeRing));
    return {land:decode(data.land),lakes:decode(data.lakes)};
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

function loadLayout(wanted) {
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
  const svg=preview.querySelector('svg'), focus=+focusPick.value, scale=scales[zoom];
  $('orbScale').textContent=Math.round(scale*100)+'%';
  $('orbLess').disabled=!zoom;
  $('orbMore').disabled=zoom===scales.length-1;
  $('orbRestLine').hidden=!focus;
  $('orbName').style.setProperty('--dot',$('orbInk').value);
  if(!svg)return;
  const w=2000/scale, off=C-w/2;
  svg.setAttribute('viewBox',[off,off,w,w].join(' '));
  $('imsOrbLand').setAttribute('fill',$('orbLand').value);
  $('imsOrbBg').setAttribute('fill',$('orbClear').checked?'none':'#ffffff');
  $('imsOrbGrid').setAttribute('display',$('orbLines').checked?'inline':'none');
  const areas=$('imsOrbAreas'), borders=$('orbBorders').checked;
  areas.setAttribute('stroke-width',(borders?1.65:1.05)/Math.sqrt(scale));
  for(const path of areas.children) {
    const colour=(!focus||+path.dataset.globe===focus)?$('orbInk').value:$('orbRest').value;
    path.setAttribute('fill',colour);
    path.setAttribute('stroke',borders?'#ffffff':colour);
  }
}

async function repaint() {
  const stamp=++revision, focus=+focusPick.value;
  $('orbName').textContent=focus?model.regions[focus].n:model.label;
  preview.setAttribute('aria-busy','true');
  preview.textContent=atlas?'Drawing globe…':'Loading world map…';
  feedback('');
  adjust();exportState();
  try {
    atlas=atlas||await world();
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(stamp!==revision||!panel.open)return;
    preview.innerHTML=drawing(atlas,model,focus);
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
  layout.value=currentKey;
  const selected=solo||(mode==='S'&&chosen.length===1?chosen[0]:0);
  let wanted=m.S[selected]?.n || (currentKey==='current'?'United Bengal':'Bengal');
  if(requested)wanted=keyFor(requested)==='all'?'':requested;
  zoom=0;
  panel.showModal();
  loadLayout(wanted);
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
  const focus=+focusPick.value;
  const clean=(model.label+(focus?'-'+model.regions[focus].n:'')).trim().replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/-+$/,'');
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
  const wanted=model.regions[focusPick.value]?.n;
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
  focusPick.value=region.dataset.globe;
  focusPick.onchange();
});
for(const id of ['orbInk','orbRest','orbLand','orbBorders','orbLines','orbClear'])$(id).oninput=adjust;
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
