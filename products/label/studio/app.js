const iconShapes = {
  printer: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6zM18 12h.01"/>',
  message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-3.3A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8m-8 4h5"/>',
  book: '<path d="M12 5v15M3 4h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z"/>',
  chart: '<path d="M4 4v16h16M8 16v-3m5 3V9m5 7V6"/>',
  store: '<path d="M3 9l2-5h14l2 5v3a2 2 0 0 1-4 0 2 2 0 0 1-5 0 2 2 0 0 1-5 0 2 2 0 0 1-4 0zM5 14v6h14v-6M10 20v-4h4v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  spark: '<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3ZM20 3v4m-2-2h4"/>',
  send: '<path d="m3 3 18 9-18 9 3-9-3-9Zm3 9h15"/>',
  flow: '<path d="M4 3h5v5H4zM15 16h5v5h-5zM6.5 8v5.5a5 5 0 0 0 5 5H15M15 3h5v5h-5zM9 5.5h6"/>',
  ticket: '<path d="M4 4h16v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6zM12 8v1m0 3v1m0 3v1"/>',
  external: '<path d="M14 3h7v7m0-7-9 9m6 0v8H4V6h8"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconShapes[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });

const E = s => document.querySelector(s);
const hosted = document.documentElement.dataset.deployment === 'public' ? await import('./hosted.js') : null;
if (hosted) {
  E('.sidebar-footer div>span').textContent = '公开演示';
  E('[data-panel="evaluation"] .page-heading p').textContent = '本地 Qwen 开发评测。公网版使用浏览器语义模型，开发评测用于查看工作流迭代。';
}
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const modelNames = { ZD421: 'Zebra ZD421', 'QL-800': 'Brother QL-800' };
const modeNames = { llm: '本地模型匹配', semantic: '浏览器语义匹配', hybrid: '手册关键词匹配', rules: '手册规则匹配' };
const storeKey = 'labelcare-session-v1';
const intro = '你好，我可以协助排查 Zebra ZD421 和 Brother QL-800 标签打印机。可以先说说遇到的问题，也可以试试下方的示例。';
const conversation = E('#conversation');
const report = E('#report');
const quickActions = E('#quick-actions');
const formNote = E('#form-note');
const sendButton = E('.send');
let pending = false;
let activeView = 'chat';
let knowledge = [];
let selectedModel = '';
let evaluation = null;
let toastTimer;

function newSession() {
  return {
    id: `LC-${crypto.randomUUID().slice(0, 6).toUpperCase()}`, state: {}, ticket: null,
    messages: [{ role: 'agent', text: intro, time: Date.now() }],
  };
}

function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    if (saved?.id && Array.isArray(saved.messages) && saved.messages.length && saved.state) return saved;
  } catch { /* Storage can be unavailable in private sessions. */ }
  return newSession();
}

let session = loadSession();

function save() {
  try { localStorage.setItem(storeKey, JSON.stringify(session)); } catch { /* In-memory state still works. */ }
}

function toast(message) {
  const node = E('#toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 2100);
}

function sourceLinks(entry) {
  return [entry, entry.related].filter(Boolean).map(source =>
    `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.source)} ${icon('external')}</a>`).join('');
}

function sourceCard(entry, showTitle = true) {
  return `<section class="source-card">
    ${showTitle ? `<h3>${esc(entry.title)} <span class="pill">${esc(entry.id)}</span></h3>` : ''}
    <ol>${entry.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>${sourceLinks(entry)}
  </section>`;
}

function renderMessages() {
  conversation.innerHTML = session.messages.map(message => {
    const fromUser = message.role === 'user';
    const time = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(message.time);
    return `<article class="message${fromUser ? ' user' : ''}">
      <span class="message-avatar">${icon(fromUser ? 'user' : 'spark')}</span>
      <div class="message-main"><div class="message-caption"><strong>${fromUser ? '你' : '排障助手'}</strong><time>${time}</time>${modeNames[message.mode] ? `<span class="message-tag">${modeNames[message.mode]}</span>` : ''}</div>
      <div class="message-text">${esc(message.text)}</div>${message.entry ? sourceCard(message.entry) : ''}</div>
    </article>`;
  }).join('') + (pending ? `<div class="message typing"><span class="message-avatar">${icon('spark')}</span><div class="message-text">正在分析报障…</div></div>` : '');
  if (!E('[data-panel="chat"]').hidden) conversation.scrollTop = conversation.scrollHeight;
}

const handoffReport = '请转人工，生成工单草稿。';
function renderQuickActions() {
  const last = session.messages.at(-1);
  let actions = [];
  if (session.messages.length === 1) actions = [
    ['打印机打不出来', '门店的标签打印机打不出来了。'],
    ['换纸后跳张', 'Zebra ZD421 换了新标签后隔一张才印一次。'],
    ['QL-800 红灯闪', 'Brother QL-800 状态红灯每秒闪一次，纸卷进不去。'],
  ];
  if (last.intent === 'ask_model') actions = [['Zebra ZD421', 'Zebra ZD421'], ['Brother QL-800', 'Brother QL-800']];
  if (last.intent === 'model_help') actions = [['Zebra ZD421', 'Zebra ZD421'], ['Brother QL-800', 'Brother QL-800'], ['转人工', handoffReport]];
  if (last.intent === 'ask_topic') actions = [['门店的门或门禁', '门店的门或门禁'], ['打印机仓盖', '我说的是标签打印机的仓盖。']];
  if (last.intent === 'out_of_scope') actions = [['标签打印机不出纸', '标签打印机不出纸。'], ['打印机仓盖', '我说的是标签打印机的仓盖。']];
  if (last.intent === 'ask_symptom') actions = session.state.model === 'ZD421'
    ? [['耗材灯常亮红色', 'SUPPLIES 耗材灯常亮红色。'], ['PAUSE 黄灯', 'PAUSE 指示灯亮黄。'], ['转人工', handoffReport]]
    : [['红灯每秒闪一次', '红灯每秒闪一次，纸卷进不去。'], ['仓盖没关好', '橙灯常亮，仓盖没关好。'], ['转人工', handoffReport]];
  if (last.intent === 'recommend') actions = [['已恢复', '已恢复，可以打印了。'], ['试过，还是不行', '按上面的手册排查后还是不行。']];
  if (last.intent === 'unsupported' || last.intent === 'no_match') actions = [['转人工', handoffReport]];
  quickActions.innerHTML = actions.map(([title, prompt]) =>
    `<button type="button" class="quick" data-report="${esc(prompt)}" ${pending ? 'disabled' : ''}>${esc(title)}</button>`).join('');
}

function renderProgress() {
  const { status, model, unsupportedModel, issue, entryId } = session.state;
  const stages = [
    ['确认设备与现象', '收集型号和指示灯信息'],
    ['匹配手册并排查', '查看指引并反馈结果'],
    ['确认结果', status === 'resolved' ? '设备已恢复' : status === 'escalated' ? '已有转人工工单草稿' : '恢复运行或转人工'],
  ];
  const current = status === 'resolved' || status === 'escalated' ? 2 : status === 'diagnosis' ? 1 : 0;
  E('#progress-stepper').innerHTML = stages.map(([title, note], index) => {
    const done = (index < current && (index === 0 ? model && issue && entryId : entryId)) || (index === 2 && current === 2);
    return `<li class="${done ? 'done' : index === current ? 'current' : ''}" ${index === current ? 'aria-current="step"' : ''}><span class="step-count">${done ? '✓' : index + 1}</span><div><strong>${title}</strong><p>${note}</p></div></li>`;
  }).join('');
  const entries = [['设备型号', modelNames[model] || unsupportedModel || '待确认'], ['故障现象', issue || '待补充'], ['手册条目', entryId || '待匹配']];
  E('#case-details').innerHTML = entries.map(([label, value]) => `<div><span>${label}</span><strong title="${esc(value)}">${esc(value)}</strong></div>`).join('');
  E('#case-id').textContent = session.id;
}

function renderTicket() {
  const box = E('#ticket-card');
  const title = `<header class="section-heading"><span>${icon('ticket')}</span><h2>转人工工单</h2>`;
  const ticket = session.ticket;
  if (!ticket) {
    const confirmingScope = ['ask_topic', 'out_of_scope'].includes(session.messages.at(-1)?.intent);
    const canHandoff = !pending && !confirmingScope && session.state.status !== 'resolved';
    box.innerHTML = `${title}</header><div class="ticket-empty"><p>故障持续或需要现场协助时，生成草稿供维修人员接手。</p><button type="button" class="button" data-report="${handoffReport}" ${canHandoff ? '' : 'disabled'}>转人工</button></div>`;
    return;
  }
  box.innerHTML = `${title}<span class="priority ${ticket.priority === '紧急' ? 'urgent' : ''}">${esc(ticket.priority)} · 草稿</span></header>
    <p class="ticket-meta">${esc(ticket.model)}${ticket.sourceId ? ` · 手册 ${esc(ticket.sourceId)}` : ''}<br>草稿保存在此浏览器。</p>
    <form id="ticket-form">
      ${[['issue', '故障现象'], ['attempted', '已尝试的操作'], ['reason', '转人工原因']].map(([field, label]) => `<label>${label}<textarea name="${field}" maxlength="900" rows="1">${esc(ticket[field])}</textarea></label>`).join('')}
      <div class="ticket-bar"><button class="button primary" type="button" id="copy-ticket">复制工单</button><button class="button" type="button" id="download-ticket">下载文本</button></div><button class="button primary" type="button" id="send-to-team">带入派工表单 ↗</button>
    </form>`;
}

document.addEventListener('click',e=>{
  if(e.target.id!=='send-to-team'||!session.ticket)return;
  const f=new FormData(E('#ticket-form'));
  const seed=['',session.ticket.model||'',f.get('issue')||'',(f.get('attempted')||'')+'\n转人工原因 '+(f.get('reason')||'')];
  sessionStorage.setItem('label.handoff',JSON.stringify(seed));location.assign('../index.html#handoff');
});
function ticketText() {
  const ticket = session.ticket;
  return `LabelCare｜转人工工单草稿\n编号：${session.id}\n设备：${ticket.model}\n优先级：${ticket.priority}\n故障现象：${ticket.issue}\n已尝试：${ticket.attempted}\n转人工原因：${ticket.reason}\n手册条目：${ticket.sourceId || '无'}\n`;
}

function drawChat({ updateTicket = true } = {}) {
  renderMessages();
  renderQuickActions();
  renderProgress();
  if (updateTicket) renderTicket();
  sendButton.disabled = pending;
}

async function sendReport(text, state) {
  if (hosted) return hosted.runReport(text, state);
  const response = await fetch('/api/report', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text, state }),
    signal: AbortSignal.timeout(14000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

async function submit(text) {
  if (pending || activeView !== 'chat' || !text.trim()) return;
  const ownSession = session;
  pending = true;
  formNote.classList.remove('error');
  formNote.textContent = 'Enter 发送 · Shift + Enter 换行';
  report.value = '';
  fitComposer();
  session.messages.push({ role: 'user', text, time: Date.now() });
  drawChat({ updateTicket: !session.ticket });
  let refreshTicket = false;
  try {
    const result = await sendReport(text, session.state);
    if (session !== ownSession) return;
    if (session.state.model && result.state.model && session.state.model !== result.state.model && session.ticket) {
      session.ticket = null;
      refreshTicket = true;
    }
    session.state = result.state;
    if (result.ticket) {
      session.ticket = result.ticket;
      refreshTicket = true;
    }
    session.messages.push({ role: 'agent', text: result.message, time: Date.now(), mode: result.mode, intent: result.intent, entry: result.entry });
    save();
  } catch {
    if (session !== ownSession) return;
    session.messages.pop();
    report.value = text;
    fitComposer();
    formNote.classList.add('error');
    formNote.textContent = hosted ? '报障处理失败，请刷新页面后重试。' : '报障未发送成功。请检查本地服务后重试。';
  } finally {
    if (session === ownSession) {
      pending = false;
      drawChat({ updateTicket: refreshTicket || !session.ticket });
    }
  }
}

function fitComposer() {
  report.style.height = 'auto';
  report.style.height = `${Math.min(report.scrollHeight, 112)}px`;
}

E('#report-form').addEventListener('submit', e => { e.preventDefault(); void submit(report.value.trim()); });
report.addEventListener('input', fitComposer);
report.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault();
    E('#report-form').requestSubmit();
  }
});
E('#new-session').addEventListener('click', () => {
  session = newSession();
  pending = false;
  report.value = '';
  fitComposer();
  formNote.classList.remove('error');
  formNote.textContent = 'Enter 发送 · Shift + Enter 换行';
  save();
  drawChat();
  report.focus();
});

document.addEventListener('click', async e => {
  const quick = e.target.closest('[data-report]');
  if (quick) return void submit(quick.dataset.report);
  if (!session.ticket) return;
  if (e.target.closest('#copy-ticket')) {
    try {
      await navigator.clipboard.writeText(ticketText());
      toast('工单草稿已复制');
    } catch { toast('剪贴板不可用，可下载文本'); }
  }
  if (e.target.closest('#download-ticket')) {
    const url = URL.createObjectURL(new Blob([`\uFEFF${ticketText()}`], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${session.id}-工单草稿.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
});

E('#ticket-card').addEventListener('input', e => {
  const field = e.target.name;
  if (!session.ticket || !['issue', 'attempted', 'reason'].includes(field)) return;
  session.ticket[field] = e.target.value;
  save();
});

function renderKnowledge() {
  const options = [['', '全部型号'], ...Object.entries(modelNames)];
  E('#knowledge-filters').innerHTML = options.map(([value, title]) => `<button class="filter ${selectedModel === value ? 'active' : ''}" aria-pressed="${selectedModel === value}" data-model="${value}">${title}</button>`).join('');
  const search = E('#kb-search').value.trim().toLowerCase();
  const filtered = knowledge.filter(entry => (!selectedModel || entry.model === selectedModel) &&
    `${entry.id} ${entry.title} ${entry.model} ${modelNames[entry.model]} ${entry.description} ${entry.category}`.toLowerCase().includes(search));
  E('#knowledge-list').innerHTML = filtered.map(entry => `<details class="card knowledge-card">
    <summary><span class="kb-title">${esc(entry.title)}</span><span class="pill">${esc(entry.id)}</span><span class="pill">${modelNames[entry.model]}</span></summary>
    <p>${esc(entry.description)}</p>${sourceCard(entry, false)}</details>`).join('') || '<p class="card empty">没有找到相符的手册条目。</p>';
}

E('#knowledge-filters').addEventListener('click', e => {
  const button = e.target.closest('[data-model]');
  if (!button) return;
  selectedModel = button.dataset.model;
  renderKnowledge();
  E(`[data-model="${selectedModel}"]`).focus();
});
E('#kb-search').addEventListener('input', renderKnowledge);

const evalNames = { recommend: '推荐手册', clarify: '笼统澄清', ask_model: '询问型号', ask_symptom: '追问现象', escalate: '生成工单', unsupported: '型号超范围', resolve: '确认恢复' };
function formatOutcome(outcome) {
  return `${evalNames[outcome.intent] ?? outcome.intent}${outcome.source ? ` · ${outcome.source}` : ''}`;
}

function renderEvaluation() {
  if (!evaluation) return;
  const { rows, scores, model } = evaluation;
  const cards = [['V1 · 单轮检索', `${scores.v1}/${rows.length}`, '全部手册候选，单轮 Prompt'], ['V2 · 当前工作流', `${scores.v2}/${rows.length}`, '多轮状态、型号过滤、转人工规则'], ['通过数变化', `${scores.v2 - scores.v1 >= 0 ? '+' : ''}${scores.v2 - scores.v1}`, '同一批用例的净变化']];
  E('#evaluation-results').innerHTML = `<div class="score-grid">${cards.map(([name, score, note]) => `<section class="card score-card"><h2>${name}</h2><strong>${score}</strong><p>${note}</p></section>`).join('')}</div>
    <div class="card eval-table"><table><caption>用例与实际结果</caption><thead><tr><th>编号</th><th>报障输入</th><th>验收预期</th><th>V1 实际</th><th>V2 实际</th></tr></thead>
    <tbody>${rows.map(row => `<tr><th scope="row">${esc(row.id)}</th><td>${row.turns.map(esc).join('<br>↳ ')}</td><td>${esc(formatOutcome(row.expected))}</td>
    ${['v1', 'v2'].map(version => `<td class="${row[version].pass ? 'pass' : 'fail'}">${row[version].pass ? '✓' : '✗'} ${esc(formatOutcome(row[version]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="eval-note">模型 ${esc(model)}。V2 有 ${esc(scores.llmSelections)} 次手册匹配由本地模型确认。每条模拟用例按最终操作和引用评分，转人工样本另核对记录字段。</p>`;
}

async function getData(path) {
  if (hosted && path === '/api/knowledge') return hosted.getKnowledge();
  if (hosted && path === '/api/evaluation') path = './eval-results.json';
  const response = await fetch(path);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function activate(next) {
  activeView = next;
  document.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== next; });
  document.querySelectorAll('[data-view]').forEach(button => {
    const selected = button.dataset.view === next;
    button.classList.toggle('active', selected);
    if (selected) {
      button.setAttribute('aria-current', 'page');
      E('#page-name').textContent = button.textContent.trim();
    } else button.removeAttribute('aria-current');
  });
  if (next === 'chat') return renderMessages();
  if (next === 'knowledge') {
    if (knowledge.length) return renderKnowledge();
    E('#knowledge-list').innerHTML = '<p class="card empty">正在读取手册…</p>';
    try {
      knowledge = (await getData('/api/knowledge')).entries;
      renderKnowledge();
    } catch { E('#knowledge-list').innerHTML = '<p class="card empty">暂时无法读取手册，请稍后重试。</p>'; }
  }
  if (next === 'evaluation') {
    if (evaluation) return renderEvaluation();
    E('#evaluation-results').innerHTML = '<p class="card empty">正在读取评测记录…</p>';
    try {
      evaluation = await getData('/api/evaluation');
      renderEvaluation();
    } catch { E('#evaluation-results').innerHTML = '<p class="card empty">暂时没有可读取的评测记录。</p>'; }
  }
}

document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => void activate(button.dataset.view)));

async function refreshStatus() {
  if (hosted) {
    const { online, label, title } = hosted.getModelStatus();
    E('.model-badge').classList.toggle('online', online);
    E('#model-status').textContent = label;
    E('.model-badge').title = title;
    return;
  }
  const status = await getData('/api/status').catch(() => null);
  E('.model-badge').classList.toggle('online', Boolean(status?.online));
  E('#model-status').textContent = status?.online ? '本地模型在线' : status ? '规则演示模式' : '本地服务未连接';
  E('.model-badge').title = status?.online ? status.model : '模型不可用时，使用手册关键词和固定工作流';
}

save();
drawChat();
void refreshStatus();
if (hosted) hosted.onModelStatus(refreshStatus);
else setInterval(refreshStatus, 12000);
