'use strict';
const Product={
  "code": "search",
  "brand": "AdField",
  "title": "搜索词投放",
  "home": "止损检查",
  "unit": "搜索词",
  "steps": [
    "待观察",
    "复核",
    "已调整"
  ],
  "nav": "side",
  "theme": "paper",
  "i": 16,
  "fields": [
    "关键词",
    "点击",
    "广告费",
    "归因销售额",
    "归因完成",
    "毛利率",
    "预留利润率"
  ],
  "types": [
    "s",
    "u",
    "n",
    "n",
    "是+否",
    "p",
    "p"
  ],
  "sample": [
    [
      "desk lamp",
      "42",
      "25",
      "0",
      "是",
      "35",
      "12"
    ],
    [
      "reading lamp",
      "31",
      "18",
      "120",
      "是",
      "30",
      "10"
    ],
    [
      "linen shades",
      "13",
      "85",
      "130",
      "否",
      "40",
      "16"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;