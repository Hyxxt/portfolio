'use strict';
function auditQueue(rows){
 const pending=rows.filter(x=>x.stage<3).map(x=>{
   const [batch,v,n,b,h,max,test,owner]=x.data;
   const flagged=+h>0||+b>+max;
   const reason=[];
   if(flagged&&!x.plan)reason.push('补充根因与措施');
   if(test==='不通过')reason.push('重开纠正单');
   else if(flagged&&test!=='通过')reason.push('补充复验结果');
   if(x.stage<2)reason.push('流程尚未到复验阶段');
   return {x,blocked:reason.length>0,line:[batch,v,owner,P.steps[x.stage],test,reason.join('、')||'待复核员确认']};
 }).sort((a,b)=>Number(b.blocked)-Number(a.blocked));
 const head=['批号','供应商','责任人','阶段','复验','待办'];
 const list=div('stack'),summary=strong('');
 const filter=select([['all','全部未签核'],['hold','待补齐'],['ready','待复核员确认']],'all',update);
 function update(){
   const visible=pending.filter(t=>filter.value==='all'||(filter.value==='hold')===t.blocked);
   summary.textContent=visible.length+' 批';
   list.replaceChildren(sub('检查初检异常、纠正措施和复验状态。点击批次查看详情。正式签核还需核对人员与权限。'));
   if(visible.length)list.append(table(head,visible.map(t=>t.line),i=>detail(visible[i].x)),button('导出当前清单',()=>saveCSV('签核预检',[head,...visible.map(t=>t.line)])));
   else list.append(sub('当前筛选条件下没有批次。'));
 }
 update();dialog('签核预检',between(field('筛选批次',filter),summary),list)
}
function scorecard(rows){
 const cols=['供应商','批次','抽样','不良','加权不良率','严重缺陷','待处理批次'];
 const data=A.vendors(rows.map(x=>x.data));
 dialog('供应商复盘',sub('按总不良件数除以总抽样件数计算。严重缺陷单列，复验结果不覆盖初检计数。'),table(cols,data),group(button('下载供应商报告',()=>saveCSV('供应商复盘',[cols,...data])),button('导出待处理批次',()=>exportRows(rows.filter(x=>x.bad)))))
}
function correct(x){
 const cause=area(x.plan?.cause||'','调查证据与根因'),action=area(x.plan?.action||'','写明措施、负责人和复查节点'),rev=space.rev;
 dialog('纠正措施 · '+x.data[0],field('根因与依据',cause),field('纠正与预防措施',action),primary('登记措施',()=>commit('plan',{key:x.key,plan:{cause:cause.value,action:action.value},note:'更新纠正措施'},rev)))
}
function screenFor(rows,report){
 if(!report)return empty();
 return stack(between(sub('按批次追踪初检、纠正措施和复验。'),group(button('签核预检',()=>auditQueue(rows),'btn primary'),button('供应商复盘',()=>scorecard(rows),'btn','list'))),metrics(...report.stats.map(x=>[...x,'批次'])),inbox([...rows].sort((a,b)=>+b.bad-+a.bad),x=>[between(strong(x.data[0]),textValue(x)),span(x.data[1]),sub(x.desc)],x=>{
  const [batch,v,n,b,h,l,test,owner]=x.data;
  const choices=group(...['未复验','不通过','通过'].map(t=>button(t,()=>{const data=x.data.slice();data[6]=t;edit(xWith(x,data))},'btn '+(t===test?'primary':''))));
  const cells=div('samples');for(let i=0;i<Math.min(n,100);i++)cells.append(span('','dot '+(i<h?'critical':i<b?'fault':'')));
  return stack(heading(batch,pill(owner)),title(v),cells,sub('抽样 '+n+' 件 · 严重 '+h+' 件 · 缺陷 '+b+' 件 · 允许 '+l+' 件。方格按数量示意，最多 100 件。'),fact('处置建议',x.desc),x.plan?stack(fact('根因',x.plan.cause),fact('措施',x.plan.action)):null,(+h||+b>+l||test==='不通过')&&permitted()&&x.stage<3?button(x.plan?'更新纠正措施':'登记纠正措施',()=>correct(x)):null,permitted()&&x.stage<3?stack(strong('登记复验结果'),choices):fact('复验',test))
 }))
}
boot();