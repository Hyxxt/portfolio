'use strict';
const Product={
  "code": "travel",
  "brand": "山河行",
  "title": "行程规划",
  "home": "目的地",
  "unit": "行程",
  "steps": [
    "计划",
    "预订",
    "出行",
    "完成"
  ],
  "nav": "top",
  "theme": "cream",
  "i": 15,
  "fields": [
    "城市",
    "人数",
    "天数",
    "房间每晚",
    "人均往返",
    "每日人均"
  ],
  "types": [
    "s",
    "i",
    "i",
    "n",
    "n",
    "n"
  ],
  "sample": [
    [
      "北京",
      "3",
      "4",
      "380",
      "680",
      "160"
    ],
    [
      "成都",
      "2",
      "5",
      "320",
      "850",
      "180"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;