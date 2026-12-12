'use strict';
const Product={
  "code": "talent",
  "brand": "Rolecraft",
  "title": "求职管理",
  "home": "岗位匹配",
  "unit": "岗位",
  "steps": [
    "待投",
    "已投",
    "面试",
    "结束"
  ],
  "nav": "top",
  "theme": "lilac",
  "i": 7,
  "fields": [
    "公司",
    "岗位",
    "要求",
    "项目经历"
  ],
  "types": [
    "s",
    "s",
    "t",
    "t"
  ],
  "sample": [
    [
      "南岭科技",
      "AI 应用工程师",
      "Python、RAG、FastAPI、Docker",
      "使用 Python 和 FastAPI 开发 RAG 知识库。"
    ],
    [
      "森屿电商",
      "全栈工程师",
      "React、TypeScript、SQL",
      "用 TypeScript 和 React 实现订单管理。"
    ],
    [
      "云帆",
      "AI 产品经理",
      "PRD、评测、原型",
      "撰写 PRD 并设计检索评测。"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;