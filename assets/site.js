(() => {
'use strict';
const q=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const root=document.documentElement, lang=q('.language'),theme=q('.theme'),web=/^https?:$/.test(location.protocol);
const en=()=>root.lang==='en', t=(z,a)=>en()?a:z;
const field=q('#query'), groups=all('.group');
const actions=[];
const def=()=>{for(const fn of actions)fn()};
const save=(name,v)=>{try{localStorage.setItem(name,v)}catch{}};
const attrs=all('[data-aria]').map(el=>[el,el.getAttribute('aria-label')]);
const local=all('a[href]').filter(a=>!a.hasAttribute('download')&&!a.getAttribute('href').startsWith('#')&&a.getAttribute('href').includes('index.html')&&(web?a.origin===location.origin:a.protocol==='file:'));
function updateLanguage(){
 for(const [el,label]of attrs)el.setAttribute('aria-label',t(label,el.dataset.aria));
 for(const a of local){
  let u=new URL(a.href);
  if(web)u.pathname=u.pathname.replace(/index\.html$/,'');
  if(en())u.searchParams.set('lang','en');else u.searchParams.delete('lang');
  a.href=u.href;
 }
 if(field)field.placeholder=t('搜索标题或关键词','Search notes');
 if(q('.wechat summary'))q('.wechat summary').title=t('查看微信号','Show WeChat ID');
 if(q('.mail'))q('.mail').title='2030396508@qq.com';
 def();
}
lang.onclick=()=>{
 root.lang=en()?'zh-CN':'en';save('xl-lang',root.lang);
 const url=new URL(location.href);
 if(en())url.searchParams.set('lang','en');else url.searchParams.delete('lang');
 try{history.replaceState(null,'',url)}catch{}
 updateLanguage();
};
function setTheme(){
 theme.title=root.dataset.theme==='dark'?t('切换浅色模式','Light mode'):t('切换深色模式','Dark mode');
 theme.setAttribute('aria-label',theme.title);
}
actions.push(setTheme);
theme.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';save('xl-theme',root.dataset.theme);setTheme()};
async function copyText(value){
 try{await navigator.clipboard.writeText(value);return true}catch{}
 const ta=document.createElement('textarea');ta.value=value;ta.style.cssText='position:fixed;left:-200vw;top:0';document.body.append(ta);ta.select();
 let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();return ok;
}
function notice(el,msg){el.textContent=msg;clearTimeout(el.timer);el.timer=setTimeout(()=>el.textContent='',2500)}
const chat=q('.wechat');if(chat){
 q('.copy-contact').onclick=async()=>notice(q('small',chat),await copyText(q('code',chat).textContent)?t('微信号已复制','WeChat ID copied'):t('请选择微信号并复制','Select the ID to copy'));
 document.addEventListener('click',e=>{if(!chat.contains(e.target)) chat.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&chat.open){chat.open=false;q('summary',chat).focus()}});
}
if(field){
 const filters=all('[data-filter]'),normalize=x=>x.toLowerCase().normalize('NFKC').replace(/π/g,'pi').replace(/[.·_\s–—-]/g,'');
 let group='all';
 const rows=groups.map(section=>[section,all('[data-search]',section).map(row=>[row,normalize(q('h2',section).textContent+' '+(row.closest('.subfolder')?.dataset.name||'')+' '+row.textContent+' '+row.dataset.search)])]);
 function update(){
  const terms=field.value.trim().split(/\s+/).map(normalize);
  let total=0;
  for(const btn of filters)btn.setAttribute('aria-pressed',String(group===btn.dataset.filter));
  for(const [section,items]of rows){
   let count=0,extra=0;
   for(const [row,text]of items){
    const absent=(group!=='all'&&group!==section.id)||!terms.every(x=>text.includes(x));
    row.hidden=absent;
    if(!absent){count++;if(row.matches('.file-row'))extra++}
   }
   for(const folder of all('.subfolder',section)){
    folder.hidden=!q('[data-search]:not([hidden])',folder);
    if(field.value.trim()&&!folder.hidden){
     if(!folder.dataset.prior)folder.dataset.prior=folder.open?'open':'shut';
     folder.open=true;
    }else if(folder.dataset.prior){
     folder.open=folder.dataset.prior==='open';delete folder.dataset.prior;
    }
   }
   const more=q('.attachments',section);
   if(more){
    more.hidden=extra===0;
    q('summary>span:last-of-type',more).textContent=extra;
    if(field.value.trim())more.open=extra>0;
    else if(more.dataset.searched)more.open=false;
    more.dataset.searched=field.value.trim();
   }
   section.hidden=!count;total+=count;
  }
  q('.groups').classList.toggle('selected',groups.filter(el=>!el.hidden).length===1);
  q('#empty').hidden=total!==0;
  q('.count').textContent=field.value.trim()||group!=='all'?t(total+' 项',total+(total===1?' result':' results')):t('7 个分类','7 topics');
 }
 function choose(key){
  group=key;let url=new URL(location.href);url.hash=key==='all'?'':key;
  if(field.value)url.searchParams.set('q',field.value);else url.searchParams.delete('q');
  try{history.replaceState(null,'',url)}catch{}
  update();
 }
 function restore(){
  const key=location.hash.slice(1);group=groups.some(x=>x.id===key)?key:'all';
  field.value=new URLSearchParams(location.search).get('q')||'';update();
  if(group!=='all')requestAnimationFrame(()=>scrollTo({top:0,behavior:'instant'}));
 }
 for(const btn of filters)btn.onclick=()=>choose(btn.dataset.filter);
 for(const a of all('.roadmap a[href*="#"]'))a.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
  const key=a.hash.slice(1);if(!groups.some(g=>g.id===key))return;
  ev.preventDefault();field.value='';q('.roadmap').open=false;choose(key);
  q('[data-filter="'+key+'"]').focus({preventScroll:true});q('.filter').scrollIntoView({block:'start'});
 });
 field.oninput=()=>choose(group);
 q('#empty button').onclick=()=>{field.value='';choose('all');field.focus()};
 document.addEventListener('keydown',ev=>{if(ev.key==='/'&&ev.target!==field&&!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();field.focus()}});
 q('.search').hidden=false;q('.filter').hidden=false;
 restore();actions.push(update);addEventListener('hashchange',restore);
 addEventListener('pageshow',ev=>{if(!ev.persisted)restore()});
}
const prose=q('.source-text');
if(prose){
 const nav=q('#contents'),toc=q('.toc-btn'),copy=q('.copy'),progress=q('.reading-progress');
 copy.hidden=false;copy.onclick=async()=>{
  const u=web?location.origin+location.pathname.replace(/index\.html$/,''):q('[rel=canonical]').href;
  notice(q('.copy-status'),await copyText(u)?(web?t('已复制','Copied'):t('已复制发布后的网址','Published URL copied')):u);
 };
 const headings=all('article > #note-title,.source-text [id^="section-"]');
 const links=all('#contents .toc-row > a');
 const map=new Map();
 const compact=matchMedia('(max-width:800px)');
 let active=null, pending=false, visible=null;
 function expanded(btn,on){btn.setAttribute('aria-expanded',String(on))}
 function setFold(btn,panel,on){
  expanded(btn,on);
  panel.hidden=!on;
 }
 function foldButton(panel,name){
  const btn=document.createElement('button');
  btn.className='fold';btn.type='button';btn.setAttribute('aria-controls',panel.id);
  btn.setAttribute('aria-label',name);expanded(btn,true);
  return btn;
 }
 for(const [pos,h] of headings.entries()){
  const body=h.id==='note-title'?prose:h.nextElementSibling;
  const a=links[pos], row=a?.parentElement;
  const sub=row?.nextElementSibling?.classList.contains('toc-branch')?row.nextElementSibling:null;
  const title=a?.textContent||h.textContent;
  const btn=foldButton(body,title);
  h.classList.add('foldable');h.prepend(btn);
  const item={h,body,btn,row,a,sub};map.set(h.id,item);
  h.addEventListener('click',event=>{
   if(event.target.closest('a')||(!event.target.closest('button')&&getSelection()?.type==='Range'))return;
   openSection(item,body.hidden);request();
  });
  if(sub){
   const branch=foldButton(sub,title);
   branch.className='toc-toggle';branch.lang='zh-CN';
   row.prepend(branch);item.branch=branch;
   branch.onclick=()=>{
    setFold(branch,sub,sub.hidden);
    highlight(false);
   };
  }
 }
 actions.push(()=>{copy.title=copy.getAttribute('aria-label')});
 function openSection(item,on){
  setFold(item.btn,item.body,on);
  visible=null;
  if(on)prose.dispatchEvent(new Event('foldopen'));
 }
 function reveal(hash,go){
  const dest=map.get(hash.slice(1));
  if(!dest)return;
  let changed=false;
  for(let panel=dest.body; panel;panel=panel.parentElement?.closest('.section-body,#note-body')){
   if(!panel.hidden)continue;
   const item=map.get(panel===prose?'note-title':panel.previousElementSibling.id);
   openSection(item,true);changed=true;
  }
  for(let group=dest.row?.closest('.toc-branch');group;group=group.parentElement?.closest('.toc-branch')){
   if(group.hidden)setFold(q('button',group.previousElementSibling),group,true);
  }
  if(go||changed)dest.h.scrollIntoView({block:'start',behavior:'instant'});
  request();
 }
 if(toc){
  const panel=toc.parentElement;
  const tip=document.createElement('div');
  tip.className='toc-tip';tip.hidden=true;tip.setAttribute('aria-hidden','true');
  document.body.append(tip);
  let delay, remembered=0, previous=null, pinned=true;
  try{pinned=localStorage.getItem('xl-outline')!=='closed'}catch{}
  function clearTip(){clearTimeout(delay);tip.hidden=true}
  function hint(event){
   clearTip();
   const el=event.target.closest('a,.toc-btn');
   if(!el||event.pointerType==='touch'||(el!==toc&&el.scrollWidth<=el.clientWidth))return;
   delay=setTimeout(()=>{
    const r=el.getBoundingClientRect();
    if(!r.width||r.bottom<0||r.top>innerHeight)return;
    tip.textContent=el===toc?toc.getAttribute('aria-label'):el.textContent;
    tip.className='toc-tip';tip.hidden=false;
    const w=tip.offsetWidth,h=tip.offsetHeight;
    let x=r.right+12,y=r.top+(r.height-h)/2;
    if(el===toc||x+w>innerWidth-12){
     x=Math.max(10,Math.min(r.left,innerWidth-w-12));
     if(r.top>h+10){tip.classList.add('above');y=r.top-h-8}
     else{tip.classList.add('below');y=r.bottom+8}
    }
    tip.style.left=x+'px';tip.style.top=Math.max(6,Math.min(y,innerHeight-h-6))+'px';
   },350)
  }
  for(const event of ['pointerover','focusin'])panel.addEventListener(event,hint);
  for(const event of ['pointerout','focusout','click'])panel.addEventListener(event,clearTip);
  nav.addEventListener('scroll',clearTip,{passive:true});
  addEventListener('scroll',clearTip,{passive:true});
  addEventListener('resize',clearTip);
  const isOpen=()=>toc.getAttribute('aria-expanded')==='true';
  function label(){
   toc.setAttribute('aria-label',isOpen()?t('收起目录','Collapse contents'):t('展开目录','Expand contents'));
  }
  function show(open){
   clearTip();
   if(!open&&isOpen()){
    remembered=nav.scrollTop;previous=active;
    if(nav.contains(document.activeElement))toc.focus({preventScroll:true});
   }
   expanded(toc,open);label();
   if(open){
    nav.scrollTop=remembered;
    highlight(active!==previous);
   }
  }
  toc.hidden=false;
  show(!compact.matches&&pinned);
  actions.push(label);
  toc.onclick=()=>{
   show(!isOpen());
   if(!compact.matches){
    pinned=isOpen();save('xl-outline',pinned?'open':'closed');
   }
  };
  compact.addEventListener('change',()=>show(!compact.matches&&pinned));
  panel.addEventListener('click',ev=>{if(ev.target===panel&&compact.matches)show(false)});
  document.addEventListener('focusin',ev=>{
   if(compact.matches&&isOpen()&&!panel.contains(ev.target))show(false);
  });
  document.addEventListener('keydown',ev=>{
   if(ev.key!=='Escape'||document.querySelector('dialog[open]'))return;
   if(!tip.hidden){clearTip();if(!compact.matches)return}
   if(isOpen()&&(compact.matches||panel.contains(document.activeElement))){
    show(false);toc.focus({preventScroll:true});
   }
  });
  nav.addEventListener('click',ev=>{
   const a=ev.target.closest('a');
   if(!a||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;
   ev.preventDefault();if(compact.matches)show(false);
   if(location.hash!==a.hash)try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}
   reveal(a.hash,true);
   const target=map.get(a.hash.slice(1));
   if(compact.matches)target.btn.focus({preventScroll:true});
  });
 }
 let marked=null;
 function highlight(scroll){
  if(!nav||!active)return;
  let row=active.row;
  while(row.closest('.toc-branch[hidden]'))row=row.closest('.toc-branch[hidden]').previousElementSibling;
  if(marked!==row){
   marked?.classList.remove('current');
   marked?.querySelector('a').removeAttribute('aria-current');
   row.classList.add('current');row.querySelector('a').setAttribute('aria-current','location');marked=row;
  }
  if(!scroll||!nav.clientHeight)return;
  const r=row.getBoundingClientRect(), box=nav.getBoundingClientRect();
  if(r.bottom>box.bottom||r.top<box.top)nav.scrollTop+=r.top-box.top-nav.clientHeight*.28;
 }
 let lead=-1;
 function locate(){
  pending=false;const end=root.scrollHeight-innerHeight;
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,end)))+')';
  if(!nav)return;
  const inset=Math.max(0,Math.round(46-scrollY));
  if(lead!==inset){lead=inset;toc.parentElement.style.setProperty('--toc-lead',lead+'px')}
  visible??=headings.filter(h=>!h.closest('[hidden]'));
  let lo=0,hi=visible.length;
  const line=parseFloat(getComputedStyle(root).scrollPaddingTop)+7;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(visible[mid].getBoundingClientRect().top<=line)lo=mid+1;else hi=mid;
  }
  let i=Math.max(lo-1,0);
  if(end>0&&scrollY>=end-3){
   const chosen=map.get(location.hash.slice(1))?.h;
   const ci=chosen?visible.indexOf(chosen):-1;
   i=ci>=i&&chosen.getBoundingClientRect().top<innerHeight?ci:visible.length-1;
  }
  const item=map.get(visible[i].id);
  if(active!==item){active=item;highlight(!compact.matches)}
 }
 function request(){if(!pending){pending=true;requestAnimationFrame(locate)}}
 for(const event of ['scroll','resize','pageshow','load'])addEventListener(event,request,{passive:true});
 addEventListener('hashchange',()=>reveal(location.hash,true));
 if(location.hash)reveal(location.hash,false);
 locate();

 const buttons=all('.copy-code');
 actions.push(()=>{for(const btn of buttons)btn.textContent=t('复制代码','Copy code')});
 for(const btn of buttons){
  btn.hidden=false;
  btn.onclick=async()=>{
   const el=q('pre code',btn.closest('.codebox'));
   btn.textContent=await copyText(el.textContent)?t('已复制','Copied'):t('请选择代码复制','Select code to copy');
   setTimeout(()=>btn.textContent=t('复制代码','Copy code'),2200);
  }
 }
 const dialog=document.createElement('dialog');
 dialog.className='viewer';
 dialog.innerHTML='<div class="viewer-tools"><button class="scale" type="button"></button><button class="dismiss" type="button"></button></div><div class="image-space" hidden><img alt=""></div>';
 document.body.append(dialog);
 const imageSpace=q('.image-space',dialog),photo=q('img',imageSpace),scale=q('.scale',dialog),dismiss=q('.dismiss',dialog);
 dismiss.onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
 dialog.addEventListener('close',()=>{q('.sheet',dialog)?.remove();imageSpace.hidden=true;imageSpace.classList.remove('big')});
 const zoomLabel=()=>{scale.textContent=imageSpace.classList.contains('big')?t('适应窗口','Fit'):t('原始大小','Actual size')};
 imageSpace.onclick=scale.onclick=()=>{
  const big=imageSpace.classList.toggle('big');zoomLabel();
  if(big)imageSpace.scrollLeft=(imageSpace.scrollWidth-imageSpace.clientWidth)/2;
 };
 const figs=all('.open-figure');
 for(const a of figs)a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();photo.src=a.href;photo.alt=q('img',a).alt;imageSpace.hidden=scale.hidden=false;
  dialog.setAttribute('aria-label',photo.alt);zoomLabel();dialog.showModal();imageSpace.scrollTop=0;
 };
 const hints=[],expanders=[];
 const observer=new ResizeObserver(entries=>{
  for(const {target:el}of entries){
   const tip=el.previousElementSibling;
   if(!tip||!tip.classList.contains('overflow-tip'))continue;
   tip.hidden=!el.hidden&&el.scrollWidth<=el.clientWidth+1;el.tabIndex=tip.hidden?-1:0;
  }
 });
 for(const el of all('.display-math,.sheet',prose)){
  const tip=document.createElement('div'),hint=document.createElement('span');
  tip.className='overflow-tip';hint.className='swipe';tip.append(hint);hints.push(hint);tip.hidden=true;
  if(el.classList.contains('sheet')){
   const show=document.createElement('button');show.type='button';expanders.push(show);tip.append(show);
   show.onclick=()=>{
    const copy=el.cloneNode(true);dialog.append(copy);scale.hidden=imageSpace.hidden=true;
    dialog.setAttribute('aria-label',el.getAttribute('aria-label'));dialog.showModal();copy.focus();
   };
   if(el.closest('.note-eval')){
    el.classList.add('eval-table');
    const toggle=document.createElement('button');toggle.className='by-row-button';toggle.type='button';show.before(toggle);
    const rows=document.createElement('div');rows.className='by-row';
    const table=q('table',el),names=Array.from(table.tHead.rows[0].cells,c=>c.textContent);
    for(const row of table.tBodies[0].rows){
     const cells=[...row.cells];
     if(cells.length===6){
      const title=document.createElement('div');title.className='row-category';title.innerHTML=cells.shift().innerHTML;rows.append(title);
     }
     const num=cells.shift(),dl=document.createElement('dl');
     cells.forEach((cell,i)=>{
      const field=document.createElement('dt'),dd=document.createElement('dd');field.textContent=names[i+2];dd.innerHTML=cell.innerHTML;
      if(!i){const serial=document.createElement('span');serial.className='row-no';serial.innerHTML=num.innerHTML;dd.prepend(serial)}
      dl.append(field,dd);
     });rows.append(dl);
    }
    const label=()=>toggle.textContent=el.hidden?t('切回表格','Table view'):t('逐行阅读','Row view');
    actions.push(label);
    toggle.onclick=()=>{if(!el.hidden)el.after(rows);else rows.remove();show.hidden=hint.hidden=el.hidden=!el.hidden;label()};
   }
  }
  el.before(tip);observer.observe(el);
 }
 actions.push(()=>{
  for(const a of figs)a.title=t('放大查看','Zoom in');
  for(const h of hints)h.textContent=t('左右滑动查看 ↔','Scroll sideways ↔');
  for(const s of expanders)s.textContent=t('展开表格','Expand');
  dismiss.textContent=t('关闭','Close');zoomLabel();
 });
 const inline=all('.katex',prose).filter(x=>!x.closest('.display-math,.sheet'));
 function adjust(){
  const sizes=inline.map(el=>{
   const parent=el.closest('p,li,blockquote,h2,h3,h4,h5,h6')||prose;
   if(!parent.clientWidth)return el.classList.contains('long-eq');
   const style=getComputedStyle(parent);
   const available=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
   const content=el.querySelector('.katex-html')||el;
   return content.getBoundingClientRect().width>available+1;
  });
  inline.forEach((el,i)=>el.classList.toggle('long-eq',sizes[i]));
  for(const el of all('.sheet,.display-math',prose)){
   let tip=el.previousElementSibling;
   if(tip?.classList.contains('overflow-tip')){tip.hidden=!el.hidden&&el.scrollWidth<=el.clientWidth+1;el.tabIndex=tip.hidden?-1:0}
  }
 }
 let lastWidth=0, frame;
 const fit=new ResizeObserver(([entry])=>{
  if(lastWidth===entry.contentRect.width)return;
  lastWidth=entry.contentRect.width;
  adjust();request();
 });
 fit.observe(q('article'));
 prose.addEventListener('foldopen',()=>{
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{adjust();request()});
 });
 document.fonts.ready.then(adjust);
}
// Register one page view per published page load. Ignore filters, language and anchors.
const counter=q('[data-views]');
if(counter){
 const value=q('.view-value',counter);
 const siteTotal=counter.dataset.views==='site_pv';
 const key=counter.dataset.cache;
 const canonical=q('link[rel="canonical"]').href;
 const published=location.origin==='https://urjohnnypi.github.io';
 let state=published?'loading':'preview';
 function count(raw){
  if(!['string','number'].includes(typeof raw)||!/^\d+$/.test(String(raw)))return null;
  const n=Number(raw);
  return Number.isSafeInteger(n)?n:null;
 }
 function cached(name){
  try{return count(localStorage.getItem(name))}catch{return null}
 }
 function show(n){
  if(n===null||n<(count(value.textContent)??0))return;
  value.textContent=String(n);
  counter.hidden=false;
 }
 function remember(name,n){
  // Other tabs can finish first. A late reply must not roll back a cumulative total.
  const latest=Math.max(n,cached(name)??0);
  if(name===key)show(latest);
  save(name,String(latest));
 }
 function describe(){
  const scope=siteTotal?t('全站累计访问量','Total site visits'):t('本文浏览量','Article views');
  const detail=state==='preview'?t('本地预览不计数','Preview not counted'):
   state==='loading'?t('正在加载','Loading'):
   state==='ready'?'Vercount':t('上次成功获取的数值','Last known count');
  counter.title=scope+' · '+detail;
 }
 actions.push(describe);
 async function recordView(){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6500);
  try{
   let isNewUv=false;
   try{isNewUv=localStorage.getItem('jp-visited')!=='1'}catch{}
   const response=await fetch('https://events.vercount.one/api/v2/log',{
    method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',
    referrerPolicy:'no-referrer',signal:controller.signal,
    body:JSON.stringify({url:canonical,isNewUv})
   });
   if(!response.ok)throw new Error('Count unavailable');
   const result=await response.json();
   const n=count(result.data?.[counter.dataset.views]);
   if(result.status!=='success'||n===null)throw new Error('Invalid count');
   if(isNewUv)save('jp-visited','1');
   remember(key,n);
   const total=count(result.data.site_pv);
   if(!siteTotal&&total!==null)remember('jp:views:site',total);
   state='ready';
  }catch{state='unavailable'}
  finally{clearTimeout(timeout);describe()}
 }
 if(published){
  show(cached(key));
  addEventListener('storage',e=>{if(e.key===key)show(count(e.newValue))});
  addEventListener('pageshow',e=>{if(e.persisted)show(cached(key))});
  if(document.prerendering)document.addEventListener('prerenderingchange',recordView,{once:true});
  else recordView();
 }
}
updateLanguage();
})();
