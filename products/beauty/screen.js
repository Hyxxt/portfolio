'use strict';
function screenFor(rows){
 return stack(headline('活动贡献 ¥'+format(rows.reduce((n,x)=>n+ +x.value,0)),'推广费 ¥'+format(sum(rows,6))+' · 销出 '+sum(rows,2)+' 件',button('活动台账',()=>navigate('records')),'beauty.png'),div('gallery',...rows.slice(0,15).map(x=>selection(x,[span(x.data[1],'kicker'),title(x.data[0]),metric('贡献利润',format(x.value),x.desc,x.bad?'negative':''),line('投放成本占比',format(ratio(x.data[6],x.data[2]*x.data[3]))+'%',ratio(x.data[6],x.data[2]*x.data[3]))]))))
}
boot();