/* N BAKE music: user-controlled playback of the uploaded original MP3. */
(()=>{
 "use strict";
 if(document.getElementById("nbake-music-control"))return;
 const audio=document.createElement("audio");
 audio.src="assets/audio/nbake-original-audio.mp3";
 audio.preload="none";audio.loop=true;audio.volume=.18;
 audio.setAttribute("aria-hidden","true");
 document.body.append(audio);
 const style=document.createElement("style");
 style.textContent=`
 #nbake-music-control{position:fixed;z-index:9995;bottom:max(18px,env(safe-area-inset-bottom));left:max(16px,env(safe-area-inset-left));display:flex;align-items:center;gap:9px;border:1px solid #ba827b;border-radius:99px;padding:10px 15px;background:rgba(255,248,246,.97);box-shadow:0 8px 26px rgba(79,31,39,.15);color:#773d45;font:600 12px Jost,Arial,sans-serif;letter-spacing:.035em;cursor:pointer;transition:transform .2s ease,box-shadow .2s ease}
 #nbake-music-control:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(79,31,39,.22)}
 #nbake-music-control:focus-visible{outline:3px solid #8b3c4d;outline-offset:3px}
 #nbake-music-control svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 #nbake-music-status{position:fixed;z-index:9995;bottom:75px;left:16px;max-width:260px;padding:9px 12px;border-radius:12px;background:#fff8f6;color:#773d45;box-shadow:0 3px 12px rgba(79,31,39,.16);font:12px Jost,Arial,sans-serif}
 @media(prefers-reduced-motion:reduce){#nbake-music-control{transition:none}}
 @media print{#nbake-music-control,#nbake-music-status{display:none!important}}
 `;
 document.head.append(style);
 const button=document.createElement("button");button.id="nbake-music-control";button.type="button";
 button.setAttribute("aria-label","Play N BAKE background music");button.setAttribute("aria-pressed","false");
 const symbol=document.createElement("span"),label=document.createElement("span");
 symbol.setAttribute("aria-hidden","true");
 button.append(symbol,label);document.body.append(button);
 const play='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
 const pause='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
 const paint=()=>{const active=!audio.paused;symbol.innerHTML=active?pause:play;label.textContent=active?"Pause Music":"Play Music";button.setAttribute("aria-label",active?"Pause N BAKE background music":"Play N BAKE background music");button.setAttribute("aria-pressed",String(active));};
 let notice;
 button.addEventListener("click",async()=>{
   if(!audio.paused){audio.pause();return;}
   try{await audio.play();if(notice){notice.remove();notice=null;}}
   catch(_error){audio.pause();if(!notice){notice=document.createElement("div");notice.id="nbake-music-status";notice.setAttribute("role","status");document.body.append(notice);}notice.textContent="Music isn't available yet. Please check that the N BAKE audio file has been published.";}
   paint();
 });
 audio.addEventListener("pause",paint);audio.addEventListener("play",paint);
 paint();
})();