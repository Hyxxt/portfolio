'use strict';
const Product={
  "code": "leads",
  "brand": "Portside",
  "title": "海外销售",
  "home": "海外询盘",
  "unit": "询盘",
  "steps": [
    "新询盘",
    "已沟通",
    "报价",
    "转订单"
  ],
  "nav": "top",
  "theme": "cream",
  "i": 35,
  "fields": [
    "询盘号",
    "客户邮箱",
    "区域",
    "原始询盘"
  ],
  "types": [
    "s",
    "e",
    "s",
    "t"
  ],
  "sample": [
    [
      "RF-31",
      "order@example.com",
      "欧洲",
      "Need 3500 pcs FOB Ningbo by June"
    ],
    [
      "RF-32",
      "buyer@example.org",
      "美洲",
      "Please quote 900 units CIF Lima"
    ],
    [
      "RF-33",
      "order@example.com",
      "欧洲",
      "Need a new sample"
    ],
    [
      "RF-34",
      "vip@example.net",
      "亚太",
      "采购 2100 件 DDP 上海"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;