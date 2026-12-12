'use strict';
const Product={
  "code": "parcel",
  "brand": "ParcelPilot",
  "title": "发货检查",
  "home": "异常处理",
  "unit": "运单",
  "steps": [
    "待核查",
    "已更正",
    "放行"
  ],
  "nav": "side",
  "theme": "sage",
  "i": 27,
  "fields": [
    "订单",
    "运单",
    "数量"
  ],
  "types": [
    "s",
    "s",
    "i"
  ],
  "sample": [
    [
      "A-01",
      "YT101",
      "1"
    ],
    [
      "A-02",
      "YT102",
      "2"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;