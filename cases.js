'use strict';
const studies=[
 {i:32,brand:'Margin',title:'电商售后与利润分析',tag:'经营分析',problem:'实收过千，为什么还亏了 44 元？',
 summary:'试算退款和额外补偿，定位亏损达到 50 元的订单。用本地分类器从售后原话中识别原因。',
 stack:'朴素贝叶斯 · Node.js · SQLite',flow:['订单 CSV','表头与金额校验','按分核算 · 原话分类','SKU 汇总','人工复核'],
 facts:[['先把账算准','样例中 5 笔订单实收 1,003 元。扣除退款 671 元、净货品成本 256 元、物流 77 元和平台费 43 元，贡献利润为 −44 元。这个数字不含房租、工资等固定费用。'],
 ['让分类结果可以被质疑','分类器按训练短语统计词频，展示命中词。新词没有依据时交人工归类，前两类得分过近时保留待复核状态。改动原因标签不会改动金额。'],
 ['换一个输入验证','在订单台账把 SO-831 的退款从 199 改成 99，再回到经营分析。其他条件不变，总贡献利润应变成 56 元。若退款超过 268 元，整次保存会被拦截。']],
 limit:'经营问答支持亏损、退款和回本三类规则查询。没有日期维度，不能据此解释跨月趋势。',source:'engine.js',sourceLabel:'核算与分类代码'},
 {i:5,brand:'Recall',title:'企业知识库与检索评测',tag:'AI 应用',problem:'问住宿费上限，为什么只找到一份报销材料清单？',
 summary:'调高检索门槛，逐题对比 20 道自建问题里修正了哪些错误、漏掉了哪些答案。',
 stack:'BM25 · 倒排索引 · 检索评测',flow:['文档录入','审核发布','按分类过滤','BM25 排序','引用或转人工'],
 facts:[['让证据先于回答','把中文拆成相邻双字词，建立倒排索引。只查已发布的资料，并按分类过滤。默认至少命中两个不同检索词才展示原文。得分衡量文本相关性，不能当成正确率。'],
 ['从一次冷启动故障说起','原版 RAG 项目曾在冷启动后出现 10 题全部未命中。追查发现评测入口没有初始化示例资料。将查询和评测统一到同一个初始化函数，并复用正在执行的 Promise 后，原题集恢复到 10/10。'],
 ['验证无答案的情况','用 3 份模拟制度测试 20 题。最低命中词数从 1 调至 2 后，有依据的 12 题仍命中 10 题，8 道范围外问题的误匹配从 6 道降至 3 道。再调至 4，误匹配降至 0，漏检却增加到 4 道。']],
 limit:'自建样题衡量首个检索结果，不评估生成答案。预览运行本地检索，团队服务需配置模型。',source:'https://github.com/Hyxxt/rag-kb',sourceLabel:'原版 RAG 源码'},
 {i:33,brand:'Lotline',title:'制造业来料质量与复验',tag:'制造与交付',problem:'120 件只有 1 件不良，为什么要隔离？',
 summary:'把抽样数量和缺陷等级分开判断。签核前按批次检查复验结果和整改记录，导出待办清单。',
 stack:'业务规则 · 双人复核 · SQLite',flow:['批次录入','严重缺陷拦截','纠正措施','复验','独立签核'],
 facts:[['总数合格也可能有风险','B-209 抽样 120 件，允许 3 件不良。只发现 1 件，但属于严重缺陷，且复验未通过，需要重开纠正单。初检记录不会因复验通过而被覆盖。'],
 ['保留判断依据','初检异常的批次需要登记根因和措施。改动批号、供应商或初检数据后，旧措施失效。团队环境由复核员填写意见，最后一次录入人不能签核自己的记录。'],
 ['用两个批次验证统计口径','打开供应商复盘。宏森两批分别抽取 80 和 120 件，发现 5 和 1 件不良。按总件数计算，6 ÷ 200 得到 3.00%。直接平均两个批次的不良率会失真。']],
 limit:'采用录入的允许不良数。所有批次为模拟数据，未连接产线设备，实际抽检标准由使用单位确认。',source:'products/rules.js',sourceLabel:'查看签核规则'}
];
studies.unshift(studies.splice(1,1)[0]);
const special=[
 [1,'医院后勤制度助手','原版采用向量与关键词混合检索。对照 12 道范围内问题与 4 道范围外问题。'],
 [6,'AI 报价工作台','把询价提取和金额核算拆开。演示版可打印报价，原版提供模型提取与规则回退。'],
 [4,'LabelCare 门店排障','试着输入打印机型号与故障，把已尝试的步骤带入人工派工表。'],
 [3,'Bag Doctor 机器人日志','对比两份合成 ROS1 日志，定位话题掉频和 TF 时间断段。'],
 [24,'模型回归评测','逐条比较新旧版本与参考答案，导出从通过变成失败的用例。']
];
const training={date:'2026.03 — 2026.06',name:'IT 运维管理系统实施与验收',points:[
 ['部署','用 VMware 搭建 Windows Server 与 MySQL 测试环境，完成数据库初始化、账号授权和端口配置。'],
 ['验收','设计 60 余条测试用例，用 Excel 跟踪 32 个问题直至关闭。'],
 ['交接','编写 18 页部署手册，为 20 余名使用者组织两轮操作培训。']
]};
function studyMedia(s){
 const v=el('video','film');v.controls=true;v.playsInline=true;v.preload='none';
 v.setAttribute('aria-label',s.title+'，模拟数据操作演示，附中文字幕');
 v.poster='tour/'+productRoutes[s.i]+'.jpg';v.src='tour/'+productRoutes[s.i]+'.mp4';
 v.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause()}));return v;
}
function caseLink(i){return i<32?'#case/'+projects[i].id:'#case-app/'+apps[i-32].id}
function showStudies(){
 const root=$('#features');
 for(const s of studies){
  const film=studyMedia(s);
  const launch=makeButton('播放演示',()=>{film.scrollIntoView({block:'center'});film.play().catch(()=>{film.focus()})},'textlink movieBtn');
  const visual=box('tape',film,box('legend',el('span','',s.i===5?'操作实录 · 20 道自建题':'操作实录 · 模拟数据'),launch));
  const text=box('brief',box('imprint',el('em','',s.brand),el('span','',s.tag)),el('h3','',s.title),el('p','',s.problem+' '+s.summary),el('span','stackline',s.stack),box('actions',link('进入应用',productPath(s.i),'btn solid'),link(({5:'试跑 20 题',32:'试算订单',33:'验证签核'})[s.i],caseLink(s.i),'btn')));
  const feature=box('featureStory',visual,text);feature.id=productRoutes[s.i];root.append(feature)
 }
 for(const [i,t,n] of special){
  const image=art(i);image.loading='lazy';
  const a=link('',productPath(i),'spotlight');a.append(image,box('spotCopy',el('h3','',t),el('p','',n)));
  const links=box('morelinks',link('试用',productPath(i)),link('项目说明',caseLink(i)));const repo=projects[i].links.find(x=>x[1].startsWith('https://github.com/Hyxxt/'));if(repo)links.append(link('原版源码',repo[1]));$('#specialties').append(box('specialItem',a,links))
 }
 const timeline=$('#experience');timeline.append(el('p','period',training.date+'　·　校内实训　/　项目组长'),el('h3','',training.name));
 for(const [label,body] of training.points)timeline.append(box('timelineRow',el('b','',label),el('p','',body)));
}
function showStudy(root,s){
 root.append(box('caseLead',el('em','',s.brand),el('h1','',s.title),el('p','',s.problem),box('actions',link('进入应用',productPath(s.i),'btn solid'),s.i===5?link(s.sourceLabel,s.source,'btn'):makeButton(s.sourceLabel,()=>{const n=root.querySelector('.codeRead');n.open=true;n.scrollIntoView({block:'start'})},'btn'))));
 const notes=box('studyNotes',el('div','caps','个人项目　/　模拟数据'));
 for(const [title,body] of s.facts)notes.append(el('h2','',title),el('p','',body));
 const flow=box('sequence',...s.flow.map(t=>el('span','',t)));
 root.append(experiment(s.i),flow,box('studyGrid',box('still',studyMedia(s),el('p','',s.i===5?'操作实录 · 对照同一组 20 道自建题。':'操作实录 · 可暂停查看字段与结果'),el('p','limit',s.limit)),notes));
}
