'use strict';
function saveCalendar(day){
 const clean=s=>String(s).replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/[\r\n]+/g,'\\n');
 const iso=d=>d.toISOString().replace(/[.]\d{3}|[-:]/g,'');
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Qingyan//Appointments//ZH','CALSCALE:GREGORIAN'];
 for(const item of day){
  const [client,staff,date,time,length,service]=item.data;
  const start=new Date(date+'T'+time+':00+08:00');
  data.push('BEGIN:VEVENT','UID:'+item.key+'@qingyan.local','SEQUENCE:'+space.rev,'DTSTAMP:'+iso(new Date()),'DTSTART:'+iso(start),'DTEND:'+iso(new Date(+start+60000*length)),'SUMMARY:'+clean(staff+' · '+service),'DESCRIPTION:'+clean(P.steps[item.stage]),'STATUS:'+(item.stage?'CONFIRMED':'TENTATIVE'),'END:VEVENT');
 }
 data.push('END:VCALENDAR','');download('排班-'+chosenDate+'.ics',data.join('\r\n'),'text/calendar')
}
function screenFor(rows){
 const date=input(chosenDate,'date');date.setAttribute('aria-label','预约日期');date.onchange=()=>{chosenDate=date.value||R.today();render()};
 const day=rows.filter(x=>x.data[2]===chosenDate).sort((a,b)=>a.data[3].localeCompare(b.data[3])),staff=[...new Set(day.map(x=>x.data[1]))];
 const move=by=>{const t=new Date(chosenDate+'T12:00Z');t.setUTCDate(t.getUTCDate()+by);chosenDate=t.toISOString().slice(0,10);render()};
 const plan=box(heading('当天排班',group(button('前一天',()=>move(-1)),date,button('后一天',()=>move(1)))),...staff.map(name=>div('staff',between(group(div('avatar',name.slice(-1)),strong(name)),!permitted()?null:button('加约',()=>edit(null,['',name,chosenDate,'10:00','60','','']),'link')),...day.filter(x=>x.data[1]===name).map(x=>button(div('appointment',strong(x.value),span(x.data[0]),span(x.data[5]),tag(x)),()=>detail(x),'slot')))),day.length?null:sub('当日暂无预约。'));
 return cols(plan,div('spa',art(),metric('当日预约',day.length+' 单','预计金额 ¥'+format(sum(day,6))),sub('同一员工、同一天的服务不可重叠。'),day.length?button('下载当天日历 · 不含客户姓名',()=>saveCalendar(day)):null,permitted()?primary('预约服务',()=>edit(null,['','',chosenDate,'09:00','60','',''])):null))
}
boot();