'use strict';
function screenFor(rows){
 return stack(div('tradeHeadline',metric('商机总额 · 同币种',format(rows.reduce((s,x)=>s+x.data[2]*x.data[3]*(1-x.data[5]/100),0)),'按折后报价累计'),metric('待调整',rows.filter(x=>x.bad).length,'负毛利商机'),art()),board(rows,x=>[between(strong(x.data[0]),pill(x.data[6])),span(x.data[1]),fact('预计毛利',textValue(x)),sub(x.desc)]),box(title('折扣测算'),inbox(rows,x=>[strong(x.data[0]),x.data[1]],x=>slider('报价折扣（%）',0,100,+x.data[5],.1,v=>{
  const d=x.data.slice();d[5]=String(v);return stack(fact('折后金额',format(d[2]*d[3]*(1-v/100))),fact('毛利',format(d[2]*(d[3]*(1-v/100)-d[4]))),permitted()&&x.stage<3?button('采用到报价',()=>edit(xWith(x,d))):null)
 }))))
}
boot();