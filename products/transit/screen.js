'use strict';
function screenFor(rows,r){
 const ordered=[...rows].sort((a,b)=>+b.bad-+a.bad||a.data[2].localeCompare(b.data[2]));
 return stack(between(span('统计截至 '+space.context.replace('T',' '),'dim'),button('更改时间',settings)),r?metrics(...r.stats):null,
 box(title('运输调度'),...ordered.slice(0,30).map(x=>{
 const [k,carrier,due,trace,state]=x.data;
 return button(div('routeRow',div('',strong(k),sub(carrier)),div('trackLine',span(trace),span(state,'marker'),span(due)),div('',textValue(x),sub(x.desc))),()=>detail(x),'routeButton')
 })),box(title('承运商未签收件数'),graph(statsBy(rows.filter(x=>x.data[4]!=='已签收').map(x=>[x.data[1],1])),n=>n+' 件')))
}
boot();