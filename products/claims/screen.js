'use strict';
function screenFor(rows){
 const terms=button('查阅示例条款',()=>dialog('安心行综合意外险 · 虚构示例',...P.context.split('\n').map(t=>sub(t))));
 return stack(callout('材料收件簿','使用匿名申请编号。材料清单只做收件核对，不做理赔决定。',terms),
 inbox(rows,x=>[between(strong(x.data[0]),textValue(x)),span(x.data[1]+' · '+x.data[3])],x=>{
 const checks=R.materials(x.data).map(m=>{const n=input('','checkbox');n.checked=!x.aux.includes(m);n.disabled=x.stage===3||!permitted();return [n,m]});
 const save=primary('保存收件清单',()=>{const data=x.data.slice();data[2]=checks.filter(t=>t[0].checked).map(t=>t[1]).join('、')||'无';return commit('edit',{key:x.key,data,owner:x.owner,note:x.remark})});
 return stack(title(x.data[0]+' · '+x.data[1]),line('收件进度',checks.length-x.aux.length+' / '+checks.length,ratio(checks.length-x.aux.length,checks.length)),div('checkGrid',...checks.map(([n,k])=>h('label','check',n,k))),x.stage===3||!permitted()?null:save)
 }))
}
boot();