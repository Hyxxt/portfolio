'use strict';
function screenFor(rows){
 const done=rows.filter(x=>x.stage===3).length;
 return stack(box(between(group(pill(rows.filter(x=>x.aux).length+' 项被阻塞','red'),span(rows.length+' 个任务')),span(done+' 已完成')),line('迭代完成率',format(ratio(done,rows.length),0)+'%',ratio(done,rows.length))),board(rows,x=>[between(pill(x.data[1],x.data[1]==='紧急'?'red':''),span(x.data[3],'dim')),title(x.data[0]),textValue(x),between(div('avatar',x.data[2][0]),span(x.data[2]))]))
}
boot();