'use strict';
const Product={
  "code": "desk",
  "brand": "Trace",
  "title": "制度与服务",
  "home": "工单收件箱",
  "unit": "工单",
  "steps": [
    "待派",
    "受理",
    "已答复",
    "已确认"
  ],
  "nav": "side",
  "theme": "lilac",
  "i": 34,
  "fields": [
    "工单号",
    "问题"
  ],
  "types": [
    "s",
    "t"
  ],
  "sample": [
    [
      "T-101",
      "出差住宿发票丢了需要什么材料"
    ],
    [
      "T-102",
      "公司电脑开不了机怎么报修"
    ],
    [
      "T-103",
      "员工停车费怎么退"
    ],
    [
      "T-104",
      "客户发来的合同由谁审核"
    ]
  ],
  "context": "财务部｜出差住宿发票丢失，提交付款凭证及遗失说明，由财务复核。\n信息部｜公司电脑无法开机时，请在报修单注明资产编号和联系方式。\n法务部｜客户合同需由业务负责人提交法务审核，附合同原件及履约说明。\n人事部｜年假申请应先提交直属主管确认。"
};
if(typeof module!=='undefined')module.exports=Product;