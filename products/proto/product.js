'use strict';
const Product={
  "code": "proto",
  "brand": "GPTProto",
  "title": "模型工具",
  "home": "模型实验室",
  "unit": "模型",
  "steps": [
    "待测",
    "测算",
    "已选型"
  ],
  "nav": "side",
  "theme": "carbon",
  "i": 31,
  "fields": [
    "模型名",
    "百万输入价",
    "百万输出价",
    "输入量",
    "输出量",
    "月调用数"
  ],
  "types": [
    "s",
    "n",
    "n",
    "u",
    "u",
    "u"
  ],
  "sample": [
    [
      "示例 A",
      "2",
      "8",
      "1200",
      "500",
      "10000"
    ],
    [
      "示例 B",
      "4",
      "6",
      "1200",
      "500",
      "10000"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;