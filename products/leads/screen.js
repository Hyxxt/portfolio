'use strict';
function screenFor(rows,r){
 return stack(r?metrics(...r.stats):null,board(rows,x=>[between(strong(x.data[2]),span(x.data[0],'dim')),h('h3','',x.data[1]),sub(x.data[3]),textValue(x),sub(x.desc)]),rows.length?box(title('回信草拟'),inbox(rows,x=>[strong(x.data[1]),span(x.data[0])],x=>{
  const missing=[x.aux[3]==='待确认'?'quantity':'',x.aux[4]==='待确认'?'trade terms':''].filter(Boolean);
  const reply=area('Dear customer,\n\n'+(missing.length?'Could you please confirm the '+missing.join(' and ')+' for this enquiry?':'Thank you for your enquiry. We will prepare a quotation for '+x.aux[3]+' under '+x.aux[4]+' terms.')+'\n\nBest regards');
  return stack(news(x.data[3],x.aux.slice(3,5)),reply,button('下载邮件草稿',()=>download(x.data[0]+'.txt',reply.value)))
 })):null)
}
boot();