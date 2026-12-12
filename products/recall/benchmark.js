'use strict';
// Handwritten, open development set. This is not an independent accuracy benchmark.
const RetrievalCheck=(()=>{
 const A=typeof module==='undefined'?Atelier:require('../../engine.js');
 const expected=[
 ['差旅报销需要哪些材料','差旅报销办法'],
 ['跨城出差要交审批单吗','差旅报销办法'],
 ['费用清单和发票都要交吗','差旅报销办法'],
 ['异地出门办公，回来要交什么票据','差旅报销办法'],
 ['采购申请要注明什么','采购制度'],
 ['单笔超过五千元需要几方报价','采购制度'],
 ['采购需要规格和数量吗','采购制度'],
 ['买办公用品要填用途和预算吗','采购制度'],
 ['入职当天去哪领取门禁卡','入职指南'],
 ['入职是否要提交员工信息登记表','入职指南'],
 ['门禁卡去哪个部门领','入职指南'],
 ['新人报到要填什么资料','入职指南'],
 ['能报销停车费吗','无'],
 ['差旅报销有住宿费上限吗','无'],
 ['采购申请多久能批准','无'],
 ['门禁卡丢失要花多少钱','无'],
 ['试用期工资按几成算','无'],
 ['发票抬头怎么写','无'],
 ['年假怎么申请','无'],
 ['附近有地铁站吗','无']
 ];
 function compare(docs,min=2,questions=expected){
  const run=A.makeLookup(docs,'全部',min);
  const rows=questions.map(([q,want])=>{
   const best=run(q)[0],actual=best?.doc.data[0]||'无';
   const verdict=actual===want?'符合预期':want==='无'?'误匹配':actual==='无'?'漏检':'错文档';
   return [q,want,actual,verdict,best?.evidence.join(' / ')||''];
  });
  const inside=rows.filter(r=>r[1]!=='无'),outside=rows.filter(r=>r[1]==='无');
  return {rows,min,positive:inside.length,negative:outside.length,hits:inside.filter(r=>r[1]===r[2]).length,falseHits:outside.filter(r=>r[2]!=='无').length,missed:inside.filter(r=>r[2]==='无').length};
 }
 function diff(docs,min,questions=expected,baseline=2){
  const before=compare(docs,baseline,questions),after=compare(docs,min,questions);
  const changes=after.rows.flatMap(([q,want,actual,verdict],i)=>{
    const prev=before.rows[i];
    return actual===prev[2]?[]:[[q,want,prev[2],actual,verdict==='符合预期'?'修正':prev[3]==='符合预期'?'退步':'仍需复核']];
  });
  return {before,after,changes};
 }
 return {expected,compare,diff};
})();
if(typeof module!=='undefined')module.exports=RetrievalCheck;
