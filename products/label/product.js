'use strict';
const Product={
  "code": "label",
  "brand": "LabelCare",
  "title": "门店售后",
  "home": "派工",
  "unit": "工单",
  "steps": [
    "待派发",
    "处理中",
    "待确认",
    "完成"
  ],
  "nav": "side",
  "theme": "sage",
  "i": 4,
  "fields": [
    "门店",
    "设备编号",
    "现象",
    "已做排查"
  ],
  "types": [
    "s",
    "s",
    "t",
    "t"
  ],
  "sample": [
    [
      "天河店",
      "LP-108",
      "换纸后跳纸",
      "重新装纸"
    ],
    [
      "白云店",
      "LP-209",
      "打印空白",
      "检查纸张"
    ],
    [
      "番禺店",
      "LP-113",
      "连接中断",
      "已重启"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;