'use strict';
function screenFor(rows){
 const total=sum(rows,2),bad=sum(rows,3);
 return stack(metrics(['检验数量',total],['缺陷件数',bad],['缺陷率',format(ratio(bad,total))+'%']),cols(box(heading('批次报告',reportButton()),rowsTable(['批号','商品','抽样','缺陷率','结论'],rows,x=>[x.data[0],x.data[1],x.data[2],textValue(x),x.bad?'超标':'未超标'])),box(title('按缺陷描述汇总'),graph(statsBy(rows.map(x=>[x.data[5],x.data[3]])),n=>n+' 件'))))
}
boot();