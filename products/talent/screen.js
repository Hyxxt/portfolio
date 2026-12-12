'use strict';
function screenFor(rows){
 return stack(board(rows,x=>[strong(x.data[0]),x.data[1],textValue(x)]),inbox(rows,x=>[x.data[1],sub(x.data[0])],x=>stack(title('经历证据'),...x.aux.map(([skill,line])=>div('evidence',pill(skill,line?'green':'red'),line?news(line,[skill]):span('缺少原句，待补充'))),copy(x.aux.map(([k,l])=>k+' · '+(l||'待补充')).join('\n')))))
}
boot();