/* N BAKE background audio — play once per tab session, with accessible mute control. */
(()=>{
 "use strict";
 if(document.getElementById("nbake-background-audio"))return;
 const sessionKey="nbake-music-played",muteKey="nbake-music-muted";
 const read=key=>{try{return sessionStorage.getItem(key)==="1"}catch(e){return false}};
 const save=(key,value)=>{try{sessionStorage.setItem(key,value?"1":"0")}catch(e){}};
 let started=read(sessionKey),pending=false,muted=read(muteKey);
 const audio=document.createElement("audio");
 audio.id="nbake-background-audio";
 audio.src=new URL("assets/audio/nbake-original-audio.mp3",document.baseURI).href;
 audio.preload=started||muted?"none":"auto";
 audio.loop=false;
 audio.volume=.18;
 audio.muted=muted;
 audio.setAttribute("aria-hidden","true");
 audio.style.display="none";
 document.body.append(audio);
 const style=document.createElement("style");
 style.textContent="#nbake-mute-control{position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;align-items:center;justify-content:center;gap:7px;padding:10px 13px;border:1px solid #b98089;border-radius:24px;background:#fff7f5;color:#925962;font:500 12px Jost,sans-serif;line-height:1.2;cursor:pointer;box-shadow:0 3px 12px #57252c22}#nbake-mute-control svg{width:17px;height:17px;flex-shrink:0}#nbake-mute-control:focus-visible{outline:2px solid #925962;outline-offset:3px}@media(max-width:700px){#nbake-mute-control{right:10px;bottom:10px;padding:9px 11px}}";
 document.head.append(style);
 const button=document.createElement("button");
 button.id="nbake-mute-control";button.type="button";
 const updateButton=()=>{
  const symbol=muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>';
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+symbol+'</svg><span>'+(muted?"Unmute":"Mute")+'</span>';
  button.setAttribute("aria-label",muted?"Unmute background music":"Mute background music");
  button.title=muted?"Unmute background music":"Mute background music";
 };
 updateButton();document.body.append(button);
 const removeGestureListeners=()=>{
   document.removeEventListener("pointerdown",onGesture,true);
   document.removeEventListener("keydown",onGesture,true);
   document.removeEventListener("touchstart",onGesture,true);
 };
 const markStarted=()=>{started=true;save(sessionKey,true);removeGestureListeners()};
 const begin=()=>{
   if(started||pending||muted||document.hidden||read(sessionKey))return;
   pending=true;
   try{
     const attempt=audio.play();
     if(attempt&&typeof attempt.then==="function"){
       attempt.then(markStarted).catch(()=>{}).finally(()=>{pending=false});
     }else{pending=false;if(!audio.paused)markStarted()}
   }catch(e){pending=false}
 };
 const onGesture=ev=>{if(!button.contains(ev.target))begin()};
 button.addEventListener("click",()=>{
   muted=!muted;audio.muted=muted;save(muteKey,muted);updateButton();
   if(!muted)begin();
 });
 if(!started){
   document.addEventListener("pointerdown",onGesture,{capture:true,passive:true});
   document.addEventListener("keydown",onGesture,true);
   document.addEventListener("touchstart",onGesture,{capture:true,passive:true});
   document.addEventListener("visibilitychange",()=>{if(!document.hidden)begin()});
   begin();
 }
})();