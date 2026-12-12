'use strict';
function screenFor(rows){
 const pending=rows.filter(x=>x.bad);
 return stack(between(sub('按起购量和包装倍数取整，库存足够的物料不计入。'),button('导出采购清单',()=>saveCSV('采购清单',[['料号','品名','建议采购'],...pending.map(x=>[x.data[0],x.data[1],x.value])]))),
 div('gallery',...rows.slice(0,30).map(x=>selection(x,[between(span(x.data[0],'kicker'),textValue(x)),title(x.data[1]),div('spools',...[0,1,2,3,4,5,6,7].map(i=>span('',i/8<x.data[4]/x.data[3]?'has':''))),fact('需求 / 在库',x.data[3]+' / '+x.data[4]+' '+x.data[2]),sub(x.desc)]))))
}
boot();