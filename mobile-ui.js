/* Phone-first navigation and readable chart alternatives. Desktop navigation is retained. */
(()=>{
 const nav=document.querySelector('#nav'), content=document.querySelector('#content');
 if(nav){
  const menu=document.createElement('dialog');menu.id='phoneMenu';menu.setAttribute('aria-label','All league pages');
  menu.innerHTML='<div class="phoneMenuHeading"><h2>Explore AMFL</h2><button type="button" aria-label="Close menu">Close ✕</button></div><nav aria-label="All pages"></nav>';
  menu.querySelector('button').onclick=()=>menu.close();
  for(const original of nav.children){const b=original.cloneNode(true);b.removeAttribute('class');if(b.tagName==='BUTTON')b.onclick=()=>{original.click();menu.close()};menu.querySelector('nav').append(b)}
  const theme=document.createElement('button');theme.textContent='Switch light / dark theme';theme.onclick=()=>document.querySelector('#themeToggle')?.click();menu.querySelector('nav').append(theme);document.body.append(menu);
  const trigger=document.createElement('button');trigger.className='phoneMenuButton';trigger.textContent='Menu ☰';trigger.setAttribute('aria-label','Open all pages');trigger.onclick=()=>menu.showModal();document.querySelector('.topinner').append(trigger);
  const bottom=document.createElement('nav');bottom.className='phoneBottomNav';bottom.setAttribute('aria-label','Main mobile navigation');
  const items=[['home','⌂','Home'],['live','ϟ','Live'],['research','▥','Research'],['managers','♟','Managers'],['more','☰','More']];
  for(const [page,icon,label] of items){const b=document.createElement('button');b.dataset.destination=page;b.innerHTML='<span aria-hidden="true">'+icon+'</span>'+label;b.onclick=()=>page==='more'?menu.showModal():nav.querySelector('[data-page="'+page+'"]').click();bottom.append(b)}document.body.append(bottom);
  const sync=()=>{const page=document.body.dataset.page||'home';bottom.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.destination===page?'page':'false'));if(menu.open)menu.close()};new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-page']});sync();
 }
 if(!nav&&new URLSearchParams(location.search).get('embedded')!=='1'){const bottom=document.createElement('nav');bottom.className='phoneBottomNav';bottom.setAttribute('aria-label','Main mobile navigation');for(const [hash,icon,label] of [['home','⌂','Home'],['live','ϟ','Live'],['research','▥','Research'],['managers','♟','Managers'],['players','♜','Players']]){const a=document.createElement('a');a.href='/#'+hash;a.innerHTML='<span aria-hidden="true">'+icon+'</span>'+label;bottom.append(a)}document.body.append(bottom)}
 document.addEventListener('focusin',e=>{const path=e.composedPath();document.body.classList.toggle('phoneTyping',path.some(x=>x.tagName==='INPUT'||x.tagName==='TEXTAREA'))});document.addEventListener('focusout',()=>document.body.classList.remove('phoneTyping'));
 function charts(){for(const svg of document.querySelectorAll('.chartcanvas svg,.svgchart svg')){if(svg.dataset.phoneReady)continue;svg.dataset.phoneReady='true';const values=[...svg.querySelectorAll('circle title')].map(t=>t.textContent);if(!values.length)continue;const details=document.createElement('details');details.className='phoneChartData';details.innerHTML='<summary>Read chart values</summary>';const list=document.createElement('ul');for(const value of values){const li=document.createElement('li');li.textContent=value;list.append(li)}details.append(list);svg.after(details)}
 for(const frame of document.querySelectorAll('iframe[title="Players and trades dashboard"]')){frame.classList.add('seamlessPlayers');if(!frame.dataset.phoneReady){frame.dataset.phoneReady='true';frame.src='./player-history.html?embedded=1';frame.setAttribute('scrolling','no')}}}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='amfl-player-height')return;const frame=document.querySelector('.seamlessPlayers');if(frame?.contentWindow===e.source&&Number.isFinite(e.data.height))frame.style.height=Math.min(100000,Math.max(400,e.data.height))+'px'});
 let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;charts()})}}).observe(content||document.body,{childList:true,subtree:true});charts();
 if(new URLSearchParams(location.search).get('embedded')==='1'){document.body.classList.add('embeddedPlayers');const send=()=>parent.postMessage({type:'amfl-player-height',height:document.documentElement.scrollHeight},location.origin);new ResizeObserver(send).observe(document.body);send()}
})();
