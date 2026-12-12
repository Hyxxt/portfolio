'use strict';
const Product={
  "code": "listing",
  "brand": "Copydesk",
  "title": "商品内容",
  "home": "校对室",
  "unit": "商品稿",
  "steps": [
    "初稿",
    "核验",
    "审稿",
    "定稿"
  ],
  "nav": "paper",
  "theme": "mint",
  "i": 17,
  "fields": [
    "SKU",
    "商品标题",
    "待审文案",
    "规格资料"
  ],
  "types": [
    "s",
    "s",
    "t",
    "t"
  ],
  "sample": [
    [
      "BH-16",
      "Daypack",
      "Waterproof fabric. 30 day warranty.",
      "Waterproof fabric. 15 day warranty."
    ],
    [
      "HB-38",
      "Weekender",
      "Leather handle. Cotton lining.",
      "Leather handle. Cotton lining."
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;