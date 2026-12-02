(()=>{
const h=document.getElementById('hero');if(!h)return;
let pinned=false,firstTouch=false,heroVisible=true,timer=null;
const inView=()=>{const r=h.getBoundingClientRect();return r.bottom>0&&r.top<window.innerHeight};
const mobile=()=>matchMedia('(hover: none) and (pointer: coarse)').matches;
const set=v=>{h.classList.toggle('is-open',v);h.setAttribute('aria-pressed',String(v))};
const cancel=()=>{clearTimeout(timer);timer=null};
const reveal=()=>{firstTouch=true;pinned=true;cancel();timer=setTimeout(()=>{timer=null;if(heroVisible&&inView()&&pinned)set(true)},500)};
const first=e=>{if(firstTouch||!heroVisible||!inView())return;if(e.type==='pointerdown'&&e.pointerType!=='touch'&&!mobile())return;if(e.type==='touchstart'||e.pointerType==='touch'||mobile()){reveal()}};
document.addEventListener('touchstart',first,{capture:true,passive:true});
document.addEventListener('pointerdown',first,{capture:true,passive:true});
h.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!mobile())set(true)});
h.addEventListener('pointerleave',e=>{if(!mobile()&&e.pointerType!=='touch'&&!pinned)set(false)});
h.addEventListener('click',e=>{if(mobile()||e.pointerType==='touch'){if(!firstTouch){reveal()}return}pinned=!pinned;set(pinned)});
h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pinned=!pinned;set(pinned)}else if(e.key==='Escape'){pinned=false;cancel();set(false)}});
h.addEventListener('blur',()=>{if(!mobile()&&!pinned)set(false)});
// Restore the assembled cake as soon as its artwork leaves the viewport.
const updateVisibility=visible=>{heroVisible=visible;if(!visible){firstTouch=false;pinned=false;cancel();set(false)}};
if('IntersectionObserver' in window){new IntersectionObserver(entries=>{for(const entry of entries)updateVisibility(entry.isIntersecting&&entry.intersectionRatio>0)},{threshold:0}).observe(h)}else{window.addEventListener('scroll',()=>updateVisibility(inView()),{passive:true});window.addEventListener('resize',()=>updateVisibility(inView()),{passive:true})}
})();