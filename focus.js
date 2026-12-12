'use strict';
// Project artwork, editorial context and the purpose of each interactive view.
const cues=[
 ['TradePilot','试算让利之后的毛利，区分可下单、需审批和应拦截的报价。','折扣决策'],
 ['Facility','只在选定部门的制度中检索，检查回答能否追溯到原文。','制度证据'],
 ['Claims','逐项勾选已有材料，实时核对还缺什么。','材料清单'],
 ['Bag Doctor','按话题查看消息间隔，定位断流、重复或时间倒退的记录。','采样间隔'],
 ['LabelCare','核对故障原话、已做的操作和手册依据，生成能直接交给下一班的记录。','故障交接'],
 ['Recall','从检索分数追到原句，检查哪些词真正参与了匹配。','命中原文'],
 ['Quotation','逐项核对数量和计量单位，隔离待确认项，计算有效报价。','报价预览'],
 ['Role Match','把岗位要求逐项映射到简历中的原句，找出缺少证据的技能。','技能覆盖'],
 ['Amend','比较客户改单前后的金额，提前发现库存不足。','订单变更'],
 ['Chengguang','拖动销量，看看投放成本何时能够收回。','盈亏模拟'],
 ['Inspection','归并多批次质检记录，找出占比最高的缺陷。','缺陷构成'],
 ['Stockroom','汇总同一物料的采购需求，按单位核对库存和缺口。','库存覆盖'],
 ['Reconcile','用平台与订单号做联合核对，区分可跳过的副本和金额冲突。','订单核对'],
 ['Quote Flow','从询价原话生成报价草稿，未确认单位的商品单独列出。','询价草稿'],
 ['Mixtape','在唱片旁翻看每一轮表现，把十秒内没有猜中的曲目加入重听清单。','听歌复盘'],
 ['Shanhe','改变同行人数和住宿天数，比较人均预算及费用构成。','旅程预算'],
 ['Search Terms','先核实归因是否完成，再按预留利润确定广告止损线。','搜索词诊断'],
 ['Listing','把商品承诺和资料原句并排对照，定位需要补证的表述。','逐句核验'],
 ['Collector','在本机统一链接格式，检查去重和站点边界，不发送网络请求。','链接分流'],
 ['Watch','同时查看两次快照的差异，复核交付承诺和服务范围的变化。','版本对照'],
 ['Retention','按上次购买的时间排列客户，选择合适的回访间隔。','回访队列'],
 ['Delivery','标记已完成的任务，观察下游依赖何时解除。','任务依赖'],
 ['Luma Studio','预览英文搜索摘要，检查标题、描述和图片替代文字的长度。','搜索预览'],
 ['Qingyan','按员工查看预约时间，找到重叠的服务时段。','当日排班'],
 ['Eval','查看不同场景的版本表现，单独标记通过率下降的项目。','版本回归'],
 ['Performance','按广告回报排序，结合点击率和单次点击成本复核预算。','投放效率'],
 ['FluxOps','调整容差，分清单边记录、金额差异和已匹配订单。','逐笔对账'],
 ['ParcelPilot','发货前逐单检查数量和重复运单，整理需要暂停的包裹。','包裹复核'],
 ['Quality Control','按剩余时限定位要升级处理的异常单，同时保留已关闭记录。','异常时钟'],
 ['Catalog','检查三个语言版本的起订量，识别缺失页面和互相冲突的数字。','多语矩阵'],
 ['Rongyi','根据施工长度、损耗和包装规格，试算整包采购后的余量。','用量排布'],
 ['GPTProto','模拟不同月调用量下的输入、输出和合计费用。','推理预算']
];
const editions=['利润拆解','批次复验','工单证据','询盘收件箱','运输时钟','回款进度'];
function art(index){
 const image=el('img','artwork');image.alt='';image.decoding='async';
 image.src=index<0?'scene'+(-index-1)+'.webp':'covers/'+index+'.webp';return image;
}
function projectIntro(data,i,enterprise){
 const [brand,summary]=enterprise?[data.brand,data.subtitle]:cues[i];
 const intro=box('cinema',art(enterprise?-i-1:i),box('script',
 el('em','',brand),el('h1','',data.title),el('p','',summary)));
 return intro;
}
