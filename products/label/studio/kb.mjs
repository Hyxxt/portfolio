const zebra = 'https://docs.zebra.com/us/en/printers/desktop/zd421-and-zd621-desktop-printers-user-guide/';
const indicators = `${zebra}c-zd620-420-controls-and-indicators/r-zd421-zd621-ug-standard-interface-controls.html`;
const calibration = `${zebra}c-zd620-420-setup/c-zd421-zd621-ug-smartcal-media-calibration.html`;
const brotherRoll = 'https://help.brother-usa.com/app/answers/detail/a_id/143714/';
const brotherLights = 'https://www.brother-usa.com/-/media/brother/product-catalog-media/documents/2022/07/19/06/25/ql800_useng_qsg_d00l7s001.pdf';

export const devices = {
  ZD421: 'Zebra ZD421',
  'QL-800': 'Brother QL-800',
};

export const knowledge = [
  {
    id: 'ZB-01', model: 'ZD421', title: '缺纸 / 标签耗材用尽', category: '耗材',
    match: /缺纸|没纸了|无纸|纸用完|标签(用完|耗尽)|耗材(灯红色常亮|灯常亮红色|用尽)|media\s*out|supplies[^。！\n]{0,12}(红色常亮|常亮红色)/i,
    hint: /(?:标签|纸卷|耗材)(?:被用光|见底|一张也不剩)/,
    description: '打印耗材用尽，或 SUPPLIES（耗材）灯持续亮红色。与红灯闪烁区分。',
    steps: [
      '查看标签卷是否还有标签，并确认红色常亮的是 SUPPLIES（耗材）灯。',
      '如纸卷已用完，装入同规格标签卷并盖好上盖。',
      '按一次 FEED 送出一张标签，再测试打印。',
    ],
    source: 'Zebra · 控制面板与指示灯', url: indicators,
  },
  {
    id: 'ZB-02', model: 'ZD421', title: '换纸后跳张 / 走纸异常', category: '校准',
    match: /跳[张标]|隔(?:一|两|几)张|校准|连续吐(?:纸|标签)|换(?:纸|卷|标签)[^。！\n]{0,10}(?:一直|走纸|连出|空白)|(?:每打|每印|打一张)[^。！\n]{0,12}(?:空一张|空两张|接着[^。！\n]{0,6}空白)|标签[^。！\n]{0,12}(?:一连出来|往前窜)[^。！\n]{0,6}张|smartcal/i,
    hint: /(?:跨过|越过|跳过|漏过|漏掉|空过)[^。！\n]{0,10}(张|枚|贴纸|标签)|标签[^。！\n]{0,8}(对不齐|印错位)/,
    description: '换不同规格标签后跳张、连送多张或标签定位不准，需要校准介质。',
    steps: [
      '确认标签卷已正确装好、上盖已合好，等待 STATUS 灯持续亮绿。',
      '同时按住 PAUSE 和 CANCEL 约两秒后松开，等待打印机完成送纸测量。',
      'STATUS 灯恢复常亮绿后，试打一张标签，确认位置和走纸正常。',
    ],
    source: 'Zebra · SmartCal 介质校准', url: calibration,
  },
  {
    id: 'ZB-03', model: 'ZD421', title: '暂停状态 / PAUSE 黄灯', category: '状态',
    match: /暂停|pause[^。！\n]{0,12}(黄|琥珀|亮)|显示\s*paused/i,
    hint: /打印任务[^。！\n]{0,8}挂起/,
    description: '打印机显示暂停，或标有 PAUSE 的指示灯呈黄色。',
    steps: [
      '确认亮黄灯的是 PAUSE（暂停）指示灯。',
      '按一下 PAUSE 键恢复运行，观察队列里的任务是否继续。',
      '若队列为空，试打一张标签并确认成功出纸。',
    ],
    source: 'Zebra · 控制面板与指示灯', url: indicators,
  },
  {
    id: 'BR-01', model: 'QL-800', title: '标签卷走纸失败 / 红灯每秒闪', category: '耗材',
    match: /走纸|进纸|卡纸|(?:标签卷|纸卷|卷纸)[^。！\n]{0,5}(不走|进不去|用完|耗尽)|红灯[^。！\n]{0,8}(每秒|一秒|1秒|慢闪)|缺纸|没纸了|roll paper/i,
    hint: /(?:标签|纸卷)[^。！\n]{0,10}(塞不进|卷不进去|到头了)/,
    description: '纸卷走纸失败，或状态红灯约每秒闪一次，可能和纸卷用尽、送纸或开盖有关。',
    steps: [
      '关机后打开标签卷仓，确认 DK 标签卷未用尽。',
      '将纸卷重新装入导槽，把标签前端穿过出纸口至定位标记，然后关好仓盖。',
      '重新开机，等状态灯变绿后试打一张。',
    ],
    source: 'Brother · 纸卷无法进纸', url: brotherRoll,
    related: { source: 'Brother · QL-800 快速设置指南（指示灯）', url: brotherLights },
  },
  {
    id: 'BR-02', model: 'QL-800', title: '标签卷仓盖未闭 / 橙灯常亮', category: '状态',
    match: /橙灯(?:常亮|一直亮|亮着不闪)|橙色(?:常亮|一直亮)|仓盖(?:没关|未关|打开|合不严|合不到位)|盖子(?:没关|合不严)/i,
    hint: /(?:上盖|仓盖)(?:没合|未合|敞开)/,
    description: '正常工作场景下状态灯持续亮橙，或报告标签卷仓盖未关好。',
    steps: [
      '将 DK 标签卷仓盖关紧，观察状态灯是否恢复绿色。',
      '状态恢复后试打一张标签。',
    ],
    source: 'Brother · QL-800 快速设置指南（指示灯）', url: brotherLights,
  },
];

export function publicKnowledge(entry) {
  const { match, hint, ...data } = entry;
  return data;
}
