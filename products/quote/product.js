'use strict';
const Product={
  "code": "quote",
  "brand": "Quill",
  "title": "商务报价",
  "home": "报价编辑室",
  "unit": "报价单",
  "steps": [
    "草拟",
    "核价",
    "批准",
    "已交付"
  ],
  "nav": "paper",
  "theme": "ivory",
  "i": 6,
  "fields": [
    "客户",
    "币种",
    "商品明细",
    "税率",
    "有效期"
  ],
  "types": [
    "s",
    "CNY+USD+EUR",
    "t",
    "p",
    "d"
  ],
  "sample": [
    [
      "启禾设计",
      "CNY",
      "灯架 30 件 128.5\n接头 100 个 2",
      "13",
      "2027-01-15"
    ],
    [
      "泊岸家居",
      "CNY",
      "灯罩 40 个 48\n顶盖 20 个 16",
      "6",
      "2027-02-03"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;