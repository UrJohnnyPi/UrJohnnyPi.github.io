(() => {
'use strict';
const q=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const root=document.documentElement, lang=q('.language'),theme=q('.theme'),web=/^https?:$/.test(location.protocol);
const en=()=>root.lang==='en', t=(z,a)=>en()?a:z;
const cnTitle=document.title;
const field=q('#query'), groups=all('.group');
const actions=[];
const def=()=>{for(const fn of actions)fn()};
const save=(name,v)=>{try{localStorage.setItem(name,v)}catch{}};
const attrs=all('[data-aria]').map(el=>[el,el.getAttribute('aria-label')]);
const local=all('a[href]').filter(a=>!a.hasAttribute('download')&&!a.getAttribute('href').startsWith('#')&&a.getAttribute('href').includes('index.html')&&(web?a.origin===location.origin:a.protocol==='file:'));
function updateLanguage(){
 document.title=en()?document.body.dataset.title:cnTitle;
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
 const rows=groups.map(section=>[section,all('[data-search]',section).map(row=>[row,normalize(q('h2',section).textContent+' '+row.textContent+' '+row.dataset.search)])]);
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
 const nav=q('#contents'),toc=q('.toc-btn'),copy=q('.copy'),links=all('#contents a'),points=links.map(a=>q(a.hash)),progress=q('.reading-progress');
 copy.hidden=false;copy.onclick=async()=>{
  const u=web?location.origin+location.pathname.replace(/index\.html$/,''):q('[rel=canonical]').href;
  notice(q('.copy-status'),await copyText(u)?(web?t('已复制','Copied'):t('已复制发布后的网址','Published URL copied')):u);
 };
 if(toc){toc.onclick=()=>toc.setAttribute('aria-expanded',String(toc.getAttribute('aria-expanded')!=='true'));nav.onclick=()=>toc.setAttribute('aria-expanded','false')}
 let index=-1,pending=false;
 function locate(){
  pending=false;const end=root.scrollHeight-innerHeight;
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,end)))+')';
  if(!points.length)return;
  let i=points.reduce((last,p,j)=>p.getBoundingClientRect().top<135?j:last,0);
  if(end>0&&scrollY>=end-3)i=points.length-1;
  if(i!==index){
   if(index>=0)links[index].removeAttribute('aria-current');
   links[i].setAttribute('aria-current','location');index=i;
   if(innerWidth>800){
    let r=links[i].getBoundingClientRect(),nr=nav.getBoundingClientRect();
    if(r.bottom>nr.bottom||r.top<nr.top)nav.scrollTop+=r.top-nr.top-nav.clientHeight*.3;
   }
  }
 }
 function request(){if(!pending){pending=true;requestAnimationFrame(locate)}}
 for(let event of ['scroll','resize','pageshow','load','hashchange'])addEventListener(event,request,{passive:true});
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
 let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(adjust,120)});
 document.fonts.ready.then(adjust);
}
updateLanguage();
})();
