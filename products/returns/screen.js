'use strict';
function explore(rows){
 const q=input(tabState.query||'哪些订单亏损最多？','search','输入商品名和问题');
 const result=div('stack whyResult');
 function run(){
  result.replaceChildren();tabState.query=q.value;
  const probe=A.diagnose(rows.map(x=>x.data),q.value);
  const head=[...P.fields.slice(0,7),'贡献利润'];
  result.replaceChildren(div('paperNote',strong(probe.sku||'全部商品'),h('p','',probe.answer)),sub('实收 − 退款 − 净货品成本 − 物流 − 平台费。按分计算。'),table(head,probe.lines.slice(0,12)),between(sub('共 '+probe.lines.length+' 笔，按贡献利润升序展示前 12 笔。'),button('导出计算依据',()=>saveCSV('计算依据',[head,...probe.lines]))));
 }
 const choices=group(...['哪些订单亏损最多？','哪个商品退款最多？','怎么回本？'].map(k=>button(k,()=>{q.value=k;run()},'btn light')));
 const go=primary('查询',run,'search');q.onkeydown=e=>{if(e.key==='Enter')go.click()};q.oninput=()=>result.replaceChildren();
 dialog('经营问答',sub('本机按关键词选择计算规则。可加入商品全名，例如“'+rows[0].data[1]+'的利润”。'),choices,q,go,result);go.click()
}
function trial(rows,batch){
 const choice=select(rows.map((x,i)=>[String(i),x.data[0]+' · '+x.data[1]]),'0',reset);
 const refund=input('','number','退款金额'),extra=input('0','number','额外补偿');
 for(const n of [refund,extra]){n.min=0;n.step='.01';n.oninput=update}
 const result=div('stack');result.setAttribute('aria-live','polite');
 function reset(){refund.value=rows[+choice.value].data[3];extra.value='0';update()}
 function update(){
   const x=rows[+choice.value],d=x.data;
   try{
     const r=A.settlement(d,batch,refund.value,extra.value);
     const cols=['订单','SKU','原退款','拟退款','额外补偿','原贡献','试算贡献','贡献变化','整批贡献','建议'];
     const line=[d[0],d[1],d[3],refund.value,extra.value,x.aux[3],r.margin,r.delta,r.total,r.advice];
     result.replaceChildren(div('paperNote',strong('订单贡献 ¥ '+r.margin+'　·　'+r.advice),h('p','','原贡献 '+x.aux[3]+' 元，变化 '+(+r.delta>0?'+':'')+r.delta+' 元。整批贡献变为 '+r.total+' 元。')),group(primary('下载试算单',()=>saveCSV('补偿试算',[cols,line])),button('还原金额',reset)));
   }catch(e){result.replaceChildren(strong(e.message),button('还原金额',reset))}
 }
 dialog('售后方案试算',sub('退款不能超过实收。额外补偿单独扣除，单笔亏损达到 50 元时优先复核。试算不会写入台账。'),field('选择订单',choice),field('拟退款（元）',refund),field('额外补偿（元）',extra),result);
 reset();
}
function screenFor(rows,report){
 if(!report)return empty();
 const net=+report.stats[0][1],refund=sum(rows,3),gross=sum(rows,2),bundles=report.extra.rows;
 const costs=[['退款',refund],['货品成本',sum(rows,4)],['物流',sum(rows,5)],['平台费',sum(rows,6)]];
 if(!bundles.some(r=>r[0]===tabState.sku))tabState.sku='';
 const sku=select([['','所有商品'],...bundles.map(r=>r[0])],tabState.sku||'',v=>{tabState.sku=v;render()});
 sku.setAttribute('aria-label','筛选商品明细');const selected=rows.filter(x=>!tabState.sku||x.data[1]===tabState.sku);
 const ribbon=div('ribbon');for(const [k,v] of costs){const n=fill(ratio(v,costs.reduce((n,i)=>n+i[1],0)));n.title=k+' ¥'+format(v);ribbon.append(n)}
 const summary=div('profit',between(span('本期贡献利润  /  CNY'),button('查亏损原因',()=>explore(rows),'btn why','search')),h('strong','',format(net)),sub('实收 ¥'+format(gross)+'　·　退款占比 '+format(ratio(refund,gross),1)+'%'),ribbon,div('expense',...costs.map(([k,v])=>div('',span(k),strong(format(v))))));
 const sim=box(heading('退款敏感度',button('试算补偿',()=>trial(rows,report.stats[0][1]),'btn')),slider('模拟减少比例（%）',0,100,10,1,v=>stack(metric('预计贡献利润','¥ '+format(net+refund*v/100),'其余成本保持不变'),sub(net<0&&refund&&net+refund>=0?'收回 '+format(Math.ceil(-net/refund*10000)/100)+'% 的退款金额可回本。':'按当前成本结构估算。'))));
 const reasons=statsBy(rows.filter(x=>+x.data[3]>0).map(x=>[x.desc.split(' / ')[0],x.data[3]]));
 return stack(cols(summary,sim),div('twins',box(heading('商品贡献 · 元',button('导出 SKU',()=>saveCSV('商品贡献',[report.extra.columns,...bundles]),'link')),graph(bundles.map(r=>[r[0],+r[2]]))),box(heading('退款原因 · 金额',button('调整训练集',settings,'link')),graph(reasons),sub('本地朴素贝叶斯分类，需核对原话。'))),box(heading('订单损益',group(sku,button('导出分析',()=>saveCSV('损益',[report.columns,...selected.map(x=>x.aux)])))),rowsTable([...report.columns,'进度'],[...selected].sort((a,b)=>+a.value-+b.value),x=>[...x.aux,tag(x)])))
}
boot();
