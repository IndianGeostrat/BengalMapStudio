// X close-ups use the same values, scale and summary as the complete poster.
// Partition the visible labels in map coordinates. Each appears on exactly one sheet.
const studioDetails=(()=>{
 const ramps={
  estuary:{name:'Estuary · orange to teal',stops:['#fa3b21','#ff9e42','#fff3c9','#40c5a0','#004e56']},
  peacock:{name:'Peacock',stops:['#f6fadc','#26c3a0','#252354']},
  petal:{name:'Petal',stops:['#fff6df','#ff787b','#54005e']},
  prism:{name:'Prism',stops:['#2c7bb6','#fff5c6','#cf2051']},
  timber:{name:'Cedar',stops:['#fff5b9','#52c679','#003f33']}
 };
 const sets={
  estuary:['#00847d','#ffab44','#475997','#e65739','#78c9ce','#c45995','#936545','#9acc5b'],
  atlas:['#71cdc1','#ffcd61','#92b8ec','#f29189','#bba4e8','#addd87','#ffb164','#ec93bb'],
  citrus:['#ffe05c','#76c4e3','#fc9b65','#8bdf92','#dca7e5','#ec7774','#b4cad8','#64c7a4'],
  prism:['#3358aa','#e24d5d','#ffc047','#603497','#009b87','#e38223','#9fc342','#ca70a5']
 };
 function split(ids,geo){
  const panels=[];
  function visit(part){
   if(part.length<=14){panels.push(part);return}
   const positions=part.map(i=>pole(geo[i]));
   const span=axis=>Math.max(...positions.map(p=>p[axis]))-Math.min(...positions.map(p=>p[axis]));
   const axis=span('x')>span('y')?'x':'y';
   part.sort((a,b)=>pole(geo[a])[axis]-pole(geo[b])[axis]||a-b);
   const mid=Math.ceil(part.length/2);
   visit(part.slice(0,mid));visit(part.slice(mid))
  }
  visit(ids.slice());
  return panels
 }
 let pages=[];
 function prepare(){
  const menu=$('xDetail'),rows=solo?chartRows():shownStates(),ids=Object.keys(rows).map(Number);
  pages=socialOn()||ids.length<15?[]:split(ids,solo?G.D:G.S);
  const bn=mapSettings().paperLanguage==='bn';
  menu.hidden=!pages.length;
  menu.innerHTML='<option value="0">'+(bn?'সম্পূর্ণ মানচিত্র':'Full map')+'</option>'+pages.map((p,j)=>{
   const label=(bn?'বড় করে ':'X close-up ')+(j+1)+' · '+rows[p[0]].n+' +'+(p.length-1);
   return '<option value="'+(j+1)+'">'+esc(label)+'</option>'
  }).join('');
  menu.value='0';
  menu.onchange=()=>{$('posterSheet').innerHTML=provincePoster(selected());$('posterPage').scrollTop=0}
 }
 function selected(){
  const j=Number($('xDetail').value)-1;
  return pages[j]?{ids:pages[j],n:j+1,total:pages.length}:null
 }
 function strip(detail,y,blue,txt,bn){
  const number=n=>bn?String(n).replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(n);
  const title=(bn?'বিস্তারিত অংশ ':'Close-up ')+number(detail.n)+' / '+number(detail.total);
  const note=bn?'সূচক ও পরিসংখ্যান সম্পূর্ণ মানচিত্রের জন্য':'Scale and statistics refer to the full map';
  return '<g transform="translate(34 '+y+')"><rect width="832" height="34" rx="7" fill="'+blue+'"/>'+txt(15,23,title,17,241,760,'white')+txt(815,23,note,15,555,570,'white','end')+'</g>'
 }
 function surroundings(ids,geo,rows,top,h,x,y,k,stroke){
  const set=new Set(ids),paths=[];
  for(const key of Object.keys(rows)){
   const g=geo[key];
   if(!g||set.has(+key)||x+k*g.x1<24||x+k*g.x0>876||y+k*g.y1<top||y+k*g.y0>top+h)continue;
   paths.push('<path d="'+g.path+'"/>')
  }
  return '<defs><clipPath id="detailViewport"><rect x="22" y="'+top+'" width="856" height="'+h+'"/></clipPath></defs><g clip-path="url(#detailViewport)"><g transform="translate('+x+' '+y+') scale('+k+')" fill-rule="evenodd" fill="#c9d4da" stroke="'+stroke+'" stroke-width="'+.55/k+'" opacity=".36">'+paths.join('')+'</g></g>'
 }
 function masthead(h,accent,blue){
  let art='<rect width="900" height="'+h+'" fill="#102e39"/><rect width="900" y="'+h+'" height="4" fill="'+accent+'"/>';
  for(let r of [80,105,135,172,212])art+='<circle cx="797" cy="101" r="'+r+'" fill="none" stroke="#ffffff" stroke-opacity=".105"/>';
  return art
 }
 return {split,prepare,selected,strip,sets,ramps,surroundings,masthead}
})();
