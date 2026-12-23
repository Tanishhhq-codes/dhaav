
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var inr = function(n){ return "₹" + n.toLocaleString("en-IN"); };

  var COLORWAYS = {
    volt:   { id:"volt",   name:"5AM Volt", tag:"Cobalt / Volt",  word:"LOUD",
              img:"assets/image-1.webp",   price:12999,
              bg:"#0a2fb0", heroInk:"#ffffff", accent:"#c8f52e", accentInk:"#141310",
              blurb:"The original. Volt knit on cobalt, visible from the next crossing. For runners who start before the alarm finishes.",
              alt:"DHAAV D-01 running shoe in acid volt and cobalt, floating against a cobalt background" },
    signal: { id:"signal", name:"Redline",  tag:"Black / Signal", word:"HOT",
              img:"assets/image-4.webp", price:13499,
              bg:"#0a0a0a", heroInk:"#ffffff", accent:"#ff4a1c", accentInk:"#ffffff",
              blurb:"Signal red on black, white laces, zero subtlety. Race-day colourway for people who pin the bib on straight.",
              alt:"DHAAV D-01 running shoe in signal red and black, floating against a black background" },
    bone:   { id:"bone",   name:"Dust",     tag:"Bone / Rust",    word:"QUIET",
              img:"assets/image-5.webp",   price:12499,
              bg:"#e6ddc9", heroInk:"#1c1a14", accent:"#c6531d", accentInk:"#ffffff",
              blurb:"Bone knit, rust accents, goes with everything you own. The D-01 for people who run loud and dress quiet.",
              alt:"DHAAV D-01 running shoe in bone white and rust, floating against a cream background" }
  };
  var SIZES = [6,7,8,9,10,11,12];
  var SOLD_OUT = {6:true, 12:true};
  var FREE_SHIP = 9999;

  var state = { colorway:"volt", size:null, cart:[] }; // cart: {colorway,size,qty}
  var pendingAdd = null, STORE = "dhaav-bag";

  /* keep the bag across reloads; storage can be blocked, so never rely on it */
  function save(){
    try{ localStorage.setItem(STORE, JSON.stringify({size:state.size, cart:state.cart})); }catch(e){}
  }
  function restore(){
    try{
      var d=JSON.parse(localStorage.getItem(STORE)) || {};
      var okSize=function(s){ return SIZES.indexOf(s)>-1 && !SOLD_OUT[s]; };
      if(Array.isArray(d.cart)) state.cart=d.cart.filter(function(i){
        return i && Object.prototype.hasOwnProperty.call(COLORWAYS,i.colorway) && okSize(i.size) && Number.isInteger(i.qty) && i.qty>0;
      });
      if(okSize(d.size)) selectSize(d.size);
    }catch(e){}
  }

  var $ = function(id){ return document.getElementById(id); };
  var heroShoe=$("heroShoe"), heroWord=$("heroWord"), heroName=$("heroName"),
      heroTag=$("heroTag"), heroPrice=$("heroPrice"), addPrice=$("addPrice"),
      sizeGroup=$("sizeGroup"), sizeHint=$("sizeHint"), toast=$("toast");

  /* preload colourways */
  function small(src){ return src.replace(".webp","-sm.webp"); }
  function srcset(src){ return small(src)+" 800w, "+src+" 1600w"; }
  window.addEventListener("load",function(){
    Object.keys(COLORWAYS).forEach(function(k){
      var i=new Image(); i.sizes="100vw"; i.srcset=srcset(COLORWAYS[k].img);
    });
  });

  /* ---------- sizes ---------- */
  SIZES.forEach(function(s){
    var b=document.createElement("button");
    b.className="size"; b.textContent=s; b.dataset.size=s;
    b.setAttribute("aria-pressed","false");
    b.setAttribute("aria-label","UK size "+s+(SOLD_OUT[s]?", sold out":""));
    if(SOLD_OUT[s]) b.disabled=true;
    b.addEventListener("click",function(){ selectSize(s); });
    sizeGroup.appendChild(b);
  });
  function selectSize(s){
    state.size=s; sizeHint.classList.remove("show"); save();
    sizeGroup.querySelectorAll(".size").forEach(function(b){
      b.setAttribute("aria-pressed", String(Number(b.dataset.size)===s));
    });
    /* finish the add that was waiting for a size */
    if(pendingAdd){ var id=pendingAdd; pendingAdd=null; addToBag(id); }
  }

  /* ---------- colourway ---------- */
  function selectColorway(id, scroll){
    var c=COLORWAYS[id]; if(!c) return;
    state.colorway=id;
    var root=document.documentElement.style;
    root.setProperty("--hero-bg",c.bg);
    root.setProperty("--hero-ink",c.heroInk);
    root.setProperty("--accent",c.accent);
    root.setProperty("--accent-ink",c.accentInk);
    heroShoe.srcset=srcset(c.img); heroShoe.src=c.img; heroShoe.alt=c.alt;
    heroWord.textContent=c.word;
    heroName.textContent=c.name;
    heroTag.textContent=c.tag;
    heroPrice.textContent=inr(c.price);
    addPrice.textContent=inr(c.price);
    document.querySelectorAll(".swatch").forEach(function(b){
      b.setAttribute("aria-pressed", String(b.dataset.colorway===id));
    });
    if(scroll) window.scrollTo({top:0, behavior: reduced ? "auto" : "smooth"});
  }
  document.querySelectorAll(".swatch").forEach(function(b){
    b.addEventListener("click",function(){ pendingAdd=null; selectColorway(b.dataset.colorway,false); });
  });

  /* ---------- marquee ---------- */
  var phrases=["Run loud","No permission needed","5AM club","Meerut to everywhere","30-day road test","Free shipping in India"];
  var track=$("marqueeTrack"), half="";
  for(var r=0;r<2;r++) phrases.forEach(function(p){ half+="<span>"+p+" ✦</span>"; });
  track.innerHTML=half+half;

  /* ---------- shop grid ---------- */
  var grid=$("shopGrid");
  Object.keys(COLORWAYS).forEach(function(k){
    var c=COLORWAYS[k];
    var card=document.createElement("article"); card.className="card";
    card.innerHTML =
      '<div class="imgwrap"><img src="'+c.img+'" srcset="'+srcset(c.img)+'" sizes="(max-width: 900px) 100vw, 33vw" width="1600" height="1600" alt="'+c.alt+'" loading="lazy" /></div>'+
      '<div class="card-body">'+
        '<span class="mono" style="color:var(--muted)">D-01 · '+c.tag+'</span>'+
        '<h3>'+c.name+'</h3><p>'+c.blurb+'</p>'+
        '<div class="card-row"><span class="card-price">'+inr(c.price)+'</span>'+
        '<span class="card-actions">'+
          '<button class="btn-ghost" data-view="'+c.id+'">View</button>'+
          '<button class="btn-solid" data-add="'+c.id+'">Add</button>'+
        '</span></div></div>';
    grid.appendChild(card);
  });
  grid.addEventListener("click",function(e){
    var view=e.target.closest("[data-view]"), add=e.target.closest("[data-add]");
    if(view) pendingAdd=null, selectColorway(view.dataset.view,true);
    if(add){ selectColorway(add.dataset.add,false); addToBag(add.dataset.add); }
  });

  /* ---------- cart ---------- */
  var drawer=$("drawer"), overlay=$("overlay"), cartItems=$("cartItems"),
      cartCount=$("cartCount"), cartTotal=$("cartTotal"),
      checkoutBtn=$("checkoutBtn"), conceptNote=$("conceptNote"),
      shipNote=$("shipNote"), shipFill=$("shipFill");
  var lastFocus=null;

  function cartQty(){ return state.cart.reduce(function(a,i){return a+i.qty;},0); }
  function cartSum(){ return state.cart.reduce(function(a,i){return a+i.qty*COLORWAYS[i.colorway].price;},0); }

  function addToBag(colorwayId){
    if(!state.size){
      pendingAdd=colorwayId;
      sizeHint.classList.add("show");
      sizeGroup.classList.remove("shake"); void sizeGroup.offsetWidth;
      sizeGroup.classList.add("shake");
      window.scrollTo({top:0, behavior: reduced ? "auto" : "smooth"});
      var first=sizeGroup.querySelector(".size:not(:disabled)");
      if(first) first.focus({preventScroll:true});
      return;
    }
    var found=null;
    state.cart.forEach(function(i){ if(i.colorway===colorwayId && i.size===state.size) found=i; });
    if(found) found.qty++; else state.cart.push({colorway:colorwayId,size:state.size,qty:1});
    renderCart();
    showToast("Added D-01 "+COLORWAYS[colorwayId].name+" · UK "+state.size+" to your bag");
    openCart();
  }
  $("addBtn").addEventListener("click",function(){ addToBag(state.colorway); });

  function renderCart(){
    save();
    cartCount.textContent=cartQty();
    cartTotal.textContent=inr(cartSum());
    checkoutBtn.disabled = state.cart.length===0;
    if(state.cart.length===0) conceptNote.classList.remove("show");
    var sum=cartSum();
    if(sum>=FREE_SHIP){ shipNote.textContent="Free shipping unlocked. Obviously."; shipFill.style.width="100%"; }
    else if(sum>0){ shipNote.textContent=inr(FREE_SHIP-sum)+" away from free shipping."; shipFill.style.width=Math.min(100,sum/FREE_SHIP*100)+"%"; }
    else { shipNote.textContent="Free shipping on orders over "+inr(FREE_SHIP)+"."; shipFill.style.width="0"; }

    if(state.cart.length===0){
      cartItems.innerHTML='<div class="cart-empty"><span class="display">Empty.</span>The road is waiting and your bag is not ready.</div>';
      return;
    }
    cartItems.innerHTML="";
    state.cart.forEach(function(item,idx){
      var c=COLORWAYS[item.colorway];
      var el=document.createElement("div"); el.className="cart-item";
      el.innerHTML =
        '<img src="'+small(c.img)+'" alt="" />'+
        '<div><h3>D-01 '+c.name+'</h3><p class="meta">UK '+item.size+' · '+c.tag+'</p>'+
        '<span class="qty"><button data-dec="'+idx+'" aria-label="Decrease quantity">−</button>'+
        '<span>'+item.qty+'</span>'+
        '<button data-inc="'+idx+'" aria-label="Increase quantity">+</button></span>'+
        '<button class="remove" data-remove="'+idx+'">Remove</button></div>'+
        '<div class="line-price">'+inr(c.price*item.qty)+'</div>';
      cartItems.appendChild(el);
    });
  }
  cartItems.addEventListener("click",function(e){
    var inc=e.target.closest("[data-inc]"), dec=e.target.closest("[data-dec]"), rem=e.target.closest("[data-remove]");
    if(inc) state.cart[Number(inc.dataset.inc)].qty++;
    else if(dec){ var i=Number(dec.dataset.dec); state.cart[i].qty--; if(state.cart[i].qty<1) state.cart.splice(i,1); }
    else if(rem) state.cart.splice(Number(rem.dataset.remove),1);
    else return;
    renderCart();
    /* the list was rebuilt, so put keyboard focus back */
    var same=inc && cartItems.querySelector('[data-inc="'+inc.dataset.inc+'"]') ||
             dec && cartItems.querySelector('[data-dec="'+dec.dataset.dec+'"]');
    (same || $("cartClose")).focus();
  });

  function openCart(){
    lastFocus=document.activeElement;
    drawer.classList.add("open"); overlay.classList.add("open");
    drawer.inert=false; document.body.style.overflow="hidden";
    $("cartClose").focus();
  }
  function closeCart(){
    drawer.classList.remove("open"); overlay.classList.remove("open");
    drawer.inert=true; document.body.style.overflow="";
    if(lastFocus) lastFocus.focus();
  }
  $("cartOpen").addEventListener("click",openCart);
  $("cartClose").addEventListener("click",closeCart);
  overlay.addEventListener("click",closeCart);
  document.addEventListener("keydown",function(e){ 
    if(!drawer.classList.contains("open")) return;
    if(e.key==="Escape") closeCart();
    if(e.key==="Tab"){
      var f=Array.prototype.filter.call(drawer.querySelectorAll("button:not(:disabled)"),function(b){ return b.offsetParent; });
      var first=f[0], last=f[f.length-1];
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    }
  });

  checkoutBtn.addEventListener("click",function(){ conceptNote.classList.add("show"); });
  $("copyBtn").addEventListener("click",function(){
    var lines=["DHAAV® D-01 — order summary (concept store)"];
    state.cart.forEach(function(i){
      lines.push("D-01 "+COLORWAYS[i.colorway].name+" · UK "+i.size+" × "+i.qty+" — "+inr(COLORWAYS[i.colorway].price*i.qty));
    });
    lines.push("Subtotal: "+inr(cartSum())+" · Shipping: "+(cartSum()>=FREE_SHIP?"Free":"calculated at checkout"));
    var text=lines.join("\n");
    function done(){ showToast("Order summary copied"); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done,function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta=document.createElement("textarea"); ta.value=text;
      ta.style.position="fixed"; ta.style.opacity="0";
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); done(); }catch(err){ showToast("Copy failed — screenshot the bag instead"); }
      document.body.removeChild(ta);
    }
  });

  var toastTimer=null;
  function showToast(msg){
    toast.textContent=msg; toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ toast.classList.remove("show"); },2600);
  }

  /* ---------- hero pointer tilt ---------- */
  var stage=$("heroStage"), tx=0, ty=0, cx=0, cy=0;
  if(!reduced && window.matchMedia("(pointer: fine)").matches){
    stage.addEventListener("pointermove",function(e){
      var r=stage.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width-.5)*2;
      ty=((e.clientY-r.top)/r.height-.5)*2;
    });
    stage.addEventListener("pointerleave",function(){ tx=0; ty=0; });
    (function loop(){
      cx+=(tx-cx)*.07; cy+=(ty-cy)*.07;
      heroShoe.style.transform="scale(1.04) perspective(1100px) rotateY("+(cx*4).toFixed(2)+"deg) rotateX("+(-cy*3).toFixed(2)+"deg) translate("+(cx*-12).toFixed(1)+"px,"+(cy*-8).toFixed(1)+"px)";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- isometric anatomy figure ---------- */
  var NS="http://www.w3.org/2000/svg";
  var layers=[
    {label:"01 KNIT",   fill:"rgba(200,245,46,.16)"},
    {label:"02 PLATE",  fill:"rgba(242,239,230,.10)"},
    {label:"03 FOAM",   fill:"rgba(255,74,28,.16)"},
    {label:"04 RUBBER", fill:"rgba(242,239,230,.06)"}
  ];
  var isoG=$("isoLayers"), layerEls=[];
  function slab(y,fill){
    var g=document.createElementNS(NS,"g");
    var top="300,"+y+" 505,"+(y+102)+" 300,"+(y+204)+" 95,"+(y+102);
    var left="95,"+(y+102)+" 300,"+(y+204)+" 300,"+(y+230)+" 95,"+(y+128);
    var right="300,"+(y+204)+" 505,"+(y+102)+" 505,"+(y+128)+" 300,"+(y+230);
    [[left,"rgba(0,0,0,.35)"],[right,"rgba(0,0,0,.18)"],[top,fill]].forEach(function(pair){
      var p=document.createElementNS(NS,"polygon");
      p.setAttribute("points",pair[0]); p.setAttribute("fill",pair[1]);
      p.setAttribute("stroke","#f2efe6"); p.setAttribute("stroke-width","1.6");
      p.setAttribute("stroke-linejoin","round");
      g.appendChild(p);
    });
    /* inner contour lines, hairline style */
    [0.72,0.45].forEach(function(s){
      var cxp=300, cyp=y+102;
      var pts=[[300,y],[505,y+102],[300,y+204],[95,y+102]].map(function(pt){
        return (cxp+(pt[0]-cxp)*s)+","+(cyp+(pt[1]-cyp)*s);
      }).join(" ");
      var p=document.createElementNS(NS,"polygon");
      p.setAttribute("points",pts); p.setAttribute("fill","none");
      p.setAttribute("stroke","#f2efe6"); p.setAttribute("stroke-width","1");
      p.setAttribute("opacity",".45");
      g.appendChild(p);
    });
    return g;
  }
  layers.forEach(function(L,i){
    var g=slab(28+i*52, L.fill);
    var t=document.createElementNS(NS,"text");
    t.setAttribute("x","522"); t.setAttribute("y",String(28+i*52+106));
    t.setAttribute("fill","#f2efe6"); t.setAttribute("font-family","IBM Plex Mono, monospace");
    t.setAttribute("font-size","15"); t.textContent=L.label;
    g.appendChild(t);
    isoG.appendChild(g); layerEls.push(g);
  });
  var explode=$("explode");
  function setExplode(v){
    var f=v/100;
    layerEls.forEach(function(g,i){
      g.setAttribute("transform","translate(0,"+((i-1.5)*f*44).toFixed(1)+")");
    });
  }
  explode.addEventListener("input",function(){ setExplode(Number(explode.value)); });
  setExplode(35);
  if(!reduced && window.matchMedia("(pointer: fine)").matches){
    var isoWrap=$("isoWrap");
    isoWrap.addEventListener("pointermove",function(e){
      var r=isoWrap.getBoundingClientRect();
      var v=Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*100);
      explode.value=v; setExplode(v);
    });
  }

  restore();
  renderCart();
})();

