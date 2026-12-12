'use strict';
function screenFor(rows){
 return stack(div('hazard',strong('需跟进 '+rows.filter(x=>x.bad).length+' 单'),span('根因、纠正措施、复验结论齐备后方可关闭。')),board(rows,x=>[between(strong(x.data[0]),textValue(x)),title(x.data[2]),sub(x.data[1]),fact('措施',x.data[4]),sub(x.desc)]))
}
boot();