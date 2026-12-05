/* N BAKE direct GA4, basic consent mode, no ad storage. */
(function(){
'use strict';
if(window.__nbakeAnalytics)return;window.__nbakeAnalytics=true;
var id='G-D2C5VVB66Q',key='nbake-analytics-consent-v1',enabled=false,loaded=false;
window.dataLayer=window.dataLayer||[];
window.gtag=function(){window.dataLayer.push(arguments);};
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
function read(){try{return localStorage.getItem(key);}catch(e){return null;}}
function save(v){try{localStorage.setItem(key,v);}catch(e){}}
function start(){if(loaded)return;loaded=true;enabled=true;window['ga-disable-'+id]=false;
gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);}
if(read()==='yes')start();
document.addEventListener('click',function(e){
if(!enabled)return;var a=e.target instanceof Element?e.target.closest('a[href]'):null;if(!a)return;
var u;try{u=new URL(a.href,location.href);}catch(_){return;}
if(!['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname)&&u.protocol!=='whatsapp:')return;
var section=a.closest('section[id]'),card=a.closest('article'),label=card&&card.querySelector('[data-name],h3,p');
gtag('event','whatsapp_enquiry',{send_to:id,page_path:location.pathname,enquiry_placement:a.id==='nbake-whatsapp'?'floating_button':a.closest('footer')?'footer':section?section.id:'page',collection:location.pathname.replace(/^\//,'').replace(/\.html$/,'')||'home',product_name:label?label.textContent.trim().slice(0,100):'unspecified'});
},true);
function controls(){
var panel=document.createElement('div');panel.id='nbake-analytics-choice';panel.setAttribute('role','region');panel.setAttribute('aria-label','Analytics preferences');panel.style.cssText='position:fixed;bottom:14px;left:14px;max-width:min(340px,calc(100vw - 28px));z-index:10000;background:#fff7f5;color:#57252c;border:1px solid #d7aba8;border-radius:12px;padding:12px 14px;box-shadow:0 4px 20px #57252c20;font:14px/1.4 system-ui,sans-serif;text-align:left;box-sizing:border-box';
var p=document.createElement('p');p.style.margin='0 0 10px';p.textContent='Allow optional Google Analytics cookies to help N BAKE understand visits and enquiry clicks? Ordering works either way.';panel.appendChild(p);
function button(text){var b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='font:inherit;color:#57252c;background:#fff;border:1px solid #b98089;border-radius:8px;padding:7px 10px;margin-right:6px;cursor:pointer';return b;}
var accept=button('Allow analytics'),reject=button('No thanks');panel.append(accept,reject);document.body.appendChild(panel);panel.hidden=read()!==null;
accept.onclick=function(){save('yes');panel.hidden=true;if(loaded&&!enabled){location.reload();return;}start();};
reject.onclick=function(){save('no');enabled=false;window['ga-disable-'+id]=true;panel.hidden=true;if(loaded){gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){['','; domain='+location.hostname,'; domain=.nbake.in'].forEach(function(d){document.cookie=n+'=; Max-Age=0; path=/'+d;});}});}};
var settings=button('Analytics preferences');settings.style.cssText='font:inherit;font-size:12px;background:transparent;color:inherit;border:0;text-decoration:underline;cursor:pointer;padding:6px';settings.onclick=function(){panel.hidden=false;accept.focus();};var wrap=document.createElement('div');wrap.style.cssText='text-align:center;padding:4px';wrap.appendChild(settings);document.body.appendChild(wrap);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',controls,{once:true});else controls();
})();