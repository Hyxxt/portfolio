'use strict';
const box=(...x)=>div('panel',...x),stack=(...x)=>div('stack',...x),cols=(l,r)=>div('cols',l,r);
const tag=x=>pill(P.steps[x.stage],x.stage===P.steps.length-1?'green':'');
const metric=(label,value,note,cls='')=>div('metric '+cls,span(label,'dim'),h('b','',value),note?sub(note):null);
const metrics=(...list)=>div('metrics',...list.map(x=>metric(...x)));
const sum=(r,i)=>r.reduce((n,x)=>n+Number(x.data[i]),0);
const art=(k='photo.webp')=>div('art',pic(k));
const fact=(k,v)=>div('fact',span(k),strong(v));
const selection=(x,items,click=detail)=>button(div('selbody',...items),()=>click(x),'selectCard');
const heading=(s,a)=>between(title(s),a);
const line=(text,value,rate,mode='')=>div('bar',between(span(text),strong(value)),div('meter',fill(rate,mode)));
function fill(n,cl){const f=div('fill '+(cl||''));f.style.width=Math.max(0,Math.min(100,n||0))+'%';return f}
function ratio(n,d){return d?100*n/d:0}
function reportButton(){return button('打印报告',()=>window.print(),'btn','export')}
function callout(label,detail,action){return div('callout',div('',title(label),sub(detail)),action)}
function empty(){return div('empty',title('暂无'+P.unit),sub('从上方新建或导入 CSV 开始。'))}
function headline(titleText,desc,content,url){return div('banner',div('bannerCopy',span(P.brand,'kicker'),h('h2','',titleText),sub(desc),content||null),art(url))}
function board(rows,formatCard){
 return div('board',...P.steps.map((stage,i)=>{
  const arr=rows.filter(x=>x.stage===i);
  return div('lane',between(strong(stage),pill(arr.length)),...arr.slice(0,40).map(x=>selection(x,formatCard(x))),arr.length?null:span('暂无记录','dim'),arr.length>40?sub('更多记录见台账'):null)
 }))
}
function inbox(rows,summary,content){
 if(!rows.length)return empty();
 const list=div('inbox'),right=div('reader'),search=input('','search','搜索'+P.unit);
 const left=div('listPane',search,list);
 let shown=rows;
 function pick(x){
  active=x.key;
  list.querySelectorAll('button').forEach(b=>b.classList.toggle('picked',b.dataset.key===active));
  right.replaceChildren(content(x),between(tag(x),button('查看与办理',()=>detail(x),'btn','brief')),actions(x))
 }
 function show(){
  list.replaceChildren();for(const x of shown.slice(0,120)){const b=selection(x,summary(x),pick);b.dataset.key=x.key;list.append(b)}
  if(shown.length)pick(shown.slice(0,120).find(x=>x.key===active)||shown[0]);else right.replaceChildren(sub('没有匹配项。'));
  if(shown.length>120)list.append(sub('仅显示前 120 条，可继续搜索。'))
 }
 search.oninput=()=>{shown=rows.filter(x=>x.data.join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));show()};
 show();return div('split',left,right)
}
function rowsTable(labels,rows,mapper){
 const list=rows.slice(0,35);
 return stack(table(labels,list.map(mapper),i=>detail(list[i])),rows.length>35?button('查看全部 '+rows.length+' 条',()=>navigate('records')):null)
}
const textValue=x=>pill(x.value,x.bad?'red':'green');
function statsBy(items){
 const sum=new Map();for(const [k,v] of items)sum.set(k,(sum.get(k)||0)+Number(v));return [...sum].sort((a,b)=>b[1]-a[1]);
}
function graph(items,formatFn=n=>format(n)){
 const vals=items.slice(0,12),max=Math.max(...vals.map(x=>Math.abs(x[1])),.000001);
 return stack(...vals.map(([k,n])=>line(k,formatFn(n),ratio(Math.abs(n),max),n<0?'loss':'')))
}
function slider(label,lo,hi,initial,step,show){
 const el=input(initial,'range',label);el.min=lo;el.max=hi;el.step=step;el.value=initial;
 const pane=div('sim'),num=strong(initial);const update=()=>{num.textContent=el.value;pane.replaceChildren(show(+el.value))};el.oninput=update;update();
 return stack(between(span(label),num),el,pane)
}
function news(text,keys){
 const p=h('p','quote'),hits=new Set();for(const key of keys.filter(Boolean)){let i=text.toLowerCase().indexOf(key.toLowerCase());while(i>=0){for(let j=i;j<i+key.length;j++)hits.add(j);i=text.toLowerCase().indexOf(key.toLowerCase(),i+key.length)}}
 let pos=0;for(let i=1;i<=text.length;i++){if(hits.has(i)!==hits.has(pos)||i===text.length){p.append(h(hits.has(pos)?'mark':'span','',text.slice(pos,i)));pos=i}}
 return p
}
function xWith(x,data){return {...x,data}}
function knowledge(rows,medical){
 const docs=rows.filter(x=>x.stage===2),q=area(tabState.q||(medical?'设备报修工单需要填写什么信息':'差旅报销需要哪些材料'));
 q.rows=2;const results=div('stack'),scope=select(['全部',...new Set(docs.map(x=>x.data[1]))],'全部',run);scope.setAttribute('aria-label','检索分类');q.setAttribute('aria-label','问题');
 function run(){
  const source=docs.filter(x=>scope.value==='全部'||scope.value===x.data[1]);tabState.q=q.value;
  const t=performance.now(),hits=A.makeLookup(docs,scope.value,medical?2:tabState.minHits||2)(q.value);const ms=(performance.now()-t).toFixed(1);
  results.replaceChildren(heading('引用依据',pill(hits.length+' 条匹配 · '+ms+' ms')));
  if(!hits.length)results.append(sub('没有充分依据，请核实关键词或补充已发布的文档。'),button('下载人工核实单',()=>saveCSV('待核实',[['工单号','问题'],['KB-'+Date.now(),q.value]])));
  else results.append(sub('检索了 '+source.length+' 份已发布资料。命中表示文字相关，请核实原文能否回答问题。'),button('原文未解答，下载核实单',()=>saveCSV('待核实',[['工单号','问题'],['KB-'+Date.now(),q.value]]),'link'));
  for(const hit of hits){
   const x=hit.doc;
   results.append(div('citation',heading('['+hit.index+'] '+x.data[0],pill('BM25 '+hit.score.toFixed(2))),news(x.data[2],hit.evidence),sub('命中词　'+hit.evidence.slice(0,12).join(' · ')),between(span(x.data[1],'dim'),group(button('查看资料',()=>detail(x),'link'),copy(x.data[0]+'\n'+x.data[2])))))
  }
 }
 q.oninput=()=>results.replaceChildren(sub('问题已更改，请重新检索。'));
 run();const ask=box(title(medical?'查找院内后勤制度':'向知识库提问'),q,between(scope,group(primary('检索原文',run,'search'),team()&&session.ai?button('生成引用回答',()=>{askModel(null,scope.value);$('#modal textarea').value=q.value}):null)));
 if(!medical){
   const examples=['差旅报销需要哪些材料','门禁卡去哪个部门领','差旅报销有住宿费上限吗'];
   const tune=select([1,2,3,4].map(n=>[String(n),n+' 个词'+(n===2?' · 默认':'')]),String(tabState.minHits||2),v=>{tabState.minHits=+v;run()});
   ask.append(field('最低命中词数 · 仅用于原文检索与批量验证',tune));
   if(!team())ask.append(group(...examples.map(s=>button(s,()=>{q.value=s;run()},'btn light'))));
   ask.append(button('批量验证检索',()=>{
    const src=area(team()?'问题,预期文档标题\n':"问题,预期文档标题\n差旅需要发票吗,差旅报销办法\n采购申请怎么写,采购制度\n入职怎么领门禁卡,入职指南\n停车费能退吗,无");
    src.rows=6;const result=div('stack');
    src.oninput=()=>result.replaceChildren();
    dialog('检索评测',sub('每行一个问题与预期标题，用逗号分隔。预期无匹配时填“无”。按当前分类检索，最多 50 题。'),src,primary('运行评测',()=>{
     const [head,...tests]=A.csv(src.value);if(!head||head.join(',')!=='问题,预期文档标题'||!tests.length||tests.length>50||tests.some(d=>d.length!==2||!d[0]||!d[1]))throw Error('请使用表头 问题,预期文档标题 并检查行数和内容');
     const min=tabState.minHits||2;
     const {after,changes}=RetrievalCheck.diff(docs.filter(x=>scope.value==='全部'||x.data[1]===scope.value),min,tests);
     const cols=['问题','预期','首个匹配','结果','命中词'],delta=['问题','预期','默认 2 词','当前 '+min+' 词','变化'];
     result.replaceChildren(strong('门槛 '+min+' 词 · 符合预期 '+after.rows.filter(t=>t[3]==='符合预期').length+' / '+tests.length),sub('误匹配 '+after.falseHits+' 题 · 漏检 '+after.missed+' 题'));
     if(min!==2)result.append(strong('与默认值相比，首个匹配改变了 '+changes.length+' 题'));
     if(changes.length)result.append(table(delta,changes),button('下载变化明细',()=>saveCSV('变化明细-'+min, [delta,...changes])));
     result.append(table(cols,after.rows),button('下载评测表',()=>saveCSV('检索评测-'+min,[cols,...after.rows])))
    }),result)
   },'link'))
   ask.append(button('对比 20 道检索题',()=>{
    const examples=R.init(P,true).items,res=div('stack');
    const threshold=select([['1','至少 1 个'],['2','至少 2 个'],['3','至少 3 个'],['4','至少 4 个']],'2',update);
    function update(){
     const r=RetrievalCheck.compare(examples,+threshold.value);
     const head=['问题','预期','首个匹配','结果','命中词'];
     res.replaceChildren(strong('首条命中 '+r.hits+'/12　误匹配 '+r.falseHits+'/8　漏检 '+r.missed+'/12'),sub('以下只列出待复核问题，下载可查看全部结果。'),table(head.slice(0,4),r.rows.filter(t=>t[3]!=='符合预期').map(t=>t.slice(0,4))),button('下载完整结果',()=>saveCSV('门槛对照-'+threshold.value,[head,...r.rows])))
    }
    update();dialog('检索门槛对照',sub('使用随应用提供的 3 份固定样例和 20 道自建问题，不读取当前台账。调整仅对本次试算生效。'),field('最低命中词数',threshold),res)
   },'link'))
 }
 const list=box(heading('已发布',pill(docs.length)),...docs.slice(0,20).map(x=>button(x.data[0],()=>detail(x),'docLink')),permitted()?button('导入文本文档',async()=>{
 const file=input('','file');file.accept='.md,.txt';dialog('导入 TXT 或 Markdown',file);file.onchange=async()=>{const f=file.files[0];if(!f)return;if(f.size>45000)return error('请按章节拆分为不超过 45 KB 的文件');edit(null,[f.name,'内部',await f.text()])}
 }):null);
 return medical?stack(div('guides',art(),ask),cols(box(results),list)):div('libraryDesk',list,stack(ask,results))
}
function invoice(rows,flow){
 return inbox(rows,x=>[strong(x.data[0]),textValue(x),sub(x.desc)],x=>{
 const q=x.aux;
 return stack(flow?div('flowPath',...['解析询价','匹配单价','单位检查','生成草稿'].map((t,i)=>pill(t,i>1&&q.missing?'red':'green'))):null,
 div('quotePaper',span(flow?'QUOTATION DRAFT':'PRICE QUOTATION','kicker'),title(x.data[0]),sub(flow?x.data[1]:'有效期至 '+x.data[4]),table(['商品','数量','单位','单价','金额'],q.detail),fact('未税小计',q.subtotal),fact(x.label,x.value),sub(x.desc)),group(reportButton(),copy([x.data[0],...q.detail.map(d=>d.join(' ')),x.value,x.desc].join('\n')),button('下载清单',()=>saveCSV('报价明细',[['商品','数量','单位','单价','小计'],...q.detail]))))
 })
}
function studio(rows,desc){
 return stack(headline(names[id],desc,anchor('打开'+names[id],'studio/index.html','btn primary')),box(heading(P.unit+'处理记录',button('查看台账',()=>navigate('records'))),sub('原始文件和排障会话保留在本机。需跟进的结果可新建记录或按模板导入。'),rowsTable([P.fields[0],P.fields[1],'结果','进度'],rows,x=>[x.data[0],x.data[1],textValue(x),tag(x)])))
}
