'use strict';
function compareCases(){
 const demo=[['场景','编号','参考答案','旧版结果','新版结果'],['发票分类','001','差旅','其他','差旅'],['发票分类','002','采购','采购','采购'],['售后分派','003','物流','物流','其他']];
 const data=area(R.csv(demo));data.rows=7;
 const results=div('stack');
 const rev=space.rev;
 function run(){
  const [head,...samples]=A.csv(data.value);
  if(!head||head.join(',')!==demo[0].join(',')||!samples.length||samples.length>2000)throw Error('表头需与样例一致，最多 2000 条');
  const seen=new Set(),groups=new Map(),fail=[];
  for(const [i,d] of samples.entries()){
   const [name,key,truth,old,now]=d;
   if(d.length!==5||!key||!name||!truth||seen.has(key))throw Error('第 '+(i+2)+' 行格式错误或编号重复');seen.add(key);
   const g=groups.get(name)||[0,0,0];
   g[0]+=Number(old===truth);g[1]+=Number(now===truth);g[2]++;groups.set(name,g);
   if(now!==truth)fail.push([...d,old===truth?'回归':'持续失败'])
  }
  const rows=[...groups].map(([name,g])=>[name,...g.map(String),'逐行精确匹配 · 共 '+g[2]+' 条']);
  results.replaceChildren(strong('新版失败 '+fail.length+' / '+samples.length+' 条'),table(P.fields.slice(0,4),rows.slice(0,50).map(d=>d.slice(0,4))),group(button('下载失败明细',()=>saveCSV('失败用例',[[...head,'类型'],...fail])),permitted()?primary('保存场景统计',()=>commit('import',{rows},rev)):null))
 }
 data.oninput=()=>results.replaceChildren();
 dialog('逐条评测',sub('粘贴 CSV 或表格，逐条精确比较输出与参考答案。明细仅在本机计算，保存后写入各场景统计。'),data,primary('运行对比',run),results);
}
function screenFor(rows){
 return stack(callout("回归测试","导入两个版本的输出，定位从通过变为失败的编号。",primary("逐条评测",compareCases)),metrics(['评测样本',sum(rows,3)],['新版通过率',format(ratio(sum(rows,2),sum(rows,3)))+'%'],['回归场景',rows.filter(x=>x.bad).length]),box(heading('测试集对照',reportButton()),...rows.slice(0,24).map(x=>selection(x,[heading(x.data[0],textValue(x)),line('旧版',x.data[1]+' / '+x.data[3],ratio(x.data[1],x.data[3]),'quiet'),line('新版',x.data[2]+' / '+x.data[3],ratio(x.data[2],x.data[3]),x.bad?'loss':''),sub(x.desc+' · '+x.data[4])]))))
}
boot();