(function(){
"use strict";
if(window.__AKELA_ADS_BOOTED)return;window.__AKELA_ADS_BOOTED=true;
const cfg=window.AKELA_ADS_CONFIG||{},pub=String(cfg.publisherId||"").trim(),slots=cfg.slots||{};
if(!/^pub-\d{16}$/.test(pub))return;
const validSlot=x=>/^\d{6,20}$/.test(String(x||""));
const script=document.createElement("script");script.async=true;script.crossOrigin="anonymous";script.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+encodeURIComponent(pub);document.head.appendChild(script);
function makeSlot(kind){
 const id=slots[kind];if(!validSlot(id))return null;
 const wrap=document.createElement("aside");wrap.className="ad-slot";wrap.dataset.adPlacement=kind;wrap.dataset.adEnabled="true";wrap.setAttribute("aria-label","Advertisement");
 const ins=document.createElement("ins");ins.className="adsbygoogle";ins.style.display="block";ins.dataset.adClient=pub;ins.dataset.adSlot=id;ins.dataset.adFormat="auto";ins.dataset.fullWidthResponsive="true";wrap.appendChild(ins);
 if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){wrap.remove();}}},{rootMargin:"250px"});io.observe(wrap);}else{try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}}
 return wrap;
}
function insertAfter(node,anchor){if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(node,anchor.nextSibling);}
function init(){
 const path=location.pathname;
 const hero=document.querySelector(".hero,.hub-hero,.books-hero,.loan-hero,.creator-hero");
 const top=makeSlot("top");if(top){if(hero)insertAfter(top,hero);else{const header=document.querySelector(".site-header");if(header)insertAfter(top,header);}}
 if(/^\/p\//.test(path)){
  const body=document.querySelector(".post-content,.vault-body");const watch=document.querySelector("#watch,.post-watch,.watch");
  if(body){const ps=body.querySelectorAll("p");const second=ps[1]||ps[0]||body.lastElementChild;const article=makeSlot("article");if(article){insertAfter(article,second||body);if(watch)insertAfter(watch.closest("p")||watch,article);}}
 }
 if(path.includes("loan-story")||path.includes("loanstory")||document.body.dataset.channelId==="bhaikahisab"){
  const finance=makeSlot("finance");if(finance){const target=document.querySelector(".loan-hero,.hub-hero,main");if(target)insertAfter(finance,target);}
 }
 function addFeedSlots(){
  const containers=[document.getElementById("storyGrid"),document.getElementById("channelArchive"),document.getElementById("channelDailyPosts"),document.getElementById("allVideos"),document.getElementById("latestVideos")].filter(Boolean);
  containers.forEach(container=>{
   const cards=[...container.children].filter(n=>n.matches("article,.story-card,.video-post-card,.hub-video-card,.hub-daily-card"));
   if(container.dataset.adCardCount===String(cards.length))return;
   container.querySelectorAll(":scope > .ad-feed-card").forEach(n=>n.remove());
   for(let i=6;i<cards.length;i+=6){const slot=makeSlot("feed");if(!slot)break;const li=document.createElement("div");li.className="ad-feed-card";li.appendChild(slot);insertAfter(li,cards[i-1]);}
   container.dataset.adCardCount=String(cards.length);
  });
 }
 addFeedSlots();if("MutationObserver"in window){const mo=new MutationObserver(()=>{clearTimeout(window.__akelaAdRefresh);window.__akelaAdRefresh=setTimeout(addFeedSlots,180);});["storyGrid","channelArchive","channelDailyPosts","allVideos","latestVideos"].forEach(id=>{const n=document.getElementById(id);if(n)mo.observe(n,{childList:true,subtree:false});});}
 if(cfg.autoAds===true){document.body.classList.add("akela-auto-ads-enabled");/* Google manages anchor appearance and close control in Auto ads settings. */}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();