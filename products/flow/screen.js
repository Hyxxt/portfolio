'use strict';
function screenFor(rows){return stack(callout('询价消息自动核算','规则提取数量和单位，只有匹配唯一价格的项目计入报价。',primary('解析新消息',()=>edit(null,['','','拉链 米 2.35\n纽扣 个 0.4']))),invoice(rows,true))}
boot();