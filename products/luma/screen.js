'use strict';
function screenFor(rows){
 return stack(div('lumaTitle',span('LUMA   /   PRIVATE LABEL','kicker'),title('The daily collection'),sub('Explore formulas and prepare a sample brief. Requests stay in this workspace.')),
 div('gallery',...catalog.filter(x=>x.status==='published').map(x=>button(stack(pic(x.slug+'.svg',x.alt),between(span(x.category),span(x.size)),title(x.name)),()=>dialog(x.name,pic(x.slug+'.svg',x.alt),sub(x.description),primary('Create sample brief',()=>edit(null,['','',x.name,'100',x.size+' · ']))),'cosmetic'))),
 box(title('Sample requests'),rowsTable(['Buyer','Product','Quantity','Stage'],rows,x=>[x.data[0],x.data[2],x.data[3],tag(x)])))
}
boot();