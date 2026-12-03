(function(){
'use strict';
var KEY='mansa_cart_v1', CATALOG=null, CATP=null;
var peso=function(n){return '\u20B1'+n.toLocaleString('en-PH')};
function load(){try{var c=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(c)?c.filter(function(x){return x&&x.id&&x.qty>0}):[]}catch(e){return []}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}badge();document.dispatchEvent(new CustomEvent('cart:change'))}
function getCatalog(){if(CATALOG)return Promise.resolve(CATALOG);if(!CATP)CATP=fetch('/data/catalog.json').then(function(r){return r.json()}).then(function(j){CATALOG={};j.forEach(function(b){CATALOG[b.id]=b});return CATALOG});return CATP}
function count(){return load().reduce(function(a,x){return a+x.qty},0)}
function badge(){var n=count();document.querySelectorAll('[data-cartcount]').forEach(function(e){e.textContent=n;e.dataset.n=n});document.querySelectorAll('[data-cartbtn]').forEach(function(b){b.setAttribute('aria-label','Cart, '+n+(n===1?' item':' items'))})}
function add(id,q){var c=load(),f=c.find(function(x){return x.id===id});if(f)f.qty+=q||1;else c.push({id:id,qty:q||1});save(c)}
function setQty(id,q){var c=load();c.forEach(function(x){if(x.id===id)x.qty=q});save(c.filter(function(x){return x.qty>0}))}
function totals(lines){var sub=0,tba=false,n=0;lines.forEach(function(l){n+=l.qty;if(l.b.price_php==null)tba=true;else sub+=l.b.price_php*l.qty});return{sub:sub,tba:tba,n:n}}
function subText(t){if(!t.n)return peso(0);if(t.tba)return t.sub?peso(t.sub)+' + TBA':'TBA';return peso(t.sub)}
function linesOf(cat){return load().map(function(x){return{b:cat[x.id],qty:x.qty}}).filter(function(l){return l.b})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lineHTML(l,withCtl){var b=l.b,p=b.price_php==null?'Price coming soon':peso(b.price_php*l.qty);
return '<li class="line"><a href="/book/'+b.slug+'/"><img src="'+b.cover+'-s.jpg" width="64" height="102" alt="Cover of '+esc(b.title)+'" loading="lazy"></a><div><h3><a href="/book/'+b.slug+'/">'+esc(b.title)+'</a></h3><p class="meta">PDF ebook \u00B7 '+(b.price_php==null?'Price coming soon':peso(b.price_php)+' each')+'</p>'+
(withCtl?'<div class="lrow"><div class="qty" role="group" aria-label="Quantity for '+esc(b.title)+'"><button type="button" data-dec="'+b.id+'" aria-label="Decrease quantity">\u2212</button><span aria-live="polite">'+l.qty+'</span><button type="button" data-inc="'+b.id+'" aria-label="Increase quantity">+</button></div><strong>'+p+'</strong><button type="button" class="rm" data-rm="'+b.id+'">Remove</button></div>':'<div class="lrow"><span class="meta">Qty '+l.qty+'</span><strong>'+p+'</strong></div>')+'</div></li>'}
function bindCtl(root){root.addEventListener('click',function(e){var t=e.target.closest('[data-inc],[data-dec],[data-rm]');if(!t)return;var id=+(t.dataset.inc||t.dataset.dec||t.dataset.rm),cur=(load().find(function(x){return x.id===id})||{}).qty||0;
if(t.dataset.inc)setQty(id,cur+1);else if(t.dataset.dec)setQty(id,cur-1);else setQty(id,0)})}
/* toast */
var tt;function toast(m){var t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2200)}
/* drawer */
var drawer,ovl,lastF;
function renderDrawer(){if(!drawer)return;getCatalog().then(function(cat){var ls=linesOf(cat),body=drawer.querySelector('.dbody'),t=totals(ls);
body.innerHTML=ls.length?'<ul>'+ls.map(function(l){return lineHTML(l,true)}).join('')+'</ul>':'<div class="emptycart" style="border:0"><h3 class="hf" style="font-size:24px">Your cart is empty</h3><p>Browse the ebooks and add the ones you want.</p><a class="btn btn-or" href="/#catalog">Browse ebooks</a></div>';
drawer.querySelector('[data-sub]').textContent=subText(t);drawer.querySelector('.dfoot').hidden=!ls.length})}
function openD(){if(!drawer)return;lastF=document.activeElement;renderDrawer();drawer.classList.add('on');ovl.classList.add('on');drawer.setAttribute('aria-hidden','false');drawer.querySelector('.x').focus();document.body.style.overflow='hidden'}
function closeD(){if(!drawer)return;drawer.classList.remove('on');ovl.classList.remove('on');drawer.setAttribute('aria-hidden','true');document.body.style.overflow='';if(lastF)lastF.focus()}
document.addEventListener('keydown',function(e){if(!drawer||!drawer.classList.contains('on'))return;if(e.key==='Escape')closeD();if(e.key==='Tab'){var f=drawer.querySelectorAll('button,a[href]'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('DOMContentLoaded',function(){
drawer=document.getElementById('drawer');ovl=document.getElementById('ovl');badge();
if(drawer){bindCtl(drawer);drawer.querySelector('.x').addEventListener('click',closeD);ovl.addEventListener('click',closeD);document.addEventListener('cart:change',function(){if(drawer.classList.contains('on'))renderDrawer()})}
document.querySelectorAll('[data-cartbtn]').forEach(function(b){b.addEventListener('click',function(e){if(drawer){e.preventDefault();openD()}})});
document.addEventListener('click',function(e){var a=e.target.closest('[data-add]');if(!a)return;add(+a.dataset.add,1);if(a.dataset.open==='1')openD();else toast('Added to cart: '+a.dataset.title)});
var mb=document.getElementById('menubtn'),mn=document.getElementById('mnav');if(mb)mb.addEventListener('click',function(){var o=mn.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
/* catalog */
var grid=document.getElementById('grid');if(grid)initCatalog(grid);
var cp=document.getElementById('cartpage');if(cp)initCart(cp);
var cop=document.getElementById('checkoutpage');if(cop)initCheckout(cop);
});
function initCatalog(grid){
var cards=[].slice.call(grid.children),q='',cat='All',sort='featured',qi=document.getElementById('q'),hq=document.getElementById('hq'),sel=document.getElementById('sort'),cnt=document.getElementById('count'),empty=document.getElementById('empty');
var chips=document.querySelectorAll('.chip');
function apply(){var s=q.trim().toLowerCase(),vis=[];cards.forEach(function(c){var ok=(cat==='All'||c.dataset.cat===cat)&&(!s||c.dataset.s.indexOf(s)>-1);c.hidden=!ok;if(ok)vis.push(c)});
var key={title:function(a,b){return a.dataset.t.localeCompare(b.dataset.t)},plo:function(a,b){return pv(a)-pv(b)},phi:function(a,b){return pv(b,1)-pv(a,1)},pages:function(a,b){return b.dataset.pg-a.dataset.pg},featured:function(a,b){return a.dataset.o-b.dataset.o}}[sort];
function pv(c,hi){var p=c.dataset.p;return p===''?(hi?-1:1e9):+p}
cards.slice().sort(key).forEach(function(c){grid.appendChild(c)});
cnt.textContent=vis.length+(vis.length===1?' ebook':' ebooks')+(cat!=='All'?' in '+cat:'')+(s?' matching \u201C'+q.trim()+'\u201D':'');empty.hidden=vis.length>0}
function setQ(v){q=v;if(qi&&qi.value!==v)qi.value=v;if(hq&&hq.value!==v)hq.value=v;apply()}
if(qi)qi.addEventListener('input',function(){setQ(qi.value)});
if(hq)hq.addEventListener('input',function(){setQ(hq.value);var el=document.getElementById('catalog');if(el&&q)el.scrollIntoView({block:'start'})});
sel.addEventListener('change',function(){sort=sel.value;apply()});
chips.forEach(function(c){c.addEventListener('click',function(){cat=c.dataset.cat;chips.forEach(function(x){x.setAttribute('aria-pressed',x===c)});apply()})});
document.querySelectorAll('[data-setcat]').forEach(function(a){a.addEventListener('click',function(e){var c=document.querySelector('.chip[data-cat="'+a.dataset.setcat+'"]');if(c){e.preventDefault();c.click();document.getElementById('catalog').scrollIntoView()}})});
var h=decodeURIComponent((location.hash||'').replace('#cat=',''));if(location.hash.indexOf('#cat=')===0){var c=document.querySelector('.chip[data-cat="'+h+'"]');if(c)c.click()}
apply()}
function initCart(root){function r(){getCatalog().then(function(cat){var ls=linesOf(cat),t=totals(ls);
if(!ls.length){root.innerHTML='<div class="emptycart"><h2 class="hf" style="font-size:28px">Your cart is empty</h2><p>Browse the ebooks and add the ones you want.</p><a class="btn btn-or" href="/#catalog">Browse ebooks</a></div>';return}
root.innerHTML='<div class="co"><div><ul class="lines">'+ls.map(function(l){return lineHTML(l,true)}).join('')+'</ul></div><aside class="sum"><h2 class="hf" style="font-size:22px;margin-bottom:8px">Order summary</h2><div class="row"><span>'+t.n+(t.n===1?' item':' items')+'</span><span></span></div><div class="row tot"><span>Subtotal</span><span>'+subText(t)+'</span></div>'+(t.tba?'<p class="note">Some prices are still to be announced (TBA).</p>':'')+'<a class="btn btn-or" href="/checkout/">Continue to checkout</a><a class="btn btn-dk" href="/#catalog" style="margin-top:8px">Keep browsing</a></aside></div>'})}
bindCtl(root);document.addEventListener('cart:change',r);r()}
function initCheckout(root){getCatalog().then(function(cat){var ls=linesOf(cat),t=totals(ls),box=document.getElementById('osum');
function paint(){var ls2=linesOf(cat),t2=totals(ls2);box.innerHTML=ls2.length?'<ul class="lines" style="border:0">'+ls2.map(function(l){return lineHTML(l,false)}).join('')+'</ul><div class="row tot" style="padding:14px"><span>Subtotal</span><span>'+subText(t2)+'</span></div>':'<div class="emptycart" style="border:0"><p>Your cart is empty.</p><a class="btn btn-or" href="/#catalog">Browse ebooks</a></div>'}
paint();document.addEventListener('cart:change',paint)});
var f=document.getElementById('coform'),msg=document.getElementById('coMsg');
f.addEventListener('submit',function(e){e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}msg.hidden=false;msg.textContent='Thanks. Online payment is not open yet, so nothing was sent, charged or saved. Please check back soon.'})}
})();
