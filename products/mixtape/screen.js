'use strict';
function screenFor(rows){
 if(tabState.audio)tabState.audio.pause();
 const file=input('','file');file.multiple=true;file.accept='audio/*';
 const player=h('audio','');tabState.audio=player;
 const disc=div('disc',div('discLabel',span('MIX'),strong('33⅓')));
 const q=div('stack'),msg=sub('选择至少两首有权使用的本地音频，以文件名作为答案。'),score=title('等待开场');
 let files=[],round=0,correct=0,used=[],selected,start,url,open=false;
 function finish(track){
   if(!open)return;open=false;player.pause();const t=(performance.now()-start)/1000,hit=track===selected&&t<=10;
   correct+=Number(hit);used.push([selected.name.replace(/\.[^.]+$/,''),t.toFixed(2),hit?'命中':'重听']);score.textContent=correct+' / '+round+' 命中';msg.textContent='答案 · '+used.at(-1)[0]+'　'+used.at(-1)[1]+' 秒';
   q.replaceChildren(primary('下一首',next),button('保存本轮成绩',async()=>{if(used.length){await commit('import',{rows:used});used=[]}}));
 }
 async function next(){
   if(files.length<2)return error('请至少选择两首音频');
   open=false;player.pause();if(url)URL.revokeObjectURL(url);
   const choices=files.map(f=>[Math.random(),f]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(t=>t[1]);selected=choices[Math.floor(Math.random()*choices.length)];
   player.src=url=URL.createObjectURL(selected);await player.play();start=performance.now();open=true;round++;
   player.ontimeupdate=()=>{if(player.currentTime>=10)finish(null)};player.onended=()=>finish(null);
   msg.textContent='第 '+round+' 轮 · 十秒内选择答案';
   q.replaceChildren(...choices.map(f=>button(f.name.replace(/\.[^.]+$/,''),()=>finish(f))))
 }
 player.onplay=()=>disc.classList.add('playing');player.onpause=()=>disc.classList.remove('playing');
 file.onchange=()=>{files=[...file.files];msg.textContent='已选择 '+files.length+' 首';q.replaceChildren(primary('开始猜歌',next))};
 q.append(primary('选择本地音乐',()=>file.click()));
 file.hidden=true;
 return stack(div('player',disc,stack(span('LISTENING ROOM','kicker'),score,msg,file,player,q)),box(title('已保存的成绩'),rowsTable(['曲名','秒数','结果'],rows,x=>x.data)))
}
boot();