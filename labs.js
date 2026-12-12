'use strict';
const labs = (() => {
 const {csv,units,cents,money,num,retrieve}=Atelier;
 function expect(ok,why){if(!ok)throw Error(why)}
 function records(text,width,unique=true){
   const rows=csv(text);expect(rows.length,'请至少输入一行数据');const ids=new Set();
   rows.forEach((r,i)=>{
    expect(r.length===width&&r.every(Boolean),'第 '+(i+1)+' 行需要 '+width+' 个非空字段');
    if(unique)expect(!ids.has(r[0]),'编号重复 '+r[0]);ids.add(r[0]);
   });
   return rows;
 }
 const cash=s=>cents(s,'金额');
 const count=s=>units(s,'数量');
 const percentage=(m,n)=>n?(100*m/n).toFixed(2)+'%':'暂无基数';
 function checkRate(v){return num(v,'百分比',100)}
 function tab(cols,rows,note=''){return {columns:cols.split('|'),rows,note}}
 function rank(q,docs){
   const hits=retrieve(q,docs).slice(0,4);
   return tab('片段|匹配分|命中词|原文',hits.map(h=>[h.index,h.score.toFixed(2),h.evidence.join(' / '),h.text]),hits.length?'按 BM25 相关性排序，分数用于当前语料内比较。':'没有匹配证据，请补充资料或转人工。');
 }
 const form=(title,fields,run)=>({title,fields,run});
 const lines=(label,s)=>[label+' · 每行一条，无表头',s,true];
 const quote=(text,prices)=>{
   const catalog=records(prices,3);let total=0;
   const rows=records(text,3).map(([sku,n,unit])=>{
    const item=catalog.find(r=>r[0]===sku);
    if(!item||item[1]!==unit)return [sku,n+unit,'待确认',item?'单位不同':'缺少价格'];
    const val=count(n)*cash(item[2]);expect(Number.isSafeInteger(val),'合计超出精确计算范围');total+=val;
    return [sku,n+unit,money(val),'已计入'];
   });
   return tab('商品|数量|小计（元）|核对',rows,'已确认合计 ¥'+money(total)+'，待确认行未计入。');
 };
 const hospital='设施科｜设备报修需注明资产编号、故障位置和联系人。\n采购组｜紧急采购申请需要值班负责人签字。\n库房组｜库房领用物资需附领用单及部门审批记录。';
 const rules='示例 A01｜意外门诊报销需提供病历、发票、费用清单。\n示例 A02｜住院报案需提供住院记录与出院小结。\n示例 A03｜交通事故需另附事故认定材料。';
 const quotation=[lines('品名,数量,单位','拉链,120,米\n纽扣,30,盒'),lines('价目表 · 品名,单位,单价','拉链,米,2.35\n纽扣,个,0.4')];
 return [
 form('折扣审批与毛利联查',[lines('报价单,单价,数量,单位成本,折扣百分比','Q001,150,200,110,6\nQ002,205,80,178,18'),['免审批折扣上限 %','8']],(s,cap)=>tab('单号|成交额|毛利|动作',records(s,5).map(([id,p,n,c,d])=>{
  const val=Math.round(cash(p)*count(n)*(100-checkRate(d))/100),m=val-cash(c)*count(n);
  return [id,money(val),money(m),m<0?'负毛利拦截':+d>checkRate(cap)?'提交审批':'可下单'];
 }))),
 form('岗位可见范围检索',[['制度问题','设备报修要写哪些信息'],['允许检索的部门，用逗号分隔','设施科,采购组'],['制度库 · 部门｜条款',hospital,true]],(q,role,s)=>{
  const allow=role.split(/[,，]/).map(x=>x.trim());return rank(q,s.split('\n').filter(x=>allow.includes(x.split('｜')[0])).join('\n'));
 }),
 form('理赔材料缺口核对',[['报案情形','意外门诊'],['已备材料，逗号分隔','发票,病历'],['示例条款 · 类型与所需材料',rules,true]],(q,have,s)=>{
  const hit=retrieve(q,s)[0];expect(hit&&hit.text.includes('提供'),'未命中材料清单，需人工核对');
  return tab('材料|当前状态',hit.text.split('提供').pop().replace(/。/g,'').split('、').map(k=>[k,have.split(/[,，]/).map(v=>v.trim()).includes(k)?'已准备':'请补充']),hit.text+' 仅作材料检查。');
 }),
 form('时间戳断流定位',[lines('话题,时间戳（秒）','/scan,0\n/scan,0.1\n/scan,0.8\n/odom,1.3\n/odom,1.2'),['最大间隔（秒）','0.3']],(s,v)=>{
  const seen=new Map();const limit=num(v,'阈值');return tab('话题|当前时间|间隔秒|判断',records(s,2,false).map(([topic,t])=>{
    const a=Number(t);expect(Number.isFinite(a),'时间戳错误');const d=seen.has(topic)?a-seen.get(topic):null;seen.set(topic,a);
    return [topic,t,d===null?'—':d.toFixed(4),d===null?'首条':d<0?'时间倒退':d===0?'重复':d>limit?'间隔异常':'连续'];
  }));
 }),
 form('门店故障交接单',[['设备编号','LP-108'],['描述现象','换纸后跳纸，定位不准'],['已尝试','重新装纸'],['排障手册','跳纸、定位不准｜确认纸张规格，按设备说明重新校准传感器\n打印空白｜核对热敏纸方向及耗材类型\n连接中断｜核对设备与终端绑定状态',true]],(id,q,tried,s)=>{
  const hit=retrieve(q,s)[0];return tab('设备|故障|已处理|建议核对',[[id,q,tried,hit?.text||'缺少资料，转技术支持']],'交接时附上设备标签和故障照片。');
 }),
 form('检索原文与命中词',[['检索问题','报销需要什么凭证'],['文档 · 每行一段','报销申请需提供付款凭证和发票。\n出差住宿上限按城市等级确定。\n实习生考勤由直属主管确认。',true]],rank),
 form('报价单位校验与试算',quotation,quote),
 form('岗位技能证据匹配',[['岗位技能，逗号分隔','Python,FastAPI,RAG,Docker'],['简历经历','用 Python 与 FastAPI 做知识库检索。\n为 RAG 服务补充评测案例。',true]],(q,s)=>{
  const skills=[...new Set(q.split(/[,，]/).map(x=>x.trim()).filter(Boolean))];expect(skills.length,'请填写技能');
  const rows=skills.map(k=>[k,s.split('\n').find(l=>l.toLowerCase().includes(k.toLowerCase()))||'缺少原句证据']);
  return tab('技能|对应经历',rows,'有文字依据 '+rows.filter(r=>r[1]!=='缺少原句证据').length+' / '+skills.length+'，仅核对字面覆盖。');
 }),
 form('改单前后金额对照',[lines('SKU,原数量,新数量,单价,可用库存','Z-04,900,1200,1.35,1080\nK-11,340,300,4,360')],s=>tab('SKU|原金额|新金额|差额|交付',records(s,5).map(([k,a,b,p,n])=>[k,money(count(a)*cash(p)),money(count(b)*cash(p)),money((b-a)*cash(p)),b>count(n)?'缺 '+(b-n)+' 件':'库存充足']))),
 form('促销盈亏平衡点',[['活动价','139'],['单件成本','56'],['物流及佣金 / 件','22'],['固定投放','3800']],(a,b,c,d)=>{
  const m=cash(a)-cash(b)-cash(c);return tab('单件贡献|回本销量|投放预算',[[money(m),m>0?Math.ceil(cash(d)/m):'当前单价无法回本',money(cash(d))]]);
 }),
 form('质检缺陷分布',[lines('批次,缺陷名称,数量','A13,色差,8\nA14,色差,3\nA14,破损,5')],s=>{
  const m=new Map();let sum=0;records(s,3,false).forEach(([,k,n])=>{m.set(k,(m.get(k)||0)+count(n));sum+=count(n)});
  return tab('缺陷|件次|占比',[...m].sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k,n,percentage(n,sum)]));
 }),
 form('采购合并与缺料建议',[lines('物料,单位,需求量','纽扣,个,160\n纽扣,个,100\n拉链,米,30'),lines('物料,单位,现存量','纽扣,个,180\n拉链,米,40')],(s,stock)=>{
  const m=new Map(),list=records(stock,3);
  records(s,3,false).forEach(([k,u,v])=>{const id=k+' / '+u;m.set(id,(m.get(id)||0)+count(v))});
  return tab('物料|总需求|库存|建议采购',[...m].map(([k,v])=>{const item=list.find(([name,u])=>name+' / '+u===k);return [k,v,item?item[2]:'未知',item?Math.max(0,v-count(item[2])):'核对库存']}));
 }),
 form('跨平台订单去重',[lines('平台,订单号,金额','A,003,189\nA,003,189\nB,003,199\nB,003,198')],s=>{
  const seen=new Map();return tab('平台|订单号|金额|结果',records(s,3,false).map(([p,id,m])=>{
   const key=JSON.stringify([p,id]),val=cash(m);const status=seen.has(key)?seen.get(key)===val?'重复，跳过':'金额冲突':'首次记录';
   if(!seen.has(key))seen.set(key,val);return [p,id,m,status];
  }));
 }),
 form('询价缺项追问与报价草稿',[['客户消息','拉链 320 米，纽扣 500 个'],quotation[1]],(q,prices)=>{
  const items=q.split(/[,，、\n]/).map(t=>t.trim().match(/^(.+?)\s*(\d+)\s*(个|件|米|盒|套)$/));
  expect(items.every(Boolean),'请补全每项的品名、整数数量和单位。');return quote(items.map(m=>m.slice(1).join(',')).join('\n'),prices);
 }),
 form('猜歌成绩复盘',[lines('曲名,答题秒数,答对填1或0','一丝不挂,5,1\n沙龙,8,0\n陀飞轮,3,1')],s=>{
   const rows=records(s,3,false).map(([k,n,ok])=>[k,num(n,'秒数'),units(ok,'结果')===1&&+n<=10?'命中':'加入重听']);
   return tab('曲名|用时|结果',rows,'十秒命中率 '+percentage(rows.filter(r=>r[2]==='命中').length,rows.length));
 }),
 form('多人旅行分摊',[['人数','3'],['天数','4'],['每间每晚','380'],['人均往返','680'],['人均每日餐饮交通','160']],(n,d,h,t,m)=>{
   n=count(n);d=count(d);expect(n&&d,'人数和天数须大于零');const room=(d-1)*Math.ceil(n/2)*cash(h),sum=room+n*(cash(t)+d*cash(m));return tab('双人房间数|住宿合计|全程合计|人均',[[Math.ceil(n/2),money(room),money(sum),money(Math.round(sum/n))]]);
 }),
 form('广告止损线复核',[lines('词,点击,花费,归因销售额,归因完成填是或否','desk lamp,42,25,0,是\nwork light,20,12,80,否\nreading,32,18,62,是'),['贡献毛利率 %','35'],['预留利润率 %','12']],(s,m,t)=>{
  const cap=checkRate(m)-checkRate(t);expect(cap>=0,'目标预留超过毛利率');
  return tab('词|ACOS|复核动作',records(s,5).map(([k,n,a,b,ok])=>{
   const cost=cash(a),sales=cash(b);return [k,percentage(cost,sales),ok!=='是'?'等待归因':!sales?count(n)>=30?'复核无单词':'继续观察':cost*100>sales*cap?'复核竞价':'符合目标'];
  }),'ACOS 上限 '+cap+'%');
 }),
 form('商品页证据检查',[['英文商品文案','Waterproof fabric. 30 day warranty.'],['规格与证明','Waterproof fabric\n15 day warranty',true]],(text,docs)=>{
  return tab('文案|相似依据|状态',text.split(/[.。!\n]/).filter(s=>s.trim()).map(s=>{
   const hit=retrieve(s,docs)[0];return [s,hit?.text||'无',docs.toLowerCase().includes(s.trim().toLowerCase())?'原文一致':'需人工复核'];
  }));
 }),
 form('离线采集链接清洗',[['页面地址','https://example.org/shop/'],['候选链接，每行一个','./bag#reviews\n./bag\nhttps://example.com/product\n./case',true]],(base,links)=>{
  const origin=new URL(base).origin;const seen=new Set();return tab('输入|规范地址|动作',links.split('\n').filter(Boolean).map(s=>{const u=new URL(s,base);u.hash='';const status=u.origin!==origin||!/^https?:$/.test(u.protocol)?'排除':seen.has(u.href)?'重复':'加入队列';seen.add(u.href);return [s,u.href,status]}),'仅分析填写的文字，不请求页面。');
 }),
 form('网页快照差异复核',[['之前的内容','交付 5 天\n退货 7 天\n支持自提',true],['当前内容','交付 3 天\n退货 7 天\n支持快递',true]],(a,b)=>{
  const old=a.split('\n'),now=b.split('\n');return tab('变化|内容',[...old.filter(x=>!now.includes(x)).map(x=>['移除',x]),...now.filter(x=>!old.includes(x)).map(x=>['新增',x])]);
 }),
 form('回访优先级',[lines('客户,累计金额,订单数,距上次购买天数','林女士,3680,7,81\n张先生,980,1,6\n李女士,5100,4,100'),['回访间隔 / 天','60']],(s,v)=>tab('客户|客单价|距上次购买|建议',records(s,4).map(([k,a,n,d])=>{
  expect(count(n)>0,'订单数须大于零');return [k,money(Math.round(cash(a)/n)),count(d),+d>=count(v)?'回访':'暂缓'];
 }).sort((a,b)=>b[2]-a[2]))),
 form('交付依赖阻塞检查',[lines('任务,状态,前置任务（无则填无）','设计,完成,无\n接口,进行中,设计\n联调,待处理,接口')],s=>{
  const rows=records(s,3);const state=new Map(rows.map(([id,st])=>[id,st]));
  return tab('任务|当前状态|前置检查',rows.map(([id,st,dep])=>[id,st,dep==='无'||state.get(dep)==='完成'?'可继续':state.has(dep)?'等待 '+dep:'前置任务不存在']));
 }),
 form('英文落地页发布检查',[['页面标题','Natural Skincare | Luma'],['SEO 描述','Plant-based skincare for everyday routines.'],['图片替代文字','Amber skincare bottles on a shelf']],(...fields)=>tab('字段|字符数|建议',fields.map((v,i)=>[['标题','描述','图片描述'][i],v.length,v.length>[60,160,125][i]?'考虑精简':v.length<8?'补充细节':'长度合适']))),
 form('预约时段冲突检测',[lines('预约号,员工,同日开始时间,时长分钟','A1,小陈,09:30,60\nA2,小陈,10:00,30\nA3,小李,10:00,60')],s=>{
  const slots=records(s,4).map(([id,n,t,d])=>{expect(/^([01]\d|2[0-3]):[0-5]\d$/.test(t),'时间格式为 HH:mm');const start=+t.slice(0,2)*60 + +t.slice(-2);expect(count(d)>0&&start+Number(d)<=1440,'时长超出当天');return {id,n,start,end:start+Number(d)}});
  return tab('预约|员工|冲突对象',slots.map(a=>[a.id,a.n,slots.filter(b=>a!==b&&a.n===b.n&&a.start<b.end&&b.start<a.end).map(b=>b.id).join(' / ')||'可安排']));
 }),
 form('提示词版本回归对比',[lines('场景,旧版通过数,新版通过数,样本数','引用溯源,8,10,10\n权限边界,10,9,10\n隐私遮盖,6,8,10')],s=>tab('场景|旧版|新版|变化',records(s,4).map(([k,a,b,n])=>{
  expect(count(n)>0&&count(a)<=n&&count(b)<=n,'请检查通过数');return [k,percentage(a,n),percentage(b,n),+b<+a?'回归，优先排查':+b===+a?'持平':'改善'];
 }))),
 form('广告预算效率排序',[lines('活动,展示,点击,花费,销售额','A,18000,560,520,1930\nB,9000,80,195,830\nC,700,0,0,0')],s=>tab('活动|CTR|CPC|ROAS',records(s,5).map(([k,v,n,a,b])=>{
  expect(count(n)<=count(v),'点击数超过展示');return [k,percentage(n,v),+n?money(Math.round(cash(a)/n)):'—',cash(a)?(cash(b)/cash(a)).toFixed(2):'—'];
 }).sort((a,b)=>(+b[3]||0)-(+a[3]||0)))),
 form('双表差异清单',[lines('订单号,账面金额','A,88\nB,38.01'),lines('订单号,实际金额','B,38\nC,100'),['容差金额','0.01']],(a,b,t)=>{
  const left=new Map(records(a,2)),right=new Map(records(b,2));return tab('编号|账面|实际|判断',[...new Set([...left.keys(),...right.keys()])].map(k=>[k,left.get(k)??'—',right.get(k)??'—',!left.has(k)?'仅实际':!right.has(k)?'仅账面':Math.abs(cash(left.get(k))-cash(right.get(k)))<=cash(t)?'相符':'差异']));
 }),
 form('发货前重复运单校验',[lines('订单号,物流单号,数量','A001,YT101,1\nA002,YT101,2\nA003,YT103,0')],s=>{
  const list=records(s,3);return tab('订单|运单|核验结果',list.map(([id,no,n])=>[id,no,!count(n)?'数量异常':list.filter(r=>r[1]===no).length>1?'重复运单，暂缓':'可发货']));
 }),
 form('质量异常时限看板',[lines('异常单,负责人,已用小时,目标小时,状态','NC-01,王工,29,24,待复验\nNC-02,何工,21,24,处理中\nNC-03,王工,18,24,已关闭')],s=>tab('单号|负责人|剩余小时|处置',records(s,5).map(([id,name,h,d,st])=>{
  const left=num(d,'目标')-num(h,'用时');return [id,name,left,st==='已关闭'?'归档':left<0?'升级提醒':left<=4?'优先处理':'跟进'];
 }))),
 form('多语目录 MOQ 校验',[lines('SKU,语言,起订量','T19,en,300\nT19,es,200\nT19,pt,300\nK08,en,100')],s=>{
  const rows=records(s,3,false);return tab('SKU|语言覆盖|最低订货量',Array.from(new Set(rows.map(r=>r[0]))).map(k=>{
   const items=rows.filter(r=>r[0]===k),missing=['en','es','pt'].filter(l=>!items.some(i=>i[1]===l));return [k,missing.length?'缺 '+missing.join('/'):'齐全',new Set(items.map(i=>count(i[2]))).size===1?'一致':'冲突'];
  }));
 }),
 form('型材切割用量估算',[['施工总长（米）','92'],['每根长度（米）','2.5'],['预留损耗 %','8'],['整包根数','10']],(s,len,r,n)=>{
  const length=num(s,'总长')*(1+checkRate(r)/100);expect(num(len,'长度')&&count(n),'包装和长度必须大于零');const pieces=Math.ceil(length/len);return tab('预留后长度|所需根数|整包采购|余量（根）',[[length.toFixed(2),pieces,Math.ceil(pieces/n),Math.ceil(pieces/n)*n-pieces]]);
 }),
 form('模型调用成本对照',[lines('模型名称,每百万输入价格,每百万输出价格','示例 A,2,8\n示例 B,4,6'),['单次输入 token','1200'],['单次输出 token','500'],['月调用数','10000']],(s,a,b,n)=>tab('模型|输入成本|输出成本|合计',records(s,3).map(([id,x,y])=>{
   const input=num(x,'单价')*count(a)*count(n)/1e6,output=num(y,'单价')*count(b)*count(n)/1e6;
   return [id,input.toFixed(2),output.toFixed(2),(input+output).toFixed(2)];
 }),'同币种示例单价，可替换成实际合同价。'))
 ];
})();
if(typeof module!=='undefined')module.exports=labs;
