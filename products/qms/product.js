'use strict';
const Product={
  "code": "qms",
  "brand": "Forge QMS",
  "title": "质量管理",
  "home": "纠正措施",
  "unit": "异常单",
  "steps": [
    "隔离",
    "原因分析",
    "复验",
    "关闭"
  ],
  "nav": "rail",
  "theme": "graphite",
  "i": 28,
  "fields": [
    "异常编号",
    "供应商",
    "问题描述",
    "根因",
    "纠正措施",
    "截止日",
    "复验"
  ],
  "types": [
    "s",
    "s",
    "t",
    "t",
    "t",
    "d",
    "未复验+不通过+通过"
  ],
  "sample": [
    [
      "NC-82",
      "瑞禾",
      "包装开裂",
      "待查",
      "待定",
      "2026-12-10",
      "未复验"
    ],
    [
      "NC-84",
      "宏森",
      "色差",
      "批号混用",
      "分仓管理",
      "2027-01-09",
      "未复验"
    ],
    [
      "NC-87",
      "瀚南",
      "尺寸不足",
      "模具磨损",
      "更换模具",
      "2027-01-12",
      "通过"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;