'use strict';
function screenFor(rows,r){
 return stack(!space.context?callout('团队制度库为空','请由复核员录入经确认的制度。在此之前，所有工单交人工处理。',button('查看制度',settings)):null,between(group(title('待分派 '+rows.filter(x=>!x.stage).length),pill(rows.filter(x=>x.bad).length+' 条转人工','red')),button('管理制度',settings,'btn','settings')),
 inbox(rows,x=>[between(strong(x.data[0]),textValue(x)),span(x.data[1]),sub(x.owner||'未分配')],x=>{
 const reply='您好，关于「'+x.data[1]+'」，'+(x.bad?'暂时没有足够的制度依据，已记录待人工核实。':x.desc.replace(/^\[\d+\]\s*/,''));
 return stack(title(x.data[1]),fact('建议部门',x.value),news(x.desc,x.aux[4].split('、')),div('paperNote',strong('回复草稿'),h('p','',reply),copy(reply)),permitted()&&x.stage<3?button('指派经办人',()=>edit({...x,owner:x.bad?'':x.value})):null)
 }))
}
boot();