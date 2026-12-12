'use strict';
function screenFor(rows){
 return inbox(rows,x=>[strong(x.data[0]),textValue(x),sub(x.desc)],x=>stack(title(x.data[0]),div('twins',...['移除','新增'].map((s,i)=>div('diff',strong(s),...x.aux[i].map(v=>h('p',i?'added':'removed',v))))),button('以上次结果为基线',()=>edit(null,[x.data[0],x.data[2],'']))))
}
boot();