/* VRM mobile add-on v1 — menu sheet, sticky CTA, theme-color. Active only <=899px. */
(function(){
  "use strict";
  var MQ = window.matchMedia("(max-width:899px)");
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var L = {
    hy:{menu:"Մենյու",open:"Բացել մենյուն",close:"Փակել",lang:"Լեզու",theme:"Թեմա",dark:"Մուգ",light:"Բաց",est:"Մոտավոր արժեք",quote:"Պահանջել առաջարկ"},
    en:{menu:"Menu",open:"Open menu",close:"Close",lang:"Language",theme:"Theme",dark:"Dark",light:"Light",est:"Estimate",quote:"Get a quote"},
    ru:{menu:"Меню",open:"Открыть меню",close:"Закрыть",lang:"Язык",theme:"Тема",dark:"Тёмная",light:"Светлая",est:"Примерно",quote:"Получить расчёт"}
  };
  function tx(k){var l=(document.documentElement.lang||"hy").slice(0,2);return (L[l]||L.hy)[k];}
  function tr(ev,p){try{if(typeof window.track==="function")window.track(ev,p||{});}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function curPage(){try{if(typeof route!=="undefined"&&route&&route.name)return route.name;}catch(e){}var a=$(".nav-links a.on");return a?a.getAttribute("data-route"):"";}
  function ctaText(){var s=$('[data-track-label="nav_start"] span');return s?s.textContent.trim():"Start";}
  function goStart(label){
    tr("cta_click",{label:label});
    var a=$('[data-track-label="nav_start"]')||$('[data-track-label="hero_start"]');
    if(a)a.click();
  }

  /* ---------- menu sheet (MOB-001/004) ---------- */
  var nav=$("#nav"), burger, sheet;
  function buildBurger(){
    if(!nav||$(".vm-burger",nav))return;
    burger=document.createElement("button");
    burger.type="button";burger.className="vm-burger";
    burger.setAttribute("aria-haspopup","dialog");burger.setAttribute("aria-controls","vmMenu");burger.setAttribute("aria-expanded","false");
    burger.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    burger.addEventListener("click",openMenu);
    nav.appendChild(burger);
    sheet=document.createElement("dialog");sheet.id="vmMenu";sheet.className="vm-sheet";
    document.body.appendChild(sheet);
    sheet.addEventListener("click",function(e){
      if(e.target===sheet){sheet.close();return;}
      var b=e.target.closest("[data-vm]");if(!b)return;
      var k=b.getAttribute("data-vm"),v=b.getAttribute("data-v");
      if(k==="x"){sheet.close();}
      else if(k==="go"){e.preventDefault();sheet.close();var o=$('.nav-links a[data-route="'+v+'"]');if(o)o.click();tr("mobile_menu_nav",{page:v});}
      else if(k==="lang"){var lb=$('.lang button[data-lang="'+v+'"]');if(lb)lb.click();render();}
      else if(k==="theme"){var tb=$('.thm-b[data-theme-set="'+v+'"]');if(tb)tb.click();setTimeout(function(){render();syncThemeColor();},30);}
      else if(k==="cta"){sheet.close();goStart("mobile_menu_start");}
    });
    sheet.addEventListener("close",function(){unlock();burger.setAttribute("aria-expanded","false");evalBar();try{burger.focus({preventScroll:true});}catch(e){}});
    labelBurger();
  }
  /* iOS-safe scroll lock: html overflow alone does not stop touch scrolling */
  var lockY=0, locked=false;
  function lock(){
    if(locked)return;locked=true;lockY=window.scrollY||0;
    var b=document.body.style;b.position="fixed";b.top=(-lockY)+"px";b.left="0";b.right="0";b.width="100%";
    document.documentElement.style.overflow="hidden";
  }
  function unlock(){
    if(!locked)return;locked=false;
    var b=document.body.style;b.position="";b.top="";b.left="";b.right="";b.width="";
    var h=document.documentElement;h.style.overflow="";
    var sb=h.style.scrollBehavior;h.style.scrollBehavior="auto";window.scrollTo(0,lockY);h.style.scrollBehavior=sb;
  }
  function labelBurger(){if(burger)burger.setAttribute("aria-label",tx("open"));}
  function render(){
    if(!sheet)return;
    var cur=curPage(),th=document.documentElement.getAttribute("data-theme")||"dark",lg=(document.documentElement.lang||"hy").slice(0,2);
    var links=$$(".nav-links a[data-route]").map(function(a){var r=a.getAttribute("data-route");return '<li><a href="#'+esc(r)+'" data-vm="go" data-v="'+esc(r)+'"'+(r===cur?' aria-current="page"':'')+'>'+esc(a.textContent.trim())+'</a></li>';}).join("");
    var langs=$$(".lang button[data-lang]").map(function(b){var l=b.getAttribute("data-lang");return '<button type="button" data-vm="lang" data-v="'+l+'" lang="'+l+'" aria-pressed="'+(l===lg)+'" aria-label="'+esc(b.getAttribute("aria-label")||l)+'">'+esc(b.textContent.trim())+'</button>';}).join("");
    sheet.setAttribute("aria-label",tx("menu"));
    sheet.innerHTML='<div class="vm-grab" aria-hidden="true"></div><div class="vm-head"><b>'+esc(tx("menu"))+'</b><button type="button" class="vm-x" data-vm="x" aria-label="'+esc(tx("close"))+'">×</button></div>'+
      '<nav aria-label="'+esc(tx("menu"))+'"><ul class="vm-links">'+links+'</ul></nav>'+
      '<div class="vm-row"><span>'+esc(tx("lang"))+'</span><div class="vm-seg" role="group" aria-label="'+esc(tx("lang"))+'">'+langs+'</div></div>'+
      '<div class="vm-row"><span>'+esc(tx("theme"))+'</span><div class="vm-seg" role="group" aria-label="'+esc(tx("theme"))+'"><button type="button" data-vm="theme" data-v="dark" aria-pressed="'+(th!=="light")+'">'+esc(tx("dark"))+'</button><button type="button" data-vm="theme" data-v="light" aria-pressed="'+(th==="light")+'">'+esc(tx("light"))+'</button></div></div>'+
      '<button type="button" class="btn btn-primary vm-cta" data-vm="cta"><span>'+esc(ctaText())+'</span></button>';
    labelBurger();
  }
  function openMenu(){
    render();
    try{sheet.showModal();}catch(e){sheet.setAttribute("open","");}
    lock();
    burger.setAttribute("aria-expanded","true");
    evalBar();tr("mobile_menu_open",{});
    var f=$('[aria-current="page"]',sheet)||$(".vm-x",sheet);if(f)try{f.focus({preventScroll:true});}catch(e){}
  }

  /* ---------- sticky CTA bar (MOB-002/007) ---------- */
  var bar, heroPast=false, footIn=false, calcIn=false, cresIn=false, focusForm=false;
  function buildBar(){
    if($(".vm-bar"))return;
    bar=document.createElement("div");bar.className="vm-bar";bar.setAttribute("role","region");
    bar.innerHTML='<div class="vm-p" aria-live="polite"><small></small><b></b></div><a class="btn btn-primary" href="#configurator"><span></span></a>';
    document.body.appendChild(bar);
    $("a",bar).addEventListener("click",function(e){
      e.preventDefault();
      if(bar.classList.contains("vm-price")){var q=$('[data-track-label="calc_quote"]');if(q)q.click();}
      else goStart("mobile_sticky_start");
    });
    var io=("IntersectionObserver" in window)?function(el,cb){if(!el)return;new IntersectionObserver(function(es){es.forEach(function(x){cb(x.isIntersecting);});evalBar();},{threshold:0}).observe(el);}:function(){};
    io($("#hero"),function(v){heroPast=!v;});
    io($("#footer"),function(v){footIn=v;});
    var cres=$(".cres");if(cres){io(cres.parentElement,function(v){calcIn=v;});io(cres,function(v){cresIn=v;});}
  }
  function anyDialog(){return !!$("dialog[open]");}
  function consentOn(){var c=$("#consent");return !!(c&&!c.hidden&&c.offsetHeight>0);}
  function kbOpen(){var vv=window.visualViewport;return !!(vv&&vv.height<window.innerHeight*0.72);}
  function evalBar(){
    if(!bar)return;
    var html=document.documentElement;
    if(!MQ.matches){html.classList.remove("vm-bar-on");return;}
    var pg=curPage(), price=!!(pg==="pricing"&&calcIn&&!cresIn&&$("#calcTot"));
    var past= pg==="home" ? heroPast : (window.scrollY>360);
    var detail=$("#v-detail");
    var show= past && pg!=="start" && !footIn && !anyDialog() && !consentOn() && !focusForm && !kbOpen() && !(detail&&!detail.hidden);
    if(price){bar.classList.add("vm-price");$(".vm-p small",bar).textContent=tx("est");$(".vm-p b",bar).textContent=$("#calcTot").textContent.trim();$("a span",bar).textContent=tx("quote");}
    else{bar.classList.remove("vm-price");$("a span",bar).textContent=ctaText();}
    bar.setAttribute("aria-label",ctaText());
    html.classList.toggle("vm-bar-on",!!show);
    if(show)bar.removeAttribute("inert");else bar.setAttribute("inert","");
  }
  var ticking=false;
  function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;evalBar();});}

  /* ---------- theme-color (MOB-020) ---------- */
  function syncThemeColor(){
    var m=$('meta[name="theme-color"]');if(!m){m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m);}
    var light=document.documentElement.getAttribute("data-theme")==="light";
    var bg=getComputedStyle(document.body).backgroundColor;
    m.setAttribute("content",(bg&&bg!=="rgba(0, 0, 0, 0)"&&bg!=="transparent")?bg:(light?"#ffffff":"#000000"));
  }

  function init(){
    buildBurger();buildBar();syncThemeColor();evalBar();
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onScroll);
    window.addEventListener("hashchange",function(){setTimeout(evalBar,60);});
    if(window.visualViewport)window.visualViewport.addEventListener("resize",onScroll);
    document.addEventListener("click",function(){setTimeout(evalBar,80);},true);
    document.addEventListener("focusin",function(e){if(e.target.matches&&e.target.matches("input,textarea,select")){focusForm=true;evalBar();}});
    document.addEventListener("focusout",function(){focusForm=false;setTimeout(evalBar,120);});
    new MutationObserver(function(){syncThemeColor();labelBurger();if(sheet&&sheet.open)render();evalBar();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","lang"]});
    var c=$("#consent");if(c)new MutationObserver(evalBar).observe(c,{attributes:true,attributeFilter:["hidden"]});
    var tot=$("#calcTot");if(tot)new MutationObserver(evalBar).observe(tot,{childList:true,characterData:true,subtree:true});
    $$("dialog").forEach(function(d){if(d!==sheet)new MutationObserver(evalBar).observe(d,{attributes:true,attributeFilter:["open"]});});
    if(MQ.addEventListener)MQ.addEventListener("change",function(){if(!MQ.matches&&sheet&&sheet.open)sheet.close();evalBar();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
