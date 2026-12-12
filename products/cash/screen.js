'use strict';
function screenFor(rows,r){
 if(!r)return empty();
 return stack(div('currency',...r.extra.rows.map(([code,due,paid,owed,over])=>box(heading(code,pill('已收 '+format(paid))),metric('待收',format(owed),'超付 '+format(over)),line('到账进度','应收 '+format(due),ratio(+paid,+due))))),
 box(heading('发票账簿',button('下载核销清单',()=>saveCSV('核销',[r.columns,...r.rows]))),...r.rows.slice(0,45).map(d=>{
 const items=rows.filter(x=>x.data[1]===d[0]);
 const card=h('details','invoice',h('summary','',between(strong(d[0]+' · '+d[1]),span('应收 '+d[2]),span('已收 '+d[3]),pill(d[5],Number(d[4])?'red':'green'))),rowsTable(['流水号','本次到账','复核状态'],items,x=>[x.data[0],x.data[4],tag(x)]));
 return card
 }),sub('展开发票核对各笔流水。差额未清的发票无法签核。核销记录不会触发银行操作。')))
}
boot();