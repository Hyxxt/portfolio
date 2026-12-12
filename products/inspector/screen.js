'use strict';
function screenFor(rows){
 return stack(metrics(['目录 SKU',rows.length],['缺版本',rows.filter(x=>x.value==='缺语言').length],['起订量冲突',rows.filter(x=>x.value.includes('冲突')).length]),
 box(heading('多语言起订量矩阵',button('导出修复清单',()=>exportRows(rows.filter(x=>x.bad)))),rowsTable(['SKU','标题','EN','ES','PT','检查结果'],rows,x=>[x.data[0],x.data[4],...x.data.slice(1,4).map(t=>pill(+t?t:'缺失',+t?'':'red')),textValue(x)])))
}
boot();