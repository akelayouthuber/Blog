(function(){
"use strict";
if(window.__AKELA_SITE_ENHANCEMENTS)return;window.__AKELA_SITE_ENHANCEMENTS=true;
const ROUTES={shorts:"/shorts/",books:"/books/","loan story":"/loan-story/"};
const clean=s=>String(s||"").replace(/\s+/g," ").trim().toLowerCase();
function labelRoute(a){const t=clean(a.textContent);if(t==="shorts"||t.includes("shorts archive")||t.includes("shorts journal")||t.includes("video journal")||t==="videos")return ROUTES.shorts;if(t==="book"||t==="books"||t.includes("book shelf")||t.includes("explore the books"))return ROUTES.books;if(t==="loan story"||t.includes("loan story")||t.includes("financial guidance"))return ROUTES["loan story"];return "";}
function normalizeLinks(){
 document.querySelectorAll("#mainNav a,.footer-nav a").forEach(a=>{const target=labelRoute(a);if(target)a.setAttribute("href",target);const href=(a.getAttribute("href")||"").trim();if(!href||href==="#")a.setAttribute("href","/");});
 document.querySelectorAll(".site-header .brand,.site-footer .footer-brand").forEach(a=>{const href=(a.getAttribute("href")||"").trim();if(!href||href==="#")a.setAttribute("href","/");});
 document.querySelectorAll(".footer-bottom a").forEach(a=>{if((a.getAttribute("href")||"").trim()==="#")a.setAttribute("href","/");});
 const nav=document.querySelector("#mainNav"),footer=document.querySelector(".footer-nav");
 const ensure=(parent,label,href)=>{if(!parent)return;const exists=[...parent.querySelectorAll("a")].some(a=>(a.getAttribute("href")||"").replace(/\/+$/,"")===href.replace(/\/+$/,"")||labelRoute(a)===href);if(!exists){const a=document.createElement("a");a.href=href;a.textContent=label;parent.appendChild(a);}};
 [nav,footer].forEach(parent=>{ensure(parent,"Shorts","/shorts/");ensure(parent,"Loan Story","/loan-story/");ensure(parent,"Books","/books/");});
 if(footer){[["Privacy Policy","/privacy-policy/"],["Terms","/terms/"],["Disclaimer","/disclaimer/"],["About Me","/about/"],["Contact","/contact/"]].forEach(x=>ensure(footer,x[0],x[1]));}
}
function addUniversalLoanStory(){
 const path=location.pathname,isChannel=document.body.hasAttribute("data-channel-id"),isPost=/^\/p\/[^/]+\/[^/]+\/?$/.test(path);
 if(!isChannel&&!isPost)return;if(document.getElementById("akelaLoanStoryUniversal"))return;
 const main=document.querySelector("main");if(!main)return;
 const section=document.createElement("section");section.id="akelaLoanStoryUniversal";section.className="akela-loan-universal";
 section.innerHTML='<div class="akela-loan-universal-art" aria-hidden="true">₹</div><div class="akela-loan-universal-copy"><span class="akela-loan-kicker">A CLEARER FINANCIAL NEXT STEP</span><h2>Meet <em>Loan Story.</em></h2><p><strong>Founder &amp; CEO: Deepak Kumar Singh</strong> · Loans, life &amp; health insurance, retirement planning and goal-based financial solutions.</p><small>Understand your options; verify terms and eligibility directly with the relevant provider.</small></div><div class="akela-loan-universal-actions"><a class="akela-loan-primary" href="/loan-story/">Explore Loan Story ↗</a><a href="https://loanstory.in/" target="_blank" rel="noopener noreferrer">loanstory.in ↗</a><a href="https://loanstory.netlify.app/" target="_blank" rel="noopener noreferrer">loanstory.netlify.app ↗</a></div>';
 main.appendChild(section);
}
function loadAdsAndFeeds(){
 if(!document.querySelector('link[data-akela-ads-css]')){const l=document.createElement("link");l.rel="stylesheet";l.href="/ads.css";l.dataset.akelaAdsCss="true";document.head.appendChild(l);}
 const addScript=(src,done)=>{const s=document.createElement("script");s.src=src;s.async=false;s.onload=done;document.body.appendChild(s);};
 if(!window.AKELA_ADS_CONFIG)addScript("/ads-config.js",()=>addScript("/ads.js",()=>addScript("/blog-feed.js")));
 else addScript("/ads.js",()=>addScript("/blog-feed.js"));
}
function addTopAnchor(){if(!document.getElementById("top"))document.body.id="top";}
function installStyles(){if(document.querySelector('link[data-akela-enhancements]'))return;const link=document.createElement("link");link.rel="stylesheet";link.href="/site-enhancements.css";link.dataset.akelaEnhancements="true";document.head.appendChild(link);}
function init(){installStyles();addTopAnchor();normalizeLinks();addUniversalLoanStory();loadAdsAndFeeds();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();