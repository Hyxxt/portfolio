'use strict';
function screenFor(rows){
 return inbox(rows,x=>[span(x.data[0],'kicker'),strong(x.data[1]),textValue(x)],x=>{
  const verified=x.aux.filter(t=>t[1]).map(t=>t[0]).join('. ');
  return stack(title(x.data[1]),sub('逐句核查原文，只把完全一致的句子放入候选稿。'),...x.aux.map(([draft,exact,hit])=>div('comparison',pill(exact?'一致':'补证',exact?'green':'red'),news(draft,draft.match(/\d+/g)||[]),sub('参考 · '+hit))),verified?div('paperNote',strong('候选稿'),sub(verified),copy(verified)):sub('暂无可引用文案。'))
 })
}
boot();