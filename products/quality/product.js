'use strict';
const Product={
  "code": "quality",
  "brand": "Lotline",
  "title": "来料质量",
  "home": "抽检中心",
  "unit": "批次",
  "steps": [
    "初检",
    "隔离",
    "复验",
    "签核"
  ],
  "nav": "rail",
  "theme": "graphite",
  "i": 33,
  "fields": [
    "批号",
    "供应商",
    "抽样数",
    "不良数",
    "严重缺陷",
    "允许不良数",
    "复验结果",
    "责任人"
  ],
  "types": [
    "s",
    "s",
    "i",
    "u",
    "u",
    "u",
    "未复验+通过+不通过",
    "s"
  ],
  "sample": [
    [
      "B-208",
      "宏森",
      "80",
      "5",
      "0",
      "2",
      "未复验",
      "周工"
    ],
    [
      "B-209",
      "宏森",
      "120",
      "1",
      "1",
      "3",
      "不通过",
      "李工"
    ],
    [
      "B-210",
      "达润",
      "100",
      "0",
      "0",
      "2",
      "未复验",
      "林工"
    ],
    [
      "B-211",
      "新耀",
      "80",
      "4",
      "0",
      "2",
      "通过",
      "许工"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;