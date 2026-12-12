'use strict';
function screenFor(rows){
 return stack(metrics(['待交付',sum(rows,3)-sum(rows,4),'件'],['超期',rows.filter(r=>r.bad).length,'单']),box(heading('交付进度',button('导出未交明细',()=>saveCSV('交付计划',[[...P.fields,'待交件数'],...rows.filter(x=>+x.value>0).map(x=>[...x.data,x.value])]))),...[...rows].sort((a,b)=>a.data[2].localeCompare(b.data[2])).slice(0,28).map(x=>selection(x,[between(strong(x.data[0]+' · '+x.data[1]),pill(x.data[2],x.bad?'red':'')),line(x.desc,x.data[4]+' / '+x.data[3],ratio(x.data[4],x.data[3])),permitted()&&+x.value>0?span('点击登记本次发货 →','dim'):null],x=>{
 if(!permitted()||!+x.value)return detail(x);
 const amount=input('','number','本次发货件数');amount.min='1';amount.max=x.value;
 const rev=space.rev;
 dialog('发货登记 · '+x.data[0],sub('待交 '+x.value+' 件'),amount,group(button('查看订单',()=>detail(x)),primary('确认发货',()=>{
  if(!Number.isInteger(+amount.value)||+amount.value<1||+amount.value>+x.value)throw Error('请填写待交数量以内的正整数');
  const data=x.data.slice();data[4]=String(+data[4]+ +amount.value);
  return commit('edit',{data,key:x.key,owner:x.owner,note:'本次发货 '+amount.value+' 件'},rev)
 })))
 }))))
}
boot();