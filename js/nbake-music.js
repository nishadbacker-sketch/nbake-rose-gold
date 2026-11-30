/* N BAKE audio: one complete automatic playback per tab session, resume across pages. */
(()=>{
"use strict";
if(document.getElementById("nbake-background-audio"))return;
const doneKey="nbake-music-completed-v2",positionKey="nbake-music-position-v2",muteKey="nbake-music-muted";
const read=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}};
const save=(k,v)=>{try{sessionStorage.setItem(k,String(v))}catch(e){}};
let completed=read(doneKey)==="1",muted=read(muteKey)==="1",pending=false,playing=false,failed=false;
let position=Math.max(0,Number(read(positionKey))||0);
const audio=document.createElement("audio");
audio.id="nbake-background-audio";
audio.src=new URL("assets/audio/nbake-original-audio.mp3",document.baseURI).href;
audio.preload=completed?"none":"auto";audio.loop=false;audio.volume=.18;audio.muted=muted;
audio.setAttribute("aria-hidden","true");audio.style.display="none";document.body.append(audio);
const style=document.createElement("style");style.textContent="#nbake-mute-control{position:fixed;left:16px;bottom:16px;z-index:9999;display:flex;align-items:center;justify-content:center;gap:7px;padding:10px 13px;border:1px solid #b98089;border-radius:24px;background:#fff7f5;color:#925962;font:500 12px Jost,sans-serif;line-height:1.2;cursor:pointer;box-shadow:0 3px 12px #57252c22}#nbake-mute-control svg{width:17px;height:17px;flex-shrink:0}#nbake-mute-control:focus-visible{outline:2px solid #925962;outline-offset:3px}@media(max-width:700px){#nbake-mute-control{left:10px;bottom:10px;padding:9px 11px}}";document.head.append(style);
const button=document.createElement("button");button.id="nbake-mute-control";button.type="button";
const update=()=>{
 const label=muted?"Unmute":completed?"Replay music":failed?"Play music":"Mute";
 const symbol=muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>';
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+symbol+'</svg><span>'+label+'</span>';
 button.setAttribute("aria-label",label==="Mute"||label==="Unmute"?label+" background music":label);button.title=label;
};
update();document.body.append(button);
const restore=()=>{if(position>0&&Number.isFinite(audio.duration)&&position<audio.duration){try{audio.currentTime=position}catch(e){}}};
audio.addEventListener("loadedmetadata",restore,{once:true});
const persist=()=>{if(!completed&&Number.isFinite(audio.currentTime)&&audio.currentTime>0){position=audio.currentTime;save(positionKey,position)}};
audio.addEventListener("timeupdate",persist);window.addEventListener("pagehide",persist);
audio.addEventListener("playing",()=>{playing=true;failed=false;update()});
audio.addEventListener("pause",()=>{playing=false;persist()});
audio.addEventListener("ended",()=>{playing=false;completed=true;save(doneKey,"1");save(positionKey,"0");update()});
audio.addEventListener("error",()=>{pending=false;playing=false;failed=true;update()});
const begin=()=>{
 if(completed||pending||playing||muted||document.hidden)return;
 pending=true;
 try{const result=audio.play();if(result&&typeof result.then==="function"){result.then(()=>{failed=false;update()}).catch(()=>{failed=true;update()}).finally(()=>{pending=false})}else{pending=false}}catch(e){pending=false;failed=true;update()}
};
const gesture=e=>{if(!button.contains(e.target))begin()};
button.addEventListener("click",()=>{
 if(muted){muted=false;audio.muted=false;save(muteKey,"0");update();begin();return}
 if(completed){completed=false;position=0;save(doneKey,"0");save(positionKey,"0");try{audio.currentTime=0}catch(e){};update();begin();return}
 if(failed||(!playing&&audio.paused)){failed=false;update();begin();return}
 muted=true;audio.muted=true;save(muteKey,"1");audio.pause();update();
});
document.addEventListener("pointerdown",gesture,{capture:true,passive:true});document.addEventListener("keydown",gesture,true);document.addEventListener("touchstart",gesture,{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)persist();else begin()});
begin();
})();