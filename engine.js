'use strict';
const Atelier = (() => {
  const money = n => (n / 100).toFixed(2);
  function num(raw, name, max=100000000) {
    const s=String(raw).trim();
    if(!/^\d+(\.\d{1,2})?$/.test(s)||Number(s)>max) throw Error(name+'应为非负数，最多两位小数');
    return Number(s);
  }
  function cents(s,name){return Math.round(num(s,name)*100)}
  function units(s,name){
    const v=num(s,name);
    if(!Number.isInteger(v)) throw Error(name+'必须为整数');
    return v;
  }
  function csv(input){
    let row=[],field='', quoted=false,closed=false;
    const out=[];
    const text=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const delimiter=text.split('\n')[0].includes('\t')?'\t':',';
    for(let i=0;i<=text.length;i++){
      const ch=text[i]??'\n';
      if(quoted){
        if(ch==='"'){
          if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}
        } else field+=ch;
      }else if(ch===delimiter||ch==='\n'){
        row.push(field.trim());field='';closed=false;
        if(ch==='\n'){if(row.some(Boolean))out.push(row);row=[]}
      }else if(ch==='"'&&!field&&!closed)quoted=true;
      else if(closed||ch==='"')throw Error('第 '+(out.length+1)+' 行引号格式有误');
      else field+=ch;
    }
    if(quoted)throw Error('缺少结束引号');
    if(out.length>2001)throw Error('每批最多 2000 条记录');
    return out;
  }
  function toCSV(rows){
    return '\uFEFF'+rows.map(row=>row.map(x=>{
      let s=String(x??'');
      if(/^\s*[=+@\-\t\r]/.test(s)&&!/^-\d+(\.\d+)?$/.test(s))s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    }).join(',')).join('\r\n');
  }
  // Sparse character n-grams work for mixed Chinese and Latin text without an external service.
  function terms(text){
    const tokens=text.toLowerCase().match(/[a-z0-9]+|[\u3400-\u9fff]+/g)||[];
    const features=[];
    for(const s of tokens){
      if(/^[a-z0-9]/.test(s))features.push(s);
      else if(s.length===1)features.push(s);
      else for(let i=0;i<s.length-1;i++)features.push(s.slice(i,i+2));
    }
    return features;
  }
  function buildIndex(docs){
    const chunks=docs.split('\n').map(s=>s.trim()).filter(Boolean);
    const index=new Map();
    const lengths=chunks.map((s,i)=>{
      const words=terms(s);
      for(const word of words){
        if(!index.has(word))index.set(word,new Map());
        const counts=index.get(word);
        counts.set(i,1+(counts.get(i)||0));
      }
      return words.length;
    });
    const avg=lengths.reduce((n,w)=>n+w,0)/lengths.length||1;
    return q=>{
      const hits=new Map();
      for(const key of new Set(terms(q))){
        const counts=index.get(key);if(!counts)continue;
        const weight=Math.log(1+(chunks.length-counts.size+.5)/(counts.size+.5));
        for(const [i,freq] of counts){
          if(!hits.has(i))hits.set(i,{text:chunks[i],score:0,index:i+1,evidence:[]});
          const hit=hits.get(i);hit.evidence.push(key);
          hit.score+=weight*freq*2.2/(freq+1.2*(.25+.75*lengths[i]/avg));
        }
      }
      return [...hits.values()].sort((a,b)=>b.score-a.score||a.index-b.index);
    };
  }
  function retrieve(q,docs){return buildIndex(docs)(q)}
  const examples=[
    ['运输破损','包装破损 盒子压坏 瓶子碎了 到货漏液 运输损坏 包装破裂 漏液 碎裂 漏了'],
    ['履约差错','发错颜色 少发 漏发 数量不对 尺码不符 款式错误 发错货 少了一件'],
    ['商品体验','不好用 过敏 褪色 异味 尺寸偏小 不合适 产品质量 质量问题'],
    ['物流延误','没收到 快递慢 物流超时 一直没到 派送延迟 未送达'],
    ['主观退货','买错 不想要了 无理由 不需要 重复下单 退错']
  ];
  const training=examples.map(([k,v])=>k+'｜'+v).join('\n');
  function train(text=training){
    const vocab=new Set(),classes=new Map();
    for(const line of text.split('\n').filter(s=>s.trim())){
      const pair=line.split(/[|｜]/).map(s=>s.trim());
      if(pair.length!==2||!pair[0]||!terms(pair[1]).length)throw Error('训练资料每行填写“原因类别｜示例短语”');
      const data=classes.get(pair[0])||{name:pair[0],freq:new Map(),n:0};
      for(const w of terms(pair[1])){
        data.freq.set(w,1+(data.freq.get(w)||0));data.n++;vocab.add(w);
      }
      classes.set(data.name,data);
    }
    if(classes.size<2||classes.size>50)throw Error('请提供 2 至 50 种原因');
    // Multinomial Naive Bayes with uniform priors and additive smoothing.
    return query=>{
      const keys=terms(query).filter(w=>vocab.has(w));
      if(!keys.length)return '待人工归类';
      const scores=[...classes.values()].map(c=>({c,score:keys.reduce((s,w)=>s+Math.log(((c.freq.get(w)||0)+.25)/(c.n+.25*vocab.size)),0)})).sort((a,b)=>b.score-a.score);
      if(scores[0].score-scores[1].score<.8)return '多类接近，待复核';
      const winner=scores[0].c;
      return winner.name+' / '+[...new Set(keys.filter(w=>winner.freq.has(w)))].slice(0,3).join('、');
    };
  }
  function parse(spec,input){
    const [cols,...lines]=csv(input);
    if(!lines.length)throw Error('请填写表头和至少一条明细');
    const map=spec.fields.map(f=>cols.indexOf(f));
    if(map.includes(-1)||cols.length!==new Set(cols).size)throw Error('需要唯一表头 '+spec.fields.join('、'));
    const ids=new Set();
    return lines.map((line,i)=>{
      if(line.length!==cols.length)throw Error('第 '+(i+2)+' 行列数与表头不符');
      const fields=map.map(j=>line[j]);
      if(fields.some(x=>!x))throw Error('第 '+(i+2)+' 行有空字段，无内容请填“无”');
      const key=fields[0];
      if(ids.has(key))throw Error('编号重复 '+key);
      ids.add(key);return fields;
    });
  }
  const apps=[
  {id:'returns',brand:'Margin',title:'电商售后与利润分析',sector:'电商运营',subtitle:'从退款追到亏损订单，找出最需要复核的商品。',
   fields:['订单号','SKU','实收','退款','净货品成本','物流','平台费','售后原话'],
   example:'SO-831,精华液,268,199,96,18,12,瓶子碎了 包装破损\nSO-832,晚霜,189,0,62,10,9,无\nSO-833,精华液,268,268,0,28,9,发错颜色\nSO-834,洁面乳,89,35,33,11,4,物流超时\nSO-835,晚霜,189,169,65,10,9,盒子压坏',
   docs:training,docLabel:'原因训练集 · 可编辑',help:'金额统一用元。实收为退款前金额，净货品成本已扣除可回收库存，物流含退回费用。每行填“类别｜短语”，多个短语用空格隔开。在本地训练朴素贝叶斯分类器，证据不足转人工。',
   columns:['订单','SKU','退款后收入','贡献利润','原因及命中词','建议'],
   process(fields,docs){
    const issue=train(docs||training);
    const groups=new Map();let profit=0,refund=0,negative=0;
    const rows=fields.map(([id,sku,s,r,c,l,f,text])=>{
      const net=cents(s,'实收')-cents(r,'退款');
      if(net<0)throw Error(id+' 退款超过实收，请核实');
      const margin=net-cents(c,'成本')-cents(l,'物流')-cents(f,'平台费');
      profit+=margin;refund+=cents(r,'退款');if(margin<0)negative++;
      const totals=groups.get(sku)||[0,0,0];totals[0]++;totals[1]+=margin;totals[2]+=cents(r,'退款');groups.set(sku,totals);
      return [id,sku,money(net),money(margin),text==='无'?'无':issue(text),reviewAdvice(margin,Number(r))];
    }).sort((a,b)=>a[3]-b[3]);
    const sku=[...groups].sort((a,b)=>a[1][1]-b[1][1]).map(([name,[n,p,r]])=>[name,n,money(p),money(r)]);
    return {stats:[['贡献利润 / 元',money(profit)],['退款 / 元',money(refund)],['负贡献订单',negative]],rows,extra:{title:'SKU 盈亏汇总',columns:['SKU','订单数','贡献利润','退款'],rows:sku}};
   }},
  {id:'quality',brand:'Lotline',title:'制造质量异常中心',sector:'生产制造',subtitle:'按批次检查缺陷与复验记录，定位需要隔离和纠正的来料。',
   fields:['批号','供应商','抽样数','不良数','严重缺陷','允许不良数','复验结果','责任人'],
   example:'B-208,宏森,80,5,0,2,未复验,周工\nB-209,宏森,120,1,1,3,不通过,李工\nB-210,达润,100,0,0,2,未复验,林工\nB-211,新耀,80,4,0,2,通过,许工',
   help:'按企业给定的允许不良数判断。严重缺陷单独拦截。复验结果填写未复验、通过或不通过。输出交质量负责人签核。',
   columns:['批号','供应商','不良率','初检依据','处置建议','责任人'],
   process(data){
    let failed=0,retest=0,hold=0;
    const rows=data.map(([id,s,n,b,h,max,test,owner])=>{
     n=units(n,'抽样数');b=units(b,'不良数');h=units(h,'严重缺陷');max=units(max,'允许数');
     if(!n||h>b||b>n||max>n||!['未复验','通过','不通过'].includes(test))throw Error(id+' 抽样、缺陷数量或复验值异常');
     const fail=h>0||b>max;if(fail)failed++;
     if(test==='通过')retest++;
     const stop=test==='不通过'||fail&&test!=='通过';
     if(stop)hold++;
     return [id,s,(100*b/n).toFixed(2)+'%',h?'严重缺陷 '+h+' 件':b+' 件 / 允许 '+max,test==='不通过'?'重开纠正单':stop?'隔离并要求复验':test==='通过'?'复验通过，待签核':'初检通过，待签核',owner];
    });
    return {stats:[['初检异常',failed],['需隔离或重开',hold],['复验通过',retest]],rows};
   }},
  {id:'desk',brand:'Trace',title:'知识检索与工单分派',sector:'企业服务',subtitle:'按工单找到对应制度，展示原句与来源，把没有依据的问题留给人工。',
   fields:['工单号','问题'],example:'T-101,出差住宿发票丢了需要什么材料\nT-102,公司电脑开不了机怎么报修\nT-103,员工停车费怎么退\nT-104,客户发来的合同由谁审核',
   docs:'财务部｜出差住宿发票丢失，提交付款凭证及遗失说明，由财务复核。\n信息部｜公司电脑无法开机时，请在报修单注明资产编号和联系方式。\n法务部｜客户合同需由业务负责人提交法务审核，附合同原件及履约说明。\n人事部｜年假申请应先提交直属主管确认。',
   help:'每行一条资料，格式为“部门｜制度正文”。按中文双字词和英文单词做 BM25 检索，命中不足或跨部门结果接近时转人工。',
   columns:['工单','问题','分派建议','引用原文','命中词'],
   process(data,docs){
    if(!docs.trim())return {stats:[['资料条数',0],['有依据',0],['转人工',data.length]],rows:data.map(([id,q])=>[id,q,'人工复核','尚未配置团队制度','—'])};
    const ref=docs.split('\n').filter(s=>s.trim()).map(s=>s.split(/[|｜]/));
    if(!ref.length||ref.some(x=>x.length!==2||!x[0].trim()||!x[1].trim()))throw Error('请按“部门｜制度正文”逐行填写');
    const match=buildIndex(ref.map(x=>x[1]).join('\n'));let count=0;
    const rows=data.map(([id,q])=>{
     const [best,...others]=match(q);
     const next=others.find(h=>ref[h.index-1][0]!==ref[best.index-1][0]);
     const uncertain=!best||best.evidence.length<2||next&&next.score>=best.score*.82&&ref[next.index-1][0]!==ref[best.index-1][0];
     if(uncertain)return [id,q,'人工复核','依据不足或多部门重合','—'];
     count++;return [id,q,ref[best.index-1][0],'['+best.index+'] '+best.text,best.evidence.slice(0,5).join('、')];
    });
    return {stats:[['资料条数',ref.length],['有依据',count],['转人工',rows.length-count]],rows};
   }},
  {id:'leads',brand:'Portside',title:'外贸询盘分派台',sector:'国际贸易',subtitle:'从中英文询盘提取数量和贸易条款，标出漏填信息与重复联系。',
   fields:['询盘号','客户邮箱','区域','原始询盘'],
   example:'RF-31,order@example.com,欧洲,Need 3500 pcs FOB Ningbo by June\nRF-32,buyer@example.org,美洲,Please quote 900 units CIF Lima\nRF-33,order@example.com,欧洲,Need a new sample\nRF-34,vip@example.net,亚太,采购 2100 件 DDP 上海',
   help:'以邮箱识别同一联系人。按区域分组，提取常见数量单位及贸易术语。无法确定的字段保留待确认。',
   columns:['询盘','客户','分派','数量','条款','跟进动作'],
   process(data){
    const customers=new Map();let repeat=0,missing=0;
    const rows=data.map(([id,email,area,body])=>{
     email=email.toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error(id+' 邮箱格式异常');
     const n=body.match(/\d[\d,]*\s*(?:pcs|pieces|units|sets|件|套|个)/i)?.[0];
     const trade=body.match(/\b(?:FOB|CIF|EXW|CFR|DAP|DDP|FCA|CIP|CPT|DPU|FAS)\b/i)?.[0].toUpperCase();
     const old=customers.get(email);if(old)repeat++;else customers.set(email,id);
     if(!n||!trade)missing++;
     return [id,email,area+'组',n||'待确认',trade||'待确认',[old?'合并至 '+old:'',!n?'追问数量':'',!trade?'确认条款':'',n&&trade?'准备报价':''].filter(Boolean).join(' · ')];
    });
    return {stats:[['独立联系人',customers.size],['重复询盘',repeat],['信息待补',missing]],rows};
   }},
  {id:'transit',brand:'Relay',title:'物流时效预警台',sector:'仓配物流',subtitle:'按统一时间截点找出超期、停滞与即将逾期的运单。',
   fields:['运单号','承运商','承诺送达','最后轨迹','状态'],
   example:'YT-553,东港,2026-12-12 08:00,2026-12-10 15:20,运输中\nYT-554,东港,2026-12-13 20:00,2026-12-11 02:40,运输中\nYT-555,新运,2026-12-12 15:00,2026-12-12 09:10,派送中\nYT-556,新运,2026-12-12 11:00,2026-12-12 09:10,已签收',
   asof:'2026-12-12T12:00',help:'所有时间按同一时区填到分钟。超过承诺时间或轨迹停滞 24 小时会预警，距承诺送达 6 小时内提醒跟进。',
   columns:['运单','承运商','状态','时效差','轨迹间隔','处理建议'],
   process(data,asof){
    function date(s){
     const iso=s.replace(' ','T');const d=new Date(iso+'Z');
     if(!Number.isFinite(+d)||d.toISOString().slice(0,16)!==iso)throw Error('时间格式应为 YYYY-MM-DD HH:mm');
     return +d;
    }
    const now=date(asof);let overdue=0,stale=0,soon=0;
    const rows=data.map(([id,name,eta,trace,state])=>{
     const diff=(date(eta)-now)/36e5,gap=(now-date(trace))/36e5;
     if(gap<0)throw Error(id+' 轨迹晚于统计时间');
     const done=state==='已签收';
     if(!done){if(diff<0)overdue++;if(gap>=24)stale++;if(diff>=0&&diff<=6)soon++}
     return [id,name,state,done?'—':(diff<0?'已超 ':'剩余 ')+Math.abs(diff).toFixed(1)+' h',gap.toFixed(1)+' h',done?'归档':diff<0?'联系承运商并告知客户':gap>=24?'核查停滞轨迹':diff<=6?'优先跟进':'常规跟踪'];
    });
    return {stats:[['逾期未签收',overdue],['轨迹停滞',stale],['即将到期',soon]],rows};
   }},
  {id:'cash',brand:'Settle',title:'财务回款核销台',sector:'财务共享',subtitle:'将多笔到账记录归集到发票，分别核对欠款、超付与跨币种冲突。',
   fields:['流水号','发票','币种','应收','本次到账'],
   example:'TX-01,INV-21,CNY,2800,800\nTX-02,INV-21,CNY,2800,2000\nTX-03,INV-22,USD,560,320\nTX-04,INV-23,CNY,900,920',
   help:'每行一笔银行流水。同一发票的应收额重复填写，计算时只计一次。各币种分开汇总，金额按分计算。此处仅生成复核建议。',
   columns:['发票','币种','应收','已收','应收减已收','核销建议','流水'],
   process(data){
    const map=new Map(),totals=new Map();let exact=0,less=0;
    for(const [id,invoice,cur,due,paid] of data){
     const code=cur.toUpperCase();if(!/^[A-Z]{3}$/.test(code))throw Error('币种请用三位代码');
     const need=cents(due,'应收');const item=map.get(invoice)||{code,need,received:0,tx:[]};
     if(item.code!==code||item.need!==need)throw Error(invoice+' 应收或币种冲突，请复核');
     item.received+=cents(paid,'到账');item.tx.push(id);map.set(invoice,item);
    }
    const rows=[...map].map(([invoice,v])=>{
     const gap=v.need-v.received;if(!gap)exact++;else if(gap>0)less++;
     const t=totals.get(v.code)||[0,0,0,0];t[0]+=v.need;t[1]+=v.received;t[2]+=Math.max(0,gap);t[3]+=Math.max(0,-gap);totals.set(v.code,t);
     return [invoice,v.code,money(v.need),money(v.received),money(gap),!gap?'可核销':gap>0?'追踪余款':'复核超付',v.tx.join(' / ')];
    });
    return {stats:[['金额相符',exact],['待收',less],['超付',map.size-exact-less]],rows,extra:{title:'分币种余额汇总',columns:['币种','应收','实收','待收','超付'],rows:[...totals].map(([k,v])=>[k,...v.map(money)])}};
   }}
  ];
  function analyze(id,raw,context=''){
    const spec=apps.find(a=>a.id===id);
    if(!spec)throw Error('未知业务');
    if(typeof raw!=='string'||raw.length>300000||typeof context!=='string'||context.length>25000)throw Error('单批输入上限 30 万字，知识资料上限 2.5 万字');
    const result=spec.process(parse(spec,raw),context);
    return {...result,columns:spec.columns};
  }
  function reviewAdvice(margin,refund){
    if(margin<=-5000)return '优先复核';
    return margin<0?'先核对成本与退款':refund?'回访并留证':'常规';
  }
  function settlement(row,batch,refund,compensation='0'){
    const paid=cents(row[2],'实收'),back=cents(refund,'退款'),extra=cents(compensation,'补偿');
    if(back>paid)throw Error('退款超过实收，请核实');
    const delta=cents(row[3],'原退款')-back-extra;
    const margin=paid-back-cents(row[4],'成本')-cents(row[5],'物流')-cents(row[6],'平台费')-extra;
    return {margin:money(margin),total:money(Math.round(Number(batch)*100)+delta),delta:money(delta),advice:reviewAdvice(margin,back||extra)};
  }
  function diagnose(data,question){
    if(!data.length)throw Error('请先导入订单');
    const q=question.trim();
    if(/去年|今年|季度|[本上个下今昨去周月日年]\s*[月周日年天]|昨天|今天|上个|同比|环比|趋势|\d{1,4}\s*[月天日年]|昨天|本季度|最近|涨幅|增幅|明天|预测/.test(q))throw Error('当前订单表未包含时间字段，无法分析日期或趋势。');
    const sku=[...new Set(data.map(r=>r[1]))].sort((a,b)=>b.length-a.length).find(k=>q.includes(k));
    const part=sku?data.filter(d=>d[1]===sku):data;
    const calc=d=>[2,3,4,5,6].map(i=>cents(d[i],'金额')).reduce((x,y)=>x-y);
    const loss=part.filter(d=>calc(d)<0).sort((a,b)=>calc(a)-calc(b));
    const total=part.reduce((n,d)=>n+calc(d),0);
    const refunds=part.reduce((n,d)=>n+cents(d[3]),0);
    let answer;
    if(/回本|盈亏平衡/.test(q)){
      answer=total>=0?'当前贡献利润已非负。':-total>refunds?'即使退款降到零仍亏损 ¥'+money(-total-refunds)+'。':'保持其他成本不变，退款需至少减少 ¥'+money(-total)+'，约占当前退款的 '+(-100*total/refunds).toFixed(2)+'%。';
    }else if(/退款|退货/.test(q)){
      const groups=new Map();
      for(const d of part)groups.set(d[1],(groups.get(d[1])||0)+cents(d[3]));
      const [name,max]=[...groups].sort((a,b)=>b[1]-a[1])[0];
      answer=refunds?'退款合计 ¥'+money(refunds)+'，其中 '+name+' 为 ¥'+money(max)+'。':'没有退款。';
    }else if(/亏|利润|赚钱|盈利/.test(q)){
      answer='贡献利润 ¥'+money(total)+'。'+(loss.length?loss.length+' 笔订单亏损，合计 ¥'+money(loss.reduce((n,d)=>n-calc(d),0))+'。其中 '+loss[0][0]+' 亏损最多。':'没有负贡献订单。');
    }else throw Error('可查亏损订单、退款金额或回本条件。暂不支持这个问题。');
    return {answer,sku,lines:[...part].sort((a,b)=>calc(a)-calc(b)).map(d=>[...d.slice(0,7),money(calc(d))])}
  }
  function makeLookup(documents,scope='全部',minHits=2){
    if(!Number.isInteger(minHits)||minHits<1||minHits>8)throw Error('命中词门槛应在 1 到 8 之间');
    const docs=documents.filter(r=>r.stage===2&&(scope==='全部'||r.data[1]===scope));
    const index=buildIndex(docs.map(r=>r.data.join(' ').replace(/[\r\n]+/g,' ')).join('\n'));
    return query=>index(query).filter(d=>d.evidence.length>=minHits).slice(0,6)
      .map(d=>({...d,doc:docs[d.index-1]}));
  }
  function lookup(query,documents,scope='全部'){
    return makeLookup(documents,scope)(query);
  }
  function vendors(data){
    const by=new Map();
    for(const [id,name,n,b,h,limit,test] of data){
      const v=by.get(name)||{name,batches:0,n:0,b:0,h:0,hold:[]};
      v.batches++;v.n+=Number(n);v.b+=Number(b);v.h+=Number(h);
      if(test==='不通过'||(+h>0||+b>+limit)&&test!=='通过')v.hold.push(id);
      by.set(name,v)
    }
    return Array.from(by.values(),v=>[v.name,v.batches,v.n,v.b,(100*v.b/v.n).toFixed(2)+'%',v.h,v.hold.join('、')||'无']).sort((a,b)=>b[5]-a[5]||b[3]-a[3])
  }
  return {apps,train,analyze,csv,toCSV,retrieve,cents,money,units,num,diagnose,lookup,buildIndex,makeLookup,vendors,settlement,reviewAdvice};
})();
if(typeof module!=='undefined')module.exports=Atelier;
