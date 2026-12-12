'use strict';
const Product={
  "code": "robot",
  "brand": "Ledger RPA",
  "title": "订单机器人",
  "home": "稽核队列",
  "unit": "流水",
  "steps": [
    "待比对",
    "处理中",
    "已核对"
  ],
  "nav": "rail",
  "theme": "carbon",
  "i": 12,
  "fields": [
    "平台",
    "订单号",
    "平台金额",
    "账面金额"
  ],
  "types": [
    "s",
    "s",
    "n",
    "n"
  ],
  "sample": [
    [
      "A",
      "003",
      "189",
      "189"
    ],
    [
      "B",
      "003",
      "199",
      "198"
    ],
    [
      "C",
      "009",
      "390",
      "390"
    ],
    [
      "A",
      "003",
      "189",
      "189"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;