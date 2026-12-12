'use strict';
const Product={
  "code": "flux",
  "brand": "FluxOps",
  "title": "双表核对",
  "home": "差异单",
  "unit": "差异",
  "steps": [
    "发现",
    "核实",
    "结案"
  ],
  "nav": "top",
  "theme": "paper",
  "i": 26,
  "fields": [
    "订单号",
    "账面金额",
    "实际金额",
    "容差"
  ],
  "types": [
    "s",
    "n",
    "n",
    "n"
  ],
  "sample": [
    [
      "Q001",
      "88",
      "86",
      "0.01"
    ],
    [
      "Q002",
      "128",
      "128",
      "0.01"
    ]
  ],
  "context": ""
};
if(typeof module!=='undefined')module.exports=Product;