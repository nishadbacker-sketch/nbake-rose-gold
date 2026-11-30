/* N BAKE background audio — one playback per browser tab session, no visible controls.
   Audible autoplay is attempted but subject to each browser's autoplay policy.
   When blocked, the first visitor gesture starts the music without a dedicated button.
*/
(()=>{
 "use strict";
 if(document.getElementById("nbake-background-audio"))return;
 const sessionKey="nbake-music-played";
 try{if(sessionStorage.getItem(sessionKey)==="1")return;}catch(e){/* Storage may be disabled. */}
 const markPlayed=()=>{try{sessionStorage.setItem(sessionKey,"1");}catch(e){/* Once per page when storage is unavailable. */}};
 const audio=document.createElement("audio");
 audio.id="nbake-background-audio";
 audio.src=new URL("assets/audio/nbake-original-audio.mp3",document.baseURI).href;
 audio.preload="auto";
 audio.loop=false;
 audio.volume=.18;
 audio.setAttribute("aria-hidden","true");
 audio.style.display="none";
 document.body.append(audio);
 let started=false;
 let pending=false;
 const begin=()=>{
   if(started||pending||document.hidden)return;
   pending=true;
   const attempt=audio.play();
   if(attempt&&typeof attempt.then==="function"){
     attempt.then(()=>{started=true;markPlayed();removeGestureListeners();})
       .catch(()=>{/* Browser blocked autoplay or file unavailable; retry on user gesture. */})
       .finally(()=>{pending=false;});
   }else{started=!audio.paused;pending=false;if(started){markPlayed();removeGestureListeners();}}
 };
 const onGesture=()=>{if(!started)begin();};
 const removeGestureListeners=()=>{
   document.removeEventListener("pointerdown",onGesture,true);
   document.removeEventListener("keydown",onGesture,true);
   document.removeEventListener("touchstart",onGesture,true);
 };
 document.addEventListener("pointerdown",onGesture,{capture:true,passive:true});
 document.addEventListener("keydown",onGesture,true);
 document.addEventListener("touchstart",onGesture,{capture:true,passive:true});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!started)begin();});
 begin();
})();