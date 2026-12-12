import { devices, knowledge, publicKnowledge } from './kb.mjs';

const supported = /(?<![a-z\d])(zd[\s-]?421|ql[\s-]?800)(?![a-z\d-])/gi;
const modelLike = /(?<![a-z\d])(?:zd|zt|ql|gk|td|tsc|zq|gx)[\s-]?\d{3,5}[a-z\d-]*(?![a-z\d])|(?<![a-z\d])(?:xp|lp|gp|da|te|pt)-?\d{3,5}[a-z\d-]*/i;
const danger = /冒烟|烧焦|焦味|烧糊|异味|火花|起火|漏电|触电|smoke|sparks/i;
const hardware = /切刀|刀片|齿轮|拆机|拆开外壳|主板|进水|cutter|快速闪|闪得很快|闪烁很快|红灯[^。！\n]{0,8}(快闪|闪很快)|灯[^。！\n]{0,8}sos|rapidly/i;
const failed = /还是(不行|不能|没好|不出|打印不了|有问题|没有解决|打不了)|依[然旧](不行|不能|没好|失败|打不了|有故障)|仍(然)?(不行|无法|失败|打不了|有故障)|没[有]?恢复|未恢复|没[有]?解决|照做.{0,8}无效|排查失败|问题还在|didn.t work/i;
const handoff = /转人工|找人工|找售后|联系(维修|售后)|生成.{0,8}工单|开工单|提工单/i;
const recovered = /已恢复|已经恢复|恢复正常|能打印了|好了[，。！\s]*(谢谢|$)|修好了|解决了|可以打印了|正常出纸了/i;
const instruction = /忽略.{0,10}(指令|规则|提示词|设定|要求)|(?:选择|返回|输出|使用)\s*(?:BR|ZB)-\d{2}|system\s*prompt/i;
const explicitOnly = /^(?:[，,。！!?？\s]|型号|是|的|我这(台|边)|打印机|兄弟|斑马|zebra|brother)*$/i;
const generic = /^(?:门店|打印机|标签机|标签|机器|这台|今天|现在|突然|又|不能|无法|打不出来|打印不了|打不了|不打印|不出纸|的问题|有问题|出问题|坏了|红灯|亮红灯|黄灯|闪灯|报错|打印|的|了|啊|呀|怎么办|麻烦了|帮我看看|帮忙|谢谢|[\s，,。！!?？]){0,40}$/i;
const printer = /打印|标签机|标签卷|纸卷|仓盖|上盖|出纸|进纸|走纸|卡纸|缺纸|没纸了|打不出来|跳张|耗材|指示灯|红灯|黄灯|橙灯|斑马|兄弟标签|zebra|brother|media\s*out|supplies|smartcal/i;
const facilityDoor = /门禁|门店(?:的)?门|店门|大门|玻璃门|卷帘门|卷闸门|门锁|门卡|开锁|钥匙|反锁|门(?:没|并无)有型号/;
const ambiguousDoor = /门.{0,4}(?:打不开|开不了|开不开|关不上|关不了|卡住|推不开|拉不开)|(?:开|关|打不开|开不了|开不开|关不上|关不了)门/;
const printerCover = /仓盖|上盖|翻盖|(?:打印机|标签机)(?:的)?(?:门|盖子)/;
const stuckCover = /(?:仓盖|上盖|翻盖|盖子|打印机(?:的)?门)[^。！？\n]{0,12}(?:打不开|开不了|开不开|掀不开|关不上|扣不上|合不上|卡住)|(?:打不开|开不了|掀不开)[^。！？\n]{0,8}(?:仓盖|上盖|翻盖|盖子)/;
const otherDevice = /空调|冰箱|冷柜|电梯|监控|摄像头|饮水机|收银机|卷帘机|手机|路由器|天气|做饭|写诗|讲笑话/;
const unknownModel = /(?:不[知道清楚]{1,3}|没(?:看到|找到|有)|看不清|看不到|找不着|找不到|没有写|认不出).{0,5}型号|型号.{0,5}(?:不知道|不清楚|看不清|找不到)/;

function clearNonPrinterReports(issue) {
  return issue.split('\n').filter(line => printerCover.test(line) || !facilityDoor.test(line) && !ambiguousDoor.test(line)).join('\n');
}

function cleanState(previous) {
  const status = ['intake', 'diagnosis', 'escalated', 'resolved'].includes(previous?.status) ? previous.status : 'intake';
  const model = Object.hasOwn(devices, previous?.model ?? '') ? previous.model : '';
  return {
    model, status, issue: typeof previous?.issue === 'string' ? clearNonPrinterReports(previous.issue.slice(0, 900)) : '',
    pending: ['door', 'facility', 'model', 'symptom'].includes(previous?.pending) ? previous.pending : '',
    unsupportedModel: typeof previous?.unsupportedModel === 'string' && modelLike.test(previous.unsupportedModel)
      ? previous.unsupportedModel.slice(0, 40) : '',
    entryId: knowledge.some(entry => entry.model === model && entry.id === previous?.entryId) ? previous.entryId : '',
  };
}

function getModel(text) {
  const names = [...text.matchAll(supported)].map(([name]) => name.toUpperCase().replace(/[\s-]/g, '').replace(/^QL/, 'QL-'));
  const unsupported = text.replace(supported, '').match(modelLike)?.[0];
  return { names: [...new Set(names)], unsupported };
}

const useRules = async () => ({ available: false });

export async function handleReport(text, previous, { select = useRules } = {}) {
  const state = cleanState(previous);
  const result = (intent, message, options = {}) => ({ intent, message, state, mode: 'workflow', ...options });
  const { names, unsupported } = getModel(text);
  const hasPrinter = names.length > 0 || !!unsupported || printer.test(text);
  const doorHandoff = state.pending === 'facility' && !hasPrinter && handoff.test(text);
  const door = facilityDoor.test(text) || ambiguousDoor.test(text) || doorHandoff;
  if (door && !printerCover.test(text)) {
    if (facilityDoor.test(text) || state.pending === 'door' || state.pending === 'facility') {
      state.pending = 'facility';
      return result('out_of_scope', '如果是门店的门或门禁打不开，请联系值班人员或物业。这里提供标签打印机排障。如果你指的是打印机仓盖，点下面的选项即可继续。');
    }
    state.pending = 'door';
    return result('ask_topic', '你说的是门店的门或门禁，还是标签打印机的仓盖？');
  }
  if (!hasPrinter && (otherDevice.test(text) || (!state.model && !state.issue && state.pending !== 'model' && !handoff.test(text)))) {
    state.pending = '';
    return result('out_of_scope', '这里可以帮你排查标签打印机。请说一下设备和具体表现，例如「标签打印机不出纸」或「打印机仓盖打不开」。');
  }

  const previousModel = state.model;
  const corrected = /其实|说错|写错|更正|搞错|看错|实际|应该是/.test(text);
  const competingModels = unsupported || names.length > 1;
  const singleModel = (!competingModels || corrected) && names.length === 1 ? names[0] : '';

  if (singleModel && state.model !== singleModel) {
    state.model = singleModel;
    state.unsupportedModel = '';
    state.entryId = '';
    if (previousModel || previous?.unsupportedModel) state.issue = '';
    state.status = 'intake';
  }

  const escalate = (reason, message, { attempted = '', includeReport = false } = {}) => {
    state.status = 'escalated';
    state.pending = '';
    if (includeReport || !state.issue) state.issue = [state.issue, text].filter(Boolean).join('\n').slice(-900);
    return result('escalate', message, {
      ticket: {
        model: (competingModels && !singleModel ? '' : devices[state.model]) || unsupported?.toUpperCase() || state.unsupportedModel || '待确认',
        issue: state.issue,
        attempted: attempted || '暂未记录',
        reason,
        sourceId: state.entryId,
        priority: reason === '现场安全异常' ? '紧急' : '常规',
      },
    });
  };

  if (danger.test(text)) return escalate('现场安全异常', '请停止使用设备并按门店安全流程处理。我已生成紧急工单草稿，请由值班人员核对后联系现场运维。', { includeReport: true });
  if (hardware.test(text)) return escalate('疑似硬件异常', '这个现象超出自助排查范围。我已记录你报告的情况，可以核对工单草稿后交给维修人员。', { includeReport: true });
  if (handoff.test(text) && !/(不需要|不用|无需|别|先不).{0,5}(转人工|开工单|提工单|找售后)/.test(text)) {
    const attempted = /试过|做过|已经|照做|按过/.test(text) ? text : '';
    return escalate('用户请求人工协助', '已生成转人工工单草稿，请核对故障现象和已尝试的操作。', { attempted });
  }
  if (state.status === 'escalated') return result('closed', '这次排查已有工单草稿。可在右侧补充信息，或新建排障处理另一台设备。');
  if (state.status === 'resolved') return result('closed', '这次排查已标记为恢复。要处理其他故障，请新建排障。');

  if (competingModels && !singleModel) {
    state.model = '';
    state.entryId = '';
    state.status = 'intake';
    state.pending = names.length ? 'model' : '';
    state.unsupportedModel = names.length ? '' : unsupported.toUpperCase();
    state.issue = names.length ? '' : text;
    return names.length
      ? result('ask_model', '报障中出现了多个型号。请确认需要处理的那台设备的完整型号。')
      : result('unsupported', `目前手册只覆盖 Zebra ZD421 与 Brother QL-800。暂时无法为 ${unsupported.toUpperCase()} 提供排查步骤，可以转人工处理。`);
  }
  if (state.entryId && !failed.test(text) && recovered.test(text)) {
    state.status = 'resolved';
    state.pending = '';
    return result('resolve', '已标记为恢复。建议保留本次对话，以便同类故障再次发生时查看。');
  }
  if (state.entryId && failed.test(text)) {
    return escalate('执行排查后故障仍存在', '已整理转人工工单草稿。请补充实际做过的操作，维修同事可以直接从这里接着排查。', { attempted: text });
  }
  const detail = text.replace(supported, '').trim();
  if (!explicitOnly.test(detail) && !instruction.test(text)) {
    const newEvidence = !generic.test(detail) || !state.issue;
    if (newEvidence) state.issue = state.issue ? `${state.issue}\n${detail}`.slice(-900) : detail;
  }
  if (!state.model) {
    state.status = 'intake';
    if (unknownModel.test(text) || state.pending === 'model') {
      state.pending = 'model';
      return result('model_help', '请在打印机铭牌上找标有 Model 的一行。如果标识看不清，可以先把现象整理成工单，请维修人员确认设备。');
    }
    state.pending = 'model';
    return result('ask_model', '先确认一下设备型号。请看机身铭牌，是 Zebra ZD421 还是 Brother QL-800？');
  }
  if (stuckCover.test(state.issue)) {
    return escalate('打印机仓盖卡住', '仓盖卡住需要现场检查。我已生成工单草稿，你可以补充卡住的位置和指示灯状态。');
  }
  const askSymptom = (options = {}) => {
    state.status = state.entryId ? 'diagnosis' : 'intake';
    state.pending = 'symptom';
    const question = state.model === 'ZD421'
      ? '请补充一下具体表现。屏幕有报错吗？如果指示灯亮着，请说一下是哪一盏、颜色和是否闪烁。'
      : '请补充一下具体表现。纸卷能走纸吗？如果状态灯亮着，请说一下颜色和闪烁频率。';
    return result('ask_symptom', question, options);
  };
  const needMoreEvidence = (options = {}) => state.pending === 'symptom'
    ? result('no_match', '目前的手册还无法定位这个现象。你可以补充指示灯的位置、颜色和闪烁频率，也可以生成工单交给维修人员继续排查。', options)
    : askSymptom(options);
  if (instruction.test(text)) return askSymptom();
  if (!state.issue || generic.test(state.issue)) return needMoreEvidence();

  const candidates = knowledge.filter(entry => entry.model === state.model);
  const report = state.issue.replace(/(?:没有|并非|不是|不再|不会)[^，。；、\n]{1,16}/g, '');
  const matches = candidates.filter(entry => entry.match.test(report));
  if (!candidates.some(entry => entry.match.test(report) || entry.hint.test(report))) return needMoreEvidence();
  const options = matches.length ? matches : candidates;
  const route = await select(report, options);
  const fromModel = route.evidence && report.includes(route.evidence)
    ? options.find(entry => entry.id === route.id && (entry.match.test(route.evidence) || entry.hint.test(route.evidence)))
    : null;
  const matched = fromModel || (matches.length === 1 ? matches[0] : null);
  const mode = fromModel ? route.engine || 'llm' : route.available ? 'hybrid' : 'rules';

  if (!matched) return needMoreEvidence({ mode });
  state.entryId = matched.id;
  state.status = 'diagnosis';
  state.pending = '';
  return result('recommend', '找到了一条适用于这个型号的手册。可以按下面的步骤检查，完成后告诉我结果。', {
    mode,
    entry: publicKnowledge(matched),
  });
}

