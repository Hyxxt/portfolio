'use strict';
const Product={
  "code": "trade",
  "brand": "TradePilot",
  "title": "外贸销售",
  "home": "项目看板",
  "unit": "商机",
  "steps": [
    "询盘",
    "报价",
    "签约",
    "交付"
  ],
  "nav": "rail",
  "theme": "cream",
  "i": 0,
  "fields": [
    "客户",
    "货品",
    "数量",
    "单价",
    "单位成本",
    "折扣",
    "交付日"
  ],
  "types": [
    "s",
    "s",
    "i",
    "n",
    "n",
    "p",
    "d"
  ],
  "sample": [
    [
      "Nord Haus",
      "瓷砖阳角条",
      "1800",
      "6.5",
      "3.8",
      "4",
      "2027-02-13"
    ],
    [
      "Casa Verde",
      "不锈钢压条",
      "2400",
      "4",
      "3.9",
      "8",
      "2027-01-17"
    ],
    [
      "Hana Living",
      "防滑压条",
      "350",
      "18",
      "10",
      "2",
      "2027-01-09"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;