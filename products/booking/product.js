'use strict';
const Product={
  "code": "booking",
  "brand": "轻颜",
  "title": "预约管理",
  "home": "店铺日历",
  "unit": "预约",
  "steps": [
    "待确认",
    "已预约",
    "服务中",
    "已完成"
  ],
  "nav": "top",
  "theme": "rose",
  "i": 23,
  "fields": [
    "客户",
    "员工",
    "日期",
    "开始时间",
    "时长分钟",
    "服务项目",
    "金额"
  ],
  "types": [
    "s",
    "s",
    "d",
    "h",
    "i",
    "s",
    "n"
  ],
  "sample": [
    [
      "顾女士",
      "小陈",
      "@today",
      "09:30",
      "60",
      "清洁护理",
      "198"
    ],
    [
      "柳女士",
      "小李",
      "@today",
      "10:00",
      "90",
      "深层补水",
      "329"
    ],
    [
      "周先生",
      "小陈",
      "@today",
      "14:00",
      "60",
      "舒缓护理",
      "258"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;