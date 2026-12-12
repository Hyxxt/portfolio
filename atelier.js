'use strict';
const $=selector=>document.querySelector(selector);
const studio=$('#studio');
const home=$('#home');
const {apps}=Atelier;
let returnY=0;
function el(tag,cls,text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=text;
 return node;
}
function makeButton(label,action,cls='btn'){
 const b=el('button',cls,label);b.type='button';b.onclick=action;return b;
}
function link(label,href,cls='textlink'){
 const a=el('a',cls,label);a.href=href;
 if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 return a;
}
function box(cls,...items){
 const node=el('div',cls);node.append(...items);return node;
}
function addDetail(root,label,text){
 const details=el('details');details.append(el('summary','',label),el('p','',text));root.append(details);
}
function legacy(root,index){
 const p=projects[index];
 const copy=box('',el('div','caps',p.category),el('h2','',p.title),el('p','meta',p.stack),el('p','desc',p.desc));
 const actions=box('linkset');
 p.links.forEach(([label,url])=>actions.append(link(label,url,'btn small')));
 if(actions.children.length)copy.append(actions);
 if(p.login)addDetail(copy,'查看演示账号',p.login);
 const block=box('case',copy);
 if(p.img){
  const fig=el('figure');const img=new Image();img.src=p.img;img.alt=p.title+'界面';
  const show=makeButton('',()=>{
   const zoom=$('#zoom'),full=zoom.querySelector('img');
   full.src=p.img;full.classList.remove('full');zoom.showModal();zoom.scrollTo(0,0);
  },'shot');
  show.setAttribute('aria-label','查看截图原图');show.append(img);
  fig.append(show,el('figcaption','',p.caption||'点击查看原图'));block.append(fig);
 }else block.classList.add('single');
 root.append(projectIntro(p,index,false));
 root.append(box('notes',el('h2','','新版独立应用'),el('p','desc','打开应用直接试用新版工作流程。下方列出原项目的技术实现与历史截图，外部服务需要单独部署或登录。'),link('打开应用',productPath(index),'btn solid')));

 const about=el('details','projectAbout');about.append(el('summary','','原版实现、截图及外部入口'),block);

 about.open=true;
 root.append(about);
 if(p.points.length){
  const notes=el('details','notes');notes.open=true;const ul=el('ul');
  p.points.forEach(point=>ul.append(el('li','',point)));
  notes.append(el('summary','','实现与验证'),ul);root.append(notes);
 }
}
function productPath(i){
 const slug=productRoutes[i];return 'products/'+slug+'/'+(['bag','label','flux','parcel'].includes(slug)?'studio/':'')+'index.html'
}
showStudies();
const featured=new Set([...studies.map(s=>s.i),...special.map(s=>s[0])]);
const archiveItems=productRoutes.map((code,i)=>{
 const old=projects[i], spec=apps[i-32];
 if(!old)return {...spec,i,desc:spec.subtitle,category:'业务系统',points:[spec.help],stack:'Node.js SQLite CSV',label:editions[i-32]};
 const labels={2:'理赔材料收件核对',7:'岗位技能匹配',8:'订单履约与分批发货',14:'Mixtape · 本地猜歌电台',18:'离线网页内容提取',19:'网页文本变化对比',26:'FluxOps · 双表核对',28:'QMS · 来料异常管理',29:'目录起订量核对',30:'榕益 · 型材用量测算',31:'GPTProto · 模型成本测算'};
 return {...old,i,title:labels[i]||old.title,label:cues[i][2]};
}).filter(p=>!featured.has(p.i));
let filter='全部',expanded=false;
function renderList(){
 const q=$('#query').value.toLowerCase().trim().split(/\s+/);
 const items=archiveItems.filter(p=>(filter==='全部'||p.category===filter)&&q.every(word=>[p.title,p.desc,p.stack,p.label,...p.points].join(' ').toLowerCase().includes(word)));
 $('#count').textContent=items.length?'共 '+items.length+' 项'+(items.length>3&&!expanded?'，当前显示 3 项':''):'暂无匹配项，试试其他关键词或分类。';
 const list=$('#listing');list.replaceChildren();
 for(const p of items.slice(0,expanded?items.length:3)){
  const row=link('',productPath(p.i),'row');
  const shot=art(p.i<32?p.i:31-p.i);shot.loading='lazy';
  row.append(box('frame',shot),box('caption',el('small','',p.category),el('b','',p.title),el('span','',p.label)));

  list.append(box('catalogEntry',row,link('项目说明',caseLink(p.i),'readCase')));
 }
 $('#more').hidden=items.length<=3;$('#more').setAttribute('aria-expanded',String(expanded));
 $('#more').textContent=expanded?'收起列表':'展开其余 '+(items.length-3)+' 个项目';
}
for(const label of ['全部',...new Set(archiveItems.map(p=>p.category))]){
 const button=makeButton(label,()=>{
  filter=label;expanded=false;
  for(const other of $('#filters').children)other.setAttribute('aria-pressed',other===button);
  renderList();
 },'');
 button.setAttribute('aria-pressed',filter===label);$('#filters').append(button);
}
$('#viewmode').onclick=()=>{
 const list=$('#listing').classList.toggle('slim');
 $('#viewmode').textContent=list?'画廊视图':'列表视图';
};
$('#query').oninput=()=>{expanded=false;renderList()};
$('#more').onclick=()=>{
 expanded=!expanded;renderList();
 if(expanded)$('#listing').children[3]?.querySelector('a')?.focus({preventScroll:true});else $('#library').scrollIntoView();
};
renderList();
const toggle=open=>{
 $('#nav').classList.toggle('open',open);
 $('.burger').setAttribute('aria-expanded',open);
 $('.burger').setAttribute('aria-label',open?'关闭导航':'展开导航');
};
$('.burger').onclick=()=>toggle(!$('#nav').classList.contains('open'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('click',e=>{
 if(!e.target.closest('.burger'))toggle(false);
 const hit=e.target.closest('button,a,summary,.row,.taskline');
 if(!hit||reduced.matches||!e.detail)return;
 const light=el('i','bloom');light.style.left=e.clientX+'px';light.style.top=e.clientY+'px';document.body.append(light);setTimeout(()=>light.remove(),650);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
if(!reduced.matches){
 for(let k=0;k<46;k++){
  const particle=el('i');particle.style.cssText='top:'+Math.random()*96+'%;left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(8+Math.random()*8)+'s';
  $('#dust').append(particle);
 }
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const node=e.target.closest('.row,.tile,.btn,.resume,.pane,.focusScene,.cinema');
  if(node){const rect=node.getBoundingClientRect();node.style.setProperty('--x',e.clientX-rect.left+'px');node.style.setProperty('--y',e.clientY-rect.top+'px')}
  if(e.target.closest('.hero')){
   $('.scape').style.setProperty('--drift',(e.clientX/innerWidth-.5)*-20+'px');
   $('.scape').style.setProperty('--rise',(e.clientY/innerHeight-.5)*-10+'px');
  }
 });
}
const navLinks=Array.from(document.querySelectorAll('nav a'));
function onScroll(){
 $('header').classList.toggle('set',scrollY>40||$('#nav').classList.contains('open'));
 const active=home.hidden?((['#returns','#quality','#recall'].includes($('.crumb a')?.hash)?'#work':$('.crumb a')?.hash)||'#work'):(scrollY+innerHeight>=document.documentElement.scrollHeight-5?'#contact':navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<135).pop()?.hash);
 navLinks.forEach(a=>a.classList.toggle('on',active===a.hash));
}
window.addEventListener('scroll',onScroll,{passive:true});
history.scrollRestoration='manual';
function route(){
 const [kind,id]=location.hash.slice(1).split('/');
 const isApp=kind==='app'||kind==='case-app';const index=isApp?apps.findIndex(a=>a.id===id):projects.findIndex(p=>p.id===id);
 document.querySelectorAll('video').forEach(v=>v.pause());
 const wasInside=home.hidden;
 if((kind==='app'||kind==='project')&&index>=0){location.replace(productPath(isApp?index+32:index));return}
 const inside=(isApp||kind==='case')&&index>=0;
 if(!wasInside&&inside)returnY=scrollY;
 document.body.classList.toggle('inside',inside);home.hidden=inside;studio.hidden=!inside;
 studio.replaceChildren();
 if(inside){
  const root=box('shell');studio.append(root);
  const i=isApp?index+32:index,study=studies.find(s=>s.i===i);
  const back=link(study?'代表项目':featured.has(i)?'专项实践':'技术实验室',study?'#'+productRoutes[i]:featured.has(i)?'#special':'#library','');
  const data=isApp?apps[index]:projects[index];
  document.title=(study?.title||data.title)+' · 黄佑雄';

  const order=study?studies.map(s=>s.i):featured.has(i)?special.map(s=>s[0]):archiveItems.map(p=>p.i);
  const step=d=>caseLink(order[(order.indexOf(i)+d+order.length)%order.length]);
  const browse=box('browse',study?link('案例手册','cases.pdf','op'):link('打开应用',productPath(isApp?index+32:index),'op'),link('上一个',step(-1),''),link('下一个',step(1),''));
  root.append(box('crumb',back,el('span','','/'),el('span','',data.sector||data.category),browse));
  if(study){showStudy(root,study)}else if(isApp){
   const spec=apps[index];root.append(projectIntro(spec,index,true),box('notes',el('h2','',editions[index]),el('p','desc',spec.help),link('进入 '+spec.brand,productPath(index+32),'btn solid')));
  }else legacy(root,index);
  window.scrollTo({top:0,behavior:'instant'});
 }else{
  document.title='黄佑雄 · AI 应用开发 · 2027 届';
  const target=['home','library','work','about','contact','special','returns','quality','recall'].includes(kind)?kind:'home';
  if(wasInside&&returnY&&(!kind||kind==='library'&&returnY>=$('#library').offsetTop-150))window.scrollTo({top:returnY,behavior:'instant'});
  else document.getElementById(target).scrollIntoView({behavior:wasInside?'instant':'auto'});
 }
 onScroll();
}
window.addEventListener('hashchange',route);
$('#zoom .close').onclick=()=>$('#zoom').close();
$('#zoom img').onclick=e=>e.target.classList.toggle('full');
$('#copy').onclick=async()=>{
 const email=$('.email a');const button=$('#copy');
 try{await navigator.clipboard.writeText(email.textContent);button.textContent='已复制'}
 catch{const range=document.createRange();range.selectNodeContents(email);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);button.textContent=document.execCommand('copy')?'已复制':'已选中，请复制'}
 setTimeout(()=>button.textContent='复制邮箱',2200);
};
route();
