/* Corporate 1000 GB: konsulenten vælger kampagnepris (179,-) eller fuld pris (249,-) med egen rabat:
   12 mdr. op til 40 kr., 24 og 36 mdr. op til 50 kr. */
(function(){
 const FID='c1000-fuld2',FN=' (fuld pris)',RAB=b=>+b>=24?50:+b===12?40:0;
 const base=()=>plans.find(p=>!p.fuld&&!/fuld pris/i.test(p.name)&&p.cat==='mobil'&&/^corp(orate)?\.?\s*1000\s*gb$/i.test(String(p.name).trim()));
 function sikr(){
  /* rester fra første version: planen med id 'c1000-fuld' er den rigtige 1000 GB */
  plans.forEach(p=>{if(p.id==='c1000-fuld'){p.id='c1000';delete p.fuld}});S.lines.forEach(l=>{if(l.pid==='c1000-fuld')l.pid='c1000'});
  plans=plans.filter(p=>!p.fuld&&!/\(fuld pris\)/i.test(p.name));const b=base();if(!b)return;
  INDHOLD[(b.name+FN).toLowerCase()]=INDHOLD[b.name.toLowerCase()]||{eu:73};
  plans.push({id:FID,cat:'mobil',name:b.name+FN,list:+b.list,exp:true,fuld:true,
   trin:b.trin.map(t=>({binding:+t.binding,camp:0,max:RAB(t.binding),ny:+t.ny||0,forl:+t.forl||0}))});
 }
 /* prislisten der gemmes i arket må ikke få den skjulte "fuld pris"-række med */
 const uden=f=>function(){const gem=plans;plans=plans.filter(p=>!p.fuld&&!/\(fuld pris\)/i.test(p.name));try{return f.apply(this,arguments)}finally{plans=gem}};
 toTSV=uden(toTSV);if(typeof lxPlanRows==='function')lxPlanRows=uden(lxPlanRows);
 const r=render;render=function(){sikr();return r.apply(this,arguments)};
 /* når priserne hentes fra arket, må fuld-pris-linjerne ikke forsvinde */
 const lap=lxApplyPrices;lxApplyPrices=function(){const gem=S.lines.filter(l=>l.pid===FID);const r=lap.apply(this,arguments);sikr();gem.forEach(l=>{if(!S.lines.includes(l))S.lines.push(l)});return r};
 /* kortet: tæl også fuld-pris-linjer med og skjul den skjulte plan */
 const c=card;card=function(p){if(p.fuld)return '';let h=c.apply(this,arguments);const b=base();
  if(b&&p.id===b.id){const n=linesOf(FID).reduce((a,l)=>a+qty(l),0);if(n){const q=linesOf(p.id).reduce((a,l)=>a+qty(l),0)+n;
   h=h.replace('class="pc','class="pc on').replace(/<span class="pc-badge">\d+<\/span>/,'').replace(/(<span class="cat">[^<]*<\/span>)/,`$1<span class="pc-badge">${q}</span>`)}}
  if(b&&p.id===b.id)h=h.replace(/(<div class="pc-price">)/,'<div style="font-size:11px;font-weight:700;color:#FFD24A;margin:2px 0">Kampagne 179,- eller fuld pris med rabat</div>$1');
  return h};
 document.head.insertAdjacentHTML('beforeend',`<style>
 .ol .c1k button{white-space:nowrap}.ol .c1k button small{opacity:.75;font-weight:600;margin-left:4px}
 </style>`);
 const rp=renderProducts;renderProducts=function(){rp.apply(this,arguments);const b=base();if(!b)return;
  document.querySelectorAll('#order .ol[data-key]').forEach(el=>{const pl=el.dataset.pl;if(pl!==b.id&&pl!==FID)return;const it=S.lines.find(l=>l.key===el.dataset.key);if(!it)return;
   const t=trinOf(b,it.binding),camp=+t.camp>0?+t.camp:+b.list,fuld=pl===FID;
   el.querySelector('.ol-o')?.insertAdjacentHTML('afterbegin',`<div class="ctl">Pris<div class="seg c1k"><button type="button" data-c1k="0" aria-pressed="${!fuld}">Kampagne<small>${kr(camp)}</small></button><button type="button" data-c1k="1" aria-pressed="${fuld}">Fuld pris<small>${kr(b.list)}</small></button></div></div>`);
   if(fuld){
    el.querySelectorAll('.ol-n span').forEach(x=>{if(/^kampagne,/.test(x.textContent))x.textContent=+it.mr>0?'rabat, herefter '+kr(b.list):'fuld pris'})}})};
 document.addEventListener('click',e=>{const k=e.target.closest('[data-c1k]');if(!k)return;const ol=k.closest('.ol[data-key]');const it=ol&&S.lines.find(l=>l.key===ol.dataset.key);const b=base();if(!it||!b)return;
  sikr();it.pid=k.dataset.c1k==='1'?FID:b.id;const p=plans.find(x=>x.id===it.pid);it.mr=Math.min(+it.mr||0,+trinOf(p,it.binding).max||0);render()},true);
 /* binding skiftet på en fuld-pris-linje: rabatten må ikke overstige det nye loft */
 document.addEventListener('click',e=>{const bb=e.target.closest('[data-bind]');if(!bb)return;setTimeout(()=>{let ch=false;S.lines.forEach(l=>{if(l.pid===FID&&+l.mr>RAB(l.binding)){l.mr=RAB(l.binding);ch=true}});if(ch)render()},0)});
 /* i mailen hedder den bare Corporate 1000 GB */
 const mo=model;model=function(){sikr();const m=mo.apply(this,arguments);m.groups.forEach(g=>g.lines.forEach(l=>{l.name=l.name.replace(FN,'')}));return m};
 sikr();try{render()}catch(e){}
})();
