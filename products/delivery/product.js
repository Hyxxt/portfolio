'use strict';
const Product={
  "code": "delivery",
  "brand": "Orbit",
  "title": "研发协作",
  "home": "迭代看板",
  "unit": "任务",
  "steps": [
    "待排期",
    "开发中",
    "验收",
    "完成"
  ],
  "nav": "rail",
  "theme": "carbon",
  "i": 21,
  "fields": [
    "任务",
    "优先级",
    "负责人",
    "截止日期",
    "依赖任务"
  ],
  "types": [
    "s",
    "紧急+高+常规",
    "s",
    "d",
    "s"
  ],
  "sample": [
    [
      "订单字段设计",
      "高",
      "沈逸",
      "2027-01-10",
      "无"
    ],
    [
      "上传 API",
      "紧急",
      "方晴",
      "2027-01-13",
      "订单字段设计"
    ],
    [
      "异常回归",
      "常规",
      "林北",
      "2027-01-14",
      "上传 API"
    ],
    [
      "文案审校",
      "高",
      "丁然",
      "2027-01-09",
      "无"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;