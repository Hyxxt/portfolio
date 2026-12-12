'use strict';
const Rules=(()=>{
 const A=typeof module==='undefined'?Atelier:require('../engine.js');
 function guard(v,m){if(!v)throw Error(m)}
 const money=n=>(Math.round(n*100)/100).toFixed(2);
 const split=s=>s.split(/[,，、;；\n]/).map(k=>k.trim()).filter(Boolean);
 const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
 const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
 const csv=rows=>rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n');
 const materials=d=>['理赔申请书','身份证明','银行卡信息','事故证明','医疗票据','诊断证明','门诊病历',...(d[1]==='住院'?['出院小结','住院费用清单']:[])];
 function init(p,sample){
  const items=sample?p.sample:[];
  return {rev:0,context:!sample&&p.code==='desk'?'':!sample&&p.code==='transit'?new Date(Date.now()+28800000).toISOString().slice(0,16):p.context,items:items.map((d,i)=>({key:'example-'+i,data:d.map(v=>v==='@today'?today():v),stage:['recall','facility'].includes(p.code)?2:['delivery','trade','leads','qms','orders','booking','quality','returns','desk','crm','claims','listing'].includes(p.code)?(p.code==='quality'&&i===2?0:i%3):0,owner:'',remark:'',last:'样例'})),events:[]};
 }
 function read(p,d){
  guard(Array.isArray(d)&&d.length===p.fields.length,'字段数量不一致');
  return d.map((v,i)=>{
   const name=p.fields[i],t=p.types[i];
   guard(typeof v==='string'&&v.trim().length&&v.length<=(t==='t'?16000:300),name+' 为必填项，请检查长度');
   v=v.trim();
   if(t.includes('+'))guard(t.split('+').includes(v),name+' 选项无效');
   if(['i','n','u','p'].includes(t)){
    const n=A.num(v,name,t==='p'?100:100000000);
    if(t==='i'||t==='u')guard(Number.isInteger(n)&&n>=(t==='i'?1:0),name+' 请填写有效整数');
   }
   if(t==='d'||t==='D'){
    const iso=v.replace(' ','T'),z=new Date(iso+(t==='d'?'T00:00':'')+'Z');
    guard(!isNaN(z)&&z.toISOString().slice(0,t==='d'?10:16)===iso,name+' 日期时间无效');
   }
   if(t==='h')guard(/^([01]\d|2[0-3]):[0-5]\d$/.test(v),name+' 时间无效');
   if(t==='e')guard(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v),'邮箱格式不正确');
   if(t==='l')guard(/^https?:\/\//i.test(v)&&new URL(v).hostname,'网址无效');
   return v;
  });
 }
 function lines(s,shape){
  const list=s.split('\n').filter(x=>x.trim()).map(x=>x.trim().split(/\s+/));
  guard(list.length&&list.every(row=>row.length===shape),'请按示例逐行填写，列之间用空格分开，品名内请用短横线');
  return list;
 }
 function quotation(d,flow){
  let rows;
  if(!flow)rows=lines(d[2],4);
  else{
   const prices=lines(d[2],3);
   rows=split(d[1]).map(k=>{
    const m=k.match(/^(.+?)\s*(\d+)\s*(件|个|米|条|套|箱|盒|支|本|包|台|pcs)$/i);
    if(!m)return [k,'?','?',''];
    const hit=prices.filter(row=>row[0]===m[1].trim()&&row[1]===m[3]);
    return [m[1],m[2],m[3],hit.length===1?hit[0][2]:''];
   });
  }
  guard(rows.length,'至少填写一个品项');
  let subtotal=0,missing=0;
  const detail=rows.map(([item,q,u,price])=>{
   if(!price){missing++;return [item,q,u,'—','待核对']}
   const amount=A.units(q,'数量')*A.cents(price,'单价');guard(+q>0&&Number.isSafeInteger(amount)&&Number.isSafeInteger(subtotal+amount),'数量或价格超出范围');
   subtotal+=amount;return [item,q,u,price,A.money(amount)]
  });
  return {detail,missing,subtotal:A.money(subtotal),total:A.money(subtotal+Math.round(subtotal*(flow?0:+d[3])/100))};
 }
 function describe(p,state){
  const data=state.items.map(item=>item.data),id=p.code;
  let report;
  const group=new Map();
  if(p.i>=32&&data.length){
   report=A.analyze(id,csv([p.fields,...data]),state.context);
   for(const row of report.rows)group.set(row[0],row);
  }
  const first=new Map();
  const rows=data.map((d,i)=>{
   const [a,b,c,e,f,g,h]=d;
   let label='',value='',bad=false,desc='',aux;
   function set(l,v,x=false,n=''){label=l;value=String(v);bad=Boolean(x);desc=String(n)}
   switch(id){
    case 'trade':{const net=c*e*(1-g/100),profit=net-c*f;set('预计毛利',money(profit),profit<0,profit<0?'低于成本，调整报价':'折后成交额 '+money(net));break}
    case 'facility':case 'recall':set(b,c.length+' 字',false,c);break;
    case 'claims':aux=materials(d).filter(x=>!split(c).includes(x));set('待补材料',aux.length+' 项',aux.length,aux.join('、')||'清单齐备，仅供人工复核');break;
    case 'bag':{
     const ts=c.split(/[\s,，]+/).map(Number);guard(ts.length>=2&&ts.every(Number.isFinite),'至少需要两个有效时间戳');
     aux=ts.slice(1).map((v,j)=>v-ts[j]);const err=aux.filter(t=>t<=0||t>+e).length;
     set('异常间隔',err,err,'最大间隔 '+Math.max(...aux).toFixed(3)+' s');break}
    case 'label':set(b,c,false,'已排查 '+e);break;
    case 'quote':case 'flow':aux=quotation(d,id==='flow');set('含税报价',aux.total+' '+(id==='flow'?'CNY':b),aux.missing,aux.missing?aux.missing+' 项未计入，请确认品名、单位和数量':'已核对 '+aux.detail.length+' 项');break;
    case 'talent':{const k=[...new Set(split(c))];guard(k.length,'需要至少一个技能');aux=k.map(word=>[word,e.split(/[。\n]/).find(l=>l.toLowerCase().includes(word.toLowerCase()))||'']);let n=aux.filter(t=>t[1]).length;set('文字证据',n+' / '+k.length,n<k.length,'缺少 '+(aux.filter(t=>!t[1]).map(t=>t[0]).join('、')||'无'));break}
    case 'orders':guard(+f<=+e,'交付件数不能大于订单数');set('未交数量',e-f,+e>+f&&c<today(),'待交货值 '+money((e-f)*g));break;
    case 'beauty':{const m=e-f-g,profit=m*c-h;set('活动贡献',money(profit),profit<0,m>0?'回本需 '+Math.ceil(h/m)+' 件':'单件贡献不足');break}
    case 'inspection':guard(+e<=+c&&+f<=+c,'缺陷与允许数不得超过抽样');set('缺陷率',money(e/c*100)+'%',+e>+f,g);break;
    case 'stock':{const n=Math.max(0,e-f);set('采购建议',n?Math.ceil(Math.max(n,+g)/h)*h+' '+c:'库存充足',n,'净缺口 '+n+' '+c);break}
    case 'robot':{const k=JSON.stringify([a,b]),dup=first.get(k);set('金额差',money(c-e),+c!==+e||dup!==undefined,dup!==undefined?(+c===+dup?'重复记录':'重复且金额冲突'):+c===+e?'账实一致':'差额待核');first.set(k,c);break}
    case 'mixtape':set(c,b+' s',c==='重听');break;
    case 'travel':{const total=Math.ceil(b/2)*(c-1)*e+(+f+c*g)*b;set('人均预算',money(total/b),false,'合计 '+money(total)+' 元');break}
    case 'search':{const limit=g-h;guard(limit>=0,'预留利润率超过毛利率');const alert=f==='是'&&(+e?100*c>limit*e:+b>=30);set('ACOS',+e?money(100*c/e)+'%':'无销售',alert,f==='否'?'等待归因':'目标上限 '+money(limit)+'%');break}
    case 'listing':{
     const docs=e.split(/[.。!！\n]/).map(x=>x.trim()).filter(Boolean);
     aux=c.split(/[.。!！\n]/).map(x=>x.trim()).filter(Boolean).map(x=>[x,docs.find(t=>t.toLowerCase()===x.toLowerCase())||'',A.retrieve(x,docs.join('\n'))[0]?.text||'无']);
     guard(aux.length&&docs.length,'请提供有效文案与依据');const n=aux.filter(t=>!t[1]).length;set('缺少原文依据',n+' 处',n,'逐句核对规格，未匹配的表述需要补证。');break}
    case 'collect':set('提取文本',c.length+' 字',false,b);break;
    case 'watch':{const prev=b.split('\n'),next=c.split('\n');aux=[prev.filter(t=>!next.includes(t)),next.filter(t=>!prev.includes(t))];set('行变化','−'+aux[0].length+'  +'+aux[1].length,b!==c,b===c?'未变化':'内容已变化');break}
    case 'crm':{const days=Math.floor((new Date(today())-new Date(e))/86400000);set('距上次购买',days+' 天',days>=f,'客单价 '+money(b/c));break}
    case 'delivery':{const dep=state.items.find(z=>z.data[0]===f),block=f!=='无'&&dep?.stage!==3;set(b,block?'等待 '+f:'可继续',block||state.items[i].stage!==3&&e<today(),c+' · '+e);aux=block;break}
    case 'luma':set(c,e+' pcs',false,f);break;
    case 'booking':{const m=mins(e);guard(m+ +f<=1440,'服务超出当天');set(b,e+' – '+String(Math.floor((m+ +f)/60)).padStart(2,'0')+':'+String((m+ +f)%60).padStart(2,'0'),false,g+' · ¥'+h);break}
    case 'eval':guard(+b<=+e&&+c<=+e,'通过数不得超过总数');set('通过率',money(c/e*100)+'%',+c<+b,'较旧版 '+money((c-b)*100/e)+' 个百分点');break;
    case 'ads':guard(+c<=+b&&+g<=+c,'订单数、点击或展示异常');set('ROAS',+e?money(f/e):'—',+e>+f,'CTR '+money(c/b*100)+'% · CPC '+(+c?money(e/c):'—'));break;
    case 'flux':set('账实差额',money(b-c),Math.abs(A.cents(b)-A.cents(c))>A.cents(e),'容差 '+e);break;
    case 'parcel':set('数量',c+' 件',data.some((r,j)=>i!==j&&r[1]===b),b);break;
    case 'qms':set('复验',h,h!=='通过',g<today()&&h!=='通过'?'超期':'截止 '+g);break;
    case 'inspector':{const prices=[b,c,e].map(Number);set('目录核验',prices.includes(0)?'缺语言':new Set(prices).size!==1?'起订量冲突':'一致',prices.includes(0)||new Set(prices).size!==1,f);break}
    case 'rongyi':{guard(+e>0&&+c>0,'长度须为正数');const n=Math.ceil(c*(100+Number(f))/(100*e)-1e-10);set('整包采购',Math.ceil(n/g)+' 包',false,n+' 根，余 '+(Math.ceil(n/g)*g-n)+' 根');break}
    case 'proto':set('月成本',money((b*e+c*f)*g/1e6),false,'按填写单价，统一币种');break;
    default:{
     aux=group.get(id==='cash'?b:a);
     if(id==='returns')set('贡献利润',aux[3],+aux[3]<0,aux[4]);
     if(id==='quality')set('不良率',aux[2],!aux[4].includes('通过'),aux[4]);
     if(id==='desk')set('建议派给',aux[2],aux[2]==='人工复核',aux[3]);
     if(id==='leads')set(aux[2],aux[3]+' · '+aux[4],aux[5]!=='准备报价',aux[5]);
     if(id==='transit')set(b,aux[3],!['归档','常规跟踪'].includes(aux[5]),aux[5]);
     if(id==='cash')set('发票余额',aux[4]+' '+aux[1],+aux[4]!==0,aux[5]+' · '+aux[6]);
    }
   }
   return {...state.items[i],index:i,label,value,bad,desc,aux};
  });
  return {rows,report};
 }
 function verify(p,s){
  guard(s.items.length<=2000,'每个项目最多 2000 条，请先归档并备份');
  guard(JSON.stringify(s.items).length<600000,'资料过大，单个工作区上限 60 万字符');
  const unique=new Set(),slots=new Map();
  for(const item of s.items){
    const d=item.data;
    if(['orders','qms','stock','inspection','delivery','listing','inspector','flux','parcel','proto'].includes(p.code)){
      guard(!unique.has(d[0]),'重复编号 '+d[0]);unique.add(d[0]);
    }
    if(p.code==='booking'){
      const key=JSON.stringify([d[1].trim(),d[2]]),group=slots.get(key)||[],m=mins(d[3]);
      guard(!group.some(([a,b])=>m<b&&a<m+ +d[4]),d[1]+' 的预约时段冲突');
      group.push([m,m+ +d[4]]);slots.set(key,group);
    }
  }
  if(p.code==='delivery'){
   const deps=new Map(s.items.map(x=>[x.data[0],x.data[4]]));
   for(const k of deps.keys()){
    let v=k;const seen=new Set();
    while(v!=='无'){guard(deps.has(v),'找不到前置任务 '+v);guard(!seen.has(v),'任务存在循环依赖');seen.add(v);v=deps.get(v)}
   }
  }
  if(p.code==='returns')A.train(s.context);
  if(p.code==='desk'&&s.context)guard(s.context.trim()&&s.context.split('\n').filter(Boolean).every(l=>/^[^｜|]+[｜|][^｜|]+$/.test(l)),'请填写 部门｜制度正文');
  const result=describe(p,s);
  for(const row of result.rows){
   if(row.stage===p.steps.length-1)guard(!blocking(p,row),'存在已签核记录与本次变更冲突');
  }
  return result;
 }
 function blocking(p,row){
  if(['claims','flow','inspection','qms','cash','parcel','listing','quality','inspector','eval','trade','flux','robot'].includes(p.code)&&row.bad)return true;
  if(p.code==='qms'&&row.data.slice(3,5).some(x=>/^(无|待查|待定)$/.test(x)))return true;
  if(p.code==='orders'&&Number(row.data[3])!==Number(row.data[4]))return true;
  if(p.code==='delivery'&&row.aux)return true;
  if(p.code==='transit'&&row.data[4]!=='已签收')return true;
  return false;
 }
 function mutate(p,old,op,user){
  guard(op&&Number.isInteger(op.rev)&&op.rev===old.rev,'记录已变更，请刷新后再操作');
  const s=structuredClone(old),id=op.key,index=s.items.findIndex(x=>x.key===id),item=s.items[index],last=p.steps.length-1;
  const author=user.role==='author'||user.role==='demo',review=user.role==='reviewer'||user.role==='demo';
  const str=(v,len)=>{guard(typeof v==='string'&&v.length<=len,'文本长度超限');return v.trim()};
  const note=str(op.note||'',500);let what='',ref='';
  if(['create','import'].includes(op.kind)){
   guard(author,'需要录入权限');
   const list=op.kind==='import'?op.rows:[op.data];guard(Array.isArray(list)&&list.length&&list.length<=2000,'请提供 1 至 2000 条记录');
   const added=list.map((d,i)=>({data:read(p,d),stage:0,owner:str(op.owner||'',60),remark:note,key:crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),last:user.name}));
   s.items.unshift(...added);what=op.kind==='import'?'批量导入 '+list.length+' 条':'新建';ref=added[0].data[0];
  }else if(op.kind==='context'){
   guard(review,'需要复核权限');guard(['returns','desk','transit'].includes(p.code),'无此设置');
   s.context=str(op.text,25000);guard(s.context,'设置不能为空');what='更新业务设置';
  }else{
   guard(item,'记录不存在');ref=item.data[0];
   if(op.kind==='plan'){
    guard(author&&p.code==='quality'&&item.stage<last,'请由录入员在签核前登记');
    const cause=str(op.plan?.cause,1000),action=str(op.plan?.action,1000);guard(cause&&action,'请填写完整根因和纠正措施');
    item.plan={cause,action};item.last=user.name;what='登记纠正措施';
   }else if(op.kind==='edit'){
    if(p.code==='quality'&&item.data.slice(0,6).some((x,i)=>x!==op.data[i])){
      delete item.plan;guard(op.data[6]==='未复验','初检信息改变，请先将复验结果改为未复验，再重新登记纠正措施与复验');
    }
    guard(author&&item.stage<last,'已完成的记录需先退回或需要录入权限');
    item.data=read(p,op.data);item.owner=str(op.owner||'',60);item.remark=note;item.last=user.name;
    what='编辑';
   }else if(op.kind==='remove'){
    guard(author&&item.stage===0&&note,'仅可移除初始记录，需填写原因');s.items.splice(index,1);what='移除';
   }else if(op.kind==='back'){
    guard(item.stage>0&&note&&(review||author&&item.stage<last),'请填写退回原因，已完成记录仅限复核员退回');item.stage--;what='退回至 '+p.steps[item.stage];
   }else if(op.kind==='advance'){
    guard(item.stage<last,'记录已完成');
    if(item.stage+1===last){
      if(p.code==='quality'&&(+item.data[4]>0||+item.data[3]>+item.data[5]))guard(item.plan,'初检异常批次必须先登记根因和纠正措施');
      guard(review&&note,'最后一步需要复核员填写意见');guard(user.role==='demo'||item.last!==user.name,'不能复核自己录入的记录');
      guard(!blocking(p,describe(p,s).rows[index]),'业务校验未通过，先解决异常或补齐资料');
    }else guard(author,'需要操作权限');
    if(p.code==='delivery')guard(!describe(p,s).rows[index].aux,'前置任务尚未完成');
    item.stage++;what='转至 '+p.steps[item.stage];
   }else throw Error('未知操作');
  }
  verify(p,s);
  s.rev++;
  s.events.unshift({time:Date.now(),actor:user.name,what,ref:ref.slice(0,120),note,key:item?.key||s.items[0]?.key||'',rev:s.rev});
  s.events=s.events.slice(0,150);
  return s;
 }
 return {read,init,verify,mutate,describe,today,materials,mins,money,csv,split,blocking};
})();
if(typeof module!=='undefined')module.exports=Rules;
