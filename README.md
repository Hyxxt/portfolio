# 黄佑雄 · AI 应用开发作品集

2027 届全日制大专在读，广州白云，每周可到岗 5 天。

首页收录 38 个项目，包含 3 个代表项目、5 项专项实践和 30 个工具与实验。可在线复现知识库检索对比、售后补偿试算和签核预检。浏览器演示使用模拟数据，保留原有案例与报告路径。

- 在线作品集（国内直连）：<https://huangyouxiong-10m3k3ol.maozi.io/>
- 海外镜像：<https://huangyouxiong.pages.dev/>
- GitHub：<https://github.com/Hyxxt>

## 本地预览

```bash
npm run build
npx serve dist
```

或直接用浏览器打开 `index.html`。

## 部署

`npm run build` 会把 `index.html`、`img/`、`resume.pdf` 等复制到 `dist/`，静态托管平台发布 `dist/` 即可。

## 新增跨境电商运营双工具

- **搜索词体检**：亚马逊广告搜索词 CSV → 浪费榜、机会榜、全量动作清单和周报；按贡献毛利率判断、拆分匹配类型、检查归因成熟度、比较两期变化。10 项规则单测通过。样例入口 `ads-checker/`（HTML / PDF 报告）。
- **商品页改稿台 · 团队版**：编辑按 SKU 写英文标题与五点，每条注明依据；指定同事批准或退回，版本留痕，批准后导出。9 组双身份验收通过。说明页 `listing-review/`，线上为私有站点，需开通访问。

两个工具在业务上可衔接：广告体检发现搜索词有点击、转化偏低 → 核对买家意图 → 在改稿台修订商品页 → 同事复核 → 下期回看广告表现。目前由运营手动衔接，未做系统集成。

## 新增美妆电商运营案例

澄光美妆运营台：AI概念素材、图文草稿、指标诊断、活动贡献利润、工单与报告导出。全部经营数据为模拟。14项计算测试、12项浏览器验收通过。

- 作品集内入口：`beauty-ops/`
- 独立站：<https://chengguang-beauty-ops.onrender.com>
- 独立仓库：<https://github.com/Hyxxt/chengguang-beauty-ops>

## 新增 QMS 产品设计案例

面向制造业来料检验的异常处理设计：六个状态、四类角色，覆盖退回补充、评审驳回和复验不合格重开。交付 PRD、业务泳道图与可交互 HTML 原型，全部为自主设计练习与演示数据。

- 作品集内入口：`qms/`
- PRD 网页版：`qms/prd.html`（含 Word / Markdown 下载）
- 独立站：<https://qms-portfolio.pages.dev/>
