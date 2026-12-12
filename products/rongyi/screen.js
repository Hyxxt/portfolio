'use strict';
function screenFor(rows){
 return stack(headline('Profiles for finishing edges','Select a material and calculate pack quantities for a project.',button('询价清单',()=>navigate('records')),'images/hero.webp'),
 div('materials',...['Aluminum','Stainless','PVC','Quarter-round'].map(name=>button(stack(pic('images/'+name.toLowerCase()+'.webp',name),title(name),span('用量测算')) ,()=>edit(null,['',name,'92','2.5','8','10']),'material'))),
 box(title('工程用量'),rowsTable(['项目','材质','施工长度','采购','余量'],rows,x=>[...x.data.slice(0,3),x.value,x.desc])))
}
boot();