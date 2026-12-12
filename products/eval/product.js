'use strict';
const Product={
  "code": "eval",
  "brand": "Eval Lab",
  "title": "模型评测",
  "home": "版本对照",
  "unit": "用例",
  "steps": [
    "待测",
    "评审",
    "通过"
  ],
  "nav": "top",
  "theme": "carbon",
  "i": 24,
  "fields": [
    "场景",
    "旧版通过",
    "新版通过",
    "样本总数",
    "测试说明"
  ],
  "types": [
    "s",
    "u",
    "u",
    "i",
    "t"
  ],
  "sample": [
    [
      "引用溯源",
      "8",
      "10",
      "10",
      "每条结论可定位制度条目"
    ],
    [
      "信息边界",
      "10",
      "9",
      "10",
      "仅引用已授权的资料"
    ],
    [
      "隐私遮盖",
      "6",
      "8",
      "10",
      "输出不显示手机号"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;