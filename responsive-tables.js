/* Compact phone cards, progressive rows and native desktop table sorting. */
(()=>{
 const controllers=new WeakMap();
 function enhance(root=document){for(const t of root.querySelectorAll('table')){
 const ths=[...t.querySelectorAll('thead th')],heads=ths.map(x=>x.textContent.trim());if(!heads.length)continue;
 let state=controllers.get(t);if(!state){state={limit:10};controllers.set(t,state);
 if(ths.some(th=>th.querySelector('button')||th.getAttribute('role')==='button')&&!t.dataset.mobileSort){t.dataset.mobileSort='true';const label=document.createElement('label');label.className='mobileTableSort';label.textContent='Sort by';const select=document.createElement('select');select.setAttribute('aria-label','Sort table by');select.append(new Option('Choose column…',''));heads.forEach((h,i)=>select.append(new Option(h,String(i))));select.onchange=()=>{if(select.value!=='')(ths[+select.value].querySelector('button')||ths[+select.value]).click()};label.append(select);t.before(label)}
 const more=document.createElement('button');more.className='phoneMoreRows';more.type='button';more.onclick=()=>{const next=t.querySelectorAll('tbody tr')[state.limit];state.limit+=10;enhance(root);if(matchMedia('(max-width:900px)').matches)next?.scrollIntoView({block:'start',behavior:'smooth'})};t.after(more);state.more=more;
 }
 const rows=[...t.querySelectorAll('tbody tr')];let identity=heads.findIndex(h=>/^(manager|team|player|owner|matchup)\b/i.test(h));if(identity<0)identity=0;
 const primary=[identity,...heads.map((h,i)=>i).filter(i=>i!==identity&&!/^(T|ties|games)$/i.test(heads[i])).slice(0,4)];
 for(const [ri,r] of rows.entries()){
 r.classList.toggle('phoneRowHidden',ri>=state.limit);const cells=[...r.cells].filter(c=>!c.classList.contains('phoneRowAction'));if(cells.length<2||cells.some(c=>c.colSpan>1))continue;
 cells.forEach((c,i)=>{if(c.dataset.label!==heads[i])c.dataset.label=heads[i]||'Value';c.classList.toggle('phoneIdentity',i===identity);c.classList.toggle('phoneSecondary',!primary.includes(i))});
 if(cells.some((c,i)=>!primary.includes(i))&&!r.querySelector('.phoneRowDetails')){const b=document.createElement('button');b.type='button';b.className='phoneRowDetails';b.textContent='More stats +';b.setAttribute('aria-expanded','false');b.onclick=()=>{const open=r.classList.toggle('phoneExpanded');b.textContent=open?'Fewer stats −':'More stats +';b.setAttribute('aria-expanded',String(open))};const cell=document.createElement('td');cell.className='phoneRowAction';cell.append(b);r.append(cell)}
 }
 state.more.hidden=rows.length<=state.limit;const text='Show '+Math.min(10,rows.length-state.limit)+' more · '+Math.min(state.limit,rows.length)+' of '+rows.length;if(state.more.textContent!==text)state.more.textContent=text;
 }}
 window.AMFLPhoneTables={enhance};let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;enhance()})}}).observe(document.body,{childList:true,subtree:true});enhance();
})();
