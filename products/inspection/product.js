'use strict';
const Product={
  "code": "inspection",
  "brand": "Prism QC",
  "title": "验货报告",
  "home": "质检日报",
  "unit": "检验单",
  "steps": [
    "抽检",
    "整改",
    "复验",
    "验收"
  ],
  "nav": "top",
  "theme": "paper",
  "i": 10,
  "fields": [
    "批号",
    "商品",
    "抽样",
    "缺陷件数",
    "允许数",
    "缺陷描述"
  ],
  "types": [
    "s",
    "s",
    "i",
    "u",
    "u",
    "t"
  ],
  "sample": [
    [
      "A-224",
      "外套",
      "120",
      "8",
      "3",
      "袖长误差"
    ],
    [
      "A-225",
      "衬衣",
      "200",
      "2",
      "4",
      "色差"
    ],
    [
      "A-226",
      "长裤",
      "100",
      "3",
      "2",
      "跳线"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;