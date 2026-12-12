'use strict';
const Product={
  "code": "crm",
  "brand": "Gathering",
  "title": "客户运营",
  "home": "回访计划",
  "unit": "客户",
  "steps": [
    "待联系",
    "已联系",
    "待跟进",
    "已完成"
  ],
  "nav": "side",
  "theme": "mint",
  "i": 20,
  "fields": [
    "客户",
    "累计消费",
    "订单数",
    "最后下单",
    "跟进周期"
  ],
  "types": [
    "s",
    "n",
    "i",
    "d",
    "i"
  ],
  "sample": [
    [
      "林女士",
      "3680",
      "7",
      "2026-08-17",
      "60"
    ],
    [
      "张先生",
      "980",
      "1",
      "2026-12-08",
      "60"
    ],
    [
      "李女士",
      "5100",
      "4",
      "2026-09-01",
      "45"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;