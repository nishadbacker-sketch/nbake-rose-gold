(function(){
"use strict";
var desserts=TREATS.map(function(d,i){return {id:'treat-'+i,name:d.n,note:d.s,data:d,img:i===0?'assets/treats/packs/tray-hd-02.webp':null};});
function initialFlavour() {
    var previous = null;
    try { previous = sessionStorage.getItem('nbake.initialTreat'); } catch(e) {}
    var choices = desserts.map(function(d, i) { return i; }).filter(function(i) { return desserts[i].id !== previous; });
    if (!choices.length) choices = desserts.map(function(d, i) { return i; });
    var selected = choices[Math.floor(Math.random() * choices.length)];
    try { sessionStorage.setItem('nbake.initialTreat', desserts[selected].id); } catch(e) {}
    return selected;
  }
  
var section=document.getElementById('treats'),stage=document.getElementById('nbTreatRunwayStage'),track=document.getElementById('nbTreatRunwayTrack');
if(!section||!stage||!track)return;
var picker=document.getElementById('nbTreatPicker'),name=document.getElementById('nbTreatRunwayName'),note=document.getElementById('nbTreatRunwayNote'),order=document.getElementById('nbTreatAdd'),detail=document.getElementById('nbTreatRunwayDetail'),close=document.getElementById('nbTreatDetailClose');
var N=desserts.length,cur=initialFlavour(),visible=false,opened=false,touched=0,timer=null,lastWheel=0;
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),phone=window.matchMedia('(max-width:820px)');
function mod(i){return (i%N+N)%N;}
function distance(i){return mod(i-cur+Math.floor(N/2))-Math.floor(N/2);}
function whatsapp(i){return 'https://wa.me/917736342282?text='+encodeURIComponent('Hello N BAKE, I would like to enquire about '+desserts[i].name+'.');}
var collectionPages={"Brownies & Blondies":"brownies-blondies.html","Cupcakes":"cupcakes.html","Cake Pops":"cake-pops.html","Cake Sickle":"cake-sickle.html","Donuts":"donuts.html","Cookies":"cookies.html"};
function url(i){return collectionPages[desserts[i].name];}
function action(el,i){el.href=url(i);el.textContent='Explore Collection';el.removeAttribute('target');}
track.classList.add('is-initial');
var items=desserts.map(function(d,i){
 var el=document.createElement('button');el.type='button';el.className='nb-runway-item';if(d.name==='Cookies')el.classList.add('nb-cookie-item');el.setAttribute('aria-label','Explore '+d.name);
 if(d.img){var img=new Image();img.alt=d.name;img.decoding='async';img.src=d.img;el.append(img);el.bakeryImage=img;}
 else{var art=document.createElement('div');art.className='nb-treat-art';art.setAttribute('aria-hidden','true');el.append(art);el.bakeryAnimation=build(art,d.data,{W:120,k:1.05,g:15,cx:"50%",lab:0,runway:true});}
 // Use the supplied Cupcakes photo when its local asset is available; keep the existing art as fallback.
 if(d.name==='Cupcakes'){
   var cupcakePhoto=new Image();cupcakePhoto.alt='N BAKE Cupcakes';cupcakePhoto.decoding='async';
   cupcakePhoto.onload=function(){el.replaceChildren(cupcakePhoto);};
   cupcakePhoto.src='assets/treats/cupcakes.webp';
 }
 if(d.name==='Cake Pops'){
   var popsPhoto=new Image();popsPhoto.alt='Decorative cake pops';popsPhoto.decoding='async';
   popsPhoto.onload=function(){el.replaceChildren(popsPhoto);};
   popsPhoto.src='assets/treats/cake-pops.webp?v=1';
 }
 var additionalPhoto={'Cake Sickle':'assets/treats/cake-sickle.webp','Donuts':'assets/treats/donuts.webp','Cookies':'assets/treats/cookies.webp'}[d.name];
 if(additionalPhoto){
   var productPhoto=new Image();productPhoto.alt=d.name;productPhoto.decoding='async';
   productPhoto.onload=function(){el.replaceChildren(productPhoto);};
   productPhoto.src=additionalPhoto;
 }
 track.append(el);
 el.addEventListener('click',function(){if(Date.now()-lastSwipe<350)return;window.location.assign(url(i));});
 picker.add(new Option(d.name,String(i)));
 return el;
});
function render(){
 var W=items[0].offsetWidth||200;var artScale=Math.max(.55,Math.min(1.65,W/145,stage.clientHeight/220));stage.style.setProperty('--nb-treat-scale',artScale);
 var mobile=phone.matches, gap=Math.max(16,stage.clientWidth*.04);
 function mobileScale(a){return a===0?1:a===1?.72:a===2?.50:.36;}
 items.forEach(function(el,i){var d=distance(i),a=Math.abs(d),side=Math.sign(d),off=a>(mobile?2:3),step=.98;
  var x=side*Math.pow(a,.86)*W*step,lift=Math.min(a,3)*W*.075,scale=1-Math.min(a,3)*.17;
  if(mobile){
    scale=mobileScale(a);var offset=0;
    for(var n=1;n<=a;n++)offset+=W*(mobileScale(n-1)+mobileScale(n))/2+gap;
    x=side*offset;
    el.dataset.jump=el.dataset.distance!==undefined&&Math.abs(d-Number(el.dataset.distance))>1?'1':'0';
  }else{el.dataset.jump='0';}
  el.dataset.distance=String(d);
  if(opened&&a===0){x=phone.matches?0:-Math.min(stage.clientWidth*.18,220);scale=1.05;}
  el.style.transform='translate3d(calc(-50% + '+x.toFixed(1)+'px),'+(-lift).toFixed(1)+'px,0) scale('+scale.toFixed(3)+')';
  el.style.filter=a===0?'none':'blur('+Math.min(a,2.6)*1.7+'px)';
  el.style.zIndex=String(100-Math.round(a*10));el.dataset.off=off||opened&&a!==0?'1':'0';el.tabIndex=el.dataset.off==='1'?-1:0;
  el.setAttribute('aria-hidden',el.dataset.off==='1'?'true':'false');el.setAttribute('aria-current',a===0?'true':'false');
 });
 picker.value=String(cur);name.textContent=desserts[cur].name;note.textContent=desserts[cur].note;action(order,cur);
}
function go(i,manual){if(opened)closeDetail(false);cur=mod(i);render();schedule(1900);}
function openDetail(){opened=true;touched=Date.now();document.getElementById('nbTreatDetailName').textContent=desserts[cur].name;document.getElementById('nbTreatDetailNote').textContent=desserts[cur].note;action(document.getElementById('nbTreatDetailOrder'),cur);var wa=document.getElementById('nbTreatWhatsApp');wa.href=whatsapp(cur);wa.hidden=cur!==0;if(items[cur].bakeryAnimation)items[cur].bakeryAnimation.setOpen(true);if(items[cur].bakeryImage)items[cur].bakeryImage.src='assets/treats/brownies-blondies-exploded.png';detail.hidden=false;stage.classList.add('nb-detail-open');clearTimeout(timer);timer=null;render();close.focus({preventScroll:true});}
function closeDetail(focus){if(items[cur].bakeryAnimation)items[cur].bakeryAnimation.setOpen(false);if(items[cur].bakeryImage)items[cur].bakeryImage.src=desserts[cur].img;opened=false;detail.hidden=true;stage.classList.remove('nb-detail-open');render();schedule(700);if(focus!==false)items[cur].focus({preventScroll:true});}
close.addEventListener('click',function(){closeDetail(true);});
document.getElementById('nbTreatPrev').addEventListener('click',function(){go(cur-1,true);});
document.getElementById('nbTreatNext').addEventListener('click',function(){go(cur+1,true);});
picker.addEventListener('change',function(){go(Number(picker.value),true);});
section.addEventListener('keydown',function(e){if(e.key==='Escape'&&opened){closeDetail(true);}else if(!opened&&e.target!==picker&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(cur+(e.key==='ArrowRight'?1:-1),true);}});
var startX=0,startY=0,lastSwipe=0;
stage.addEventListener('touchstart',function(e){startX=e.changedTouches[0].clientX;startY=e.changedTouches[0].clientY;},{passive:true});
stage.addEventListener('touchend',function(e){if(opened||e.target.closest('.nb-runway-detail'))return;var dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){lastSwipe=Date.now();go(cur+(dx<0?1:-1),true);}},{passive:true});
stage.addEventListener('wheel',function(e){if(opened)return;var dx=e.shiftKey?e.deltaY:e.deltaX;if(Math.abs(dx)<15||(!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(dx)))return;e.preventDefault();if(Date.now()-lastWheel<650)return;lastWheel=Date.now();go(cur+(dx>0?1:-1),true);},{passive:false});
// Start on entry, advance after a 0.7s hold, and resume after each 1.2s slide.
function schedule(delay){
 clearTimeout(timer);timer=null;
 if(!visible||opened||document.hidden||reduced.matches)return;
 timer=setTimeout(function(){timer=null;if(visible&&!opened&&!document.hidden&&!reduced.matches)go(cur+1,false);},delay);
}
function activate(on){if(visible===on)return;visible=on;schedule(700);}
render();requestAnimationFrame(function(){requestAnimationFrame(function(){track.classList.remove('is-initial');});});
if('IntersectionObserver'in window)new IntersectionObserver(function(entries){activate(entries[0].isIntersecting&&entries[0].intersectionRatio>=.15);},{threshold:[0,.15]}).observe(stage);else activate(true);
document.addEventListener('visibilitychange',function(){schedule(700);});
window.addEventListener('resize',render,{passive:true});if(reduced.addEventListener)reduced.addEventListener('change',function(){schedule(700);});
})();