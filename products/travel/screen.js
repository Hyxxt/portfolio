'use strict';
function screenFor(rows){
 const k=input('','search','搜索城市、省份或主题'),list=div('gallery travelGallery');
 function show(){list.replaceChildren(...catalog.filter(c=>[c.name,c.province,c.region,...c.tags].join(' ').includes(k.value.trim())).map(c=>{
  const img=pic(c.image.file,c.name);img.loading='lazy';
  return button(div('city',img,div('cityLabel',title(c.name),span(c.region+' · '+c.days))),()=>{
   const credit=anchor(c.image.credit+' · '+c.image.license,c.image.sourcePage,'smalllink');credit.target='_blank';credit.rel='noopener';
   dialog(c.name,sub(c.tagline),sub('路线和价格为参考，请出发前核实。'),fact('季节',c.bestSeason),fact('预算',c.budget),...c.spots.map(x=>div('stop',strong(x.name),sub(x.ticket),sub(x.tip))),credit,primary('规划行程',()=>edit(null,[c.name,'2','3','380','600','150'])))
  },'cityButton')
 }));if(!list.children.length)list.append(sub('没有符合条件的目的地。'))}
 k.oninput=show;show();return stack(between(title('我的旅程'),k),div('triprow',...rows.slice(0,6).map(x=>selection(x,[strong(x.data[0]+' · '+x.data[2]+' 天'),span('人均 ¥ '+x.value),sub(x.desc)]))),list)
}
boot();