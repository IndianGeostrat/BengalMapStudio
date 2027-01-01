// Transfer only the current province's district outlines, never account or project data.
(() => {
 const button=document.createElement('button');
 button.id='bengalElection';
 button.textContent='Use these districts for elections →';
 button.style.cssText='width:100%;margin-top:7px;background:#096857;color:white;font-weight:650';
 document.getElementById('scopeBox').append(button);
 const sync=()=>{button.hidden=!solo||!G.D||!scopeIds().some(i=>{
    const g=G.D[i];return g&&g.x0<=6240&&g.x1>=6240&&g.y0<=3704&&g.y1>=3704;
 })};
 button.onclick=()=>{
   const rows=scopeIds().filter(i=>G.D[i]).map(i=>({studio:String(i),name:m.D[i].n,path:G.D[i].path}));
   if(rows.length<2||rows.length>190){note('Choose a Bengal province with 2–190 districts.');return}
   const key='geostrat.bengal.transfer.'+Date.now();
   try {
     localStorage.setItem(key,JSON.stringify(rows));
     const link=document.createElement('a');link.href='./bengal-constituencies-1947.html?districts='+key.split('.').pop();
     link.target='_blank';link.rel='noopener';document.body.append(link);link.click();link.remove();
     note('Sent '+rows.length+' outlines. If needed, allow a new tab for this site.');
     setTimeout(()=>localStorage.removeItem(key),120000);
   }catch{note('Browser storage is full. Import a labelled square SVG in the constituency editor instead.')}
 };
 sync();
 new MutationObserver(sync).observe(document.getElementById('scopeHead'),{childList:true,characterData:true,subtree:true});
})();