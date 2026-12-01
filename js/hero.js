(()=>{
const h=document.getElementById('hero');if(!h)return;
let pinned=false,firstTouch=false;
const mobile=()=>matchMedia('(hover: none) and (pointer: coarse)').matches;
const set=v=>{h.classList.toggle('is-open',v);h.setAttribute('aria-pressed',String(v))};
const first=e=>{if(firstTouch)return;if(e.type==='pointerdown'&&e.pointerType!=='touch'&&!mobile())return;if(e.type==='touchstart'||e.pointerType==='touch'||mobile()){firstTouch=true;pinned=true;set(true);document.removeEventListener('touchstart',first,true);document.removeEventListener('pointerdown',first,true)}};
document.addEventListener('touchstart',first,{capture:true,passive:true});
document.addEventListener('pointerdown',first,{capture:true,passive:true});
h.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!mobile())set(true)});
h.addEventListener('pointerleave',e=>{if(!mobile()&&e.pointerType!=='touch'&&!pinned)set(false)});
h.addEventListener('click',e=>{if(mobile()||e.pointerType==='touch'){if(!firstTouch){firstTouch=true;pinned=true;set(true)}return}pinned=!pinned;set(pinned)});
h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pinned=!pinned;set(pinned)}else if(e.key==='Escape'){pinned=false;set(false)}});
h.addEventListener('blur',()=>{if(!mobile()&&!pinned)set(false)});
})();