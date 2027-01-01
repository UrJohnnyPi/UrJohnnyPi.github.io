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
  q('.count').textContent=field.value.trim()||group!=='all'?t(total+' 项',total+(total===1?' result':' results')):t(groups.length+' 个分类',groups.length+' topics');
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
// Register one page view per published page load. Ignore filters, language and anchors.
const counter=q('[data-views]');
if(counter){
 const value=q('.view-value',counter);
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
 function remember(n){
  // Other tabs can finish first. A late reply must not roll back a cumulative total.
  const latest=Math.max(n,cached(key)??0);
  show(latest);
  save(key,String(latest));
 }
 function describe(){
  const scope=t('全站累计访问量','Total site visits');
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
   const n=count(result.data?.site_pv);
   if(result.status!=='success'||n===null)throw new Error('Invalid count');
   if(isNewUv)save('jp-visited','1');
   remember(n);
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
