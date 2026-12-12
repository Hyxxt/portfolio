'use strict';
function screenFor(rows){
 const spend=sum(rows,3),sales=sum(rows,4),funnel=[['展示',sum(rows,1)],['点击',sum(rows,2)],['下单',sum(rows,5)]];
 return stack(metrics(['广告支出',format(spend)],['销售额',format(sales)],['综合 ROAS',spend?format(sales/spend):'—']),cols(box(title('投放回报排序'),graph(rows.map(x=>[x.data[0],Number(x.value)||0]).sort((a,b)=>b[1]-a[1]))),box(title('转化漏斗'),...funnel.map(([k,n],i)=>div('funnelLevel',span(k+'　'+n),strong(i?format(ratio(n,funnel[i-1][1]))+'%':''))))),box(rowsTable(['活动','展示','点击','广告费','销售','订单','表现'],rows,x=>[...x.data,x.desc])))
}
boot();