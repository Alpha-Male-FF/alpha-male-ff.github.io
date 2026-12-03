/* Compact phone cards, progressive rows and native desktop table sorting. */
(()=>{
 const controllers=new WeakMap();
 function readableHead(h){const key=h.replace(/[▼▲]/g,'').trim();return ({W:'Wins',L:'Losses',T:'Ties',PF:'Points for',PA:'Points against','Avg PF':'Points / game','Win %':'Win rate',Diff:'Differential'})[key]||key}
 function copyCell(cell){const node=document.createElement('span');node.className='readingCell';for(const child of cell.childNodes)node.append(child.cloneNode(true));const originals=[...cell.querySelectorAll('a,button')];node.querySelectorAll('a,button').forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();originals[i]?.click()}));return node}
 function readingList(t,state,rows,heads,identity){
 const signature=rows.map(r=>[...r.cells].filter(c=>!c.classList.contains('phoneRowAction')).map(c=>c.innerHTML).join('|')).join(';;')+'@'+state.limit;
 if(state.readingSignature===signature)return;state.readingSignature=signature;
 if(!state.list){state.list=document.createElement('div');state.list.className='readingList';state.list.setAttribute('role','list');t.after(state.list);t.classList.add('hasReadingList')}
 const frag=document.createDocumentFragment();
 for(const [ri,r] of rows.entries()){if(ri>=state.limit)break;const cells=[...r.cells].filter(c=>!c.classList.contains('phoneRowAction'));if(!cells.length)continue;
 const item=document.createElement('article');item.className='readingRow';item.setAttribute('role','listitem');
 if(cells.length!==heads.length||cells.some(c=>c.colSpan>1)){item.textContent=r.textContent;frag.append(item);continue}
 const score=heads.findIndex((h,i)=>i!==identity&&/^(titles|w$|wins|record|pf|points|score|rating|elo|projected|recent weekly pts|average|avg|rank|seed|finish)/i.test(h.replace(/[▼▲]/g,'').trim()));const metric=score>=0?score:heads.findIndex((h,i)=>i!==identity);
 const top=document.createElement('div');top.className='readingRowTop';const name=document.createElement('div');name.className='readingIdentity';name.append(copyCell(cells[identity]));top.append(name);
 if(metric>=0){const value=document.createElement('div');value.className='readingMetric';value.append(copyCell(cells[metric]));const label=document.createElement('small');label.textContent=readableHead(heads[metric]);value.append(label);top.append(value)}item.append(top);
 const remaining=heads.map((h,i)=>i).filter(i=>i!==identity&&i!==metric&&!/^(rank|#|t|ties)$/i.test(heads[i]));
 const meta=document.createElement('div');meta.className='readingMeta';for(const i of remaining.slice(0,2)){const part=document.createElement('span');part.append(readableHead(heads[i])+': ',copyCell(cells[i]));meta.append(part)}if(meta.childNodes.length)item.append(meta);
 if(remaining.length>2){const d=document.createElement('details');d.className='readingDetails';const sum=document.createElement('summary');sum.textContent='All stats';d.append(sum);const dl=document.createElement('dl');heads.forEach((h,i)=>{const dt=document.createElement('dt');dt.textContent=readableHead(h);const dd=document.createElement('dd');dd.append(copyCell(cells[i]));dl.append(dt,dd)});d.append(dl);item.append(d)}frag.append(item)
 }state.list.replaceChildren(frag);
 }

 function enhance(root=document){for(const t of root.querySelectorAll('table')){
 const ths=[...t.querySelectorAll('thead th')],heads=ths.map(x=>x.textContent.trim());if(!heads.length)continue;
 let state=controllers.get(t);if(!state){state={limit:10};controllers.set(t,state);
 if(ths.some(th=>th.querySelector('button')||th.getAttribute('role')==='button')&&!t.dataset.mobileSort){t.dataset.mobileSort='true';const label=document.createElement('label');label.className='mobileTableSort';label.textContent='Sort by';const select=document.createElement('select');select.setAttribute('aria-label','Sort table by');select.append(new Option('Choose column…',''));heads.forEach((h,i)=>select.append(new Option(h,String(i))));select.onchange=()=>{if(select.value!=='')(ths[+select.value].querySelector('button')||ths[+select.value]).click()};label.append(select);t.before(label)}
 const more=document.createElement('button');more.className='phoneMoreRows';more.type='button';more.onclick=()=>{const index=state.limit;state.limit+=10;enhance(root);const next=state.list?.children[index];if(matchMedia('(max-width:900px)').matches)next?.scrollIntoView({block:'start',behavior:'smooth'})};t.after(more);state.more=more;
 }
 const rows=[...t.querySelectorAll('tbody tr')];let identity=heads.findIndex(h=>/^(manager|team|player|owner|matchup)\b/i.test(h));if(identity<0)identity=0;
 const primary=[identity,...heads.map((h,i)=>i).filter(i=>i!==identity&&!/^(T|ties|games)$/i.test(heads[i])).slice(0,4)];
 for(const [ri,r] of rows.entries()){
 r.classList.toggle('phoneRowHidden',ri>=state.limit);const cells=[...r.cells].filter(c=>!c.classList.contains('phoneRowAction'));if(cells.length<2||cells.some(c=>c.colSpan>1))continue;
 cells.forEach((c,i)=>{if(c.dataset.label!==heads[i])c.dataset.label=heads[i]||'Value';c.classList.toggle('phoneIdentity',i===identity);c.classList.toggle('phoneSecondary',!primary.includes(i))});
 if(cells.some((c,i)=>!primary.includes(i))&&!r.querySelector('.phoneRowDetails')){const b=document.createElement('button');b.type='button';b.className='phoneRowDetails';b.textContent='More stats +';b.setAttribute('aria-expanded','false');b.onclick=()=>{const open=r.classList.toggle('phoneExpanded');b.textContent=open?'Fewer stats −':'More stats +';b.setAttribute('aria-expanded',String(open))};const cell=document.createElement('td');cell.className='phoneRowAction';cell.append(b);r.append(cell)}
 }
 readingList(t,state,rows,heads,identity);
 state.more.hidden=rows.length<=state.limit;const text='Show '+Math.min(10,rows.length-state.limit)+' more · '+Math.min(state.limit,rows.length)+' of '+rows.length;if(state.more.textContent!==text)state.more.textContent=text;
 }}
 window.AMFLPhoneTables={enhance};let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;enhance()})}}).observe(document.body,{childList:true,subtree:true});enhance();
})();
