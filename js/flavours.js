
(function () {
  /* EDIT YOUR MENU HERE. dotX/dotY is where the line lands on the dessert. */
  var desserts = [{"id": "cake-1", "name": "Fresh Fruit Cake", "note": "Golden sponge, creamy layers and colourful fruit.", "art": "<image href=\"assets/cakes/fresh-fruit.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-2", "name": "Honey Cake", "note": "Delicate golden layers with a honeycomb finish.", "art": "<image href=\"assets/cakes/honey.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-3", "name": "White Forest Cake", "note": "White sponge, cream, cherries and white chocolate curls.", "art": "<image href=\"assets/cakes/white-forest.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-4", "name": "Pineapple Cake", "note": "Golden sponge with pineapple-style fruit topping.", "art": "<image href=\"assets/cakes/pineapple.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-5", "name": "White Chocolate Cake", "note": "Pale sponge with creamy white chocolate-style topping.", "art": "<image href=\"assets/cakes/white-chocolate.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-6", "name": "Caramel Cake", "note": "Golden layers with glossy caramel and curls.", "art": "<image href=\"assets/cakes/caramel.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-7", "name": "Rainbow Cake", "note": "Colourful sponge layers with cream and strawberry decoration.", "art": "<image href=\"assets/cakes/rainbow.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-8", "name": "Strawberry Cake", "note": "Pink sponge, creamy layers and strawberry topping.", "art": "<image href=\"assets/cakes/strawberry.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-9", "name": "Pistachio Cake", "note": "Green sponge with cream and crushed pistachio topping.", "art": "<image href=\"assets/cakes/pistachio.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-10", "name": "Oreo Cookies & Cream", "note": "Dark sponge, cookie crumbs and creamy layers.", "art": "<image href=\"assets/cakes/oreo.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-11", "name": "Lotus Biscoff Cake", "note": "Golden sponge with Lotus biscuit crumbs and creamy layers.", "art": "<image href=\"assets/cakes/lotus.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-12", "name": "Mango Cake", "note": "Golden sponge with mango-style fruit topping.", "art": "<image href=\"assets/cakes/mango.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-13", "name": "Tender Coconut Cake", "note": "Light sponge with cream and coconut shavings.", "art": "<image href=\"assets/cakes/tender-coconut.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-14", "name": "Blueberry Cake", "note": "Purple sponge with cream and blueberry topping.", "art": "<image href=\"assets/cakes/blueberry.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-15", "name": "Butterscotch Cake", "note": "Golden sponge with crunchy caramel-style topping.", "art": "<image href=\"assets/cakes/butterscotch.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-16", "name": "Red Velvet Cake", "note": "Deep red sponge with contrasting creamy layers.", "art": "<image href=\"assets/cakes/red-velvet.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}, {"id": "cake-17", "name": "Chocolate Truffle Cake", "note": "Dark chocolate sponge with glossy chocolate layers and curls.", "art": "<image href=\"assets/cakes/chocolate.webp\" x=\"55\" y=\"5\" width=\"210\" height=\"200\" preserveAspectRatio=\"xMidYMax meet\"/>", "dotX": 160, "dotY": 65}];

  // Choose a different opening flavour on each refresh, without reordering the menu.
  function initialFlavour() {
    var previous = null;
    try { previous = sessionStorage.getItem('nbake.initialFlavour'); } catch(e) {}
    var choices = desserts.map(function(d, i) { return i; }).filter(function(i) { return desserts[i].id !== previous; });
    if (!choices.length) choices = desserts.map(function(d, i) { return i; });
    var selected = choices[Math.floor(Math.random() * choices.length)];
    try { sessionStorage.setItem('nbake.initialFlavour', desserts[selected].id); } catch(e) {}
    return selected;
  }
  var cur = initialFlavour(), touched = 0, cart = {};
  var tabs = document.getElementById('nbTabs'), stage = document.getElementById('nbStage'), addBtn = document.getElementById('nbAdd');

  var busy = false, pending = null;
  function renderTabs() {
    var d = desserts[cur];
    tabs.innerHTML = desserts.map(function (x, i) {
      return '<button type="button" class="nb-tab' + (i === cur ? ' on' : '') + '" data-i="' + i + '"' + (i === cur ? ' aria-current="true"' : '') + '><span>' + x.name + '</span></button>';
    }).join('');
    var counter=document.getElementById('nbCounter'), picker=document.getElementById('nbPicker');
    if(counter) counter.textContent=String(cur+1).padStart(2,'0')+' / '+desserts.length;
    if(picker){if(!picker.options.length) desserts.forEach(function(d,i){picker.add(new Option(d.name,i));});picker.value=String(cur);}
    if (addBtn) addBtn.textContent = 'Order Now';
  }
  // White Forest is the reference for every visible cake width.
  var boundsCache = {};
  function getBounds(url) {
    if (boundsCache[url]) return boundsCache[url];
    return boundsCache[url] = new Promise(function(resolve) {
      var img = new Image();
      img.onload = function() {
        var iw=img.naturalWidth, ih=img.naturalHeight;
        var bounds={x:0,y:0,w:iw,h:ih,iw:iw,ih:ih};
        try {
          var c=document.createElement('canvas'); c.width=iw;c.height=ih;
          var ctx=c.getContext('2d');ctx.drawImage(img,0,0);
          var p=ctx.getImageData(0,0,iw,ih).data,l=iw,t=ih,r=-1,b=-1;
          for(var y=0;y<ih;y++) for(var x=0;x<iw;x++) if(p[(y*iw+x)*4+3]>32){
            l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
          }
          if(r>=l && b>=t) bounds={x:l,y:t,w:r-l+1,h:b-t+1,iw:iw,ih:ih};
        } catch(e) {}
        resolve(bounds);
      };
      img.onerror=function(){resolve(null);};img.src=url;
    });
  }
  var reference=getBounds('assets/cakes/white-forest.webp');
  function normalizeCake(svgImage) {
    if(!svgImage)return;
    var url=svgImage.getAttribute('href');
    Promise.all([reference,getBounds(url)]).then(function(results){
      var ref=results[0],b=results[1];if(!ref||!b)return;
      var refScale=Math.min(210/ref.w,195/ref.h);
      var sx=ref.w*refScale/b.w, sy=ref.h*refScale/b.h;
      svgImage.setAttribute('preserveAspectRatio','none');
      svgImage.setAttribute('width',b.iw*sx);
      svgImage.setAttribute('height',b.ih*sy);
      svgImage.setAttribute('x',160-(b.x+b.w/2)*sx);
      svgImage.setAttribute('y',205-(b.y+b.h)*sy);
    });
  }
  function renderStage() {
    var d = desserts[cur];
    stage.innerHTML =
      '<div class="nb-slide"><div class="nb-cardwrap"><div class="nb-glass"><span class="nb-shine"></span><span class="nb-ribbon">Premium</span>' +
      '<h3 class="nb-name">' + d.name + '</h3><p class="nb-note">' + d.note + '</p>' +
      '</div></div>' +
      '<svg viewBox="0 -60 320 300" role="img" aria-label="' + d.name + '" style="display:block;width:100%;height:auto;overflow:visible">' +
      '<g class="nb-plate">' +
      '<g class="nb-dessert">' + d.art + '</g></g>' +
      '<path class="nb-line" pathLength="1" d="M19 -60L' + d.dotX + ' ' + d.dotY + '" stroke="#fff" stroke-width="1.6" fill="none"/>' +
      '<circle class="nb-pulse" cx="' + d.dotX + '" cy="' + d.dotY + '" r="5" fill="#fff"/>' +
      '<circle class="nb-dot" cx="' + d.dotX + '" cy="' + d.dotY + '" r="5" fill="#fff" stroke="#b9727c" stroke-width="1.5"/><circle class="nb-dot" cx="19" cy="-60" r="3.5" fill="#fff"/></svg></div>';
    normalizeCake(stage.querySelector('.nb-dessert image'));
  }
  function go(i, auto) {
    if (!auto) touched = Date.now();
    if (busy) { if(!auto) pending=i; return; }
    var n = (i + desserts.length) % desserts.length;
    if (n === cur) return;
    busy = true;
    cur = n;
    renderTabs();
    var old = stage.firstElementChild;
    setTimeout(function(){if(old){old.style.setProperty('animation','none','important');old.style.transition=reduced?'none':'transform 1200ms cubic-bezier(.45,0,.55,1)';old.style.opacity='1';old.style.transform='translateX(-110%)';}setTimeout(function(){renderStage();busy=false;if(pending!==null){var next=pending;pending=null;go(next,false);}},old&&!reduced?1200:0);},0);
  }

  tabs.addEventListener('click', function (e) { var b = e.target.closest('.nb-tab'); if (b) go(+b.getAttribute('data-i')); });
  if (document.getElementById('nbPrev')) document.getElementById('nbPrev').addEventListener('click', function () { go(cur - 1); });
  if (document.getElementById('nbNext')) document.getElementById('nbNext').addEventListener('click', function () { go(cur + 1); });
  if (addBtn) addBtn.addEventListener('click', function () { window.open('https://wa.me/917736342282?text='+encodeURIComponent('Hello N BAKE, I would like to order '+desserts[cur].name), '_blank', 'noopener'); });

  var picker=document.getElementById('nbPicker');
  if(picker) picker.addEventListener('change',function(){go(Number(this.value),false);});
  var startX=0,startY=0;
  stage.addEventListener('touchstart',function(e){startX=e.changedTouches[0].clientX;startY=e.changedTouches[0].clientY;},{passive:true});
  stage.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))go(cur+(dx<0?1:-1),false);},{passive:true});
  renderTabs();
  var section = document.getElementById('signature'), visible = false, started = false, ticker = null;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function activate(on) {
    visible = on;
    section.classList.toggle('nb-paused', !on);
    clearInterval(ticker); ticker = null;
    if (on) {
      if (!started) { renderStage(); started = true; }
      if (!reduced) ticker = setInterval(function () { if (visible && !document.hidden && Date.now() - touched > 15000) go(cur + 1, true); }, 4200);
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(entries) { activate(entries[0].isIntersecting && entries[0].intersectionRatio >= .25); }, {threshold:[0,.25]}).observe(section);
  } else { activate(true); }
  document.addEventListener('visibilitychange', function(){ section.classList.toggle('nb-paused', document.hidden || !visible); });
})();
