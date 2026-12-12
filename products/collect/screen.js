'use strict';
function screenFor(rows){
 const file=input('','file');file.accept='.html,.htm,.txt';
 const url=input('','url','原始页面 https://…'),txt=area('','粘贴已获许可的页面 HTML 或文本');
 const parse=primary('提取并预览',()=>{
  const base=new URL(url.value);if(!/^https?:$/.test(base.protocol))throw Error('请输入有效来源网址');
  const template=document.createElement('template');template.innerHTML=txt.value;const root=template.content;
  const name=root.querySelector('title,h1')?.textContent.trim()||base.hostname;
  root.querySelectorAll('script,style,iframe,svg,object,noscript,template').forEach(n=>n.remove());
  const links=new Set();for(const a of root.querySelectorAll('a[href]')){try{const u=new URL(a.getAttribute('href'),base);if(u.origin===base.origin){u.hash='';links.add(u.href)}}catch{}}
  const text=root.textContent.replace(/\s+/g,' ').trim();if(!text)throw Error('没有可提取的文本');
  dialog('提取结果',strong(name),sub(text.slice(0,500)),sub(text.length+' 字 · '+links.size+' 个去重后的同站链接'),group(button('导出链接',()=>saveCSV('链接',[['网址'],...[...links].map(x=>[x])])),primary('校对并保存',()=>edit(null,[name,base.href,text]))))
 });
 file.onchange=async()=>{const f=file.files[0];if(f?.size>1500000)return error('请上传 1.5 MB 以内文件');if(f)txt.value=await f.text()};
 return cols(box(title('本机解析'),sub('导入已保存的 HTML。不会执行网页脚本或访问链接。'),file,url,txt,parse),box(title('采集记录'),...rows.slice(0,16).map(x=>selection(x,[strong(x.data[0]),sub(x.data[1]),pill(x.value)]))))
}
boot();