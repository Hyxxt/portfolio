'use strict';
const Product={
  "code": "collect",
  "brand": "Gather",
  "title": "网页采集",
  "home": "内容提取",
  "unit": "页面",
  "steps": [
    "已收集",
    "清洗",
    "归档"
  ],
  "nav": "side",
  "theme": "carbon",
  "i": 18,
  "fields": [
    "标题",
    "来源网址",
    "页面文本"
  ],
  "types": [
    "s",
    "l",
    "t"
  ],
  "sample": [
    [
      "样品目录",
      "https://example.org/catalog",
      "陶瓷配件 · 金属收边条 · 春季目录"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;