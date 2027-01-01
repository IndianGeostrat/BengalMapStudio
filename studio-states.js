// Form states from a political, numeric or category map. Keep district IDs and the current theme.
function stateInputs(prefix, prior) {
  const cfg=opts(m);
  if(!['number','category'].includes(cfg.theme))return '';
  const options=(cfg.categories||[]).map((g,i)=>'<option value="'+i+'" '+(+prior?.category===i?'selected':'')+'>'+esc(catName(g,cfg.catLocale))+'</option>').join('');
  return '<div class="row" style="flex-wrap:wrap;width:100%;gap:6px">'+
    (cfg.theme==='category'?'<select id="'+prefix+'Class" style="flex:1 1 145px;min-width:0" aria-label="State category"><option value="-1">No category</option>'+options+'</select>':'')+
    '<input id="'+prefix+'Amount" value="'+esc(prior?.value||'')+'" maxlength="28" inputmode="decimal" placeholder="State value (optional)" aria-label="State value" style="flex:1 1 130px;min-width:0"></div>';
}
function stateEntry(prefix) {
  const amount=$(prefix+'Amount'),group=$(prefix+'Class');
  if(!amount)return {};
  const value=amount.value.trim();
  if(value&&!numeric(value)){
    amount.setCustomValidity('Enter a number or leave this blank.');
    amount.oninput=()=>amount.setCustomValidity('');
    amount.reportValidity();amount.focus();return null;
  }
  return {value:value?cleanNum(value):'',category:group?+group.value:-1};
}
function setupStateDialog(make) {
  $('gOptions')?.remove();
  $('gBuild').insertAdjacentHTML('afterend','<div id="gOptions">'+stateInputs('g')+'</div>');
  $('gOptions').hidden=!$('gAmount');
  if(make&&mode==='S'&&chosen.length)for(const d of groupRows)if(chosen.includes(d.p))picked.add(d.k);
}
function startState(){
  if(solo){
    const ids=chosen.slice(),parent=solo;
    switchScope(0);pickMode('D');chosen=ids;refresh();
    showGroups(true);$('gParent').value=String(parent);listGroups();return;
  }
  showGroups(true);
}
function applyForState(){
  $('applyData').click();
  if($('dataBox').open)return;
  if($('posterDialog').open)$('posterDialog').close();
  startState();
}
