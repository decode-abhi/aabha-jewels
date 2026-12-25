const gems=['#b3123f','#0f7a5a','#2449a8','#e9e2f0','#d98aa0'];
const g='fill="none" stroke="url(#g)"';
const gem=(x,y,r,c)=>`<path d="M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z" fill="${c}" stroke="url(#g)" stroke-width="3"/><path d="M${x} ${y-r}L${x+r/3} ${y}L${x} ${y+r}Z" fill="#fff" opacity=".35"/>`;
const chain=c=>`<path d="M80 90Q200 390 320 90" ${g} stroke-width="9" stroke-dasharray="14 5"/>`;
const shapes={
 rings:c=>`<circle cx="200" cy="240" r="90" ${g} stroke-width="22"/>${gem(200,140,38,c)}`,
 earrings:c=>[130,270].map(x=>`<circle cx="${x}" cy="130" r="14" ${g} stroke-width="8"/><path d="M${x} 145v60" ${g} stroke-width="5"/>${gem(x,245,42,c)}`).join(''),
 necklaces:c=>chain()+[[140,215],[200,250],[260,215]].map(([x,y])=>gem(x,y,24,c)).join(''),
 pendants:c=>chain()+gem(200,280,52,c),
 chains:()=>chain()+'<path d="M110 80Q200 310 290 80" fill="none" stroke="url(#g)" stroke-width="7" stroke-dasharray="6 3"/>',
 bracelets:c=>`<ellipse cx="200" cy="210" rx="140" ry="85" ${g} stroke-width="14" stroke-dasharray="24 6"/>${gem(200,295,28,c)}`,
 bangles:c=>[0,35,70].map(d=>`<ellipse cx="200" cy="${165+d}" rx="125" ry="62" ${g} stroke-width="13"/>`).join('')+gem(200,297,18,c),
 mangalsutra:c=>chain()+'<path d="M80 90Q200 390 320 90" fill="none" stroke="#111" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 26"/>'+gem(200,275,36,c),
 anklets:c=>`<ellipse cx="200" cy="190" rx="135" ry="80" ${g} stroke-width="7"/>`+[110,155,200,245,290].map(x=>gem(x,x===200?292:x===155||x===245?283:262,11,c)).join(''),
 'nose-pins':c=>`<path d="M200 210q10 90 70 70" ${g} stroke-width="9"/>${gem(200,180,55,c)}`};
module.exports=(slug,id)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="400"><stop stop-color="#8a6a2f"/><stop offset=".45" stop-color="#f3dc9b"/><stop offset="1" stop-color="#9b7632"/></linearGradient><radialGradient id="b"><stop stop-color="#fff"/><stop offset="1" stop-color="#ddd3dc"/></radialGradient></defs><rect width="400" height="400" fill="url(#b)"/>${(shapes[slug]||shapes.pendants)(gems[id%5])}</svg>`;
