(function(){
"use strict";
if(window.__AKELA_BLOG_FEED)return;window.__AKELA_BLOG_FEED=true;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const category={ "bikes-auto":"Bikes & Auto","akelayoutubertech":"Tech & AI","bhaikejugad":"Jugaad Lab","bhaikahisab":"Money Matters","unsolvedcasemistry":"Unsolved Files" };
const channelId={ "bikes-auto":"bikesauto","akelayoutubertech":"akelayoutubertech","bhaikejugad":"bhaikejugad","bhaikahisab":"bhaikahisab","unsolvedcasemistry":"unsolvedcasemistry" };
fetch("/blog_posts.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error("no vault posts");return r.json();}).then(posts=>{
 if(!Array.isArray(posts))return;
 const home=document.getElementById("storyGrid");
 if(home){
  const add=()=>posts.forEach((p,i)=>{if(home.querySelector('[data-vault-bundle="'+CSS.escape(String(p.bundle_id||""))+'"]'))return;
   const card=document.createElement("article");card.className="story-card akela-vault-story";card.dataset.vaultBundle=String(p.bundle_id||"");
   card.innerHTML='<a class="vault-story-link" href="'+esc(p.url||("/p/"+p.channel+"/"+p.slug+"/"))+'"><div class="story-art" style="background:#173c35"><span class="story-art-symbol">✳</span><span>'+esc(category[p.channel]||p.channel_name||"AKELA DAILY")+'</span><span>VAULT / '+String(i+1).padStart(2,"0")+'</span></div><div class="story-body"><div class="story-meta-small">NEW FROM AKELA CLOUD · '+esc(p.date||"")+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p><span class="story-link">Read full story ↗</span></div></a>';
   home.appendChild(card);
  });
  add();if("MutationObserver"in window){const mo=new MutationObserver(()=>{if(!home.querySelector(".akela-vault-story"))add();});mo.observe(home,{childList:true});}
 }
 const daily=document.getElementById("channelDailyPosts"),channel=document.body.dataset.channelId||"";
 if(daily){
  const slug=Object.keys(channelId).find(k=>channelId[k]===channel);
  posts.filter(p=>p.channel===slug).forEach(p=>{
   if(daily.querySelector('[data-vault-bundle="'+CSS.escape(String(p.bundle_id||""))+'"]'))return;
   const card=document.createElement("article");card.className="hub-daily-card akela-vault-daily";card.dataset.vaultBundle=String(p.bundle_id||"");
   card.innerHTML='<div class="hub-daily-top"><span>NEW VAULT ARTICLE</span><time>'+esc(p.date||"")+'</time></div><h3>'+esc(p.title)+'</h3><p class="hub-daily-summary">'+esc(p.summary)+'</p><div class="hub-tags"><span class="hub-tag">'+esc(category[p.channel]||p.channel)+'</span><span class="hub-tag">Editorial post</span></div><a class="hub-profile-button" href="'+esc(p.url||("/p/"+p.channel+"/"+p.slug+"/"))+'">Read full post ↗</a>';
   daily.prepend(card);
  });
 }
}).catch(()=>{/* Empty vault is a safe no-op; static pages remain fully usable. */});
})();