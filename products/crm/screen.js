'use strict';
function screenFor(rows){
 const todo=rows.filter(x=>x.bad);
 return stack(headline('今天有 '+todo.length+' 位客户需要回访','累计消费 ¥'+format(sum(rows,1))+' · '+sum(rows,2)+' 笔订单',button('导出回访名单',()=>exportRows(todo))),
  div('gallery',...[...rows].sort((a,b)=>a.data[3].localeCompare(b.data[3])).slice(0,24).map(x=>selection(x,[between(div('avatar',x.data[0][0]),tag(x)),title(x.data[0]),fact('最近下单',x.data[3]),textValue(x),sub(x.desc)]))))
}
boot();