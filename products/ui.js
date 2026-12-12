'use strict';
const P=Product,R=Rules,A=Atelier,id=P.code,storeKey='hyx.production.3.'+id;
const $=q=>document.querySelector(q);
let space,session={},view='main',active='',filter=-1,term='',page=0,pending=false,unsaved=false,noticeTimer,chosenDate=R.today(),tabState={};
const hasTool=['bag','label','parcel','flux'].includes(id);
const names={bag:'ROS 日志解析',label:'手册排障',parcel:'Excel 发货检查',flux:'上传双表核对'};
const svgpaths={home:'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',list:'M5 6h15M5 12h15M5 18h15M2 6h.1M2 12h.1M2 18h.1',log:'M4 6a10 10 0 1 1-1 10M3 3v5h5M12 6v6l4 3',plus:'M12 4v16M4 12h16',import:'M12 16V3m-5 5 5-5 5 5M4 14v7h16v-7',export:'M12 3v13m-5-5 5 5 5-5M4 14v7h16v-7',user:'M7 7a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M3 21c0-9 18-9 18 0',lab:'M9 3h6 M10 3v7L3 20h18l-7-10V3M7 15h10',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',refresh:'M20 8a9 9 0 1 0 .2 8M21 3v6h-6',close:'M6 6l12 12M6 18 18 6',settings:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M13 4v4M8 10v4m8 2v4',brief:'M3 6h18v14H3zM8 6V3h8v3M3 12h18M10 12v2h4v-2'};
function icon(key){
 const n=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(n.namespaceURI,'path');
 n.setAttribute('viewBox','0 0 24 24');n.setAttribute('aria-hidden','true');p.setAttribute('d',svgpaths[key]||svgpaths.home);n.append(p);return n;
}
function h(tag,cl,...children){const n=document.createElement(tag);if(cl)n.className=cl;n.append(...children.flat(2).filter(x=>x!==null&&x!==false&&x!==undefined).map(c=>c instanceof Node?c:String(c)));return n}
const div=(c,...x)=>h('div',c,...x),span=(s,c='')=>h('span',c,s),title=s=>h('h2','',s),sub=s=>h('p','sub',s),strong=s=>h('strong','',s),group=(...x)=>div('group',...x),between=(...x)=>div('between',...x),pill=(s,c='')=>span(s,'pill '+c);
const format=(v,k=2)=>Number(v).toLocaleString('zh-CN',{minimumFractionDigits:k,maximumFractionDigits:k});
function button(s,act,cls='btn',ic){
 const n=h('button',cls,ic?icon(ic):null,s);n.type='button';
 n.onclick=async e=>{try{await act(e)}catch(err){error(err.message)}};return n;
}
const primary=(s,act,ic)=>button(s,act,'btn primary',ic);
function anchor(s,url,c='btn'){const a=h('a',c,s);a.href=url;return a}
function pic(src='photo.webp',alt=''){let n=h('img','');n.src=src;n.alt=alt;return n}
function input(value='',type='text',label=''){const n=h('input','');n.type=type;n.value=value;if(label){n.placeholder=label;n.setAttribute('aria-label',label)}return n}
function area(v='',hint=''){const n=h('textarea','');n.value=v;n.placeholder=hint;return n}
function select(items,value,act){
 const n=h('select','');for(const x of items){const [v,label]=Array.isArray(x)?x:[x,x];n.add(new Option(label,v))}n.value=value;if(act)n.onchange=()=>act(n.value);return n;
}
function info(msg){clearTimeout(noticeTimer);const n=$('#toast');n.textContent=msg;n.hidden=false;noticeTimer=setTimeout(()=>n.hidden=true,4300)}
function error(msg){const n=$('#modal .message');if(n&&$('#modal').open){n.textContent=msg;n.scrollIntoView({block:'nearest'})}else info(msg)}
function dialog(name,...children){
 const modal=$('#modal');const close=button('关闭',()=>modal.close(),'btn light','close');
 const msg=div('message');msg.setAttribute('role','alert');
 modal.replaceChildren(between(title(name),close),...children,msg);if(!modal.open)modal.showModal();modal.scrollTop=0;return modal;
}
function download(file,text,kind='text/plain'){
 const url=URL.createObjectURL(new Blob([text],{type:kind+';charset=utf-8'})),a=anchor('',url);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function saveCSV(s,rows){download(P.brand+'-'+s+'.csv',A.toCSV(rows),'text/csv')}
function copy(s){return button('复制',async()=>{try{await navigator.clipboard.writeText(s);info('已复制')}catch{const ta=area(s);dialog('选择并复制',ta);ta.select()}},'btn light')}
async function api(url,body){
 const r=await fetch('/api/'+url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('私有预览仅使用此浏览器的数据');
 const data=await r.json();if(!r.ok)throw Error(data.error||'无法读取团队数据');return data;
}
function localState(){
 let text;try{text=localStorage.getItem(storeKey)}catch{unsaved=true}
 if(text){const data=JSON.parse(text);R.verify(P,data);return data}return R.init(P,true)
}
const team=()=>Boolean(session.me?.tenant);
const permitted=()=>!team()||session.me.role==='author';
async function refresh(){
 const fresh=team()?await api('space?app='+id):localState();
 space=fresh;render();
}
async function commit(kind,values={},expected=space.rev){
 if(pending)throw Error('请求正在处理');
 const op={...values,kind,rev:expected};pending=true;
 try{
  if(team())space=await api('space',{app:id,op});
  else{
   const run=()=>{
    const old=unsaved?space:localState();
    const result=R.mutate(P,old,op,{name:'本机',role:'demo'});
    if(!unsaved)try{localStorage.setItem(storeKey,JSON.stringify(result))}catch{throw Error('浏览器空间不足，变更没有保存。请先导出。')}
    space=result;
   };
   if(navigator.locks)await navigator.locks.request(storeKey,run);else run()
  }
  if(kind==='create'||kind==='import'){active=space.items[0].key;filter=-1;term='';page=0}
  $('#modal').close();render();info(unsaved?'仅保留在当前页面':team()?'已保存至团队工作区':'已保存在此浏览器');
 }finally{pending=false}
}
function field(label,n){return h('label','field',span(label),n)}
function edit(item=null,seed=[]){
 if(!permitted())return info('当前账号仅复核，请使用录入账号。');
 const rev=space.rev;
 const data=item?.data||seed,help={quote:'商品明细每行填写“品名 数量 单位 单价”，用空格分隔。',flow:'询价用逗号分隔，例如拉链 320 米，纽扣 500 个。价目表每行填写“品名 单位 单价”。',claims:'仅记录匿名申请代号与材料是否收齐，请勿录入证件号或病历内容。',delivery:'无前置任务时填写“无”。',inspector:'缺失语言的起订量填 0。',bag:'时间戳用空格分隔，单位为秒。',desk:'检索制度在业务设置内维护。',transit:'用同一时区，已完成的运单请填写“已签收”。',returns:'实收指退款前金额，成本扣除可回收库存，物流含来回运费。'};
 const grid=div('formGrid');
 const inputs=P.fields.map((label,i)=>{
  const t=P.types[i],v=data[i]??'',x=t.includes('+')?select(t.split('+'),v||t.split('+')[0]):t==='t'?area(v,P.sample[0]?.[i]||''):input(t==='D'?v.replace(' ','T'):v,({n:'number',i:'number',u:'number',p:'number',h:'time',d:'date',D:'datetime-local',e:'email',l:'url'})[t]||'text',P.sample[0]?.[i]||'');
  if(x.type==='number'){x.step=['u','i'].includes(t)?'1':'0.01';x.min=t==='i'?'1':'0';if(t==='p')x.max='100'}
  x.required=true;const f=field(label,x);
  if(t==='t'||t==='D')f.classList.add('wide');
  grid.append(f);return x;
 });
 const owner=input(item?.owner||''),note=area(item?.remark||'','处理说明或回访记录');note.rows=2;
 grid.append(field('经办人（选填）',owner),field('备注（选填）',note));
 const save=primary('保存',()=>{});save.type='submit';save.onclick=null;
 const form=h('form','editForm',sub(help[id]||'填写业务字段。经办人和备注可稍后补充。'),grid,group(save,button('取消',()=>$('#modal').close())));
 form.onsubmit=async e=>{e.preventDefault();save.disabled=true;
 try{await commit(item?'edit':'create',{key:item?.key,data:inputs.map(x=>x.value),owner:owner.value,note:note.value},rev)}
 catch(err){error(err.message)}finally{save.disabled=false}};
 dialog((item?'编辑':'新建')+P.unit,form)
}
function transition(x,kind){
 const note=area('','填写处理意见'),rev=space.rev;
 const label=kind==='remove'?'移除记录':kind==='back'?'退回上一步':'转至 '+P.steps[x.stage+1];
 const required=kind!=='advance'||x.stage===P.steps.length-2;
 dialog(label,sub(x.data[0]+' · '+P.steps[x.stage]),field(required?'原因或意见（必填）':'处理说明（选填）',note),primary('确认'+label,()=>commit(kind,{key:x.key,note:note.value},rev)))
}
function actions(x){
 const items=[];
 if(permitted()&&x.stage<P.steps.length-1)items.push(button('编辑',()=>edit(x)));
 if(x.stage<P.steps.length-1&&(!team()||(x.stage===P.steps.length-2?session.me.role==='reviewer':permitted())))items.push(primary('转至'+P.steps[x.stage+1],()=>transition(x,'advance')));
 if(x.stage&&(!team()||!permitted()||x.stage<P.steps.length-1))items.push(button('退回',()=>transition(x,'back')));
 if(!x.stage&&permitted())items.push(button('移除',()=>transition(x,'remove'),'btn warn'));
 return group(...items)
}
function table(keys,data,selectRow){
 const t=h('table','');const top=h('tr','',...keys.map(k=>h('th','',k)));t.append(h('thead','',top));const body=h('tbody','');
 data.forEach((row,i)=>{
  const tr=h('tr','',...row.map(cell=>h('td','',cell)));
  if(selectRow){tr.tabIndex=0;tr.onclick=()=>selectRow(i);tr.onkeydown=e=>{if(e.key==='Enter')selectRow(i)}}
  body.append(tr)
 });t.append(body);
 return div('scroll',t,data.length?null:sub('没有匹配的记录。'))
}
function detail(x){
 const body=div('fields',...P.fields.map((k,i)=>div('fact',span(k),strong(x.data[i]))));
 if(x.plan)body.append(fact('根因与依据',x.plan.cause),fact('纠正措施',x.plan.action));
 const record=P.fields.map((k,i)=>k+'　'+x.data[i]).join('\n')+'\n'+x.label+'　'+x.value+'\n'+x.desc+(x.plan?'\n根因 '+x.plan.cause+'\n措施 '+x.plan.action:'');
 const links=group(copy(record),button('导出单据',()=>download(P.unit+'.txt',record)));
 if(team())links.append(button('历史版本',async()=>{
  const changes=await api('revisions?app='+id+'&key='+encodeURIComponent(x.key));
  dialog('记录版本',sub('最近 30 次变更，保留当时的字段值与经办信息。'),...changes.map(v=>h('details','invoice',h('summary','',v.actor+' · '+v.what+' · '+new Date(v.time).toLocaleString()),div('fields',...P.fields.map((n,i)=>fact(n,v.data[i])),fact('经办人',v.owner||'—'),fact('意见',v.note||'—'),v.plan?fact('纠正措施',v.plan.cause+' · '+v.plan.action):null))),button('返回详情',()=>detail(x)))
 }));
 if(session.ai&&team())links.append(button('AI 草稿',()=>askModel(x)));
 const past=space.events.filter(e=>e.key===x.key);
 dialog(P.unit+'详情',between(pill(P.steps[x.stage]),span(x.owner||'未分配','muted')),body,div('finding',title(x.label+' · '+x.value),sub(x.desc),x.remark?sub('备注 · '+x.remark):null),links,actions(x),past.length?events(past):null)
}
async function askModel(x,scope){
 const q=area('请根据这条记录指出异常，并拟一段简短的下一步处理建议。');
 const reply=div('answer');const send=primary('生成草稿',async()=>{
  send.disabled=true;reply.textContent='生成中…';
  try{const r=await api('assist',{app:id,key:x?.key,question:q.value,scope});reply.replaceChildren(h('p','wrap',r.text),copy(r.text))}catch(e){reply.textContent=e.message}finally{send.disabled=false}
 });
 dialog('AI 复核助手',sub('点击生成会向团队模型发送问题及当前业务记录，知识库只发送匹配的已发布资料。请先确认信息已脱敏。'),q,send,reply)
}
async function importCSV(){
 const file=input('','file'),text=area('','可粘贴带表头的 CSV 或制表符分隔内容'),status=sub('');
 file.accept='.csv,.tsv,.txt';const rev=space.rev;
 file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>1800000)throw Error('文件超过 1.8 MB');
  const data=await f.arrayBuffer();try{text.value=new TextDecoder('utf-8',{fatal:true}).decode(data)}catch{text.value=new TextDecoder('gb18030').decode(data)}
 }catch(e){error(e.message)}};
 let preview;const reset=()=>{preview=null;confirm.hidden=true;status.textContent=''};text.oninput=reset;file.addEventListener('change',reset);
 const confirm=primary('确认追加',()=>commit('import',{rows:preview},rev));confirm.hidden=true;
 const check=button('校验文件',()=>{
  reset();const [cols,...data]=A.csv(text.value);
  if(!cols||!P.fields.every(k=>cols.includes(k))||new Set(cols).size!==cols.length)throw Error('需要不重复的表头 '+P.fields.join('、'));
  const rows=data.map((x,i)=>{if(x.length!==cols.length)throw Error('第 '+(i+2)+' 行列数错误');try{return R.read(P,P.fields.map(k=>x[cols.indexOf(k)]))}catch(e){throw Error('第 '+(i+2)+' 行 · '+e.message)}});
  R.mutate(P,space,{kind:'import',rows,rev},{name:'试算',role:'demo'});
  preview=rows;status.textContent='已校验 '+rows.length+' 行。确认后将追加到当前工作区。';confirm.hidden=false
 });
 dialog('批量导入'+P.unit,group(button('下载样例',()=>saveCSV('模板',[P.fields,...P.sample.map(x=>x.map(y=>y==='@today'?R.today():y))]))),file,text,sub('仅导入业务字段，保留原记录，全部校验成功后一次写入。'),status,group(check,confirm))
}
function exportRows(rows){if(id==='quality')return saveCSV('批次与纠正记录',[[...P.fields,'根因','措施','处理进度','经办人','备注','不良率','说明'],...rows.map(x=>[...x.data,x.plan?.cause||'',x.plan?.action||'',P.steps[x.stage],x.owner,x.remark,x.value,x.desc])]);saveCSV('工作记录',[[...P.fields,'处理进度','经办人','备注','指标','结果','说明'],...rows.map(x=>[...x.data,P.steps[x.stage],x.owner,x.remark,x.label,x.value,x.desc])])}
function settings(){
 const controls=div('stack');
 if(['returns','transit','desk'].includes(id)){
  const v=id==='transit'?input(space.context,'datetime-local'):area(space.context);v.rows=10;
  const rev=space.rev;controls.append(field(({returns:'训练样例，每行填写 类别｜短语',desk:'制度库，每行填写 部门｜原文',transit:'统计时间，所有运单使用同一时区'})[id],v));
  if(!team()||!permitted())controls.append(primary('保存设置并重算',()=>commit('context',{text:v.value},rev)));else v.readOnly=true;
 }
 if(team())controls.append(sub('当前团队 '+session.me.tenant+' · 数据版本 '+space.rev+'。需要先备份数据库再执行迁移。'),button('退出团队',logout));
 else{
  controls.append(sub('当前数据仅留在本机浏览器。请勿在演示模式输入真实客户信息。'));
  const restore=sample=>{const next=R.init(P,sample);next.rev=space.rev+1;
   localStorage.setItem(storeKey,JSON.stringify(next));space=next;view='main';active='';term='';filter=-1;$('#modal').close();render()};
  for(const [label,sample] of [['清空本机数据',false],['恢复演示数据',true]])controls.append(button(label,()=>dialog('确认'+label,sub('这将覆盖本应用的浏览器记录，不影响其他项目。'),primary('确认覆盖',()=>restore(sample)))));
 }
 controls.append(sub('版本号 '+space.rev+' · '+space.items.length+' 条记录'));
 dialog('工作区设置',controls)
}
function login(){
 const u=input('','text','团队账号'),pw=input('','password','密码');u.autocomplete='username';pw.autocomplete='current-password';
 const b=primary('登录',async()=>{
  await api('login',{name:u.value,password:pw.value});const fresh=await api('session');
  try{
   if(!fresh.me?.tenant)throw Error('需要 member 创建的应用账号');
   const data=await api('space?app='+id);session=fresh;space=data;tabState={};view='main';term='';filter=-1;active='';$('#modal').close();render();handoff();
  }catch(e){await api('logout',{});throw e}
 });
 pw.onkeydown=e=>{if(e.key==='Enter')b.click()};dialog('团队登录',sub('团队数据与本机样例相互独立。'),field('账号',u),field('密码',pw),b)
}
async function logout(){await api('logout',{});location.reload()}
function events(list){return div('events',...list.map(e=>div('event',between(strong(e.what+' · '+e.ref),span('#'+e.rev)),sub(e.actor+' · '+new Date(e.time).toLocaleString('zh-CN')),e.note?h('p','wrap',e.note):null)))}
function historyView(){
 const list=div('stack',between(title('变更明细'),button('下载操作日志',async()=>{
    let all=[...space.events];
    if(team()&&all.length===150){
      for(;;){const older=await api('audit?app='+id+'&before='+all.at(-1).rev);all.push(...older);if(older.length<100)break}
    }
    saveCSV('操作日志',[['版本','时间 UTC','账号','操作','业务编号','记录 ID','意见'],...all.map(e=>[e.rev,new Date(e.time).toISOString(),e.actor,e.what,e.ref,e.key,e.note])])
   })),events(space.events));
 if(!space.events.length)list.append(sub('暂无操作。保存第一条变更后可在这里查看。'));
 if(team()&&space.events.length===150){let before=space.events.at(-1).rev;const more=button('更早的记录',async()=>{const logs=await api('audit?app='+id+'&before='+before);if(logs.length)before=logs.at(-1).rev;more.before(events(logs));more.hidden=logs.length<100});list.append(more)}
 return div('panel',list)
}
function register(rows){
 const grid=div('stack'),search=input(term,'search','搜索编号、内容或经办人');
 const filterBy=select([[-1,'全部进度'],...P.steps.map((t,i)=>[i,t]),[-2,'仅异常']],filter,v=>{filter=+v;page=0;update()});filterBy.setAttribute('aria-label','处理进度');
 const count=span('','muted');let selected=[];
 function update(){
  selected=rows.filter(x=>(filter===-1||x.stage===filter||filter===-2&&x.bad)&&[...x.data,x.owner,x.remark,x.value,x.desc].join(' ').toLowerCase().includes(term.toLowerCase()));
  page=Math.min(Math.max(0,page),Math.max(0,Math.ceil(selected.length/30)-1));
  const visible=selected.slice(page*30,page*30+30);
  const prev=button('上一页',()=>{page--;update()}),next=button('下一页',()=>{page++;update()});prev.disabled=page===0;next.disabled=selected.length<=(page+1)*30;
  const shown=P.fields.slice(0,4);
  count.textContent='共 '+selected.length+' 条';
  grid.replaceChildren(table([...shown,'核算结果','进度','经办人'],visible.map(x=>[...x.data.slice(0,4).map(t=>span(t,'clip')),pill(x.value,x.bad?'red':'green'),P.steps[x.stage],x.owner||'—']),i=>detail(visible[i])),between(sub('点选记录可查看详情与办理进度。'),group(prev,span(page+1),next)))
 }
 search.oninput=()=>{term=search.value;page=0;update()};update();
 return div('panel',between(group(search,filterBy),group(count,button('导出筛选结果',()=>exportRows(selected),'btn','export'))),grid)
}
function navigate(v){view=v;render();window.scrollTo(0,0)}
function render(){
 const {rows,report}=R.describe(P,space);
 const tabs=[['main',P.home,'home'],['records',P.unit+'台账','list'],['history','操作记录','log']];
 const logo=div('brand',div('monogram',P.brand.slice(0,1)),div('',strong(P.brand),span(P.title)));
 const nav=h('nav','nav',...tabs.map(([v,s,ic])=>button(s,()=>navigate(v),'navlink '+(view===v?'selected':''),ic)));
 if(hasTool)nav.prepend(anchor(names[id],'studio/index.html','navlink'));
 const settingsButton=button('设置',settings,'navlink','settings');nav.append(settingsButton);
 const profile=team()?button(session.me.name+' · '+(permitted()?'录入':'复核'),settings,'account','user'):session.configured?button('团队登录',login,'account','user'):span(unsaved?'临时会话':'本机工作区','account');
 const rail=h('header','mast',logo,nav,profile);
 const main=h('main','workspace');const tools=group(button('刷新',refresh,'btn','refresh'));
 if(view!=='history'){
  if(permitted())tools.append(button('导入',importCSV,'btn','import'));
  tools.append(button('导出',()=>exportRows(rows),'btn','export'));
  if(permitted())tools.append(primary('新建'+P.unit,()=>edit(),'plus'));
 }
 const header=div('topline',h('h1','',tabs.find(t=>t[0]===view)[1]),tools);
 main.append(header);
 if(view==='main')main.append(screenFor(rows,report));
 if(team()&&view==='main'&&!rows.length&&permitted()){
  const intro=div('callout',div('',strong('开始使用'+P.brand),sub('新建第一条'+P.unit+'，或下载空白模板后批量导入。')),button('下载空白模板',()=>saveCSV('空白模板',[P.fields]),'btn','export'));
  header.after(intro);intro.style.marginBottom='20px';
 }
 if(view==='records')main.append(register(rows));
 if(view==='history')main.append(historyView());
 main.append(h('footer','',span(team()?'团队 '+session.me.tenant+' · 版本 '+space.rev:'本机演示 · 数据保存在浏览器，刷新可继续'),anchor('黄佑雄 · 项目库','../../index.html#'+([32,5,33].includes(P.i)?'work':[1,6,4,3,24].includes(P.i)?'special':'library'),'smalllink')));
 $('#product').replaceChildren(rail,main);
}
function handoff(){
 if(id!=='label'||location.hash!=='#handoff')return;
 const seed=JSON.parse(sessionStorage.getItem('label.handoff')||'null');
 if(!permitted())return info('需要录入账号才能接收工单');
 if(seed){edit(null,seed);sessionStorage.removeItem('label.handoff');history.replaceState(null,'',location.pathname)}
}
async function boot(){
 try{if(location.protocol!=='file:')session=await api('session')}catch{}
 if(session.required&&!team()){
  $('#product').replaceChildren(div('denied',title(P.brand+' · '+P.title),sub('使用团队账号进入'+P.home),button('团队登录',login,'btn primary')));
  return;
 }
 try{await refresh();handoff()}catch(e){
  $('#product').replaceChildren(div('denied',title(P.brand),sub(e.message),team()?button('退出此账号',logout):button('重试',()=>location.reload())));
  console.error(e)
 }
}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button,.navlink');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const x=e.clientX,y=e.clientY,f=div('glint');f.style.left=x+'px';f.style.top=y+'px';($('#modal').open?$('#modal'):document.body).append(f);setTimeout(()=>f.remove(),480)
});
window.addEventListener('storage',e=>{if(!team()&&e.key===storeKey)info('另一个窗口更新了数据，请刷新。')});
