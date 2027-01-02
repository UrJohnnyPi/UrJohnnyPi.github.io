(() => {
'use strict';
const q=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const root=document.documentElement, lang=q('.language'),theme=q('.theme'),web=/^https?:$/.test(location.protocol);
const en=()=>root.lang==='en', t=(z,a)=>en()?a:z;
const field=q('#query');

// Build both the filter bar and the list from blog.config.js, including file:// previews.
function renderCatalog(config){
 const list=q('.groups'), bar=q('.filter [role=group]'), icons=q('#blog-icons').content;
 const issues=[], used=new Set(['all',...all('[id]').map(el=>el.id)]);
 function el(tag,cls='',text=''){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
 }
 const icon=name=>q('.i-'+name,icons).cloneNode(true);
 const text=v=>typeof v==='string'?v.trim():'';
 function bilingual(node,cn,en){
  const english=el('span','en',en||cn);english.lang='en';
  node.append(el('span','zh',cn),english);
 }
 function external(link,where){
  const url=text(link);
  try{
   if(/^https?:\/\/\S+$/i.test(url)&&!url.includes('替换成文档标识')){
    const dest=new URL(url);
    if(dest.hostname&&!dest.username&&!dest.password){
     const a=el('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
     return a;
    }
   }
  }catch{}
  issues.push(where+' 的链接无效，请粘贴完整网址');
 }
 function renderItems(parent,items,path){
  if(!Array.isArray(items)){issues.push(path+' 的「内容」应使用方括号');return}
  let ul;
  const files=[];
  items.forEach((item,i)=>{
   const pos=path+' 第 '+(i+1)+' 项';
   const types=['子目录','标题','附件'].filter(k=>text(item?.[k]));
   if(types.length!==1){issues.push(pos+' 请填写一个标题、附件或子目录名');return}
   const type=types[0],name=text(item[type]);
   if(type==='子目录'){
    const dir=el('details','subfolder');
    dir.dataset.name=name;dir.open=true;
    dir.append(el('summary','',name));
    renderItems(dir,item.内容,path+' / '+name);
    if(dir.querySelector('[data-search]'))parent.append(dir);
    ul=null;
    return;
   }
   const a=external(item.链接,path+' / '+name);
   if(!a)return;
   const file=type==='附件',row=el(file?'div':'li',file?'file-row':'');
   row.dataset.search=text(item.关键词)||(file?name:'');
   if(file)a.append(icon('file'));
   const label=el('span','',name);label.lang='zh-CN';
   a.append(label,icon('out'));row.append(a);
   if(file)files.push(row);
   else{
    if(!ul){ul=el('ul');parent.append(ul)}
    ul.append(row);
   }
  });
  if(files.length){
   const more=el('details','attachments'),head=el('summary');
   head.append(icon('folder'));bilingual(head,'相关附件','Files');
   head.append(el('span','file-count',String(files.length)),icon('down'));
   more.append(head,...files);parent.append(more);
  }
 }
 if(!Array.isArray(config))issues.push('文件未加载或格式有误，请检查引号、逗号和括号');
 else config.forEach((cat,index)=>{
  const name=text(cat?.分类);
  if(!name){issues.push('第 '+(index+1)+' 个分类缺少名称');return}
  const key=text(cat.标识)||'topic-'+(index+1);
  if(!/^[a-zA-Z][\w-]*$/.test(key)||used.has(key)){
   issues.push(name+' 的标识重复或格式错误，新增分类可省略标识');return;
  }
  used.add(key);
  const english=text(cat.英文)||name,short=text(cat.短名)||name;
  const button=el('button');button.type='button';button.dataset.filter=key;
  bilingual(button,short,text(cat.英文短名)||text(cat.英文)||short);bar.append(button);
  const section=el('section','group'),head=el('div','group-head'),h=el('h2');
  section.id=key;
  const prefix=(list.childElementCount+1)+'_';
  bilingual(h,prefix+name,prefix+english);head.append(h);
  if(text(cat.文件夹)){
   const a=external(cat.文件夹,name+' 文件夹');
   if(a){
    a.className='folder';a.setAttribute('aria-label','在飞书打开'+prefix+name+'文件夹');
    a.dataset.aria='Open '+prefix+english+' folder in Feishu';
    a.append(icon('out'));head.append(a);
   }
  }
  section.append(head);
  renderItems(section,cat.内容??[],name);
  list.append(section);
 });
 for(const a of all('.roadmap a[href*="#"]')){
  if(!all('.group',list).some(s=>s.id===a.hash.slice(1)))a.replaceWith(a.textContent);
 }
 const warning=q('#config-error');
 if(issues.length){
  console.warn('blog.config.js\n'+issues.join('\n'));
  if(!web||!list.children.length||new URLSearchParams(location.search).has('check')){
   warning.textContent='请检查 blog.config.js\n'+issues.join('\n');warning.hidden=false;
  }
 }else if(!list.children.length){
  const empty=q('#empty');
  empty.replaceChildren();
  bilingual(empty,'0 个分类','0 topics');
  empty.hidden=false;
 }
}
if(field)renderCatalog(window.BLOG_CONFIG);
const groups=all('.group');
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
if(field&&groups.length){
 const filters=all('[data-filter]'),normalize=x=>x.toLowerCase().normalize('NFKC').replace(/π/g,'pi').replace(/[.·_\s–—-]/g,'');
 let group='all';
 const list=q('.groups'), narrow=matchMedia('(max-width:800px)');
 const columns=[document.createElement('div'),document.createElement('div')];
 list.replaceChildren(...columns);
 // Keep the original placement of long topics. Weights depend on the catalog,
 // never on the open state or the rendered height of a folder.
 const weights=groups.map(section=>all('li,.subfolder',section).length>=9?2:1);
 function arrangeColumns(){
  const slots=[0,0], sections=[[],[]];
  let visible=0;
  groups.forEach((section,i)=>{
   const side=narrow.matches||slots[0]<=slots[1]?0:1;
   sections[side].push(section);
   if(!section.hidden){
    slots[side]+=weights[i];
    visible++;
   }
  });
  list.classList.toggle('selected',visible===1);
  columns.forEach((column,i)=>{
   column.hidden=!slots[i];
   const next=sections[i];
   if(column.childElementCount!==next.length||next.some((el,j)=>column.children[j]!==el)){
    column.replaceChildren(...next);
   }
  });
 }
 narrow.addEventListener('change',arrangeColumns);
 const rows=groups.map(section=>{
  const label=q('h2',section).textContent+' '+filters.find(b=>b.dataset.filter===section.id).textContent;
  const items=all('[data-search]',section).map(row=>{
   let text=label+' '+row.textContent+' '+row.dataset.search;
   for(let dir=row.closest('.subfolder');dir;dir=dir.parentElement.closest('.subfolder'))text+=' '+dir.dataset.name;
   return [row,normalize(text)];
  });
  return [section,items];
 });
 function update(){
  const terms=field.value.trim().split(/\s+/).map(normalize);
  let total=0;
  for(const btn of filters)btn.setAttribute('aria-pressed',String(group===btn.dataset.filter));
  for(const [section,items]of rows){
   let count=0;
   for(const [row,text]of items){
    const absent=(group!=='all'&&group!==section.id)||!terms.every(x=>text.includes(x));
    row.hidden=absent;
    if(!absent)count++;
   }
   for(const folder of all('.subfolder,.attachments',section)){
    const matches=all('[data-search]:not([hidden])',folder).length;
    folder.hidden=matches===0;
    if(folder.classList.contains('attachments'))q('.file-count',folder).textContent=matches;
    if(field.value.trim()&&!folder.hidden){
     if(!folder.dataset.prior)folder.dataset.prior=folder.open?'open':'shut';
     folder.open=true;
    }else if(folder.dataset.prior){
     folder.open=folder.dataset.prior==='open';delete folder.dataset.prior;
    }
   }
   const chosen=group==='all'||group===section.id;
   section.hidden=!chosen||(!count&&!!field.value.trim());
   total+=count;
  }
  arrangeColumns();
  q('#empty').hidden=total!==0||!field.value.trim();
  q('.count').textContent=field.value.trim()||group!=='all'?t(total+' 项',total+(total===1?' result':' results')):t(groups.length+' 个分类',groups.length+(groups.length===1?' topic':' topics'));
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
// Count site entries and explicit reloads. Internal navigation reuses the shared total.
const counter=q('[data-views]');
if(counter){
 const value=q('.view-value',counter);
 const key=counter.dataset.cache;
 const canonical=q('link[rel="canonical"]').href;
 const published=location.origin==='https://urjohnnypi.github.io';
 // Mark only an activated menu link. The versioned URL bypasses pre-fix HTML
 // cached at / or /about/. Remove the marker before sharing or refreshing.
 function markSwitch(ev){
  if(ev.defaultPrevented||ev.button>1)return;
  const a=ev.target.closest('.bar a[href]');
  if(!a||a.origin!==location.origin)return;
  const original=a.href, target=new URL(original);
  target.searchParams.set('_nav','19');
  a.href=target.href;
  setTimeout(()=>{if(a.href===target.href)a.href=original},0);
 }
 function internalNavigation(){
  const url=new URL(location.href);
  if(url.searchParams.get('_nav')==='19'){
   url.searchParams.delete('_nav');
   try{history.replaceState(history.state,'',url)}catch{}
   return true;
  }
  const type=performance.getEntriesByType('navigation')[0]?.type;
  if(type==='back_forward')return true;
  if(type==='reload'||!document.referrer)return false;
  // Plain links from previous releases and the browser's "Open link" menu.
  return new URL(document.referrer).origin===location.origin;
 }
 let state=published?'loading':'preview';
 function count(raw){
  if(!['string','number'].includes(typeof raw)||!/^\d+$/.test(String(raw)))return null;
  const n=Number(raw);
  return Number.isSafeInteger(n)?n:null;
 }
 function cached(name){
  try{
   const n=localStorage.getItem(name);
   if(n!==null)return count(n);
  }catch{}
  try{return count(sessionStorage.getItem(name))}catch{return null}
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
  try{localStorage.setItem(key,String(latest))}
  catch{try{sessionStorage.setItem(key,String(latest))}catch{}}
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
    referrerPolicy:'no-referrer',signal:controller.signal,keepalive:true,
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
  const internal=internalNavigation();
  document.addEventListener('click',markSwitch);
  document.addEventListener('auxclick',markSwitch);
  show(cached(key));
  addEventListener('storage',e=>{if(e.key===key)show(count(e.newValue))});
  addEventListener('pageshow',e=>{if(e.persisted)show(cached(key))});
  if(internal)state='ready';
  else if(document.prerendering)document.addEventListener('prerenderingchange',recordView,{once:true});
  else recordView();
 }
}
updateLanguage();
})();
