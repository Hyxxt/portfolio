'use strict';
const Product={
  "code": "cash",
  "brand": "Settle",
  "title": "财务共享",
  "home": "回款核销",
  "unit": "流水",
  "steps": [
    "待匹配",
    "复核",
    "核销"
  ],
  "nav": "paper",
  "theme": "mint",
  "i": 37,
  "fields": [
    "流水号",
    "发票",
    "币种",
    "应收",
    "本次到账"
  ],
  "types": [
    "s",
    "s",
    "s",
    "n",
    "n"
  ],
  "sample": [
    [
      "TX-01",
      "INV-21",
      "CNY",
      "2800",
      "800"
    ],
    [
      "TX-02",
      "INV-21",
      "CNY",
      "2800",
      "2000"
    ],
    [
      "TX-03",
      "INV-22",
      "USD",
      "560",
      "320"
    ],
    [
      "TX-04",
      "INV-23",
      "CNY",
      "900",
      "920"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;