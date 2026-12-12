'use strict';
function screenFor(rows){
 const prompt=area(tabState.prompt||'','输入测试问题…'),answer=div('answer');
 const send=primary('运行测试',async()=>{
  if(!team()||!session.ai)return error('请在团队服务器连接模型并登录。价格测算可直接使用。');
  send.disabled=true;answer.textContent='正在等待响应…';const t=performance.now();
  try{const r=await api('assist',{app:id,question:prompt.value});answer.replaceChildren(pill(Math.round(performance.now()-t)+' ms'),h('p','wrap',r.text),copy(r.text))}
  catch(e){answer.textContent=e.message}finally{send.disabled=false}
 });
 return cols(box(heading('Playground',pill(session.ai&&team()?'团队模型':'未连接')) ,prompt,sub('提示词会发送到团队配置的模型。右侧模型名和价格只用于成本估算。'),send,answer),box(title('每月费用模拟'),slider('月调用量',1000,1000000,10000,1000,n=>graph(rows.map(x=>[x.data[0],(x.data[1]*x.data[3]+x.data[2]*x.data[4])*n/1e6]))),...rows.slice(0,10).map(x=>selection(x,[strong(x.data[0]),sub('输入 '+x.data[3]+' tokens · 输出 '+x.data[4]+' tokens'),fact('已保存月预算',x.value)]))))
}
boot();