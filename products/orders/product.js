'use strict';
const Product={
  "code": "orders",
  "brand": "Harbor",
  "title": "订单履约",
  "home": "交期计划",
  "unit": "订单",
  "steps": [
    "已接单",
    "备货",
    "发货",
    "完成"
  ],
  "nav": "rail",
  "theme": "graphite",
  "i": 8,
  "fields": [
    "订单编号",
    "客户",
    "约定交付",
    "数量",
    "已交数量",
    "单价"
  ],
  "types": [
    "s",
    "s",
    "d",
    "i",
    "u",
    "n"
  ],
  "sample": [
    [
      "SO-71",
      "山谷生活",
      "2026-12-11",
      "230",
      "110",
      "28"
    ],
    [
      "SO-72",
      "逸家",
      "2027-01-03",
      "1200",
      "400",
      "16"
    ],
    [
      "SO-73",
      "谷丰",
      "2027-01-07",
      "250",
      "250",
      "31"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;