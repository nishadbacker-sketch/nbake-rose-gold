
const URL_ = "https://www.nbake.in/";
const mix=(a,b,p)=>`color-mix(in srgb,${a} ${p}%,${b})`;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

// Touch the artwork to preview layers; tap the title/enquiry to navigate.
// Ignore swipes and scrolling, and never use viewport entry to open a product.
function bindCakePreview(card,stage,set){
  const mobile=matchMedia("(hover: none) and (pointer: coarse)");
  let opened=false,timer=null,visible=false,eligible=false,manual=false;
  const change=v=>{opened=v;set(v)};
  const cancel=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
  const reset=()=>{cancel();manual=false;change(false)};
  const update=(inView,ratio)=>{
    visible=inView;eligible=inView&&ratio>=.55;
    if(!mobile.matches){cancel();return}
    if(!visible){reset();return}
    if(!eligible){cancel();return}
    if(!manual&&!opened&&timer===null){
      timer=setTimeout(()=>{timer=null;if(mobile.matches&&visible&&eligible&&!manual&&!document.hidden)change(true)},1500);
    }
  };
  const measure=()=>{const r=stage.getBoundingClientRect();const area=Math.max(0,Math.min(r.bottom,window.innerHeight)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,window.innerWidth)-Math.max(r.left,0));update(area>0,area/(r.width*r.height||1))};
  if('IntersectionObserver' in window){new IntersectionObserver(entries=>{for(const entry of entries)update(entry.isIntersecting&&entry.intersectionRatio>0,entry.intersectionRatio)},{threshold:[0,.55]}).observe(stage)}else{window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});measure()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel()}else{measure()}});
  card.addEventListener("pointerenter",e=>{if(!mobile.matches&&e.pointerType!=="touch"){cancel();change(true)}});
  card.addEventListener("pointerleave",e=>{if(!mobile.matches&&e.pointerType!=="touch"){change(false)}});
  card.addEventListener("focus",()=>{if(!mobile.matches){cancel();change(true)}});
  card.addEventListener("blur",()=>{if(!mobile.matches){change(false)}});
  stage.addEventListener("click",e=>{
    if(!mobile.matches && e.pointerType!=="touch")return;
    e.preventDefault();e.stopPropagation();
    manual=true;cancel();change(!opened);
  });
}


/* Cake data: layers bottom→top [label,colour,height,(ball)], bits [colour,shape,size] */
const CAKES=[
 {n:"Chocolate Truffle",s:"Sponge, ganache, mousse, glaze",l:[["Chocolate sponge","#5A3326",38],["Chocolate ganache","#33190F",20],["Chocolate mousse","#7A4A38",28],["Chocolate glaze","#24100A",14]],b:[["#3B1D12","c",12],["#8A5A40","r",6],["#3B1D12","c",16],["#8A5A40","r",8],["#3B1D12","c",10],["#8A5A40","r",5]]},
 {n:"Strawberry Cake",s:"Sponge, cream, fruit, frosting",l:[["Sponge","#F4D9C4",32],["Strawberry cream","#F9D3D9",20],["Fruit filling","#D94A5E",14],["Sponge","#F4D9C4",30],["Frosting","#FBE9EC",20]],b:[["#D62F4B","r",20],["#5A8F4A","l",14],["#D62F4B","r",16],["#5A8F4A","l",12],["#D62F4B","r",18],["#E86F83","r",8]]},
 {n:"Pistachio Cake",s:"Sponge, pistachio cream, frosting",l:[["Sponge","#E6DFB0",32],["Pistachio cream","#A9C27A",22],["Filling","#86A25C",14],["Frosting","#CBDCA8",26]],b:[["#8FAE5B","c",12],["#6E8F3F","r",9],["#A9C27A","c",14],["#6E8F3F","r",8],["#8FAE5B","c",10],["#C4D8A0","r",7]]},
 {n:"Lotus Biscoff",s:"Sponge, caramel, Biscoff cream",l:[["Sponge","#D9A66E",32],["Caramel filling","#B8742E",16],["Biscoff cream","#E0B58C",26],["Biscuit topping","#A3622E",12]],b:[["#C58A4C","c",20],["#8B5424","r",6],["#C58A4C","c",16],["#8B5424","r",8],["#C58A4C","c",18],["#8B5424","r",5]]},
 {n:"Red Velvet",s:"Velvet sponge, cream cheese frosting",l:[["Red velvet sponge","#A3202D",34],["Cream cheese","#FBF1EA",16],["Red velvet sponge","#A3202D",30],["Cream cheese frosting","#FBF1EA",22]],b:[["#8F1A26","r",8],["#B02536","r",12],["#8F1A26","r",6],["#B02536","r",9],["#8F1A26","r",10],["#B02536","r",6]]},
 {n:"Black Forest",s:"Sponge, whipped cream, cherries",l:[["Chocolate sponge","#4A2A20",32],["Whipped cream","#FAF1EC",18],["Cherry filling","#A3122B",14],["Whipped cream","#FAF1EC",26]],b:[["#B0102C","r",20],["#2B1710","s",14],["#B0102C","r",16],["#2B1710","s",12],["#B0102C","r",18],["#2B1710","s",10]]},
 {n:"Blueberry Cake",s:"Sponge, blueberry filling, cream",l:[["Sponge","#EBD9E8",32],["Blueberry filling","#5B5BA8",16],["Cream","#F4EDF6",28],["Blueberry topping","#3E3E86",14]],b:[["#4A4F9C","r",16],["#4A4F9C","r",12],["#6A6FBA","r",14],["#4A4F9C","r",18],["#6A6FBA","r",10],["#4A4F9C","r",13]]},
 {n:"Tender Coconut",s:"Sponge, coconut cream and filling",l:[["Sponge","#F5E8D0",34],["Coconut cream","#FCF6EC",20],["Coconut filling","#EAD8B6",16],["Frosting","#FFFFFF",24]],b:[["#FFF8EC","s",16],["#EAD8B6","s",12],["#FFF8EC","s",14],["#EAD8B6","s",10],["#FFF8EC","s",18],["#EAD8B6","s",9]]}
];
const TREATS=[
 {n:"Brownies & Blondies",s:"Rich chocolate brownies & golden blondies",w:1.1,l:[["Brownie layer","#4A2A1E",28],["Blondie layer","#D8A867",28],["Chocolate topping","#2D170F",14]],b:[["#2D170F","c",14],["#E8C48C","c",12],["#2D170F","c",10],["#E8C48C","c",14],["#2D170F","c",16],["#E8C48C","c",9]]},
 {n:"Cupcakes",s:"Little cakes with beautifully piped frosting",w:.8,l:[["Cupcake base","#E8C9A0",30],["Filling","#C98E92",14],["Frosting","#F6D4D6",36]],b:[["#C8A765","r",6],["#E87A8C","c",8],["#8FB4D9","c",8],["#C8A765","r",6],["#E87A8C","c",8],["#8FB4D9","r",6]]},
 {n:"Cake Pops",s:"Bite-sized cake treats on a stick",w:.62,l:[["Cake centre","#8A5A3A",60,1],["Chocolate coating","#E7A3AB",60,1],["Decorative topping","#C8A765",34,1]],b:[["#C8A765","r",7],["#FFFFFF","r",6],["#E87A8C","r",7],["#C8A765","r",5],["#FFFFFF","r",7],["#E87A8C","r",6]]},
 {n:"Cake Sickle",s:"Decorated chocolate-coated cake treats",w:.75,l:[["Cake filling","#C98E92",40],["Chocolate shell","#4A2A1E",26],["Decorations","#C8A765",12]],b:[["#C8A765","r",8],["#F3DDD9","c",8],["#C8A765","c",10],["#F3DDD9","r",7],["#C8A765","r",6],["#F3DDD9","c",9]]},
 {n:"Donuts",s:"Soft donuts with delightful glazes",w:1.1,l:[["Dough","#D9A86C",30],["Filling","#B7324A",14],["Glaze","#F2B8C0",16],["Toppings","#FFFFFF",6]],b:[["#E87A8C","c",7],["#8FB4D9","c",7],["#C8A765","c",7],["#FFFFFF","c",7],["#E87A8C","c",7],["#C8A765","c",7]]},
 {n:"Cookies",s:"Classic cookies & chocolate chip favourites",w:1.1,l:[["Cookie base","#D9A86C",14],["Cookie pieces","#C48A4C",14],["Chocolate chips","#4A2A1E",12]],b:[["#3B1D12","c",12],["#3B1D12","c",9],["#3B1D12","c",14],["#3B1D12","c",10],["#3B1D12","c",11],["#3B1D12","c",8]]},
];
const CATS=[["Cakes for Her","#E8B4BC","#F8E4E6","#C8A765"],["Cakes for Him","#3A2420","#8A5A3A","#C8A765"],["Boys’ Cakes","#8FB4D9","#F4EDE4","#4A6FA5"],["Girls’ Cakes","#F2B8C0","#FBE4E8","#D98FA0"],["Birthday Cakes","#F6D4A8","#F2B8C0","#E8C86A"],["Baby Shower","#DCCFE8","#F8EFE6","#B7D8D0"],["Wedding Cakes","#FBF6EF","#F3E3DC","#C8A765"],["Engagement Cakes","#E8B4BC","#FBF6EF","#B93A55"],["Anniversary Cakes","#7A2A3A","#F3D7D6","#C8A765"],["Special Events","#C8A765","#3A2420","#F3DDD9"]]
 .map(([n,a,b,c])=>(c=c=="#C8A765"?"#B9786F":c,a=a=="#C8A765"?"#B9786F":a,{n,s:"",w:.8,lab:0,l:[["",a,26],["",b,22],["",c,18]],b:[[c,"r",9],[b,"c",9],[c,"c",8],[a,"r",8],[c,"r",6],[b,"c",7]]}));


/* Engine */
function build(el,d,o){
  const W=o.W*(d.w||1), k=o.k, gap=o.g, e=Math.round(W*.09);
  const hs=d.l.map(x=>x[2]*k), off=[]; let tot=0;
  hs.forEach((h,i)=>{const r=d.l[i][7];const o0=r!=null?r*k:tot;off.push(o0);tot=Math.max(tot,o0+h);});
  const rig=document.createElement("div"); rig.className="rig";
  rig.style.cssText=`width:${W}px;height:${tot}px;left:${o.cx}`; rig.style.marginLeft=`${-W/2}px`;
  const sh=document.createElement("div"); sh.className="sh"; rig.append(sh);
  const layers=[],labs=[],bits=[];
  d.l.forEach(([name,c,,ball,img,lx,lw],i)=>{
    const L=document.createElement("div"); L.className="layer"+(ball?" ball":"")+(i==d.l.length-1?" top":"");
    L.style.cssText=`height:${hs[i]}px;--e:${e}px;--t:${mix(c,"#fff",80)};background:linear-gradient(90deg,${mix(c,"#000",78)},${c} 38%,${mix(c,"#fff",85)} 58%,${mix(c,"#000",80)})`;
    if(ball){L.style.background=`radial-gradient(circle at 35% 30%,${mix(c,"#fff",70)},${c} 55%,${mix(c,"#000",75)})`;L.style.width=L.style.height=hs[i]+"px";L.style.left=(W-hs[i])/2+"px";}
    if(img){L.className="layer photo";L.style.cssText=`height:${hs[i]}px;background:url(${img}) center/100% 100% no-repeat;box-shadow:none;border-radius:0;width:${lw}px;left:${lx}px`;}
    rig.append(L);layers.push(L);
    if(o.lab!==0&&d.lab!==0){const t=document.createElement("div");t.className="lab";t.textContent=name;t.style.left=W+(ball?10:18)+"px";rig.append(t);labs.push(t);}
  });
  d.b.forEach(([c,t,s])=>{
    const b=document.createElement("div");b.className="bit";const z=o.k>.9?1.3:1;
    const sz=s*z;b.style.cssText=`width:${sz}px;height:${sz}px;margin:${-sz/2}px;background:${c};`+(t=="r"?"border-radius:50%;":t=="c"?"border-radius:3px;":t=="s"?"clip-path:polygon(0 100%,50% 0,100% 90%);":"border-radius:50% 0 50% 0;");
    rig.append(b);bits.push(b);
  });
  el.append(rig);
  const n=bits.length;
  bits.forEach((b,i)=>{gsap.set(b,{x:(i%3-1)*W*.22,y:-6,z:0,scale:.55,rotation:i*40,opacity:0});});
  const tl=gsap.timeline({paused:true,defaults:{ease:"power3.out"}});
  layers.forEach((L,i)=>{gsap.set(L,{y:-off[i],z:(d.l[0][4]&&i==0)?12:i*.4});const e=d.l[i][9];tl.to(L,{y:-(off[i]+(e!=null?e:i*gap)),duration:.9},i*.07);if(d.l[i][8]){gsap.set(L,{opacity:0});tl.to(L,{opacity:1,duration:.45},i*.07+.05);}});
  labs.forEach((t,i)=>{gsap.set(t,{y:-(off[i]+hs[i]/2)-9});tl.to(t,{y:-(off[i]+hs[i]/2+(d.l[i][9]!=null?d.l[i][9]:i*gap))-9,opacity:1,duration:.8},.15+i*.07);});
  const exs=d.l.map((l,i)=>l[9]!=null?l[9]:i*gap),Hx=Math.max(...off.map((o,i)=>o+exs[i]+hs[i])),Lm=Math.min(...off.map((o,i)=>o+exs[i]));
  bits.forEach((b,i)=>{const a=i/n*Math.PI*2+.4,side=Math.cos(a);
    tl.to(b,{x:side*W*.5,y:tot-(Lm+(Hx-Lm)*(.1+.8*((i*5)%n)/n)),z:Math.sin(a)*110,scale:1,opacity:1,rotation:i*40+120*(i%2?1:-1),duration:1,ease:"back.out(1.6)"},.1+i*.05);});
  tl.to(sh,{scaleX:1.25,opacity:.55,duration:.9},0);
  tl.timeScale(reduce?8:1);
  const qx=gsap.quickTo(rig,"rotationY",{duration:.6,ease:"power2.out"}),qy=gsap.quickTo(rig,"rotationX",{duration:.6,ease:"power2.out"});
  const trg=o.trg||el;
  const open=()=>{tl.play();},close=()=>{tl.reverse();if(!reduce){qx(0);qy(0);}};
  if(o.runway)return {setOpen:v=>v?open():close()};
  bindCakePreview(trg,el,v=>v?open():close());
  trg.addEventListener("pointermove",ev=>{if(reduce||ev.pointerType==="touch"||matchMedia("(hover: none) and (pointer: coarse)").matches)return;const r=el.getBoundingClientRect();qx(((ev.clientX-r.left)/r.width-.5)*36);qy(-((ev.clientY-r.top)/r.height-.5)*18);});
}
function cards(id,list,o){
  const host=document.getElementById(id);
  list.forEach(d=>{
    const a=document.createElement("a");a.className="card";const isTreat=id==="g-treats";a.href=isTreat?"https://wa.me/917736342282?text="+encodeURIComponent("Hello N BAKE, I would like to enquire about "+d.n+"."):URL_;const isBrownies=isTreat&&d.n==="Brownies & Blondies";if(isBrownies){a.href="brownies-blondies.html";a.setAttribute("aria-label","Explore Brownies & Blondies packs")}else{a.setAttribute("aria-label",isTreat?"Enquire about "+d.n:d.n);if(isTreat){a.target="_blank";a.rel="noopener noreferrer"}}
    a.innerHTML=`<div class="stage"></div><div class="meta"><h3>${d.n}</h3>${d.s?`<span>${d.s}</span>`:""}${isTreat?`<span class="treat-explore">Click to Explore More</span>${isBrownies?"":`<span class="treat-enquire">Enquire on WhatsApp</span>`}`:""}</div>`;
    host.append(a);
    if(isTreat&&d.n==="Brownies & Blondies"){
      const stage=a.querySelector(".stage");
      stage.style.cssText="position:relative;overflow:hidden;aspect-ratio:3/4;height:auto;border-radius:8px";
      const original=new Image();original.alt="Stacked chocolate brownies and golden blondies";original.src="assets/treats/brownies-blondies.png";original.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .35s";stage.append(original);
      const exploded="assets/treats/brownies-blondies-exploded.png";
      const probe=new Image(),slices=[];let ready=false,active=false;
      const sync=()=>{const open=ready&&active;original.style.opacity=open?"0":"1";slices.forEach((el,j)=>{el.style.opacity=open?"1":"0";el.style.transform=open?"translateY(0)":"translateY("+((3.5-j)*7)+"%)";});};
      probe.onload=()=>{for(let j=0;j<8;j++){const el=document.createElement("div");el.setAttribute("aria-hidden","true");el.style.cssText="position:absolute;inset:0;background-image:url('"+exploded+"');background-size:contain;background-position:center;background-repeat:no-repeat;pointer-events:none;opacity:0;clip-path:inset("+(j*12.5)+"% 0 "+(100-(j+1)*12.5)+"% 0);transition:"+(reduce?"none":"transform .85s cubic-bezier(.2,.7,.2,1),opacity .4s ease")+";";stage.append(el);slices.push(el);}ready=true;sync();};probe.src=exploded;
      const set=v=>{active=v;sync();};
      bindCakePreview(a,stage,set);
    }else build(a.querySelector(".stage"),d,Object.assign({trg:a},o));
  });
}

if(document.getElementById("g-cakes")) cards("g-cakes",CAKES,{W:120,k:1.05,g:22,cx:"38%"});
if(document.getElementById("g-treats")) cards("g-treats",TREATS,{W:120,k:1.05,g:22,cx:"38%"});
// Occasion cards: desktop hover stays unchanged. Mobile opens only on intentional tap.
const occasionMobile=matchMedia("(max-width: 820px), (hover: none) and (pointer: coarse)");
let pendingOccasion=null;
function bindOccasionNavigation(card,stage,set,artReady){
  let pending=false,timer=null,generation=0;
  const reset=()=>{generation++;clearTimeout(timer);timer=null;pending=false;if(pendingOccasion===card)pendingOccasion=null;set(false)};
  card.addEventListener("pointerenter",e=>{if(!occasionMobile.matches&&e.pointerType!=="touch"&&!pending)set(true)});
  card.addEventListener("pointerleave",e=>{if(!occasionMobile.matches&&e.pointerType!=="touch"&&!pending)set(false)});
  card.addEventListener("focus",()=>{if(!occasionMobile.matches&&!pending)set(true)});
  card.addEventListener("blur",()=>{if(!occasionMobile.matches&&!pending)set(false)});
  card.addEventListener("click",async e=>{
    if(!occasionMobile.matches&&e.pointerType!=="touch")return;
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(pendingOccasion)return;
    pending=true;pendingOccasion=card;const token=++generation;
    // Keep the original visible until the exploded image is ready; avoid trapping a customer on a failed image.
    const loaded=await Promise.race([artReady,new Promise(resolve=>{timer=setTimeout(()=>resolve(false),4000)})]);
    if(token!==generation||!pending)return;
    clearTimeout(timer);timer=null;
    if(!loaded){location.assign(card.href);return}
    set(true);
    // The slices take .85s to separate. Hold the fully separated cake for one full second.
    timer=setTimeout(()=>{if(token===generation&&pending)location.assign(card.href)},(matchMedia("(prefers-reduced-motion: reduce)").matches?0:850)+1000);
  });
  window.addEventListener("pagehide",reset);
  window.addEventListener("pageshow",e=>{if(e.persisted)reset()});
}

// Original photographs with animated horizontal slices of exploded artwork.
const occasionSlugs=["for-her","for-him","boys","girls","birthday","baby-shower","wedding","engagement","anniversary","special-events"];
const occasionLabels=[[[8,"right","Cake Topper","For Her"],[34,"left","Frosting","Velvety Buttercream"],[52,"right","Cream Layer","Rose Cream"],[62,"left","Sponge Layer","Vanilla Sponge"],[72,"right","Filling","Rose Cream"],[82,"left","Sponge Layer","Vanilla Sponge"]],[[10,"right","Cake Topper","For Him"],[31,"left","Frosting","Chocolate Buttercream"],[48,"right","Sponge Layer","Chocolate Sponge"],[59,"left","Filling","Chocolate Ganache"],[75,"right","Cream Layer","Signature Cream"]],[[10,"right","Decorations","Space Theme"],[24,"left","Frosting","Buttercream"],[39,"right","Sponge Layer","Chocolate Sponge"],[49,"left","Filling","Chocolate Cream"],[60,"right","Cream Layer","Vanilla Cream"]],[[15,"right","Decorations","Rosette Buttercream"],[28,"left","Artwork","Princess Theme"],[38,"right","Sponge Layer","Vanilla Sponge"],[48,"left","Filling","Vanilla Cream"],[65,"right","Frosting","Fondant Finish"]],[[8,"right","Cake Topper","Happy Birthday"],[30,"left","Frosting","Buttercream"],[43,"right","Sponge Layer","Vanilla Sponge"],[53,"left","Cream Layer","Vanilla Cream"],[65,"right","Filling","Milk Cream"]],[[8,"right","Cake Topper","Baby Shower"],[29,"left","Frosting","Buttercream"],[45,"right","Sponge Layer","Vanilla Sponge"],[57,"left","Cream Layer","Vanilla Cream"],[73,"right","Filling","Strawberry Cream"]],[[8,"right","Cake Topper","A New Beginning"],[23,"left","Decorations","Sugar Flowers"],[36,"right","Sponge Layer","Vanilla Sponge"],[48,"left","Filling","Rich Cream"],[65,"right","Sponge Layer","Chocolate Sponge"]],[[9,"right","Cake Topper","Engagement"],[22,"left","Decorations","Floral Details"],[38,"right","Frosting","Fondant Finish"],[52,"left","Sponge Layer","Vanilla Sponge"],[64,"right","Cream Layer","Rich Cream"],[75,"left","Filling","Strawberry Cream"]],[[8,"right","Cake Topper","Happy Anniversary"],[30,"left","Frosting","Buttercream"],[49,"right","Sponge Layer","Vanilla Sponge"],[58,"left","Cream Layer","Vanilla Cream"],[68,"right","Sponge Layer","Chocolate Sponge"],[77,"left","Filling","Chocolate Ganache"]],[[9,"right","Cake Topper","Eid Mubarak"],[33,"left","Frosting","Buttercream"],[52,"right","Sponge Layer","Vanilla Sponge"],[60,"left","Cream Layer","Rich Cream"],[69,"right","Sponge Layer","Chocolate Sponge"],[77,"left","Filling","Chocolate Ganache"]]];
const host=document.getElementById("g-cats");
occasionSlugs.forEach((slug,i)=>{
 const card=document.createElement("a");card.className="card";card.href="https://www.nbake.in/collection.html?occasion="+encodeURIComponent(slug);card.setAttribute("aria-label",CATS[i].n);
 card.innerHTML='<div class="stage"></div><div class="meta"><h3>'+CATS[i].n+'</h3><span>Click to Explore More</span></div>';host.append(card);
 const stage=card.querySelector(".stage");stage.style.cssText="position:relative;height:auto;aspect-ratio:3/4;border-radius:8px;overflow:hidden;";
 const original=new Image();original.alt=CATS[i].n;original.src="assets/Occasion-original/"+slug+".png";original.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .35s;";stage.append(original);
 // Normalize visible photo bounds without changing aspect ratio or clipping.
 const normalizeOriginal=()=>{try{const c=document.createElement("canvas");c.width=original.naturalWidth;c.height=original.naturalHeight;const ctx=c.getContext("2d");ctx.drawImage(original,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){if(d[(y*c.width+x)*4+3]>32){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}if(r<l)return;const w=r-l+1,h=b-t+1;const out=document.createElement("canvas");out.width=600;out.height=800;const k=Math.min((slug==="girls"?580:540)/w,(slug==="girls"?760:720)/h);out.getContext("2d").drawImage(c,l,t,w,h,(600-w*k)/2,(slug==="girls"?780:760)-h*k,w*k,h*k);original.src=out.toDataURL("image/png");}catch(e){/* retain original on unsupported canvas */}};
 if(original.complete&&original.naturalWidth)normalizeOriginal();else original.addEventListener("load",normalizeOriginal,{once:true});
 const exploded="assets/NBAKE-occasion-exploded-PNGs/"+slug+"-exploded.png";
 const probe=new Image();const slices=[];let ready=false,active=false;
 let resolveArt;const artReady=new Promise(resolve=>{resolveArt=resolve});
 const labels=occasionLabels[i].map(([y,side,title,desc])=>{const el=document.createElement("div");el.className="hero-label "+side;el.style.cssText="--ly:"+y+"%;font-size:clamp(7px,.65vw,11px);z-index:5;width:23%;";const strong=document.createElement("strong");strong.textContent=title;const span=document.createElement("span");span.textContent=desc;el.append(strong,span);stage.append(el);return el;});
 const sync=()=>{const open=ready&&active;labels.forEach(el=>{el.style.opacity="0";el.style.transitionDelay="0s";});original.style.opacity=open?"0":"1";slices.forEach((el,j)=>{el.style.opacity=open?"1":"0";el.style.transform=open?"translateY(0)":"translateY("+((3.5-j)*7)+"%)";});};
 probe.onload=()=>{for(let j=0;j<8;j++){const el=document.createElement("div");el.setAttribute("aria-hidden","true");el.style.cssText="position:absolute;inset:0;background-image:url('"+exploded+"');background-size:contain;background-position:center;background-repeat:no-repeat;pointer-events:none;opacity:0;clip-path:inset("+(j*12.5)+"% 0 "+(100-(j+1)*12.5)+"% 0);transition:"+(reduce?"none":"transform .85s cubic-bezier(.2,.7,.2,1),opacity .4s ease")+";";stage.append(el);slices.push(el);}ready=true;sync();resolveArt(true);};probe.onerror=()=>resolveArt(false);probe.src=exploded;
 const set=v=>{active=v;sync();};
 bindOccasionNavigation(card,stage,set,artReady);
});
