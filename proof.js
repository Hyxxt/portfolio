'use strict';
// The portfolio, browser demos and Node checks all run the same business functions.
function experiment(i){
 const spec=labFixtures[productRoutes[i]];
 const content=box('tryBody'), frame=box('tryOut'), actions=box('tryActions');
 const state=el('div','readback');state.setAttribute('role','status');
 const meta={
  5:['检索门槛调高，会漏掉哪些问题？','3 份模拟制度，12 道有依据的问题和 8 道范围外问题。比较首个匹配标题与人工标注的预期标题。'],
  32:['退款之外再补偿 10 元，会亏多少？','调整模拟订单 SO-831 的退款和额外补偿。金额以分为单位核算，超过实收的退款会被拒绝。'],
  33:['严重缺陷能不能直接签核？','用 B-209 模拟一次签核请求。切换复验结果和整改状态，看系统在哪一步拦截。']
 }[i];
 const title=el('h2','',meta[0]);const result=box('tryResult',state,content);
 frame.append(el('div','eyeline','现场验证　 /　 模拟数据'),title,el('p','tryHelp',meta[1]),actions,result);
 function kpi(name,value,note){
   return box('kpi',el('span','',name),el('b','',value),el('span','',note))
 }
 function options(group,choices,initial,run){
  const wrap=box('tryChoice');wrap.setAttribute('role','group');wrap.setAttribute('aria-label',group);
  for(const [v,name] of choices){
   const btn=makeButton(name,()=>{for(const peer of wrap.children)peer.setAttribute('aria-pressed',String(peer===btn));run(v)},'pick');
   btn.setAttribute('aria-pressed',String(initial===v));wrap.append(btn);
  }
  return wrap
 }
 function code(data){
  const outer=el('details','codeRead');
  outer.append(el('summary','','查看实际执行的代码'));
  for(const [path,fn] of data)outer.append(el('div','codeFile',path),el('pre','',fn.toString()));
  return outer
 }
 function grid(rows){
  const table=el('table','resultGrid');rows.forEach((row,i)=>{
   const tr=el('tr');for(const item of row)tr.append(el(i?'td':'th','',item));table.append(tr)
  });const scroller=box('gridScroll',table);scroller.tabIndex=0;scroller.setAttribute('aria-label','评测明细');return scroller
 }
 const csv=(name,rows)=>{const a=link('',URL.createObjectURL(new Blob([Atelier.toCSV(rows)],{type:'text/csv;charset=utf-8'})));a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)};
 if(i===5){
  const docs=Rules.init(spec,true).items;
  const param=location.hash.split('/')[2];
  let min=/^[1-4]$/.test(param)?Number(param):2,all=false;
  function update(){
   const {after:r,changes}=RetrievalCheck.diff(docs,min);
   const failures=r.rows.filter(d=>d[3]!=='符合预期');
   const head=['问题','预期','首个匹配','结果','命中词'];
   state.replaceChildren(kpi('首条命中',r.hits+' / '+r.positive,'有依据的问题'),kpi('误匹配',r.falseHits+' / '+r.negative,'原文没有答案'),kpi('漏检',r.missed+' / '+r.positive,'有依据但没找到'));
   const details=el('details','sampleText');details.append(el('summary','','阅读 3 份模拟制度'),...docs.map(d=>el('p','',d.data[0]+'　'+d.data[2])));
   content.replaceChildren(box('rowTools',el('b','',all?'所有问题':'待复核的 '+failures.length+' 题'),makeButton(all?'只看未通过':'查看全部 20 题',()=>{all=!all;update()},'textlink'),makeButton('导出本次结果',()=>csv('Recall-门槛'+min,[head,...r.rows]),'textlink')),grid([head,...(all?r.rows:failures)]),details);
   if(min!==2){
    const better=changes.filter(x=>x[4]==='修正').length,worse=changes.filter(x=>x[4]==='退步').length;
    const diffHead=['问题','预期','默认 2 词','当前 '+min+' 词','变化'];
    const diff=el('details','sampleText delta');diff.open=true;
    diff.append(el('summary','','对比默认门槛　修正 '+better+' 题 · 新增错误 '+worse+' 题'),grid([diffHead,...changes]),makeButton('导出变化明细',()=>csv('Recall-2词对比'+min+'词',[diffHead,...changes]),'textlink'));
    content.prepend(diff);
   }else content.prepend(el('p','eq','切换到 4 个词，查看哪些误匹配消失、哪些正确结果也被过滤。'));
  }
  actions.append(el('b','','最低命中词数'),options('最低命中词数',[[1,'1 个'],[2,'2 个 · 默认'],[3,'3 个'],[4,'4 个']],min,v=>{min=v;history.replaceState(null,'','#case/rag-case/'+min);update()}));
  update();
  frame.append(code([['engine.js · 构建索引',Atelier.buildIndex],['engine.js · 过滤与排序',Atelier.makeLookup],['recall/benchmark.js · 对照预期',RetrievalCheck.compare]]))
 }else if(i===32){
  const amount=(label,initial)=>{
   const n=el('input','moneyInput');n.type='number';n.step='.01';n.min=0;n.value=initial;n.setAttribute('aria-label',label);return n;
  };
  const input=amount('退款金额','199'),extra=amount('额外补偿','0');
  const msg=el('p','boundary');msg.setAttribute('role','alert');
  const base=Atelier.analyze('returns',Rules.csv([spec.fields,...spec.sample]),spec.context);
  const update=()=>{
   try{
    const r=Atelier.settlement(spec.sample[0],base.stats[0][1],input.value,extra.value);
    state.replaceChildren(kpi('订单贡献','¥ '+r.margin,'SO-831'),kpi('整批贡献','¥ '+r.total,'共 5 笔'),kpi('建议',r.advice,'亏损达到 50 元优先复核'));
    msg.textContent='';
    content.replaceChildren(el('p','eq','268.00 − '+Number(input.value).toFixed(2)+' − 96.00 − 18.00 − 12.00 − '+Number(extra.value).toFixed(2)+' ＝ '+r.margin+' 元'),el('p','','实收 − 退款 − 净货品成本 − 物流 − 平台费 − 补偿。试算不会写入台账。'),makeButton('下载试算明细',()=>csv('Margin-试算',[['订单号','实收','退款','净货品成本','物流','平台费','额外补偿','贡献利润','整批贡献','建议'],['SO-831','268',input.value,'96','18','12',extra.value,r.margin,r.total,r.advice]]),'textlink'))
   }catch(e){state.replaceChildren();content.replaceChildren();msg.textContent='已拦截　'+e.message}
  };
  actions.append(el('b','','退款（元）'),input,el('b','','补偿（元）'),extra);
  for(const [n,c,t] of [[199,0,'原始值'],[199,10,'补偿 10 元'],[192,0,'刚好亏 50 元'],[269,0,'超额退款']])actions.append(makeButton(t,()=>{input.value=n;extra.value=c;update()},'pick'));
  input.oninput=extra.oninput=update;result.prepend(msg);update();
  frame.append(code([['engine.js · 售后试算',Atelier.settlement],['engine.js · 复核建议',Atelier.reviewAdvice],['engine.js · 金额转分',Atelier.cents],['engine.js · 按订单计算及按 SKU 合并',apps[0].process],['engine.js · 原话分类',Atelier.train]]))
 }else{
  let passed=false,plan=true,self=false;
  const select=(label,yes,no,initial,fn)=>box('optPair',el('span','',label),options(label,[[false,no],[true,yes]],initial,v=>{fn(v);update()}));
  function update(){
   const author={role:'author',name:'录入员'},user={role:'reviewer',name:self?'录入员':'复核员'};
   let s=Rules.init(spec,false);
   const d=spec.sample[1].slice();d[6]=passed?'通过':'不通过';
   const apply=(kind,value={},u=author)=>{s=Rules.mutate(spec,s,{kind,rev:s.rev,key:s.items[0]?.key,note:'试运行',...value},u)};
   apply('create',{data:d});apply('advance');
   if(plan)apply('plan',{plan:{cause:'模拟调查发现夹具偏移',action:'更换夹具并重新抽样'}});
   apply('advance');
   let outcome='';try{apply('advance',{},user);outcome='复验通过、措施齐备且复核人与录入人不同，模拟签核成功。'}catch(e){outcome=e.message}
   const ok=s.items[0].stage===3;
   state.replaceChildren(kpi('严重缺陷','1 件','抽样 120 件'),kpi('当前阶段',spec.steps[s.items[0].stage],'B-209'),kpi('请求结果',ok?'通过':'已拦截','应用内试算'));
   content.replaceChildren(el('p',ok?'eq':'boundary',outcome),el('p','','这次请求使用独立的临时记录，不会修改台账。服务器另外校验团队、角色和版本号。'))
  }
  actions.append(select('复验','通过','未通过',passed,v=>passed=v),select('纠正措施','已登记','缺失',plan,v=>plan=v),select('复核人','本人','其他人',self,v=>self=v));
  update();
  frame.append(code([['products/rules.js · 业务拦截条件',Rules.blocking],['products/rules.js · 状态变更与签核校验',Rules.mutate]]))
 }
 return frame
}
