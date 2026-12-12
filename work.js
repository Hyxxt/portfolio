const projects = [
  {
    "id": "tradepilot",
    "title": "贸智销 · 外贸销售工作台",
    "category": "业务系统",
    "desc": "销售从当天要跟进的客户开始，查阅往来消息、核对车型和价格，再把报价转成合同。签约后，可以在同一份客户台账登记收款和出运进度。",
    "stack": "Node.js · SQLite · 原生 JavaScript",
    "points": [
      "销售协作 · 按负责人分配询盘，重复联系方式在建档时提醒。",
      "报价审批 · 经理核准折扣和数量，多张报价共用审批额度。"
    ],
    "links": [
      [
        "打开工作台演示",
        "https://tradepilot-demo.onrender.com/"
      ],
      [
        "查看源码",
        "https://github.com/Hyxxt/inmore-tradepilot"
      ]
    ],
    "img": "img/tradepilot-workspace.webp",
    "caption": "今日跟进 · 按到期日查看客户与下一步动作",
    "login": "管理员 admin 或销售 sales ，密码同为 Demo1234! 。管理员可见全部 18 条询盘，销售只看到自己名下的 6 条——切换账号即可看出数据是按角色隔离的。数据为虚构，首次打开可能需要稍候。"
  },
  {
    "id": "hospital-case",
    "title": "医院后勤制度助手",
    "category": "AI 应用",
    "desc": "面向后勤服务台的制度检索：查设备报修、物资采购、库房管理和设施巡检，回答附条款原文和来源，方便核对。后端是 FastAPI + PostgreSQL/pgvector，向量检索和 BM25 融合，支持岗位权限过滤；同时提供 Docker Compose 和 Helm 两套部署。",
    "stack": "FastAPI · PostgreSQL / pgvector · ONNX Runtime · BM25 + RRF · Docker / Helm · Prometheus",
    "points": [
      "检索链路：BGE-Small-ZH ONNX 向量 + pgvector 余弦排序，与 BM25 做 RRF 融合；公开评测 Recall@3 混合 12/12 ，4 道范围外问题全部拒答。",
      "部署与运维：Compose 和 Helm 双形态，配 healthz/readyz 探针、资源限制、PVC、NetworkPolicy；Prometheus 记录检索耗时与 P95，CI 实跑 Compose 与 Kubernetes 验收。",
      "生成边界：vLLM 只接收排名最高的可访问条款，引用由应用回填条款 ID；超时、中断或资料不足时回退原文；CPU 压测报告记录并发 1 / 4 的首 token P95 与 token/s。"
    ],
    "links": [
      [
        "在线演示",
        "https://fde-hospital-ops.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/fde-hospital-ops"
      ]
    ],
    "img": "img/fde-hospital.png",
    "caption": "制度检索首页；演示条款为虚构样本。",
    "login": ""
  },
  {
    "id": "claims-case",
    "title": "理赔通 · 保险理赔 AI Agent",
    "category": "AI 应用",
    "desc": "用户描述事故（“骑车摔伤花了 800 元”）→ Agent 自主调用 条款检索 与 理赔流程查询 两个工具、最多六轮 → 给出带条款号引用的回答， 每一步工具调用在界面可视化 。\n            酒驾、高风险运动等 免责场景明确拒赔 ，不给虚假希望；同一套查询能力还做成了 MCP Server ，Claude Code 可直接调用条款库。",
    "stack": "Next.js 16 · DeepSeek function calling · BM25 RAG · MCP Server",
    "points": [
      "条款检索用中文 bigram 倒排索引 + BM25，node:sqlite 零外部服务；检索和引用留在代码侧，模型只基于给定片段回答。",
      "赔付金额全由条款规则计算：800 元门诊 =（800−100 免赔）× 90% = 630 元 ，答案带【第一条】引用。",
      "内置 MCP stdio server（条款检索 / 流程查询 / 类型列表），冒烟测试覆盖赔付计算、酒驾拒赔、MCP 调用，全部断言通过。"
    ],
    "links": [
      [
        "在线演示",
        "https://claims-agent-2e93.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/claims-agent"
      ]
    ],
    "img": "img/claims-agent-result.png",
    "caption": "800 元门诊 → 630 元赔付；条款、流程、产品均为虚构演示数据。",
    "login": ""
  },
  {
    "id": "bag-doctor-case",
    "title": "Bag Doctor · 机器人日志体检",
    "category": "数据与自动化",
    "desc": "在浏览器里体检 ROS1 V2.0 bag：话题记录频率、间隔、TF 动态边断段和 bag_time − header.stamp 偏移，可选正常基线对比；报告可导出 HTML 或 JSON。 原始数据不出电脑 ，不需要上传或第三方运行依赖。",
    "stack": "原生 JavaScript · ROS1 bag · TF 分析 · Web Worker · LZ4 / BZ2",
    "points": [
      "解析与性能：Worker + 分段 File 读取，支持未压缩、LZ4、BZ2 的 TF 提取；10 GiB 合成包详细分析 831–957 ms ，800 MiB 包 325 ms，浏览器详细分析上限 1,000 万条。",
      "定位能力：内置合成对比 596 ms，定位 odom → base_link 在 8.00–13.30 s 断段、当前偏移 180 ms vs 基线 40 ms， /scan_tick 频率 -21.7%。",
      "验证与边界： npm test 4/4 ；用 Foxglove 的 example.bag / example-lz4.bag / example-bz2.bag 解码 2,689 条 TF 消息、3 条边、零跳过；10 GiB 级压缩现场包和 30 GB 文件还需独立压测。"
    ],
    "links": [
      [
        "在线演示",
        "https://bag-doctor-desk.glacialbowl3.chatgpt.site/"
      ]
    ],
    "img": "img/bag-doctor.png",
    "caption": "合成对比示例：odom → base_link 断段 8.00–13.30 s，偏移 180 ms vs 基线 40 ms。",
    "login": ""
  },
  {
    "id": "labelcare-case",
    "title": "LabelCare · 门店售后排障工作台",
    "category": "业务系统",
    "desc": "门店标签打印机售后排障：店员自然语言报障，助手追问设备型号和故障现象，按 5 条结构化手册给出带厂商出处的排查步骤；排查未解决时生成可编辑、可复制、可下载的工单草稿。",
    "stack": "原生 JavaScript · 浏览器端 BGE · Qwen2.5-1.5B · llama.cpp · Node.js",
    "points": [
      "公网静态版在浏览器加载 BGE-small-zh-v1.5（约 24 MB）做语义匹配，模型加载期间自动降级规则排查；本地版接入 Qwen2.5-1.5B（llama.cpp）做条目选择。",
      "模型只返回条目编号和证据句，应用校验型号、条目和引用后才展示；21 条模拟报障评测从单轮 V1 的 5/21 提升到多轮 V2 的 21/21 。",
      "工作流状态机负责型号约束、追问和转人工； npm test 覆盖离线工作流、引用校验和适配器边界，22/22 通过。"
    ],
    "links": [
      [
        "在线演示",
        "https://labelcare-desk.glacialbowl3.chatgpt.site/"
      ]
    ],
    "img": "img/labelcare.png",
    "caption": "门店售后排障工作台；门店、报障与工单数据均为模拟。",
    "login": ""
  },
  {
    "id": "rag-case",
    "title": "RAG 知识库问答",
    "category": "AI 应用",
    "desc": "上传或粘贴文档后自动切块、建中文倒排索引；提问时先检索 Top-4 片段，再让 DeepSeek 基于片段回答，并标注 [编号] 引用；资料不足时明确拒答。",
    "stack": "Next.js 16 · TypeScript · DeepSeek · BM25 · SQLite / Turso · Render",
    "points": [
      "中文不引入分词服务：按 字符二元组（bigram） 建倒排索引，英文和数字按词切分；自己实现 BM25 （k1=1.5、b=0.75）排序。",
      "提示词限定只使用给定片段，回答带引用； 资料不足时拒答 ，不补外部知识；无 Key、模型超时或报错时自动退回检索结果。",
      "本地 node:sqlite / 线上可切 Turso；空库自动载入 3 份虚构示例文档；内置 10 题评测，检索与答案命中均 10/10 。"
    ],
    "links": [
      [
        "在线演示",
        "https://rag-kb-nr1a.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/rag-kb"
      ]
    ],
    "img": "img/rag-home.png",
    "caption": "回答带 [1] 引用与 4 条来源片段；示例文档均为虚构。",
    "login": ""
  },
  {
    "id": "project-6",
    "title": "AI 报价工作台",
    "category": "AI 应用",
    "desc": "客户口语询价 → 大模型提取结构化 JSON → 确定性代码查价目表算钱 → 逐行报价、合计、阻断/待确认清单，历史报价可回看。已部署为公开演示站。",
    "stack": "Next.js 16 · TypeScript · OpenAI 兼容 API · SQLite / Turso · Render",
    "points": [
      "模型只做结构化提取：用 JSON 模式解析产品、规格、颜色、数量、交期，返回值经服务端校验； 价格、MOQ、色卡、SKU 白名单全在代码里 ，模型输出不含价格字段，返回的价格不会被采用。",
      "型号不在价目表直接「阻断」不出价；无 Key、网络失败或 JSON 解析失败时 自动回退规则提取 ，页面明确标注当前模式。",
      "本地 node:sqlite 零配置，配置 TURSO_DATABASE_URL 可切 Turso；处理 Next.js 16 Cache Components 预渲染陷阱，GET 接口先 await connection()。"
    ],
    "links": [
      [
        "在线演示",
        "https://ai-quote-app.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/ai-quote-app"
      ]
    ],
    "img": "img/quote-result.png",
    "caption": "客户询价 → 逐行报价与待确认清单；截图中的价目表和客户均为虚构示例。",
    "login": ""
  },
  {
    "id": "project-7",
    "title": "AI 求职作战台",
    "category": "AI 应用",
    "desc": "JD + 简历 → 大模型只提取岗位和候选人画像 → 确定性代码算 六维匹配分、技能缺口和原句证据 → 生成简历改写、面试追问与 7 天计划。已部署为公开演示站，已开源；无 Key 时自动走规则模式。",
    "stack": "Next.js 16 · TypeScript · OpenAI 兼容 API · SQLite / Turso",
    "points": [
      "模型不参与打分：六维权重固定在代码里，同一输入同一分数；技能命中必须能在简历原文找到句子。",
      "修正过“js”误命中 Next.js / React.js 的别名问题；年限、学历只信规则，避免把“2027 届”读成 7 年经验。",
      "模型提取的假技能、假项目会回查原文丢弃；无 Key、超时、JSON 异常自动回退规则提取。"
    ],
    "links": [
      [
        "在线演示",
        "https://ai-job-match-8d6w.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/ai-job-match"
      ]
    ],
    "img": "img/job-match-result.png",
    "caption": "JD + 简历 → 匹配分与六维诊断；示例 JD、公司、简历均为虚构。",
    "login": ""
  },
  {
    "id": "project-8",
    "title": "AI 订单跟进助手",
    "category": "AI 应用",
    "desc": "客户发来“拉链改 6000 米、交期提前 25 天、扣子换藏青” → 大模型只提取意图和变更 → 规则改单、重算金额、检查交期与单位 → 给出 可编辑回复草稿和跟进待办 。已部署为公开演示站，两个虚构订单、六条示例消息。",
    "stack": "Next.js 16 · TypeScript · OpenAI 兼容 API · SQLite / Turso",
    "points": [
      "金额、生产周期、订金比例全由规则计算；数量单位“米 / 粒”不一致直接阻断，不按错误口径改单。",
      "整单取消金额归零并提示订金退款；交期早于最长生产周期直接阻断；数量变动超过 20% 要求确认。",
      "无 Key 完整跑规则模式；CI 覆盖 11 组冒烟，包括取消、问进度、多变更和确定性。"
    ],
    "links": [
      [
        "在线演示",
        "https://ai-order-followup.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/ai-order-followup"
      ]
    ],
    "img": "img/order-followup-result.png",
    "caption": "3 项变更 + 1 个交期阻断 + 回复草稿；订单、客户、地址均为虚构。",
    "login": ""
  },
  {
    "id": "beauty-ops-case",
    "title": "澄光美妆运营台",
    "category": "电商运营",
    "desc": "围绕美妆电商岗位，把商品事实、图文方案、经营诊断、活动测算与售后反馈放进一个可操作的工作台。品牌、商品及经营数据均为模拟。",
    "stack": "AI图文策划 · JavaScript指标与利润核算 · 运营复盘",
    "points": [
      "实际使用AI生成护肤品场景图，保留原始提示词；页面按商品字段组装可编辑标题、详情文案和出图提示词，检查演示风险词与标题长度。",
      "3款商品、两个7日周期；CTR、转化率和广告ROAS按原始数据计算。可调整优惠、预算、退款与成本，测算贡献利润并提示库存不足。",
      "评价工单、活动执行清单、本地草稿与Markdown复盘导出；14项计算测试和12项浏览器验收通过。",
      "个人演示，未接真实天猫后台，未声称爆款销量或点击率提升；当前页面不调用实时模型。"
    ],
    "links": [
      [
        "打开运营台",
        "https://huangyouxiong-10m3k3ol.maozi.io/beauty-ops/"
      ],
      [
        "独立站",
        "https://chengguang-beauty-ops.onrender.com"
      ],
      [
        "案例与AI使用说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/beauty-ops/case-study.md"
      ]
    ],
    "img": "",
    "caption": "实际运行页面，展示模拟数据；不代表真实经营业绩。",
    "login": ""
  },
  {
    "id": "project-10",
    "title": "质检报告自动整理",
    "category": "数据与自动化",
    "desc": "检验员在群里发口语记录，工具出四张 Excel 表： 汇总 / 缺陷明细 / 判定依据 / 原始记录 。\n            判定全在代码里，按 GB/T 2828.1 一般检验水平 II、正常一次抽样 查表：批量→字码→样本量→Ac/Re。\n            模型的提示词里连“严重”“轻微”都不出现，它只负责把“拉起来卡卡的”对成标准缺陷名。",
    "stack": "Python · DeepSeek API · openpyxl",
    "points": [
      "「判定依据」表把抽样口径写全：批量 3000 → 字码 K → 抽 125 → Ac 7 / Re 8，谁质疑结论都能手工复核",
      "拿不准的一律标「待确认」，不替业务猜；实抽不足标「待补抽」，四个状态互斥",
      "真实模型犯过的错写成了回归用例：把“抽 125”填成“批量 125”"
    ],
    "links": [
      [
        "查看示例报告",
        "https://huangyouxiong-10m3k3ol.maozi.io/qc-report/"
      ],
      [
        "PDF 版",
        "https://huangyouxiong-10m3k3ol.maozi.io/qc-report/sample-report.pdf"
      ]
    ],
    "img": "img/qc.png",
    "caption": "业务同事的实际使用路径：改记录 → 拖到 bat 上 → 看红黄两色 → 摘要发群",
    "login": ""
  },
  {
    "id": "project-11",
    "title": "服装辅料订单流水线",
    "category": "数据与自动化",
    "desc": "一条从“业务员发来的脏 Excel”到“能发客户的报价单”的完整链路： 台账清洗 → 对账报表 → 交期预警 → 报价单与购销合同 ，一条命令跑完六段并自检。\n            脏数据包括缺客户名、错价、特价、小样混单、同一订单号出现在两个平台。",
    "stack": "Python · 标准库 · SQLite",
    "points": [
      "去重用 联合键（订单号 + 平台） ，只用订单号会把两个平台各一单误删一条",
      "金额按 分 存整数，避免浮点误差；对账时两边都转分比对",
      "出单前六道校验，60 单里拦下 24 单"
    ],
    "links": [
      [
        "查看流程说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/accessory-pipeline/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-12",
    "title": "电商订单 RPA 自测项目",
    "category": "数据与自动化",
    "desc": "本地模拟三个平台的订单页（ 20 条订单、待审核 9 条、合计 2792.30 元 ），\n            用影刀和 Python 各实现一套采集，做联合键去重、逐字段对账、 三类故障注入 与失败表。\n            不是客户交付项目，但流程、异常处理和六份文档是按交付标准做的。",
    "stack": "影刀 RPA · Python · SQLite",
    "points": [
      "错误分三类， 只有一类值得重试 ：元素超时可重试，数据错误和结构错误不重试",
      "同一字段在 ≥80% 行缺失 → 判定「疑似页面改版」，整批失败告警，而不是把 20 行空值写进库",
      "失败表 22 条，可按批次 / 订单号 / 错误类型查询"
    ],
    "links": [
      [
        "查看测试说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/rpa/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-13",
    "title": "询价转报价工作流",
    "category": "数据与自动化",
    "desc": "业务员把客户微信原话整段粘进去，出来两份东西： 给客户的报价草稿 和 给业务的待确认清单 。\n            五个节点：抽取结构 / 查价核算 / 成文 / 双路输出。\n            单价与金额由代码节点内嵌的价目表计算（11 款 SKU，含起订量），模型不参与任何金额。",
    "stack": "Coze 低代码 · 五节点",
    "points": [
      "实测客户压价“上次给我报 1 块 2”， 单价一分没动",
      "待确认清单由代码原文透传，模型看不到——因为它会把这个清单润色成“无”",
      "缺型号不出价，直接进 issues"
    ],
    "links": [
      [
        "查看操作卡与说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/coze-quote/"
      ]
    ],
    "img": "img/coze.png",
    "caption": "四步操作卡：找对入口 → 粘贴原话 → 运行 → 先看 issues 再发 output",
    "login": ""
  },
  {
    "id": "project-14",
    "title": "猜歌电台 · 陈奕迅专场",
    "category": "创意与体验",
    "desc": "听十秒原唱、四选一猜歌名，答得越快得分越高。256 首曲库，每题只播放 Deezer 30 秒试听中的 10 秒。\n            重点不在猜歌本身，而在 把「答案」和「计时」都留在服务端 ：题目、选项和计分由服务端生成，客户端拿不到答案。",
    "stack": "原生 JavaScript · Web Audio API · Node.js 22 · SQLite / Turso",
    "points": [
      "答案不下发 ：选项与计分全在服务端，客户端只有在开赛后才拿到题目；答题以服务端收到时间为准，做幂等与版本号乐观锁",
      "只拉需要的片段 ：试听是 128 kbps CBR，客户端按字节 Range 只取答案附近约 13 秒，而不是整段 30 秒；Range 被代理拒绝时自动回退整段",
      "RTT 起跑补偿 ：客户端上报实测 RTT，服务端按 RTT/2 + 300ms（400–2000ms）安排起跑，慢网用户不会少听开头；断线可用同一 Cookie 续局",
      "音频取自 Deezer 官方 30 秒试听片段，本项目为个人技术演示、非商业用途；词曲与录音版权归原权利人所有。"
    ],
    "links": [
      [
        "源码与技术实现",
        "https://github.com/Hyxxt/mixtape-guess"
      ]
    ],
    "img": "img/caige-radio.jpg",
    "caption": "限时排名赛：十秒原唱、四选一、按答题速度计分",
    "login": ""
  },
  {
    "id": "shanhe-case",
    "title": "山河行 · 旅游攻略工作台",
    "category": "创意与体验",
    "desc": "39 个热门城市的淡旺季预算计算器与 3 天 / 5 天行程参考，出发前两分钟把钱和时间算清楚。\n            全栈动态版： 内容后台可在线增删改 ，管理员密码由环境变量注入，不把弱密码写进代码。",
    "stack": "FastAPI · SQLite · 原生前端 · Turso · Render",
    "points": [
      "算钱交给代码 ：景点、美食、淡旺季价格与预算区间都是结构化数据，输入天数和档位即时计算，不依赖模型生成金额",
      "评价区改成编辑精选 ：39 城出行提示从本站真实数据字段生成、逐条标注来源，不抓取搬运他人点评；真实用户点评功能保留",
      "安全与可验收 ：管理员密码走环境变量、旧弱密码返回 401； /api/health 返回本地图片数，39 张配图逐城对应、实测可访问"
    ],
    "links": [
      [
        "在线演示",
        "https://shanhexing-travel-guide.onrender.com"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/shanhexing-fullstack"
      ]
    ],
    "img": "img/shanhexing.jpg",
    "caption": "39 城预算与行程；数据为公开资料整理，非真实交易",
    "login": ""
  },
  {
    "id": "ads-checker-case",
    "title": "搜索词体检",
    "category": "电商运营",
    "desc": "把亚马逊广告搜索词导出变成一份能直接派活的体检报告：先按利润目标判断每个词该不该继续花钱，再拆开匹配类型，分清是投放问题还是商品页没讲清。",
    "stack": "Python · CSV · 规则评估",
    "points": [
      "ACOS 上限 = 贡献毛利率 − 预留利润率；缺毛利率时才回退预算目标，报告里注明用的哪套口径。",
      "归因窗口没跑完的只给观察动作；零单门槛默认 30 次点击，不拿噪声当结论。",
      "两期对比要求日期相邻、等长、都已过归因窗口，逐条给出 ACOS 变化百分点和花费变化。",
      "输出 HTML / PDF / Markdown / JSON；JSON 记录规则版本、输入文件 SHA-256 与阈值。"
    ],
    "links": [
      [
        "样例报告 PDF",
        "https://huangyouxiong-10m3k3ol.maozi.io/ads-checker/sample-report.pdf"
      ],
      [
        "在线看报告",
        "https://huangyouxiong-10m3k3ol.maozi.io/ads-checker/sample-report.html"
      ],
      [
        "使用说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/ads-checker/index.html"
      ]
    ],
    "img": "img/ads-checker.png",
    "caption": "模拟报告：浪费榜按复核金额排序，机会榜附投放证据。",
    "login": ""
  },
  {
    "id": "listing-review-case",
    "title": "商品页改稿台 · 团队版",
    "category": "电商运营",
    "desc": "编辑按 SKU 录入商品资料，写英文标题和五条卖点，每条都引用规格单或验收记录。指定同事批准或写明理由退回；批准后的版本才能导出。",
    "stack": "SKU 管理 · 内容复核 · 协作",
    "points": [
      "稿件只对创建人和指定复核人可见；写入带版本号，历史版本存快照，避免两人互相覆盖。",
      "AI 起草只产出待复核草稿：下载提示词、外部工具生成、回填 JSON，仍需编辑逐条核对，不自动发布。",
      "退回必须写理由；开始新修订会开启下一版本，上一次批准自动失效，需重新复核。",
      "已批准文案导出 TXT，由运营上传销售平台；系统不直接修改线上商品页。"
    ],
    "links": [
      [
        "交互演示",
        "https://huangyouxiong-10m3k3ol.maozi.io/listing-review/demo.html"
      ],
      [
        "团队版（需授权）",
        "https://listing-review-team-desk.glacialbowl3.chatgpt.site"
      ],
      [
        "使用说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/listing-review/index.html"
      ]
    ],
    "img": "img/listing-review.png",
    "caption": "已批准稿件 v5：标题、五点与每条对应的规格单依据。",
    "login": ""
  },
  {
    "id": "project-18",
    "title": "公开网页采集器",
    "category": "数据与自动化",
    "desc": "只用 Python 标准库：同源按深度发现、遵守 robots、按站点要求限速、正文提取入 SQLite、导出 CSV/JSON。 已打包成 7.5MB 单文件 exe，同事双击就能跑，不用装 Python。 实测单任务 100 页 / 2 分 53 秒。",
    "stack": "Python 标准库 · SQLite · 单文件 exe",
    "points": [],
    "links": [
      [
        "在线演示与说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/crawler/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-19",
    "title": "网页巡检工作台",
    "category": "数据与自动化",
    "desc": "采集 → 文本清洗 → 内容哈希去重 → 历史快照比对 → Markdown 报告。单 worker 队列 + 1–168 小时定时调度，异常与访问限制都有边界处理。",
    "stack": "Python · 定时调度 · Markdown 报告",
    "points": [],
    "links": [
      [
        "在线演示与说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/workflow/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-20",
    "title": "订单洞察台",
    "category": "数据与自动化",
    "desc": "订单 CSV 导入校验去重，按频次 / 金额 / 间隔做客户分层，生成复购回访提醒与跟进名单导出。Python + SQLite + 原生前端，无第三方依赖。",
    "stack": "Python · SQLite · 原生前端",
    "points": [],
    "links": [
      [
        "在线演示与说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/order-insights/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-21",
    "title": "AI 开发交付看板",
    "category": "业务系统",
    "desc": "三列拖拽看板 + REST API + SQLite 参数化查询 + 输入校验，把需求拆成任务并完成交付复盘。",
    "stack": "REST API · SQLite · 拖拽看板",
    "points": [],
    "links": [
      [
        "在线演示与说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/delivery-board/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-22",
    "title": "海外独立站 Luma Studio",
    "category": "创意与体验",
    "desc": "英文品牌前台 + 运营工作台 + SEO 检查，WordPress 与本地两套运行时；另有 Elementor / WooCommerce 练习环境。 一页作品说明含后台与 SEO 截图。",
    "stack": "WordPress · Elementor · WooCommerce · SEO · 英文前台",
    "points": [],
    "links": [
      [
        "查看作品说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/luma/Luma-Studio-one-pager.pdf"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-23",
    "title": "美容预约助手 MVP",
    "category": "业务系统",
    "desc": "顾客咨询、服务项目、预约意向提交，门店侧预约查看与确认，本地可跑。",
    "stack": "预约流程 · 门店后台 · MVP",
    "points": [],
    "links": [
      [
        "在线演示与说明",
        "https://huangyouxiong-10m3k3ol.maozi.io/booking/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-24",
    "title": "提示词安全评测台",
    "category": "AI 应用",
    "desc": "把提示词安全要求拆成六类越权 / 诱导场景的可执行用例与评测记录，单页原型。",
    "stack": "Prompt 安全 · 六类场景 · 单页原型",
    "points": [],
    "links": [
      [
        "打开原型",
        "https://huangyouxiong-10m3k3ol.maozi.io/safety-eval/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-25",
    "title": "电商广告数据分析 Demo",
    "category": "电商运营",
    "desc": "用 pandas + numpy 把销售、广告、关键词三张带脏数据的日报清洗成可复核指标，按 ASIN / 广告活动 / 关键词 / 周趋势给结论和异常清单，输出 Markdown、响应式 HTML 和 8 个 sheet 的 Excel 报告； 8 个 pytest 全过，GitHub Actions 每次 push 跑完整流水线 。数据全部为程序生成的模拟数据。",
    "stack": "pandas / numpy · 数据清洗 · 自动化报告 · pytest",
    "points": [],
    "links": [
      [
        "在线报告",
        "https://huangyouxiong-10m3k3ol.maozi.io/ecom-report/"
      ],
      [
        "源码",
        "https://github.com/Hyxxt/ecom-analysis"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-26",
    "title": "FluxOps 流序 · CSV 双表核对工具",
    "category": "数据与自动化",
    "desc": "免登录核对两份 CSV / TSV：列名不同也能自由映射，支持联合键、金额容差、币种 / 单位与按键汇总；自动识别 UTF-8、GB18030 和 UTF-16LE，结果可导出差异 CSV、无效行清单和 JSON。 文件全程在浏览器本地处理，不上传；国内静态镜像已上线。",
    "stack": "React / Vite · CSV / GB18030 · 数据核对 · 本地处理",
    "points": [],
    "links": [
      [
        "打开国内版",
        "https://fluxops-10g3k3ol.maozi.io"
      ],
      [
        "原站",
        "https://fluxops-data-workbench-hyx.glacialbowl3.chatgpt.site/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-27",
    "title": "ParcelPilot 派送前 · 发货数据检查工具",
    "category": "数据与自动化",
    "desc": "导入 Excel / CSV / TSV，检查缺失地址、电话格式、重复订单、异常数量和运单冲突；支持列名映射、规则调整、逐行修正和导出通过记录。 文件只在浏览器本地处理，不上传；镜像已上线。",
    "stack": "Excel / CSV · 数据校验 · 发货运营 · 本地处理",
    "points": [],
    "links": [
      [
        "打开镜像",
        "https://parcelpilot-ls02.onrender.com"
      ],
      [
        "原站",
        "https://parcelpilot-dispatch-hyx.glacialbowl3.chatgpt.site/"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-28",
    "title": "QMS 来料异常管理 · 产品设计案例",
    "category": "业务系统",
    "desc": "面向制造企业来料检验场景，把异常单从登记、质量评审、处置执行做到复验关闭：六个状态、四类角色，覆盖退回补充、评审驳回和复验不合格重开。交付 PRD、业务泳道图和可交互 HTML 原型。 自主设计练习，全部为演示数据。",
    "stack": "产品设计 · PRD · 业务泳道图 · 可交互原型",
    "points": [],
    "links": [
      [
        "打开案例",
        "https://huangyouxiong-10m3k3ol.maozi.io/qms/"
      ],
      [
        "PRD",
        "https://huangyouxiong-10m3k3ol.maozi.io/qms/prd.html"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-29",
    "title": "目录数据巡检台",
    "category": "数据与自动化",
    "desc": "验收一次网页采集的结果：离线快照、实时巡检、本地故障样本三种模式，核对 HTTP 状态、价格与询价信号、跨语言 MOQ 口径、canonical 预期地址和 hreflang 覆盖；也能导入 Chrome / Edge 导出的 HAR，看失败、慢请求和 P95 并给排查方向。 纯 Python 标准库：全局限速 400 ms、遇 429 停止派发、连接失败与临时 5xx 退避重试、心跳超时自动清理运行中批次，带单元测试。 本机运行，也可按 README 部署到 Render。",
    "stack": "Python 标准库 · SQLite · hreflang 校验 · HAR 诊断",
    "points": [],
    "links": [],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "project-30",
    "title": "榕益瓷砖收边条 · 多语言目录站",
    "category": "电商运营",
    "desc": "英、西、巴西葡三语共 21 个目录页面的公开站：每页带 canonical 与互链 hreflang，站点提供 sitemap.xml，商品数据取自公开挂牌、配图为型材示意；买家的 RFQ 文案在浏览器本地生成，复制后走页面给出的供应商入口提交。 已上线，Render 静态站跟仓库 main 分支，由产品站源项目按 catalog 模式重建产出。",
    "stack": "多语言 SEO · hreflang / sitemap · 静态站构建",
    "points": [],
    "links": [
      [
        "打开线上站",
        "https://rongyi-tile-trim.onrender.com"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  },
  {
    "id": "gptproto-lite",
    "title": "GPTProto Lite · 双语模型工具台",
    "category": "AI 应用",
    "desc": "在六个示例模型中按能力筛选，查看参数与调用代码，再到图片工具提交提示词、选择比例并下载演示图。用量控制台通过固定数据展示请求趋势和日志分页。Claude Code 搭建初版，Codex 修复了语言协商与页面 canonical，并对生产服务运行了冒烟检查及移动端 Lighthouse。",
    "stack": "Next.js · TypeScript · i18n",
    "points": [],
    "links": [
      [
        "打开中文演示",
        "https://gptproto-lite.onrender.com/zh"
      ],
      [
        "源码与验证记录",
        "https://github.com/Hyxxt/gptproto-lite"
      ]
    ],
    "img": "",
    "caption": "",
    "login": ""
  }
];
