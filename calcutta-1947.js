/* Calcutta on the eve of Partition. Generalized drawing, not a cadastral survey.
 * 1941 census, table I(viii) in the 1951 West Bengal census, printed pp.82–83
 * for ward identity. Pre-change diagram in Ein Blick in die Geschichte Kalkuttas,
 * p.19, for spatial relationships, adjusted to the later roster (esp. 23–27).
 * Keep existing river / district vertices. Coordinates are local map units.
 */
const Calcutta47=(()=>{
 const names=['','Shampukur','Kumartuli','Bartola','Sukea Street','Jorabagan','Jorasanko','Barabazar','Colootola','Muchipara','Bowbazar','Puddapukur','Waterloo Street','Fenwick Bazar','Taltola','Kalinga','Park Street','Baman Bustee','Tangra','Entally','Beniapukur','Ballygunge','Bhowanipur','Kalighat','Alipore','Ekbalpur','Watganj & Hastings','Tollygunge','Beliaghata','Maniktola','Belgachia','Satpukur','Cossipur','Fort William & Maidan'];
 const city=569,south=568,north=570,howrah=565;
 const local=p=>{let [x,y]=xy(p);return [x-6200,y-3690]};
 const point=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)?(y+3690)*10000+x+6200:
  -(Math.round((6200+x)*10000)*100000000+Math.round((3690+y)*10000));
 function draw(board,wards){
  const mesh=geometryFor(board),start=board.A.length;
  const cut={name:'Calcutta · 1947',id:city,start,count:wards?34:2,kind:'calcutta',drop:[],add:[]};
  const id=n=>n===0?start:n>=500?n:!wards||n===1?city:start+n-1;
  const arc=(a,b,...pts)=>{
   if(id(a)===id(b))return;
   const path=pts.map(p=>typeof p==='number'?p:point(...p));
   cut.add.push([id(a),id(b),path.filter((p,i)=>!i||p!==path[i-1])])
  };
  // Slice a shared boundary at labelled river or road junctions. Original
  // vertices are retained, so switching resolution never changes Howrah.
  function border(peer,events){
   let idx=mesh.findIndex(([a,b])=>a===city&&b===peer||b===city&&a===peer);
   let ps=mesh[idx][2].slice();cut.drop.push(idx);
   if(local(ps[0])[1]>local(ps.at(-1))[1])ps.reverse();
   let pieces=[ps[0]],at=0,ends=[];
   for(let i=1;i<ps.length;i++){
    const [x,y]=local(ps[i-1]),[u,v]=local(ps[i]);
    while(at<events.length-1){
     const [n,axis,c]=events[at];
     const t=axis==='x'?(c-x)/(u-x):(c-y)/(v-y);
     if(!(t>=0&&t<=1))break;
     const p=point(x+t*(u-x),y+t*(v-y));
     arc(n,peer,...pieces,p);ends.push(p);pieces=[p];at++
    }
    pieces.push(ps[i])
   }
   if(at!==events.length-1)throw Error('The river or eastern boundary has been edited.');
   arc(events[at][0],peer,...pieces);return ends
  }
  const [r32,r2,r5,r7,r12,r33,west]=border(howrah,[
   [32,'y',5.83],[2,'y',9.1],[5,'y',11.17],[7,'y',12.63],[12,'y',13.98],[33,'y',17.32],[26,'x',25.75],[0]
  ]);
  const [top,e31,e30,e29,east]=border(north,[
   [32,'x',43.02],[31,'y',6.35],[30,'y',8.68],[29,'y',13.92],[28,'y',16.58],[0]
  ]);
  border(south,[[0]]);
  // West, southern suburban limit, Tolly's Nullah, then the eastern fringe.
  arc(26,0,west,[25.5,18.82],[24.89,20.58],[24.76,21.7],[25.62,22.51]);
  arc(25,0,[25.62,22.51],[27.32,24.42],[29.68,26.3]);
  arc(24,0,[29.68,26.3],[30.91,26.59],[31.73,27.13],[32.5,27.27],[33.48,27.93],[34.77,28.31]);
  arc(27,0,[34.77,28.31],[35.51,28.25],[35.88,27.28],[37.48,27.18],[39.88,26.8],[41.11,26.4],[41.94,25.83],[42.14,23.5],[42.46,22.47]);
  arc(21,0,[42.46,22.47],[42.85,21.69],[43.3,21.46],[44.55,21.81],[45.34,21.24]);
  arc(18,0,[45.34,21.24],[46.69,20.93],[47.06,19.44],[47.48,18.92],[48.39,19.01],[48.56,18.62],[48.96,18.12],[49.62,18.25],[49.87,17.7],[49.67,17.29],[49.55,16.69]);
  arc(28,0,[49.55,16.69],[49.69,16.57],east);
  // Northern wards. The only unnumbered polygon is the Maidan / fort.
  arc(32,31,top,[43,3.02],[43.22,3.91],[43.03,4.26],[42.8,4.48]);
  arc(31,30,[42.8,4.48],[44.29,4.81],[45.31,5.43],e31);
  arc(32,30,[42.8,4.48],[42.17,5.14]);
  arc(32,2,r32,[39.28,5.32]);
  arc(32,1,[39.28,5.32],[40.3,5.1],[41.05,4.89],[42.17,5.14]);
  arc(1,30,[42.17,5.14],[42.31,6.03],[42.08,6.46],[42.5,7.17],[42.77,8.27]);
  arc(30,29,[42.77,8.27],[43.73,8.27],[44.53,8.42],[45.71,8.36],e30);
  arc(1,29,[42.77,8.27],[43.2,9.15]);
  arc(2,1,[39.28,5.32],[39.65,6.13],[39.41,7.09],[38.99,8.07],[38.24,9.04]);
  arc(1,3,[38.24,9.04],[41.71,9.56],[42.37,9.42],[42.46,9.02],[43.2,9.15]);
  arc(2,3,[38.24,9.04],[37.73,9.72]);
  arc(2,5,r2,[36.75,9.29],[37.73,9.72]);
  arc(3,5,[37.73,9.72],[38.58,9.91]);
  arc(3,6,[38.58,9.91],[39.92,10.26]);
  arc(3,4,[39.92,10.26],[41.58,11.05],[42.88,11.32]);
  arc(3,29,[43.2,9.15],[43.13,10.51],[42.88,11.32]);
  arc(5,6,[38.58,9.91],[38.24,10.9],[37.73,11.72]);
  arc(5,7,r5,[36.72,11.3],[37.73,11.72]);
  arc(6,8,[37.73,11.72],[38.14,11.77],[39.09,12.08]);
  arc(6,4,[39.92,10.26],[39.75,11.05],[39.09,12.08]);
  arc(4,9,[39.09,12.08],[40.75,12.55],[42.55,12.73]);
  arc(4,29,[42.88,11.32],[42.55,12.73]);
  arc(29,28,[42.55,12.73],[44.11,13.24],[46.6,13.75],e29);
  // Central business and residential wards.
  arc(7,8,[37.73,11.72],[37.1,12.45],[36.97,13.35]);
  arc(7,12,r7,[35.65,12.95],[35.64,13.15],[36.97,13.35]);
  arc(8,9,[39.09,12.08],[38.29,13.91]);
  arc(8,10,[36.97,13.35],[38.29,13.91]);
  arc(9,28,[42.55,12.73],[42.48,13.66],[43.23,14.57]);
  arc(9,19,[43.23,14.57],[42.52,14.77],[41.78,15.18],[40.21,14.87]);
  arc(9,11,[40.21,14.87],[38.29,13.91]);
  arc(10,11,[38.29,13.91],[37.88,15.44]);
  arc(10,12,[36.97,13.35],[36.4,14.91]);
  arc(10,13,[36.4,14.91],[37.88,15.44]);
  arc(11,14,[37.88,15.44],[39.05,15.74],[39.96,15.68]);
  arc(11,19,[39.96,15.68],[40.21,14.87]);
  arc(12,33,r12,[34.02,14.08],[34.76,14.92],[35.42,14.73],[36.4,14.91]);
  arc(13,33,[36.4,14.91],[36.01,16.62]);
  arc(13,14,[37.88,15.44],[37.4,17.16]);
  arc(13,16,[36.01,16.62],[36.49,16.59],[37.08,17.12],[37.4,17.16]);
  arc(14,19,[39.96,15.68],[39.57,16.77]);
  arc(14,15,[37.4,17.16],[38.22,17.02],[38.99,17.39],[39.57,16.77]);
  arc(15,16,[37.4,17.16],[36.99,18.83]);
  arc(15,20,[39.57,16.77],[38.68,18.85]);
  arc(16,33,[36.01,16.62],[35.72,17.76],[35.41,18.72]);
  arc(16,17,[35.41,18.72],[36.99,18.83]);
  arc(15,17,[36.99,18.83],[38.68,18.85]);
  arc(17,20,[38.68,18.85],[38.5,19.82]);
  arc(17,33,[35.41,18.72],[35.29,19.62]);
  arc(17,22,[35.29,19.62],[37.26,19.77]);
  arc(17,21,[37.26,19.77],[38.5,19.82]);
  // East. Keep a single copy of every shared segment for dissolution.
  arc(28,19,[43.23,14.57],[43.82,15.36],[44.06,16]);
  arc(28,18,[44.06,16],[46.22,16.25],[48.56,16.53],[49.55,16.69]);
  arc(19,18,[44.06,16],[43.45,17.21],[42.96,17.61],[42.29,17.75]);
  arc(19,20,[39.57,16.77],[40.38,17.49],[41.02,17.73],[42.29,17.75]);
  arc(18,20,[42.29,17.75],[42.3,18.71],[42.17,20.17]);
  arc(18,21,[42.17,20.17],[43.88,19.98],[44.79,20.32],[45.34,21.24]);
  arc(20,21,[38.5,19.82],[39.55,19.44],[39.94,19.74],[40.36,20.1],[42.17,20.17]);
  // Fort, docks, suburbs and the two sides of Tolly's Nullah.
  arc(26,33,r33,[31.04,17.88],[30.48,18.74]);
  arc(26,24,[30.48,18.74],[30.36,19.07]);
  arc(26,25,[30.36,19.07],[29.45,19.79],[28.63,20.04],[26.81,20.1]);
  arc(26,25,[26.81,20.1],[26.32,21.31],[25.62,22.51]);
  arc(25,24,[30.36,19.07],[30.23,21.55],[29.68,26.3]);
  arc(33,24,[30.48,18.74],[31.6,19.07],[32.28,19.94]);
  arc(33,22,[32.28,19.94],[33.99,19.65],[35.29,19.62]);
  arc(22,24,[32.28,19.94],[32.41,20.58],[33.02,21.11],[33.99,21.49],[34.46,22.07],[34.36,22.92]);
  arc(22,21,[37.26,19.77],[36.97,21.79],[36.76,22.95]);
  arc(22,23,[34.36,22.92],[35.81,22.89],[36.76,22.95]);
  arc(23,21,[36.76,22.95],[36.65,23.72]);
  arc(23,24,[34.36,22.92],[34.04,23.76],[34.24,24.36],[34.19,25.78]);
  arc(23,27,[34.19,25.78],[35.42,25.65],[36.17,25.23],[36.13,24.03],[36.65,23.72]);
  arc(24,27,[34.19,25.78],[34.35,26.78],[34.77,28.31]);
  arc(27,21,[36.65,23.72],[39.09,23.49],[40.22,22.83],[42.46,22.47]);
  return cut
 }

 const modeOf=k=>/[CW]$/.test(k)?k.slice(-1):'';
 const root=k=>k.replace(/[CW]$/,'');
 function make(original,era){
  const b=JSON.parse(JSON.stringify(original)),wards=era==='W';
  const ids=[south,north,city],p=b.D[city]?.p;
  if(!p||ids.some(i=>b.A[i]!==i||b.D[i]?.p!==p||!splitAllowed(b,i)||b.A.filter(d=>d===i).length!==1)||
     geometryFor(b).filter(([a,c])=>a===city||c===city).length!==3)
    throw Error('Start on a map with Kolkata and both 24 Parganas districts still intact in one province.');
  const cut=draw(b,wards),s=cut.start;
  (b.cuts??=[]).push(cut);
  // The 24 Parganas split dates to 1986. Join both parts and the outside
  // remainder atom, without carrying present-day district data into 1947.
  b.A[north]=b.A[s]=south;delete b.D[north];
  b.D[south]={p,n:'24 Parganas',c:'#f1e6cc',division:'Presidency'};
  b.pin.D=b.pin.D.filter(i=>!ids.includes(i));b.fold=b.fold.filter(i=>i!==p);
  b.D[city]={p,n:'Calcutta',division:'Presidency',c:'#f5ab57'};
  if(wards){
   const swatches=['#ffcb72','#88d4bf','#b7b1fa','#80c9f1','#f9a194','#b8de80','#f1acd4'];
   for(let n=1;n<=33;n++){
    const i=n===1?city:s+n-1;b.A[i]=i;
    const used=new Set(cut.add.filter(([a,d])=>a===i||d===i).map(([a,d])=>b.D[i===d?a:d]?.c));
    let c=swatches.slice(n%7).concat(swatches).find(v=>!used.has(v))||'#fde5b4';
    b.D[i]={p,n:n===33?names[n]:String(n).padStart(2,'0')+' '+names[n],division:'Calcutta',origin:'Calcutta · 1947',level:n===33?'precinct':'wards',c:n===33?'#e6ede4':c}
   }
  }
  return b
 }
 
 const byEra={'':'Present day',C:'City limits',W:'32 wards'};
 const markup=`
 <div id="calc47">
  <div class="row between"><b>Calcutta · 1947</b><button type="button" class="link" id="calFit">Locate city</button></div>
  <div role="group" aria-label="Calcutta boundaries" class="calSwitch">
   <button id="calNow">Present day</button><button id="calCity">City limits</button><button id="calWards">32 wards</button>
  </div>
  <div id="calActive" hidden>
   <select id="calJump" aria-label="Zoom to a Calcutta ward"></select>
   <p class="hint" id="calText"></p>
   <button id="calExport" style="width:100%;font-size:12px;padding:6px">Export visible area · PNG</button>
   <details><summary>Reconstruction &amp; sources</summary>
    <p>The city follows a generalized pre-Partition ward layout adjusted to the 1941 census list and the river on this map. Lines are approximate and unsuitable for identifying properties. Other district outlines retain the editor’s base geography.</p>
    <p>Garden Reach, Behala, Jadavpur and the outer Tollygunge municipality return to undivided 24 Parganas. Ward 27 remains inside Calcutta. Fort William &amp; Maidan is a separate precinct. Port and canal returns have no separate land shapes here.</p>
    <p>Each view keeps its own edits in the project. The historical views start without modern figures for the changed districts. Use the province view to enter data.</p>
    <a href="https://dspace.gipe.ac.in/xmlui/bitstream/handle/10973/37906/GIPE-028116.pdf?isAllowed=y&amp;sequence=3#page=106" target="_blank" rel="noopener">1941 ward table ↗</a> ·
    <a href="https://neofelis-verlag.de/media/pdf/10/0b/0e/9783958080140_leseprobeEPgn7zuh7yBFX.pdf#page=17" target="_blank" rel="noopener">Earlier ward diagram ↗</a> · <a href="https://lalib.wb.gov.in/Elibrary_VirtualPath/2/2_488.pdf#page=198" target="_blank" rel="noopener">Ward descriptions ↗</a>
   </details>
  </div>
  <p id="calAlert" role="status" hidden></p>
 </div>`;
 const tabs={'':'calNow',C:'calCity',W:'calWards'};
 function mount(){
  $('history47').insertAdjacentHTML('afterend',markup);
  for(let [v,t] of Object.entries(tabs))$(t).onclick=()=>change(v);
  $('calExport').onclick=()=>imageFile(true,false,false,true);
  $('calFit').onclick=()=>zoomTo();
  $('calJump').onchange=()=>zoomTo(+$('calJump').value);
 }
 function members(){
  const c=m.cuts?.find(c=>c.kind==='calcutta');
  if(!c)return [m.A[city]];
  return [...new Set([m.A[city],...m.A.slice(c.start+1,c.start+c.count-1)])].filter(i=>m.D[i])
 }
 function sync(){
  const v=modeOf(key);
  for(const [e,t] of Object.entries(tabs))$(t).setAttribute('aria-pressed',String(v===e));
  $('calActive').hidden=!v;$('calAlert').hidden=true;
  if(!v)return;
  $('calJump').hidden=v!=='W';
  $('calText').textContent='Approximate reconstruction · Later extensions return to undivided 24 Parganas.'+(v==='W'?' Zoom in or choose a ward to see its full name.':'');
  const selected=$('calJump').value;
  $('calJump').innerHTML='<option value="">All wards · Fit Calcutta</option>'+members().map(i=>'<option value="'+i+'">'+esc(m.D[i].n)+'</option>').join('');
  if(members().includes(+selected))$('calJump').value=selected
 }
 function warn(message){$('calAlert').hidden=false;$('calAlert').textContent=message}
 function zoomTo(id=0){
  const cityIds=members().filter(i=>G.D[i]);
  const ids=id&&cityIds.includes(id)?[id]:cityIds;
  if(!ids.length||!ids.some(i=>visibleProvince(m.D[i].p))){warn('Show the province containing Calcutta first.');return}
  if(solo&&ids.some(i=>m.D[i].p!==solo))switchScope(0);
  localOff();$('names').checked=true;pickMode('D');
  $('calJump').value=id?String(id):'';$('calAlert').hidden=true;
  const gs=ids.map(i=>G.D[i]),x=Math.min(...gs.map(g=>g.x0)),y=Math.min(...gs.map(g=>g.y0)),
   w=Math.max(...gs.map(g=>g.x1))-x,h=Math.max(...gs.map(g=>g.y1))-y;
  autoFit=false;cx=x+w/2;cy=y+h/2;
  z=(id?.61:modeOf(key)==='W'?.88:.7)*baseUnit()/Math.max(w/Math.max(1,canvas.clientWidth-24),h/Math.max(1,canvas.clientHeight-62));
  view()
 }
 function change(era){
  if(!Object.hasOwn(byEra,era))return;
  if(modeOf(key)===era){zoomTo();return}
  const base=root(key),dest=base+era;
  try{
   if(!boards[dest]){
    const original=boards[base]?.m||getBase(base),b=era?make(original,era):original;
    if(!valid(b,base))throw Error('Save the current project and try a fresh Calcutta view.');
    build(b,'D');build(b,'S');boards[dest]={m:b,past:[],next:[]}
   }
  }catch(e){warn(e.message);return}
  endAction();localOff();exploreLevel='P';chosen=[];autoFit=false;$('find').value='';
  key=dest;m=boards[key].m;
  if(solo&&!m.S[solo]){solo=0;scopeReturn=null}
  mode='D';$('lines').checked=true;$('names').checked=true;
  render();zoomTo()
 }
 function nearby(i,g,p,name){
  if((+i!==568&&+i!==565)||!modeOf(key)||z<68)return p;
  const w=canvas.clientWidth*unit/2,h=canvas.clientHeight*unit/2;
  if(Math.abs(cx-p.x)<w&&Math.abs(cy-p.y)<h||Math.abs(cx-6237)>24||Math.abs(cy-3705)>24)return p;
  const [x,y]=+i===568?[6245.3,3717.2]:[6229.8,3699.6];
  if(Math.abs(cx-x)>w-.8||Math.abs(cy-y)>h-.4)return p;
  const d=distance(g,x,y);
  return d>.65?{x,y,d}:p
 }
 function label(k,g,name,unit,measure){
  if(!m.D[k]?.level||m.D[k].level!=='wards')return name;
  const code=name.match(/^([0-9]{2}) /);
  if(!code)return name;
  const layout=fitLabel(g,name,'',measure);
  return layout.cap/unit<9?code[1]:name
 }
 function description(doc){
  if(modeOf(key))doc.insertAdjacentHTML('afterbegin','<desc>Calcutta, circa 1947. Approximate reconstruction from the 1941 census ward roster and an earlier ward diagram. Later suburban additions included in the undivided 24 Parganas. Other boundaries retain base geography.</desc>')
 }
 function consistent(k,b){
  const list=(b.cuts||[]).filter(c=>c.kind==='calcutta'),v=modeOf(k);
  return !v?!list.length:list.length===1&&list[0].id===city&&list[0].count===(v==='W'?34:2)
 }
 return {nearby,consistent,make,root,modeOf,mount,change,zoomTo,sync,label,description}
})();
