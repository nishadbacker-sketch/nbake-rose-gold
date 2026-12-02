(function(){
"use strict";
var desserts=[{"id":"cake-1","name":"Fresh Fruit Cake","note":"Golden sponge, creamy layers and colourful fruit.","img":"assets/cakes/fresh-fruit.webp"},{"id":"cake-2","name":"Honey Cake","note":"Delicate golden layers with a honeycomb finish.","img":"assets/cakes/honey.webp"},{"id":"cake-3","name":"White Forest Cake","note":"White sponge, cream, cherries and white chocolate curls.","img":"assets/cakes/white-forest.webp"},{"id":"cake-4","name":"Pineapple Cake","note":"Golden sponge with pineapple-style fruit topping.","img":"assets/cakes/pineapple.webp"},{"id":"cake-5","name":"White Chocolate Cake","note":"Pale sponge with creamy white chocolate-style topping.","img":"assets/cakes/white-chocolate.webp"},{"id":"cake-6","name":"Caramel Cake","note":"Golden layers with glossy caramel and curls.","img":"assets/cakes/caramel.webp"},{"id":"cake-7","name":"Rainbow Cake","note":"Colourful sponge layers with cream and strawberry decoration.","img":"assets/cakes/rainbow.webp"},{"id":"cake-8","name":"Strawberry Cake","note":"Pink sponge, creamy layers and strawberry topping.","img":"assets/cakes/strawberry.webp"},{"id":"cake-9","name":"Pistachio Cake","note":"Green sponge with cream and crushed pistachio topping.","img":"assets/cakes/pistachio.webp"},{"id":"cake-10","name":"Oreo Cookies & Cream","note":"Dark sponge, cookie crumbs and creamy layers.","img":"assets/cakes/oreo.webp"},{"id":"cake-11","name":"Lotus Biscoff Cake","note":"Golden sponge with Lotus biscuit crumbs and creamy layers.","img":"assets/cakes/lotus.webp"},{"id":"cake-12","name":"Mango Cake","note":"Golden sponge with mango-style fruit topping.","img":"assets/cakes/mango.webp"},{"id":"cake-13","name":"Tender Coconut Cake","note":"Light sponge with cream and coconut shavings.","img":"assets/cakes/tender-coconut.webp"},{"id":"cake-14","name":"Blueberry Cake","note":"Purple sponge with cream and blueberry topping.","img":"assets/cakes/blueberry.webp"},{"id":"cake-15","name":"Butterscotch Cake","note":"Golden sponge with crunchy caramel-style topping.","img":"assets/cakes/butterscotch.webp"},{"id":"cake-16","name":"Red Velvet Cake","note":"Deep red sponge with contrasting creamy layers.","img":"assets/cakes/red-velvet.webp"},{"id":"cake-17","name":"Chocolate Truffle Cake","note":"Dark chocolate sponge with glossy chocolate layers and curls.","img":"assets/cakes/chocolate.webp"}];
function initialFlavour() {
    var previous = null;
    try { previous = sessionStorage.getItem('nbake.initialFlavour'); } catch(e) {}
    var choices = desserts.map(function(d, i) { return i; }).filter(function(i) { return desserts[i].id !== previous; });
    if (!choices.length) choices = desserts.map(function(d, i) { return i; });
    var selected = choices[Math.floor(Math.random() * choices.length)];
    try { sessionStorage.setItem('nbake.initialFlavour', desserts[selected].id); } catch(e) {}
    return selected;
  }
  
var section=document.getElementById('signature'),stage=document.getElementById('nbRunwayStage'),track=document.getElementById('nbRunwayTrack');
if(!section||!stage||!track)return;
var picker=document.getElementById('nbPicker'),name=document.getElementById('nbRunwayName'),note=document.getElementById('nbRunwayNote'),order=document.getElementById('nbAdd'),detail=document.getElementById('nbRunwayDetail'),close=document.getElementById('nbDetailClose');
var N=desserts.length,cur=initialFlavour(),visible=false,opened=false,touched=0,timer=null,lastWheel=0;
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),phone=window.matchMedia('(max-width:820px)');
function mod(i){return (i%N+N)%N;}
function distance(i){return mod(i-cur+Math.floor(N/2))-Math.floor(N/2);}
function url(i){return 'https://wa.me/917736342282?text='+encodeURIComponent('Hello N BAKE, I would like to order '+desserts[i].name);}
track.classList.add('is-initial');
var items=desserts.map(function(d,i){
 var el=document.createElement('button');el.type='button';el.className='nb-runway-item';el.setAttribute('aria-label','Explore '+d.name);
 var img=new Image();img.alt=d.name;img.decoding='async';img.src=d.img;el.append(img);track.append(el);
 el.addEventListener('click',function(){if(Date.now()-lastSwipe<350)return;if(i===cur)openDetail();else go(i,true);});
 picker.add(new Option(d.name,String(i)));
 return el;
});
// Preserve the existing White Forest reference dimensions for all photographs.
var cache={};
function bounds(src){
 if(cache[src])return cache[src];
 return cache[src]=new Promise(function(resolve){var im=new Image();im.onload=function(){try{var cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;var ctx=cv.getContext('2d');ctx.drawImage(im,0,0);var p=ctx.getImageData(0,0,cv.width,cv.height).data,l=cv.width,t=cv.height,r=-1,b=-1;for(var y=0;y<cv.height;y++)for(var x=0;x<cv.width;x++)if(p[(y*cv.width+x)*4+3]>32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}resolve(r>=l?{im:im,x:l,y:t,w:r-l+1,h:b-t+1}:null);}catch(e){resolve(null);}};im.onerror=function(){resolve(null);};im.src=src;});
}
var reference=bounds('assets/cakes/white-forest.webp');
items.forEach(function(el,i){Promise.all([reference,bounds(desserts[i].img)]).then(function(pair){var ref=pair[0],b=pair[1];if(!ref||!b)return;try{var c=document.createElement('canvas');c.width=640;c.height=600;var k=Math.min(570/ref.w,540/ref.h),w=ref.w*k,h=ref.h*k;c.getContext('2d').drawImage(b.im,b.x,b.y,b.w,b.h,(640-w)/2,575-h,w,h);el.querySelector('img').src=c.toDataURL('image/png');}catch(e){}});});
function render(){
 var W=items[0].offsetWidth||200;
 items.forEach(function(el,i){var d=distance(i),a=Math.abs(d),side=Math.sign(d),off=a>(phone.matches?2:3),step=phone.matches?.72:.98;
  var x=side*Math.pow(a,.86)*W*step,lift=Math.min(a,3)*W*.075,scale=1-Math.min(a,3)*.17;
  if(opened&&a===0){x=phone.matches?0:-Math.min(stage.clientWidth*.18,220);scale=1.05;}
  el.style.transform='translate3d(calc(-50% + '+x.toFixed(1)+'px),'+(-lift).toFixed(1)+'px,0) scale('+scale.toFixed(3)+')';
  el.style.filter=a===0?'none':'blur('+Math.min(a,2.6)*1.7+'px)';
  el.style.zIndex=String(100-Math.round(a*10));el.dataset.off=off||opened&&a!==0?'1':'0';el.tabIndex=el.dataset.off==='1'?-1:0;
  el.setAttribute('aria-hidden',el.dataset.off==='1'?'true':'false');el.setAttribute('aria-current',a===0?'true':'false');
 });
 picker.value=String(cur);name.textContent=desserts[cur].name;note.textContent=desserts[cur].note;order.href=url(cur);
}
function go(i,manual){if(opened)closeDetail(false);cur=mod(i);render();schedule(4200);}
function openDetail(){opened=true;touched=Date.now();document.getElementById('nbDetailName').textContent=desserts[cur].name;document.getElementById('nbDetailNote').textContent=desserts[cur].note;document.getElementById('nbDetailOrder').href=url(cur);detail.hidden=false;stage.classList.add('nb-detail-open');clearTimeout(timer);timer=null;render();close.focus({preventScroll:true});}
function closeDetail(focus){opened=false;detail.hidden=true;stage.classList.remove('nb-detail-open');render();schedule(3000);if(focus!==false)items[cur].focus({preventScroll:true});}
close.addEventListener('click',function(){closeDetail(true);});
document.getElementById('nbPrev').addEventListener('click',function(){go(cur-1,true);});
document.getElementById('nbNext').addEventListener('click',function(){go(cur+1,true);});
picker.addEventListener('change',function(){go(Number(picker.value),true);});
section.addEventListener('keydown',function(e){if(e.key==='Escape'&&opened){closeDetail(true);}else if(!opened&&e.target!==picker&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(cur+(e.key==='ArrowRight'?1:-1),true);}});
var startX=0,startY=0,lastSwipe=0;
stage.addEventListener('touchstart',function(e){startX=e.changedTouches[0].clientX;startY=e.changedTouches[0].clientY;},{passive:true});
stage.addEventListener('touchend',function(e){if(opened||e.target.closest('.nb-runway-detail'))return;var dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){lastSwipe=Date.now();go(cur+(dx<0?1:-1),true);}},{passive:true});
stage.addEventListener('wheel',function(e){if(opened)return;var dx=e.shiftKey?e.deltaY:e.deltaX;if(Math.abs(dx)<15||(!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(dx)))return;e.preventDefault();if(Date.now()-lastWheel<650)return;lastWheel=Date.now();go(cur+(dx>0?1:-1),true);},{passive:false});
// Start on entry, advance after a 3s hold, and resume after each 1.2s slide.
function schedule(delay){
 clearTimeout(timer);timer=null;
 if(!visible||opened||document.hidden||reduced.matches)return;
 timer=setTimeout(function(){timer=null;if(visible&&!opened&&!document.hidden&&!reduced.matches)go(cur+1,false);},delay);
}
function activate(on){if(visible===on)return;visible=on;schedule(3000);}
render();requestAnimationFrame(function(){requestAnimationFrame(function(){track.classList.remove('is-initial');});});
if('IntersectionObserver'in window)new IntersectionObserver(function(entries){activate(entries[0].isIntersecting&&entries[0].intersectionRatio>=.15);},{threshold:[0,.15]}).observe(stage);else activate(true);
document.addEventListener('visibilitychange',function(){schedule(3000);});
window.addEventListener('resize',render,{passive:true});if(reduced.addEventListener)reduced.addEventListener('change',function(){schedule(3000);});
})();