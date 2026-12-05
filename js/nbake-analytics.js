/* N BAKE: anonymous WhatsApp enquiry intent events; no message, phone or destination URL collected. */
(function(){
  'use strict';
  window.dataLayer=window.dataLayer||[];
  document.addEventListener('click',function(e){
    var a=e.target instanceof Element?e.target.closest('a[href]'):null;
    if(!a)return;
    var u;try{u=new URL(a.href,location.href);}catch(_){return;}
    if(!['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname)&&u.protocol!=='whatsapp:')return;
    var section=a.closest('section[id]');
    var card=a.closest('article');
    var label=card&&card.querySelector('[data-name],h3,p');
    var name=label?label.textContent.trim().slice(0,100):'';
    var placement=a.id==='nbake-whatsapp'?'floating_button':a.closest('footer')?'footer':section?section.id:'page';
    window.dataLayer.push({event:'whatsapp_enquiry',page_path:location.pathname,enquiry_placement:placement,collection:location.pathname.replace(/^\//,'').replace(/\.html$/,'')||'home',product_name:name||'unspecified'});
  },true);
})();