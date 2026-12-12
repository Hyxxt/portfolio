'use strict';
function screenFor(rows){
 const conflicts=rows.filter(x=>x.bad);
 return stack(callout('联合键去重','按平台和订单编号匹配，重复条目保留原始行。',button('导出异常表',()=>exportRows(conflicts))),div('robotPath',...['读取平台流水','核对唯一键','复核金额','输出异常'].map((v,i)=>metric(v,[rows.length,new Set(rows.map(x=>JSON.stringify(x.data.slice(0,2)))).size,rows.filter(x=>+x.value!==0).length,conflicts.length][i]))),
 box(rowsTable(['平台','单号','平台金额','账面金额','差额','结果'],rows,x=>[...x.data,textValue(x),x.desc])))
}
boot();