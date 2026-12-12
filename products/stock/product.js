'use strict';
const Product={
  "code": "stock",
  "brand": "织序",
  "title": "辅料计划",
  "home": "采购清单",
  "unit": "物料",
  "steps": [
    "需求",
    "询价",
    "采购",
    "入库"
  ],
  "nav": "rail",
  "theme": "sage",
  "i": 11,
  "fields": [
    "料号",
    "品名",
    "单位",
    "订单需求",
    "库存",
    "起购量",
    "包装数"
  ],
  "types": [
    "s",
    "s",
    "s",
    "i",
    "u",
    "i",
    "i"
  ],
  "sample": [
    [
      "M-167",
      "金属拉链",
      "条",
      "820",
      "380",
      "500",
      "50"
    ],
    [
      "M-521",
      "贝壳扣",
      "个",
      "1800",
      "920",
      "400",
      "100"
    ],
    [
      "M-022",
      "弹力织带",
      "米",
      "500",
      "620",
      "100",
      "10"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;