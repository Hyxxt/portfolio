'use strict';
(()=>{
 const docs=Rules.init(labFixtures.recall,true).items;
 const keys=$('#tune'),bars=$('#pulses'),read=$('#signalResult');
 const selectMin=min=>{
  const r=RetrievalCheck.compare(docs,min);
  for(const btn of keys.children)btn.setAttribute('aria-pressed',String(+btn.value===min));
  bars.replaceChildren(...r.rows.map(([q,,,verdict],i)=>{
    const tick=el('i',verdict==='符合预期'?'good':verdict==='误匹配'?'extra':'miss');
    tick.title=q+' · '+verdict;tick.style.animationDelay=i*15+'ms';return tick
  }));
  read.replaceChildren(...[['符合预期',r.rows.filter(r=>r[3]==='符合预期').length,'good'],['误匹配',r.falseHits,'extra'],['漏检',r.missed,'miss']].map(([name,n,c])=>box(c,el('span','',name),el('b','',n))));
  $('.signal a').href='#case/rag-case/'+min;
 };
 for(const n of [1,2,3,4]){
  const btn=makeButton(String(n),()=>selectMin(n),'dial');btn.value=n;keys.append(btn)
 }
 selectMin(2)
})();
