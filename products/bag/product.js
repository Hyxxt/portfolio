'use strict';
const Product={
  "code": "bag",
  "brand": "Bag Doctor",
  "title": "机器人日志",
  "home": "诊断记录",
  "unit": "诊断",
  "steps": [
    "待定位",
    "复测",
    "验收"
  ],
  "nav": "top",
  "theme": "carbon",
  "i": 3,
  "fields": [
    "设备号",
    "话题",
    "时间戳序列",
    "间隔阈值"
  ],
  "types": [
    "s",
    "s",
    "t",
    "n"
  ],
  "sample": [
    [
      "AM-03",
      "scan",
      "0 0.2 0.5 1.2 1.4",
      "0.4"
    ],
    [
      "AM-05",
      "odom",
      "0 0.2 0.4 0.6",
      "0.3"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;