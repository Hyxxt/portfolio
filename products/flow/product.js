'use strict';
const Product={
  "code": "flow",
  "brand": "Quote Flow",
  "title": "询价自动化",
  "home": "工作流",
  "unit": "询价",
  "steps": [
    "提取",
    "核价",
    "复核",
    "完成"
  ],
  "nav": "top",
  "theme": "lilac",
  "i": 13,
  "fields": [
    "联系人",
    "询价原文",
    "价目表"
  ],
  "types": [
    "s",
    "t",
    "t"
  ],
  "sample": [
    [
      "安合",
      "拉链 320 米，纽扣 500 个",
      "拉链 米 2.35\n纽扣 个 0.4"
    ],
    [
      "春石",
      "纽扣 300 盒",
      "纽扣 个 0.35"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;