'use strict';
function screenFor(rows){
 const risk=rows.filter(x=>x.bad);
 return stack(metrics(['词条',rows.length],['已归因花费',format(sum(rows.filter(x=>x.data[4]==='是'),2))],['待止损复核',risk.length]),cols(box(heading('关键词',button('导出复核表',()=>exportRows(risk))),rowsTable(['投放词','点击','广告费','销售额','ACOS'],rows,x=>[...x.data.slice(0,4),textValue(x)])),box(title('目标与实际'),...rows.slice(0,9).map(x=>button(stack(line(x.data[0],x.value,ratio(x.data[2],x.data[3])||(+x.data[2]?100:0),x.bad?'loss':''),sub(x.desc)),()=>detail(x),'docLink')))))
}
boot();